# Panduan Build & Install Aplikasi e-BimBa (.APK)

Karena di komputer ini **belum terpasang JDK 17 / Android SDK / Gradle**, proyek Android lengkap sudah disiapkan di folder `android/` dan aset web sudah disinkronkan ke `android/app/src/main/assets/www/` agar Anda bisa langsung menghasilkan file `.apk` dengan sangat mudah melalui salah satu dari **3 cara** berikut:

---

## Cara 1 — Paling Mudah: Build Otomatis di Cloud (GitHub Actions)
Tanpa perlu install Android Studio yang berat!
1. Buat repository baru di GitHub (misalnya `e-BimBa`).
2. Upload seluruh isi folder `c:\wamp64\www\e-BimBa` ke repository tersebut (termasuk folder tersembunyi `.github/workflows/build-apk.yml`).
3. Buka tab **Actions** di GitHub → klik workflow **Build e-BimBa APK**.
4. Tunggu ±2–3 menit sampai centang hijau ✅.
5. Unduh file **`e-BimBa-APK` (`app-debug.apk`)** dari bagian **Artifacts**, lalu install di HP/Tablet Android anak!

---

## Cara 2 — Build Lokal di Android Studio
1. Install **Android Studio** (sudah sepaket dengan JDK 17 & Android SDK).
2. Jika Anda mengubah kode web, jalankan dulu:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\sync-android-assets.ps1
   ```
3. Buka Android Studio → **Open** → pilih folder `c:\wamp64\www\e-BimBa\android`.
4. Tunggu proses Gradle Sync selesai.
5. Klik menu **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
6. File `.apk` tersedia di:
   `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Cara 3 — Langsung Pasang di HP Android Tanpa Compile (PWA)
1. Nyalakan WAMP Server dan buka `http://<IP-Komputer>/e-BimBa/` di Chrome Android.
2. Tekan menu titik tiga `⋮` → **Tambahkan ke layar utama / Install aplikasi**.
3. Aplikasi **e-BimBa** langsung muncul sebagai ikon layar penuh seperti `.apk` dan berjalan **offline** dengan suara Google Bahasa Indonesia!

---

## Fitur Native Android di `MainActivity.java`
- **Google Text-to-Speech (`com.google.android.tts`)**: terhubung langsung ke suara sistem Google Bahasa Indonesia (`id-ID`) untuk membacakan materi & memberikan pujian personal.
- **Speech Recognition (`id-ID`)**: aktif pada Modul **1. Membaca (Aktifkan Voice)** agar anak dapat membaca lewat mikrofon dan langsung mendapat pujian!
- **Print / Save PDF Native (`AndroidPrint`)**: orang tua dapat mencetak atau menyimpan **Raport Hasil Belajar** langsung menjadi PDF dari dalam `.apk`.
- **100% Offline Asset**: seluruh HTML/CSS/JS/musik latar ceria/ikon tersimpan di dalam `.apk`.
