"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { FileText, MessageSquarePlus, Plus, Sparkles } from "lucide-react";
import { SAMPLE_RFP, UPLOAD_RULES, type AmCtx, type FileInfo } from "@/lib/agent";
import { useStore } from "@/lib/store";
import { Composer, MessageList, useChat, usePageContext } from "./chat";
import { Button, Card, cx } from "./ui";

/** Halaman Agent AI untuk Account Manager: chat + konteks pelanggan, dokumen, dan produk yang dibandingkan. */
export function AmAgentPage() {
  usePageContext("asisten");
  const { messages, send, clear, setUiHandler, typing } = useChat();
  const { compare, get } = useStore();
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setUiHandler((intent) => {
      if (intent === "ui.upload") fileRef.current?.click();
      if (intent === "ui.sample") send("Ini RFP dari Bank Daerah Nusantara. Mereka mau upgrade jaringan kantor pusat dan 25 cabang. Produk apa yang cocok?", "free", undefined, [SAMPLE_RFP]);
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
  const started = messages.some((m) => m.from === "user");

  return (
    <div className="-mt-2 grid gap-4 lg:grid-cols-[1fr_300px]">
      <Card className="flex h-[calc(100dvh-7.5rem)] min-w-0 flex-col overflow-hidden">
        <header className="flex items-center gap-3 border-b border-t100 px-6 py-4">
          <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-p500 to-s500 text-white">
            <Sparkles size={18} aria-hidden />
          </span>
          <div className="flex-1">
            <h1 className="text-base font-bold text-t900">Agent AI MyTEnS</h1>
            <p className="text-xs text-t500">Tanya soal produk atau pelanggan, bisa sambil lampirkan dokumen</p>
          </div>
          {started && (
            <Button size="sm" variant="ghost" icon={MessageSquarePlus} onClick={clear} disabled={typing}>
              Percakapan baru
            </Button>
          )}
        </header>
        <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-6">
          <MessageList wide />
          {!started && !typing && (
            <div className="mx-auto mt-4 max-w-3xl rounded-2xl border border-dashed border-t200 bg-t25 p-5">
              <p className="text-sm font-semibold text-t900">Punya RFP atau profil pelanggan?</p>
              <p className="mt-1 text-[13px] text-t600">
                Lampirkan dokumennya, aku rangkum kebutuhan pelanggan lalu rekomendasikan dan bandingkan produknya.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="primary" icon={Plus} onClick={() => fileRef.current?.click()}>
                  Lampirkan dokumen
                </Button>
                <Button size="sm" icon={FileText} onClick={() => send("Ini RFP dari Bank Daerah Nusantara. Mereka mau upgrade jaringan kantor pusat dan 25 cabang. Produk apa yang cocok?", "free", undefined, [SAMPLE_RFP])}>
                  Pakai contoh RFP
                </Button>
              </div>
            </div>
          )}
        </div>
        <div className="border-t border-t100 p-4">
          <div className="mx-auto max-w-3xl">
            <Composer big attach fileInput={fileRef} />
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
                    <dd className={cx(/belum|menunggu/i.test(ctx.status) ? "text-w500" : "text-g600")}>{ctx.status}</dd>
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
                    <span className={cx("text-[11px]", d.ok ? "text-g600" : "text-p600")}>{d.ok ? "✓ " : ""}{d.note}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[13px] text-t500">Belum ada dokumen.</p>
          )}
          <p className="mt-3 text-[11px] text-t500">
            Didukung: PDF, DOCX, XLSX, PNG/JPG yang jelas · maks. {UPLOAD_RULES.maxMb} MB per file · maks. {UPLOAD_RULES.maxFiles} file per percakapan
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
                  <span className="size-3 rounded-sm" style={{ background: "#c72037" }} />
                  <Link href={`/produk/${e!.id}`} className="hover:text-p500 hover:underline">
                    {e!.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Button size="sm" variant="primary" className="mt-3 w-full" href={`/bandingkan${ctx.customer === "Bank Daerah Nusantara" ? "?ctx=bank" : ""}`}>
              Buka halaman bandingkan
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
