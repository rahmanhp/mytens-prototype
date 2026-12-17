"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, BriefcaseBusiness, Check, PencilRuler } from "lucide-react";
import { Logo } from "@/components/shell";
import { cx, HeroArt } from "@/components/ui";
import { USERS, useStore } from "@/lib/store";
import type { Role } from "@/lib/types";

const ROLES: { id: Role; icon: React.ElementType; points: string[] }[] = [
  {
    id: "po",
    icon: PencilRuler,
    points: ["Kelola konten L0–L4 melalui CMS", "Diskusi kelengkapan data dengan Agent AI", "Ajukan perubahan ke Approver"],
  },
  {
    id: "am",
    icon: BriefcaseBusiness,
    points: ["Jelajahi katalog dari taksonomi produk", "Curhat masalah pelanggan ke Agent AI", "Simulasikan harga dan tarif di dalam chat"],
  },
];

export default function LoginPage() {
  const { setRole } = useStore();
  const router = useRouter();
  const [sel, setSel] = useState<Role>("am");

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <HeroArt color="#293780" seed={3} />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Logo className="self-start" />
          <div className="max-w-md">
            <p className="mb-3 text-sm font-semibold text-[#ffc94d]">MyTEnS GoBeyond · Katalog Produk</p>
            <h1 className="text-4xl leading-tight font-bold">Satu katalog untuk semua produk Telkom dari portofolio sampai varian.</h1>
            <p className="mt-4 text-white/75">Prototipe revamp katalog, CMS, dan Agent AI. Pilih peran untuk melihat pengalaman masing-masing.</p>
          </div>
          <p className="text-xs text-white/50">Data dan harga di prototipe ini adalah ilustrasi, bukan penawaran resmi.</p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-white p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo light={false} />
          </div>
          <h2 className="text-2xl font-bold text-t900">Masuk ke Prototype</h2>
          <p className="mt-1 text-sm text-t500">Masuk tanpa password dan ganti peran kapanpun sesuai kebutuhan melalui menu profil.</p>

          <fieldset className="mt-8 space-y-3">
            <legend className="sr-only">Pilih peran</legend>
            {ROLES.map((r) => {
              const u = USERS[r.id];
              const active = sel === r.id;
              return (
                <label
                  key={r.id}
                  className={cx(
                    "flex cursor-pointer gap-4 rounded-2xl border p-4 transition-colors",
                    active ? "border-p500 bg-p25 ring-1 ring-p500" : "border-t200 hover:border-t300",
                  )}
                >
                  <input type="radio" name="role" className="sr-only" checked={active} onChange={() => setSel(r.id)} />
                  <span className={cx("grid size-11 shrink-0 place-items-center rounded-xl", active ? "bg-p500 text-white" : "bg-t50 text-t600")}>
                    <r.icon size={20} aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="flex items-center justify-between">
                      <span className="font-semibold text-t900">{u.title}</span>
                      <span className={cx("grid size-5 place-items-center rounded-full border", active ? "border-p500 bg-p500 text-white" : "border-t300")}>
                        {active && <Check size={12} strokeWidth={3} aria-hidden />}
                      </span>
                    </span>
                    <span className="block text-xs text-t500">
                      {u.name} · NIK {u.nik}
                    </span>
                    <span className="mt-2 block space-y-1">
                      {r.points.map((p) => (
                        <span key={p} className="flex items-center gap-2 text-[13px] text-t600">
                          <span className="size-1 rounded-full bg-t400" />
                          {p}
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>

          <button
            onClick={() => {
              setRole(sel);
              router.push("/katalog");
            }}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-p500 font-semibold text-white hover:bg-p600"
          >
            Masuk sebagai {USERS[sel].title} <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
