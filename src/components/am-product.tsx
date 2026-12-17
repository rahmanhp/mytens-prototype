"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Download, Sparkles } from "lucide-react";
import { cardPrice, displayContacts, L1_FRIENDLY, PILLAR_NAME, rupiah } from "@/lib/catalog";
import { pathOf, useStore } from "@/lib/store";
import type { Doc, Entity, Faq } from "@/lib/types";
import { popularRank, ProductCard, ProductLogo, TypePill } from "./am";
import { useChat, usePageContext } from "./chat";
import { PdpEstimator } from "./estimator";
import { Button, Card, Collapse, Crumbs, cx, Modal } from "./ui";

const arr = <T,>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

const OFFERED_WITH: Record<string, string[]> = {
  "l4-b2b-astinet": ["l4-b2b-managed-sdwan-service", "l4-b2b-ip-transit", "l4-wifi-managed-services", "l4-b2b-anti-virus-protector"],
  "l4-b2b-managed-sdwan-service": ["l4-b2b-astinet", "l4-b2b-vpn-ip", "l4-b2b-anti-virus-protector", "l4-b2b-it-managed-services"],
};

/** Detail produk dari sudut pandang pelanggan (Account Manager). */
export function AmProduct({ e }: { e: Entity }) {
  usePageContext("l4", e.id);
  const { get, all, showToast, compare, toggleCompare } = useStore();
  const { setOpen, send } = useChat();
  const router = useRouter();
  const [tier, setTier] = useState(e.price?.popular ?? 0);
  const [sim, setSim] = useState(false);
  const [internal, setInternal] = useState(true);
  const path = pathOf(get, e);
  const p = cardPrice(e);
  const docs = arr<Doc>(e.values.materials);
  const faq = arr<Faq>(e.values.faq).length ? arr<Faq>(e.values.faq) : arr<Faq>(get(e.parentIds[0])?.values.faq);
  const problems = arr<Faq>(e.values.problems).length
    ? arr<Faq>(e.values.problems)
    : arr<string>(e.values.painPoints)
        .slice(0, 3)
        .map((q, i) => ({ q: q.replace(/\.?$/, "."), a: arr<string>(e.values.valueProps)[i] ?? arr<string>(e.values.benefitsCustomer)[i] ?? "" }));
  const highlights = arr<Faq>(e.values.highlights).length
    ? arr<Faq>(e.values.highlights)
    : [
        { q: e.type === "custom" ? "Custom" : "Standar", a: "Model layanan" },
        { q: String(e.values.sla ?? "").match(/[\d,]+%/)?.[0] ?? "SLA", a: "SLA ketersediaan" },
        { q: e.opco ?? "Telkom", a: "Penyedia" },
        { q: "24/7", a: "Dukungan teknis" },
      ];
  const fitChips = arr<string>(e.values.fitChips).length ? arr<string>(e.values.fitChips) : (e.card?.fit ?? "").split(/,\s*/).filter(Boolean);
  const pic = displayContacts(e)[0];
  const tiers = e.price?.tiers ?? [];
  const sel = tiers[tier];
  const offered = (OFFERED_WITH[e.id] ?? all.filter((x) => x.level === "l4" && x.l1Id === e.l1Id && x.id !== e.id).sort((a, b) => popularRank(a) - popularRank(b)).map((x) => x.id))
    .slice(0, 4)
    .map(get)
    .filter(Boolean) as Entity[];
  const inCompare = compare.includes(e.id);

  const ask = (text: string, intent = "free") => {
    setOpen(true);
    setTimeout(() => send(text, intent), 650);
  };

  return (
    <div className="space-y-6">
      <Crumbs
        items={[
          { label: "Katalog Produk", href: "/katalog" },
          ...path.slice(1, -1).map((x) => ({ label: x.level === "l1" ? L1_FRIENDLY[x.id] : x.name, href: `/katalog/${x.level}/${x.id}` })),
          { label: e.name },
        ]}
      />

      {/* Hero */}
      <Card className="grid gap-6 p-6 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex items-start gap-4">
            <ProductLogo e={e} size="lg" />
            <div>
              <h1 className="text-2xl font-bold text-t900">{e.name}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {e.type && <TypePill type={e.type} />}
                <span className="inline-flex h-6 items-center rounded-full bg-t100 px-2.5 text-[11px] font-semibold text-t700">{L1_FRIENDLY[e.l1Id]}</span>
                <span className="inline-flex h-6 items-center rounded-full bg-t100 px-2.5 text-[11px] font-semibold text-t700">oleh {e.opco}</span>
              </div>
            </div>
          </div>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-t700">{String(e.values.lead ?? e.card?.desc ?? e.values.summary ?? "")}</p>
          {fitChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold text-t900">Cocok untuk</span>
              {fitChips.map((c) => (
                <span key={c} className="rounded-full border border-g500/40 bg-g25 px-3 py-1 text-[12px] text-g600">
                  {c}
                </span>
              ))}
            </div>
          )}
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {highlights.map((h) => (
              <div key={h.a} className="rounded-xl bg-t25 p-3">
                <dt className="sr-only">{h.a}</dt>
                <dd className="font-bold text-t900">{h.q}</dd>
                <dd className="text-[11px] text-t500">{h.a}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-2xl border border-t100 p-5">
          <p className="text-[12px] text-t500">{p.label}</p>
          <p className="text-2xl font-bold text-t900 tabular-nums">
            {p.value} <span className="text-sm font-normal text-t500">{p.unit}</span>
          </p>
          <p className="mt-2 text-[12px] text-t600">
            {String(
              e.values.priceHint ??
                (sel ? `${sel.label} · biaya pasang ${rupiah(sel.install)} (sekali bayar) · kontrak minimal 12 bulan` : "Harga disusun bersama Solution Architect sesuai lingkup proyek."),
            )}
          </p>
          <Button variant="primary" className="mt-4 w-full" onClick={() => setSim(true)}>
            Simulasikan harga
          </Button>
          <Button className="mt-2 w-full border-s500 text-s500" icon={Sparkles} onClick={() => ask(`Jelaskan ${e.name} dengan bahasa sederhana`, "am.explain")}>
            Tanya Agent AI tentang produk ini
          </Button>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                if (!inCompare) toggleCompare(e.id);
                if (compare.length + (inCompare ? 0 : 1) >= 2) router.push("/bandingkan");
                else showToast("Ditambahkan ke perbandingan. Pilih 1 produk lagi.", "info");
              }}
            >
              Bandingkan
            </Button>
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
                showToast("Tautan produk disalin");
              }}
            >
              Bagikan
            </Button>
            <Button size="sm" onClick={() => showToast(`${docs.length || 1} materi diunduh`)}>
              Unduh materi
            </Button>
          </div>
          <p className="mt-3 text-[11px] text-t400">Harga ilustrasi, belum termasuk PPN 11%, bukan penawaran resmi.</p>
        </div>
      </Card>

      {/* Problems */}
      {problems.length > 0 && (
        <section aria-labelledby="prob" className="space-y-3">
          <h2 id="prob" className="text-lg font-bold text-t900">
            Masalah yang diselesaikan
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {problems.map((x) => (
              <Card key={x.q} className="p-5">
                <p className="font-semibold text-t900">&ldquo;{x.q}&rdquo;</p>
                <p className="mt-1.5 text-[13px] text-t600">{x.a}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Tiers */}
      {tiers.length > 0 && (
        <section aria-labelledby="tier" className="space-y-3">
          <div>
            <h2 id="tier" className="text-lg font-bold text-t900">
              {/mbps|gbps/i.test(tiers[0].label) ? "Pilih paket kecepatan" : "Pilih paket"}
            </h2>
            <p className="text-sm text-t500">Harga per bulan, kontrak 12 bulan. Diskon tersedia untuk kontrak 24–36 bulan.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="Paket">
            {tiers.map((t, i) => (
              <button
                key={t.label}
                role="radio"
                aria-checked={tier === i}
                onClick={() => setTier(i)}
                className={cx("rounded-2xl border bg-white p-4 text-left transition-colors", tier === i ? "border-p500 ring-1 ring-p500" : "border-t100 hover:border-t300")}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-bold text-t900">{t.label}</span>
                  {e.price?.popular === i && <span className="rounded-full bg-p50 px-2 py-0.5 text-[10px] font-semibold text-p600">Paling banyak dipilih</span>}
                </span>
                <span className="mt-1 block font-semibold text-s500 tabular-nums">
                  {rupiah(t.monthly)} <span className="text-xs font-normal text-t500">{e.price?.unit}</span>
                </span>
                {t.hint && <span className="mt-1 block text-[12px] text-t600">{t.hint}</span>}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-t900">Materi untuk pelanggan</h2>
          <ul className="mt-3 space-y-2">
            {docs.map((d) => (
              <li key={d.name} className="flex items-center justify-between gap-3 rounded-xl border border-t100 px-4 py-3">
                <span>
                  <span className="block text-sm font-medium text-t900">{d.name}</span>
                  <span className="text-[11px] text-t500">
                    {d.type} · {d.size}
                  </span>
                </span>
                <button onClick={() => showToast(`${d.name} diunduh`)} className="inline-flex items-center gap-1 text-[13px] font-semibold text-p500 hover:underline">
                  <Download size={14} aria-hidden /> Unduh
                </button>
              </li>
            ))}
          </ul>
          {faq.length > 0 && (
            <>
              <h2 className="mt-6 text-lg font-bold text-t900">Pertanyaan yang sering diajukan pelanggan</h2>
              <dl className="mt-2 divide-y divide-t100">
                {faq.map((f) => (
                  <div key={f.q} className="py-3">
                    <dt className="text-sm font-semibold text-t900">{f.q}</dt>
                    <dd className="mt-1 text-[13px] text-t600">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </Card>

        <Card className="h-fit p-5">
          <button onClick={() => setInternal((v) => !v)} aria-expanded={internal} className="flex w-full items-center justify-between text-sm font-semibold text-t900">
            Info internal (khusus AM)
            <span className="flex items-center gap-1 text-xs font-normal text-t500">
              {internal ? "Sembunyikan" : "Tampilkan"} <ChevronDown size={14} className={cx("transition-transform", internal && "rotate-180")} aria-hidden />
            </span>
          </button>
          <Collapse open={internal}>
            <dl className="mt-3 space-y-2 text-[12px]">
              {(
                [
                  ["Product ID", String(e.values.productId)],
                  ["L0 · Business Pillar", PILLAR_NAME[e.pillar]],
                  ["L1 · Business Portfolio", path[1]?.name],
                  ["L2 · Product Portfolio", path[2]?.name],
                  ["L3 · Basic Product", path[3]?.name],
                  ["L4 · Varian", e.name],
                  ["Technology Domain", String(e.values.techDomain ?? "-")],
                  ["OpCo", String(e.values.opcoSource ?? e.opco)],
                  ["Lifecycle", e.lifecycle],
                  ["PIC produk", `${pic.name} · ${pic.role}`],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-2">
                  <dt className="text-t500">{k}</dt>
                  <dd className="font-medium text-t800">{v}</dd>
                </div>
              ))}
            </dl>
          </Collapse>
        </Card>
      </div>

      {offered.length > 0 && (
        <section aria-labelledby="with" className="space-y-3">
          <div>
            <h2 id="with" className="text-lg font-bold text-t900">
              Tawarkan Juga Produk Lainnya
            </h2>
            <p className="text-sm text-t500">Lengkapi solusi yang kamu ajukan dengan tambahan produk di bawah ini.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {offered.map((x) => (
              <ProductCard key={x.id} e={x} />
            ))}
          </div>
        </section>
      )}

      <Modal open={sim} onClose={() => setSim(false)} title={`Simulasi harga · ${e.name}`} width="max-w-4xl">
        <div className="-mx-6 -my-5">
          <PdpEstimator e={e} initialTier={tier} onAsk={() => setSim(false)} />
        </div>
      </Modal>
    </div>
  );
}
