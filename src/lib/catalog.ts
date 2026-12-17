import raw from "@/data/taxonomy.json";
import { L1_CONTENT, L2_CONTENT, L3_CONTENT, L4_CONTENT, PRICE_OVERRIDES } from "@/data/content";
import type {
  ProductCard,
  ApprovalStatus,
  Contact,
  Doc,
  Entity,
  HistoryItem,
  Level,
  Lifecycle,
  PriceModel,
  ProductType,
  Values,
} from "./types";

type RawL0 = (typeof raw.pillars)[number];
type RawL1 = (typeof raw.l1)[number];
type RawL2 = (typeof raw.l2)[number];
type RawL3 = (typeof raw.l3)[number];
type RawL4 = (typeof raw.l4)[number];

export const PILLARS: RawL0[] = raw.pillars;
/** Nama ramah pelanggan untuk Business Portfolio (L1), dipakai di tampilan AM. */
export const L1_FRIENDLY: Record<string, string> = Object.fromEntries(raw.l1.map((x) => [x.id, x.displayName]));
export const PILLAR_NAME: Record<string, string> = Object.fromEntries(raw.pillars.map((p) => [p.id, p.name]));
export const TYPE_LABEL: Record<ProductType, string> = {
  single: "Single",
  bundling: "Bundling",
  custom: "Solusi Custom",
};

const STATUSES: ApprovalStatus[] = ["Disetujui", "Disetujui", "Disetujui", "Draft", "Menunggu Review", "Dikembalikan"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
function seedDate(seed: number) {
  const m = seed % 12;
  const d = (seed % 27) + 1;
  return `${d} ${MONTHS[m]} 2026`;
}
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const PO_PEOPLE: Contact[] = [
  { name: "Dina Kartika", role: "Product Owner", phone: "+62 812-8810-4412", email: "dina.kartika@telkom.co.id" },
  { name: "Rizky Pratama", role: "Product Owner", phone: "+62 811-1902-3381", email: "rizky.pratama@telkom.co.id" },
  { name: "Sekar Ayuningtyas", role: "Product Owner", phone: "+62 813-2204-5590", email: "sekar.ayu@telkom.co.id" },
  { name: "Bayu Nugroho", role: "Product Owner", phone: "+62 812-7781-0023", email: "bayu.nugroho@telkom.co.id" },
  { name: "Laras Wulandari", role: "Product Owner", phone: "+62 811-3345-7788", email: "laras.w@telkom.co.id" },
];

function seedHistory(name: string, seed: number, status: ApprovalStatus): HistoryItem[] {
  const base: HistoryItem[] = [
    { at: `${(seed % 20) + 3} Jan 2026, 09:12 WIB`, by: "Sistem PRIME", action: `Sinkronisasi data master ${name} dari PRIME` },
    { at: `${(seed % 20) + 5} Feb 2026, 14:30 WIB`, by: "WIDIA OKTAVIA (928600)", action: `mengajukan perubahan konten ${name} (Draft → Menunggu Review)` },
    { at: `${(seed % 20) + 6} Feb 2026, 10:02 WIB`, by: "YANA MAULANA FIRMANSYAH (835900)", action: `menyetujui ${name} (Menunggu Review → Disetujui)` },
  ];
  if (status === "Dikembalikan")
    base.push({
      at: `${(seed % 20) + 2} Nov 2026, 16:40 WIB`,
      by: "YANA MAULANA FIRMANSYAH (835900)",
      action: `mengembalikan ${name} (Menunggu Review → Dikembalikan)`,
      note: "Kontak PIC belum valid dan materi pemasaran perlu versi terbaru.",
    });
  if (status === "Menunggu Review")
    base.push({ at: `${(seed % 20) + 1} Des 2026, 11:20 WIB`, by: "DINA KARTIKA (940112)", action: `mengajukan ${name} untuk disetujui (Draft → Menunggu Review)` });
  return base.reverse();
}

/* ---------- generic content generators (deterministic, with intentional gaps) ---------- */

function genericL4(r: RawL4, l3name: string, l2desc: string): Values {
  const s = r.seed;
  const n = r.name;
  const lc = l3name.toLowerCase();
  const segs = ["DGS", "DSS", "DPS", "RBS"].filter((_, i) => (s >> i) % 2 === 0 || i === 1);
  // Semua konten tampil lengkap. Hanya Keyword (tak terlihat AM) dan Kontak PIC (ada fallback ke
  // Product Owner dari PRIME) yang sengaja kosong di sebagian produk, untuk simulasi pengingat PO.
  return {
    summary: `${r.card.desc} ${l2desc}`,
    keywords: s % 7 === 0 ? [] : [n, l3name, r.businessLine !== "-" ? r.businessLine : "Enterprise"].filter(Boolean),
    segments: segs,
    valueProps: [`Layanan ${l3name} terkelola end-to-end oleh Telkom Group`, "Dukungan purna jual dan NOC 24/7", "Satu kontrak dan satu tagihan untuk seluruh lokasi"],
    painPoints: [`Pelanggan butuh ${lc} yang andal tanpa investasi infrastruktur sendiri`, "Banyak vendor membuat pengelolaan dan penagihan rumit"],
    features: [`Fitur inti ${n}`, "Portal monitoring pelanggan", "Laporan performa bulanan", "Dukungan teknis 24/7"],
    benefitsCustomer: ["Biaya operasional lebih efisien", "Satu pintu layanan dan penagihan", "Gangguan ditangani cepat oleh NOC Telkom"],
    usp: ["Jangkauan layanan nasional Telkom Group", "Bisa dibundel dengan konektivitas Telkom"],
    targetMarket: "Perusahaan menengah–besar, instansi pemerintah, dan BUMN. Pengambil keputusan: Div IT dan Operasional.",
    specs: [`Model layanan: ${r.solutionType === "Custom" ? "Custom per proyek" : "Standar"}`, `Technology Domain: ${r.techDomain}`, `Klasifikasi: ${r.classification}`, `Service usage: ${r.serviceUsage}`],
    sla: s % 2 === 0 ? "Availability 99,5% per bulan" : "Availability 99% per bulan · MTTR 6 jam",
    tkdnValue: 25 + (s % 30) + ((s % 100) / 100),
    tkdnBmp: 15,
    tkdnCert: `${(s % 900) + 100}/SJ-IND.8/TKDN/${(s % 12) + 1}/2025`,
    tkdnValid: `${(s % 27) + 1} ${MONTHS[s % 12]} 2028`,
    promo: s % 11 === 0 ? "Gratis biaya instalasi untuk kontrak minimal 12 bulan hingga 31 Des 2026." : "",
    terms: ["Kontrak minimal 12 bulan", "Harga belum termasuk PPN 11%", "Biaya instalasi dibayar sekali di awal"],
    materials: [
      { name: `Product Brief ${n}.pdf`, type: "PDF", size: `${1 + (s % 3)},${s % 10} MB` },
      { name: `Pitch Deck ${n}.pptx`, type: "PPTX", size: `${4 + (s % 4)},${s % 9} MB` },
    ] as Doc[],
    pic: s % 5 === 1 ? [] : [PO_PEOPLE[s % PO_PEOPLE.length]],
    showInApp: s % 3 !== 2,
    featured: s % 13 === 0,
  };
}

/** Kontak yang ditampilkan ke AM: PIC dari CMS, atau Product Owner dari PRIME bila PIC belum diisi. */
export function displayContacts(e: Entity): Contact[] {
  const pic = Array.isArray(e.values.pic) ? (e.values.pic as Contact[]) : [];
  if (pic.length) return pic;
  const owner = PO_PEOPLE.find((p) => p.name === e.values.owner) ?? PO_PEOPLE[0];
  return [{ ...owner, role: "Product Owner (data PRIME)" }];
}

function genericPrice(r: RawL4): PriceModel | null {
  if (PRICE_OVERRIDES[r.id]) return PRICE_OVERRIDES[r.id];
  const base = r.card.price;
  if (base === null || base === 0) return null;
  const unit = r.card.unit;
  const round = (n: number) => (n >= 1_000_000 ? Math.round(n / 50_000) * 50_000 : n >= 10_000 ? Math.round(n / 5_000) * 5_000 : Math.round(n));
  const install = base >= 1_000_000 ? 1_500_000 : base >= 100_000 ? 500_000 : 0;
  if (r.type === "custom")
    return {
      unit,
      tiers: [
        { label: "Skala kecil", monthly: base, install, hint: "Lingkup awal / pilot" },
        { label: "Skala menengah", monthly: round(base * 2.6), install: install * 2, hint: "Beberapa unit kerja" },
        { label: "Skala besar", monthly: round(base * 5.5), install: install * 4, hint: "Seluruh organisasi" },
      ],
      addons: [{ label: "Managed service 24/7", monthly: 4_500_000 }],
      note: "Estimasi awal. Harga final setelah desain solusi bersama Solution Architect.",
    };
  return {
    unit,
    tiers: [
      { label: "Paket Basic", monthly: base, install, hint: "Kebutuhan dasar" },
      { label: "Paket Standard", monthly: round(base * 1.8), install, hint: "Paling umum dipakai" },
      { label: "Paket Premium", monthly: round(base * 3.1), install: install + 500_000, hint: "SLA & kapasitas lebih tinggi" },
    ],
    addons: [{ label: "Managed service tambahan", monthly: 350_000 }],
    popular: 1,
  };
}

/* ---------- build base entities ---------- */

const l1ById = new Map<string, RawL1>(raw.l1.map((x) => [x.id, x]));
const l2ById = new Map<string, RawL2>(raw.l2.map((x) => [x.id, x]));
const l3ById = new Map<string, RawL3>(raw.l3.map((x) => [x.id, x]));

function status(seed: number): ApprovalStatus {
  return STATUSES[seed % STATUSES.length];
}

export function buildBase(): Record<string, Entity> {
  const out: Record<string, Entity> = {};

  for (const [i, r] of raw.pillars.entries()) {
    const s = hash(r.id);
    out[r.id] = {
      level: "l0",
      id: r.id,
      name: r.name,
      parentIds: [],
      childIds: raw.l1.filter((x) => x.pillar === r.id).map((x) => x.id),
      l1Id: "",
      pillar: r.id,
      color: r.color,
      status: "Disetujui",
      updatedAt: seedDate(s),
      history: seedHistory(r.name, s, "Disetujui"),
      source: "PRIME",
      values: {
        code: r.code,
        name: r.name,
        ownerUnit: "Product Management – Telkom Group",
        description: r.desc,
        displayOrder: i + 1,
        visible: true,
      },
    };
  }

  for (const r of raw.l1) {
    const s = hash(r.id);
    const c = L1_CONTENT[r.id] ?? {};
    out[r.id] = {
      level: "l1",
      id: r.id,
      name: r.name,
      parentIds: [r.pillar],
      childIds: r.l2,
      l1Id: r.id,
      pillar: r.pillar,
      color: r.color,
      status: "Disetujui",
      updatedAt: seedDate(s),
      history: seedHistory(r.name, s, "Disetujui"),
      source: "PRIME",
      values: {
        code: r.code,
        name: r.name,
        pillar: PILLAR_NAME[r.pillar],
        ownerUnit: "Product Management – Telkom Group",
        displayName: r.displayName,
        icon: r.icon,
        tagline: r.tagline,
        description: `${r.tagline} ${r.displayName} adalah Business Portfolio di pillar ${PILLAR_NAME[r.pillar]}.`,
        customerNeeds: r.needs,
        displayOrder: r.order,
        visible: true,
        ...c,
      },
    };
  }

  for (const r of raw.l2) {
    const s = hash(r.id);
    const c = L2_CONTENT[r.id] ?? {};
    const l1 = l1ById.get(r.l1)!;
    const st = status(s);
    out[r.id] = {
      level: "l2",
      id: r.id,
      name: r.name,
      parentIds: [r.l1],
      childIds: r.l3,
      l1Id: r.l1,
      pillar: l1.pillar,
      color: l1.color,
      status: st,
      updatedAt: seedDate(s),
      history: seedHistory(r.name, s, st),
      source: "PRIME",
      values: {
        code: r.code,
        name: r.name,
        parent: l1.name,
        techDomain: r.techDomain,
        description: r.desc,
        useCases: [`Kantor pusat butuh ${r.name.toLowerCase()} yang andal`, "Perusahaan multi-cabang dengan tim IT terbatas", "Instansi pemerintah dengan kebutuhan layanan publik"],
        segments: ["DGS", "DSS", "DPS"],
        visible: true,
        ...c,
      },
    };
  }

  for (const r of raw.l3) {
    const s = hash(r.id);
    const c = L3_CONTENT[r.id] ?? {};
    const l2 = l2ById.get(r.l2[0])!;
    const l1 = l1ById.get(l2.l1)!;
    const kids = raw.l4.filter((x) => x.l3 === r.id);
    const lc = kids.some((k) => k.lifecycle === "Active") ? "Active" : kids[0]?.lifecycle ?? "Active";
    const st = status(s);
    out[r.id] = {
      level: "l3",
      id: r.id,
      name: r.name,
      parentIds: r.l2,
      childIds: r.l4,
      l1Id: l1.id,
      pillar: l1.pillar,
      color: l1.color,
      status: st,
      updatedAt: seedDate(s),
      history: seedHistory(r.name, s, st),
      source: "PRIME",
      values: {
        code: r.code,
        name: r.name,
        portfolios: r.l2.map((id) => l2ById.get(id)!.name),
        techDomain: l2.techDomain,
        lifecycle: lc,
        summary: `${r.name} adalah kelompok produk dasar di portofolio ${l2.name}. ${l2.desc}`,
        valueProps: [`Pilihan varian ${r.name} sesuai kebutuhan dan anggaran pelanggan`, "Didukung infrastruktur dan NOC Telkom Group"],
        painPoints: [`Pelanggan kesulitan memilih ${r.name.toLowerCase()} yang sesuai kebutuhan dan anggaran`, "Layanan saat ini sering terganggu dan sulit dipantau"],
        variantGuide: `Mulai dari varian standar untuk kebutuhan umum, lalu naik ke varian premium bila pelanggan butuh SLA lebih tinggi.`,
        faq: [
          { q: `Berapa lama aktivasi ${r.name}?`, a: "Umumnya 7–14 hari kerja setelah order disetujui, tergantung lokasi dan ketersediaan jaringan." },
          { q: "Apakah bisa digabung dengan layanan Telkom lain?", a: "Bisa. Hubungi Product Owner untuk paket bundling atau solusi custom." },
        ],
        materials: [{ name: `Overview ${r.name}.pdf`, type: "PDF", size: "2,1 MB" }, { name: `Battlecard ${r.name}.pdf`, type: "PDF", size: "780 KB" }],
        visible: true,
        ...c,
      },
    };
  }

  for (const r of raw.l4) {
    const l3 = l3ById.get(r.l3)!;
    const l2 = l2ById.get(l3.l2[0])!;
    const l1 = l1ById.get(l2.l1)!;
    const c = L4_CONTENT[r.id] ?? {};
    const st = r.id in L4_CONTENT ? (r.id === "l4-b2b-astinet" ? "Dikembalikan" : "Disetujui") : status(r.seed);
    const price = genericPrice(r);
    out[r.id] = {
      level: "l4",
      id: r.id,
      name: r.name,
      parentIds: [r.l3],
      childIds: [],
      l1Id: l1.id,
      pillar: l1.pillar,
      color: l1.color,
      status: st,
      updatedAt: seedDate(r.seed),
      history: seedHistory(r.name, r.seed, st),
      source: r.source as "PRIME" | "DCS",
      type: r.type as ProductType,
      lifecycle: r.lifecycle as Lifecycle,
      price,
      card: r.card as ProductCard,
      opco: r.opco,
      values: {
        productId: r.productId,
        pillarName: r.pillarName,
        opcoSource: r.opcoSource,
        techDomain: r.techDomain,
        name: r.name,
        typeLabel: TYPE_LABEL[r.type as ProductType],
        lifecycle: r.lifecycle,
        partner: r.partner,
        owner: r.owner,
        solutionCategory: r.solutionCategory,
        businessLine: r.businessLine,
        classification: r.classification,
        serviceUsage: r.serviceUsage,
        contractCategory: r.contractCategory,
        priceList: price ? price.tiers.map((t) => `${t.label}: ${rupiah(t.monthly)} ${price.unit}`) : ["Sesuai lingkup proyek (custom)"],
        ...genericL4(r, l3.name, l2.desc),
        ...c,
      },
    };
  }
  return out;
}

export function rupiah(n: number) {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

export const RAW = raw;
export const LEVEL_OF = (id: string): Level => id.slice(0, 2) as Level;

/** Teks harga untuk kartu produk, mis. "Rp 1.850.000" + "/bulan", atau "Sesuai lingkup proyek". */
export function cardPrice(e: Entity): { label: string; value: string; unit: string } {
  const c = e.card;
  if (!c) return { label: "", value: "", unit: "" };
  if (c.price === null) return { label: c.priceLabel, value: "Sesuai lingkup proyek", unit: "" };
  if (c.price === 0) return { label: "Biaya", value: "Gratis", unit: c.unit };
  return { label: c.priceLabel, value: rupiah(c.price), unit: c.unit };
}

/** "Rp 71,5 jt" style short rupiah. */
export function rupiahShort(n: number) {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M`;
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  return rupiah(n);
}
