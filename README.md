# Windows-Claude DDTO 10

Aplikasi Android (landscape) dengan tampilan desktop bergaya Windows 10:
Penjelajah File untuk file HP, Wi-Fi asli, Notepad, Foto, Pengaturan, dan **DDTO Store**
untuk mengunduh mini-app buatan Claude (paket `.ddto`).

## Build APK lewat GitHub
1. Upload semua isi folder ini ke repo (branch `main`).
2. Buka tab **Actions** > **Build APK** (jalan otomatis saat push, atau tekan *Run workflow*).
3. Setelah hijau, buka halaman **Releases** repo ini dan unduh `Windows-Claude-DDTO-10.apk`, lalu pasang di HP.

## Mini-app (.ddto)
`.ddto` = file ZIP berisi `manifest.json` + file HTML:
```json
{"id":"nama-unik","name":"Nama","version":"1.0","entry":"index.html","icon":"icon.svg","description":"..."}
```
Taruh `.ddto` dan daftar di `store/catalog.json`, push ke GitHub, lalu buka **DDTO Store** di aplikasi.
Menyimpan hasil dari mini-app: panggil `window.Android.saveBegin/saveChunk/saveEnd` (lihat `apps/ddtoparts/index.html`).
Instal hanya paket dari sumber yang kamu percaya: mini-app punya akses yang sama dengan Penjelajah File.

## Izin
- **Akses semua file**: dibuka sekali lewat dialog pertama atau Pengaturan > Sistem.
- **Lokasi**: hanya agar Android mau memberi nama Wi-Fi dan daftar jaringan.

## Versi 2.0
- Akun Windows (OOBE), password, layar kunci, restart / matikan / kunci / tidur dengan suara.
- Claude Studios: buat mini-app dan game 2D/3D (HTML, JavaScript, Python) dengan Claude. Mode gratis (salin-tempel prompt) atau otomatis (API key sendiri).
- Terminal shell Android asli, Browser asli, Keamanan DDTO, Pengelola Tugas, Tempat Sampah App.
- 4 bahasa (Indonesia, English, Melayu, Español), wallpaper sendiri, banyak pengaturan, mouse virtual + pintasan keyboard.
- Update otomatis: tampilan sistem diperbarui lewat Release `latest` (www.zip + ota.json) tanpa pasang APK ulang. Naikkan `SYS_VER` di `js/version.js` tiap rilis.
