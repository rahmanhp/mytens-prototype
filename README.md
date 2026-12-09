# MyTEnS · Prototipe Revamp Katalog Produk

Prototipe interaktif untuk revamp **Katalog Produk**, **CMS**, dan **Agent AI** MyTEnS, berdasarkan PRD-96 v0.6 dan feedback review desain.

## Isi prototipe

| Halaman | Rute | Catatan |
| --- | --- | --- |
| Login peran | `/login` | Product Owner atau Account Manager, tanpa password |
| Katalog Produk | `/katalog` | Pintu masuk: tipe produk (Single/Bundling/Solusi Custom) + taksonomi. Search, filter, unduh data (CSV). Tampilan Portofolio, Pohon taksonomi, Daftar produk |
| Level 1 – Business Portfolio | `/katalog/l1/[id]` | Kebutuhan pelanggan, daftar L2 → L3 |
| Level 2 – Product Portfolio | `/katalog/l2/[id]` | Contoh penggunaan, kartu Basic Product |
| Level 3 – Basic Product | `/katalog/l3/[id]` | Value prop, panduan memilih varian, tabel perbandingan varian, FAQ, materi |
| Level 4 – Detail Produk | `/produk/[id]` | PDP v4: TKDN, kalkulator estimasi, komposisi bundling/solusi, modal bandingkan, unduh materi, riwayat |
| CMS Katalog | `/cms`, `/cms/[id]` | Khusus PO. Form per level; field PRIME terkunci, field CMS bisa diubah; draft → ajukan → simulasi disetujui |
| Agent AI | `/asisten` + drawer di semua halaman | PO: pengingat data belum lengkap sesuai halaman, usulan konten ke draft. AM: curhat masalah pelanggan → rekomendasi → simulasi harga |

Tidak ada tombol "Tambah Produk". Produk baru lahir dari PRIME; CMS hanya mengubah konten.

## Data

- `scripts/source-products.csv` — ekspor produk MyTEnS (27-08-2025).
- `scripts/build_catalog.py` — menyusun taksonomi L1–L4 ke `src/data/taxonomy.json`. Jalankan ulang bila CSV berubah: `python3 scripts/build_catalog.py`.
- `src/data/content.ts` — konten tulisan tangan untuk jalur demo (keluarga Astinet), harga ilustrasi.
- `src/lib/fields.ts` — skema field per level dan sumbernya (PRIME vs CMS).

Perubahan dari CMS disimpan di `localStorage` browser, jadi tiap orang punya data sendiri. Menu profil → **Reset data prototipe** mengembalikan ke kondisi awal.

**Semua harga, nilai TKDN, nama PIC, dan pengelompokan L1/L2 adalah ilustrasi** untuk prototipe, bukan data resmi. Agent AI adalah simulasi berskrip (tanpa LLM).

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # cek sebelum push
```

## Branch & deploy

- `dev` → preview deployment Vercel
- `main` → production deployment Vercel

Framework preset Vercel: **Next.js**, tanpa environment variable.
