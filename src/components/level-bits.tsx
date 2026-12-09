"use client";

import Link from "next/link";
import { AlertTriangle, Info, Share2 } from "lucide-react";
import { LEVEL_LABEL } from "@/lib/fields";
import { completeness, pathOf, useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";
import { EditButton, hrefOf } from "./catalog-bits";
import { Button, Crumbs, HeroArt, Progress, StatusTag } from "./ui";

export function crumbsFor(get: (id: string) => Entity | undefined, e: Entity) {
  return [{ label: "Katalog Produk", href: "/katalog" }, ...pathOf(get, e).map((x, i, arr) => ({ label: x.name, href: i === arr.length - 1 ? undefined : hrefOf(x) }))];
}

/** Situational quality-gate banner. PO: what's missing + shortcut. AM: soft note when < 80%. */
export function QualityBanner({ e }: { e: Entity }) {
  const { role, draftOf } = useStore();
  const c = completeness(e);
  const hasDraft = !!draftOf(e.id);
  if (role === "po") {
    if (c.pct === 100 && e.status === "Disetujui" && !hasDraft) return null;
    return (
      <div className={`flex flex-wrap items-center gap-4 rounded-2xl border px-5 py-3.5 ${c.pct < 100 ? "border-w50 bg-w25" : "border-i50 bg-i25"}`}>
        {c.pct < 100 ? <AlertTriangle size={18} className="shrink-0 text-w500" aria-hidden /> : <Info size={18} className="shrink-0 text-i500" aria-hidden />}
        <div className="min-w-[220px] flex-1 text-sm text-t700">
          {c.pct < 100 ? (
            <>
              <strong className="text-t900">Data belum lengkap ({c.pct}%).</strong> Kosong: {c.missing.slice(0, 4).map((m) => m.label).join(", ")}
              {c.missing.length > 4 && ` dan ${c.missing.length - 4} lainnya`}.
            </>
          ) : (
            <strong className="text-t900">Data lengkap.</strong>
          )}{" "}
          {e.status === "Menunggu Review" && <span>Perubahan sedang ditinjau Approver. </span>}
          {e.status === "Draft" && !hasDraft && <span>Masih berstatus draft. </span>}
          {hasDraft && <span>Ada draft perubahan yang belum tayang.</span>}
        </div>
        <div className="flex items-center gap-3">
          <div className="w-28">
            <Progress value={c.pct} />
          </div>
          <StatusTag status={e.status} />
          <EditButton e={e} size="sm" label={c.pct < 100 ? "Lengkapi di CMS" : "Buka di CMS"} variant="primary" />
        </div>
      </div>
    );
  }
  if (c.pct >= 80) return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-t100 bg-white px-5 py-3 text-sm text-t600">
      <AlertTriangle size={16} className="text-w500" aria-hidden />
      Beberapa informasi {e.name} belum tersedia. Hubungi PIC produk atau tanya Agent AI untuk detail lebih lanjut.
    </div>
  );
}

export function LevelHero({
  e,
  seed,
  eyebrow,
  title,
  lead,
  meta,
  stats,
}: {
  e: Entity;
  seed: number;
  eyebrow: string;
  title: string;
  lead?: string;
  meta?: React.ReactNode;
  stats?: { label: string; value: number | string }[];
}) {
  const { get, showToast } = useStore();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={crumbsFor(get, e)} />
        <div className="flex gap-2">
          <Button
            size="sm"
            icon={Share2}
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              showToast("Tautan halaman disalin");
            }}
          >
            Bagikan
          </Button>
          <EditButton e={e} size="sm" />
        </div>
      </div>
      <div className="relative overflow-hidden rounded-3xl">
        <HeroArt color={e.color} seed={seed} />
        <div className="relative grid gap-6 px-8 py-9 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#ffc94d] uppercase">
              {LEVEL_LABEL[e.level]} · {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-white">{title}</h1>
            {lead && <p className="mt-3 text-[15px] leading-relaxed text-white/80">{lead}</p>}
            {meta && <div className="mt-4 flex flex-wrap gap-2">{meta}</div>}
          </div>
          {stats && (
            <dl className="flex gap-6 rounded-2xl bg-white/10 px-6 py-4 text-white backdrop-blur">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-[11px] text-white/70">{s.label}</dt>
                  <dd className="text-2xl font-bold tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}

export function HeroChip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex h-7 items-center rounded-full bg-white/15 px-3 text-xs font-medium text-white backdrop-blur">{children}</span>;
}

export function SectionTitle({ title, desc, right }: { title: string; desc?: string; right?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-t900">{title}</h2>
        {desc && <p className="text-sm text-t500">{desc}</p>}
      </div>
      {right}
    </div>
  );
}

export function MiniLink({ e, children }: { e: Entity; children: React.ReactNode }) {
  return (
    <Link href={hrefOf(e)} className="hover:text-p500 hover:underline">
      {children}
    </Link>
  );
}
