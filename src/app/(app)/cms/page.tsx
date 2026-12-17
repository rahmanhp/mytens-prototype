"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowUpDown, ClipboardCheck, Clock3, Layers3, Lock, Search, Undo2 } from "lucide-react";
import { DcsModal, hrefOf, TaxonomyPath } from "@/components/catalog-bits";
import { usePageContext } from "@/components/chat";
import { Button, Card, cx, Empty, Progress, StatusTag, Toggle } from "@/components/ui";
import { LEVEL_SHORT } from "@/lib/fields";
import { completeness, useStore } from "@/lib/store";
import type { ApprovalStatus, Entity, Level } from "@/lib/types";

export default function CmsHome() {
  usePageContext("cms-home");
  const { all, role } = useStore();
  const [level, setLevel] = useState<Level | "">("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<ApprovalStatus | "">("");
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [sortPct, setSortPct] = useState(false);
  const [page, setPage] = useState(0);
  const [dcs, setDcs] = useState<Entity | null>(null);

  const rows = useMemo(() => {
    let r = all.filter(
      (e) =>
        (!level || e.level === level) &&
        (!status || e.status === status) &&
        (!onlyIncomplete || completeness(e).pct < 100) &&
        (!q || `${e.name} ${e.values.productId ?? ""} ${e.values.code ?? ""}`.toLowerCase().includes(q.toLowerCase())),
    );
    if (sortPct) r = [...r].sort((a, b) => completeness(a).pct - completeness(b).pct);
    return r;
  }, [all, level, status, onlyIncomplete, q, sortPct]);

  if (role !== "po")
    return (
      <Empty
        title="CMS hanya untuk Product Owner"
        desc="Kamu login sebagai Account Manager. Ganti peran dari menu profil untuk mencoba CMS."
        action={<Button href="/katalog">Kembali ke Katalog</Button>}
      />
    );

  const count = (s: ApprovalStatus) => all.filter((e) => e.status === s).length;
  const incomplete = all.filter((e) => completeness(e).pct < 100).length;
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const p = Math.min(page, pages - 1);

  const stats = [
    { label: "Item taksonomi", value: all.length, icon: Layers3, tint: "bg-s50 text-s500", on: () => {} },
    { label: "Belum lengkap", value: incomplete, icon: AlertTriangle, tint: "bg-w50 text-w500", on: () => setOnlyIncomplete(true) },
    { label: "Menunggu review", value: count("Menunggu Review"), icon: Clock3, tint: "bg-i50 text-i500", on: () => setStatus("Menunggu Review") },
    { label: "Dikembalikan", value: count("Dikembalikan"), icon: Undo2, tint: "bg-p50 text-p500", on: () => setStatus("Dikembalikan") },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-t900">CMS Katalog</h1>
          <p className="mt-1 text-sm text-t500">Kelola konten setiap level taksonomi. Data identitas dan harga berasal dari PRIME dan tidak bisa diubah di sini.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs text-t500">
          <ClipboardCheck size={14} aria-hidden /> Sinkronisasi PRIME terakhir: hari ini, 2 jam lalu
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <button key={s.label} onClick={s.on} className="flex items-center gap-4 rounded-2xl border border-t100 bg-white p-4 text-left hover:border-t300">
            <span className={cx("grid size-11 place-items-center rounded-xl", s.tint)}>
              <s.icon size={20} aria-hidden />
            </span>
            <span>
              <span className="block text-2xl font-bold text-t900 tabular-nums">{s.value}</span>
              <span className="text-xs text-t500">{s.label}</span>
            </span>
          </button>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-t100 px-5 py-3">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Level taksonomi">
            {(["", "l0", "l1", "l2", "l3", "l4"] as const).map((l) => (
              <button
                key={l}
                role="tab"
                aria-selected={level === l}
                onClick={() => {
                  setLevel(l);
                  setPage(0);
                }}
                className={cx("h-9 rounded-full px-3.5 text-[13px] font-medium", level === l ? "bg-t900 text-white" : "text-t600 hover:bg-t50")}
              >
                {l ? `${l.toUpperCase()} · ${LEVEL_SHORT[l]}` : "Semua level"}
                <span className="ml-1.5 opacity-60 tabular-nums">{l ? all.filter((e) => e.level === l).length : all.length}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-full border border-t200 px-3">
              <Search size={15} className="text-t400" aria-hidden />
              <input aria-label="Cari" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Masukkan nama, ID, atau kata kunci produk" className="w-72 bg-transparent text-sm outline-none" />
            </div>
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as ApprovalStatus | "")} className="h-9 rounded-full border border-t200 bg-white px-3 text-sm">
              <option value="">Semua status</option>
              {(["Disetujui", "Draft", "Menunggu Review", "Dikembalikan"] as const).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm text-t600">
              <Toggle label="Belum lengkap" checked={onlyIncomplete} onChange={setOnlyIncomplete} /> Belum lengkap
            </label>
          </div>
        </div>
        {rows.length ? (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b border-t100 text-xs text-t500">
                  <th className="px-5 py-3 font-semibold">Nama</th>
                  <th className="px-3 py-3 font-semibold">Level</th>
                  <th className="px-3 py-3 font-semibold">
                    <button className="inline-flex items-center gap-1 hover:text-t900" onClick={() => setSortPct((s) => !s)}>
                      Kelengkapan <ArrowUpDown size={12} aria-hidden />
                    </button>
                  </th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Diperbarui</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.slice(p * pageSize, p * pageSize + pageSize).map((e) => {
                  const c = completeness(e);
                  return (
                    <tr key={e.id} className="border-b border-t50 hover:bg-t25">
                      <td className="max-w-[420px] px-5 py-3">
                        <Link href={hrefOf(e)} className="font-semibold text-t900 hover:text-p500">
                          {e.name}
                        </Link>
                        <p className="text-xs text-t400">{String(e.values.productId ?? e.values.code)}</p>
                        {e.level !== "l0" && (
                          <div className="mt-0.5">
                            <TaxonomyPath e={e} />
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap text-t600">
                        <span className="mr-1 font-bold">{e.level.toUpperCase()}</span>
                        {LEVEL_SHORT[e.level]}
                      </td>
                      <td className="w-40 px-3 py-3">
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold tabular-nums">{c.pct}%</span>
                          <span className="text-t500">
                            {c.filled}/{c.total}
                          </span>
                        </div>
                        <Progress value={c.pct} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusTag status={e.status} />
                      </td>
                      <td className="px-3 py-3 text-xs whitespace-nowrap text-t500">{e.updatedAt}</td>
                      <td className="px-5 py-3 text-right">
                        {e.source === "DCS" ? (
                          <Button size="sm" variant="ghost" icon={Lock} onClick={() => setDcs(e)}>
                            DCS
                          </Button>
                        ) : (
                          <Button size="sm" href={`/cms/${e.id}`}>
                            Ubah
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Item Tidak Ditemukan"
            desc="Silakan periksa filter atau kata kunci yang kamu masukkan."
            action={
              <Button
                onClick={() => {
                  setQ("");
                  setStatus("");
                  setLevel("");
                  setOnlyIncomplete(false);
                }}
              >
                Reset Pencarian
              </Button>
            }
          />
        )}
        <div className="flex items-center justify-between px-5 py-3 text-xs text-t500">
          <span>{rows.length} item</span>
          <div className="flex items-center gap-1">
            <button className="rounded-lg px-2.5 py-1.5 hover:bg-t50 disabled:opacity-40" disabled={p === 0} onClick={() => setPage(p - 1)}>
              Sebelumnya
            </button>
            <span className="px-2 tabular-nums">
              {p + 1} / {pages}
            </span>
            <button className="rounded-lg px-2.5 py-1.5 hover:bg-t50 disabled:opacity-40" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>
              Berikutnya
            </button>
          </div>
        </div>
      </Card>
      <DcsModal open={!!dcs} onClose={() => setDcs(null)} name={dcs?.name ?? ""} />
    </div>
  );
}
