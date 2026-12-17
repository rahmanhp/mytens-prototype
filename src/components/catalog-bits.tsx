"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, PencilLine } from "lucide-react";
import { PILLAR_NAME, TYPE_LABEL } from "@/lib/catalog";
import { completeness, pathOf, useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";
import { Button, cx, Modal } from "./ui";

export function hrefOf(e: Entity) {
  return e.level === "l4" ? `/produk/${e.id}` : `/katalog/${e.level}/${e.id}`;
}

/** "Ubah Produk" — only for Product Owner. DCS-sourced products show the blocking modal. */
export function EditButton({ e, size = "md", label = "Ubah Produk", variant = "secondary" }: { e: Entity; size?: "sm" | "md"; label?: string; variant?: "secondary" | "primary" | "ghost" }) {
  const { role } = useStore();
  const router = useRouter();
  const [dcs, setDcs] = useState(false);
  if (role !== "po") return null;
  return (
    <>
      <Button size={size} variant={variant} icon={PencilLine} onClick={() => (e.source === "DCS" ? setDcs(true) : router.push(`/cms/${e.id}`))}>
        {label}
      </Button>
      <DcsModal open={dcs} onClose={() => setDcs(false)} name={e.name} />
    </>
  );
}

export function DcsModal({ open, onClose, name }: { open: boolean; onClose: () => void; name: string }) {
  return (
    <Modal open={open} onClose={onClose} title="Produk tidak bisa diubah" width="max-w-md" footer={<Button onClick={onClose}>Mengerti</Button>}>
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-p50 text-p500">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <rect x="3" y="4" width="18" height="14" rx="2" />
            <path d="m9.5 8.5 5 5m0-5-5 5M8 21h8" />
          </svg>
        </div>
        <p className="text-sm text-t600">
          <strong className="text-t900">{name}</strong> berasal dari sistem integrasi sumber lain (DCS). Perubahan hanya bisa dilakukan melalui sistem tersebut, lalu tersinkron ke katalog lewat PRIME.
        </p>
      </div>
    </Modal>
  );
}

const COLS = [
  { key: "productId", label: "Product ID", on: true },
  { key: "name", label: "Nama Produk", on: true },
  { key: "l0", label: "Business Pillar (L0)", on: true },
  { key: "l1", label: "Business Portfolio (L1)", on: true },
  { key: "l2", label: "Product Portfolio (L2)", on: true },
  { key: "l3", label: "Basic Product (L3)", on: true },
  { key: "type", label: "Tipe Produk", on: true },
  { key: "lifecycle", label: "Lifecycle", on: true },
  { key: "partner", label: "Pemilik (OpCo)", on: false },
  { key: "tkdn", label: "Nilai TKDN", on: false },
  { key: "completeness", label: "Kelengkapan data", on: false, po: true },
  { key: "status", label: "Status persetujuan", on: false, po: true },
];

export function DownloadModal({ open, onClose, filtered, total }: { open: boolean; onClose: () => void; filtered: Entity[]; total: Entity[] }) {
  const { role, get, showToast } = useStore();
  const [scope, setScope] = useState<"filtered" | "all">("filtered");
  const [cols, setCols] = useState<Record<string, boolean>>(Object.fromEntries(COLS.map((c) => [c.key, c.on])));
  const visibleCols = COLS.filter((c) => !c.po || role === "po");

  const doDownload = () => {
    const rows = scope === "filtered" ? filtered : total;
    const use = visibleCols.filter((c) => cols[c.key]);
    const esc = (s: unknown) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const lines = [use.map((c) => esc(c.label)).join(",")];
    for (const e of rows) {
      const p = pathOf(get, e);
      const v: Record<string, unknown> = {
        productId: e.values.productId,
        name: e.name,
        l0: p[0]?.name,
        l1: p[1]?.name,
        l2: p[2]?.name,
        l3: p[3]?.name,
        type: e.type ? TYPE_LABEL[e.type] : "",
        lifecycle: e.lifecycle,
        partner: e.values.partner,
        tkdn: e.values.tkdnValue ?? "",
        completeness: completeness(e).pct + "%",
        status: e.status,
      };
      lines.push(use.map((c) => esc(v[c.key])).join(","));
    }
    const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `katalog-produk-mytens-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    onClose();
    showToast(`${rows.length} produk berhasil diunduh`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Unduh data katalog"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button variant="primary" icon={Download} onClick={doDownload}>
            Unduh CSV
          </Button>
        </>
      }
    >
      <p className="mb-3 text-sm font-semibold text-t900">Data yang diunduh</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          { id: "filtered", t: `Hasil filter saat ini`, d: `${filtered.length} produk` },
          { id: "all", t: "Semua produk", d: `${total.length} produk` },
        ].map((o) => (
          <label key={o.id} className={cx("cursor-pointer rounded-xl border p-3", scope === o.id ? "border-p500 bg-p25" : "border-t200")}>
            <input type="radio" className="sr-only" checked={scope === o.id} onChange={() => setScope(o.id as "filtered" | "all")} />
            <span className="block text-sm font-semibold text-t900">{o.t}</span>
            <span className="text-xs text-t500">{o.d}</span>
          </label>
        ))}
      </div>
      <p className="mt-5 mb-3 text-sm font-semibold text-t900">Kolom</p>
      <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        {visibleCols.map((c) => (
          <label key={c.key} className="flex items-center gap-2 text-sm text-t700">
            <input type="checkbox" className="size-4 accent-p500" checked={!!cols[c.key]} onChange={(e) => setCols((s) => ({ ...s, [c.key]: e.target.checked }))} />
            {c.label}
          </label>
        ))}
      </div>
      <p className="mt-5 rounded-lg bg-t50 px-3 py-2 text-xs text-t500">File CSV bisa dibuka di Excel atau Google Sheets. Harga tidak ikut diunduh karena bersifat rahasia komersial.</p>
    </Modal>
  );
}

export function TaxonomyPath({ e, linkLast = false }: { e: Entity; linkLast?: boolean }) {
  const { get } = useStore();
  const p = pathOf(get, e).slice(0, -1);
  return (
    <span className="flex flex-wrap items-center gap-1 text-xs text-t500">
      {p.map((x, i) => (
        <span key={x.id} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-t300">›</span>}
          <Link href={hrefOf(x)} className="hover:text-p500 hover:underline">
            {x.name}
          </Link>
        </span>
      ))}
      {linkLast && null}
    </span>
  );
}

export function pillarName(id: string) {
  return PILLAR_NAME[id] ?? id;
}
