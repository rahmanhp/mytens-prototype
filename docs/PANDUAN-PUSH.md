# Panduan push ke GitHub (dev → main)

Repo ini sudah berisi commit iterasi 2 di branch `dev` dan `main` (lokal). Branch kerja `iterasi-2-revamp` sudah di-merge dan dihapus. Yang perlu kamu lakukan hanya push.

## 1. Siapkan folder

1. Ekstrak `mytens-prototype.zip`.
2. Buka terminal di folder hasil ekstrak, lalu cek:

```bash
git status            # harus bersih
git branch            # dev dan main
git log --oneline -8  # commit terbaru: merge iterasi 2
git remote -v         # origin harus mengarah ke repo GitHub kamu
```

Kalau `origin` belum benar:

```bash
git remote set-url origin https://github.com/<akun>/<repo>.git
```

3. (Opsional, disarankan) cek lokal dulu:

```bash
npm ci
npm test && npm run lint && npm run build
```

## 2. Push `dev` dulu

```bash
git push origin dev
```

Vercel otomatis membuat **Preview deployment** dari `dev` (kalau Git integration sudah tersambung). Buka link preview dari Vercel atau dari tab *Deployments*, lalu cek:

- Login sebagai PO dan AM
- Beranda AM, kategori, detail produk, Agent AI (pakai contoh RFP), Bandingkan
- CMS: Ajukan → Menunggu Review → notifikasi
- Favicon dan logo sidebar

Data prototipe tersimpan di browser; kalau tampilan aneh karena data lama, pakai menu profil → **Reset data prototipe**.

## 3. Setelah preview oke, push `main`

```bash
git push origin main
```

Vercel membuat **Production deployment** dari `main`.

Kalau push `main` ditolak karena GitHub punya commit yang tidak ada di lokal, jangan pakai `--force`. Jalankan `git pull --no-rebase origin main`, selesaikan konflik bila ada, lalu push lagi.

## 4. Bersihkan branch kerja di GitHub (bila pernah di-push)

Branch `iterasi-2-revamp` hanya ada di lokal dan sudah dihapus. Kalau ternyata pernah di-push:

```bash
git push origin --delete iterasi-2-revamp
```

## Cek koneksi Vercel

Vercel → Project → **Settings → Git**:

- *Connected Git Repository* menunjuk ke repo yang benar
- *Production Branch* = `main`
- Preview deployment aktif untuk branch lain (termasuk `dev`)

Kalau belum tersambung, push tetap berhasil tetapi tidak ada deployment otomatis. Sambungkan repo di halaman itu, atau deploy manual dari dashboard Vercel.
