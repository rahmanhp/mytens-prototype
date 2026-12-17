"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Fragment, Suspense, useState } from "react";
import { ArrowRight, Plus, Share2, Sparkles, X } from "lucide-react";
import { ProductLogo } from "@/components/am";
import { usePageContext } from "@/components/chat";
import { Button, Card, Crumbs, cx, Empty, Toggle } from "@/components/ui";
import { BANK_CTX, compareRows } from "@/lib/compare";
import { useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";

export default function BandingkanPage() {
  return (
    <Suspense>
      <Bandingkan />
    </Suspense>
  );
}

const BADGE: Record<string, { t: string; c: string }> = {
  "l4-b2b-managed-sdwan-service": { t: "Paling cocok", c: "bg-g50 text-g600" },
  "l4-b2b-vpn-ip": { t: "Lebih hemat", c: "bg-t100 text-t700" },
  "l4-b2b-metro-ethernet-e-line": { t: "Kapasitas terbesar", c: "bg-i50 text-i500" },
};

function Bandingkan() {
  usePageContext("katalog");
  const params = useSearchParams();
  const bank = params.get("ctx") === "bank";
  const { compare, get, toggleCompare, showToast } = useStore();
  const [diffOnly, setDiffOnly] = useState(false);
  const items = compare.map(get).filter(Boolean) as Entity[];
  const best = bank ? items.findIndex((e) => e.id === BANK_CTX.recommended) : -1;

  if (items.length < 2)
    return (
      <div className="space-y-5">
        <Crumbs items={[{ label: "Katalog Produk", href: "/katalog" }, { label: "Bandingkan produk" }]} />
        <h1 className="text-2xl font-bold text-t900">Bandingkan produk</h1>
        <Card>
          <Empty
            title="Pilih minimal 2 produk"
            desc='Centang "Bandingkan" di kartu produk, atau minta Agent AI merekomendasikan dan membandingkan produk untuk pelangganmu.'
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button href="/katalog/semua">Pilih produk</Button>
                <Button variant="primary" icon={Sparkles} href="/asisten">
                  Tanya Agent AI
                </Button>
              </div>
            }
          />
        </Card>
      </div>
    );

  const rows = compareRows(items, bank ? BANK_CTX.sites : undefined).filter((r) => !diffOnly || new Set(r.values).size > 1);
  const sections = [...new Set(rows.map((r) => r.section))];
  const cols = items.length + (items.length < 4 ? 1 : 0);

  return (
    <div className="space-y-5">
      <Crumbs items={[{ label: "Katalog Produk", href: "/katalog" }, { label: "Bandingkan produk" }]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-t900">Bandingkan produk</h1>
          <p className="mt-1 text-sm text-t500">
            {bank ? `Untuk kebutuhan: jaringan ${BANK_CTX.sites} lokasi ${BANK_CTX.customer} · dari percakapan Agent AI` : `${items.length} produk dipilih dari katalog`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-t700">
            <Toggle label="Tampilkan perbedaan saja" checked={diffOnly} onChange={setDiffOnly} /> Tampilkan perbedaan saja
          </label>
          <Button
            icon={Share2}
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
              showToast("Tautan perbandingan disalin");
            }}
          >
            Bagikan perbandingan
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[880px] table-fixed text-left text-sm">
            <colgroup>
              <col className="w-[200px]" />
              {Array.from({ length: cols }).map((_, i) => (
                <col key={i} />
              ))}
            </colgroup>
            <thead>
              <tr className="border-b border-t100 align-top">
                <th className="p-5 font-normal">
                  <p className="font-semibold text-t900">{items.length} produk dipilih</p>
                  <p className="mt-1 text-xs text-t500">Maksimal 4 produk.{best >= 0 && " Kolom hijau = rekomendasi Agent AI."}</p>
                </th>
                {items.map((e, i) => (
                  <th key={e.id} className={cx("p-5 font-normal", i === best && "bg-g25")}>
                    <div className="flex items-start justify-between">
                      <ProductLogo e={e} />
                      <button aria-label={`Hapus ${e.name} dari perbandingan`} onClick={() => toggleCompare(e.id)} className="rounded-full p-1 text-t400 hover:bg-t50">
                        <X size={16} />
                      </button>
                    </div>
                    <p className="mt-2 font-bold text-t900">{e.name}</p>
                    {bank && BADGE[e.id] && <span className={cx("mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold", BADGE[e.id].c)}>{BADGE[e.id].t}</span>}
                    <Button size="sm" variant={i === best ? "primary" : "secondary"} href={`/produk/${e.id}`} className="mt-3 w-full">
                      Lihat detail
                    </Button>
                  </th>
                ))}
                {items.length < 4 && (
                  <th className="p-5 align-middle">
                    <Link href="/katalog/semua" className="flex h-24 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-t300 text-sm font-medium text-t600 hover:border-p300 hover:text-p500">
                      <Plus size={18} aria-hidden /> Tambah produk
                    </Link>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {sections.map((sec) => (
                <Fragment key={sec}>
                  <tr className="border-b border-t100 bg-t25">
                    <th colSpan={cols + 1} className="px-5 py-2.5 text-[11px] font-semibold tracking-wide text-t500 uppercase">
                      {sec}
                    </th>
                  </tr>
                  {rows
                    .filter((r) => r.section === sec)
                    .map((r) => (
                      <tr key={r.label} className="border-b border-t50 align-top last:border-0">
                        <th scope="row" className="px-5 py-3.5 font-normal text-t700">
                          {r.label}
                        </th>
                        {r.values.map((v, i) => (
                          <td key={i} className={cx("px-5 py-3.5", i === best && "bg-g25", r.weak[i] ? "text-w500" : "text-t800", r.label.startsWith("Estimasi") && "font-semibold text-t900")}>
                            {v}
                          </td>
                        ))}
                        {items.length < 4 && <td />}
                      </tr>
                    ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {bank && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-s50 bg-s25 px-5 py-4 text-sm text-s500">
          <span>
            <Sparkles size={15} className="mr-1.5 inline" aria-hidden />
            Agent AI: untuk {BANK_CTX.sites} lokasi lintas provinsi dengan anggaran {BANK_CTX.budget}, SD-WAN paling seimbang. VPN IP lebih hemat tapi butuh link cadangan tambahan.
          </span>
          <Link href="/asisten" className="inline-flex items-center gap-1 font-semibold text-p500 hover:underline">
            Tanya kenapa <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
