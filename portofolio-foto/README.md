# Portofolio Fotografi — Galeri Editorial

Website portofolio fotografi bergaya **Editorial Bersih (Light Minimal)** dengan dukungan filter kategori, lightbox layar penuh, mode pratinjau Terang/Gelap (*Darkroom*), serta detail kamera/EXIF dan cerita foto.

## Struktur Folder

- `index.html` — Struktur halaman utama & modal lightbox
- `styles.css` — Tata letak editorial minimalis, tipografi, dan responsif
- `app.js` — Logika filter kategori, galeri dinamis, lightbox, dan pintasan keyboard
- `data/portfolio.js` — Konfigurasi profil fotografer dan daftar foto
- `assets/photos/` — Folder penyimpanan file foto
- `scripts/import_photos.py` — Skrip opsional untuk mengimpor folder foto dan membaca metadata EXIF secara otomatis

## Cara Mengganti dengan Foto Anda Sendiri

### Cara 1: Mengimpor Otomatis dari Folder Foto Anda (Disarankan)
Jika Anda memiliki folder berisi file `.jpg`, `.jpeg`, `.png`, atau `.webp`, jalankan perintah berikut di terminal:

```bash
python scripts/import_photos.py "C:\Path\Ke\Folder\Foto\Anda" --category "Pilihan"
```

Skrip akan menyalin foto ke `assets/photos/`, membaca informasi EXIF (kamera, lensa, focal length, bukaan, shutter speed, ISO, tanggal), dan memperbarui `data/portfolio.js` secara otomatis.

### Cara 2: Manual
1. Salin file foto Anda ke folder `assets/photos/`.
2. Buka `data/portfolio.js`, lalu ubah bagian `site` (nama, bio, lokasi, perlengkapan, media sosial) dan daftar `photos`.
3. Buka `index.html` di browser atau jalankan server lokal sederhana:
   ```bash
   python -m http.server 8000
   ```
