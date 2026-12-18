/**
 * Scripted "Agent AI" for the prototype. No LLM call: replies are built from catalog data
 * with simple intent matching, so the conversation feels real but stays deterministic.
 */
import { rupiah } from "./catalog";
import { BANK_CTX, compareRows, estimateLabel } from "./compare";
import { FIELDS, LEVEL_SHORT } from "./fields";
import { completeness, l4Under } from "./store";
import type { Entity, Role } from "./types";

export type PageKind = "katalog" | "l1" | "l2" | "l3" | "l4" | "cms-home" | "cms-edit" | "asisten";
export interface PageCtx {
  kind: PageKind;
  id?: string;
}

export interface ChatChip {
  label: string;
  intent: string;
  arg?: string;
}
export type Block =
  | { kind: "checklist"; entityId: string; items: { key: string; label: string }[] }
  | { kind: "products"; ids: string[]; title?: string }
  | { kind: "suggest"; entityId: string; field: string; label: string; value: string | string[] }
  | { kind: "estimate"; preset: "suite" | "product"; productId?: string; branches?: number; ddos?: boolean }
  | { kind: "summary"; title: string; lines: string[]; share?: boolean }
  | { kind: "incomplete"; ids: string[] }
  | { kind: "rfp"; rows: [string, string][]; source: string; title?: string; tag?: string; switchable?: boolean }
  | { kind: "billCompare"; rows: [string, string, string][] }
  | { kind: "reco"; items: RecoItem[] }
  | { kind: "compareTable"; ids: string[]; best: number; rows: { label: string; values: string[]; weak: boolean[] }[] }
  | { kind: "uploadError"; items: { name: string; reason: string }[] }
  | { kind: "escalate"; title: string; desc: string; lines: string[] };

export interface RecoItem {
  id: string;
  badge: string;
  tone: "green" | "dark" | "blue" | "amber";
  pros: string[];
  cons: string[];
  est?: string;
  estNote?: string;
  priceText?: string;
}

/** Jenis dokumen yang dikenali Agent AI. Menentukan pola respon. */
export type DocKind = "rfp" | "bill" | "other";

export interface FileInfo {
  name: string;
  size: number;
  ext: string;
  ok: boolean;
  kind?: DocKind;
  reason?: string;
  note?: string;
}

/** Konteks pelanggan yang ditangkap Agent AI (panel kanan halaman Agent AI). */
export interface AmCtx {
  customer?: string;
  sector?: string;
  initials?: string;
  locations?: string;
  need?: string;
  budget?: string;
  target?: string;
  status?: string;
  source?: string;
}

export interface ChatMsg {
  id: string;
  from: "user" | "ai";
  text: string;
  blocks?: Block[];
  chips?: ChatChip[];
  at: string;
  /** teks setelah blok */
  after?: string;
  files?: FileInfo[];
  ctx?: AmCtx;
  compareIds?: string[];
}

export interface AgentEnv {
  role: Role;
  page: PageCtx;
  get: (id: string) => Entity | undefined;
  all: Entity[];
  userName: string;
}

let n = 0;
const mid = () => `m${Date.now().toString(36)}${(n++).toString(36)}`;
const time = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const userMsg = (text: string, files?: FileInfo[]): ChatMsg => ({ id: mid(), from: "user", text, files, at: time() });
const ai = (text: string, blocks?: Block[], chips?: ChatChip[], extra?: Partial<ChatMsg>): ChatMsg => ({ id: mid(), from: "ai", text, blocks, chips, at: time(), ...extra });

/* ---------- unggah dokumen (simulasi) ---------- */

export const UPLOAD_RULES = { maxMb: 20, maxFiles: 5, ok: ["pdf", "docx", "xlsx", "doc", "xls"], image: ["png", "jpg", "jpeg"] };

/** Menilai file unggahan. Gambar dianggap hasil foto/scan yang buram (simulasi kasus gagal baca). */
export function checkFile(name: string, size: number): FileInfo {
  const ext = (name.split(".").pop() ?? "").toLowerCase();
  const mb = size / 1024 / 1024;
  const base = { name, size, ext };
  if (!UPLOAD_RULES.ok.includes(ext) && !UPLOAD_RULES.image.includes(ext))
    return { ...base, ok: false, reason: `Format ${ext.toUpperCase() || "file"} belum didukung${mb > UPLOAD_RULES.maxMb ? ` · melebihi ${UPLOAD_RULES.maxMb} MB` : ""}`, note: "Tidak didukung" };
  if (mb > UPLOAD_RULES.maxMb) return { ...base, ok: false, reason: `Ukuran ${mb.toFixed(0)} MB melebihi ${UPLOAD_RULES.maxMb} MB`, note: "Terlalu besar" };
  // Simulasi: foto/scan yang diberi nama "scan"/"buram" dianggap tidak terbaca (kasus negatif 08); gambar lain terbaca.
  if (UPLOAD_RULES.image.includes(ext) && /scan|buram|blur/i.test(name))
    return { ...base, ok: false, reason: "Teks di gambar terlalu buram untuk dibaca", note: "Gagal dibaca" };
  return { ...base, ok: true, kind: docKind(name), note: "Sudah dibaca Agent" };
}

/** Simulasi pengenalan jenis dokumen dari nama & isi file. */
export function docKind(name: string): DocKind {
  if (/tagihan|invoice|bill|kwitansi|kontrak|contract/i.test(name)) return "bill";
  if (/\bcv\b|resume|foto|photo|memo|internal|undangan|absensi/i.test(name)) return "other";
  return "rfp";
}

export const DOC_LABEL: Record<DocKind, string> = { rfp: "RFP / TOR", bill: "tagihan provider lain", other: "bukan dokumen kebutuhan pelanggan" };

export function fileSize(n: number) {
  return n >= 1024 * 1024 ? `${(n / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

/** Contoh RFP untuk demo (dipakai tombol "Pakai contoh RFP"). */
export const SAMPLE_RFP: FileInfo = { name: "RFP_Jaringan_Bank_Daerah_Nusantara_2027.pdf", size: 2_516_582, ext: "pdf", ok: true, kind: "rfp", note: "Sudah dibaca Agent" };
/** Contoh tagihan dari provider lain (respon perbandingan layanan saat ini vs Telkom). */
export const SAMPLE_BILL: FileInfo = { name: "Tagihan_Internet_PT_Sinar_Logistik_Nov2026.pdf", size: 1_258_291, ext: "pdf", ok: true, kind: "bill", note: "Sudah dibaca Agent" };

const BILL_CTX: AmCtx = {
  customer: "PT Sinar Logistik",
  sector: "Logistik · Calon pelanggan",
  initials: "SL",
  locations: "13 (1 pusat, 12 gudang)",
  need: "Ganti provider, koneksi lebih stabil",
  budget: "≤ biaya saat ini (± Rp 54 jt/bulan)",
  target: "Migrasi sebelum 31 Jan 2027",
  source: "Diambil dari tagihan · bisa diedit",
};

function pageEntity(env: AgentEnv) {
  return env.page.id ? env.get(env.page.id) : undefined;
}

/* ============================ PRODUCT OWNER ============================ */

function poIncompleteList(env: AgentEnv, scope?: Entity) {
  const pool = scope ? [scope, ...descendants(env, scope)] : env.all;
  return pool
    .map((e) => ({ e, c: completeness(e) }))
    .filter((x) => x.c.pct < 100)
    .sort((a, b) => a.c.pct - b.c.pct);
}
function descendants(env: AgentEnv, e: Entity): Entity[] {
  const out: Entity[] = [];
  const seen = new Set<string>();
  const walk = (id: string) => {
    const x = env.get(id);
    if (!x || seen.has(id)) return;
    seen.add(id);
    out.push(x);
    x.childIds.forEach(walk);
  };
  e.childIds.forEach(walk);
  return out;
}

function poGreeting(env: AgentEnv): ChatMsg {
  const e = pageEntity(env);
  const first = env.userName.split(" ")[0];
  if (e) {
    const c = completeness(e);
    const kids = descendants(env, e).filter((x) => completeness(x).pct < 100);
    const where = env.page.kind === "cms-edit" ? "yang sedang kamu ubah" : "yang sedang kamu buka";
    if (c.missing.length) {
      return ai(
        `Hai ${first}, ${LEVEL_SHORT[e.level]} **${e.name}** ${where} baru lengkap **${c.pct}%**. Ada ${c.missing.length} data yang masih kosong:`,
        [{ kind: "checklist", entityId: e.id, items: c.missing.map((f) => ({ key: f.key, label: f.label })) }],
        [
          { label: `Bantu isi ${c.missing[0].label}`, intent: "po.fill", arg: c.missing[0].key },
          { label: "Kenapa ini penting?", intent: "po.why" },
          ...(kids.length ? [{ label: `Cek ${kids.length} item di bawahnya`, intent: "po.children" }] : []),
          ...(e.status === "Dikembalikan" ? [{ label: "Kenapa dikembalikan?", intent: "po.returned" }] : []),
        ],
      );
    }
    return ai(
      `Hai ${first}, data **${e.name}** sudah lengkap 100%.${kids.length ? ` Tapi ada ${kids.length} item di bawahnya yang belum lengkap.` : ""} Mau aku bantu apa?`,
      undefined,
      [
        ...(kids.length ? [{ label: "Tampilkan yang belum lengkap", intent: "po.children" }] : []),
        { label: "Ringkas status persetujuan", intent: "po.status" },
      ],
    );
  }
  const inc = poIncompleteList(env);
  const returned = env.all.filter((x) => x.status === "Dikembalikan").length;
  const waiting = env.all.filter((x) => x.status === "Menunggu Review").length;
  return ai(
    `Hai ${first}! Ringkasan katalog hari ini: **${inc.length} item belum lengkap**, **${returned} dikembalikan** Approver, dan **${waiting} menunggu review**. Produk yang belum lengkap tidak tampil penuh ke Account Manager, jadi sebaiknya dilengkapi dulu.`,
    [{ kind: "incomplete", ids: inc.slice(0, 5).map((x) => x.e.id) }],
    [
      { label: "Lihat yang dikembalikan", intent: "po.returnedAll" },
      { label: "Kenapa kelengkapan penting?", intent: "po.why" },
      { label: "Ringkas status persetujuan", intent: "po.status" },
    ],
  );
}

function suggestionFor(e: Entity, key: string, env: AgentEnv): string | string[] {
  const parent = e.parentIds[0] ? env.get(e.parentIds[0]) : undefined;
  const n = e.name;
  switch (key) {
    case "summary":
    case "description":
      return `${n} membantu pelanggan korporat mendapatkan layanan ${parent?.name ?? "Telkom"} yang andal dengan dukungan NOC 24/7 dan jangkauan nasional Telkom Group.`;
    case "tagline":
      return `${n} untuk bisnis yang tidak boleh berhenti`;
    case "keywords":
      return [n, parent?.name ?? "", "layanan korporat", "Telkom"].filter(Boolean);
    case "segments":
      return ["DGS", "DSS", "DPS"];
    case "painPoints":
      return [`Layanan ${parent?.name.toLowerCase() ?? "saat ini"} pelanggan sering terganggu`, "Pelanggan kesulitan mengelola banyak vendor"];
    case "valueProps":
    case "usp":
      return ["Didukung infrastruktur dan backbone Telkom Group", "Satu pintu layanan, penagihan, dan dukungan"];
    case "benefitsCustomer":
      return ["Biaya lebih terprediksi", "Gangguan ditangani lebih cepat oleh NOC 24/7"];
    case "features":
      return ["Portal pemantauan pelanggan", "Laporan performa bulanan", "Dukungan teknis 24/7"];
    case "targetMarket":
      return "Perusahaan menengah–besar, BUMN, dan instansi pemerintah dengan kebutuhan layanan kritikal.";
    case "variantGuide":
      return "Pilih varian standar untuk kebutuhan umum. Naik ke varian premium bila pelanggan butuh SLA lebih tinggi atau kapasitas besar.";
    case "useCases":
    case "customerNeeds":
      return [`Kantor pusat butuh ${n.toLowerCase()} yang stabil`, "Cabang di daerah dengan tim IT terbatas"];
    case "terms":
      return ["Kontrak minimal 12 bulan", "Harga belum termasuk PPN 11%"];
    case "tkdnCert":
      return "";
    default:
      return "";
  }
}

function poReply(intent: string, arg: string | undefined, env: AgentEnv): ChatMsg {
  const e = pageEntity(env);
  switch (intent) {
    case "po.fill": {
      if (!e || !arg) return ai("Buka dulu halaman produk yang mau dilengkapi, nanti aku bantu isi datanya.");
      const f = FIELDS[e.level].find((x) => x.key === arg)!;
      if (arg === "tkdnCert" || arg === "tkdnValue")
        return ai(
          `Untuk **${f.label}** aku tidak bisa mengarang, karena harus sama persis dengan sertifikat TKDN dari Kemenperin. Coba cek di inaproc/tkdn.kemenperin.go.id atau minta salinan sertifikat ke tim produk. Kalau produk belum bersertifikat, kosongkan saja nilainya — badge TKDN tidak akan tampil.`,
          undefined,
          [{ label: "Isi data lain", intent: "po.next" }],
        );
      if (arg === "pic")
        return ai(
          "Kontak PIC wajib diisi orang yang benar-benar menangani produk ini. Aku sarankan kamu sendiri sebagai PIC utama, lalu tambahkan solution architect bila produknya custom.",
          [{ kind: "suggest", entityId: e.id, field: "pic", label: f.label, value: ["Dina Kartika · Product Owner"] }],
          [{ label: "Isi data lain", intent: "po.next" }],
        );
      if (arg === "materials")
        return ai(
          "Materi pemasaran harus diunggah dari file resmi. Minimal satu Product Brief (PDF) dan satu Pitch Deck. Kalau belum ada, aku bisa buatkan kerangka isi brief dari data yang sudah lengkap.",
          [{ kind: "summary", title: "Kerangka Product Brief", lines: ["1. Masalah pelanggan", "2. Solusi dan fitur utama", "3. Keunggulan dibanding kompetitor", "4. Paket & tarif (dari PRIME)", "5. Studi kasus / referensi", "6. Kontak PIC"] }],
          [{ label: "Isi data lain", intent: "po.next" }],
        );
      const value = suggestionFor(e, arg, env);
      return ai(
        `Ini usulan **${f.label}** untuk ${e.name}. Aku susun dari data PRIME dan konten level di atasnya. Silakan cek dulu sebelum diterapkan ya.`,
        [{ kind: "suggest", entityId: e.id, field: arg, label: f.label, value }],
        [
          { label: "Isi data berikutnya", intent: "po.next" },
          { label: "Buka di CMS", intent: "nav.cms" },
        ],
      );
    }
    case "po.next": {
      if (!e) return poGreeting(env);
      const c = completeness(e);
      if (!c.missing.length) return ai(`Mantap, semua data wajib ${e.name} sudah terisi. Jangan lupa **Ajukan** di CMS supaya Approver bisa meninjau.`, undefined, [{ label: "Buka di CMS", intent: "nav.cms" }]);
      const next = c.missing.find((m) => m.key !== arg) ?? c.missing[0];
      return poReply("po.fill", next.key, env);
    }
    case "po.why":
      return ai(
        "Ada tiga alasan kelengkapan data penting:\n\n1. **Quality gate** — produk di bawah 80% diberi label *Data belum lengkap* di katalog, dan AM akan ragu menawarkannya.\n2. **Agent AI** memakai Deskripsi, Masalah pelanggan, dan Keyword untuk mencocokkan produk ke curhatan AM. Field kosong = produk jarang direkomendasikan.\n3. **Approval** — Approver Catalog Management mengembalikan pengajuan yang field wajibnya kosong.",
        undefined,
        e ? [{ label: "Bantu lengkapi sekarang", intent: "po.next" }] : [{ label: "Tampilkan yang belum lengkap", intent: "po.children" }],
      );
    case "po.children": {
      const list = poIncompleteList(env, e).filter((x) => x.e.id !== e?.id);
      return ai(
        list.length
          ? `Ada ${list.length} item${e ? ` di bawah ${e.name}` : ""} yang belum lengkap. Ini 5 yang paling rendah:`
          : "Semua item di bawahnya sudah lengkap.",
        list.length ? [{ kind: "incomplete", ids: list.slice(0, 5).map((x) => x.e.id) }] : undefined,
      );
    }
    case "po.returned": {
      const note = e?.history.find((h) => h.note)?.note;
      return ai(
        `${e?.name} dikembalikan oleh Approver dengan catatan: *"${note ?? "Mohon lengkapi data wajib."}"* Setelah diperbaiki, klik **Ajukan** lagi di CMS.`,
        undefined,
        [{ label: "Bantu perbaiki", intent: "po.next" }, { label: "Buka di CMS", intent: "nav.cms" }],
      );
    }
    case "po.returnedAll": {
      const ids = env.all.filter((x) => x.status === "Dikembalikan").slice(0, 6).map((x) => x.id);
      return ai(`Ada ${env.all.filter((x) => x.status === "Dikembalikan").length} item yang dikembalikan Approver. Ini beberapa di antaranya:`, [{ kind: "incomplete", ids }]);
    }
    case "po.status": {
      const by = (s: string) => env.all.filter((x) => x.status === s).length;
      return ai("Status persetujuan seluruh katalog:", [
        {
          kind: "summary",
          title: "Status persetujuan",
          lines: [`Disetujui: ${by("Disetujui")}`, `Menunggu Review: ${by("Menunggu Review")}`, `Draft: ${by("Draft")}`, `Dikembalikan: ${by("Dikembalikan")}`],
        },
      ]);
    }
    case "po.price":
      return ai(
        "Harga dan tarif dasar berasal dari **PRIME** dan terkunci di CMS. Kalau ada perubahan tarif, ajukan lewat proses tarif di PRIME; katalog akan ikut berubah otomatis setelah sinkronisasi berikutnya (tiap 2 jam).",
      );
    default:
      return ai(
        "Aku bisa bantu kamu: mengecek data yang belum lengkap, menyusun usulan konten, menjelaskan alasan pengajuan dikembalikan, dan merangkum status persetujuan.",
        undefined,
        [
          { label: "Apa yang belum lengkap?", intent: "po.greet" },
          { label: "Ringkas status persetujuan", intent: "po.status" },
        ],
      );
  }
}

/* ============================ ACCOUNT MANAGER ============================ */

const AM_PRESETS: ChatChip[] = [
  { label: "Pelanggan saya bank daerah dengan 25 cabang. Internet cabang sering putus dan belum ada backup.", intent: "am.case", arg: "bank" },
  { label: "Klien retail mau wifi untuk 30 toko, tapi anggarannya terbatas.", intent: "am.case", arg: "retail" },
  { label: "Pemda mau pindahkan server aplikasi layanan publik ke cloud.", intent: "am.case", arg: "pemda" },
];

/** Contoh pertanyaan di beranda AM. */
export const AM_EXAMPLES: ChatChip[] = [
  { label: "Bank 25 cabang, internet sering putus", intent: "am.case", arg: "bank" },
  { label: "Retail butuh wifi di 30 toko", intent: "am.case", arg: "retail" },
  { label: "Pemda mau pindah server ke cloud", intent: "am.case", arg: "pemda" },
  { label: "Kampus butuh internet & keamanan", intent: "am.case", arg: "kampus" },
];

function amGreeting(env: AgentEnv): ChatMsg {
  const e = pageEntity(env);
  const first = env.userName.split(" ")[0];
  if (e && e.level === "l4") {
    return ai(
      `Hai ${first}! Kamu lagi lihat **${e.name}**. Mau aku jelaskan dengan bahasa sederhana, simulasikan harganya, atau carikan produk dari masalah pelanggan?`,
      undefined,
      [
        { label: `Jelaskan ${e.name} dengan bahasa sederhana`, intent: "am.explain" },
        { label: "Simulasikan harga", intent: "am.price" },
        { label: "Bandingkan dengan varian lain", intent: "am.compare" },
        AM_PRESETS[0],
      ],
    );
  }
  return ai(
    `Hai ${first}! Ceritakan kebutuhan pelanggan kamu — pakai bahasa sehari-hari juga boleh — atau lampirkan RFP/profil pelanggan. Nanti aku carikan produk yang cocok, bandingkan, dan simulasikan harganya.`,
    undefined,
    AM_PRESETS,
  );
}

function searchProducts(env: AgentEnv, text: string) {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  return env.all
    .filter((x) => x.level === "l4" && x.lifecycle !== "Retired")
    .map((x) => {
      const hay = [x.name, x.values.summary, x.card?.fit, ...(Array.isArray(x.values.keywords) ? x.values.keywords : []), ...(Array.isArray(x.values.painPoints) ? x.values.painPoints : [])]
        .join(" ")
        .toLowerCase();
      return { x, s: words.reduce((a, w) => a + (hay.includes(w) ? 1 : 0), 0) };
    })
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((r) => r.x.id);
}

function bankReco(env: AgentEnv, lead: string): ChatMsg {
  const items = BANK_CTX.ids.map((id) => env.get(id)).filter(Boolean) as Entity[];
  const all = compareRows(items, BANK_CTX.sites);
  const rows = [
    ...all.filter((r) => r.section === "Kemampuan").map((r) => ({ label: r.label === "Pengelolaan" ? "Pengelolaan 26 lokasi" : r.label, values: r.values, weak: r.weak })),
    ...all.filter((r) => r.label.startsWith("Estimasi")).map((r) => ({ label: "Estimasi biaya", values: r.values, weak: r.weak })),
  ];
  rows.push({ label: "Sesuai anggaran RFP", values: ["Ya", "Ya", "Tidak"], weak: [false, false, true] });
  return ai(
    lead,
    [
      {
        kind: "reco",
        items: [
          { id: BANK_CTX.ids[0], badge: "Paling cocok", tone: "green", pros: ["Jalur cadangan otomatis saat link utama putus", "Semua cabang dipantau dari satu dasbor"], cons: [], est: estimateLabel(items[0], 26).replace("± ", "± ").replace("/bulan", ""), estNote: "/bulan · 26 lokasi" },
          { id: BANK_CTX.ids[1], badge: "Lebih hemat", tone: "dark", pros: ["Jaringan privat aman untuk transaksi"], cons: ["Belum ada failover otomatis"], est: estimateLabel(items[1], 26).replace("/bulan", ""), estNote: "/bulan · 26 lokasi" },
          { id: BANK_CTX.ids[2], badge: "Kapasitas terbesar", tone: "blue", pros: ["Bandwidth besar antar gedung"], cons: ["Hanya untuk lokasi dalam satu kota"], est: estimateLabel(items[2], 26).replace("/bulan", ""), estNote: "/bulan · 26 link" },
        ],
      },
      { kind: "compareTable", ids: BANK_CTX.ids, best: 0, rows },
    ],
    [
      { label: "Simulasikan harga SD-WAN untuk 26 lokasi", intent: "am.price", arg: "suite" },
      { label: "Buka Halaman Perbandingan", intent: "nav.compare" },
      { label: "Buat ringkasan untuk pelanggan", intent: "am.brief" },
      { label: "Kenapa bukan Metro-E?", intent: "am.whynot" },
    ],
    {
      after: "Saran tambahan: B2B Astinet untuk kantor pusat dan proteksi DDoS untuk website. Estimasi dari harga katalog, belum termasuk PPN 11%, bukan penawaran resmi.",
      ctx: { ...BANK_CTX, status: "3 produk direkomendasikan" },
      compareIds: BANK_CTX.ids,
    },
  );
}

function rfpReply(failedNote: string): ChatMsg {
  return ai(
    "Aku sudah baca RFP-nya. Ini kebutuhan utama pelanggan yang aku tangkap:",
    [
      {
        kind: "rfp",
        title: "Ringkasan RFP",
        tag: "Terdeteksi: RFP",
        switchable: true,
        source: "Sumber: RFP hal. 2–5",
        rows: [
          ["Lokasi", "1 kantor pusat (Makassar) + 25 cabang di 4 provinsi"],
          ["Masalah", "Link cabang sering putus, belum ada jalur cadangan, website pernah kena serangan DDoS"],
          ["Target", "SLA ≥ 99,5%, jaringan dikelola terpusat, go-live Q2 2027"],
          ["Anggaran", "± Rp 120 juta/bulan untuk seluruh lokasi"],
        ],
      },
    ],
    [
      { label: "Sebagian cabang masih pakai broadband biasa, belum ada backup.", intent: "am.reco" },
      { label: "Belum tahu, langsung rekomendasikan saja", intent: "am.reco" },
    ],
    {
      after: `${failedNote}Satu hal yang belum ada di RFP: apakah cabang saat ini sudah pakai internet dari provider lain?`,
      ctx: { ...BANK_CTX, status: "RFP terbaca", source: "Diambil dari RFP · bisa diedit" },
    },
  );
}

function billReply(failedNote: string): ChatMsg {
  return ai(
    "Aku sudah baca dokumennya. Ini **tagihan layanan dari provider lain**, bukan RFP, jadi aku bandingkan layanan yang sedang dipakai dengan produk Telkom yang setara.",
    [
      {
        kind: "rfp",
        title: "Isi tagihan",
        tag: "Terdeteksi: tagihan provider lain",
        switchable: true,
        source: "Sumber: tagihan hal. 1–2",
        rows: [
          ["Pelanggan", "PT Sinar Logistik · gudang pusat Surabaya + 12 gudang"],
          ["Layanan", "Broadband bisnis 100 Mbps (bandwidth bersama) di 13 lokasi"],
          ["Biaya", "Rp 4.150.000/lokasi/bulan · total ± Rp 54 jt/bulan"],
          ["Catatan", "3 kali kompensasi gangguan (Sep–Nov 2026) · kontrak berakhir 31 Jan 2027"],
        ],
      },
      {
        kind: "billCompare",
        rows: [
          ["Akses", "Broadband 100 Mbps, dibagi", "B2B Astinet 100 Mbps di pusat (1:1) + B2B Managed SDWAN di 13 lokasi"],
          ["Jaminan layanan", "Tanpa SLA", "SLA 99,5–99,7%"],
          ["Saat link putus", "Tidak ada cadangan", "Pindah otomatis ke jalur cadangan"],
          ["Biaya per bulan", "± Rp 54 jt", "± Rp 45,5 jt (hemat ± 16%)"],
        ],
      },
    ],
    [
      { label: "Simulasikan harga 13 lokasi", intent: "am.price", arg: "bill" },
      { label: "Buat ringkasan perbandingan untuk pelanggan", intent: "am.brief", arg: "bill" },
      { label: "Bandingkan dengan produk lain", intent: "nav.compare", arg: "bill" },
    ],
    {
      after: `${failedNote}Kontraknya berakhir 31 Jan 2027, jadi waktu yang pas untuk menawarkan migrasi mulai Desember. Estimasi dari harga katalog, belum termasuk PPN 11%, bukan penawaran resmi.`,
      ctx: { ...BILL_CTX, status: "Dibandingkan dengan B2B Astinet" },
      compareIds: ["l4-b2b-astinet", "l4-b2b-managed-sdwan-service"],
    },
  );
}

function otherReply(name: string): ChatMsg {
  return ai(
    `Aku sudah baca **${name}**, tapi isinya bukan kebutuhan pelanggan: tidak ada lokasi, masalah, atau anggaran yang bisa aku pakai untuk mencari produk. Jadi aku belum merekomendasikan apa pun.`,
    undefined,
    [
      { label: "Baca sebagai RFP / TOR", intent: "am.asrfp" },
      { label: "Baca sebagai tagihan provider lain", intent: "am.asbill" },
      { label: "Ceritakan tanpa dokumen", intent: "am.nodoc" },
    ],
    { after: "Kalau dokumen ini memang dari pelanggan, pilih jenisnya di bawah, atau unggah RFP/tagihan yang lain.", ctx: { status: "Dokumen bukan kebutuhan pelanggan" } },
  );
}

function amReply(intent: string, arg: string | undefined, env: AgentEnv, text?: string, files?: FileInfo[]): ChatMsg {
  const e = pageEntity(env);
  switch (intent) {
    case "am.upload": {
      const bad = (files ?? []).filter((f) => !f.ok);
      const good = (files ?? []).filter((f) => f.ok);
      if (!good.length)
        return ai(
          bad.length > 1 ? `Maaf, ${bad.length === 2 ? "dua" : bad.length} dokumen ini belum bisa aku baca:` : "Maaf, dokumen ini belum bisa aku baca:",
          [
            {
              kind: "uploadError",
              items: bad.map((f) => ({
                name: f.name,
                reason: f.note === "Gagal dibaca"
                  ? "Foto terlalu buram. Coba unggah versi PDF asli dari pelanggan, atau foto ulang dengan pencahayaan cukup."
                  : f.note === "Terlalu besar"
                    ? `Ukurannya ${fileSize(f.size)}. Kompres atau pisahkan filenya (maks. 20 MB per file).`
                    : `Format ${f.ext.toUpperCase()} belum didukung${f.size > 20 * 1024 * 1024 ? ` dan ukurannya ${fileSize(f.size)}` : ""}. ${f.ext === "zip" ? "Ekstrak dulu, lalu unggah file PDF/DOCX/XLSX di dalamnya (maks. 20 MB per file)." : "Simpan ulang sebagai PDF, DOCX, atau XLSX."}`,
              })),
            },
          ],
          [
            { label: "Unggah ulang dokumen", intent: "ui.upload" },
            { label: "Ceritakan tanpa dokumen", intent: "am.nodoc" },
            { label: "Lihat format yang didukung", intent: "am.formats" },
          ],
          { after: "Sambil menunggu, kamu juga bisa ceritakan kebutuhannya langsung. Misalnya jumlah lokasi, masalah yang dialami, dan perkiraan anggaran.", ctx: { status: "Menunggu dokumen yang bisa dibaca" } },
        );
      const doc = good.find((f) => f.kind === "bill") ?? good.find((f) => f.kind === "rfp") ?? good[0];
      const failedNote = bad.length ? `Catatan: ${bad.map((f) => f.name).join(", ")} belum bisa dibaca, jadi aku pakai dokumen yang terbaca saja. ` : "";
      if (doc.kind === "bill") return billReply(failedNote);
      if (doc.kind === "other") return otherReply(doc.name);
      return rfpReply(failedNote);
    }
    case "am.doctype":
      return ai("Mau aku baca dokumennya sebagai apa? Pilihan ini menentukan cara aku merespon.", undefined, [
        { label: "Baca sebagai RFP / TOR", intent: "am.asrfp" },
        { label: "Baca sebagai tagihan provider lain", intent: "am.asbill" },
        { label: "Ceritakan tanpa dokumen", intent: "am.nodoc" },
      ]);
    case "am.asrfp":
      return rfpReply("");
    case "am.asbill":
      return billReply("");
    case "am.reco":
      return bankReco(env, "Oke, berarti cabang butuh koneksi yang lebih andal plus jalur cadangan. Ini 3 produk yang paling relevan untuk jaringan cabangnya:");
    case "am.case":
      if (arg === "bank")
        return bankReco(
          env,
          "Paham. Untuk bank dengan 1 kantor pusat dan 25 cabang, masalah utamanya link cabang yang tidak andal dan belum ada cadangan. Ini 3 produk yang paling relevan:",
        );
      if (arg === "retail")
        return ai(
          "Untuk 30 toko dengan anggaran terbatas, kombinasi yang biasanya dipakai adalah **B2B HSI (Indibiz)** sebagai internet tiap toko dan **Wifi Managed Services** untuk wifi pelanggan yang bisa jadi media promosi. Ini pilihan dari katalog:",
          [{ kind: "products", ids: ["l4-wifi-managed-services", "l4-b2b-hsi", "l4-wifi-vas-add-on"] }],
          [
            { label: "Simulasikan harga untuk 30 toko", intent: "am.price", arg: "l4-wifi-managed-services" },
            { label: "Buat ringkasan untuk pelanggan", intent: "am.brief", arg: "retail" },
          ],
          { ctx: { customer: "Jaringan retail", sector: "Ritel", initials: "RT", locations: "30 toko", need: "Wifi pelanggan + internet toko", budget: "Terbatas", status: "3 produk direkomendasikan" } },
        );
      if (arg === "kampus")
        return ai(
          "Untuk kampus, biasanya butuh internet dedicated berkapasitas besar plus perlindungan perangkat. Ini yang paling relevan:",
          [{ kind: "products", ids: ["l4-b2b-astinet", "l4-b2b-metro-ethernet-e-line", "l4-b2b-anti-virus-protector"] }],
          [{ label: "Simulasikan harga B2B Astinet", intent: "am.price", arg: "l4-b2b-astinet" }],
          { ctx: { customer: "Kampus", sector: "Pendidikan", initials: "KP", need: "Internet & keamanan", status: "3 produk direkomendasikan" } },
        );
      return ai(
        "Untuk memindahkan server aplikasi layanan publik Pemda ke cloud, ini produk yang paling relevan dari katalog:",
        [{ kind: "products", ids: ["l4-b2b-iaas", "l4-b2b-neucentrix", "l4-managed-application"] }],
        [{ label: "Simulasikan harga B2B IaaS", intent: "am.price", arg: "l4-b2b-iaas" }],
        { ctx: { customer: "Pemerintah daerah", sector: "Pemerintahan", initials: "PD", need: "Server aplikasi ke cloud", status: "3 produk direkomendasikan" } },
      );
    case "am.nomatch":
      return ai(
        "Aku sudah cek 67 produk B2B ICT di katalog. Belum ada satu produk yang langsung menjawab kebutuhan ini secara utuh (antrean + integrasi BPJS + notifikasi WhatsApp).",
        [
          {
            kind: "reco",
            items: [
              { id: "l4-b2b-software-development", badge: "Cocok sebagian", tone: "amber", pros: ["Bisa membangun sistem antrean dan integrasi BPJS sesuai kebutuhan"], cons: ["Notifikasi WhatsApp perlu mitra tambahan"], priceText: "Sesuai lingkup proyek" },
              { id: "l4-sms-advertising-broadcasting", badge: "Cocok sebagian", tone: "amber", pros: ["Bisa kirim notifikasi massal ke pasien via SMS"], cons: ["Bukan WhatsApp, tanpa sistem antrean"], priceText: "Mulai Rp 350/SMS" },
            ],
          },
          {
            kind: "escalate",
            title: "Saranku: ajukan sebagai Solusi Custom",
            desc: "Aku sudah siapkan ringkasan kebutuhan untuk Solution Architect, jadi kamu tidak perlu menjelaskan ulang. Biasanya SA menghubungi dalam 2 hari kerja.",
            lines: ["Pelanggan: rumah sakit swasta (segmen Kesehatan)", "Kebutuhan: antrean pasien + integrasi BPJS + notifikasi WhatsApp", "Produk pendukung: B2B Software Development, SMS Broadcasting"],
          },
        ],
        undefined,
        {
          after: "Kalau ada detail lain (jumlah poli, sistem yang sudah dipakai), ceritakan saja. Bisa jadi ada kombinasi produk yang lebih pas.",
          ctx: { customer: "Rumah sakit swasta", sector: "Kesehatan", initials: "RS", need: "Antrean pasien, integrasi BPJS, notifikasi WhatsApp", status: "Belum ada produk yang cocok" },
        },
      );
    case "am.escalated":
      return ai("Terkirim ke Solution Architect. Tiket **SA-2612-0418** sudah dibuat dan kamu akan dapat notifikasi saat SA menghubungi. Ringkasannya juga aku simpan di percakapan ini.", undefined, undefined, {
        ctx: { status: "Diteruskan ke Solution Architect" },
      });
    case "am.nodoc":
      return ai("Siap. Ceritakan saja: pelanggannya bergerak di bidang apa, berapa lokasi, masalah yang paling mengganggu, dan kira-kira anggarannya.", undefined, AM_PRESETS);
    case "am.formats":
      return ai("Format yang bisa aku baca:\n\n- PDF, DOCX, XLSX (maks. 20 MB per file)\n- PNG/JPG — teks harus terbaca, bukan foto miring atau buram\n- Maks. 5 file per percakapan\n\nFile ZIP perlu diekstrak dulu.", undefined, [
        { label: "Unggah ulang dokumen", intent: "ui.upload" },
        { label: "Pakai contoh RFP", intent: "ui.sample" },
      ]);
    case "am.price": {
      if (arg === "bill")
        return ai(
          "Ini simulasi untuk PT Sinar Logistik: B2B Managed SDWAN di 13 lokasi dan B2B Astinet 100 Mbps di gudang pusat. Ubah angkanya langsung di sini.",
          [{ kind: "estimate", preset: "suite", branches: 12, ddos: false }],
          [{ label: "Buat ringkasan perbandingan untuk pelanggan", intent: "am.brief", arg: "bill" }],
          { ctx: { status: "Simulasi harga dibuat" } },
        );
      if (arg === "suite" || (!arg && !e))
        return ai(
          "Ini simulasi untuk 1 kantor pusat dan 25 cabang: B2B Managed SDWAN di semua lokasi, B2B Astinet untuk kantor pusat, dan proteksi DDoS. Kamu bisa ubah angkanya langsung di sini — harga dari tarif katalog.",
          [{ kind: "estimate", preset: "suite" }],
          [
            { label: "Buat ringkasan untuk pelanggan", intent: "am.brief" },
            { label: "Apa saja yang belum termasuk?", intent: "am.excl" },
          ],
          { ctx: { status: "Simulasi harga dibuat" } },
        );
      const pid = arg ?? e?.id;
      const p = pid ? env.get(pid) : undefined;
      if (!p) return ai("Produk itu belum aku temukan di katalog.");
      if (!p.price)
        return ai(
          `${p.name} harganya sesuai lingkup proyek, jadi belum ada tarif dasar. Hubungi PIC produk atau Solution Architect untuk penawaran.`,
          [{ kind: "products", ids: [p.id] }],
        );
      return ai(`Ini simulasi harga **${p.name}**. Pilih paket, jumlah lokasi, dan durasi kontrak:`, [{ kind: "estimate", preset: "product", productId: p.id }], [
        { label: "Buat ringkasan untuk pelanggan", intent: "am.brief", arg: p.id },
      ]);
    }
    case "am.excl":
      return ai(
        "Yang **belum termasuk** dalam estimasi:\n\n- PPN 11%\n- Biaya survei dan penarikan kabel bila lokasi belum terjangkau fiber (dihitung setelah survei)\n- Perangkat LAN/wifi internal pelanggan\n- Diskon khusus — pengajuan diskon tetap lewat proses approval harga, di luar katalog",
      );
    case "am.whynot":
      return ai(
        "Metro Ethernet itu koneksi titik-ke-titik **dalam satu kota**. Cabang Bank Daerah Nusantara tersebar di 4 provinsi, jadi Metro-E tidak menjangkau semuanya — dan estimasinya ± Rp 91 jt/bulan tanpa jalur cadangan otomatis. **SD-WAN** lebih seimbang: menjangkau seluruh Indonesia, ada failover otomatis, dan masih di bawah anggaran.",
        undefined,
        [{ label: "Simulasikan harga SD-WAN untuk 26 lokasi", intent: "am.price", arg: "suite" }],
      );
    case "am.brief": {
      if (arg === "bill")
        return ai("Ini ringkasan perbandingan yang bisa kamu kirim ke PT Sinar Logistik. Cek lagi angkanya sebelum dikirim ya.", [
          {
            kind: "summary",
            share: true,
            title: "Ringkasan untuk PT Sinar Logistik",
            lines: [
              "Kondisi saat ini: broadband 100 Mbps bandwidth bersama di 13 lokasi, tanpa SLA, ± Rp 54 juta/bulan, 3 kali gangguan dalam 3 bulan terakhir.",
              "Usulan Telkom: B2B Astinet 100 Mbps (dedicated 1:1) di gudang pusat dan B2B Managed SDWAN di 13 lokasi.",
              "Manfaat: SLA 99,5–99,7%, pindah otomatis ke jalur cadangan saat link putus, semua lokasi dipantau dari satu dasbor.",
              "Estimasi biaya: ± Rp 45,5 juta/bulan (hemat ± 16%, belum PPN). Migrasi bisa dimulai sebelum kontrak lama berakhir 31 Jan 2027.",
            ],
          },
        ], undefined, { ctx: { status: "Ringkasan siap dikirim" } });
      if (arg && arg !== "suite") {
        const p = arg === "retail" ? env.get("l4-wifi-managed-services") : env.get(arg);
        return ai("Ini ringkasan yang bisa kamu kirim ke pelanggan. Sesuaikan nama pelanggan sebelum dikirim ya.", [
          {
            kind: "summary",
            share: true,
            title: "Ringkasan solusi untuk pelanggan",
            lines: [
              `Solusi: ${p?.name ?? "-"} — ${p?.card?.desc ?? ""}`,
              `Cocok untuk: ${p?.card?.fit ?? "-"}`,
              `Estimasi biaya: ${p?.card?.price ? `mulai ${rupiah(p.card.price)} ${p.card.unit}` : "sesuai lingkup proyek"} (belum PPN, bukan penawaran resmi).`,
              "Langkah berikutnya: survei lokasi dan penawaran resmi dari tim Telkom.",
            ],
          },
        ]);
      }
      return ai("Ini ringkasan yang bisa kamu kirim ke pelanggan. Cek lagi angkanya sebelum dikirim ya.", [
        {
          kind: "summary",
          share: true,
          title: "Ringkasan solusi untuk Bank Daerah Nusantara",
          lines: [
            "Kebutuhan: jaringan 1 kantor pusat dan 25 cabang yang andal, dengan jalur cadangan otomatis dan proteksi DDoS.",
            "Solusi: B2B Managed SDWAN di 26 lokasi, B2B Astinet 100 Mbps untuk kantor pusat, dan proteksi DDoS.",
            "Manfaat: failover otomatis saat link utama putus, semua cabang dipantau dari satu dasbor, SLA 99,5%.",
            "Estimasi biaya: ± Rp 82,5 juta/bulan harga list, atau ± Rp 75,9 juta/bulan dengan kontrak 36 bulan (belum PPN). Masih di bawah anggaran ± Rp 120 juta/bulan.",
            "Langkah berikutnya: survei lokasi cabang dan workshop desain jaringan bersama Solution Architect.",
          ],
        },
      ], undefined, { ctx: { status: "Ringkasan siap dikirim" } });
    }
    case "am.explain": {
      if (!e) return amGreeting(env);
      const vp = Array.isArray(e.values.valueProps) ? (e.values.valueProps as string[]) : [];
      return ai(
        `Gampangnya, **${e.name}** itu ${String(e.card?.desc || e.values.summary || "layanan Telkom untuk korporat").replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}.\n\nKalimat yang bisa kamu pakai ke pelanggan:\n\n> "Dengan ${e.name}, ${vp[0]?.toLowerCase() ?? "layanan Bapak/Ibu lebih andal"}."`,
        undefined,
        [
          { label: "Simulasikan harga", intent: "am.price" },
          { label: "Bandingkan dengan varian lain", intent: "am.compare" },
        ],
      );
    }
    case "am.compare": {
      const sib = e ? env.get(e.parentIds[0]) : undefined;
      let ids = sib ? sib.childIds.filter((x) => x !== e?.id).slice(0, 3) : [];
      if (e && !ids.length) {
        const l2 = env.get(sib?.parentIds[0] ?? "");
        ids = (l2?.childIds ?? []).flatMap((l3) => env.get(l3)?.childIds ?? []).filter((x) => x !== e.id).slice(0, 3);
      }
      return ai(
        e ? (ids.length ? `Produk sejenis yang sering dibandingkan dengan **${e.name}**:` : "Belum ada produk sejenis di katalog.") : "Buka halaman produk dulu supaya aku tahu produk mana yang mau dibandingkan.",
        ids.length ? [{ kind: "products", ids }] : undefined,
        sib ? [{ label: `Lihat panduan memilih ${sib.name}`, intent: "am.guide" }] : undefined,
      );
    }
    case "am.guide": {
      const sib = e ? env.get(e.parentIds[0]) : undefined;
      return ai(String(sib?.values.variantGuide || "Panduan memilih varian belum diisi oleh Product Owner."));
    }
    case "am.free": {
      const t = (text ?? "").toLowerCase();
      if (files?.length) return amReply("am.upload", undefined, env, text, files);
      if (/tagihan|provider lain|ganti provider/.test(t)) return amReply("am.asbill", undefined, env, text);
      if (/rumah sakit|klinik|antrean|antrian|bpjs|whatsapp|pasien/.test(t)) return amReply("am.nomatch", undefined, env, text);
      if (/broadband|backup|cadangan/.test(t) && /cabang/.test(t)) return amReply("am.reco", undefined, env, text);
      if (/cabang|branch|sd-?wan|bank/.test(t)) return amReply("am.case", "bank", env);
      if (/wifi|toko|retail|cafe|kafe/.test(t)) return amReply("am.case", "retail", env);
      if (/pemda|cloud|server|pemerintah/.test(t)) return amReply("am.case", "pemda", env);
      if (/kampus|universitas|sekolah/.test(t)) return amReply("am.case", "kampus", env);
      if (/harga|tarif|biaya|berapa|budget|anggaran|simulasi/.test(t)) return amReply("am.price", e ? undefined : "suite", env);
      if (/banding|beda|versus|vs/.test(t)) return amReply("am.compare", undefined, env);
      if (/ringkas|rangkum|kirim ke pelanggan/.test(t)) return amReply("am.brief", undefined, env);
      const ids = searchProducts(env, t);
      if (ids.length)
        return ai("Dari cerita kamu, produk ini yang paling relevan. Boleh tambahkan detail seperti jumlah lokasi atau anggaran supaya rekomendasinya lebih tepat?", [{ kind: "products", ids }], [
          { label: "Simulasikan harga produk pertama", intent: "am.price", arg: ids[0] },
        ]);
      return ai("Aku belum menemukan produk yang cocok. Coba ceritakan: pelanggannya bergerak di bidang apa, berapa lokasi, dan apa masalah yang paling mengganggu?", undefined, AM_PRESETS);
    }
    default:
      return amGreeting(env);
  }
}

/* ============================ public API ============================ */

export function greet(env: AgentEnv) {
  return env.role === "po" ? poGreeting(env) : amGreeting(env);
}

export function respond(env: AgentEnv, intent: string, arg?: string, text?: string, files?: FileInfo[]): ChatMsg {
  if (intent === "po.greet" || intent === "am.greet") return greet(env);
  if (intent === "nav.cms") return ai("Siap, aku bukakan halaman CMS-nya.");
  if (intent === "nav.compare")
    return ai("Siap, aku bukakan halaman perbandingannya. Produk dari rekomendasi tadi sudah aku pilihkan.", undefined, undefined, {
      compareIds: arg === "bill" ? ["l4-b2b-astinet", "l4-b2b-managed-sdwan-service", "l4-b2b-vpn-ip"] : BANK_CTX.ids,
    });
  if (env.role === "po") {
    if (intent === "free") {
      const t = (text ?? "").toLowerCase();
      if (/tkdn/.test(t)) return poReply("po.fill", "tkdnValue", env);
      if (/harga|tarif/.test(t)) return poReply("po.price", undefined, env);
      if (/kembali|tolak|approver/.test(t)) return pageEntity(env) ? poReply("po.returned", undefined, env) : poReply("po.returnedAll", undefined, env);
      if (/status|review|setuju/.test(t)) return poReply("po.status", undefined, env);
      if (/lengkap|kurang|kosong|isi/.test(t)) return pageEntity(env) ? poReply("po.next", undefined, env) : poGreeting(env);
      return poReply("unknown", undefined, env);
    }
    return poReply(intent, arg, env);
  }
  return amReply(intent === "free" ? "am.free" : intent, arg, env, text, files);
}

/* ---------- estimate math (shared by chat block and PDP calculator) ---------- */

/** Paket jaringan bank: SD-WAN di semua lokasi + Astinet kantor pusat (+ proteksi DDoS). Harga dari katalog. */
export const SUITE = {
  hq: [
    { label: "50 Mbps", monthly: 5_900_000 },
    { label: "100 Mbps", monthly: 9_750_000 },
    { label: "1 Gbps", monthly: 48_000_000 },
  ],
  site: 2_750_000,
  ddos: 1_250_000,
  installHq: 2_500_000,
  installSite: 1_500_000,
};

export function suiteEstimate(hqIdx: number, branches: number, months: number, ddos: boolean) {
  const hq = SUITE.hq[hqIdx];
  const sites = branches + 1;
  const rows = [
    { label: `B2B Managed SDWAN · ${sites} lokasi`, monthly: SUITE.site * sites },
    { label: `B2B Astinet ${hq.label} · kantor pusat`, monthly: hq.monthly },
    ...(ddos ? [{ label: "Proteksi DDoS (add-on Astinet)", monthly: SUITE.ddos }] : []),
  ];
  const monthly = rows.reduce((a, r) => a + r.monthly, 0);
  const install = SUITE.installHq + SUITE.installSite * sites;
  const discount = months >= 36 ? 0.08 : months >= 24 ? 0.05 : 0;
  const monthlyNet = Math.round(monthly * (1 - discount));
  return { rows, monthly, discount, monthlyNet, install, total: monthlyNet * months + install };
}

export function productEstimate(p: Entity, tierIdx: number, qty: number, months: number, addonIdx: number[]) {
  const pr = p.price!;
  const t = pr.tiers[Math.min(tierIdx, pr.tiers.length - 1)];
  const addon = addonIdx.reduce((a, i) => a + (pr.addons[i]?.monthly ?? 0), 0);
  const monthly = (t.monthly + addon) * qty;
  const discount = months >= 36 ? 0.08 : months >= 24 ? 0.05 : 0;
  const monthlyNet = Math.round(monthly * (1 - discount));
  const install = t.install * qty;
  return { tier: t, monthly, discount, monthlyNet, install, total: monthlyNet * months + install };
}

export { rupiah, l4Under };
