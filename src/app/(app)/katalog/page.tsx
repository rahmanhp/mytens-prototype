"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Boxes,
  ChevronRight,
  Download,
  LayoutGrid,
  ListTree,
  Package,
  PencilRuler,
  Puzzle,
  Rows3,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { DownloadModal, hrefOf } from "@/components/catalog-bits";
import { usePageContext, useChat } from "@/components/chat";
import { ProductTable } from "@/components/product-list";
import { Button, Card, Chip, Collapse, cx, HeroArt, Modal, Toggle } from "@/components/ui";
import { PILLARS, PILLAR_NAME } from "@/lib/catalog";
import { completeness, l4Under, useStore } from "@/lib/store";
import type { ApprovalStatus, Entity, Lifecycle, ProductType } from "@/lib/types";

type View = "portofolio" | "pohon" | "daftar";
interface Filters {
  pillar: string;
  l1: string;
  types: ProductType[];
  lifecycle: Lifecycle[];
  owner: "" | "telkom" | "anak";
  tkdn: boolean;
  promo: boolean;
  incomplete: boolean;
  status: ApprovalStatus[];
}
const EMPTY: Filters = { pillar: "", l1: "", types: [], lifecycle: [], owner: "", tkdn: false, promo: false, incomplete: false, status: [] };

const TYPE_CARDS: { id: ProductType; title: string; desc: string; icon: React.ElementType; tint: string }[] = [
  { id: "single", title: "Single", desc: "Satu layanan yang bisa langsung dijual.", icon: Package, tint: "bg-s50 text-s500" },
  { id: "bundling", title: "Bundling", desc: "Paket beberapa layanan dengan harga paket.", icon: Boxes, tint: "bg-[#f1e8fb] text-[#6b2fa8]" },
  { id: "custom", title: "Solusi Custom", desc: "Dirakit per proyek bersama solution architect.", icon: Puzzle, tint: "bg-[#e3f4f1] text-[#0f6b5e]" },
];

export default function KatalogPage() {
  usePageContext("katalog");
  const { all, role, get } = useStore();
  const { setOpen } = useChat();
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filters>(EMPTY);
  const [view, setView] = useState<View>("portofolio");
  const [showFilter, setShowFilter] = useState(false);
  const [showDl, setShowDl] = useState(false);

  const l1s = useMemo(() => all.filter((e) => e.level === "l1").sort((a, b) => Number(a.values.displayOrder) - Number(b.values.displayOrder)), [all]);
  const l4s = useMemo(() => all.filter((e) => e.level === "l4"), [all]);

  const activeCount =
    (f.pillar ? 1 : 0) + (f.l1 ? 1 : 0) + f.types.length + f.lifecycle.length + (f.owner ? 1 : 0) + (f.tkdn ? 1 : 0) + (f.promo ? 1 : 0) + (f.incomplete ? 1 : 0) + f.status.length;
  const searching = q.trim().length > 0 || activeCount > 0;

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return l4s.filter((e) => {
      if (f.pillar && e.pillar !== f.pillar) return false;
      if (f.l1 && e.l1Id !== f.l1) return false;
      if (f.types.length && !f.types.includes(e.type!)) return false;
      if (f.lifecycle.length && !f.lifecycle.includes(e.lifecycle!)) return false;
      if (f.owner === "telkom" && e.values.partner !== "Telekomunikasi Indonesia, PT") return false;
      if (f.owner === "anak" && e.values.partner === "Telekomunikasi Indonesia, PT") return false;
      if (f.tkdn && typeof e.values.tkdnValue !== "number") return false;
      if (f.promo && !e.values.promo) return false;
      if (f.incomplete && completeness(e).pct >= 100) return false;
      if (f.status.length && !f.status.includes(e.status)) return false;
      if (t) {
        const hay = [e.name, e.values.productId, e.values.summary, ...(Array.isArray(e.values.keywords) ? e.values.keywords : []), get(e.parentIds[0])?.name]
          .join(" ")
          .toLowerCase();
        if (!t.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }, [l4s, f, q, get]);

  const typeCount = (t: ProductType) => l4s.filter((e) => e.type === t).length;
  const effectiveView: View = searching && view === "portofolio" ? "daftar" : view;
  const visibleL1 = l1s.filter((e) => !f.pillar || e.pillar === f.pillar);

  return (
    <div className="space-y-6">
      {/* Page title */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-t900">
            Katalog Produk <span className="ml-1 text-base font-medium text-t400">{l4s.length} produk</span>
          </h1>
          <p className="mt-1 text-sm text-t500">Telusuri dari Business Portfolio sampai varian produk, atau langsung cari.</p>
        </div>
        <div className="flex gap-2">
          <Button icon={Download} onClick={() => setShowDl(true)}>
            Unduh Data
          </Button>
          {role === "po" && (
            <Button icon={PencilRuler} href="/cms">
              Kelola di CMS
            </Button>
          )}
        </div>
      </div>

      {/* Search hero */}
      <div className="relative overflow-hidden rounded-3xl">
        <HeroArt color="#1d2b6b" seed={5} />
        <div className="relative px-8 py-9">
          <p className="text-sm font-semibold text-[#ffc94d]">{role === "am" ? "Cari produk untuk pelanggan" : "Cari produk di katalog"}</p>
          <h2 className="mt-1 max-w-2xl text-2xl font-bold text-white">Produk apa yang kamu butuhkan hari ini?</h2>
          <div className="mt-5 flex max-w-3xl flex-col gap-2 sm:flex-row">
            <div className="flex h-12 flex-1 items-center gap-2 rounded-full bg-white px-4">
              <Search size={18} className="text-t400" aria-hidden />
              <label htmlFor="q" className="sr-only">
                Cari produk
              </label>
              <input
                id="q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama produk, Product ID, atau kata kunci…"
                className="h-full flex-1 bg-transparent text-sm outline-none placeholder:text-t300"
              />
              {q && (
                <button aria-label="Hapus pencarian" onClick={() => setQ("")} className="rounded-full p-1 text-t400 hover:bg-t50">
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilter(true)}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-white/15 px-5 text-sm font-semibold text-white backdrop-blur hover:bg-white/25"
            >
              <SlidersHorizontal size={16} aria-hidden /> Filter
              {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-p500 text-[11px]">{activeCount}</span>}
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/70">
            <span>Populer:</span>
            {["Astinet", "SD-WAN", "DDoS", "HSI Bisnis", "SIP Trunk"].map((s) => (
              <button key={s} onClick={() => setQ(s)} className="rounded-full border border-white/25 px-3 py-1 text-white/90 hover:bg-white/10">
                {s}
              </button>
            ))}
            {role === "am" && (
              <button onClick={() => setOpen(true)} className="ml-auto inline-flex items-center gap-1.5 font-semibold text-[#ffc94d] hover:underline">
                <Sparkles size={14} aria-hidden /> Belum yakin? Ceritakan masalah pelanggan ke Agent AI
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Type entry */}
      <div className="grid gap-3 sm:grid-cols-3">
        {TYPE_CARDS.map((t) => {
          const on = f.types.length === 1 && f.types[0] === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setF((s) => ({ ...s, types: on ? [] : [t.id] }))}
              aria-pressed={on}
              className={cx(
                "group flex items-center gap-4 rounded-2xl border bg-white p-4 text-left transition-colors",
                on ? "border-p500 ring-1 ring-p500" : "border-t100 hover:border-t300",
              )}
            >
              <span className={cx("grid size-11 shrink-0 place-items-center rounded-xl", t.tint)}>
                <t.icon size={20} aria-hidden />
              </span>
              <span className="flex-1">
                <span className="flex items-baseline justify-between">
                  <span className="font-semibold text-t900">{t.title}</span>
                  <span className="text-sm font-semibold text-t400 tabular-nums">{typeCount(t.id)}</span>
                </span>
                <span className="text-xs text-t500">{t.desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Business Pillar">
          {[{ id: "", name: "Semua pillar" }, ...PILLARS].map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={f.pillar === p.id}
              onClick={() => setF((s) => ({ ...s, pillar: p.id, l1: "" }))}
              className={cx("h-9 rounded-full px-4 text-sm font-medium", f.pillar === p.id ? "bg-t900 text-white" : "bg-white text-t600 hover:bg-t50")}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex rounded-full border border-t200 bg-white p-1" role="group" aria-label="Tampilan">
          {(
            [
              ["portofolio", "Portofolio", LayoutGrid],
              ["pohon", "Pohon taksonomi", ListTree],
              ["daftar", "Daftar produk", Rows3],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              aria-pressed={effectiveView === id}
              className={cx("flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium", effectiveView === id ? "bg-p500 text-white" : "text-t600 hover:bg-t50")}
            >
              <Icon size={15} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {f.l1 && <Chip>{get(f.l1)?.name}</Chip>}
          {f.types.map((t) => (
            <Chip key={t}>{TYPE_CARDS.find((x) => x.id === t)?.title}</Chip>
          ))}
          {f.lifecycle.map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
          {f.owner && <Chip>{f.owner === "telkom" ? "Telkom" : "Anak perusahaan"}</Chip>}
          {f.tkdn && <Chip>Bersertifikat TKDN</Chip>}
          {f.promo && <Chip>Ada promo</Chip>}
          {f.incomplete && <Chip>Belum lengkap</Chip>}
          {f.status.map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
          <button onClick={() => setF(EMPTY)} className="text-sm font-semibold text-p500 hover:underline">
            Hapus semua filter
          </button>
        </div>
      )}

      {effectiveView === "portofolio" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleL1.map((l1, i) => (
            <PortfolioCard key={l1.id} e={l1} seed={i + 1} />
          ))}
        </div>
      )}

      {effectiveView === "pohon" && <TreeView l1s={visibleL1} filtered={new Set(filtered.map((x) => x.id))} searching={searching} />}

      {effectiveView === "daftar" && (
        <Card>
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <p className="text-sm text-t600">
              {searching ? (
                <>
                  <strong className="text-t900">{filtered.length}</strong> produk cocok{q && <> untuk &ldquo;{q}&rdquo;</>}
                </>
              ) : (
                <>Semua produk</>
              )}
            </p>
          </div>
          <ProductTable items={filtered} />
        </Card>
      )}

      <FilterModal open={showFilter} onClose={() => setShowFilter(false)} value={f} onApply={setF} l1s={l1s} count={(x) => countWith(l4s, x)} />
      <DownloadModal open={showDl} onClose={() => setShowDl(false)} filtered={filtered} total={l4s} />
    </div>
  );
}

function countWith(l4s: Entity[], f: Filters) {
  return l4s.filter(
    (e) =>
      (!f.pillar || e.pillar === f.pillar) &&
      (!f.l1 || e.l1Id === f.l1) &&
      (!f.types.length || f.types.includes(e.type!)) &&
      (!f.lifecycle.length || f.lifecycle.includes(e.lifecycle!)) &&
      (!f.tkdn || typeof e.values.tkdnValue === "number") &&
      (!f.promo || !!e.values.promo) &&
      (!f.owner || (f.owner === "telkom") === (e.values.partner === "Telekomunikasi Indonesia, PT")) &&
      (!f.incomplete || completeness(e).pct < 100) &&
      (!f.status.length || f.status.includes(e.status)),
  ).length;
}

function PortfolioCard({ e, seed }: { e: Entity; seed: number }) {
  const { get, all } = useStore();
  const l2 = e.childIds.map(get).filter(Boolean) as Entity[];
  const l4count = l4Under(all, e).length;
  const l3count = new Set(l2.flatMap((x) => x.childIds)).size;
  return (
    <Card className="group flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <Link href={hrefOf(e)} className="relative block h-32">
        <HeroArt color={e.color} seed={seed} />
        <div className="relative flex h-full flex-col justify-between p-5">
          <span className="w-fit rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{PILLAR_NAME[e.pillar]}</span>
          <h3 className="text-lg font-bold text-white">{e.name}</h3>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-t600">{String(e.values.tagline ?? "")}</p>
        <div className="mt-3 flex gap-4 text-xs text-t500">
          <span>
            <strong className="text-t900 tabular-nums">{l2.length}</strong> Product Portfolio
          </span>
          <span>
            <strong className="text-t900 tabular-nums">{l3count}</strong> Basic Product
          </span>
          <span>
            <strong className="text-t900 tabular-nums">{l4count}</strong> varian
          </span>
        </div>
        <ul className="mt-4 flex-1 space-y-1 border-t border-t100 pt-3">
          {l2.map((x) => (
            <li key={x.id}>
              <Link href={hrefOf(x)} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-t700 hover:bg-t50 hover:text-p500">
                {x.name}
                <ChevronRight size={15} className="text-t300" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <Link href={hrefOf(e)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-p500 hover:underline">
          Lihat portofolio <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
    </Card>
  );
}

interface TreeCtx {
  open: Record<string, boolean>;
  toggle: (id: string) => void;
  count: (e: Entity) => number;
  get: (id: string) => Entity | undefined;
  filtered: Set<string>;
  searching: boolean;
}

const LEVEL_TAG: Record<string, string> = { l1: "L1", l2: "L2", l3: "L3", l4: "L4" };

/** Satu baris pohon: chevron untuk buka/tutup, seluruh sisa baris bisa diklik ke halaman levelnya. */
function TreeRow({ e, depth, ctx }: { e: Entity; depth: number; ctx: TreeCtx }) {
  const n = ctx.count(e);
  if (ctx.searching && n === 0) return null;
  const isOpen = !!ctx.open[e.id] || (ctx.searching && depth < 3);
  const kids = (e.childIds.map(ctx.get).filter(Boolean) as Entity[]).filter((k) => k.level !== "l4" || !ctx.searching || ctx.filtered.has(k.id));
  const isLeaf = e.level === "l4";
  return (
    <li>
      <div className={cx("group flex items-center rounded-xl transition-colors hover:bg-p25", depth === 0 ? "min-h-12" : "min-h-10")} style={{ paddingLeft: 8 + depth * 28 }}>
        {isLeaf ? (
          <span className="size-8 shrink-0" />
        ) : (
          <button
            aria-label={isOpen ? `Tutup ${e.name}` : `Buka ${e.name}`}
            aria-expanded={isOpen}
            onClick={() => ctx.toggle(e.id)}
            className="grid size-8 shrink-0 place-items-center rounded-full text-t500 hover:bg-white hover:text-p500 focus-visible:outline-2 focus-visible:outline-s500"
          >
            <ChevronRight size={16} className={cx("transition-transform duration-300 ease-out", isOpen && "rotate-90")} aria-hidden />
          </button>
        )}
        <Link href={hrefOf(e)} className="flex min-w-0 flex-1 items-center gap-2 self-stretch py-2 pr-3 pl-1 focus-visible:outline-2 focus-visible:outline-s500">
          <span className="w-7 shrink-0 text-[10px] font-bold text-t400">{LEVEL_TAG[e.level]}</span>
          <span className={cx("truncate group-hover:text-p500", depth === 0 ? "font-semibold text-t900" : isLeaf ? "text-sm text-t700" : "text-t800")}>{e.name}</span>
          {!isLeaf && <span className="shrink-0 rounded-md bg-t50 px-2 py-0.5 text-[11px] text-t500 tabular-nums group-hover:bg-white">{n} produk</span>}
          {e.level === "l3" && e.parentIds.length > 1 && <span className="shrink-0 rounded-md bg-i25 px-2 py-0.5 text-[11px] text-i500">muncul di {e.parentIds.length} portofolio</span>}
          <span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-semibold text-p500 opacity-0 transition-opacity group-hover:opacity-100">
            Buka {LEVEL_TAG[e.level]} <ArrowRight size={14} aria-hidden />
          </span>
        </Link>
      </div>
      {!isLeaf && (
        <Collapse open={isOpen}>
          <ul>
            {kids.map((k) => (
              <TreeRow key={k.id} e={k} depth={depth + 1} ctx={ctx} />
            ))}
          </ul>
        </Collapse>
      )}
    </li>
  );
}

function TreeView({ l1s, filtered, searching }: { l1s: Entity[]; filtered: Set<string>; searching: boolean }) {
  const { get, all } = useStore();
  const [open, setOpen] = useState<Record<string, boolean>>({ "l1-enterprise-connectivity": true, "l2-internet-dedicated": true, "l3-astinet": true });
  const ctx: TreeCtx = {
    open,
    toggle: (id) => setOpen((o) => ({ ...o, [id]: !o[id] })),
    count: (e) => l4Under(all, e).filter((x) => !searching || filtered.has(x.id)).length,
    get,
    filtered,
    searching,
  };
  const allIds = all.filter((e) => e.level !== "l4").map((e) => e.id);
  return (
    <Card className="p-3">
      <div className="flex justify-end gap-2 px-2 pb-2">
        <button onClick={() => setOpen(Object.fromEntries(allIds.map((i) => [i, true])))} className="rounded-full px-3 py-1.5 text-xs font-semibold text-t600 hover:bg-t50">
          Buka semua
        </button>
        <button onClick={() => setOpen({})} className="rounded-full px-3 py-1.5 text-xs font-semibold text-t600 hover:bg-t50">
          Tutup semua
        </button>
      </div>
      <ul className="divide-y divide-t50">
        {l1s.map((e) => (
          <TreeRow key={e.id} e={e} depth={0} ctx={ctx} />
        ))}
      </ul>
    </Card>
  );
}

function FilterModal({
  open,
  onClose,
  value,
  onApply,
  l1s,
  count,
}: {
  open: boolean;
  onClose: () => void;
  value: Filters;
  onApply: (f: Filters) => void;
  l1s: Entity[];
  count: (f: Filters) => number;
}) {
  const { role } = useStore();
  const [d, setD] = useState<Filters>(value);
  const [lastOpen, setLastOpen] = useState(false);
  if (open && !lastOpen) {
    setLastOpen(true);
    setD(value);
  }
  if (!open && lastOpen) setLastOpen(false);

  const tog = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const pill = (on: boolean) => cx("h-9 rounded-full border px-3.5 text-sm", on ? "border-p500 bg-p25 font-semibold text-p600" : "border-t200 text-t600 hover:border-t300");
  const Sec = ({ t, children }: { t: string; children: React.ReactNode }) => (
    <div className="border-b border-t100 py-4 first:pt-0 last:border-0">
      <p className="mb-2.5 text-sm font-semibold text-t900">{t}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
  const n = count(d);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Filter produk"
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={() => setD(EMPTY)}>
            Atur ulang
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onApply(d);
              onClose();
            }}
          >
            Tampilkan {n} produk
          </Button>
        </>
      }
    >
      <Sec t="Business Portfolio (L1)">
        {l1s.map((e) => (
          <button key={e.id} className={pill(d.l1 === e.id)} onClick={() => setD((s) => ({ ...s, l1: s.l1 === e.id ? "" : e.id }))}>
            {e.name}
          </button>
        ))}
      </Sec>
      <Sec t="Tipe produk">
        {(["single", "bundling", "custom"] as ProductType[]).map((t) => (
          <button key={t} className={pill(d.types.includes(t))} onClick={() => setD((s) => ({ ...s, types: tog(s.types, t) }))}>
            {TYPE_CARDS.find((x) => x.id === t)?.title}
          </button>
        ))}
      </Sec>
      <Sec t="Lifecycle">
        {(["Active", "Planned", "Sunset", "Retired"] as Lifecycle[]).map((t) => (
          <button key={t} className={pill(d.lifecycle.includes(t))} onClick={() => setD((s) => ({ ...s, lifecycle: tog(s.lifecycle, t) }))}>
            {t}
          </button>
        ))}
      </Sec>
      <Sec t="Kepemilikan">
        {(
          [
            ["telkom", "Telkom"],
            ["anak", "Anak perusahaan"],
          ] as const
        ).map(([id, l]) => (
          <button key={id} className={pill(d.owner === id)} onClick={() => setD((s) => ({ ...s, owner: s.owner === id ? "" : id }))}>
            {l}
          </button>
        ))}
      </Sec>
      <div className="space-y-3 border-b border-t100 py-4">
        <label className="flex items-center justify-between text-sm text-t800">
          Hanya produk bersertifikat TKDN
          <Toggle label="TKDN" checked={d.tkdn} onChange={(v) => setD((s) => ({ ...s, tkdn: v }))} />
        </label>
        <label className="flex items-center justify-between text-sm text-t800">
          Hanya produk dengan promo aktif
          <Toggle label="Promo" checked={d.promo} onChange={(v) => setD((s) => ({ ...s, promo: v }))} />
        </label>
      </div>
      {role === "po" && (
        <>
          <div className="border-b border-t100 py-4">
            <label className="flex items-center justify-between text-sm text-t800">
              Hanya yang datanya belum lengkap
              <Toggle label="Belum lengkap" checked={d.incomplete} onChange={(v) => setD((s) => ({ ...s, incomplete: v }))} />
            </label>
          </div>
          <Sec t="Status persetujuan">
            {(["Disetujui", "Draft", "Menunggu Review", "Dikembalikan"] as ApprovalStatus[]).map((t) => (
              <button key={t} className={pill(d.status.includes(t))} onClick={() => setD((s) => ({ ...s, status: tog(s.status, t) }))}>
                {t}
              </button>
            ))}
          </Sec>
        </>
      )}
    </Modal>
  );
}
