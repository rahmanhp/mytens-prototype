/**
 * Scripted "Agent AI" for the prototype. No LLM call: replies are built from catalog data
 * with simple intent matching, so the conversation feels real but stays deterministic.
 */
import { rupiah } from "./catalog";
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
  | { kind: "estimate"; preset: "suite" | "product"; productId?: string }
  | { kind: "summary"; title: string; lines: string[] }
  | { kind: "incomplete"; ids: string[] };

export interface ChatMsg {
  id: string;
  from: "user" | "ai";
  text: string;
  blocks?: Block[];
  chips?: ChatChip[];
  at: string;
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
export const userMsg = (text: string): ChatMsg => ({ id: mid(), from: "user", text, at: time() });
const ai = (text: string, blocks?: Block[], chips?: ChatChip[]): ChatMsg => ({ id: mid(), from: "ai", text, blocks, chips, at: time() });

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
  { label: "Pelanggan saya bank daerah dengan 25 cabang. Internet cabang sering putus dan website-nya pernah kena DDoS.", intent: "am.case", arg: "bank" },
  { label: "Klien retail mau wifi untuk 30 toko, tapi anggarannya terbatas.", intent: "am.case", arg: "retail" },
  { label: "Pemda minta dashboard untuk memantau layanan publik.", intent: "am.case", arg: "pemda" },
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
    `Hai ${first}! Ceritakan saja masalah pelanggan kamu — pakai bahasa sehari-hari juga boleh. Nanti aku carikan produk yang cocok dari katalog dan simulasikan harganya.`,
    undefined,
    AM_PRESETS,
  );
}

function searchProducts(env: AgentEnv, text: string) {
  const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  return env.all
    .filter((x) => x.level === "l4" && x.lifecycle !== "Retired")
    .map((x) => {
      const hay = [x.name, x.values.summary, ...(Array.isArray(x.values.keywords) ? x.values.keywords : []), ...(Array.isArray(x.values.painPoints) ? x.values.painPoints : [])]
        .join(" ")
        .toLowerCase();
      return { x, s: words.reduce((a, w) => a + (hay.includes(w) ? 1 : 0), 0) };
    })
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((r) => r.x.id);
}

function amReply(intent: string, arg: string | undefined, env: AgentEnv, text?: string): ChatMsg {
  const e = pageEntity(env);
  switch (intent) {
    case "am.case":
      if (arg === "bank")
        return ai(
          "Paham. Jadi masalah utamanya ada tiga: **(1)** link cabang tidak andal, **(2)** tidak ada cadangan saat link putus, dan **(3)** kantor pusat rentan serangan DDoS. Untuk bank daerah dengan 25 cabang, aku rekomendasikan solusi custom **Astinet Enterprise Connectivity Suite** — atau kalau pelanggan mau bertahap, bisa dirakit dari komponennya:",
          [
            { kind: "products", title: "Rekomendasi utama", ids: ["l4-astinet-enterprise-connectivity-suite"] },
            { kind: "products", title: "Atau dirakit bertahap", ids: ["l4-astinet-premium", "l4-astinet-branch-sd-wan", "l4-astinet-bundling-ddos-protection"] },
          ],
          [
            { label: "Simulasikan harga untuk 25 cabang", intent: "am.price", arg: "suite" },
            { label: "Kenapa bukan HSI Bisnis saja?", intent: "am.whynot" },
            { label: "Buatkan ringkasan untuk pelanggan", intent: "am.brief" },
          ],
        );
      if (arg === "retail")
        return ai(
          "Untuk 30 toko dengan anggaran terbatas, kombinasi yang biasanya dipakai adalah **HSI Bisnis** sebagai internet tiap toko dan **Wifi Managed Service (WMS)** untuk wifi pelanggan yang bisa dipakai sebagai media promosi. Ini pilihan dari katalog:",
          [{ kind: "products", ids: searchProducts(env, "wms wifi managed hsi bisnis").slice(0, 3) }],
          [
            { label: "Simulasikan harga untuk 30 toko", intent: "am.price", arg: searchProducts(env, "wifi managed service wms")[0] },
            { label: "Buatkan ringkasan untuk pelanggan", intent: "am.brief" },
          ],
        );
      return ai(
        "Untuk kebutuhan dashboard layanan publik Pemda, katalog punya beberapa produk Smart Government. Yang paling relevan:",
        [{ kind: "products", ids: env.all.filter((x) => x.level === "l4" && x.parentIds[0] === "l3-smart-dashboard").slice(0, 3).map((x) => x.id) }],
        [{ label: "Simulasikan harga", intent: "am.price", arg: env.all.find((x) => x.level === "l4" && x.parentIds[0] === "l3-smart-dashboard")?.id }],
      );
    case "am.price": {
      if (arg === "suite" || (!arg && !e))
        return ai(
          "Ini simulasi untuk bank dengan kantor pusat 1 Gbps dan 25 cabang. Kamu bisa ubah angkanya langsung di sini — harga dihitung dari tarif komponen di PRIME.",
          [{ kind: "estimate", preset: "suite" }],
          [
            { label: "Buatkan ringkasan untuk pelanggan", intent: "am.brief" },
            { label: "Apa saja yang belum termasuk?", intent: "am.excl" },
          ],
        );
      const pid = arg ?? e?.id;
      const p = pid ? env.get(pid) : undefined;
      if (!p) return ai("Produk itu belum aku temukan di katalog.");
      if (!p.price)
        return ai(
          `${p.name} harganya custom per proyek, jadi belum ada tarif dasar di PRIME. Hubungi PIC produk untuk penawaran, atau gunakan produk serupa sebagai gambaran.`,
          [{ kind: "products", ids: [p.id] }],
        );
      return ai(`Ini simulasi harga **${p.name}**. Pilih paket, jumlah lokasi, dan durasi kontrak:`, [{ kind: "estimate", preset: "product", productId: p.id }], [
        { label: "Buatkan ringkasan untuk pelanggan", intent: "am.brief" },
      ]);
    }
    case "am.excl":
      return ai(
        "Yang **belum termasuk** dalam estimasi:\n\n- PPN 11%\n- Biaya survei dan penarikan kabel bila lokasi belum terjangkau fiber (dihitung setelah survei)\n- Perangkat LAN/wifi internal pelanggan\n- Diskon khusus — pengajuan diskon tetap lewat proses approval harga, di luar katalog",
      );
    case "am.whynot":
      return ai(
        "HSI Bisnis itu internet **broadband shared** — kecepatannya bisa turun di jam sibuk dan tidak ada jaminan SLA. Untuk bank, transaksi cabang butuh koneksi yang stabil, jadi lebih tepat pakai link **dedicated** (Astinet) dengan **SD-WAN** supaya ada failover otomatis. HSI Bisnis tetap bisa dipakai sebagai link cadangan murah di cabang kecil.",
        undefined,
        [{ label: "Simulasikan harga", intent: "am.price", arg: "suite" }],
      );
    case "am.brief":
      return ai("Ini ringkasan yang bisa kamu kirim ke pelanggan. Sesuaikan nama pelanggan sebelum dikirim ya.", [
        {
          kind: "summary",
          title: "Ringkasan solusi untuk pelanggan",
          lines: [
            "Kebutuhan: jaringan kantor pusat dan 25 cabang yang stabil, dengan cadangan otomatis dan proteksi DDoS.",
            "Solusi: Astinet Enterprise Connectivity Suite — Astinet Premium 1 Gbps (pusat), Astinet Branch SD-WAN (cabang), DDoS Protection, dan managed service 24/7.",
            "Manfaat: satu kontrak dan satu SLA (99,7% pusat, 99,5% cabang), failover otomatis, serangan DDoS dimitigasi di jaringan Telkom.",
            "Estimasi biaya: Rp 88,35 juta/bulan harga list, atau ± Rp 81,28 juta/bulan dengan potongan kontrak 36 bulan (belum PPN). Harga final setelah survei lokasi.",
            "Langkah berikutnya: workshop desain jaringan bersama solution architect Telkom.",
          ],
        },
      ]);
    case "am.explain": {
      if (!e) return amGreeting(env);
      const vp = Array.isArray(e.values.valueProps) ? (e.values.valueProps as string[]) : [];
      return ai(
        `Gampangnya, **${e.name}** itu ${String(e.values.summary || "layanan Telkom untuk korporat").replace(/^.*? adalah /, "")}\n\nKalimat yang bisa kamu pakai ke pelanggan:\n> "Dengan ${e.name}, ${vp[0]?.toLowerCase() ?? "layanan Bapak/Ibu lebih andal"}."`,
        undefined,
        [
          { label: "Simulasikan harga", intent: "am.price" },
          { label: "Bandingkan dengan varian lain", intent: "am.compare" },
        ],
      );
    }
    case "am.compare": {
      const sib = e ? env.get(e.parentIds[0]) : undefined;
      const ids = sib ? sib.childIds.filter((x) => x !== e?.id).slice(0, 3) : [];
      return ai(
        sib ? `Varian lain di **${sib.name}** yang sering dibandingkan:` : "Buka halaman produk dulu supaya aku tahu varian mana yang mau dibandingkan.",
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
      if (/cabang|branch|sd-?wan|bank/.test(t)) return amReply("am.case", "bank", env);
      if (/wifi|toko|retail|cafe|kafe/.test(t)) return amReply("am.case", "retail", env);
      if (/pemda|dashboard|pemerintah/.test(t)) return amReply("am.case", "pemda", env);
      if (/harga|tarif|biaya|berapa|budget|anggaran/.test(t)) return amReply("am.price", undefined, env);
      if (/banding|beda|versus|vs/.test(t)) return amReply("am.compare", undefined, env);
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

export function respond(env: AgentEnv, intent: string, arg?: string, text?: string): ChatMsg {
  if (intent === "po.greet" || intent === "am.greet") return greet(env);
  if (intent === "nav.cms") return ai("Siap, aku bukakan halaman CMS-nya.");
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
  return amReply(intent === "free" ? "am.free" : intent, arg, env, text);
}

/* ---------- estimate math (shared by chat block and PDP calculator) ---------- */

export const SUITE = {
  hq: [
    { label: "500 Mbps", monthly: 21_000_000 },
    { label: "1 Gbps", monthly: 32_000_000 },
  ],
  branch: 1_980_000,
  ddos: 1_250_000,
  managed: 5_600_000,
  installHq: 5_000_000,
  installBranch: 1_100_000,
};

export function suiteEstimate(hqIdx: number, branches: number, months: number, ddos: boolean) {
  const hq = SUITE.hq[hqIdx];
  const rows = [
    { label: `Astinet Premium ${hq.label} · kantor pusat (harga solusi)`, monthly: Math.round(hq.monthly / 10_000) * 10_000 },
    { label: `Astinet Branch SD-WAN · ${branches} cabang`, monthly: SUITE.branch * branches },
    ...(ddos ? [{ label: "DDoS Protection · kantor pusat", monthly: SUITE.ddos }] : []),
    { label: "Managed service 24/7", monthly: SUITE.managed },
  ];
  const monthly = rows.reduce((a, r) => a + r.monthly, 0);
  const install = SUITE.installHq + SUITE.installBranch * branches;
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
