"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, BadgeCheck, ChevronDown, CircleHelp, FileText, Lightbulb, MessageCircleQuestion, Search, Sparkles, Target } from "lucide-react";
import { AmCategory } from "@/components/am-category";
import { hrefOf, pillarName } from "@/components/catalog-bits";
import { useChat, usePageContext } from "@/components/chat";
import { HeroChip, LevelHero, QualityBanner, SectionTitle } from "@/components/level-bits";
import { ProductTable } from "@/components/product-list";
import { Button, Card, CardHeader, Chip, Collapse, cx, Empty, LifecycleTag, TypeTag } from "@/components/ui";
import { rupiah } from "@/lib/catalog";
import { l4Under, useStore } from "@/lib/store";
import type { Doc, Entity, Faq, Lifecycle, ProductType } from "@/lib/types";

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

export default function LevelPage() {
  const { level, id } = useParams<{ level: string; id: string }>();
  const { get, role } = useStore();
  const e = get(id);
  usePageContext((["l1", "l2", "l3"].includes(level) ? level : "katalog") as "l1", id);
  if (!e || e.level !== level) return <Empty title="Halaman tidak ditemukan" desc="Item taksonomi ini tidak ada atau sudah dipindahkan." action={<Button href="/katalog">Kembali ke Katalog</Button>} />;
  if (role === "am") return <AmCategory key={e.id} e={e} />;
  if (e.level === "l0") return <L0View e={e} />;
  if (e.level === "l1") return <L1View e={e} />;
  if (e.level === "l2") return <L2View e={e} />;
  return <L3View e={e} />;
}

function seedOf(id: string) {
  return id.length % 7;
}

function ProductsIn({ e, title }: { e: Entity; title: string }) {
  const { all } = useStore();
  const [q, setQ] = useState("");
  const [type, setType] = useState<ProductType | "">("");
  const items = useMemo(
    () => l4Under(all, e).filter((x) => (!type || x.type === type) && (!q || x.name.toLowerCase().includes(q.toLowerCase()))),
    [all, e, q, type],
  );
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-3">
        <h2 className="text-[15px] font-semibold text-t900">{title}</h2>
        <div className="flex flex-wrap gap-2">
          <div className="flex h-9 items-center gap-2 rounded-full border border-t200 px-3">
            <Search size={15} className="text-t400" aria-hidden />
            <input aria-label="Cari di halaman ini" value={q} onChange={(x) => setQ(x.target.value)} placeholder="Cari di sini…" className="w-40 bg-transparent text-sm outline-none" />
          </div>
          <select aria-label="Tipe produk" value={type} onChange={(x) => setType(x.target.value as ProductType | "")} className="h-9 rounded-full border border-t200 bg-white px-3 text-sm">
            <option value="">Semua tipe</option>
            <option value="single">Single</option>
            <option value="bundling">Bundling</option>
            <option value="custom">Solusi Custom</option>
          </select>
        </div>
      </div>
      <ProductTable items={items} showPath={e.level !== "l3"} pageSize={10} />
    </Card>
  );
}

/* ---------------- Level 0 ---------------- */

function L0View({ e }: { e: Entity }) {
  const { get, all } = useStore();
  const l1 = e.childIds.map(get).filter(Boolean) as Entity[];
  const l4 = l4Under(all, e);
  return (
    <div className="space-y-6">
      <LevelHero
        e={e}
        seed={seedOf(e.id)}
        eyebrow="Business Pillar (L0)"
        title={e.name}
        lead={String(e.values.description ?? "")}
        stats={[
          { label: "Business Portfolio", value: l1.length },
          { label: "Product Portfolio", value: l1.reduce((a, x) => a + x.childIds.length, 0) },
          { label: "Varian", value: l4.length },
        ]}
      />
      <QualityBanner e={e} />
      <SectionTitle title="Business Portfolio" desc={`${l1.length} portofolio di ${e.name}`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {l1.map((x) => (
          <Link key={x.id} href={hrefOf(x)} className="group rounded-2xl border border-t100 bg-white p-5 hover:border-p300">
            <p className="text-[11px] font-semibold tracking-wide text-t400 uppercase">L1 · Business Portfolio</p>
            <p className="mt-0.5 text-lg font-bold text-t900 group-hover:text-p500">{x.name}</p>
            <p className="mt-1 text-sm text-t600">{String(x.values.tagline ?? "")}</p>
            <p className="mt-3 text-xs text-t500">
              {x.childIds.length} Product Portfolio · {l4Under(all, x).length} varian
            </p>
          </Link>
        ))}
      </div>
      <ProductsIn e={e} title={`Semua produk di ${e.name}`} />
    </div>
  );
}

/* ---------------- Level 1 ---------------- */

function L1View({ e }: { e: Entity }) {
  const { get, all, role } = useStore();
  const { setOpen, send } = useChat();
  const l2 = e.childIds.map(get).filter(Boolean) as Entity[];
  const l4 = l4Under(all, e);
  return (
    <div className="space-y-6">
      <LevelHero
        e={e}
        seed={seedOf(e.id)}
        eyebrow={pillarName(e.pillar)}
        title={e.name}
        lead={String(e.values.description ?? "")}
        stats={[
          { label: "Product Portfolio", value: l2.length },
          { label: "Basic Product", value: new Set(l2.flatMap((x) => x.childIds)).size },
          { label: "Varian", value: l4.length },
        ]}
      />
      <QualityBanner e={e} />

      {arr(e.values.customerNeeds).length > 0 && (
        <Card className="px-6 py-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-t900">
              <Target size={16} className="text-p500" aria-hidden /> Kebutuhan pelanggan yang dijawab
            </span>
            {arr(e.values.customerNeeds).map((n) =>
              role === "am" ? (
                <button
                  key={n}
                  onClick={() => {
                    setOpen(true);
                    setTimeout(() => send(`Pelanggan saya: ${n.toLowerCase()}. Produk apa yang cocok?`), 700);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-t200 px-3 py-1.5 text-[13px] text-t700 hover:border-p300 hover:text-p500"
                >
                  <Sparkles size={13} aria-hidden /> {n}
                </button>
              ) : (
                <Chip key={n} className="h-8 px-3 text-[13px]">
                  {n}
                </Chip>
              ),
            )}
          </div>
        </Card>
      )}

      <SectionTitle title="Product Portfolio" desc={`${l2.length} portofolio di ${e.name}`} />
      <div className="space-y-4">
        {l2.map((x) => {
          const l3 = x.childIds.map(get).filter(Boolean) as Entity[];
          return (
            <Card key={x.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-semibold tracking-wide text-t400 uppercase">L2 · {String(x.values.techDomain)}</p>
                  <Link href={hrefOf(x)} className="text-lg font-bold text-t900 hover:text-p500">
                    {x.name}
                  </Link>
                  <p className="mt-1 text-sm text-t600">{String(x.values.description ?? "")}</p>
                </div>
                <Button size="sm" href={hrefOf(x)} iconRight={ArrowRight}>
                  Lihat portofolio
                </Button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {l3.map((b) => (
                  <Link key={b.id} href={hrefOf(b)} className="group rounded-xl border border-t100 p-4 hover:border-p300 hover:bg-p25">
                    <p className="text-[11px] font-semibold text-t400">L3 · Basic Product</p>
                    <p className="mt-0.5 font-semibold text-t900 group-hover:text-p500">{b.name}</p>
                    <p className="mt-2 text-xs text-t500">{b.childIds.length} varian</p>
                  </Link>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      <ProductsIn e={e} title={`Semua produk di ${e.name}`} />
    </div>
  );
}

/* ---------------- Level 2 ---------------- */

function L2View({ e }: { e: Entity }) {
  const { get, all } = useStore();
  const parent = get(e.parentIds[0]);
  const l3 = e.childIds.map(get).filter(Boolean) as Entity[];
  return (
    <div className="space-y-6">
      <LevelHero
        e={e}
        seed={seedOf(e.id)}
        eyebrow={parent?.name ?? ""}
        title={e.name}
        lead={String(e.values.description ?? "")}
        meta={
          <>
            <HeroChip>Technology Domain: {String(e.values.techDomain)}</HeroChip>
            {arr(e.values.segments).map((s) => (
              <HeroChip key={s}>{s}</HeroChip>
            ))}
          </>
        }
        stats={[
          { label: "Basic Product", value: l3.length },
          { label: "Varian", value: l4Under(all, e).length },
        ]}
      />
      <QualityBanner e={e} />

      {arr(e.values.useCases).length > 0 && (
        <Card>
          <CardHeader title="Contoh penggunaan" desc="Skenario yang bisa kamu ceritakan ke pelanggan" icon={Lightbulb} />
          <ul className="grid gap-3 px-6 pb-6 md:grid-cols-3">
            {arr(e.values.useCases).map((u, i) => (
              <li key={u} className="rounded-xl bg-t25 p-4 text-sm text-t700">
                <span className="mb-2 grid size-7 place-items-center rounded-full bg-white text-xs font-bold text-p500 shadow-sm">{i + 1}</span>
                {u}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <SectionTitle title="Basic Product" desc="Pilih basic product untuk melihat varian dan panduan memilihnya" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {l3.map((b) => {
          const kids = b.childIds.map(get).filter(Boolean) as Entity[];
          const types = new Set(kids.map((k) => k.type));
          return (
            <Link key={b.id} href={hrefOf(b)} className="group flex flex-col rounded-2xl border border-t100 bg-white p-5 hover:border-p300 hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <p className="text-lg font-bold text-t900 group-hover:text-p500">{b.name}</p>
                {b.values.lifecycle ? <LifecycleTag lc={b.values.lifecycle as Lifecycle} /> : null}
              </div>
              <p className="mt-2 line-clamp-3 flex-1 text-sm text-t600">{String(b.values.summary || "Ringkasan belum diisi oleh Product Owner.")}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {[...types].map((t) => t && <TypeTag key={t} type={t} />)}
                {b.parentIds.length > 1 && <Chip className="bg-i25 text-i500">muncul di {b.parentIds.length} portofolio</Chip>}
              </div>
              <p className="mt-4 flex items-center justify-between border-t border-t100 pt-3 text-sm font-semibold text-p500">
                {kids.length} varian <ArrowRight size={16} aria-hidden />
              </p>
            </Link>
          );
        })}
      </div>

      <ProductsIn e={e} title={`Semua produk di ${e.name}`} />
    </div>
  );
}

/* ---------------- Level 3 ---------------- */

function L3View({ e }: { e: Entity }) {
  const { get } = useStore();
  const kids = (e.childIds.map(get).filter(Boolean) as Entity[]).filter((k) => k.lifecycle !== "Retired" || true);
  const parents = e.parentIds.map(get).filter(Boolean) as Entity[];
  const faq = (Array.isArray(e.values.faq) ? e.values.faq : []) as Faq[];
  const docs = (Array.isArray(e.values.materials) ? e.values.materials : []) as Doc[];
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-6">
      <LevelHero
        e={e}
        seed={seedOf(e.id)}
        eyebrow={String(e.values.techDomain)}
        title={e.name}
        lead={String(e.values.summary || "")}
        meta={
          <>
            <HeroChip>{String(e.values.code)}</HeroChip>
            {parents.map((p) => (
              <Link key={p.id} href={hrefOf(p)} className="inline-flex h-7 items-center rounded-full bg-white/15 px-3 text-xs font-medium text-white backdrop-blur hover:bg-white/25">
                {p.name}
              </Link>
            ))}
            {parents.length > 1 && <HeroChip>Muncul di {parents.length} portofolio</HeroChip>}
          </>
        }
        stats={[{ label: "Varian", value: kids.length }]}
      />
      <QualityBanner e={e} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Value proposition" icon={BadgeCheck} />
          <ul className="space-y-2 px-6 pb-6">
            {arr(e.values.valueProps).map((v) => (
              <li key={v} className="flex gap-2 text-sm text-t700">
                <BadgeCheck size={16} className="mt-0.5 shrink-0 text-g500" aria-hidden /> {v}
              </li>
            ))}
            {!arr(e.values.valueProps).length && <li className="text-sm text-t400">Belum diisi.</li>}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Masalah pelanggan yang diselesaikan" icon={Target} />
          <ul className="space-y-2 px-6 pb-6">
            {arr(e.values.painPoints).map((v) => (
              <li key={v} className="flex gap-2 text-sm text-t700">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-p500" /> {v}
              </li>
            ))}
            {!arr(e.values.painPoints).length && <li className="text-sm text-t400">Belum diisi.</li>}
          </ul>
        </Card>
      </div>

      {e.values.variantGuide ? (
        <div className="flex gap-4 rounded-2xl border border-i50 bg-i25 p-5">
          <CircleHelp size={22} className="shrink-0 text-i500" aria-hidden />
          <div>
            <p className="font-semibold text-t900">Panduan memilih varian</p>
            <p className="mt-1 text-sm leading-relaxed text-t700">{String(e.values.variantGuide)}</p>
          </div>
        </div>
      ) : null}

      <Card>
        <CardHeader title={`Bandingkan ${kids.length} varian ${e.name}`} desc="Pilih varian untuk melihat detail produk (Level 4)" />
        <div className="scrollbar-thin overflow-x-auto px-2 pb-3">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-y border-t100 bg-t25 text-xs text-t500">
                <th className="px-4 py-2.5 font-semibold">Varian</th>
                <th className="px-3 py-2.5 font-semibold">Tipe</th>
                <th className="px-3 py-2.5 font-semibold">SLA</th>
                <th className="px-3 py-2.5 font-semibold">Harga mulai</th>
                <th className="px-3 py-2.5 font-semibold">TKDN</th>
                <th className="px-3 py-2.5 font-semibold">Lifecycle</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {kids.map((k) => (
                <tr key={k.id} className="border-b border-t50 hover:bg-t25">
                  <td className="px-4 py-3">
                    <Link href={hrefOf(k)} className="font-semibold text-t900 hover:text-p500">
                      {k.name}
                    </Link>
                    <p className="line-clamp-1 max-w-sm text-xs text-t500">{String(k.values.summary || "")}</p>
                  </td>
                  <td className="px-3 py-3">{k.type && <TypeTag type={k.type} />}</td>
                  <td className="px-3 py-3 text-xs text-t600">{String(k.values.sla || "—")}</td>
                  <td className="px-3 py-3 text-xs font-semibold whitespace-nowrap text-t800">
                    {k.price ? `${rupiah(Math.min(...k.price.tiers.map((t) => t.monthly)))}/bln` : "—"}
                  </td>
                  <td className="px-3 py-3 text-xs">{typeof k.values.tkdnValue === "number" ? <span className="font-semibold text-g600">{k.values.tkdnValue}%</span> : <span className="text-t400">—</span>}</td>
                  <td className="px-3 py-3">{k.lifecycle && <LifecycleTag lc={k.lifecycle} />}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={hrefOf(k)} className="text-sm font-semibold text-p500 hover:underline">
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Pertanyaan yang sering diajukan" icon={MessageCircleQuestion} />
          <div className="px-6 pb-5">
            {faq.length ? (
              faq.map((x, i) => (
                <div key={x.q} className="border-t border-t100">
                  <button className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold text-t900 hover:text-p500" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                    {x.q}
                    <ChevronDown size={16} className={cx("transition-transform duration-300 ease-out", openFaq === i && "rotate-180")} aria-hidden />
                  </button>
                  <Collapse open={openFaq === i}>
                    <p className="pb-3 text-sm text-t600">{x.a}</p>
                  </Collapse>
                </div>
              ))
            ) : (
              <p className="text-sm text-t400">Belum ada FAQ.</p>
            )}
          </div>
        </Card>
        <Card>
          <CardHeader title="Materi pendukung" icon={FileText} />
          <ul className="space-y-2 px-6 pb-6">
            {docs.length ? (
              docs.map((d) => (
                <li key={d.name} className="flex items-center gap-3 rounded-xl border border-t100 p-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-p50 text-[10px] font-bold text-p600">{d.type}</span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-t900">{d.name}</span>
                    <span className="text-xs text-t500">{d.size}</span>
                  </span>
                </li>
              ))
            ) : (
              <li className="text-sm text-t400">Belum ada materi.</li>
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
