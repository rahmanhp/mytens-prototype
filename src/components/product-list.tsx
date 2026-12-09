"use client";

import Link from "next/link";
import { ArrowUpDown, BadgePercent, ShieldCheck, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { completeness, useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";
import { EditButton, hrefOf, TaxonomyPath } from "./catalog-bits";
import { cx, Empty, LifecycleTag, Progress, StatusTag, TypeTag } from "./ui";

export function ProductTable({ items, showPath = true, pageSize = 12 }: { items: Entity[]; showPath?: boolean; pageSize?: number }) {
  const { role } = useStore();
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<"name" | "completeness" | null>(null);
  const sorted = useMemo(() => {
    if (sort === "name") return [...items].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "completeness") return [...items].sort((a, b) => completeness(a).pct - completeness(b).pct);
    return items;
  }, [items, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const p = Math.min(page, pages - 1);
  const slice = sorted.slice(p * pageSize, p * pageSize + pageSize);
  if (!items.length)
    return <Empty title="Produk tidak ditemukan" desc="Coba kata kunci lain atau kurangi filter. Kamu juga bisa tanya Agent AI dengan menceritakan kebutuhan pelanggan." />;

  return (
    <div>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-t100 text-xs text-t500">
              <th className="px-5 py-3 font-semibold">
                <button className="inline-flex items-center gap-1 hover:text-t900" onClick={() => setSort(sort === "name" ? null : "name")}>
                  Produk <ArrowUpDown size={12} aria-hidden />
                </button>
              </th>
              <th className="px-3 py-3 font-semibold">Tipe</th>
              <th className="px-3 py-3 font-semibold">Lifecycle</th>
              {role === "po" ? (
                <>
                  <th className="px-3 py-3 font-semibold">
                    <button className="inline-flex items-center gap-1 hover:text-t900" onClick={() => setSort(sort === "completeness" ? null : "completeness")}>
                      Kelengkapan <ArrowUpDown size={12} aria-hidden />
                    </button>
                  </th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                </>
              ) : (
                <th className="px-3 py-3 font-semibold">Info</th>
              )}
              <th className="px-3 py-3 font-semibold">Diperbarui</th>
              <th className="px-5 py-3 text-right font-semibold">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {slice.map((e) => {
              const c = completeness(e);
              return (
                <tr key={e.id} className="border-b border-t50 last:border-0 hover:bg-t25">
                  <td className="max-w-[360px] px-5 py-3">
                    <Link href={hrefOf(e)} className="font-semibold text-t900 hover:text-p500">
                      {e.name}
                    </Link>
                    <p className="text-xs text-t400">{String(e.values.productId)}</p>
                    {showPath && (
                      <div className="mt-1">
                        <TaxonomyPath e={e} />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3">{e.type && <TypeTag type={e.type} />}</td>
                  <td className="px-3 py-3">{e.lifecycle && <LifecycleTag lc={e.lifecycle} />}</td>
                  {role === "po" ? (
                    <>
                      <td className="w-36 px-3 py-3">
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold tabular-nums">{c.pct}%</span>
                          <span className={cx(c.pct < 80 ? "text-p500" : c.pct < 100 ? "text-w500" : "text-g600")}>{c.filled}/{c.total}</span>
                        </div>
                        <Progress value={c.pct} />
                      </td>
                      <td className="px-3 py-3">
                        <StatusTag status={e.status} />
                      </td>
                    </>
                  ) : (
                    <td className="px-3 py-3">
                      <span className="flex gap-1.5 text-t400">
                        {e.values.featured === true && <Star size={15} className="fill-[#ffc94d] text-[#e0a400]" aria-label="Produk unggulan" />}
                        {typeof e.values.tkdnValue === "number" && <ShieldCheck size={15} className="text-g500" aria-label={`TKDN ${e.values.tkdnValue}%`} />}
                        {!!e.values.promo && <BadgePercent size={15} className="text-p500" aria-label="Promo aktif" />}
                      </span>
                    </td>
                  )}
                  <td className="px-3 py-3 text-xs whitespace-nowrap text-t500">{e.updatedAt}</td>
                  <td className="px-5 py-3 text-right">
                    <EditButton e={e} size="sm" label="Ubah" variant="ghost" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-t100 px-5 py-3 text-xs text-t500">
        <span>
          {p * pageSize + 1}–{Math.min((p + 1) * pageSize, sorted.length)} dari {sorted.length} produk
        </span>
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
    </div>
  );
}
