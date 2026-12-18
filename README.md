# MyTEnS · Prototipe Revamp Katalog Produk

Prototipe interaktif untuk revamp **Katalog Produk**, **CMS**, dan **Agent AI** MyTEnS, berdasarkan PRD-96 v0.6 dan feedback review desain.

## Isi prototipe (iterasi 2)

| Halaman | Rute | Catatan |
| --- | --- | --- |
| Login peran | `/login` | Product Owner atau Account Manager, tanpa password |
| Katalog Produk | `/katalog` | **AM**: beranda Tanya Agent AI (bisa lampirkan dokumen), 15 kategori L1 per Business Pillar (L0), produk populer grid/list. **PO**: pohon taksonomi L0 → L4 dengan status persetujuan, tab L0, tampilan Portofolio/Pohon/Daftar |
| Semua produk (AM) | `/katalog/semua` | Cari, filter (Business Pillar, kategori, tipe, harga, cocok untuk, penyedia), urutan, grid/list, hasil kosong |
| Kategori / level | `/katalog/l0…l3/[id]` | AM: halaman kategori bahasa pelanggan. PO: halaman level L0–L3 |
| Detail produk | `/produk/[id]` | AM: masalah pelanggan, paket, simulasi harga, materi, FAQ, info internal, sering ditawarkan bersama. PO: PDP lengkap |
| Bandingkan (AM) | `/bandingkan` | Maks. 4 produk, "tampilkan perbedaan saja", konteks dari Agent AI |
| CMS Katalog | `/cms`, `/cms/[id]` | Khusus PO. Tab L0–L4, validasi saat Ajukan, form dikunci saat Menunggu Review, konfirmasi sebelum keluar dari halaman, notifikasi |
| Agent AI | `/asisten` + drawer | AM: beranda Agent AI dengan riwayat percakapan dan area unggah, tombol Kembali; jenis dokumen menentukan respon (RFP → rekomendasi, tagihan provider lain → perbandingan layanan saat ini vs Telkom, dokumen tidak relevan → minta konfirmasi); unggah RFP → ringkasan kebutuhan → rekomendasi + perbandingan → simulasi harga → ringkasan untuk pelanggan; kasus dokumen gagal dibaca dan produk tidak cocok (diteruskan ke Solution Architect). PO: kelengkapan data dan status persetujuan |

Tidak ada tombol "Tambah Produk". Produk baru lahir dari PRIME; CMS hanya mengubah konten.

## Data

- `scripts/taxonomy-3.0.csv` — ekspor sheet "View Agt" dari *Taxonomy 3.0 Agt 26* (5 L0, 15 L1, 34 L2, 149 L3, 227 L4).
- `scripts/build_catalog.py` — menyusun L0–L4 ke `src/data/taxonomy.json`, termasuk data kartu produk dummy (deskripsi, cocok untuk, harga). Jalankan ulang bila CSV berubah: `python3 scripts/build_catalog.py`.
- `src/data/content.ts` — konten tulisan tangan untuk jalur demo (B2B Astinet, B2B Managed SDWAN, VPN IP, Metro-E).
- `scripts/brand_map.py` + `public/brand/products/*.svg` — **logo mock per merek** (bukan logo resmi) untuk tiap produk; dipetakan saat `build_catalog.py` dijalankan.
- `src/lib/compare.ts` — fakta perbandingan dan konteks demo Bank Daerah Nusantara.
- `src/lib/fields.ts` — skema field per level dan sumbernya (PRIME vs CMS).

Perubahan dari CMS disimpan di `localStorage` browser, jadi tiap orang punya data sendiri. Menu profil → **Reset data prototipe** mengembalikan ke kondisi awal.

**Semua harga, deskripsi kartu, nilai TKDN, nama PIC, dan Product ID (kecuali B2B Astinet) adalah ilustrasi** untuk prototipe, bukan data resmi. Agent AI adalah simulasi berskrip (tanpa LLM); pembacaan dokumen juga disimulasikan.

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # uji happy flow (Vitest + Testing Library)
npm run lint
npm run typecheck
npm run build   # cek sebelum push
```

Aset merek: logo sidebar `public/brand/mytens-dark.*`, favicon dari `mytens-light.svg` (`src/app/favicon.ico`, `icon.png`, `apple-icon.png`, `public/brand/icon-*.png`).

## Branch & deploy

- `dev` → preview deployment Vercel
- `main` → production deployment Vercel

Framework preset Vercel: **Next.js**, tanpa environment variable. Panduan push ada di `docs/PANDUAN-PUSH.md`.
