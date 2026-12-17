import { cardPrice, rupiahShort } from "./catalog";
import type { Entity } from "./types";

/** Fakta perbandingan untuk produk di jalur demo. Produk lain memakai data katalog (generik). */
export interface Facts {
  failover: string;
  manage: string;
  reach: string;
  sla: string;
  install: string;
  contract: string;
  /** nilai yang kurang menguntungkan, ditandai oranye di tabel */
  weak?: (keyof Omit<Facts, "weak">)[];
}

const FACTS: Record<string, Facts> = {
  "l4-b2b-managed-sdwan-service": {
    failover: "Pindah otomatis ke jalur cadangan",
    manage: "Satu dasbor, konfigurasi terpusat",
    reach: "Seluruh Indonesia",
    sla: "99,5%",
    install: "± 30 hari",
    contract: "12 bulan",
  },
  "l4-b2b-vpn-ip": {
    failover: "Perlu link cadangan terpisah",
    manage: "Per lokasi oleh tim Telkom",
    reach: "Seluruh Indonesia",
    sla: "99,5%",
    install: "± 21 hari",
    contract: "12 bulan",
    weak: ["failover"],
  },
  "l4-b2b-metro-ethernet-e-line": {
    failover: "Perlu link cadangan terpisah",
    manage: "Per link oleh tim Telkom",
    reach: "Dalam satu kota",
    sla: "99,7%",
    install: "± 45 hari",
    contract: "24 bulan",
    weak: ["failover", "reach", "contract"],
  },
  "l4-b2b-astinet": {
    failover: "Opsional, dengan link kedua",
    manage: "Portal pelanggan per link",
    reach: "Seluruh Indonesia",
    sla: "99,7%",
    install: "± 14–21 hari",
    contract: "12 bulan",
  },
  "l4-b2b-hsi": {
    failover: "Tidak ada jaminan cadangan",
    manage: "Mandiri oleh pelanggan",
    reach: "Area terjangkau fiber",
    sla: "Best effort",
    install: "± 3–7 hari",
    contract: "12 bulan",
    weak: ["failover", "sla"],
  },
};

export function factsOf(e: Entity): Facts {
  if (FACTS[e.id]) return FACTS[e.id];
  const sla = String(e.values.sla ?? "").match(/[\d,]+%/)?.[0] ?? "Sesuai kontrak";
  return {
    failover: "Lihat detail produk",
    manage: e.type === "custom" ? "Dirancang bersama Solution Architect" : `Dikelola ${e.opco ?? "Telkom"}`,
    reach: "Seluruh Indonesia",
    sla,
    install: e.type === "custom" ? "Sesuai lingkup proyek" : "± 14–30 hari",
    contract: "12 bulan",
  };
}

/** Estimasi biaya bulanan untuk n lokasi dari harga mulai di kartu. */
export function estimateFor(e: Entity, n: number) {
  const p = e.card?.price;
  if (!p) return null;
  const perSite = /site|link|lokasi|titik|outlet/.test(e.card?.unit ?? "");
  return perSite ? p * n : p;
}

export function estimateLabel(e: Entity, n: number) {
  const v = estimateFor(e, n);
  return v === null ? "Sesuai lingkup proyek" : `± ${rupiahShort(v)}/bulan`;
}

export interface CompareRow {
  section: string;
  label: string;
  values: string[];
  weak: boolean[];
}

/** Baris tabel perbandingan, dipakai di halaman Bandingkan dan di chat Agent AI. */
export function compareRows(items: Entity[], sites?: number): CompareRow[] {
  const f = items.map(factsOf);
  const row = (section: string, label: string, values: string[], key?: keyof Omit<Facts, "weak">): CompareRow => ({
    section,
    label,
    values,
    weak: f.map((x) => !!key && !!x.weak?.includes(key)),
  });
  return [
    row("Ringkasan", "Apa ini", items.map((e) => e.card?.desc ?? String(e.values.summary ?? ""))),
    row("Ringkasan", "Cocok untuk", items.map((e) => e.card?.fit ?? "-")),
    row("Harga", "Harga mulai", items.map((e) => {
      const p = cardPrice(e);
      return p.unit ? `${p.value} ${p.unit}` : p.value;
    })),
    ...(sites ? [row("Harga", `Estimasi ${sites} lokasi`, items.map((e) => estimateLabel(e, sites).replace("/bulan", "/bulan")))] : []),
    row("Harga", "Kontrak minimal", f.map((x) => x.contract), "contract"),
    row("Kemampuan", "Saat link utama putus", f.map((x) => x.failover), "failover"),
    row("Kemampuan", "Pengelolaan", f.map((x) => x.manage), "manage"),
    row("Kemampuan", "Jangkauan", f.map((x) => x.reach), "reach"),
    row("Kemampuan", "SLA", f.map((x) => x.sla), "sla"),
    row("Kemampuan", "Waktu pasang", f.map((x) => x.install), "install"),
  ];
}

/** Konteks demo "Bank Daerah Nusantara" dari RFP. */
export const BANK_CTX = {
  key: "bank",
  customer: "Bank Daerah Nusantara",
  sector: "Perbankan · Pelanggan existing",
  initials: "BN",
  locations: "26 (1 pusat, 25 cabang)",
  sites: 26,
  need: "Jaringan cabang andal + backup",
  budget: "± Rp 120 jt/bulan",
  budgetValue: 120_000_000,
  target: "Go-live Q2 2027",
  recommended: "l4-b2b-managed-sdwan-service",
  ids: ["l4-b2b-managed-sdwan-service", "l4-b2b-vpn-ip", "l4-b2b-metro-ethernet-e-line"],
};
