"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, ArrowUp, Check, CircleAlert, Copy, ExternalLink, FileText, Maximize2, Minus, Paperclip, Send, Sparkles, X } from "lucide-react";
import {
  checkFile,
  fileSize,
  greet,
  productEstimate,
  SAMPLE_BILL,
  SAMPLE_RFP,
  respond,
  rupiah,
  suiteEstimate,
  SUITE,
  userMsg,
  type Block,
  type ChatChip,
  type ChatMsg,
  type FileInfo,
  type PageCtx,
} from "@/lib/agent";
import { cardPrice } from "@/lib/catalog";
import { BrandLogo } from "./brand-logo";
import { LEVEL_SHORT } from "@/lib/fields";
import { completeness, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { Button, cx, IconButton, Progress, StatusTag, TypeTag } from "./ui";

/* ---------------- context ---------------- */

export type ScriptStep = { label: string; intent: string; arg?: string; page?: PageCtx; files?: FileInfo[] };

/** Satu percakapan Agent AI. Riwayat contoh (seed) diputar ulang saat pertama dibuka. */
export interface Conv {
  id: string;
  title: string;
  sub: string;
  at: string;
  group: "Hari ini" | "Kemarin" | "7 hari terakhir";
  messages: ChatMsg[];
  seed?: ScriptStep[];
  greet?: PageCtx;
}

interface ChatCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
  page: PageCtx;
  setPage: (p: PageCtx) => void;
  messages: ChatMsg[];
  typing: boolean;
  send: (label: string, intent?: string, arg?: string, files?: FileInfo[]) => void;
  /** Handler untuk chip aksi UI (mis. buka pemilih file), didaftarkan oleh halaman Agent AI. */
  setUiHandler: (fn: ((intent: string) => void) | null) => void;
  /** Mulai percakapan baru (percakapan aktif tetap tersimpan di riwayat). */
  clear: () => void;
  play: (steps: ScriptStep[]) => Promise<void>;
  /** Riwayat percakapan peran aktif, terbaru di atas. Hanya yang sudah berisi pertanyaan pengguna. */
  history: Conv[];
  activeId: string | null;
  openConv: (id: string) => void;
}
const C = createContext<ChatCtx | null>(null);

let seq = 0;
const newId = () => `c${Date.now().toString(36)}${(seq++).toString(36)}`;
const short = (t: string) => (t.length > 46 ? `${t.slice(0, 44).trimEnd()}…` : t);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { role, user, get, all, setCompare } = useStore();
  const uiHandler = useRef<((intent: string) => void) | null>(null);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<PageCtx>({ kind: "katalog" });
  const [convs, setConvs] = useState<Record<Role, Conv[]>>(() => ({ po: seedHistory("po"), am: seedHistory("am") }));
  const [active, setActive] = useState<Record<Role, string | null>>({ po: null, am: null });
  const activeRef = useRef<Record<Role, string | null>>({ po: null, am: null });
  const [typing, setTyping] = useState(false);
  const lastCtx = useRef<Record<Role, string>>({ po: "", am: "" });

  const env = useMemo(
    () => (role && user ? { role, page, get, all, userName: user.name } : null),
    [role, user, page, get, all],
  );

  const setActiveId = useCallback((r: Role, id: string | null) => {
    activeRef.current[r] = id;
    setActive((a) => ({ ...a, [r]: id }));
  }, []);

  const push = useCallback(
    (r: Role, m: ChatMsg) => {
      let id = activeRef.current[r];
      if (!id) {
        id = newId();
        setActiveId(r, id);
      }
      const cid = id;
      setConvs((all) => {
        const list = all[r];
        const cur = list.find((c) => c.id === cid);
        const base: Conv = cur ?? { id: cid, title: "Percakapan baru", sub: "Baru dimulai", at: m.at, group: "Hari ini", messages: [] };
        const next: Conv = {
          ...base,
          messages: [...base.messages, m],
          title: base.title === "Percakapan baru" && m.from === "user" ? short(m.text) : base.title,
          sub: m.ctx?.status ?? (m.from === "user" && m.files?.length ? `${m.files.length} dokumen dilampirkan` : base.sub),
          at: `Hari ini, ${m.at}`,
          group: "Hari ini",
        };
        return { ...all, [r]: [next, ...list.filter((c) => c.id !== cid)] };
      });
    },
    [setActiveId],
  );

  const messages = useMemo(() => (role ? (convs[role].find((c) => c.id === active[role])?.messages ?? []) : []), [convs, active, role]);

  // contextual greeting whenever the assistant is visible on a new page
  useEffect(() => {
    if (!env || !(open || page.kind === "asisten")) return;
    const key = `${page.kind}:${page.id ?? ""}`;
    if (lastCtx.current[env.role] === key) return;
    lastCtx.current[env.role] = key;
    // Halaman Agent AI punya layar sapaan sendiri (AM) atau melanjutkan percakapan yang sedang dibuka.
    if (page.kind === "asisten" && (env.role === "am" || messages.length)) return;
    setTyping(true);
    const t = setTimeout(() => {
      push(env.role, greet(env));
      setTyping(false);
    }, 550);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [env, open, page, push]);

  const send = useCallback(
    (label: string, intent = "free", arg?: string, files?: FileInfo[]) => {
      if (!env) return;
      if (intent.startsWith("ui.")) {
        uiHandler.current?.(intent);
        return;
      }
      push(env.role, userMsg(label, files));
      setTyping(true);
      const delay = (files?.length ? 1400 : 650) + Math.min(label.length * 8, 900);
      setTimeout(() => {
        const reply = respond(env, intent, arg, label, files);
        push(env.role, reply);
        setTyping(false);
        if (reply.compareIds) setCompare(reply.compareIds);
        if (intent === "nav.cms" && env.page.id) router.push(`/cms/${env.page.id}`);
        if (intent === "nav.compare") router.push(arg === "bill" ? "/bandingkan" : "/bandingkan?ctx=bank");
      }, delay);
    },
    [env, push, router, setCompare],
  );

  const clear = useCallback(() => {
    if (!role) return;
    setActiveId(role, null);
    lastCtx.current[role] = "";
  }, [role, setActiveId]);

  const openConv = useCallback(
    (id: string) => {
      if (!env) return;
      const r = env.role;
      const conv = convs[r].find((c) => c.id === id);
      if (!conv) return;
      setActiveId(r, id);
      if (conv.messages.length || !conv.seed) return;
      // riwayat contoh: susun ulang percakapannya dari skrip
      const msgs: ChatMsg[] = [];
      if (conv.greet) msgs.push(greet({ ...env, page: conv.greet }));
      let compareIds: string[] | undefined;
      for (const s of conv.seed) {
        msgs.push(userMsg(s.label, s.files));
        const reply = respond({ ...env, page: s.page ?? env.page }, s.intent, s.arg, s.label, s.files);
        if (reply.compareIds) compareIds = reply.compareIds;
        msgs.push(reply);
      }
      if (compareIds) setCompare(compareIds);
      setConvs((all) => ({ ...all, [r]: all[r].map((c) => (c.id === id ? { ...c, messages: msgs } : c)) }));
    },
    [env, convs, setActiveId, setCompare],
  );

  /** Replays a scripted conversation (used by sample threads on the full Agent AI page). */
  const play = useCallback(
    async (steps: ScriptStep[]) => {
      if (!env) return;
      setActiveId(env.role, null);
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      setTyping(true);
      await wait(500);
      push(env.role, greet(steps[0]?.page ? { ...env, page: steps[0].page } : env));
      for (const s of steps) {
        setTyping(false);
        await wait(700);
        push(env.role, userMsg(s.label, s.files));
        setTyping(true);
        await wait(900);
        push(env.role, respond({ ...env, page: s.page ?? env.page }, s.intent, s.arg, s.label, s.files));
      }
      setTyping(false);
    },
    [env, push, setActiveId],
  );

  const history = useMemo(() => (role ? convs[role].filter((c) => c.seed || c.messages.some((m) => m.from === "user")) : []), [convs, role]);

  return (
    <C.Provider
      value={{
        open,
        setOpen,
        page,
        setPage,
        messages,
        typing,
        send,
        clear,
        play,
        history,
        activeId: role ? active[role] : null,
        openConv,
        setUiHandler: (fn) => {
          uiHandler.current = fn;
        },
      }}
    >
      {children}
    </C.Provider>
  );
}

/** Riwayat contoh untuk riset (percakapan lama). */
function seedHistory(role: Role): Conv[] {
  const c = (id: string, title: string, sub: string, at: string, group: Conv["group"], seed: ScriptStep[], greetPage?: PageCtx): Conv => ({
    id,
    title,
    sub,
    at,
    group,
    messages: [],
    seed,
    greet: greetPage,
  });
  if (role === "am")
    return [
      c("h-bank", "RFP Bank Daerah Nusantara", "3 produk direkomendasikan", "10.24", "Hari ini", [
        { label: "Ini RFP dari Bank Daerah Nusantara. Mereka mau upgrade jaringan kantor pusat dan 25 cabang. Produk apa yang cocok?", intent: "free", files: [SAMPLE_RFP] },
        { label: "Sebagian cabang masih pakai broadband biasa, belum ada backup.", intent: "am.reco" },
      ]),
      c("h-bill", "Tagihan internet PT Sinar Logistik", "Dibandingkan dengan B2B Astinet", "08.51", "Hari ini", [
        { label: "Ini tagihan internet pelanggan dari provider lain. Bisa bantu cari pengganti dari Telkom?", intent: "free", files: [SAMPLE_BILL] },
      ]),
      c("h-rs", "RS swasta: antrean + BPJS", "Diteruskan ke Solution Architect", "Kemarin", "Kemarin", [
        { label: "Pelanggan saya rumah sakit swasta. Mereka mau sistem antrean pasien yang terhubung ke BPJS dan bisa kirim notifikasi lewat WhatsApp. Ada produknya?", intent: "am.nomatch" },
      ]),
      c("h-retail", "Wifi untuk 30 toko retail", "Simulasi harga 30 lokasi", "14 Des", "7 hari terakhir", [
        { label: "Klien retail mau wifi untuk 30 toko, tapi anggarannya terbatas.", intent: "am.case", arg: "retail" },
      ]),
      c("h-pemda", "Pemda pindah server ke cloud", "B2B IaaS dan NeuCentrIX", "13 Des", "7 hari terakhir", [
        { label: "Pemda mau pindahkan server aplikasi layanan publik ke cloud.", intent: "am.case", arg: "pemda" },
      ]),
      c("h-kampus", "Kampus butuh internet & keamanan", "Ringkasan dikirim ke pelanggan", "12 Des", "7 hari terakhir", [
        { label: "Kampus butuh internet yang kencang dan perlindungan dari serangan siber.", intent: "am.case", arg: "kampus" },
      ]),
    ];
  return [
    c("h-astinet", "Kelengkapan B2B Astinet", "Kontak PIC diusulkan ke draft", "09.12", "Hari ini", [
      { label: "Kenapa dikembalikan?", intent: "po.returned", page: { kind: "l4", id: "l4-b2b-astinet" } },
      { label: "Bantu isi Kontak PIC", intent: "po.fill", arg: "pic", page: { kind: "l4", id: "l4-b2b-astinet" } },
    ], { kind: "l4", id: "l4-b2b-astinet" }),
    c("h-status", "Status pengajuan minggu ini", "Ringkasan status persetujuan", "Kemarin", "Kemarin", [
      { label: "Ringkas status persetujuan", intent: "po.status" },
      { label: "Lihat yang dikembalikan", intent: "po.returnedAll" },
    ], { kind: "asisten" }),
    c("h-seo", "Keyword SEO B2B Managed SDWAN", "Usulan keyword diterapkan ke draft", "15 Des", "7 hari terakhir", [
      { label: "Bantu isi Keyword SEO/SEM", intent: "po.fill", arg: "keywords", page: { kind: "l4", id: "l4-b2b-managed-sdwan-service" } },
    ], { kind: "l4", id: "l4-b2b-managed-sdwan-service" }),
  ];
}

export function useChat() {
  const c = useContext(C);
  if (!c) throw new Error("useChat outside provider");
  return c;
}

/** Pages call this to tell the agent where the user is. */
export function usePageContext(kind: PageCtx["kind"], id?: string) {
  const { setPage } = useChat();
  useEffect(() => {
    setPage({ kind, id });
  }, [kind, id, setPage]);
}

/* ---------------- rendering ---------------- */

function Md({ text }: { text: string }) {
  // tiny markdown: **bold**, *italic*, > quote, lists, paragraphs
  const blocks = text.split(/\n\n/);
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, i) =>
      p.startsWith("**") ? (
        <strong key={i} className="font-semibold text-t900">
          {p.slice(2, -2)}
        </strong>
      ) : p.startsWith("*") && p.length > 2 ? (
        <em key={i}>{p.slice(1, -1)}</em>
      ) : (
        <span key={i}>{p}</span>
      ),
    );
  return (
    <div className="space-y-2">
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.every((l) => /^(- |\d+\. )/.test(l)))
          return (
            <ul key={i} className="space-y-1 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2">
                  <span className="text-t400">{/^\d/.test(l) ? l.match(/^\d+/)![0] + "." : "•"}</span>
                  <span>{inline(l.replace(/^(- |\d+\. )/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        if (b.startsWith("> "))
          return (
            <blockquote key={i} className="rounded-lg border-l-2 border-p500 bg-p25 px-3 py-2 text-t700">
              {inline(b.slice(2))}
            </blockquote>
          );
        return <p key={i}>{inline(b)}</p>;
      })}
    </div>
  );
}

function ProductMini({ id }: { id: string }) {
  const { get } = useStore();
  const e = get(id);
  if (!e) return null;
  const parent = get(e.parentIds[0]);
  return (
    <Link href={`/produk/${e.id}`} className="group flex items-center gap-3 rounded-xl border border-t100 bg-white p-3 hover:border-p300">
      <BrandLogo e={e} size="sm" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-t900 group-hover:text-p500">{e.name}</span>
        <span className="block truncate text-xs text-t500">
          {parent?.name}
          {e.card && ` · ${cardPrice(e).value}`}
        </span>
      </span>
      {e.type && <TypeTag type={e.type} className="h-5 text-[10px]" />}
    </Link>
  );
}

function SuggestBlock({ b }: { b: Extract<Block, { kind: "suggest" }> }) {
  const { draftOf, get, saveDraft } = useStore();
  const [done, setDone] = useState(false);
  const e = get(b.entityId);
  const val = b.value;
  return (
    <div className="rounded-xl border border-i50 bg-i25 p-3">
      <p className="mb-2 text-[11px] font-semibold tracking-wide text-i500 uppercase">Usulan · {b.label}</p>
      {Array.isArray(val) ? (
        <ul className="list-disc space-y-1 pl-4 text-[13px] text-t800">
          {val.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-t800">{val}</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={done ? "secondary" : "dark"}
          icon={done ? Check : undefined}
          disabled={done || !e}
          onClick={() => {
            if (!e) return;
            const base = draftOf(e.id) ?? e.values;
            saveDraft(e.id, { ...base, [b.field]: b.field === "pic" ? [{ name: "Dina Kartika", role: "Product Owner", phone: "+62 812-8810-4412", email: "dina.kartika@telkom.co.id" }] : val });
            setDone(true);
          }}
        >
          {done ? "Masuk ke draft" : "Terapkan ke draft"}
        </Button>
        <Button size="sm" variant="ghost" href={`/cms/${b.entityId}`}>
          Tinjau di CMS
        </Button>
      </div>
    </div>
  );
}

function EstimateBlock({ b }: { b: Extract<Block, { kind: "estimate" }> }) {
  const { get } = useStore();
  const [hq, setHq] = useState(1);
  const [branches, setBranches] = useState(b.branches ?? 25);
  const [months, setMonths] = useState(36);
  const [ddos, setDdos] = useState(b.ddos ?? true);
  const p = b.productId ? get(b.productId) : undefined;
  const [tier, setTier] = useState(0);
  const [qty, setQty] = useState(b.productId?.includes("wifi") ? 30 : 1);

  if (b.preset === "product" && (!p || !p.price)) return null;
  const est = b.preset === "suite" ? suiteEstimate(hq, branches, months, ddos) : productEstimate(p!, tier, qty, months, []);
  const sel = "h-8 rounded-lg border border-t200 bg-white px-2 text-[13px]";
  return (
    <div className="overflow-hidden rounded-xl border border-t100 bg-white">
      <div className="grid grid-cols-2 gap-2 border-b border-t100 bg-t25 p-3 text-[12px] text-t500">
        {b.preset === "suite" ? (
          <>
            <label className="flex flex-col gap-1">
              Astinet kantor pusat
              <select className={sel} value={hq} onChange={(e) => setHq(+e.target.value)}>
                {SUITE.hq.map((h, i) => (
                  <option key={h.label} value={i}>
                    {h.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              Jumlah cabang
              <input className={sel} type="number" min={1} max={200} value={branches} onChange={(e) => setBranches(Math.max(1, +e.target.value || 1))} />
            </label>
          </>
        ) : (
          <>
            <label className="flex flex-col gap-1">
              Paket
              <select className={sel} value={tier} onChange={(e) => setTier(+e.target.value)}>
                {p!.price!.tiers.map((t, i) => (
                  <option key={t.label} value={i}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              Jumlah lokasi
              <input className={sel} type="number" min={1} max={500} value={qty} onChange={(e) => setQty(Math.max(1, +e.target.value || 1))} />
            </label>
          </>
        )}
        <label className="flex flex-col gap-1">
          Durasi kontrak
          <select className={sel} value={months} onChange={(e) => setMonths(+e.target.value)}>
            {[12, 24, 36].map((m) => (
              <option key={m} value={m}>
                {m} bulan
              </option>
            ))}
          </select>
        </label>
        {b.preset === "suite" && (
          <label className="flex items-end gap-2 pb-1.5">
            <input type="checkbox" checked={ddos} onChange={(e) => setDdos(e.target.checked)} className="size-4 accent-p500" />
            Proteksi DDoS
          </label>
        )}
      </div>
      <div className="space-y-1.5 p-3 text-[13px]">
        {"rows" in est &&
          est.rows.map((r) => (
            <div key={r.label} className="flex justify-between gap-3">
              <span className="text-t600">{r.label}</span>
              <span className="font-medium whitespace-nowrap tabular-nums">{rupiah(r.monthly)}</span>
            </div>
          ))}
        {"tier" in est && (
          <div className="flex justify-between gap-3">
            <span className="text-t600">
              {p!.name} {est.tier.label} × {qty}
            </span>
            <span className="font-medium whitespace-nowrap tabular-nums">{rupiah(est.monthly)}</span>
          </div>
        )}
        {est.discount > 0 && (
          <div className="flex justify-between text-g600">
            <span>Potongan kontrak {months} bulan ({est.discount * 100}%)</span>
            <span className="tabular-nums">− {rupiah(est.monthly - est.monthlyNet)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-dashed border-t200 pt-1.5">
          <span className="text-t600">Instalasi (sekali bayar)</span>
          <span className="tabular-nums">{rupiah(est.install)}</span>
        </div>
      </div>
      <div className="flex items-end justify-between bg-s500 px-3 py-3 text-white">
        <div>
          <p className="text-[11px] opacity-80">Estimasi per bulan</p>
          <p className="text-lg font-bold tabular-nums">{rupiah(est.monthlyNet)}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] opacity-80">Total {months} bulan</p>
          <p className="text-sm font-semibold tabular-nums">{rupiah(est.total)}</p>
        </div>
      </div>
      <p className="flex gap-1.5 px-3 py-2 text-[11px] text-t500">
        <CircleAlert size={13} className="mt-px shrink-0" aria-hidden /> Estimasi dari harga katalog, belum termasuk PPN 11%. Bukan penawaran resmi.
      </p>
    </div>
  );
}

const TONE: Record<string, string> = {
  green: "bg-g50 text-g600",
  dark: "bg-t100 text-t700",
  blue: "bg-i50 text-i500",
  amber: "bg-w50 text-w500",
};

function Logo2({ id }: { id: string }) {
  const { get } = useStore();
  const e = get(id);
  return e ? <BrandLogo e={e} size="sm" /> : null;
}

function BlockView({ b }: { b: Block }) {
  const { get, showToast } = useStore();
  const { send } = useChat();
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  switch (b.kind) {
    case "checklist":
      return (
        <div className="rounded-xl border border-w50 bg-w25 p-3">
          <ul className="space-y-1.5 text-[13px]">
            {b.items.map((it) => (
              <li key={it.key} className="flex items-center gap-2 text-t800">
                <span className="size-1.5 rounded-full bg-w500" />
                {it.label}
              </li>
            ))}
          </ul>
          <Link href={`/cms/${b.entityId}`} className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-p500 hover:underline">
            Lengkapi di CMS <ExternalLink size={13} aria-hidden />
          </Link>
        </div>
      );
    case "products":
      return (
        <div className="space-y-2">
          {b.title && <p className="text-[11px] font-semibold tracking-wide text-t400 uppercase">{b.title}</p>}
          {b.ids.map((id) => (
            <ProductMini key={id} id={id} />
          ))}
        </div>
      );
    case "incomplete":
      return (
        <div className="divide-y divide-t100 overflow-hidden rounded-xl border border-t100 bg-white">
          {b.ids.map((id) => {
            const e = get(id);
            if (!e) return null;
            const c = completeness(e);
            return (
              <Link key={id} href={`/cms/${id}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-t25">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-t900">{e.name}</span>
                  <span className="text-[11px] text-t500">
                    {LEVEL_SHORT[e.level]} · {c.missing.length} data kosong
                  </span>
                </span>
                <span className="w-16">
                  <span className="mb-1 block text-right text-[11px] font-semibold tabular-nums">{c.pct}%</span>
                  <Progress value={c.pct} />
                </span>
              </Link>
            );
          })}
        </div>
      );
    case "suggest":
      return <SuggestBlock b={b} />;
    case "estimate":
      return <EstimateBlock b={b} />;
    case "rfp":
      return (
        <div className="rounded-xl border border-t100 bg-t25 p-4">
          <p className="mb-2 flex flex-wrap items-center gap-2 text-[13px] font-semibold text-s500">
            {b.title ?? "Ringkasan RFP"} <span className="rounded-full bg-s50 px-2 py-0.5 text-[10px] font-semibold">{b.tag ?? "dari dokumen"}</span>
            {b.switchable && (
              <button onClick={() => send("Ubah jenis dokumen", "am.doctype")} className="ml-auto text-[11px] font-semibold text-p500 hover:underline">
                {b.title === "Isi tagihan" ? "Bukan tagihan?" : "Bukan RFP?"} Ubah jenis
              </button>
            )}
          </p>
          <dl className="space-y-1.5 text-[13px]">
            {b.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[90px_1fr] gap-3">
                <dt className="text-t500">{k}</dt>
                <dd className="text-t800">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] text-t400">{b.source}</p>
        </div>
      );
    case "reco":
      return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {b.items.map((it, i) => {
            const e = get(it.id);
            if (!e) return null;
            return (
              <div key={it.id} className={cx("flex flex-col rounded-xl border bg-white p-3.5", i === 0 && it.tone === "green" ? "border-g500 ring-1 ring-g500" : "border-t100")}>
                <div className="flex items-start justify-between gap-2">
                  <Logo2 id={it.id} />
                  <span className={cx("rounded-full px-2 py-0.5 text-[10px] font-semibold", TONE[it.tone])}>{it.badge}</span>
                </div>
                <p className="mt-2 text-[13px] font-semibold text-t900">{e.name}</p>
                <p className="text-[11px] text-t500">{get(e.parentIds[0])?.name}</p>
                <ul className="mt-2 flex-1 space-y-1 text-[12px] text-t700">
                  {it.pros.map((x) => (
                    <li key={x} className="flex gap-1.5">
                      <Check size={13} className="mt-0.5 shrink-0 text-g500" aria-hidden /> {x}
                    </li>
                  ))}
                  {it.cons.map((x) => (
                    <li key={x} className="flex gap-1.5 text-t500">
                      <Minus size={13} className="mt-0.5 shrink-0 text-w500" aria-hidden /> {x}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-t100 pt-2">
                  {it.est ? (
                    <>
                      <p className="text-[10px] text-t400">Estimasi</p>
                      <p className="text-sm font-bold text-t900 tabular-nums">{it.est}</p>
                      <p className="text-[10px] text-t500">{it.estNote}</p>
                    </>
                  ) : (
                    <p className="text-[12px] font-semibold text-t800">{it.priceText}</p>
                  )}
                  <Link href={`/produk/${e.id}`} className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-p500 hover:underline">
                    Lihat detail produk <ArrowRight size={12} aria-hidden />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      );
    case "compareTable": {
      const items = b.ids.map(get);
      return (
        <div>
          <p className="mb-2 text-[12px] font-semibold text-t900">Perbandingan untuk kebutuhan pelanggan:</p>
          <div className="scrollbar-thin overflow-x-auto rounded-xl border border-t100 bg-white">
            <table className="w-full min-w-[520px] text-left text-[12px]">
              <thead>
                <tr className="border-b border-t100 text-t500">
                  <th className="px-3 py-2 font-semibold" />
                  {items.map((e, i) => (
                    <th key={i} className={cx("px-3 py-2 font-semibold", i === b.best && "bg-g50/60 text-t900")}>
                      {e?.name.replace(/^B2B /, "")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r) => (
                  <tr key={r.label} className="border-b border-t50 last:border-0">
                    <th scope="row" className="px-3 py-2 font-semibold text-t800">
                      {r.label}
                    </th>
                    {r.values.map((v, i) => (
                      <td key={i} className={cx("px-3 py-2", i === b.best && "bg-g50/60", r.weak[i] ? "text-w500" : r.label.startsWith("Sesuai") ? "text-g600" : "text-t700", r.label.startsWith("Estimasi") && "font-semibold text-t900")}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
    case "billCompare":
      return (
        <div>
          <p className="mb-2 text-[12px] font-semibold text-t900">Perbandingan layanan saat ini dengan usulan Telkom:</p>
          <div className="scrollbar-thin overflow-x-auto rounded-xl border border-t100 bg-white">
            <table className="w-full min-w-[520px] text-left text-[12px]">
              <thead>
                <tr className="border-b border-t100 bg-t25 text-t500">
                  <th className="px-3 py-2 font-semibold" />
                  <th className="px-3 py-2 font-semibold">Saat ini (provider lain)</th>
                  <th className="px-3 py-2 font-semibold">Usulan Telkom</th>
                </tr>
              </thead>
              <tbody>
                {b.rows.map(([k, now, next], i) => (
                  <tr key={k} className="border-b border-t50 last:border-0">
                    <th scope="row" className="px-3 py-2 font-semibold text-t800">
                      {k}
                    </th>
                    <td className="px-3 py-2 text-w500">{now}</td>
                    <td className={cx("px-3 py-2", i === b.rows.length - 1 ? "font-bold text-g600" : "text-t800")}>{next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case "uploadError":
      return (
        <div className="space-y-2.5 rounded-xl border border-p100 bg-p25 p-3.5">
          {b.items.map((it) => (
            <div key={it.name}>
              <p className="text-[13px] font-semibold text-p600">{it.name}</p>
              <p className="text-[12px] text-t700">{it.reason}</p>
            </div>
          ))}
        </div>
      );
    case "escalate":
      return (
        <div className="rounded-xl border border-s50 bg-s25 p-4">
          <p className="text-[13px] font-semibold text-s500">{b.title}</p>
          <p className="mt-1 text-[12px] text-t700">{b.desc}</p>
          <ul className="mt-3 space-y-1 rounded-lg border border-t100 bg-white p-3 text-[12px] text-t700">
            {b.lines.map((l) => (
              <li key={l}>• {l}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={sent ? "secondary" : "primary"}
              icon={sent ? Check : Send}
              disabled={sent}
              onClick={() => {
                setSent(true);
                showToast("Ringkasan terkirim ke Solution Architect");
                send("Kirim ke Solution Architect", "am.escalated");
              }}
            >
              {sent ? "Terkirim" : "Kirim ke Solution Architect"}
            </Button>
            <Button size="sm" onClick={() => send("Ubah ringkasannya, tambahkan jumlah poli 12.", "am.nodoc")}>
              Ubah ringkasan
            </Button>
          </div>
        </div>
      );
    case "summary":
      return (
        <div className="rounded-xl border border-t100 bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-t900">{b.title}</p>
            <button
              className="inline-flex items-center gap-1 text-xs font-medium text-t500 hover:text-p500"
              onClick={() => {
                navigator.clipboard?.writeText(b.lines.join("\n")).catch(() => {});
                setCopied(true);
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
          <ul className="space-y-1.5 text-[13px] text-t700">
            {b.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          {b.share && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-t100 pt-3">
              <Button
                size="sm"
                variant={sent ? "secondary" : "primary"}
                icon={sent ? Check : Send}
                disabled={sent}
                onClick={() => {
                  setSent(true);
                  showToast("Ringkasan dikirim ke email pelanggan (simulasi)");
                }}
              >
                {sent ? "Terkirim ke pelanggan" : "Kirim ke pelanggan"}
              </Button>
            </div>
          )}
        </div>
      );
  }
}

/** Daftar riwayat percakapan, dikelompokkan per waktu. */
export function HistoryList({ onPick, filter = "" }: { onPick?: () => void; filter?: string }) {
  const { history, activeId, openConv, typing } = useChat();
  const q = filter.trim().toLowerCase();
  const rows = history.filter((c) => !q || `${c.title} ${c.sub}`.toLowerCase().includes(q));
  const groups = (["Hari ini", "Kemarin", "7 hari terakhir"] as const).map((g) => [g, rows.filter((c) => c.group === g)] as const).filter(([, l]) => l.length);
  if (!rows.length) return <p className="px-3 py-6 text-center text-xs text-t500">{q ? "Tidak ada percakapan yang cocok." : "Belum ada riwayat percakapan."}</p>;
  return (
    <nav aria-label="Riwayat percakapan" className="space-y-3">
      {groups.map(([g, list]) => (
        <div key={g}>
          <p className="px-3 pb-1 text-[11px] font-semibold tracking-wide text-t400 uppercase">{g}</p>
          <ul className="space-y-0.5">
            {list.map((c) => {
              const on = c.id === activeId;
              const doc = c.seed?.some((s) => s.files?.length) || c.messages.some((m) => m.files?.length);
              return (
                <li key={c.id}>
                  <button
                    disabled={typing}
                    aria-current={on ? "true" : undefined}
                    onClick={() => {
                      openConv(c.id);
                      onPick?.();
                    }}
                    className={cx("w-full rounded-xl px-3 py-2.5 text-left disabled:opacity-60", on ? "bg-p25" : "hover:bg-t50")}
                  >
                    <span className="flex items-start gap-2">
                      <span className={cx("flex-1 text-[13px] font-semibold", on ? "text-p600" : "text-t900")}>{c.title}</span>
                      {doc && <FileText size={13} className={cx("mt-0.5 shrink-0", on ? "text-p500" : "text-t400")} aria-label="Dengan dokumen" />}
                    </span>
                    <span className="mt-0.5 block text-xs text-t500">
                      {c.sub} · {c.at}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function FileChip({ f, onRemove }: { f: FileInfo; onRemove?: () => void }) {
  return (
    <div className={cx("flex max-w-[320px] items-center gap-3 rounded-xl border px-3 py-2.5", f.ok ? "border-t100 bg-white" : "border-p100 bg-p25")}>
      <span className={cx("grid size-9 shrink-0 place-items-center rounded-lg text-[10px] font-bold uppercase", f.ok ? "bg-p25 text-p500" : "bg-p50 text-p600")}>{f.ext || "?"}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-t900">{f.name}</span>
        <span className="block text-[11px] text-t500">{fileSize(f.size)}</span>
        {!f.ok && f.reason && (
          <span className="flex items-center gap-1 text-[11px] text-p600">
            <AlertTriangle size={11} aria-hidden /> {f.reason}
          </span>
        )}
      </span>
      {onRemove && (
        <button aria-label={`Hapus ${f.name}`} onClick={onRemove} className="rounded-full p-1 text-t400 hover:bg-t50">
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export function MessageList({ wide }: { wide?: boolean }) {
  const { messages, typing, send } = useChat();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, typing]);
  const lastAi = [...messages].reverse().find((m) => m.from === "ai");
  return (
    <div className={cx("space-y-4", wide ? "mx-auto max-w-3xl" : "")} aria-live="polite">
      {messages.map((m) =>
        m.from === "user" ? (
          <div key={m.id} className="animate-fade-up flex flex-col items-end gap-2">
            {m.files?.map((f) => (
              <FileChip key={f.name} f={f} />
            ))}
            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-s500 px-3.5 py-2.5 text-[13px] text-white">{m.text}</div>
          </div>
        ) : (
          <div key={m.id} className="animate-fade-up flex gap-2.5">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
              <Sparkles size={14} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-3">
              <div className="text-[13px] leading-relaxed text-t700">
                <Md text={m.text} />
              </div>
              {m.blocks?.map((b, i) => (
                <BlockView key={i} b={b} />
              ))}
              {m.after && (
                <div className="text-[13px] leading-relaxed text-t700">
                  <Md text={m.after} />
                </div>
              )}
              {m.chips && m === lastAi && !typing && (
                <div className="flex flex-wrap gap-2">
                  {m.chips.map((c: ChatChip) => (
                    <button
                      key={c.label}
                      onClick={() => send(c.label, c.intent, c.arg)}
                      className="rounded-full border border-t200 bg-white px-3 py-1.5 text-left text-[12px] font-medium text-t700 hover:border-p300 hover:text-p500"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
              <p className="text-[10px] text-t300">{m.at}</p>
            </div>
          </div>
        ),
      )}
      {typing && (
        <div className="flex items-center gap-2.5">
          <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
            <Sparkles size={14} aria-hidden />
          </span>
          <span className="flex gap-1 rounded-full bg-t50 px-3 py-2" aria-label="Agent AI sedang mengetik">
            {[0, 1, 2].map((i) => (
              <span key={i} className="typing-dot size-1.5 rounded-full bg-t400" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </span>
        </div>
      )}
      <div ref={end} />
    </div>
  );
}

export function Composer({
  big,
  attach,
  fileInput,
  placeholder,
  addFiles,
}: {
  big?: boolean;
  attach?: boolean;
  fileInput?: React.RefObject<HTMLInputElement | null>;
  placeholder?: string;
  /** Halaman bisa menambahkan lampiran dari luar composer (mis. area tarik-lepas). */
  addFiles?: React.RefObject<((f: FileInfo[]) => void) | null>;
}) {
  const { send, typing } = useChat();
  const { role } = useStore();
  const [v, setV] = useState("");
  const [files, setFiles] = useState<FileInfo[]>([]);
  const ownInput = useRef<HTMLInputElement>(null);
  const input = fileInput ?? ownInput;
  useEffect(() => {
    if (!addFiles) return;
    addFiles.current = (f) => setFiles((x) => [...x, ...f].slice(0, 5));
    return () => {
      addFiles.current = null;
    };
  }, [addFiles]);
  const submit = () => {
    if ((!v.trim() && !files.length) || typing) return;
    send(v.trim() || "Tolong cek dokumen ini, produk apa yang cocok?", "free", undefined, files.length ? files : undefined);
    setV("");
    setFiles([]);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={cx("rounded-2xl border border-t200 bg-white p-2 focus-within:border-s300", big && "shadow-sm")}
    >
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 px-1 pb-2">
          {files.map((f) => (
            <FileChip key={f.name} f={f} onRemove={() => setFiles((x) => x.filter((y) => y.name !== f.name))} />
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        {attach && (
          <>
            <input
              ref={input}
              type="file"
              multiple
              className="sr-only"
              aria-label="Lampirkan dokumen"
              data-testid="chat-file"
              onChange={(e) => {
                const list = Array.from(e.target.files ?? []).slice(0, 5).map((f) => checkFile(f.name, f.size));
                setFiles((x) => [...x, ...list].slice(0, 5));
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex h-9 shrink-0 items-center gap-1 rounded-full border border-t200 px-3 text-[12px] font-semibold text-t700 hover:border-t300"
            >
              <Paperclip size={14} aria-hidden /> Lampirkan
            </button>
          </>
        )}
        <label htmlFor={big ? "composer-big" : "composer"} className="sr-only">
          Pesan untuk Agent AI
        </label>
        <textarea
          id={big ? "composer-big" : "composer"}
          rows={big ? 2 : 1}
          value={v}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={placeholder ?? (role === "am" ? (attach ? 'Tanya lanjutan, mis. "simulasikan harga SD-WAN"…' : "Ceritakan kebutuhan pelanggan kamu…") : "Tanya soal kelengkapan data atau status produk…")}
          className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[13px] outline-none placeholder:text-t300"
        />
        <button
          type="submit"
          aria-label="Kirim"
          disabled={(!v.trim() && !files.length) || typing}
          className="grid size-9 shrink-0 place-items-center rounded-xl bg-p500 text-white disabled:bg-t200"
        >
          <ArrowUp size={18} aria-hidden />
        </button>
      </div>
    </form>
  );
}

/** Right-side drawer + floating launcher with situational nudge for PO. */
export function ChatDrawer() {
  const { open, setOpen, page, clear } = useChat();
  const { role, get } = useStore();
  const [dismissed, setDismissed] = useState<string>("");
  if (!role || page.kind === "asisten") return null;

  const e = page.id ? get(page.id) : undefined;
  const c = e ? completeness(e) : null;
  const nudgeKey = `${page.kind}:${page.id}`;
  const showNudge = role === "po" && !open && c && c.missing.length > 0 && dismissed !== nudgeKey;

  return (
    <>
      {!open && (
        <div className={cx("fixed right-6 z-40 flex flex-col items-end gap-3", page.kind === "cms-edit" ? "bottom-36 md:bottom-24" : "bottom-24 md:bottom-6")}>
          {showNudge && (
            <div className="animate-fade-up relative w-72 rounded-2xl border border-t100 bg-white p-4 shadow-xl">
              <button aria-label="Tutup pengingat" className="absolute top-2 right-2 rounded-full p-1 text-t400 hover:bg-t50" onClick={() => setDismissed(nudgeKey)}>
                <X size={14} />
              </button>
              <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-p500 uppercase">
                <Sparkles size={12} aria-hidden /> Agent AI
              </p>
              <p className="mt-1 pr-4 text-[13px] text-t700">
                <strong className="text-t900">{e!.name}</strong> masih kurang {c!.missing.length} data ({c!.pct}%). Mau aku bantu lengkapi?
              </p>
              <button onClick={() => setOpen(true)} className="mt-2 text-[13px] font-semibold text-p500 hover:underline">
                Bantu lengkapi
              </button>
            </div>
          )}
          <button
            onClick={() => setOpen(true)}
            className="flex h-12 items-center gap-2 rounded-full bg-t900 text-sm font-semibold text-white shadow-lg hover:bg-t800 max-sm:w-12 max-sm:justify-center sm:pr-5 sm:pl-4"
          >
            <Sparkles size={18} aria-hidden /> <span className="max-sm:sr-only">Tanya Agent AI</span>
          </button>
        </div>
      )}
      {open && (
        <aside className="animate-fade-up fixed top-0 right-0 z-40 flex h-dvh w-full max-w-[420px] flex-col border-l border-t100 bg-t25 shadow-2xl" aria-label="Agent AI">
          <header className="flex items-center gap-3 border-b border-t100 bg-white px-4 py-3">
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
              <Sparkles size={18} aria-hidden />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-t900">Agent AI MyTEnS</p>
              <p className="text-[11px] text-t500">{e ? `Konteks: ${e.name}` : "Konteks: Katalog Produk"}</p>
            </div>
            <Link href="/asisten" aria-label="Buka tampilan penuh" title="Buka tampilan penuh" className="grid size-9 place-items-center rounded-full text-t600 hover:bg-t50">
              <Maximize2 size={16} />
            </Link>
            <IconButton icon={X} label="Tutup Agent AI" onClick={() => setOpen(false)} />
          </header>
          {e && role === "po" && c && (
            <div className="flex items-center gap-3 border-b border-t100 bg-white px-4 py-2.5">
              <span className="text-[11px] text-t500">Kelengkapan</span>
              <div className="flex-1">
                <Progress value={c.pct} />
              </div>
              <span className="text-xs font-semibold tabular-nums">{c.pct}%</span>
              <StatusTag status={e.status} />
            </div>
          )}
          <div className="scrollbar-thin flex-1 overflow-y-auto px-4 py-4">
            <MessageList />
          </div>
          <div className="border-t border-t100 bg-white p-3">
            <Composer attach={role === "am"} />
            <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-t400">
              <span>Simulasi prototipe · jawaban disusun dari data katalog</span>
              <button className="hover:text-p500" onClick={clear}>
                Mulai ulang
              </button>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
