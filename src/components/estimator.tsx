"use client";

import { useState } from "react";
import { Calculator, CircleAlert, Minus, Plus, Sparkles } from "lucide-react";
import { productEstimate, SUITE, suiteEstimate } from "@/lib/agent";
import { rupiah } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";
import { useChat } from "./chat";
import { cx, SourceChip } from "./ui";

function Stepper({ value, onChange, min = 1, max = 500, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="flex h-10 items-center rounded-xl border border-t200 bg-white">
      <button aria-label={`Kurangi ${label}`} className="grid h-full w-10 place-items-center text-t600 hover:text-p500 disabled:opacity-30" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        <Minus size={15} />
      </button>
      <input
        aria-label={label}
        className="h-full w-full min-w-0 border-x border-t100 text-center text-sm font-semibold tabular-nums outline-none"
        value={value}
        onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value.replace(/\D/g, "")) || min)))}
      />
      <button aria-label={`Tambah ${label}`} className="grid h-full w-10 place-items-center text-t600 hover:text-p500 disabled:opacity-30" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
        <Plus size={15} />
      </button>
    </div>
  );
}

function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={String(o.v)}
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={cx("h-9 rounded-xl border px-3 text-[13px]", value === o.v ? "border-s500 bg-s25 font-semibold text-s500" : "border-t200 text-t600 hover:border-t300")}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p className="mb-1.5 text-xs font-semibold text-t600">{label}</p>
    {children}
  </div>
);

export function PdpEstimator({ e, initialTier, onAsk }: { e: Entity; initialTier?: number; onAsk?: () => void }) {
  const { role } = useStore();
  const { setOpen, send } = useChat();
  const isSuite = e.id === "l4-b2b-managed-sdwan-service";
  const [tier, setTier] = useState(initialTier ?? Math.min(e.price?.popular ?? 0, (e.price?.tiers.length ?? 1) - 1));
  const [qty, setQty] = useState(1);
  const [months, setMonths] = useState(12);
  const [addons, setAddons] = useState<number[]>([]);
  const [hq, setHq] = useState(1);
  const [branches, setBranches] = useState(25);
  const [ddos, setDdos] = useState(true);

  if (!e.price && !isSuite) {
    return (
      <div className="mx-6 mb-6 flex items-start gap-3 rounded-xl bg-t25 p-4 text-sm text-t600">
        <CircleAlert size={18} className="mt-0.5 shrink-0 text-t400" aria-hidden />
        Produk ini dihargai sesuai lingkup proyek, jadi belum ada tarif dasar. Hubungi PIC produk atau Solution Architect untuk menyusun penawaran.
      </div>
    );
  }

  const est = isSuite ? suiteEstimate(hq, branches, months, ddos) : productEstimate(e, tier, qty, months, addons);
  const monthsOpt = [12, 24, 36].map((m) => ({ v: m, l: `${m} bulan` }));

  return (
    <div className="grid gap-0 border-t border-t100 lg:grid-cols-[1.25fr_1fr]">
      <div className="space-y-5 p-6">
        {isSuite ? (
          <>
            <Field label="B2B Astinet kantor pusat">
              <Seg label="Bandwidth kantor pusat" value={hq} onChange={setHq} options={SUITE.hq.map((h, i) => ({ v: i, l: h.label }))} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Jumlah cabang (SD-WAN di pusat + cabang)">
                <Stepper label="Jumlah cabang" value={branches} onChange={setBranches} max={200} />
              </Field>
              <Field label="Proteksi">
                <label className="flex h-10 items-center gap-2 text-sm text-t700">
                  <input type="checkbox" checked={ddos} onChange={(x) => setDdos(x.target.checked)} className="size-4 accent-p500" /> Proteksi DDoS
                </label>
              </Field>
            </div>
          </>
        ) : (
          <>
            <Field label="Paket">
              <Seg label="Paket" value={tier} onChange={setTier} options={e.price!.tiers.map((t, i) => ({ v: i, l: t.label }))} />
            </Field>
            <Field label="Jumlah lokasi / link">
              <div className="max-w-44">
                <Stepper label="Jumlah lokasi" value={qty} onChange={setQty} />
              </div>
            </Field>
            {e.price!.addons.length > 0 && (
              <Field label="Add-on">
                <div className="space-y-2">
                  {e.price!.addons.map((a, i) => (
                    <label key={a.label} className="flex items-center justify-between gap-3 rounded-xl border border-t100 px-3 py-2.5 text-sm">
                      <span className="flex items-center gap-2 text-t700">
                        <input type="checkbox" className="size-4 accent-p500" checked={addons.includes(i)} onChange={() => setAddons((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))} />
                        {a.label}
                      </span>
                      <span className="text-xs text-t500 tabular-nums">+{rupiah(a.monthly)}/bln</span>
                    </label>
                  ))}
                </div>
              </Field>
            )}
          </>
        )}
        <Field label="Durasi kontrak">
          <Seg label="Durasi kontrak" value={months} onChange={setMonths} options={monthsOpt} />
        </Field>
      </div>

      <div className="flex flex-col bg-t25 p-6 lg:border-l lg:border-t100">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold text-t900">
            <Calculator size={16} aria-hidden /> Estimasi biaya
          </p>
          <SourceChip source="PRIME" detail="harga katalog" />
        </div>
        <div className="mt-4 space-y-2 text-[13px]">
          {"rows" in est
            ? est.rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-3">
                  <span className="text-t600">{r.label}</span>
                  <span className="tabular-nums">{rupiah(r.monthly)}</span>
                </div>
              ))
            : (
                <div className="flex justify-between gap-3">
                  <span className="text-t600">
                    {e.name} {est.tier.label} × {qty}
                    {addons.length > 0 && ` + ${addons.length} add-on`}
                  </span>
                  <span className="tabular-nums">{rupiah(est.monthly)}</span>
                </div>
              )}
          {est.discount > 0 && (
            <div className="flex justify-between text-g600">
              <span>Potongan kontrak {months} bulan</span>
              <span className="tabular-nums">− {rupiah(est.monthly - est.monthlyNet)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-dashed border-t200 pt-2">
            <span className="text-t600">Instalasi (sekali bayar)</span>
            <span className="tabular-nums">{rupiah(est.install)}</span>
          </div>
        </div>
        <div className="mt-4 rounded-2xl bg-s500 p-4 text-white">
          <p className="text-xs opacity-80">Estimasi per bulan</p>
          <p className="text-2xl font-bold tabular-nums">{rupiah(est.monthlyNet)}</p>
          <p className="mt-2 border-t border-white/20 pt-2 text-xs opacity-90">
            Total {months} bulan termasuk instalasi: <strong className="tabular-nums">{rupiah(est.total)}</strong>
          </p>
        </div>
        <p className="mt-3 flex gap-1.5 text-[11px] text-t500">
          <CircleAlert size={13} className="mt-px shrink-0" aria-hidden /> Belum termasuk PPN 11%. Estimasi bukan penawaran resmi; harga final mengikuti proses approval harga.
        </p>
        {role === "am" && (
          <button
            onClick={() => {
              onAsk?.();
              setOpen(true);
              setTimeout(() => send(`Tolong buatkan ringkasan estimasi ${e.name} untuk pelanggan`, "am.brief", isSuite ? undefined : e.id), 700);
            }}
            className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-p500 hover:underline"
          >
            <Sparkles size={15} aria-hidden /> Buatkan ringkasan untuk pelanggan
          </button>
        )}
      </div>
    </div>
  );
}
