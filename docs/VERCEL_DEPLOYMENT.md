# Deployment & Integrasi Produksi — SAPALEWA.ID (Vercel + Tripay)

## 1. Environment Variables (Vercel)
Pasang variabel berikut di **Project Settings → Environment Variables** (jangan pernah menaruh secret Tripay di prefix `VITE_`):

- `TRIPAY_API_KEY` — API Key dari dashboard merchant Tripay
- `TRIPAY_PRIVATE_KEY` — Private Key untuk HMAC-SHA256 signature & verifikasi callback
- `TRIPAY_MERCHANT_CODE` — Kode merchant Tripay
- `TRIPAY_MODE` — `sandbox` (pengujian) atau `production` (live)
- `APP_URL` — `https://sapalewa.id`
- `ADMIN_EMAILS` — Daftar email admin terverifikasi (dipisahkan koma)

Untuk koneksi client Firebase di Vercel (opsional jika mengganti project):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID`

## 2. Konfigurasi Webhook Tripay
Pada dashboard Tripay (Sandbox / Production), atur Callback URL ke:
`https://sapalewa.id/api/payment/callback`

Endpoint memverifikasi header `X-Callback-Signature` menggunakan HMAC-SHA256 dengan `TRIPAY_PRIVATE_KEY` secara konstan-waktu (`timingSafeEqual`) serta memastikan idempotensi agar callback duplikat tidak memproses order dua kali.

## 3. Metode Login Email/Password & Google Sign-In
Di Firebase Console → Authentication → Sign-in method:
- **Google Sign-In** sudah diaktifkan otomatis oleh AI Studio.
- Aktifkan **Email/Password** bila ingin pelanggan mendaftar menggunakan email & kata sandi.
- Tambahkan domain `sapalewa.id` ke **Authorized domains**.

## 4. Keamanan File Digital
- Link unduhan asli disimpan di koleksi `productAssets/{productId}`, bukan di dokumen katalog `products`.
- Akses baca `productAssets` dibatasi oleh Firestore Security Rules: hanya Admin atau pembeli yang memiliki dokumen `entitlements/{uid}_{productId}` setelah pembayaran terverifikasi.
