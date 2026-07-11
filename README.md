# Happy Birthday Salwa Juwitaa

Website ulang tahun interaktif bertema 3D Pixel Art + Kerajaan.

## Cara pakai di GitHub Pages
1. Buat repository baru di GitHub (public), misal `salwa-birthday`.
2. Upload/push semua isi folder ini (index.html, css/, js/, assets/, .nojekyll) ke branch `main`.
3. Buka **Settings > Pages** di repo tersebut.
4. Pada "Source", pilih branch `main` dan folder `/ (root)`, lalu Save.
5. Tunggu 1-2 menit, situs akan aktif di `https://<username>.github.io/<nama-repo>/`.

## Cara coba di lokal
Karena situs ini memuat file lokal (foto & audio), buka lewat local server, bukan langsung double-click file:
```
cd folder-ini
python3 -m http.server 8000
```
Lalu buka `http://localhost:8000` di browser.

## Struktur
- `index.html` — semua 4 halaman + loading screen + ending
- `css/style.css` — semua styling pixel/neon/responsif
- `js/sfx.js` — sound effect sintetis (WebAudio, tanpa file eksternal)
- `js/blackhole.js` — animasi partikel 3D Blackhole Love
- `js/main.js` — logic navigasi & interaksi
- `assets/photos/` — 14 foto galeri (photo01–photo14.jpeg)
- `assets/audio/backsound.mp3` — musik latar (lagu yang kamu kirim)
- `assets/sprites/` — karakter putri, kesatria, surat, dan 6 karakter avatar halaman blackhole

## Easter eggs
- Klik karakter putri di pojok kanan bawah 10x
- Tekan tombol `K` → kesatria hormat
- Klik bulan di ending scene → hujan hati piksel
- Double klik blackhole di halaman 4 → pesan rahasia

## Catatan
Sound effect (klik, kembang api, dll) dibuat otomatis via WebAudio (synth beep),
karena file yang dikirim cuma 1 mp3 untuk backsound. Kalau nanti mau ganti dengan
SFX asli (file .mp3/.wav), tinggal edit `js/sfx.js`.
