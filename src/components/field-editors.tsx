"use client";

import { useState } from "react";
import { GripVertical, Lock, Plus, Sparkles, Trash2, Upload, X } from "lucide-react";
import type { Contact, Doc, Faq, FieldDef, FieldValue } from "@/lib/types";
import { cx, SourceChip, Toggle } from "./ui";

const input = "w-full rounded-xl border border-t200 bg-white px-3.5 py-2.5 text-sm text-t900 outline-none placeholder:text-t300 focus:border-s300 focus:ring-2 focus:ring-s50";

function PrimeValue({ value }: { value: FieldValue }) {
  if (Array.isArray(value))
    return (
      <ul className="space-y-1">
        {(value as string[]).map((v) => (
          <li key={String(v)}>• {String(v)}</li>
        ))}
      </ul>
    );
  return <span>{value === null || value === "" ? "—" : String(value)}</span>;
}

export function FieldRow({
  f,
  value,
  onChange,
  showErrors,
  onSuggest,
}: {
  f: FieldDef;
  value: FieldValue;
  onChange: (v: FieldValue) => void;
  showErrors: boolean;
  onSuggest?: () => void;
}) {
  const id = `f-${f.key}`;
  const prime = f.source === "PRIME";
  const empty = value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
  const err = showErrors && f.required && empty;

  return (
    <div className={cx("rounded-2xl p-4", prime ? "bg-t25" : "", err && "bg-p25 ring-1 ring-p100")}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-t900">
          {f.label}
          {f.required && !prime && <span className="ml-0.5 text-p500">*</span>}
        </label>
        <span className="flex items-center gap-2">
          {!prime && empty && onSuggest && (
            <button type="button" onClick={onSuggest} className="inline-flex items-center gap-1 rounded-full bg-i25 px-2.5 py-1 text-[11px] font-semibold text-i500 hover:bg-i50">
              <Sparkles size={12} aria-hidden /> Minta usulan AI
            </button>
          )}
          <SourceChip source={f.source} />
        </span>
      </div>

      {prime ? (
        <div id={id} className="flex items-start justify-between gap-3 text-sm text-t600">
          <PrimeValue value={value} />
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-t400">
            <Lock size={12} aria-hidden /> Diubah di PRIME
          </span>
        </div>
      ) : (
        <Editor f={f} id={id} value={value} onChange={onChange} />
      )}

      {f.help && <p className="mt-2 text-xs text-t500">{f.help}</p>}
      {err && <p className="mt-1.5 text-xs font-medium text-p500">Wajib diisi sebelum diajukan.</p>}
    </div>
  );
}

function Editor({ f, id, value, onChange }: { f: FieldDef; id: string; value: FieldValue; onChange: (v: FieldValue) => void }) {
  switch (f.kind) {
    case "text":
      return <input id={id} className={input} value={String(value ?? "")} placeholder={f.placeholder ?? `Masukkan ${f.label.toLowerCase()}…`} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return (
        <input
          id={id}
          type="number"
          step="0.01"
          className={cx(input, "max-w-48")}
          value={value === null || value === undefined ? "" : String(value)}
          placeholder="0"
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        />
      );
    case "textarea":
      return <textarea id={id} rows={4} className={cx(input, "resize-y")} value={String(value ?? "")} placeholder={`Tulis ${f.label.toLowerCase()}…`} onChange={(e) => onChange(e.target.value)} />;
    case "toggle":
      return (
        <div className="flex items-center gap-3">
          <Toggle label={f.label} checked={!!value} onChange={(v) => onChange(v)} />
          <span className="text-sm text-t600">{value ? "Ya" : "Tidak"}</span>
        </div>
      );
    case "list":
      return <ListEditor id={id} value={(value as string[]) ?? []} onChange={onChange} />;
    case "tags":
      return <TagEditor id={id} value={(value as string[]) ?? []} onChange={onChange} options={f.options} />;
    case "docs":
      return <DocsEditor value={(value as Doc[]) ?? []} onChange={onChange} />;
    case "contacts":
      return <ContactsEditor value={(value as Contact[]) ?? []} onChange={onChange} />;
    case "faq":
      return <FaqEditor value={(value as Faq[]) ?? []} onChange={onChange} />;
    default:
      return null;
  }
}

function ListEditor({ id, value, onChange }: { id: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical size={16} className="shrink-0 text-t300" aria-hidden />
          <input
            id={i === 0 ? id : undefined}
            aria-label={`Butir ${i + 1}`}
            className={input}
            value={v}
            onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
          />
          <button type="button" aria-label={`Hapus butir ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-9 shrink-0 place-items-center rounded-full text-t400 hover:bg-p25 hover:text-p500">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <button id={value.length ? undefined : id} type="button" onClick={() => onChange([...value, ""])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-p500 hover:underline">
        <Plus size={15} aria-hidden /> Tambah butir
      </button>
    </div>
  );
}

function TagEditor({ id, value, onChange, options }: { id: string; value: string[]; onChange: (v: string[]) => void; options?: string[] }) {
  const [t, setT] = useState("");
  if (options)
    return (
      <div className="flex flex-wrap gap-2" id={id}>
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button
              type="button"
              key={o}
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
              className={cx("h-9 rounded-full border px-3.5 text-sm", on ? "border-p500 bg-p25 font-semibold text-p600" : "border-t200 text-t600")}
            >
              {o}
            </button>
          );
        })}
      </div>
    );
  return (
    <div className={cx(input, "flex flex-wrap items-center gap-1.5 py-2")}>
      {value.map((v) => (
        <span key={v} className="inline-flex h-7 items-center gap-1 rounded-full bg-p25 pr-1 pl-2.5 text-xs font-medium text-p600">
          {v}
          <button type="button" aria-label={`Hapus ${v}`} onClick={() => onChange(value.filter((x) => x !== v))} className="grid size-5 place-items-center rounded-full hover:bg-p50">
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={t}
        onChange={(e) => setT(e.target.value)}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === ",") && t.trim()) {
            e.preventDefault();
            if (!value.includes(t.trim())) onChange([...value, t.trim()]);
            setT("");
          }
        }}
        placeholder={value.length ? "" : "Ketik lalu tekan Enter…"}
        className="min-w-32 flex-1 bg-transparent py-1 text-sm outline-none"
      />
    </div>
  );
}

function DocsEditor({ value, onChange }: { value: Doc[]; onChange: (v: Doc[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((d, i) => (
        <div key={d.name + i} className="flex items-center gap-3 rounded-xl border border-t100 bg-white p-3">
          <span className="grid size-9 place-items-center rounded-lg bg-p50 text-[10px] font-bold text-p600">{d.type}</span>
          <span className="flex-1">
            <span className="block text-sm font-medium text-t900">{d.name}</span>
            <span className="text-xs text-t500">{d.size}</span>
          </span>
          <button type="button" aria-label={`Hapus ${d.name}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-8 place-items-center rounded-full text-t400 hover:bg-p25 hover:text-p500">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { name: `Materi baru ${value.length + 1}.pdf`, type: "PDF", size: "1,0 MB" }])}
        className="flex w-full flex-col items-center gap-1 rounded-xl border border-dashed border-t300 bg-white px-4 py-5 text-sm text-t500 hover:border-p300 hover:text-p500"
      >
        <Upload size={18} aria-hidden />
        <span className="font-semibold">Unggah file</span>
        <span className="text-xs">PDF, PPTX, DOCX · maks. 20 MB (simulasi)</span>
      </button>
    </div>
  );
}

function ContactsEditor({ value, onChange }: { value: Contact[]; onChange: (v: Contact[]) => void }) {
  const set = (i: number, k: keyof Contact, v: string) => onChange(value.map((c, j) => (j === i ? { ...c, [k]: v } : c)));
  return (
    <div className="space-y-3">
      {value.map((c, i) => (
        <div key={i} className="rounded-xl border border-t100 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-t900">Kontak PIC {i + 1}</p>
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-xs font-semibold text-p500 hover:underline">
              Hapus
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["name", "Nama", "Masukkan nama…"],
                ["role", "Jabatan", "Contoh: Product Owner"],
                ["phone", "Nomor telepon", "+62 800-1234-5678"],
                ["email", "Email", "nama@telkom.co.id"],
              ] as const
            ).map(([k, l, ph]) => (
              <label key={k} className="text-xs font-semibold text-t600">
                {l}
                <input className={cx(input, "mt-1 font-normal")} value={c[k]} placeholder={ph} onChange={(e) => set(i, k, e.target.value)} />
              </label>
            ))}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { name: "", role: "", phone: "", email: "" }])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-p500 hover:underline">
        <Plus size={15} aria-hidden /> Tambah PIC
      </button>
    </div>
  );
}

function FaqEditor({ value, onChange }: { value: Faq[]; onChange: (v: Faq[]) => void }) {
  return (
    <div className="space-y-3">
      {value.map((x, i) => (
        <div key={i} className="space-y-2 rounded-xl border border-t100 bg-white p-3">
          <input aria-label={`Pertanyaan ${i + 1}`} className={input} value={x.q} placeholder="Pertanyaan" onChange={(e) => onChange(value.map((y, j) => (j === i ? { ...y, q: e.target.value } : y)))} />
          <textarea aria-label={`Jawaban ${i + 1}`} rows={2} className={input} value={x.a} placeholder="Jawaban" onChange={(e) => onChange(value.map((y, j) => (j === i ? { ...y, a: e.target.value } : y)))} />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="text-xs font-semibold text-p500 hover:underline">
            Hapus FAQ
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { q: "", a: "" }])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-p500 hover:underline">
        <Plus size={15} aria-hidden /> Tambah FAQ
      </button>
    </div>
  );
}
