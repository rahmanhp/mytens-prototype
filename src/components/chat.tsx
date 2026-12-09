"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Check, CircleAlert, Copy, ExternalLink, Maximize2, Sparkles, X } from "lucide-react";
import { greet, productEstimate, respond, rupiah, suiteEstimate, SUITE, userMsg, type Block, type ChatChip, type ChatMsg, type PageCtx } from "@/lib/agent";
import { LEVEL_SHORT } from "@/lib/fields";
import { completeness, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";
import { Button, cx, IconButton, Progress, StatusTag, TypeTag } from "./ui";

/* ---------------- context ---------------- */

interface ChatCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
  page: PageCtx;
  setPage: (p: PageCtx) => void;
  messages: ChatMsg[];
  typing: boolean;
  send: (label: string, intent?: string, arg?: string) => void;
  clear: () => void;
  play: (steps: { label: string; intent: string; arg?: string; page?: PageCtx }[]) => Promise<void>;
}
const C = createContext<ChatCtx | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { role, user, get, all } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<PageCtx>({ kind: "katalog" });
  const [threads, setThreads] = useState<Record<Role, ChatMsg[]>>({ po: [], am: [] });
  const [typing, setTyping] = useState(false);
  const lastCtx = useRef<Record<Role, string>>({ po: "", am: "" });

  const env = useMemo(
    () => (role && user ? { role, page, get, all, userName: user.name } : null),
    [role, user, page, get, all],
  );

  const push = useCallback((r: Role, m: ChatMsg) => setThreads((t) => ({ ...t, [r]: [...t[r], m] })), []);

  // contextual greeting whenever the assistant is visible on a new page
  useEffect(() => {
    if (!env || !(open || page.kind === "asisten")) return;
    const key = `${page.kind}:${page.id ?? ""}`;
    if (lastCtx.current[env.role] === key) return;
    lastCtx.current[env.role] = key;
    setTyping(true);
    const t = setTimeout(() => {
      push(env.role, greet(env));
      setTyping(false);
    }, 550);
    return () => clearTimeout(t);
  }, [env, open, page, push]);

  const send = useCallback(
    (label: string, intent = "free", arg?: string) => {
      if (!env) return;
      push(env.role, userMsg(label));
      setTyping(true);
      const delay = 650 + Math.min(label.length * 8, 900);
      setTimeout(() => {
        const reply = respond(env, intent, arg, label);
        push(env.role, reply);
        setTyping(false);
        if (intent === "nav.cms" && env.page.id) router.push(`/cms/${env.page.id}`);
      }, delay);
    },
    [env, push, router],
  );

  const clear = useCallback(() => {
    if (!role) return;
    setThreads((t) => ({ ...t, [role]: [] }));
    lastCtx.current[role] = "";
  }, [role]);

  /** Replays a scripted conversation (used by sample threads on the full Agent AI page). */
  const play = useCallback(
    async (steps: { label: string; intent: string; arg?: string; page?: PageCtx }[]) => {
      if (!env) return;
      setThreads((t) => ({ ...t, [env.role]: [] }));
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      setTyping(true);
      await wait(500);
      push(env.role, greet(steps[0]?.page ? { ...env, page: steps[0].page } : env));
      for (const s of steps) {
        setTyping(false);
        await wait(700);
        push(env.role, userMsg(s.label));
        setTyping(true);
        await wait(900);
        push(env.role, respond({ ...env, page: s.page ?? env.page }, s.intent, s.arg, s.label));
      }
      setTyping(false);
    },
    [env, push],
  );

  return (
    <C.Provider value={{ open, setOpen, page, setPage, messages: role ? threads[role] : [], typing, send, clear, play }}>
      {children}
    </C.Provider>
  );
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
      <span className="grid size-9 shrink-0 place-items-center rounded-lg text-[11px] font-bold text-white" style={{ background: e.color }}>
        {e.name.slice(0, 2).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-t900 group-hover:text-p500">{e.name}</span>
        <span className="block truncate text-xs text-t500">{parent?.name}</span>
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
  const [branches, setBranches] = useState(25);
  const [months, setMonths] = useState(36);
  const [ddos, setDdos] = useState(true);
  const p = b.productId ? get(b.productId) : undefined;
  const [tier, setTier] = useState(0);
  const [qty, setQty] = useState(b.productId?.includes("wms") || b.productId?.includes("wifi") ? 30 : 1);

  if (b.preset === "product" && (!p || !p.price)) return null;
  const est = b.preset === "suite" ? suiteEstimate(hq, branches, months, ddos) : productEstimate(p!, tier, qty, months, []);
  const sel = "h-8 rounded-lg border border-t200 bg-white px-2 text-[13px]";
  return (
    <div className="overflow-hidden rounded-xl border border-t100 bg-white">
      <div className="grid grid-cols-2 gap-2 border-b border-t100 bg-t25 p-3 text-[12px] text-t500">
        {b.preset === "suite" ? (
          <>
            <label className="flex flex-col gap-1">
              Kantor pusat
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
            DDoS Protection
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
        <CircleAlert size={13} className="mt-px shrink-0" aria-hidden /> Estimasi dari tarif PRIME, belum termasuk PPN 11%. Bukan penawaran resmi.
      </p>
    </div>
  );
}

function BlockView({ b }: { b: Block }) {
  const { get } = useStore();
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
        </div>
      );
  }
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
          <div key={m.id} className="animate-fade-up flex justify-end">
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

export function Composer({ big }: { big?: boolean }) {
  const { send, typing } = useChat();
  const { role } = useStore();
  const [v, setV] = useState("");
  const submit = () => {
    if (!v.trim() || typing) return;
    send(v.trim());
    setV("");
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={cx("flex items-end gap-2 rounded-2xl border border-t200 bg-white p-2 focus-within:border-s300", big && "shadow-sm")}
    >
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
        placeholder={role === "am" ? "Ceritakan masalah pelanggan kamu…" : "Tanya soal kelengkapan data atau status produk…"}
        className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[13px] outline-none placeholder:text-t300"
      />
      <button
        type="submit"
        aria-label="Kirim"
        disabled={!v.trim() || typing}
        className="grid size-9 shrink-0 place-items-center rounded-xl bg-p500 text-white disabled:bg-t200"
      >
        <ArrowUp size={18} aria-hidden />
      </button>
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
        <div className={cx("fixed right-6 z-40 flex flex-col items-end gap-3", page.kind === "cms-edit" ? "bottom-24" : "bottom-6")}>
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
            className="flex h-12 items-center gap-2 rounded-full bg-t900 pr-5 pl-4 text-sm font-semibold text-white shadow-lg hover:bg-t800"
          >
            <Sparkles size={18} aria-hidden /> Tanya Agent AI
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
            <Composer />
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
