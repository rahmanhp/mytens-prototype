"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { buildBase } from "./catalog";
import { FIELDS, isFilled } from "./fields";
import type { ApprovalStatus, Entity, HistoryItem, Role, Values } from "./types";

const BASE = buildBase();
const KEY = "mytens-proto-v1";

export const USERS: Record<Role, { name: string; title: string; nik: string; initials: string }> = {
  po: { name: "Dina Kartika", title: "Product Owner", nik: "940112", initials: "DK" },
  am: { name: "Ari Wirawan", title: "Account Manager", nik: "915530", initials: "AW" },
};

interface Override {
  values?: Values;
  status?: ApprovalStatus;
  updatedAt?: string;
  history?: HistoryItem[];
}
interface Persisted {
  role: Role | null;
  overrides: Record<string, Override>;
  drafts: Record<string, Values>;
}

interface Ctx {
  ready: boolean;
  role: Role | null;
  user: (typeof USERS)[Role] | null;
  setRole: (r: Role | null) => void;
  get: (id: string) => Entity | undefined;
  all: Entity[];
  draftOf: (id: string) => Values | undefined;
  saveDraft: (id: string, values: Values) => void;
  submit: (id: string, values: Values, note?: string) => void;
  approve: (id: string) => void;
  reset: () => void;
  toast: { text: string; tone: "success" | "info" } | null;
  showToast: (text: string, tone?: "success" | "info") => void;
}

const StoreCtx = createContext<Ctx | null>(null);

function now() {
  const d = new Date();
  const m = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][d.getMonth()];
  return {
    date: `${d.getDate()} ${m} ${d.getFullYear()}`,
    stamp: `${d.getDate()} ${m} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} WIB`,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Persisted>({ role: null, overrides: {}, drafts: {} });
  const [toast, setToast] = useState<Ctx["toast"]>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      /* storage unavailable: keep in-memory state */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state, ready]);

  const merged = useMemo(() => {
    const out: Record<string, Entity> = {};
    for (const [id, e] of Object.entries(BASE)) {
      const o = state.overrides[id];
      out[id] = o
        ? {
            ...e,
            values: { ...e.values, ...(o.values ?? {}) },
            status: o.status ?? e.status,
            updatedAt: o.updatedAt ?? e.updatedAt,
            history: [...(o.history ?? []), ...e.history],
          }
        : e;
    }
    return out;
  }, [state.overrides]);

  const all = useMemo(() => Object.values(merged), [merged]);
  const get = useCallback((id: string) => merged[id], [merged]);

  const showToast = useCallback((text: string, tone: "success" | "info" = "success") => {
    setToast({ text, tone });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const pushOverride = (id: string, patch: (o: Override) => Override) =>
    setState((s) => ({ ...s, overrides: { ...s.overrides, [id]: patch(s.overrides[id] ?? {}) } }));

  const actor = state.role ? `${USERS[state.role].name.toUpperCase()} (${USERS[state.role].nik})` : "Pengguna";

  const saveDraft = (id: string, values: Values) => {
    const t = now();
    setState((s) => ({ ...s, drafts: { ...s.drafts, [id]: values } }));
    pushOverride(id, (o) => ({
      ...o,
      status: "Draft",
      updatedAt: t.date,
      history: [{ at: t.stamp, by: actor, action: `menyimpan draft perubahan ${merged[id]?.name}` }, ...(o.history ?? [])],
    }));
    showToast("Perubahan tersimpan sebagai draft");
  };

  const submit = (id: string, values: Values, note?: string) => {
    const t = now();
    setState((s) => ({ ...s, drafts: { ...s.drafts, [id]: values } }));
    pushOverride(id, (o) => ({
      ...o,
      status: "Menunggu Review",
      updatedAt: t.date,
      history: [
        { at: t.stamp, by: actor, action: `mengajukan ${merged[id]?.name} untuk disetujui (Draft → Menunggu Review)`, note },
        ...(o.history ?? []),
      ],
    }));
    showToast("Perubahan diajukan ke Approver Catalog Management");
  };

  const approve = (id: string) => {
    const t = now();
    const draft = state.drafts[id];
    setState((s) => {
      const drafts = { ...s.drafts };
      delete drafts[id];
      return { ...s, drafts };
    });
    pushOverride(id, (o) => ({
      values: { ...(o.values ?? {}), ...(draft ?? {}) },
      status: "Disetujui",
      updatedAt: t.date,
      history: [
        { at: t.stamp, by: "APPROVER CATALOG MGMT (simulasi)", action: `menyetujui ${merged[id]?.name} (Menunggu Review → Disetujui) — perubahan tayang di katalog` },
        ...(o.history ?? []),
      ],
    }));
    showToast("Disetujui. Perubahan sudah tayang di halaman katalog");
  };

  const value: Ctx = {
    ready,
    role: state.role,
    user: state.role ? USERS[state.role] : null,
    setRole: (r) => setState((s) => ({ ...s, role: r })),
    get,
    all,
    draftOf: (id) => state.drafts[id],
    saveDraft,
    submit,
    approve,
    reset: () => {
      setState((s) => ({ role: s.role, overrides: {}, drafts: {} }));
      showToast("Data prototipe dikembalikan ke kondisi awal", "info");
    },
    toast,
    showToast,
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}

/* ---------- derived helpers ---------- */

export function completeness(e: Entity) {
  const req = FIELDS[e.level].filter((f) => f.source === "CMS" && f.required);
  const missing = req.filter((f) => !isFilled(e.values[f.key]));
  const pct = req.length ? Math.round(((req.length - missing.length) / req.length) * 100) : 100;
  return { pct, missing, total: req.length, filled: req.length - missing.length };
}

export function l4Under(all: Entity[], e: Entity): Entity[] {
  if (e.level === "l4") return [e];
  const map = new Map(all.map((x) => [x.id, x]));
  const out: Entity[] = [];
  const seen = new Set<string>();
  const walk = (id: string) => {
    const x = map.get(id);
    if (!x || seen.has(id)) return;
    seen.add(id);
    if (x.level === "l4") out.push(x);
    else x.childIds.forEach(walk);
  };
  walk(e.id);
  return out;
}

/** Breadcrumb path L1 > L2 > L3 > L4 using primary parent. */
export function pathOf(get: (id: string) => Entity | undefined, e: Entity): Entity[] {
  const chain: Entity[] = [e];
  let cur = e;
  while (cur.parentIds.length) {
    const p = get(cur.parentIds[0]);
    if (!p) break;
    chain.unshift(p);
    cur = p;
  }
  return chain;
}
