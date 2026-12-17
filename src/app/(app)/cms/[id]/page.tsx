"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert, Clock3, Eye, History, Lock, Send, ShieldCheck } from "lucide-react";
import { DcsModal, hrefOf } from "@/components/catalog-bits";
import { useChat, usePageContext } from "@/components/chat";
import { FieldRow } from "@/components/field-editors";
import { Button, Card, Chip, Crumbs, cx, Empty, Modal, Progress, SourceChip, StatusTag } from "@/components/ui";
import { FIELDS, isFilled, LEVEL_LABEL, LEVEL_SHORT } from "@/lib/fields";
import { pathOf, useStore } from "@/lib/store";
import type { Entity, FieldValue, Values } from "@/lib/types";

export default function CmsEdit() {
  const { id } = useParams<{ id: string }>();
  const { get, role } = useStore();
  usePageContext("cms-edit", id);
  const e = get(id);
  if (role !== "po") return <Empty title="CMS hanya untuk Product Owner" desc="Ganti peran dari menu profil untuk mengubah konten." action={<Button href="/katalog">Kembali</Button>} />;
  if (!e) return <Empty title="Item tidak ditemukan" desc="Item taksonomi ini tidak ada." action={<Button href="/cms">Kembali ke CMS</Button>} />;
  return <Editor key={e.id} e={e} />;
}

function Editor({ e }: { e: Entity }) {
  const { get, draftOf, saveDraft, submit, approve } = useStore();
  const { setOpen, send } = useChat();
  const fields = FIELDS[e.level];
  const groups = useMemo(() => [...new Set(fields.map((f) => f.group))], [fields]);
  const [tab, setTab] = useState(groups[0]);
  const draft = draftOf(e.id);
  const [values, setValues] = useState<Values>(() => ({ ...e.values, ...(draft ?? {}) }));
  const [dirty, setDirty] = useState(false);
  const [showErrors, setShowErrors] = useState(e.status === "Dikembalikan");
  const [modal, setModal] = useState<"" | "history" | "submit" | "dcs" | "discard">(e.source === "DCS" ? "dcs" : "");
  const [submitError, setSubmitError] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const router = useRouter();
  const waiting = e.status === "Menunggu Review";
  const initial = useRef<Values>({ ...e.values, ...(draft ?? {}) });
  const [note, setNote] = useState("");
  const lastDraft = useRef(draft);

  // pick up values the Agent AI applied to the draft while this page is open
  useEffect(() => {
    if (draft && draft !== lastDraft.current) {
      const prev = lastDraft.current ?? {};
      const changed = Object.fromEntries(Object.entries(draft).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(prev[k])));
      setValues((v) => ({ ...v, ...changed }));
    }
    lastDraft.current = draft;
  }, [draft]);

  const req = fields.filter((f) => f.source === "CMS" && f.required);
  const missing = req.filter((f) => !isFilled(values[f.key]));
  const pct = req.length ? Math.round(((req.length - missing.length) / req.length) * 100) : 100;
  const groupMissing = (g: string) => missing.filter((f) => f.group === g).length;
  const returnedNote = e.status === "Dikembalikan" ? e.history.find((h) => h.note)?.note : undefined;
  const readOnly = e.source === "DCS";
  const locked = readOnly || waiting;
  const changedFields = fields.filter((f) => f.source === "CMS" && JSON.stringify(values[f.key] ?? null) !== JSON.stringify(initial.current[f.key] ?? null));

  // Konfirmasi sebelum meninggalkan halaman bila ada perubahan yang belum disimpan.
  useEffect(() => {
    if (!dirty) return;
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement | null)?.closest("a");
      if (!a || a.target === "_blank" || ev.metaKey || ev.ctrlKey) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href === window.location.pathname) return;
      ev.preventDefault();
      ev.stopPropagation();
      setLeaveTo(href);
      setModal("discard");
    };
    const onUnload = (ev: BeforeUnloadEvent) => {
      ev.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [dirty]);

  const setField = (k: string, v: FieldValue) => {
    setValues((s) => ({ ...s, [k]: v }));
    setDirty(true);
    setSubmitError(false);
  };
  const clean = () => {
    // drop empty list rows before saving
    const out: Values = {};
    for (const [k, v] of Object.entries(values)) out[k] = Array.isArray(v) && typeof v[0] === "string" ? (v as string[]).filter((x) => x.trim()) : v;
    return out;
  };
  const suggest = (key: string, label: string) => {
    setOpen(true);
    setTimeout(() => send(`Bantu isi ${label}`, "po.fill", key), 650);
  };

  const path = pathOf(get, e);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-t900">Ubah {LEVEL_SHORT[e.level]}</h1>
          <Crumbs items={[{ label: "CMS Katalog", href: "/cms" }, ...path.map((x) => ({ label: x.name, href: x.id === e.id ? undefined : `/cms/${x.id}` }))]} />
        </div>
        <div className="flex gap-2">
          <Button icon={History} onClick={() => setModal("history")}>
            Riwayat Persetujuan
          </Button>
          <Button icon={Eye} href={hrefOf(e)}>
            Lihat halaman
          </Button>
        </div>
      </div>

      {waiting && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl border border-i50 bg-i25 px-5 py-3.5 text-sm text-t700">
          <Clock3 size={18} className="text-i500" aria-hidden />
          <span className="flex-1">
            <strong className="text-t900">Menunggu review Approver Catalog Management.</strong> Form dikunci selama review dan perubahan belum tayang di katalog
            sampai disetujui.
          </span>
          <Button size="sm" variant="dark" icon={ShieldCheck} onClick={() => approve(e.id)}>
            Simulasikan disetujui
          </Button>
        </div>
      )}

      {submitError && missing.length > 0 && (
        <div role="alert" className="flex gap-3 rounded-2xl border border-p100 bg-p25 px-5 py-3.5 text-sm text-t700">
          <CircleAlert size={18} className="mt-0.5 shrink-0 text-p500" aria-hidden />
          <span>
            <strong className="text-t900">Pengajuan belum bisa dikirim.</strong> Masih ada {missing.length} konten wajib yang belum diisi:{" "}
            {missing.map((m) => m.label).join(", ")}. Lengkapi field yang ditandai merah, lalu ajukan lagi.
          </span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        {/* Left panel */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <p className="text-[11px] font-semibold tracking-wide text-t400 uppercase">{LEVEL_LABEL[e.level]}</p>
            <p className="mt-1 text-lg font-bold text-t900">{e.name}</p>
            <div className="mt-2 flex items-center gap-2">
              <StatusTag status={dirty ? "Draft" : e.status} />
              {dirty && <span className="text-xs text-w500">Belum disimpan</span>}
            </div>
            <div className="mt-5 flex items-center justify-between">
              <p className="text-sm font-semibold text-t900">{pct === 100 ? "Konten lengkap" : `Perlu dilengkapi`}</p>
              <span className={cx("text-sm font-bold tabular-nums", pct < 80 ? "text-p500" : pct < 100 ? "text-w500" : "text-g600")}>{pct}%</span>
            </div>
            <div className="mt-2">
              <Progress value={pct} />
            </div>
            <p className={cx("mt-1.5 text-xs", missing.length ? "text-w500" : "text-g600")}>
              {missing.length ? `Tersisa ${missing.length} dari ${req.length} konten wajib` : "Semua konten wajib terisi"}
            </p>
            {missing.length > 0 && (
              <ul className="mt-4 space-y-3 border-t border-t100 pt-4">
                {groups
                  .filter((g) => groupMissing(g))
                  .map((g) => (
                    <li key={g}>
                      <button onClick={() => setTab(g)} className="text-xs font-semibold text-t900 hover:text-p500">
                        {g}
                      </button>
                      <ul className="mt-1 space-y-0.5 text-[13px] text-t600">
                        {missing
                          .filter((f) => f.group === g)
                          .map((f) => (
                            <li key={f.key}>• {f.label}</li>
                          ))}
                      </ul>
                    </li>
                  ))}
              </ul>
            )}
          </Card>
          {returnedNote && (
            <Card className="border-p100 bg-p25 p-5">
              <p className="flex items-center gap-2 text-sm font-semibold text-p600">
                <AlertTriangle size={16} aria-hidden /> Catatan Approver
              </p>
              <p className="mt-2 text-sm text-t700">{returnedNote}</p>
            </Card>
          )}
          <Card className="space-y-2 p-5 text-xs text-t600">
            <p className="text-sm font-semibold text-t900">Sumber data</p>
            <p className="flex items-start gap-2">
              <SourceChip source="PRIME" /> Identitas, taksonomi, spesifikasi, dan harga. Terkunci.
            </p>
            <p className="flex items-start gap-2">
              <SourceChip source="CMS" /> Konten naratif dan pemasaran. Bisa kamu ubah.
            </p>
          </Card>
        </aside>

        {/* Form */}
        <Card className="overflow-hidden">
          {readOnly && (
            <div className="flex items-center gap-2 border-b border-t100 bg-t25 px-6 py-3 text-sm text-t600">
              <Lock size={15} aria-hidden /> Produk dari DCS — semua field hanya bisa dilihat.
            </div>
          )}
          <div className="scrollbar-thin flex overflow-x-auto border-b border-t100" role="tablist">
            {groups.map((g) => (
              <button
                key={g}
                role="tab"
                aria-selected={tab === g}
                onClick={() => setTab(g)}
                className={cx("flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-3.5 text-sm", tab === g ? "border-p500 font-semibold text-p500" : "border-transparent text-t500 hover:text-t800")}
              >
                {g}
                {groupMissing(g) ? <AlertTriangle size={14} className="text-w500" aria-label="Ada yang belum diisi" /> : <CheckCircle2 size={14} className="text-g500" aria-label="Lengkap" />}
              </button>
            ))}
          </div>
          <fieldset disabled={locked} className="space-y-3 p-5">
            {fields.some((f) => f.group === tab && f.source === "PRIME") && (
              <div className="rounded-2xl border border-s50 bg-s25/60 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-semibold text-t900">
                    <Lock size={14} className="text-s500" aria-hidden /> Data dari PRIME
                  </p>
                  <span className="text-[11px] text-t500">Terkunci · perubahan dilakukan di PRIME, tersinkron tiap 2 jam</span>
                </div>
                <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {fields
                    .filter((f) => f.group === tab && f.source === "PRIME")
                    .map((f) => {
                      const v = values[f.key];
                      return (
                        <div key={f.key} className={Array.isArray(v) ? "sm:col-span-2" : ""}>
                          <dt className="text-xs text-t500">{f.label}</dt>
                          <dd className="mt-0.5 text-sm text-t800">
                            {Array.isArray(v) ? (
                              <ul className="space-y-0.5">
                                {(v as string[]).map((x) => (
                                  <li key={String(x)}>• {String(x)}</li>
                                ))}
                              </ul>
                            ) : v === null || v === "" || v === undefined ? (
                              "—"
                            ) : (
                              String(v)
                            )}
                          </dd>
                        </div>
                      );
                    })}
                </dl>
              </div>
            )}
            {fields
              .filter((f) => f.group === tab && f.source === "CMS")
              .map((f) => (
                <FieldRow
                  key={f.key}
                  f={f}
                  value={values[f.key] ?? (f.kind === "list" || f.kind === "tags" || f.kind === "docs" || f.kind === "contacts" || f.kind === "faq" ? [] : "")}
                  onChange={(v) => setField(f.key, v)}
                  showErrors={showErrors}
                  onSuggest={() => suggest(f.key, f.label)}
                />
              ))}
          </fieldset>
        </Card>
      </div>

      {/* Sticky actions */}
      {!readOnly && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-t100 bg-white/95 px-5 py-3 shadow-lg backdrop-blur lg:ml-[320px]">
          <span className="mr-auto text-xs text-t500">
            {waiting ? "Sedang ditinjau Approver · tombol aktif lagi setelah ada keputusan" : dirty ? "Ada perubahan yang belum disimpan" : draft ? "Draft tersimpan" : "Tidak ada perubahan"}
          </span>
          <Button
            disabled={waiting}
            onClick={() => {
              saveDraft(e.id, clean());
              initial.current = clean();
              setDirty(false);
            }}
          >
            Simpan sebagai Draft
          </Button>
          <Button
            variant="primary"
            icon={waiting ? Clock3 : Send}
            disabled={waiting}
            onClick={() => {
              setShowErrors(true);
              if (missing.length) {
                setSubmitError(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
                const g = groups.find((x) => groupMissing(x));
                if (g) setTab(g);
                return;
              }
              setModal("submit");
            }}
          >
            {waiting ? "Menunggu Review" : "Ajukan"}
          </Button>
        </div>
      )}

      <Modal
        open={modal === "submit"}
        onClose={() => setModal("")}
        title="Ajukan Perubahan"
        footer={
          <>
            <Button onClick={() => setModal("")}>Batal</Button>
            <Button
              variant="primary"
              icon={Send}
              onClick={() => {
                submit(e.id, clean(), note || undefined);
                initial.current = clean();
                setDirty(false);
                setModal("");
              }}
            >
              Kirim Pengajuan
            </Button>
          </>
        }
      >
        <p className="text-sm text-t600">
          Perubahan produk {e.name} akan ditinjau oleh <strong className="text-t900">Approver Catalog Management</strong>. Halaman {LEVEL_SHORT[e.level]} di katalog
          diperbarui dengan data baru setelah pengajuan disetujui.
        </p>
        <label className="mt-4 block text-sm font-semibold text-t900">
          Catatan untuk Approver (opsional)
          <textarea rows={3} value={note} onChange={(x) => setNote(x.target.value)} placeholder="Contoh: Update materi pemasaran 2026 dan kontak PIC." className="mt-1.5 w-full rounded-xl border border-t200 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-s300" />
        </label>
      </Modal>

      <Modal open={modal === "history"} onClose={() => setModal("")} title="Riwayat Persetujuan" width="max-w-2xl">
        <ol className="divide-y divide-t100">
          {e.history.map((h, i) => (
            <li key={i} className="py-3">
              <p className="text-sm text-t800">
                <strong className="font-semibold text-t900">{h.by}</strong> {h.action}
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-t500">
                <Chip className="h-5">Katalog Produk</Chip> {h.at}
              </p>
              {h.note && <p className="mt-2 rounded-lg bg-t25 px-3 py-2 text-sm text-t700">Komentar: {h.note}</p>}
            </li>
          ))}
        </ol>
      </Modal>

      <Modal
        open={modal === "discard"}
        onClose={() => setModal("")}
        title="Konfirmasi Perubahan?"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setDirty(false);
                setModal("");
                if (leaveTo) setTimeout(() => router.push(leaveTo), 0);
              }}
            >
              Batalkan Perubahan
            </Button>
            <Button
              onClick={() => {
                saveDraft(e.id, clean());
                setDirty(false);
                setModal("");
                if (leaveTo) setTimeout(() => router.push(leaveTo), 0);
              }}
            >
              Simpan Draft
            </Button>
            <Button variant="primary" onClick={() => setModal("")}>
              Tetap di Halaman Ini
            </Button>
          </>
        }
      >
        <p className="text-sm text-t600">Perubahan yang belum disimpan akan dibatalkan jika kamu keluar dari halaman ini.</p>
        {changedFields.length > 0 && (
          <>
            <p className="mt-4 text-sm font-semibold text-t900">Perubahan yang dilakukan:</p>
            <ul className="mt-2 space-y-1 text-sm text-t700">
              {changedFields.map((f) => (
                <li key={f.key}>• {f.label}</li>
              ))}
            </ul>
          </>
        )}
      </Modal>

      <DcsModal open={modal === "dcs"} onClose={() => setModal("")} name={e.name} />
    </div>
  );
}
