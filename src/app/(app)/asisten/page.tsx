"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Calculator, ChevronLeft, FileSearch, MessageSquarePlus, PencilLine, Play, Search, ShieldCheck, Sparkles, Target } from "lucide-react";
import { AmAgentPage } from "@/components/am-agent";
import { Composer, HistoryList, MessageList, useChat, usePageContext } from "@/components/chat";
import { hrefOf } from "@/components/catalog-bits";
import { Card, cx, TypeTag } from "@/components/ui";
import type { PageCtx } from "@/lib/agent";
import { useStore } from "@/lib/store";

type Step = { label: string; intent: string; arg?: string; page?: PageCtx };
const SCRIPTS: Record<"am" | "po", { title: string; desc: string; steps: Step[] }[]> = {
  am: [
    {
      title: "Bank daerah · 25 cabang sering putus",
      desc: "Rekomendasi solusi + simulasi harga",
      steps: [
        { label: "Pelanggan saya bank daerah dengan 25 cabang. Internet cabang sering putus dan belum ada backup.", intent: "am.case", arg: "bank" },
        { label: "Kenapa bukan Metro-E?", intent: "am.whynot" },
        { label: "Simulasikan harga SD-WAN untuk 26 lokasi", intent: "am.price", arg: "suite" },
        { label: "Buat ringkasan untuk pelanggan", intent: "am.brief" },
      ],
    },
    {
      title: "Retail · wifi untuk 30 toko",
      desc: "Anggaran terbatas, butuh paket hemat",
      steps: [
        { label: "Klien retail mau wifi untuk 30 toko, tapi anggarannya terbatas.", intent: "am.case", arg: "retail" },
        { label: "Simulasikan harga untuk 30 toko", intent: "am.price", arg: "l4-wifi-managed-services" },
      ],
    },
    {
      title: "Memahami B2B Astinet untuk pelanggan awam",
      desc: "Penjelasan sederhana + bandingkan varian",
      steps: [
        { label: "Jelaskan B2B Astinet dengan bahasa sederhana", intent: "am.explain", page: { kind: "l4", id: "l4-b2b-astinet" } },
        { label: "Bandingkan dengan varian lain", intent: "am.compare", page: { kind: "l4", id: "l4-b2b-astinet" } },
        { label: "Lihat panduan memilih Fixed Dedicated Internet", intent: "am.guide", page: { kind: "l4", id: "l4-b2b-astinet" } },
      ],
    },
  ],
  po: [
    {
      title: "B2B Astinet dikembalikan Approver",
      desc: "Cari tahu alasan dan lengkapi data",
      steps: [
        { label: "Kenapa dikembalikan?", intent: "po.returned", page: { kind: "l4", id: "l4-b2b-astinet" } },
        { label: "Bantu isi Kontak PIC", intent: "po.fill", arg: "pic", page: { kind: "l4", id: "l4-b2b-astinet" } },
      ],
    },
    {
      title: "Lengkapi konten produk",
      desc: "B2B Managed SDWAN Service",
      steps: [
        { label: "Bantu isi Keyword SEO/SEM", intent: "po.fill", arg: "keywords", page: { kind: "l4", id: "l4-b2b-managed-sdwan-service" } },
        { label: "Kenapa ini penting?", intent: "po.why", page: { kind: "l4", id: "l4-b2b-managed-sdwan-service" } },
      ],
    },
    {
      title: "Ringkasan kesehatan katalog",
      desc: "Status persetujuan dan item belum lengkap",
      steps: [
        { label: "Ringkas status persetujuan", intent: "po.status" },
        { label: "Lihat yang dikembalikan", intent: "po.returnedAll" },
      ],
    },
  ],
};

const CAPS = {
  am: [
    { icon: Target, t: "Cocokkan masalah pelanggan ke produk" },
    { icon: Calculator, t: "Simulasi harga & tarif dari PRIME" },
    { icon: FileSearch, t: "Jelaskan produk dengan bahasa sederhana" },
    { icon: PencilLine, t: "Susun ringkasan untuk pelanggan" },
  ],
  po: [
    { icon: ShieldCheck, t: "Ingatkan data yang belum lengkap" },
    { icon: PencilLine, t: "Usulkan isi konten ke draft CMS" },
    { icon: Search, t: "Jelaskan alasan pengajuan dikembalikan" },
    { icon: FileSearch, t: "Rangkum status persetujuan" },
  ],
};

export default function AsistenPage() {
  const { role } = useStore();
  if (role === "am") return <AmAgentPage />;
  return <PoAgentPage />;
}

function PoAgentPage() {
  usePageContext("asisten");
  const { role, get } = useStore();
  const { messages, play, clear, typing } = useChat();
  const router = useRouter();
  const [active, setActive] = useState<number | null>(null);
  if (!role) return null;
  const scripts = SCRIPTS[role];
  const mentioned = [
    ...new Set(
      messages.flatMap((m) => (m.blocks ?? []).flatMap((b) => (b.kind === "products" ? b.ids : b.kind === "estimate" && b.productId ? [b.productId] : b.kind === "suggest" || b.kind === "checklist" ? [b.entityId] : []))),
    ),
  ]
    .map(get)
    .filter(Boolean)
    .slice(0, 6);

  return (
    <div className="-mt-2 grid h-[calc(100dvh-7.5rem)] gap-4 lg:grid-cols-[260px_1fr_280px]">
      {/* Threads */}
      <Card className="hidden flex-col overflow-hidden lg:flex">
        <div className="border-b border-t100 p-4">
          <button
            onClick={() => {
              setActive(null);
              clear();
            }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-t900 text-sm font-semibold text-white hover:bg-t800"
          >
            <MessageSquarePlus size={16} aria-hidden /> Percakapan baru
          </button>
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto p-3">
          <p className="px-2 pb-2 text-[11px] font-semibold tracking-wide text-t400 uppercase">Contoh simulasi</p>
          <ul className="space-y-1">
            {scripts.map((s, i) => (
              <li key={s.title}>
                <button
                  disabled={typing}
                  onClick={() => {
                    setActive(i);
                    play(s.steps);
                  }}
                  className={cx("group w-full rounded-xl px-3 py-2.5 text-left disabled:opacity-60", active === i ? "bg-p25" : "hover:bg-t50")}
                >
                  <span className={cx("flex items-center gap-2 text-[13px] font-semibold", active === i ? "text-p600" : "text-t900")}>
                    <Play size={12} className="shrink-0" aria-hidden /> {s.title}
                  </span>
                  <span className="mt-0.5 block pl-5 text-xs text-t500">{s.desc}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="px-2 pt-5 pb-2 text-[11px] font-semibold tracking-wide text-t400 uppercase">Riwayat percakapan</p>
          <HistoryList onPick={() => setActive(null)} />
        </div>
        <p className="border-t border-t100 p-4 text-[11px] text-t400">Klik contoh untuk memutar ulang percakapan simulasi dari awal.</p>
      </Card>

      {/* Conversation */}
      <Card className="flex min-w-0 flex-col overflow-hidden">
        <header className="flex items-center gap-3 border-b border-t100 px-6 py-4">
          <button
            onClick={() => (window.history.length > 1 ? router.back() : router.push("/katalog"))}
            className="flex h-9 shrink-0 items-center gap-1 rounded-full border border-t200 pr-3.5 pl-2.5 text-[13px] font-semibold text-t700 hover:border-t300"
          >
            <ChevronLeft size={16} aria-hidden /> Kembali
          </button>
          <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
            <Sparkles size={18} aria-hidden />
          </span>
          <div>
            <h1 className="text-base font-bold text-t900">Agent AI MyTEnS</h1>
            <p className="text-xs text-t500">{role === "am" ? "Asisten penjualan untuk Account Manager" : "Asisten kurasi katalog untuk Product Owner"}</p>
          </div>
        </header>
        <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-6">
          <MessageList wide />
        </div>
        <div className="border-t border-t100 p-4">
          <div className="mx-auto max-w-3xl">
            <Composer big />
            <p className="mt-2 text-center text-[11px] text-t400">Simulasi prototipe. Jawaban disusun dari data katalog; harga adalah ilustrasi, bukan penawaran resmi.</p>
          </div>
        </div>
      </Card>

      {/* Context */}
      <div className="hidden space-y-4 overflow-y-auto lg:block">
        <Card className="p-5">
          <p className="text-sm font-semibold text-t900">Yang bisa aku bantu</p>
          <ul className="mt-3 space-y-2.5">
            {CAPS[role].map((c) => (
              <li key={c.t} className="flex items-start gap-2.5 text-[13px] text-t700">
                <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-t50 text-t600">
                  <c.icon size={14} aria-hidden />
                </span>
                {c.t}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-t900">Disebut di percakapan</p>
          {mentioned.length ? (
            <ul className="mt-3 space-y-2">
              {mentioned.map((e) => (
                <li key={e!.id}>
                  <Link href={hrefOf(e!)} className="block rounded-xl border border-t100 p-3 hover:border-p300">
                    <span className="block text-[13px] font-semibold text-t900">{e!.name}</span>
                    <span className="mt-1 flex items-center gap-2">{e!.type && <TypeTag type={e!.type} className="h-5 text-[10px]" />}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-t500">Produk yang direkomendasikan akan muncul di sini.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
