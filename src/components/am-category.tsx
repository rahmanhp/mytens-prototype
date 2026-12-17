"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { L1_FRIENDLY, PILLAR_NAME } from "@/lib/catalog";
import { l4Under, pathOf, useStore } from "@/lib/store";
import type { Entity } from "@/lib/types";
import { L1_ICON, L1_TINT, ProductBrowser } from "./am";
import { useChat } from "./chat";
import { Card, Crumbs, cx } from "./ui";

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
const LEVEL_TXT: Record<string, string> = { l0: "L0", l1: "L1", l2: "L2", l3: "L3" };

/** Halaman kategori versi Account Manager (L0–L3): bahasa pelanggan + daftar produk L4. */
export function AmCategory({ e }: { e: Entity }) {
  const { all, get } = useStore();
  const { send } = useChat();
  const router = useRouter();
  const [q, setQ] = useState("");
  const items = useMemo(() => l4Under(all, e), [all, e]);
  const l1 = e.level === "l1" ? e : e.level === "l0" ? undefined : get(e.l1Id);
  const iconKey = String(l1?.values.icon ?? "grid");
  const Icon = L1_ICON[iconKey] ?? L1_ICON.grid;
  const title = e.level === "l1" ? L1_FRIENDLY[e.id] : e.name;
  const desc = String(e.values.description ?? e.values.summary ?? e.values.tagline ?? "");
  const needs = arr(e.values.customerNeeds ?? e.values.useCases ?? e.values.painPoints).slice(0, 4);
  const path = pathOf(get, e);

  return (
    <div className="space-y-5">
      <Crumbs
        items={[
          { label: "Katalog Produk", href: "/katalog" },
          ...path.slice(1, -1).map((x) => ({ label: x.level === "l1" ? L1_FRIENDLY[x.id] : x.name, href: `/katalog/${x.level}/${x.id}` })),
          { label: title },
        ]}
      />
      <Card className="flex flex-wrap gap-5 p-6">
        <span className={cx("grid size-16 shrink-0 place-items-center rounded-2xl", L1_TINT[iconKey])}>
          <Icon size={28} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold text-t900">
            {title} <span className="ml-1 text-sm font-medium text-t400">{items.length} produk</span>
          </h1>
          {desc && <p className="mt-1 max-w-3xl text-[15px] text-t600">{desc}</p>}
          {needs.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold text-g600">Kebutuhan yang dijawab</span>
              {needs.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    send(`Pelanggan saya butuh: ${n.toLowerCase()}. Produk apa yang cocok?`);
                    router.push("/asisten");
                  }}
                  className="rounded-full border border-g500/40 bg-g25 px-3 py-1 text-[12px] text-g600 hover:bg-g50"
                  title="Tanyakan ke Agent AI"
                >
                  {n}
                </button>
              ))}
            </div>
          )}
          <p className="mt-3 text-[11px] text-t400">
            Taxonomy 3.0 · {path.map((x) => `${LEVEL_TXT[x.level]} ${x.level === "l0" ? PILLAR_NAME[x.id] : x.name}`).join(" › ")}
          </p>
        </div>
      </Card>
      <div role="search" className="flex items-center gap-2 rounded-2xl bg-white p-2 pl-4">
        <Search size={18} className="text-t400" aria-hidden />
        <label htmlFor="q-cat" className="sr-only">
          Cari di kategori ini
        </label>
        <input id="q-cat" value={q} onChange={(x) => setQ(x.target.value)} placeholder={`Cari di ${title}…`} className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-t300" />
      </div>
      <ProductBrowser items={items} scope={e} q={q} onResetQuery={() => setQ("")} onQuery={setQ} />
    </div>
  );
}
