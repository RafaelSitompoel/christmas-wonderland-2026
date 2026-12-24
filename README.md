# Christmas Wonderland 2026 — Merry Christmas & Happy New Year 2027

Website interaktif bertema **Merry Christmas 2026 & Happy New Year 2027** yang dibangun dengan Vue 3 (Composition API), Vite, Tailwind CSS, Three.js, GSAP + ScrollTrigger, Lenis, Vue Router, dan Lucide Vue.

## Fitur Utama
- **Interactive 3D Christmas Tree (Three.js)**: Pohon Natal berlapis dengan ornamen bola merah/emas/perak yang bisa diklik, bintang bercahaya, lampu berkedip dinamis (warm gold, twinkling, RGB, sequential), salju 3D, rotasi mouse/touch.
- **Christmas Music (YouTube Integration)**: Pencarian lagu via YouTube Data API v3 dengan fallback playlist YouTube yang dapat langsung diputar dan tautan pencarian YouTube yang berfungsi tanpa API key.
- **Christmas Gallery**: Tata letak masonry responsif dengan kategori filter dan lightbox preview menggunakan foto asli dari Unsplash.
- **Christmas Wishes & Greeting Card**: Buat kartu ucapan Natal dengan 4 template elegan, salin pesan, unduh teks, dan bagikan langsung ke WhatsApp.
- **New Year 2027 Celebration**: Countdown real-time menuju 1 Januari 2027 (waktu lokal), animasi kembang api Canvas interaktif, confetti, dan ucapan Tahun Baru.
- **Snowfall & Parallax**: Efek salju 3D yang bisa diaktifkan/dinonaktifkan serta parallax scrolling dengan GSAP ScrollTrigger dan Lenis smooth scrolling.

## Menjalankan Project
```bash
npm install
npm run dev
```

## Build Production
```bash
npm run build
npm run preview
```

## Konfigurasi YouTube Data API v3 (Opsional)
1. Salin `.env.example` menjadi `.env`.
2. Isi `VITE_YOUTUBE_API_KEY` dengan API key dari Google Cloud Console yang mengaktifkan **YouTube Data API v3**.
3. Restart dev server. Tanpa API key, halaman musik tetap berfungsi penuh menggunakan playlist kurasi yang bisa diputar lewat YouTube embed dan tautan pencarian YouTube langsung.
