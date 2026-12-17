"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Cloud,
  Globe,
  Home,
  LayoutGrid,
  Link2,
  List,
  Phone,
  RadioTower,
  SearchX,
  SatelliteDish,
  Server,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { cardPrice, L1_FRIENDLY, PILLARS, TYPE_LABEL } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import type { Entity, ProductType } from "@/lib/types";
import { Button, Card, cx } from "./ui";

/* ---------------- urutan "paling sering ditawarkan" ---------------- */

export const POPULAR = [
  "l4-b2b-astinet",
  "l4-b2b-hsi",
  "l4-b2b-managed-sdwan-service",
  "l4-wifi-managed-services",
  "l4-b2b-iaas",
  "l4-b2b-anti-virus-protector",
  "l4-b2b-sip-trunk",
  "l4-bigbox",
  "l4-wifi-vas-add-on",
  "l4-b2b-ip-transit",
  "l4-internet-satellite",
  "l4-b2b-iptv",
  "l4-b2b-music",
  "l4-b2b-game-online",
  "l4-b2b-vpn-ip",
  "l4-b2b-metro-ethernet-e-line",
];
export function popularRank(e: Entity) {
  const i = POPULAR.indexOf(e.id);
  return i >= 0 ? i : 100 + (Number(e.values.productId ?? 0) % 1000);
}

export const L1_ICON: Record<string, React.ElementType> = {
  link: Link2,
  cloud: Cloud,
  chart: BarChart3,
  server: Server,
  dish: SatelliteDish,
  globe: Globe,
  tower: RadioTower,
  grid: LayoutGrid,
  phone: Phone,
  phonem: Smartphone,
  home: Home,
  building: Building2,
};
export const L1_TINT: Record<string, string> = {
  link: "bg-s50 text-s500",
  cloud: "bg-i50 text-i500",
  chart: "bg-i50 text-i500",
  server: "bg-t100 text-t700",
  dish: "bg-g50 text-g600",
  globe: "bg-g50 text-g600",
  tower: "bg-w50 text-w500",
  grid: "bg-[#f1e8fb] text-[#6b2fa8]",
  phone: "bg-p50 text-p500",
  phonem: "bg-p50 text-p500",
  home: "bg-s50 text-s500",
  building: "bg-t100 text-t700",
};

/* ---------------- kartu produk ---------------- */

export function ProductLogo({ e, size = "md" }: { e: Entity; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      className={cx(
        "grid shrink-0 place-items-center font-bold text-white",
        size === "sm" && "size-8 rounded-lg text-[11px]",
        size === "md" && "size-10 rounded-xl text-sm",
        size === "lg" && "size-16 rounded-2xl text-lg",
      )}
      style={{ background: e.card?.color ?? e.color }}
      aria-hidden
    >
      {e.card?.initials ?? e.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

const TYPE_PILL: Record<ProductType, string> = {
  single: "bg-t100 text-t700",
  bundling: "bg-[#f1e8fb] text-[#6b2fa8]",
  custom: "bg-[#e3f4f1] text-[#0f6b5e]",
};
export function TypePill({ type }: { type: ProductType }) {
  return <span className={cx("inline-flex h-6 items-center rounded-full px-2.5 text-[11px] font-semibold", TYPE_PILL[type])}>{TYPE_LABEL[type]}</span>;
}

export function subtitleOf(get: (id: string) => Entity | undefined, e: Entity) {
  return `${get(e.parentIds[0])?.name ?? ""} · ${e.opco ?? "Telkom"}`;
}

function CompareCheck({ e }: { e: Entity }) {
  const { compare, toggleCompare } = useStore();
  const on = compare.includes(e.id);
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-t600">
      <input type="checkbox" className="size-4 accent-p500" checked={on} onChange={() => toggleCompare(e.id)} aria-label={`Bandingkan ${e.name}`} />
      Bandingkan
    </label>
  );
}

export function ProductCard({ e }: { e: Entity }) {
  const { get } = useStore();
  const p = cardPrice(e);
  return (
    <Card className="flex flex-col p-5 transition-shadow hover:shadow-md" data-testid="product-card">
      <div className="flex items-start justify-between gap-2">
        <ProductLogo e={e} />
        {e.type && <TypePill type={e.type} />}
      </div>
      <Link href={`/produk/${e.id}`} className="mt-3 font-bold text-t900 hover:text-p500">
        {e.name}
      </Link>
      <p className="text-xs text-t500">{subtitleOf(get, e)}</p>
      <p className="mt-3 line-clamp-3 text-sm text-t600">{e.card?.desc}</p>
      <p className="mt-3 text-xs text-t600">
        <span className="font-semibold text-g600">Cocok untuk</span> {e.card?.fit}
      </p>
      <div className="mt-auto pt-5">
        <p className="text-[11px] text-t500">{p.label}</p>
        <p className="text-lg font-bold text-t900 tabular-nums">
          {p.value} <span className="text-xs font-normal text-t500">{p.unit}</span>
        </p>
        <div className="mt-3 flex items-center justify-between">
          <CompareCheck e={e} />
          <Link href={`/produk/${e.id}`} className="inline-flex items-center gap-1 text-[13px] font-semibold text-p500 hover:underline">
            Lihat detail <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function ProductRow({ e }: { e: Entity }) {
  const { get } = useStore();
  const p = cardPrice(e);
  return (
    <li className="grid items-center gap-4 px-5 py-4 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_180px_150px]" data-testid="product-row">
      <div className="flex min-w-0 gap-3">
        <ProductLogo e={e} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/produk/${e.id}`} className="font-bold text-t900 hover:text-p500">
              {e.name}
            </Link>
            {e.type && <TypePill type={e.type} />}
          </div>
          <p className="text-xs text-t500">{subtitleOf(get, e)}</p>
          <p className="mt-1 line-clamp-2 text-[13px] text-t600">{e.card?.desc}</p>
        </div>
      </div>
      <p className="text-xs text-t600">
        <span className="block font-semibold text-g600">Cocok untuk</span> {e.card?.fit}
      </p>
      <div>
        <p className="text-[11px] text-t500">{p.label}</p>
        <p className="font-bold text-t900 tabular-nums">
          {p.value} <span className="text-xs font-normal text-t500">{p.unit}</span>
        </p>
      </div>
      <div className="flex flex-col items-start gap-2 md:items-end">
        <Link href={`/produk/${e.id}`} className="inline-flex items-center gap-1 text-[13px] font-semibold text-p500 hover:underline">
          Lihat detail <ArrowRight size={14} aria-hidden />
        </Link>
        <CompareCheck e={e} />
      </div>
    </li>
  );
}

export function ViewToggle({ value, onChange }: { value: "grid" | "list"; onChange: (v: "grid" | "list") => void }) {
  return (
    <div className="flex rounded-full border border-t200 bg-white p-1" role="group" aria-label="Tampilan produk">
      {(
        [
          ["grid", "Grid", LayoutGrid],
          ["list", "List", List],
        ] as const
      ).map(([id, label, Icon]) => (
        <button
          key={id}
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={cx("flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold", value === id ? "bg-p500 text-white" : "text-t600 hover:bg-t50")}
        >
          <Icon size={14} aria-hidden /> {label}
        </button>
      ))}
    </div>
  );
}

export function ProductGrid({ items, view }: { items: Entity[]; view: "grid" | "list" }) {
  if (view === "list")
    return (
      <Card>
        <ul className="divide-y divide-t100">
          {items.map((e) => (
            <ProductRow key={e.id} e={e} />
          ))}
        </ul>
      </Card>
    );
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((e) => (
        <ProductCard key={e.id} e={e} />
      ))}
    </div>
  );
}

/* ---------------- bar bandingkan (mengambang) ---------------- */

export function CompareBar() {
  const { compare, get, toggleCompare, setCompare, role } = useStore();
  const router = useRouter();
  if (role !== "am" || !compare.length) return null;
  return (
    <div className="animate-fade-up fixed bottom-6 left-1/2 z-30 flex w-[min(760px,calc(100%-2rem))] -translate-x-1/2 items-center gap-3 rounded-2xl bg-t900 px-4 py-3 text-white shadow-2xl md:ml-[60px]">
      <p className="shrink-0 text-sm font-semibold">{compare.length} produk dipilih</p>
      <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
        {compare.map((id) => (
          <span key={id} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 py-1 pr-1 pl-3 text-xs">
            {get(id)?.name}
            <button aria-label={`Hapus ${get(id)?.name} dari perbandingan`} onClick={() => toggleCompare(id)} className="rounded-full p-0.5 hover:bg-white/20">
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <button onClick={() => setCompare([])} className="shrink-0 text-xs text-white/70 hover:text-white">
        Hapus
      </button>
      <Button size="sm" variant="primary" disabled={compare.length < 2} onClick={() => router.push("/bandingkan")}>
        Bandingkan
      </Button>
    </div>
  );
}

/* ---------------- penjelajah produk (semua produk & kategori) ---------------- */

const PRICE_BUCKETS = [
  { id: "lt500", label: "< Rp 500 rb", test: (n: number | null) => n !== null && n < 500_000 },
  { id: "500-2", label: "Rp 500 rb – 2 jt", test: (n: number | null) => n !== null && n >= 500_000 && n < 2_000_000 },
  { id: "2-5", label: "Rp 2 – 5 jt", test: (n: number | null) => n !== null && n >= 2_000_000 && n <= 5_000_000 },
  { id: "gt5", label: "> Rp 5 jt", test: (n: number | null) => n !== null && n > 5_000_000 },
  { id: "custom", label: "Sesuai lingkup proyek", test: (n: number | null) => n === null },
];
const FIT_TAGS = ["UMKM", "Korporasi", "Perbankan & keuangan", "Pemerintahan", "Pendidikan", "Ritel & hospitality", "Operator & ISP"];

interface F {
  pillar: string[];
  l1: string[];
  l2: string[];
  type: ProductType[];
  price: string[];
  fit: string[];
  opco: string[];
}
const NONE: F = { pillar: [], l1: [], l2: [], type: [], price: [], fit: [], opco: [] };

function match(e: Entity, f: F, skip?: keyof F) {
  const ok = <K extends keyof F>(k: K, test: () => boolean) => k === skip || !f[k].length || test();
  return (
    ok("pillar", () => f.pillar.includes(e.pillar)) &&
    ok("l1", () => f.l1.includes(e.l1Id)) &&
    ok("l2", () => f.l2.some((id) => e.values.__l2 === id)) &&
    ok("type", () => f.type.includes(e.type!)) &&
    ok("price", () => f.price.some((id) => PRICE_BUCKETS.find((b) => b.id === id)!.test(e.card?.price ?? null))) &&
    ok("fit", () => f.fit.some((t) => e.card?.fitTags.includes(t))) &&
    ok("opco", () => f.opco.includes(e.opco ?? ""))
  );
}

export function textMatch(e: Entity, q: string, l3name?: string) {
  const t = q.trim().toLowerCase();
  if (!t) return true;
  const hay = [e.name, e.values.productId, e.card?.desc, e.card?.fit, l3name, e.values.businessLine, L1_FRIENDLY[e.l1Id], e.opco, ...(Array.isArray(e.values.keywords) ? e.values.keywords : [])]
    .join(" ")
    .toLowerCase();
  return t.split(/\s+/).every((w) => hay.includes(w));
}

/**
 * Daftar produk dengan filter, urutan, dan tampilan grid/list.
 * `scope` membatasi ke produk di bawah satu entitas (halaman kategori); tanpa scope = semua produk.
 */
export function ProductBrowser({
  items,
  scope,
  q,
  onResetQuery,
  onQuery,
}: {
  items: Entity[];
  scope?: Entity;
  q: string;
  onResetQuery?: () => void;
  onQuery?: (q: string) => void;
}) {
  const { get } = useStore();
  const [f, setF] = useState<F>(NONE);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState<"popular" | "name" | "price">("popular");
  const [page, setPage] = useState(0);
  const pageSize = 12;

  // L2 tiap produk (untuk filter sub-kategori di halaman kategori)
  const withL2 = useMemo(
    () => items.map((e) => ({ ...e, values: { ...e.values, __l2: get(e.parentIds[0])?.parentIds[0] ?? "" } })),
    [items, get],
  );
  const base = useMemo(() => withL2.filter((e) => textMatch(e, q, get(e.parentIds[0])?.name)), [withL2, q, get]);
  const rows = useMemo(() => {
    const r = base.filter((e) => match(e, f));
    if (sort === "name") return [...r].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "price") return [...r].sort((a, b) => (a.card?.price ?? Infinity) - (b.card?.price ?? Infinity));
    return [...r].sort((a, b) => popularRank(a) - popularRank(b));
  }, [base, f, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const p = Math.min(page, pages - 1);
  const active = Object.values(f).reduce((a, v) => a + v.length, 0);

  const count = (k: keyof F, test: (e: Entity) => boolean) => base.filter((e) => match(e, f, k) && test(e)).length;
  const toggle = (k: keyof F, v: string) => {
    setPage(0);
    setF((s) => ({ ...s, [k]: (s[k] as string[]).includes(v) ? (s[k] as string[]).filter((x) => x !== v) : [...(s[k] as string[]), v] }));
  };

  const groups: { key: keyof F; title: string; opts: { v: string; l: string; n: number }[]; more?: number }[] = [];
  if (!scope) {
    groups.push({ key: "pillar", title: "Business Pillar (L0)", opts: PILLARS.map((x) => ({ v: x.id, l: x.name, n: count("pillar", (e) => e.pillar === x.id) })) });
    const l1ids = [...new Set(items.map((e) => e.l1Id))];
    groups.push({ key: "l1", title: "Kategori (L1)", opts: l1ids.map((id) => ({ v: id, l: L1_FRIENDLY[id], n: count("l1", (e) => e.l1Id === id) })) });
  } else if (scope.level === "l0" || scope.level === "l1") {
    const kids = scope.level === "l0" ? scope.childIds : scope.childIds;
    const key: keyof F = scope.level === "l0" ? "l1" : "l2";
    groups.push({
      key,
      title: scope.level === "l0" ? "Kategori (L1)" : "Sub-kategori (L2)",
      opts: kids.map((id) => ({
        v: id,
        l: scope.level === "l0" ? L1_FRIENDLY[id] : get(id)?.name ?? id,
        n: count(key, (e) => (key === "l1" ? e.l1Id === id : e.values.__l2 === id)),
      })),
    });
  }
  groups.push({ key: "type", title: "Tipe produk", opts: (["single", "bundling", "custom"] as ProductType[]).map((t) => ({ v: t, l: TYPE_LABEL[t], n: count("type", (e) => e.type === t) })) });
  groups.push({ key: "price", title: "Kisaran harga", opts: PRICE_BUCKETS.map((b) => ({ v: b.id, l: b.label, n: count("price", (e) => b.test(e.card?.price ?? null)) })) });
  groups.push({ key: "fit", title: "Cocok untuk", opts: FIT_TAGS.map((t) => ({ v: t, l: t, n: count("fit", (e) => !!e.card?.fitTags.includes(t)) })) });
  const opcos = [...new Set(items.map((e) => e.opco ?? ""))]
    .map((o) => ({ v: o, l: o, n: count("opco", (e) => e.opco === o) }))
    .sort((a, b) => b.n - a.n);
  groups.push({ key: "opco", title: "Penyedia", opts: opcos, more: Math.max(0, opcos.length - 6) });

  return (
    <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
      <FilterPanel groups={groups} f={f} toggle={toggle} active={active} reset={() => setF(NONE)} />
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-t900" aria-live="polite">
            Menampilkan {rows.length} produk{q.trim() && <span className="font-normal text-t500"> untuk &ldquo;{q.trim()}&rdquo;</span>}
          </p>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="sort">
              Urutkan
            </label>
            <select id="sort" value={sort} onChange={(x) => setSort(x.target.value as typeof sort)} className="h-10 rounded-full border border-t200 bg-white px-4 text-[13px]">
              <option value="popular">Urutkan: Paling sering ditawarkan</option>
              <option value="name">Urutkan: Nama A–Z</option>
              <option value="price">Urutkan: Harga terendah</option>
            </select>
            <ViewToggle value={view} onChange={setView} />
          </div>
        </div>
        {rows.length > 0 && <AgentNudge />}
        {rows.length ? (
          <>
            <ProductGrid items={rows.slice(p * pageSize, p * pageSize + pageSize)} view={view} />
            <div className="flex items-center justify-between text-xs text-t500">
              <span>
                {p * pageSize + 1}–{Math.min((p + 1) * pageSize, rows.length)} dari {rows.length} produk
              </span>
              <div className="flex items-center gap-1">
                <button className="rounded-lg px-2.5 py-1.5 hover:bg-white disabled:opacity-40" disabled={p === 0} onClick={() => setPage(p - 1)}>
                  Sebelumnya
                </button>
                <span className="px-2 tabular-nums">
                  {p + 1} / {pages}
                </span>
                <button className="rounded-lg px-2.5 py-1.5 hover:bg-white disabled:opacity-40" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        ) : (
          <Card className="flex flex-col items-center px-6 py-12 text-center">
            <div className="mb-4 grid size-14 place-items-center rounded-full bg-t50 text-t400">
              <SearchX size={24} aria-hidden />
            </div>
            <p className="text-lg font-semibold text-t900">Produk tidak ditemukan</p>
            <p className="mt-1 text-sm text-t500">Silakan periksa filter atau kata kunci yang kamu masukkan.</p>
            {onQuery && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-t500">
                Coba:
                {["cloud", "server virtual", "IaaS", "data center"].map((x) => (
                  <button key={x} onClick={() => onQuery(x)} className="rounded-full border border-t200 px-3 py-1 text-t700 hover:border-p300 hover:text-p500">
                    {x}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-5 flex max-w-xl flex-wrap items-center gap-4 rounded-2xl border border-s50 bg-s25 px-5 py-4 text-left text-[13px] text-s500">
              <p className="min-w-[240px] flex-1">
                Kamu bisa menceritakan kebutuhan pelanggan ke Agent AI jika masih belum menemukan produk yang cocok. Agent AI bisa menyarankan Solusi Custom jika rekomendasi produk lain belum ditemukan.
              </p>
              <Button variant="primary" icon={Sparkles} href="/asisten">
                Tanya Agent AI
              </Button>
            </div>
            <button
              onClick={() => {
                setF(NONE);
                onResetQuery?.();
              }}
              className="mt-4 text-sm font-semibold text-p500 hover:underline"
            >
              Reset Filter
            </button>
          </Card>
        )}
      </div>
    </div>
  );
}

export function AgentNudge() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-s50 bg-s25 px-4 py-3 text-[13px] text-t700">
      <span>Bingung dalam menentukan produk yang cocok? Ceritakan kebutuhan pelanggan atau unggah RFP ke Agent AI untuk mendapatkan rekomendasi dan komparasi produk yang kamu pilih.</span>
      <Link href="/asisten" className="inline-flex items-center gap-1 font-semibold text-p500 hover:underline">
        Tanya Agent AI <ArrowRight size={14} aria-hidden />
      </Link>
    </div>
  );
}

function FilterPanel({
  groups,
  f,
  toggle,
  active,
  reset,
}: {
  groups: { key: keyof F; title: string; opts: { v: string; l: string; n: number }[]; more?: number }[];
  f: F;
  toggle: (k: keyof F, v: string) => void;
  active: number;
  reset: () => void;
}) {
  const [more, setMore] = useState(false);
  return (
    <Card className="h-fit p-5" aria-label="Filter produk">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-t900">Filter</p>
        {active > 0 && (
          <button onClick={reset} className="text-xs font-semibold text-p500 hover:underline">
            Reset
          </button>
        )}
      </div>
      {groups.map((g) => (
        <fieldset key={g.key} className="mt-4 border-t border-t100 pt-4">
          <legend className="mb-2 text-[13px] font-semibold text-t900">{g.title}</legend>
          <div className="space-y-1.5">
            {(g.more && !more ? g.opts.slice(0, 6) : g.opts).map((o) => (
              <label key={o.v} className="flex cursor-pointer items-center gap-2 text-[13px] text-t700">
                <input type="checkbox" className="size-4 accent-p500" checked={(f[g.key] as string[]).includes(o.v)} onChange={() => toggle(g.key, o.v)} />
                <span className="flex-1">{o.l}</span>
                <span className="text-[11px] text-t400 tabular-nums">{o.n}</span>
              </label>
            ))}
            {!!g.more && (
              <button onClick={() => setMore((m) => !m)} className="text-[12px] font-semibold text-p500 hover:underline">
                {more ? "Tampilkan lebih sedikit" : `+ ${g.more} penyedia lainnya`}
              </button>
            )}
          </div>
        </fieldset>
      ))}
    </Card>
  );
}
