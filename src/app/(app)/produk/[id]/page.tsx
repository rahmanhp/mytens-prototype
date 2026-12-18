"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgePercent,
  Calculator,
  Check,
  CheckCircle2,
  Columns3,
  Download,
  FileText,
  GitBranch,
  History,
  Layers,
  Mail,
  Phone,
  Puzzle,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  UserRound,
} from "lucide-react";
import { AmProduct } from "@/components/am-product";
import { EditButton, hrefOf } from "@/components/catalog-bits";
import { useChat, usePageContext } from "@/components/chat";
import { PdpEstimator } from "@/components/estimator";
import { crumbsFor } from "@/components/level-bits";
import { Button, Card, CardHeader, Chip, Crumbs, cx, Empty, HeroArt, LifecycleTag, Modal, Progress, SourceChip, StatusTag, TypeTag } from "@/components/ui";
import { COMPONENTS } from "@/data/content";
import { displayContacts, rupiah } from "@/lib/catalog";
import { LEVEL_SHORT } from "@/lib/fields";
import { completeness, pathOf, useStore } from "@/lib/store";
import type { Doc, Entity } from "@/lib/types";

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { get, role } = useStore();
  const e = get(id);
  usePageContext("l4", id);
  if (!e || e.level !== "l4") return <Empty title="Produk tidak ditemukan" desc="Produk ini tidak ada di katalog." action={<Button href="/katalog">Kembali ke Katalog</Button>} />;
  if (role === "am") return <AmProduct e={e} />;
  return <Pdp e={e} />;
}

function Pdp({ e }: { e: Entity }) {
  const { get, role, showToast } = useStore();
  const { setOpen, send } = useChat();
  const [modal, setModal] = useState<"" | "compare" | "docs" | "history">("");
  const [ask, setAsk] = useState("");
  const po = role === "po";
  const path = pathOf(get, e);
  const l3 = get(e.parentIds[0]);
  const siblings = (l3?.childIds.map(get).filter(Boolean) as Entity[]).filter((x) => x.id !== e.id);
  const c = completeness(e);
  const docs = (Array.isArray(e.values.materials) ? e.values.materials : []) as Doc[];
  const pic = displayContacts(e);
  const comps = COMPONENTS[e.id];
  const tkdn = typeof e.values.tkdnValue === "number" ? (e.values.tkdnValue as number) : null;
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const askAgent = (text: string) => {
    setOpen(true);
    setTimeout(() => send(text), 650);
  };

  return (
    <div className="space-y-5">
      {/* Page title */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-t900">Detail Produk</h1>
          <Crumbs items={crumbsFor(get, e)} />
        </div>
        <div className="flex gap-2">
          <Button
            icon={Share2}
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              showToast("Tautan produk disalin");
            }}
          >
            Bagikan
          </Button>
          <EditButton e={e} />
        </div>
      </div>

      {e.lifecycle === "Planned" && (
        <div className="flex gap-3 rounded-2xl border border-i50 bg-i25 px-5 py-3.5 text-sm text-t700">
          <AlertTriangle size={18} className="shrink-0 text-i500" aria-hidden />
          <span>
            <strong className="text-t900">Produk berstatus Planned</strong> — belum dapat ditawarkan sebagai produk aktif. Informasi dapat berubah sebelum peluncuran.
          </span>
        </div>
      )}
      {(e.lifecycle === "Sunset" || e.lifecycle === "Retired") && (
        <div className="flex gap-3 rounded-2xl border border-w50 bg-w25 px-5 py-3.5 text-sm text-t700">
          <AlertTriangle size={18} className="shrink-0 text-w500" aria-hidden />
          <span>
            <strong className="text-t900">Produk {e.lifecycle}</strong> — tidak disarankan untuk penjualan baru. Lihat varian lain di {l3?.name}.
          </span>
        </div>
      )}

      {/* Hero */}
      <Card className="overflow-hidden">
        <div className="relative">
          <HeroArt color={e.color} seed={(e.name.length % 6) + 1} />
          <div className="relative px-8 pt-8 pb-7">
            <p className="text-xs font-medium text-white/70">{path.slice(0, -1).map((x) => x.name).join("  ›  ")}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {e.type && <TypeTag type={e.type} />}
              {e.lifecycle && <LifecycleTag lc={e.lifecycle} />}
              {e.values.featured === true && (
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[#ffc94d] px-2.5 text-xs font-semibold text-t900">
                  <Star size={12} className="fill-current" aria-hidden /> Produk Unggulan
                </span>
              )}
              {tkdn !== null && (
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-g50 px-2.5 text-xs font-semibold text-g600">
                  <ShieldCheck size={12} aria-hidden /> TKDN {tkdn}%
                </span>
              )}
              {!!e.values.promo && (
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-p500 px-2.5 text-xs font-semibold text-white">
                  <BadgePercent size={12} aria-hidden /> Promo
                </span>
              )}
            </div>
            <h2 className="mt-3 text-3xl font-bold text-white">{e.name}</h2>
            <p className="mt-1 text-sm text-white/70">
              Product ID <span className="font-mono text-white/90">{String(e.values.productId)}</span> · {String(e.values.partner)}
            </p>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-white/85">{String(e.values.summary || "Deskripsi produk belum diisi.")}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => scrollTo("harga")} className="inline-flex h-10 items-center gap-2 rounded-full bg-p500 px-4 text-sm font-semibold text-white hover:bg-p600">
                <Calculator size={16} aria-hidden /> Simulasikan harga
              </button>
              <button onClick={() => setModal("compare")} className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-white/25">
                <Columns3 size={16} aria-hidden /> Bandingkan
              </button>
              <button onClick={() => setModal("docs")} className="inline-flex h-10 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur hover:bg-white/25">
                <Download size={16} aria-hidden /> Unduh materi
              </button>
            </div>
          </div>
        </div>
        {/* Agent bar */}
        <form
          className="flex flex-wrap items-center gap-3 border-t border-t100 px-6 py-4"
          onSubmit={(x) => {
            x.preventDefault();
            if (ask.trim()) askAgent(ask.trim());
            setAsk("");
          }}
        >
          <span className="flex items-center gap-2 text-sm font-semibold text-t900">
            <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
              <Sparkles size={15} aria-hidden />
            </span>
            Tanya Agent AI
          </span>
          <label htmlFor="ask" className="sr-only">
            Pertanyaan tentang produk
          </label>
          <input
            id="ask"
            value={ask}
            onChange={(x) => setAsk(x.target.value)}
            placeholder={po ? `Apa yang kurang dari ${e.name}?` : `Contoh: cocok untuk bank dengan 25 cabang?`}
            className="h-10 min-w-[240px] flex-1 rounded-full border border-t200 px-4 text-sm outline-none focus:border-s300"
          />
          <Button type="submit" variant="dark">
            Tanya
          </Button>
        </form>
      </Card>

      {po && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-1 text-xs text-t500">
          <span>Sumber data:</span>
          <SourceChip source="PRIME" detail="golden record, terkunci" />
          <SourceChip source="CMS" detail="konten, bisa diubah PO" />
          <span>Sinkronisasi PRIME terakhir: hari ini, 2 jam lalu</span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        {/* Main */}
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader title="Ringkasan bisnis" icon={Target} right={po ? <SourceChip source="CMS" /> : undefined} />
            <div className="grid gap-4 px-6 pb-6 md:grid-cols-2">
              <div className="rounded-xl bg-g25 p-4">
                <p className="mb-2 text-xs font-semibold text-g600">Value proposition</p>
                <ul className="space-y-1.5 text-sm text-t700">
                  {arr(e.values.valueProps).map((v) => (
                    <li key={v} className="flex gap-2">
                      <Check size={15} className="mt-0.5 shrink-0 text-g500" aria-hidden />
                      {v}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-p25 p-4">
                <p className="mb-2 text-xs font-semibold text-p600">Masalah pelanggan yang diselesaikan</p>
                <ul className="space-y-1.5 text-sm text-t700">
                  {arr(e.values.painPoints).length ? (
                    arr(e.values.painPoints).map((v) => (
                      <li key={v} className="flex gap-2">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-p500" />
                        {v}
                      </li>
                    ))
                  ) : (
                    <li className="text-t400">Belum diisi.</li>
                  )}
                </ul>
              </div>
              <div className="md:col-span-2">
                <p className="mb-1 text-xs font-semibold text-t500">Target pasar</p>
                <p className="text-sm text-t700">{String(e.values.targetMarket || "—")}</p>
                {arr(e.values.segments).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {arr(e.values.segments).map((s) => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Spesifikasi & kapabilitas" icon={Layers} right={po ? <SourceChip source="PRIME" /> : undefined} />
            <div className="grid gap-6 px-6 pb-6 md:grid-cols-2">
              <dl className="divide-y divide-t100 text-sm">
                {arr(e.values.specs).map((s) => {
                  const [k, ...v] = s.split(":");
                  return (
                    <div key={s} className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                      <dt className="text-t500">{v.length ? k : "Detail"}</dt>
                      <dd className="text-t800">{v.length ? v.join(":").trim() : s}</dd>
                    </div>
                  );
                })}
                <div className="grid grid-cols-[120px_1fr] gap-3 py-2.5">
                  <dt className="text-t500">SLA</dt>
                  <dd className="font-medium text-t900">{String(e.values.sla || "—")}</dd>
                </div>
              </dl>
              <div>
                <p className="mb-2 text-xs font-semibold text-t500">Fitur</p>
                <ul className="space-y-2 text-sm text-t700">
                  {arr(e.values.features).map((f) => (
                    <li key={f} className="flex gap-2">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-s500" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                {arr(e.values.usp).length > 0 && (
                  <>
                    <p className="mt-4 mb-2 text-xs font-semibold text-t500">Keunggulan vs kompetitor</p>
                    <ul className="space-y-1.5 text-sm text-t700">
                      {arr(e.values.usp).map((f) => (
                        <li key={f} className="flex gap-2">
                          <Star size={14} className="mt-0.5 shrink-0 text-[#e0a400]" aria-hidden />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </Card>

          <Card id="harga" className="scroll-mt-24 overflow-hidden">
            <CardHeader
              title="Harga, tarif & kalkulator estimasi"
              desc="Tarif dasar dari PRIME. Atur paket dan durasi untuk melihat estimasi biaya."
              icon={Calculator}
              right={<SourceChip source="PRIME" detail="read-only" />}
            />
            {e.price && (
              <div className="scrollbar-thin overflow-x-auto px-6 pb-5">
                <table className="w-full min-w-[480px] text-sm">
                  <thead>
                    <tr className="border-b border-t100 text-left text-xs text-t500">
                      <th className="py-2 font-semibold">Paket</th>
                      <th className="py-2 text-right font-semibold">Biaya bulanan</th>
                      <th className="py-2 text-right font-semibold">Instalasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {e.price.tiers.map((t) => (
                      <tr key={t.label} className="border-b border-t50">
                        <td className="py-2 text-t800">{t.label}</td>
                        <td className="py-2 text-right font-semibold tabular-nums">{rupiah(t.monthly)}</td>
                        <td className="py-2 text-right text-t600 tabular-nums">{rupiah(t.install)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {e.price.note && <p className="mt-2 text-xs text-t500">{e.price.note}</p>}
              </div>
            )}
            <PdpEstimator e={e} />
          </Card>

          {comps && (
            <Card>
              <CardHeader title={e.type === "custom" ? "Komponen solusi" : "Komposisi bundling"} desc={`${comps.length} komponen dalam satu kontrak`} icon={Puzzle} right={po ? <SourceChip source="PRIME" /> : undefined} />
              <div className="px-6 pb-6">
                <ol className="relative space-y-2">
                  {comps.map((x, i) => {
                    const ce = x.id ? get(x.id) : undefined;
                    return (
                      <li key={x.name} className="flex items-center gap-3 rounded-xl border border-t100 p-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-t50 text-xs font-bold text-t600">{i + 1}</span>
                        <span className="flex-1">
                          {ce ? (
                            <Link href={hrefOf(ce)} className="text-sm font-semibold text-t900 hover:text-p500">
                              {x.name}
                            </Link>
                          ) : (
                            <span className="text-sm font-semibold text-t900">{x.name}</span>
                          )}
                          <span className="block text-xs text-t500">{x.role}</span>
                        </span>
                        <Chip>{x.qty}</Chip>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title="Informasi komersial" icon={BadgePercent} right={po ? <SourceChip source="CMS" /> : undefined} />
            <div className="space-y-4 px-6 pb-6">
              {e.values.promo ? (
                <div className="flex gap-3 rounded-xl border border-p100 bg-p25 p-4">
                  <BadgePercent size={18} className="shrink-0 text-p500" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-t900">Promo aktif</p>
                    <p className="text-sm text-t700">{String(e.values.promo)}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-t500">Tidak ada promo aktif saat ini.</p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-t500">Syarat & ketentuan</p>
                  <ul className="space-y-1 text-sm text-t700">
                    {arr(e.values.terms).map((t) => (
                      <li key={t}>• {t}</li>
                    ))}
                  </ul>
                </div>
                <dl className="space-y-1.5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-t500">Kategori kontrak</dt>
                    <dd className="text-t700">{String(e.values.contractCategory)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-t500">Service usage</dt>
                    <dd className="text-t700">{String(e.values.serviceUsage)}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Materi pendukung"
              icon={FileText}
              right={
                docs.length ? (
                  <Button size="sm" icon={Download} onClick={() => setModal("docs")}>
                    Unduh
                  </Button>
                ) : undefined
              }
            />
            <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2 xl:grid-cols-3">
              {docs.length ? (
                docs.map((d) => (
                  <div key={d.name} className="flex items-center gap-3 rounded-xl border border-t100 p-3">
                    <span className="grid size-10 place-items-center rounded-lg bg-p50 text-[10px] font-bold text-p600">{d.type}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-t900">{d.name}</span>
                      <span className="text-xs text-t500">{d.size}</span>
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-t400">Belum ada materi pendukung.</p>
              )}
            </div>
          </Card>

          {siblings.length > 0 && (
            <Card>
              <CardHeader title={`Varian lain di ${l3?.name}`} icon={GitBranch} />
              <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2 xl:grid-cols-3">
                {siblings.slice(0, 6).map((s) => (
                  <Link key={s.id} href={hrefOf(s)} className="group rounded-xl border border-t100 p-4 hover:border-p300">
                    <div className="flex items-center justify-between gap-2">
                      {s.type && <TypeTag type={s.type} />}
                      {s.lifecycle && s.lifecycle !== "Active" && <LifecycleTag lc={s.lifecycle} />}
                    </div>
                    <p className="mt-2 font-semibold text-t900 group-hover:text-p500">{s.name}</p>
                    <p className="mt-1 text-xs text-t500">{s.price ? `Mulai ${rupiah(Math.min(...s.price.tiers.map((t) => t.monthly)))}/bln` : "Harga custom"}</p>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader
              title="Riwayat perubahan"
              icon={History}
              right={
                <Button size="sm" variant="ghost" onClick={() => setModal("history")}>
                  Lihat semua
                </Button>
              }
            />
            <ol className="space-y-4 px-6 pb-6">
              {e.history.slice(0, 3).map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className={cx("mt-1.5 size-2.5 shrink-0 rounded-full", i === 0 ? "bg-p500" : "bg-t200")} />
                  <div>
                    <p className="text-xs text-t500">{h.at}</p>
                    <p className="text-sm text-t800">
                      <strong className="font-semibold">{h.by}</strong> {h.action}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        {/* Side */}
        <aside className="space-y-5">
          {po && (
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-t900">Kelengkapan data</p>
                <span className={cx("text-lg font-bold tabular-nums", c.pct < 80 ? "text-p500" : c.pct < 100 ? "text-w500" : "text-g600")}>{c.pct}%</span>
              </div>
              <div className="mt-2">
                <Progress value={c.pct} />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <StatusTag status={e.status} />
                <span className="text-xs text-t500">Diperbarui {e.updatedAt}</span>
              </div>
              {c.missing.length > 0 && (
                <>
                  <p className="mt-4 mb-1.5 text-xs font-semibold text-t500">Belum diisi</p>
                  <ul className="space-y-1 text-sm text-t700">
                    {c.missing.map((m) => (
                      <li key={m.key} className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-w500" /> {m.label}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-4 flex flex-col gap-2">
                <EditButton e={e} size="sm" label="Lengkapi di CMS" variant="primary" />
                {c.missing.length > 0 && (
                  <Button size="sm" variant="ghost" icon={Sparkles} onClick={() => askAgent(`Bantu lengkapi data ${e.name}`)}>
                    Minta bantuan Agent AI
                  </Button>
                )}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <p className="text-sm font-semibold text-t900">Konteks hierarki</p>
            <ol className="mt-3 space-y-0">
              {path.map((x, i) => (
                <li key={x.id} className="relative flex gap-3 pb-3 last:pb-0">
                  {i < path.length - 1 && <span className="absolute top-6 bottom-0 left-[11px] w-px bg-t100" />}
                  <span className={cx("relative grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold", x.id === e.id ? "bg-p500 text-white" : "bg-t50 text-t500")}>
                    {x.level.toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] text-t400">{LEVEL_SHORT[x.level]}</span>
                    {x.id === e.id ? (
                      <span className="text-sm font-semibold text-t900">{x.name}</span>
                    ) : (
                      <Link href={hrefOf(x)} className="text-sm text-t700 hover:text-p500 hover:underline">
                        {x.name}
                      </Link>
                    )}
                  </span>
                </li>
              ))}
            </ol>
            {l3 && l3.parentIds.length > 1 && (
              <p className="mt-3 rounded-lg bg-i25 px-3 py-2 text-xs text-i500">
                {l3.name} juga muncul di {l3.parentIds.slice(1).map((pid) => get(pid)?.name).join(", ")}
              </p>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-semibold text-t900">
                <ShieldCheck size={16} className="text-g500" aria-hidden /> TKDN
              </p>
              {po && <SourceChip source="CMS" />}
            </div>
            {tkdn !== null ? (
              <>
                <div className="mt-3 flex items-end gap-4">
                  <div>
                    <p className="text-3xl font-bold text-g600 tabular-nums">{tkdn}%</p>
                    <p className="text-xs text-t500">Nilai TKDN</p>
                  </div>
                  {typeof e.values.tkdnBmp === "number" && (
                    <div>
                      <p className="text-xl font-bold text-t800 tabular-nums">{e.values.tkdnBmp as number}%</p>
                      <p className="text-xs text-t500">BMP</p>
                    </div>
                  )}
                  <div className="pb-1">
                    <p className="text-lg font-bold text-t800 tabular-nums">{(tkdn + (Number(e.values.tkdnBmp) || 0)).toFixed(2)}%</p>
                    <p className="text-xs text-t500">TKDN + BMP</p>
                  </div>
                </div>
                <div className="mt-2">
                  <Progress value={Math.min(100, tkdn)} tone="primary" />
                </div>
                <dl className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-t500">No. sertifikat</dt>
                    <dd className="text-right font-medium text-t800">{String(e.values.tkdnCert || "—")}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-t500">Berlaku sampai</dt>
                    <dd className="font-medium text-t800">{String(e.values.tkdnValid || "—")}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11px] text-t500">{tkdn + (Number(e.values.tkdnBmp) || 0) >= 40 ? "Memenuhi syarat minimal 40% (TKDN + BMP) untuk pengadaan pemerintah." : "Di bawah 40% (TKDN + BMP); cek ketentuan pengadaan pelanggan."}</p>
              </>
            ) : (
              <p className="mt-2 text-sm text-t500">Produk ini belum memiliki sertifikat TKDN.</p>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-t900">Kepemilikan & PIC</p>
              {po && <SourceChip source="CMS" />}
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs text-t500">Pemilik produk</dt>
                <dd className="text-t800">{String(e.values.partner)}</dd>
              </div>
              <div>
                <dt className="text-xs text-t500">Business line</dt>
                <dd className="text-t800">{String(e.values.businessLine)}</dd>
              </div>
            </dl>
            <div className="mt-4 space-y-3">
              {pic.length ? (
                pic.map((p) => (
                  <div key={p.email} className="rounded-xl bg-t25 p-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-t900">
                      <UserRound size={15} aria-hidden /> {p.name}
                    </p>
                    <p className="text-xs text-t500">{p.role}</p>
                    <p className="mt-2 flex items-center gap-2 text-xs text-t700">
                      <Phone size={13} aria-hidden /> {p.phone}
                    </p>
                    <p className="flex items-center gap-2 text-xs text-t700">
                      <Mail size={13} aria-hidden /> {p.email}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-t500">Kontak PIC belum tersedia.</p>
              )}
            </div>
          </Card>

          {role === "am" && (
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-br from-s500 to-[#12141d] p-5 text-white">
                <Sparkles size={20} aria-hidden />
                <p className="mt-2 font-semibold">Belum yakin {e.name} cocok?</p>
                <p className="mt-1 text-sm text-white/75">Ceritakan masalah pelanggan, Agent AI bantu cek produk lain dan simulasikan harganya.</p>
                <button onClick={() => askAgent(`Apakah ${e.name} cocok untuk pelanggan saya?`)} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#ffc94d] hover:underline">
                  Tanya Agent AI <ArrowRight size={15} aria-hidden />
                </button>
              </div>
            </Card>
          )}
        </aside>
      </div>

      <CompareModal open={modal === "compare"} onClose={() => setModal("")} e={e} siblings={siblings} />
      <DocsModal open={modal === "docs"} onClose={() => setModal("")} docs={docs} />
      <Modal open={modal === "history"} onClose={() => setModal("")} title="Riwayat persetujuan & perubahan" width="max-w-2xl">
        <ol className="divide-y divide-t100">
          {e.history.map((h, i) => (
            <li key={i} className="py-3">
              <p className="text-sm text-t800">
                <strong className="font-semibold text-t900">{h.by}</strong> {h.action}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-t500">
                <Chip className="h-5">Katalog Produk</Chip> {h.at}
              </p>
              {h.note && <p className="mt-2 rounded-lg bg-t25 px-3 py-2 text-sm text-t700">Komentar: {h.note}</p>}
            </li>
          ))}
        </ol>
      </Modal>
    </div>
  );
}

function CompareModal({ open, onClose, e, siblings }: { open: boolean; onClose: () => void; e: Entity; siblings: Entity[] }) {
  const [sel, setSel] = useState<string[]>(siblings.slice(0, 2).map((s) => s.id));
  const { get } = useStore();
  const items = [e, ...(sel.map(get).filter(Boolean) as Entity[])];
  const rows: [string, (x: Entity) => React.ReactNode][] = [
    ["Tipe", (x) => (x.type ? <TypeTag type={x.type} /> : "—")],
    ["Lifecycle", (x) => (x.lifecycle ? <LifecycleTag lc={x.lifecycle} /> : "—")],
    ["Harga mulai", (x) => (x.price ? `${rupiah(Math.min(...x.price.tiers.map((t) => t.monthly)))}/bln` : "Custom")],
    ["SLA", (x) => String(x.values.sla || "—")],
    ["TKDN", (x) => (typeof x.values.tkdnValue === "number" ? `${x.values.tkdnValue}%` : "—")],
    ["Value utama", (x) => arr(x.values.valueProps)[0] ?? "—"],
    ["Target pasar", (x) => String(x.values.targetMarket || "—")],
  ];
  return (
    <Modal open={open} onClose={onClose} title="Bandingkan produk" width="max-w-4xl">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-t500">Bandingkan dengan (maks. 3):</span>
        {siblings.map((s) => {
          const on = sel.includes(s.id);
          return (
            <button
              key={s.id}
              disabled={!on && sel.length >= 3}
              onClick={() => setSel((x) => (on ? x.filter((i) => i !== s.id) : [...x, s.id]))}
              className={cx("h-8 rounded-full border px-3 text-[13px] disabled:opacity-40", on ? "border-p500 bg-p25 font-semibold text-p600" : "border-t200 text-t600")}
            >
              {s.name}
            </button>
          );
        })}
      </div>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr>
              <th className="w-32" />
              {items.map((x) => (
                <th key={x.id} className="px-3 pb-3 text-left align-bottom">
                  <span className="block text-base font-bold text-t900">{x.name}</span>
                  {x.id === e.id && <span className="text-xs font-normal text-p500">Sedang dilihat</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn]) => (
              <tr key={label} className="border-t border-t100 align-top">
                <td className="py-3 pr-3 text-xs font-semibold text-t500">{label}</td>
                {items.map((x) => (
                  <td key={x.id} className="px-3 py-3 text-t700">
                    {fn(x)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

function DocsModal({ open, onClose, docs }: { open: boolean; onClose: () => void; docs: Doc[] }) {
  const { showToast } = useStore();
  const [sel, setSel] = useState<string[]>(docs.map((d) => d.name));
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Unduh materi pendukung"
      footer={
        <>
          <Button onClick={onClose}>Batal</Button>
          <Button
            variant="primary"
            icon={Download}
            disabled={!sel.length}
            onClick={() => {
              onClose();
              showToast(`${sel.length} materi diunduh (simulasi)`);
            }}
          >
            Unduh {sel.length} file
          </Button>
        </>
      }
    >
      {docs.length ? (
        <div className="space-y-2">
          {docs.map((d) => (
            <label key={d.name} className="flex items-center gap-3 rounded-xl border border-t100 p-3">
              <input type="checkbox" className="size-4 accent-p500" checked={sel.includes(d.name)} onChange={() => setSel((s) => (s.includes(d.name) ? s.filter((x) => x !== d.name) : [...s, d.name]))} />
              <span className="grid size-9 place-items-center rounded-lg bg-p50 text-[10px] font-bold text-p600">{d.type}</span>
              <span className="flex-1 text-sm font-medium text-t900">{d.name}</span>
              <span className="text-xs text-t500">{d.size}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="text-sm text-t500">Belum ada materi untuk produk ini.</p>
      )}
    </Modal>
  );
}
