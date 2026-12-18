# DESIGN.md: Portofolio Fotografi Mirza Asra Ataya (Dark Studio Edition)

## Identitas & Arah Visual
- **Jenis halaman**: Portofolio fotografi personal bergaya **dark creative studio** yang terinspirasi dari struktur `kunz-production.web.id`, disesuaikan penuh dengan 20 karya foto asli Mirza Asra Ataya.
- **Dial**: `ENERGY 3 / RHYTHM 2 / MOTION 2`
  - **ENERGY 3**: Kanvas gelap kontras tinggi (`#050505` / `#0c0c0c`) dengan judul tebal dan showcase visual langsung di atas lipatan.
  - **RHYTHM 2**: Split hero 2 kolom (teks di kiri, marquee foto vertikal 2 kolom di kanan) -> galeri masonry filterable -> bagian Tentang Saya 2 kolom -> CTA & footer terpusat.
  - **MOTION 2**: Floating header yang sembunyi/muncul saat scroll, marquee vertikal 2 kolom yang berhenti saat hover/fokus dan memiliki kontrol Jeda/Putar (`R-39`), serta skala halus pada kartu foto (seluruhnya tunduk pada `prefers-reduced-motion: reduce`).

## Palet Warna (Terverifikasi WCAG AA)
- **Latar Luar (`--bg-outer`)**: `#050505`
- **Kanvas Utama (`--bg-canvas`)**: `#0c0c0c`
- **Kartu & Surface (`--bg-card`)**: `#141414`
- **Garis Pembatas (`--border-subtle`)**: `#2a2a2a` (kontras kontrol `#5c5c5c` saat hover/border interaktif)
- **Teks Utama (`--ink-primary`)**: `#ffffff` (rasio 19.56:1 di atas `#0c0c0c`)
- **Teks Sekunder (`--ink-secondary`)**: `#b8b8b8` (rasio 9.86:1 di atas `#0c0c0c`)
- **Teks Redup (`--ink-muted`)**: `#8e8e8e` (rasio 5.97:1 di atas `#0c0c0c`, 5.62:1 di atas `#141414`)
- **Aksen Tunggal (`--accent`)**: `#e08b67` (tembaga hangat, rasio 7.51:1 di atas `#0c0c0c`), dipakai untuk penanda fokus `:focus-visible`, status aktif, dan sorotan interaktif.

## Tipografi
- **Display & UI (`Plus Jakarta Sans`)**: Memberikan kesan studio modern yang bersih dan tegas (`font-weight: 700` dengan tracking `-0.03em` pada `<h1>` dan judul bagian).
- **Metadata Teknis (`JetBrains Mono`)**: Dikhususkan untuk informasi teknis kamera/EXIF (`39mm`, `f/5`, `1/30s`, `ISO 320`) dan penghitung karya.

## Motif Identitas & Radius
- **Floating Header + Menu Overlay**: Kapsul merek di kiri (`999px`) dan tombol menu bulat (`50%`) di kanan dengan efek kaca buram (`backdrop-filter: blur(12px)`) terbatas hanya pada elemen floating header dan overlay menu (`R-10`).
- **Hierarki Radius (`R-11`)**: Tombol CTA dan filter memakai sudut membulat `8px`, kartu & bingkai foto memakai `12px`, dan kontrol ikon bundar memakai `50%`.
