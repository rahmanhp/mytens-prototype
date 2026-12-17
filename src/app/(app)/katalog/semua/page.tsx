"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { ProductBrowser } from "@/components/am";
import { usePageContext } from "@/components/chat";
import { Crumbs } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function SemuaProdukPage() {
  return (
    <Suspense>
      <SemuaProduk />
    </Suspense>
  );
}

function SemuaProduk() {
  usePageContext("katalog");
  const params = useSearchParams();
  const router = useRouter();
  const { all } = useStore();
  const [q, setQ] = useState(params.get("q") ?? "");
  const l4s = useMemo(() => all.filter((e) => e.level === "l4"), [all]);

  return (
    <div className="space-y-5">
      <Crumbs items={[{ label: "Katalog Produk", href: "/katalog" }, { label: "Semua produk" }]} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-bold text-t900">
          Semua produk <span className="ml-1 text-base font-medium text-t400">{l4s.length} produk</span>
        </h1>
      </div>
      <div role="search" className="flex items-center gap-2 rounded-2xl bg-white p-2 pl-4">
        <Search size={18} className="text-t400" aria-hidden />
        <label htmlFor="q-all" className="sr-only">
          Cari produk
        </label>
        <input
          id="q-all"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            router.replace(e.target.value ? `/katalog/semua?q=${encodeURIComponent(e.target.value)}` : "/katalog/semua", { scroll: false });
          }}
          placeholder='Cari nama produk atau kebutuhan, mis. "Internet dedicated"'
          className="h-10 flex-1 bg-transparent text-sm outline-none placeholder:text-t300"
        />
        {q && (
          <button aria-label="Hapus pencarian" onClick={() => setQ("")} className="rounded-full p-1.5 text-t400 hover:bg-t50">
            <X size={16} />
          </button>
        )}
      </div>
      <ProductBrowser items={l4s} q={q} onResetQuery={() => setQ("")} onQuery={setQ} />
    </div>
  );
}
