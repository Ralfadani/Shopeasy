# ShopEasy – Aplikasi E-Commerce Mobile

![ShopEasy](https://img.shields.io/badge/React%20Native-Expo-blue) ![Version](https://img.shields.io/badge/version-1.0.0-orange)

Aplikasi e-commerce mobile berbasis React Native (Expo) dengan fitur lengkap termasuk autentikasi, integrasi API, penyimpanan lokal, dan notifikasi.

---

## 🚀 Cara Menjalankan

### Prasyarat
- Node.js >= 18
- npm atau yarn
- Expo CLI (`npm install -g expo-cli`)
- Aplikasi **Expo Go** di HP kamu

### Instalasi

```bash
# Clone repositori
git clone https://github.com/username/shopeasy.git
cd shopeasy

# Install dependensi
npm install

# Jalankan aplikasi
npx expo start
```

Scan QR code dengan aplikasi **Expo Go** untuk menjalankan di HP kamu.

---

## 📁 Struktur Proyek

```
shopeasy/
├── app/
│   ├── _layout.jsx              # Root layout
│   ├── index.jsx                # Redirect ke login
│   ├── (auth)/
│   │   ├── _layout.jsx
│   │   ├── login.jsx            # Halaman Login
│   │   └── signup.jsx           # Halaman Pendaftaran
│   ├── (tabs)/
│   │   ├── _layout.jsx          # Tab navigator
│   │   ├── home.jsx             # Halaman Beranda
│   │   ├── favorites.jsx        # Halaman Favorit (persistensi lokal)
│   │   └── settings.jsx         # Halaman Pengaturan + Notifikasi
│   └── product/
│       └── [id].jsx             # Halaman Detail Produk
├── utils/
│   ├── api.js                   # Integrasi Fake Store API
│   ├── storage.js               # AsyncStorage (penyimpanan lokal)
│   └── notifications.js         # Expo Notifications
├── USER_STORIES.md              # 9 User Stories
├── app.json
└── package.json
```

---

## ✨ Fitur

| Fitur | File | Keterangan |
|-------|------|------------|
| Registrasi | `app/(auth)/signup.jsx` | 3 kolom: username, email, password |
| Login | `app/(auth)/login.jsx` | 2 kolom: email, password |
| Beranda | `app/(tabs)/home.jsx` | Produk dari API + filter kategori |
| Detail Produk | `app/product/[id].jsx` | Info lengkap + favorit |
| Favorit | `app/(tabs)/favorites.jsx` | Persistensi dengan AsyncStorage |
| API Eksternal | `utils/api.js` | Fake Store API |
| Pengaturan | `app/(tabs)/settings.jsx` | Menu pengaturan lengkap |
| Notifikasi | `utils/notifications.js` | Expo Notifications |
| Penyimpanan Lokal | `utils/storage.js` | AsyncStorage |

---

## 🔌 API yang Digunakan

**Fake Store API** – `https://fakestoreapi.com`

| Endpoint | Keterangan |
|----------|------------|
| `GET /products` | Ambil semua produk |
| `GET /products/:id` | Detail produk |
| `GET /products/categories` | Daftar kategori |
| `GET /products/category/:name` | Produk per kategori |

---

## 👤 Akun Demo

Buat akun baru melalui halaman **Daftar**, lalu masuk dengan akun tersebut.

---

## 📋 User Stories

Lihat file [USER_STORIES.md](./USER_STORIES.md) untuk 9 user stories lengkap.
