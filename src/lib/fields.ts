import type { FieldDef, Level } from "./types";

/**
 * Field schema per taxonomy level.
 * PRIME = golden record, read-only in CMS. CMS = narrative/marketing content, editable by Product Owner.
 */
export const FIELDS: Record<Level, FieldDef[]> = {
  l0: [
    { key: "code", label: "Kode Business Pillar", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "name", label: "Nama Business Pillar", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "ownerUnit", label: "Unit Pemilik", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "description", label: "Deskripsi", source: "CMS", kind: "textarea", group: "Tampilan halaman", required: true, help: "Jelaskan cakupan Business Pillar ini dalam 1–2 kalimat." },
    { key: "displayOrder", label: "Urutan tampil di Katalog", source: "CMS", kind: "number", group: "Pengaturan" },
    { key: "visible", label: "Tampilkan di Katalog", source: "CMS", kind: "toggle", group: "Pengaturan" },
  ],
  l1: [
    { key: "code", label: "Kode Business Portfolio", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "name", label: "Nama Business Portfolio", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "pillar", label: "Business Pillar (L0)", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "ownerUnit", label: "Unit Pemilik", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "tagline", label: "Tagline", source: "CMS", kind: "text", group: "Tampilan halaman", required: true, help: "Kalimat singkat di banner halaman Level 1. Maks. 90 karakter." },
    { key: "description", label: "Deskripsi", source: "CMS", kind: "textarea", group: "Tampilan halaman", required: true, help: "Jelaskan cakupan portofolio ini dalam 2–3 kalimat untuk Account Manager." },
    { key: "customerNeeds", label: "Kebutuhan pelanggan yang dijawab", source: "CMS", kind: "list", group: "Tampilan halaman", required: true, help: "Dipakai Agent AI untuk mencocokkan masalah pelanggan ke portofolio." },
    { key: "displayOrder", label: "Urutan tampil di Katalog", source: "CMS", kind: "number", group: "Pengaturan" },
    { key: "visible", label: "Tampilkan di Katalog", source: "CMS", kind: "toggle", group: "Pengaturan" },
  ],
  l2: [
    { key: "code", label: "Kode Product Portfolio", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "name", label: "Nama Product Portfolio", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "parent", label: "Business Portfolio (L1)", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "techDomain", label: "Technology Domain", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "description", label: "Deskripsi", source: "CMS", kind: "textarea", group: "Konten", required: true },
    { key: "useCases", label: "Contoh penggunaan", source: "CMS", kind: "list", group: "Konten", required: true, help: "Skenario pemakaian yang mudah dipahami AM saat bicara dengan pelanggan." },
    { key: "segments", label: "Segmen sasaran", source: "CMS", kind: "tags", group: "Konten", required: true, options: ["DGS", "DSS", "DPS", "RBS", "Wholesale"] },
    { key: "visible", label: "Tampilkan di Katalog", source: "CMS", kind: "toggle", group: "Pengaturan" },
  ],
  l3: [
    { key: "code", label: "Kode Basic Product", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "name", label: "Nama Basic Product", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "portfolios", label: "Muncul di Product Portfolio", source: "PRIME", kind: "readonly-list", group: "Identitas", help: "Relasi N:M dikelola di PRIME." },
    { key: "techDomain", label: "Technology Domain", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "lifecycle", label: "Lifecycle", source: "PRIME", kind: "text", group: "Identitas" },
    { key: "summary", label: "Ringkasan", source: "CMS", kind: "textarea", group: "Konten", required: true },
    { key: "valueProps", label: "Value proposition", source: "CMS", kind: "list", group: "Konten", required: true },
    { key: "painPoints", label: "Masalah pelanggan yang diselesaikan", source: "CMS", kind: "list", group: "Konten", required: true },
    { key: "variantGuide", label: "Panduan memilih varian", source: "CMS", kind: "textarea", group: "Konten", required: true, help: "Bantu AM memilih varian (Level 4) yang tepat." },
    { key: "faq", label: "FAQ", source: "CMS", kind: "faq", group: "Materi", required: false },
    { key: "materials", label: "Materi pendukung", source: "CMS", kind: "docs", group: "Materi", required: true },
    { key: "visible", label: "Tampilkan di Katalog", source: "CMS", kind: "toggle", group: "Pengaturan" },
  ],
  l4: [
    { key: "productId", label: "Product ID", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "name", label: "Nama Produk", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "typeLabel", label: "Tipe Produk", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "lifecycle", label: "Lifecycle", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "partner", label: "Pemilik / Subsidiaries", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "pillarName", label: "Business Pillar (L0)", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "solutionCategory", label: "Kategori Solusi", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "businessLine", label: "Business Portfolio (L1)", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "classification", label: "Klasifikasi", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "serviceUsage", label: "Service Usage", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "contractCategory", label: "Kategori Kontrak", source: "PRIME", kind: "text", group: "Info Produk" },
    { key: "summary", label: "Deskripsi Produk", source: "CMS", kind: "textarea", group: "Info Produk", required: true, help: "Paparan ringkas produk, apa yang ditawarkan, dan keunggulannya." },
    { key: "keywords", label: "Keyword SEO/SEM", source: "CMS", kind: "tags", group: "Info Produk", required: true, help: "Membantu pencarian katalog dan Agent AI." },
    { key: "segments", label: "Segment", source: "CMS", kind: "tags", group: "Info Produk", required: true, options: ["DGS", "DSS", "DPS", "RBS"] },
    { key: "valueProps", label: "Unique Value Proposition", source: "CMS", kind: "list", group: "Nilai Jual", required: true },
    { key: "painPoints", label: "Masalah pelanggan yang diselesaikan", source: "CMS", kind: "list", group: "Nilai Jual", required: true },
    { key: "features", label: "Fitur", source: "CMS", kind: "list", group: "Nilai Jual", required: true },
    { key: "benefitsCustomer", label: "Keuntungan bagi pelanggan", source: "CMS", kind: "list", group: "Nilai Jual", required: true },
    { key: "usp", label: "Unique Sales Proposition", source: "CMS", kind: "list", group: "Nilai Jual", required: true, help: "Dipakai AM untuk membandingkan dengan kompetitor." },
    { key: "targetMarket", label: "Target Pasar", source: "CMS", kind: "textarea", group: "Nilai Jual", required: true },
    { key: "specs", label: "Spesifikasi teknis", source: "PRIME", kind: "readonly-list", group: "Spesifikasi & TKDN" },
    { key: "sla", label: "SLA", source: "PRIME", kind: "text", group: "Spesifikasi & TKDN" },
    { key: "tkdnValue", label: "Nilai TKDN (%)", source: "CMS", kind: "number", group: "Spesifikasi & TKDN", required: true, help: "Sesuai sertifikat TKDN Kemenperin. Kosongkan bila produk belum bersertifikat." },
    { key: "tkdnBmp", label: "Nilai BMP (%)", source: "CMS", kind: "number", group: "Spesifikasi & TKDN" },
    { key: "tkdnCert", label: "Nomor Sertifikat TKDN", source: "CMS", kind: "text", group: "Spesifikasi & TKDN", required: true },
    { key: "tkdnValid", label: "Berlaku sampai", source: "CMS", kind: "text", group: "Spesifikasi & TKDN", placeholder: "Contoh: 31 Des 2027" },
    { key: "priceList", label: "Tarif dasar", source: "PRIME", kind: "readonly-list", group: "Komersial" },
    { key: "promo", label: "Promo aktif", source: "CMS", kind: "textarea", group: "Komersial" },
    { key: "terms", label: "Syarat & ketentuan komersial", source: "CMS", kind: "list", group: "Komersial", required: true },
    { key: "materials", label: "Materi pemasaran", source: "CMS", kind: "docs", group: "Media Pemasaran", required: true },
    { key: "pic", label: "Kontak PIC", source: "CMS", kind: "contacts", group: "Kontak PIC", required: true },
    { key: "showInApp", label: "Ditampilkan di aplikasi MyTEnS", source: "CMS", kind: "toggle", group: "Pengaturan" },
    { key: "featured", label: "Produk Unggulan", source: "CMS", kind: "toggle", group: "Pengaturan" },
  ],
};

export const LEVEL_LABEL: Record<string, string> = {
  l0: "Level 0 · Business Pillar",
  l1: "Level 1 · Business Portfolio",
  l2: "Level 2 · Product Portfolio",
  l3: "Level 3 · Basic Product",
  l4: "Level 4 · Product Variant",
};
export const LEVEL_SHORT: Record<string, string> = {
  l0: "Business Pillar",
  l1: "Business Portfolio",
  l2: "Product Portfolio",
  l3: "Basic Product",
  l4: "Product Variant",
};

export function isFilled(v: unknown): boolean {
  if (v === null || v === undefined) return false;
  if (typeof v === "string") return v.trim().length > 0;
  if (typeof v === "number") return !Number.isNaN(v);
  if (typeof v === "boolean") return true;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}
