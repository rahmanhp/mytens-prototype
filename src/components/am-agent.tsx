"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, History, Plus, Search, Sparkles, Upload, X } from "lucide-react";
import { checkFile, SAMPLE_RFP, UPLOAD_RULES, type AmCtx, type FileInfo } from "@/lib/agent";
import { useStore } from "@/lib/store";
import { Composer, HistoryList, MessageList, useChat, usePageContext } from "./chat";
import { Button, Card, cx } from "./ui";

const RFP_PROMPT = "Ini RFP dari Bank Daerah Nusantara. Mereka mau upgrade jaringan kantor pusat dan 25 cabang. Produk apa yang cocok?";

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex h-9 shrink-0 items-center gap-1 rounded-full border border-t200 pr-3.5 pl-2.5 text-[13px] font-semibold text-t700 hover:border-t300">
      <ChevronLeft size={16} aria-hidden /> Kembali
    </button>
  );
}

function AgentTitle() {
  return (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
        <Sparkles size={18} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="text-base font-bold text-t900">Agent AI MyTEnS</h1>
        <p className="text-xs text-t500">Tanya soal produk atau pelanggan, bisa sambil lampirkan dokumen</p>
      </div>
    </>
  );
}

function HistoryPanel({ onPick, className }: { onPick?: () => void; className?: string }) {
  const { clear } = useChat();
  const [q, setQ] = useState("");
  return (
    <Card className={cx("flex flex-col overflow-hidden", className)}>
      <div className="space-y-2.5 p-4">
        <button
          onClick={() => {
            clear();
            onPick?.();
          }}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-t900 text-[15px] font-semibold text-white hover:bg-t800"
        >
          <Plus size={16} aria-hidden /> Percakapan baru
        </button>
        <label className="flex h-10 items-center gap-2 rounded-xl border border-t100 px-3">
          <Search size={14} className="text-t400" aria-hidden />
          <span className="sr-only">Cari riwayat percakapan</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari riwayat percakapan" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-t400" />
        </label>
      </div>
      <div className="scrollbar-thin flex-1 overflow-y-auto px-1 pb-2">
        <HistoryList onPick={onPick} filter={q} />
      </div>
      <p className="border-t border-t100 px-4 py-3 text-[11px] text-t400">Riwayat tersimpan 90 hari dan hanya terlihat olehmu.</p>
    </Card>
  );
}

/** Halaman Agent AI untuk Account Manager: beranda + riwayat, lalu percakapan dengan konteks pelanggan. */
export function AmAgentPage() {
  usePageContext("asisten");
  const { messages, send, clear, setUiHandler, activeId, typing } = useChat();
  const { compare, get, user } = useStore();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const addFiles = useRef<((f: FileInfo[]) => void) | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    setUiHandler((intent) => {
      if (intent === "ui.upload") fileRef.current?.click();
      if (intent === "ui.sample") send(RFP_PROMPT, "free", undefined, [SAMPLE_RFP]);
    });
    return () => setUiHandler(null);
  }, [setUiHandler, send]);

  const ctx = useMemo(() => messages.reduce<AmCtx>((a, m) => (m.ctx ? { ...a, ...m.ctx } : a), {}), [messages]);
  const docs = useMemo(() => {
    const map = new Map<string, FileInfo>();
    messages.forEach((m) => m.files?.forEach((f) => map.set(f.name, f)));
    return [...map.values()];
  }, [messages]);
  const hasFailed = docs.some((d) => !d.ok);
  const compared = compare.map(get).filter(Boolean);
  const inConversation = !!activeId || typing;
  const leave = () => (window.history.length > 1 ? router.back() : router.push("/katalog"));

  /* ---------------- beranda Agent AI + riwayat ---------------- */
  if (!inConversation)
    return (
      <div className="-mt-2 grid h-[calc(100dvh-7.5rem)] gap-4 lg:grid-cols-[280px_1fr]">
        <HistoryPanel className="hidden lg:flex" />
        <Card className="flex min-w-0 flex-col overflow-hidden">
          <header className="flex items-center gap-3 border-b border-t100 px-6 py-4">
            <BackButton onClick={leave} />
            <AgentTitle />
          </header>
          <div className="scrollbar-thin flex flex-1 flex-col items-center overflow-y-auto px-6 py-10 text-center">
            <span className="grid size-14 place-items-center rounded-full bg-s500 text-2xl text-[#ffc94d]" aria-hidden>
              ✦
            </span>
            <h2 className="mt-5 text-2xl font-bold text-t900">Hai {user?.name.split(" ")[0]}, pelanggan mana yang mau dibantu hari ini?</h2>
            <p className="mt-2 text-sm text-t500">Ceritakan kebutuhannya atau lampirkan dokumen. Jenis dokumen menentukan cara Agent AI merespon.</p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                addFiles.current?.(Array.from(e.dataTransfer.files).map((f) => checkFile(f.name, f.size)));
              }}
              className={cx(
                "mt-6 flex w-full max-w-[720px] flex-col items-center gap-2.5 rounded-2xl border border-dashed px-6 py-6 transition-colors",
                drag ? "border-s500 bg-s25" : "border-t300 bg-t25 hover:border-s300",
              )}
            >
              <Upload size={24} className="text-s500" aria-hidden />
              <span className="text-sm font-semibold text-t900">
                Tarik dokumen ke sini atau <span className="text-p500">Lampirkan dokumen</span>
              </span>
              <span className="text-xs text-t500">
                PDF, DOCX, XLSX, PNG/JPG · maks. {UPLOAD_RULES.maxMb} MB per file · maks. {UPLOAD_RULES.maxFiles} file
              </span>
              <span className="mt-1 flex flex-wrap justify-center gap-2">
                {["RFP / TOR", "Profil perusahaan", "Tagihan provider lain", "Daftar lokasi (XLSX)"].map((k) => (
                  <span key={k} className="rounded-full border border-t100 bg-white px-2.5 py-1 text-[12px] font-medium text-t700">
                    {k}
                  </span>
                ))}
              </span>
            </button>
            <p className="mt-6 text-xs font-medium text-t500">Atau coba contoh:</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <ExampleChip onClick={() => send("Pelanggan saya bank daerah dengan 25 cabang. Internet cabang sering putus dan belum ada backup.", "am.case", "bank")}>
                Bank 25 cabang, internet sering putus
              </ExampleChip>
              <ExampleChip onClick={() => send("Klien retail mau wifi untuk 30 toko, tapi anggarannya terbatas.", "am.case", "retail")}>Retail butuh wifi di 30 toko</ExampleChip>
              <ExampleChip onClick={() => send(RFP_PROMPT, "free", undefined, [SAMPLE_RFP])}>Pakai contoh RFP</ExampleChip>
            </div>
          </div>
          <div className="border-t border-t100 p-4">
            <div className="mx-auto max-w-3xl">
              <Composer big attach fileInput={fileRef} addFiles={addFiles} placeholder="Ceritakan kebutuhan pelanggan…" />
              <p className="mt-2 text-[11px] text-t400">Simulasi prototipe. Jawaban disusun dari data katalog; harga adalah ilustrasi, bukan penawaran resmi.</p>
            </div>
          </div>
        </Card>
      </div>
    );

  /* ---------------- percakapan ---------------- */
  return (
    <div className="relative -mt-2 grid gap-4 lg:grid-cols-[1fr_300px]">
      {drawer && (
        <div className="fixed inset-0 z-40 flex bg-t900/30" onClick={() => setDrawer(false)}>
          <div className="animate-fade-up flex h-full w-[320px] flex-col bg-canvas p-3 md:ml-[120px]" role="dialog" aria-label="Riwayat percakapan" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between px-1">
              <p className="text-sm font-semibold text-t900">Riwayat percakapan</p>
              <button aria-label="Tutup riwayat" onClick={() => setDrawer(false)} className="rounded-full p-1.5 text-t500 hover:bg-white">
                <X size={16} />
              </button>
            </div>
            <HistoryPanel className="flex-1" onPick={() => setDrawer(false)} />
          </div>
        </div>
      )}
      <Card className="flex h-[calc(100dvh-7.5rem)] min-w-0 flex-col overflow-hidden">
        <header className="flex items-center gap-3 border-b border-t100 px-6 py-4">
          <BackButton onClick={clear} />
          <AgentTitle />
          <button
            onClick={() => setDrawer(true)}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-t200 px-3.5 text-[13px] font-semibold text-t700 hover:border-t300"
          >
            <History size={15} aria-hidden /> Riwayat percakapan
          </button>
        </header>
        <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-6">
          <MessageList wide />
        </div>
        <div className="border-t border-t100 p-4">
          <div className="mx-auto max-w-3xl">
            <Composer big attach fileInput={fileRef} addFiles={addFiles} />
            <p className="mt-2 text-[11px] text-t400">Simulasi prototipe. Jawaban disusun dari data katalog; harga adalah ilustrasi, bukan penawaran resmi.</p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-5">
          <p className="text-sm font-semibold text-t900">Konteks pelanggan</p>
          {ctx.customer ? (
            <>
              <div className="mt-3 flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-lg bg-s50 text-xs font-bold text-s500">{ctx.initials ?? ctx.customer.slice(0, 2).toUpperCase()}</span>
                <span>
                  <span className="block text-[13px] font-semibold text-t900">{ctx.customer}</span>
                  {ctx.sector && <span className="block text-[11px] text-t500">{ctx.sector}</span>}
                </span>
              </div>
              <dl className="mt-3 space-y-2.5 text-[13px]">
                {(
                  [
                    ["Lokasi", ctx.locations],
                    ["Kebutuhan", ctx.need],
                    ["Anggaran", ctx.budget],
                    ["Target", ctx.target],
                  ] as const
                )
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[11px] text-t500">{k}</dt>
                      <dd className="text-t800">{v}</dd>
                    </div>
                  ))}
                {ctx.status && (
                  <div>
                    <dt className="text-[11px] text-t500">Status</dt>
                    <dd className={cx(/belum|menunggu|bukan/i.test(ctx.status) ? "text-w500" : "text-g600")}>{ctx.status}</dd>
                  </div>
                )}
              </dl>
              {ctx.source && <p className="mt-3 text-[11px] text-t400">{ctx.source}</p>}
            </>
          ) : (
            <p className="mt-2 text-[13px] text-t500">{ctx.status ?? "Konteks pelanggan muncul di sini setelah kamu bercerita atau melampirkan dokumen."}</p>
          )}
        </Card>

        <Card className="p-5">
          <p className="text-sm font-semibold text-t900">Dokumen</p>
          {docs.length ? (
            <ul className="mt-3 space-y-2">
              {docs.map((d) => (
                <li key={d.name} className={cx("flex items-center gap-3 rounded-xl border p-2.5", d.ok ? "border-t100" : "border-p100 bg-p25")}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-p25 text-[9px] font-bold text-p500 uppercase">{d.ext}</span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold break-all text-t900">{d.name}</span>
                    <span className={cx("text-[11px]", d.ok ? "text-g600" : "text-p600")}>
                      {d.ok ? "✓ " : ""}
                      {d.note}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-t500">Belum ada dokumen.</p>
          )}
          <p className="mt-3 text-[11px] text-t500">
            Didukung: PDF, DOCX, XLSX, PNG/JPG · maks. {UPLOAD_RULES.maxMb} MB per file · maks. {UPLOAD_RULES.maxFiles} file per percakapan
          </p>
          <Button size="sm" variant={hasFailed ? "primary" : "secondary"} icon={hasFailed ? undefined : Plus} className="mt-3 w-full" onClick={() => fileRef.current?.click()}>
            {hasFailed ? "Unggah ulang" : "Tambah dokumen"}
          </Button>
        </Card>

        {compared.length > 0 && (
          <Card className="p-5">
            <p className="text-sm font-semibold text-t900">Produk dibandingkan</p>
            <ul className="mt-3 space-y-2 text-[13px] text-t700">
              {compared.map((e) => (
                <li key={e!.id} className="flex items-center gap-2">
                  <span className="size-3 rounded-sm bg-p500" />
                  <Link href={`/produk/${e!.id}`} className="hover:text-p500 hover:underline">
                    {e!.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Button size="sm" variant="primary" className="mt-3 w-full" href={`/bandingkan${ctx.customer === "Bank Daerah Nusantara" ? "?ctx=bank" : ""}`}>
              Buka Halaman Perbandingan
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}

function ExampleChip({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-full border border-t200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-t700 hover:border-p300 hover:text-p500">
      {children}
    </button>
  );
}
