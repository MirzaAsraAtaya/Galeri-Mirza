"""Import photos from a local folder into assets/photos/ and update data/portfolio.js.

Usage:
    python scripts/import_photos.py "C:\\path\\to\\your\\photos"
    python scripts/import_photos.py "C:\\path\\to\\your\\photos" --category "Street"
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import struct
from pathlib import Path

SUPPORTED_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "foto"


def format_title(stem: str) -> str:
    cleaned = re.sub(r"[_-]+", " ", stem).strip()
    return cleaned.title() if cleaned else "Tanpa Judul"


def _rational(value) -> float | None:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if hasattr(value, "numerator") and hasattr(value, "denominator"):
        return value.numerator / value.denominator if value.denominator else None
    if isinstance(value, tuple) and len(value) == 2 and value[1]:
        return value[0] / value[1]
    return None


def _extract_exif_pillow(image_path: Path) -> dict[str, str]:
    from PIL import ExifTags, Image  # type: ignore

    exif_out: dict[str, str] = {}
    with Image.open(image_path) as img:
        raw_exif = img.getexif()
        if not raw_exif:
            return exif_out

        tag_map = {ExifTags.TAGS.get(k, k): v for k, v in raw_exif.items()}
        ifd = raw_exif.get_ifd(0x8769)
        if ifd:
            for k, v in ifd.items():
                tag_map[ExifTags.TAGS.get(k, k)] = v

        make = str(tag_map.get("Make", "")).strip()
        model = str(tag_map.get("Model", "")).strip()
        if model:
            camera = model if make.lower() in model.lower() else f"{make} {model}".strip()
            exif_out["camera"] = camera

        lens = str(tag_map.get("LensModel", "")).strip()
        if lens:
            exif_out["lens"] = lens

        focal = _rational(tag_map.get("FocalLength"))
        if focal:
            exif_out["focalLength"] = f"{int(round(focal))}mm"

        fnum = _rational(tag_map.get("FNumber"))
        if fnum:
            exif_out["aperture"] = f"f/{fnum:g}"

        exp = _rational(tag_map.get("ExposureTime"))
        if exp and exp > 0:
            exif_out["shutter"] = f"1/{round(1 / exp)}s" if exp < 1 else f"{exp:g}s"

        iso = tag_map.get("ISOSpeedRatings") or tag_map.get("PhotographicSensitivity")
        if isinstance(iso, tuple):
            iso = iso[0]
        if iso:
            exif_out["iso"] = str(iso)

        dt = str(tag_map.get("DateTimeOriginal", "")).strip()
        if dt:
            exif_out["_date"] = dt[:10].replace(":", "-")

    return exif_out


def _extract_jpeg_exif_stdlib(image_path: Path) -> dict[str, str]:
    """Minimal stdlib EXIF reader for JPEG files when Pillow is not installed."""
    if image_path.suffix.lower() not in {".jpg", ".jpeg"}:
        return {}
    data = image_path.read_bytes()
    if not data.startswith(b"\xff\xd8"):
        return {}

    pos = 2
    tiff = None
    while pos + 4 < len(data):
        if data[pos] != 0xFF:
            break
        marker = data[pos + 1]
        if marker == 0xDA:  # SOS
            break
        seg_len = struct.unpack(">H", data[pos + 2 : pos + 4])[0]
        if marker == 0xE1 and data[pos + 4 : pos + 10] == b"Exif\x00\x00":
            tiff = data[pos + 10 : pos + 2 + seg_len]
            break
        pos += 2 + seg_len

    if not tiff or len(tiff) < 8:
        return {}

    endian = "<" if tiff[:2] == b"II" else ">" if tiff[:2] == b"MM" else ""
    if not endian:
        return {}

    def u16(offset: int) -> int:
        return struct.unpack(endian + "H", tiff[offset : offset + 2])[0]

    def u32(offset: int) -> int:
        return struct.unpack(endian + "I", tiff[offset : offset + 4])[0]

    def read_ifd(ifd_offset: int) -> dict[int, object]:
        entries: dict[int, object] = {}
        if ifd_offset + 2 > len(tiff):
            return entries
        count = u16(ifd_offset)
        for i in range(count):
            base = ifd_offset + 2 + i * 12
            if base + 12 > len(tiff):
                break
            tag, typ, cnt = struct.unpack(endian + "HHI", tiff[base : base + 8])
            val_bytes = tiff[base + 8 : base + 12]
            type_sizes = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8}
            total = type_sizes.get(typ, 1) * cnt
            raw = val_bytes[:total] if total <= 4 else tiff[u32(base + 8) : u32(base + 8) + total]

            if typ == 2:
                entries[tag] = raw.rstrip(b"\x00").decode("utf-8", errors="ignore").strip()
            elif typ == 3 and cnt >= 1:
                entries[tag] = struct.unpack(endian + "H", raw[:2])[0]
            elif typ == 4 and cnt >= 1:
                entries[tag] = struct.unpack(endian + "I", raw[:4])[0]
            elif typ == 5 and len(raw) >= 8:
                num, den = struct.unpack(endian + "II", raw[:8])
                entries[tag] = (num / den) if den else None
        return entries

    ifd0 = read_ifd(u32(4))
    exif_ifd = read_ifd(ifd0[0x8769]) if isinstance(ifd0.get(0x8769), int) else {}

    out: dict[str, str] = {}
    make = str(ifd0.get(0x010F, "")).strip()
    model = str(ifd0.get(0x0110, "")).strip()
    if model:
        out["camera"] = model if make.lower() in model.lower() else f"{make} {model}".strip()
    if exif_ifd.get(0xA434):
        out["lens"] = str(exif_ifd[0xA434])
    if isinstance(exif_ifd.get(0x920A), float):
        out["focalLength"] = f"{int(round(exif_ifd[0x920A]))}mm"
    if isinstance(exif_ifd.get(0x829D), float):
        out["aperture"] = f"f/{exif_ifd[0x829D]:g}"
    if isinstance(exif_ifd.get(0x829A), float) and exif_ifd[0x829A] > 0:
        exp = exif_ifd[0x829A]
        out["shutter"] = f"1/{round(1 / exp)}s" if exp < 1 else f"{exp:g}s"
    if exif_ifd.get(0x8827):
        out["iso"] = str(exif_ifd[0x8827])
    if exif_ifd.get(0x9003):
        out["_date"] = str(exif_ifd[0x9003])[:10].replace(":", "-")
    return out


def extract_exif(image_path: Path) -> dict[str, str]:
    try:
        return _extract_exif_pillow(image_path)
    except Exception:
        try:
            return _extract_jpeg_exif_stdlib(image_path)
        except Exception:
            return {}


def main() -> None:
    parser = argparse.ArgumentParser(description="Impor foto ke portofolio dan baca EXIF.")
    parser.add_argument("source_dir", help="Folder berisi file foto (.jpg, .png, .webp)")
    parser.add_argument("--category", default="Pilihan", help="Kategori default untuk foto yang diimpor")
    parser.add_argument("--location", default="", help="Lokasi default")
    parser.add_argument("--append", action="store_true", help="Tambahkan ke daftar foto yang sudah ada")
    args = parser.parse_args()

    src_dir = Path(args.source_dir).expanduser().resolve()
    if not src_dir.is_dir():
        raise SystemExit(f"Folder tidak ditemukan: {src_dir}")

    project_root = Path(__file__).resolve().parent.parent
    dest_dir = project_root / "assets" / "photos"
    dest_dir.mkdir(parents=True, exist_ok=True)
    portfolio_js = project_root / "data" / "portfolio.js"

    files = sorted(p for p in src_dir.iterdir() if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS)
    if not files:
        raise SystemExit(f"Tidak ada file foto (.jpg/.png/.webp) di {src_dir}")

    new_entries = []
    for img_path in files:
        target_name = f"{slugify(img_path.stem)}{img_path.suffix.lower()}"
        target_path = dest_dir / target_name
        shutil.copy2(img_path, target_path)

        exif = extract_exif(target_path)
        date_str = exif.pop("_date", "")
        new_entries.append(
            {
                "id": slugify(img_path.stem),
                "title": format_title(img_path.stem),
                "category": args.category,
                "location": args.location,
                "date": date_str,
                "src": f"assets/photos/{target_name}",
                "story": "",
                "exif": exif,
            }
        )

    existing_text = portfolio_js.read_text(encoding="utf-8")
    marker = "  photos:"
    idx = existing_text.find(marker)
    if idx == -1:
        raise SystemExit("Format data/portfolio.js tidak dikenali.")

    prefix = existing_text[:idx]
    photos_json = json.dumps(new_entries, indent=2, ensure_ascii=False)
    indented_photos = "\n".join(
        "  " + line if line else "" for line in photos_json.splitlines()
    )
    updated_text = f"{prefix}  photos: {indented_photos.lstrip()}\n}};\n"
    portfolio_js.write_text(updated_text, encoding="utf-8")
    print(f"Berhasil mengimpor {len(new_entries)} foto ke {dest_dir} dan memperbarui {portfolio_js}.")


if __name__ == "__main__":
    main()
