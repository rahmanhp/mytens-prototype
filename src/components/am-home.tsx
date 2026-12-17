"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, Download, Paperclip, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { AM_EXAMPLES, checkFile, type FileInfo } from "@/lib/agent";
import { L1_FRIENDLY, PILLARS, PILLAR_NAME } from "@/lib/catalog";
import { l4Under, useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";
import { L1_ICON, L1_TINT, POPULAR, ProductGrid, ViewToggle } from "./am";
import { DownloadModal } from "./catalog-bits";
import { FileChip, useChat, usePageContext } from "./chat";
import { Button, Card, cx, HeroArt } from "./ui";

/** Beranda Account Manager: tanya Agent AI dulu, lalu jelajahi kategori dan produk populer. */
export function AmHome() {
  usePageContext("katalog");
  const { all, get } = useStore();
  const { send } = useChat();
  const router = useRouter();
  const [ask, setAsk] = useState("");
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [q, setQ] = useState("");
  const [pillar, setPillar] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [dl, setDl] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const l4s = useMemo(() => all.filter((e) => e.level === "l4"), [all]);
  const l1s = useMemo(() => all.filter((e) => e.level === "l1").sort((a, b) => Number(a.values.displayOrder) - Number(b.values.displayOrder)), [all]);
  const popular = POPULAR.slice(0, 8).map(get).filter(Boolean) as Entity[];

  const goAgent = (label: string, intent = "free", arg?: string, f?: FileInfo[]) => {
    send(label, intent, arg, f);
    router.push("/asisten");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-t900">
            Katalog Produk <span className="ml-1 text-base font-medium text-t400">{l4s.length} produk</span>
          </h1>
          <p className="mt-1 text-sm text-t500">Kenali produk Telkom seperti pelanggan melihatnya, atau ceritakan kebutuhan pelanggan ke Agent AI.</p>
        </div>
        <Button icon={Download} onClick={() => setDl(true)}>
          Unduh Data
        </Button>
      </div>

      {/* Agent AI hero */}
      <section className="relative overflow-hidden rounded-3xl" aria-labelledby="ask-title">
        <HeroArt color="#1d2b6b" seed={5} />
        <div className="relative px-6 py-8 sm:px-8">
          <p className="text-sm font-semibold text-[#ffc94d]">Agent AI MyTEnS</p>
          <h2 id="ask-title" className="mt-1 max-w-2xl text-2xl font-bold text-white">
            Ceritakan kebutuhan pelangganmu, aku carikan produknya
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!ask.trim() && !files.length) return;
              goAgent(ask.trim() || "Tolong cek dokumen ini, produk apa yang cocok?", "free", undefined, files.length ? files : undefined);
            }}
            className="mt-5 max-w-3xl rounded-2xl bg-white p-3"
          >
            <label htmlFor="ask" className="sr-only">
              Ceritakan kebutuhan pelanggan
            </label>
            <textarea
              id="ask"
              rows={2}
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
              placeholder="Contoh: Pelanggan saya bank daerah dengan 25 cabang. Internet cabang sering putus dan website-nya pernah kena DDoS. Produk apa yang cocok?"
              className="w-full resize-none bg-transparent px-1 text-sm outline-none placeholder:text-t300"
            />
            {files.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {files.map((f) => (
                  <FileChip key={f.name} f={f} onRemove={() => setFiles((x) => x.filter((y) => y.name !== f.name))} />
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  className="sr-only"
                  aria-label="Lampirkan dokumen pelanggan"
                  data-testid="home-file"
                  onChange={(e) => {
                    setFiles((x) => [...x, ...Array.from(e.target.files ?? []).map((f) => checkFile(f.name, f.size))].slice(0, 5));
                    e.target.value = "";
                  }}
                />
                <button type="button" onClick={() => fileRef.current?.click()} className="flex h-9 items-center gap-1.5 rounded-full border border-t200 px-3 text-[13px] font-semibold text-t700 hover:border-t300">
                  <Paperclip size={14} aria-hidden /> Lampirkan dokumen
                </button>
                <span className="hidden text-[11px] text-t400 sm:inline">RFP, profil pelanggan · PDF, DOCX, XLSX maks. 20 MB</span>
              </div>
              <Button type="submit" variant="primary" iconRight={ArrowRight} disabled={!ask.trim() && !files.length}>
                Tanya Agent AI
              </Button>
            </div>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-white/70">
            <span>Coba:</span>
            {AM_EXAMPLES.map((c) => (
              <button key={c.label} onClick={() => goAgent(c.label, c.intent, c.arg)} className="rounded-full border border-white/25 px-3 py-1 text-white/90 hover:bg-white/10">
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/katalog/semua${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        }}
        className="flex items-center gap-2 rounded-2xl bg-white p-2 pl-4"
      >
        <Search size={18} className="text-t400" aria-hidden />
        <label htmlFor="q" className="sr-only">
          Cari produk
        </label>
        <input
          id="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder='Sudah tahu produknya? Cari nama produk atau kebutuhan, mis. "Internet dedicated"'
          className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-t300"
        />
        {q && (
          <button type="button" aria-label="Hapus pencarian" onClick={() => setQ("")} className="rounded-full p-1 text-t400 hover:bg-t50">
            <X size={16} />
          </button>
        )}
        <Button type="submit" icon={SlidersHorizontal}>
          Cari & filter
        </Button>
      </form>

      {/* Categories */}
      <section aria-labelledby="cat-title" className="space-y-4">
        <div>
          <h2 id="cat-title" className="text-lg font-bold text-t900">
            Jelajahi Produk berdasarkan Kebutuhan
          </h2>
          <p className="text-sm text-t500">15 kategori dari 5 Business Pillar (L0) · Taxonomy 3.0</p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Business Pillar">
          {[{ id: "", name: "Semua" }, ...PILLARS].map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={pillar === p.id}
              onClick={() => setPillar(p.id)}
              className={cx("h-9 rounded-full px-4 text-[13px] font-semibold", pillar === p.id ? "bg-t900 text-white" : "bg-white text-t700 hover:bg-t50")}
            >
              {p.name} <span className="ml-1 font-normal opacity-60 tabular-nums">{p.id ? l4s.filter((e) => e.pillar === p.id).length : l4s.length}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {l1s
            .filter((e) => !pillar || e.pillar === pillar)
            .map((e) => {
              const Icon = L1_ICON[String(e.values.icon ?? "grid")] ?? L1_ICON.grid;
              return (
                <Link key={e.id} href={`/katalog/l1/${e.id}`} className="group flex gap-3 rounded-2xl border border-t100 bg-white p-4 transition-shadow hover:shadow-md">
                  <span className={cx("grid size-10 shrink-0 place-items-center rounded-xl", L1_TINT[String(e.values.icon ?? "grid")])}>
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-t900 group-hover:text-p500">{L1_FRIENDLY[e.id]}</span>
                      <span className="shrink-0 text-[11px] text-t400 tabular-nums">{l4Under(all, e).length} produk</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] text-t600">{String(e.values.tagline ?? "")}</span>
                    <span className="mt-1 block text-[11px] text-t400">
                      L0: {PILLAR_NAME[e.pillar]} · L1: {e.name}
                    </span>
                  </span>
                </Link>
              );
            })}
        </div>
      </section>

      {/* Popular */}
      <section aria-labelledby="pop-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="pop-title" className="text-lg font-bold text-t900">
              Produk yang sering ditawarkan AM
            </h2>
            <p className="text-sm text-t500">Harga adalah ilustrasi, bukan penawaran resmi.</p>
          </div>
          <div className="flex items-center gap-3">
            <ViewToggle value={view} onChange={setView} />
            <Link href="/katalog/semua" className="inline-flex items-center gap-1 text-sm font-semibold text-p500 hover:underline">
              Lihat semua {l4s.length} produk <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        </div>
        <ProductGrid items={popular} view={view} />
      </section>

      <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
        <p className="text-sm text-t700">
          <Sparkles size={16} className="mr-1.5 inline text-p500" aria-hidden />
          Belum ketemu? Agent AI bisa membaca RFP pelanggan dan membandingkan produk untukmu.
        </p>
        <Button variant="primary" href="/asisten">
          Buka Agent AI
        </Button>
      </Card>

      <DownloadModal open={dl} onClose={() => setDl(false)} filtered={l4s} total={l4s} />
    </div>
  );
}
