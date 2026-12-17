"use client";

import Link from "next/link";
import { ChevronRight, Database, FileText, Lock, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ApprovalStatus, Lifecycle, ProductType } from "@/lib/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnVariant = "primary" | "secondary" | "tertiary" | "ghost" | "dark";
export function Button({
  variant = "secondary",
  size = "md",
  icon: Icon,
  iconRight: IconRight,
  children,
  className,
  href,
  ...rest
}: {
  variant?: BtnVariant;
  size?: "sm" | "md" | "lg";
  icon?: React.ElementType;
  iconRight?: React.ElementType;
  href?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cx(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-s500 disabled:cursor-not-allowed disabled:opacity-45",
    size === "sm" && "h-8 px-3 text-[13px]",
    size === "md" && "h-10 px-4 text-sm",
    size === "lg" && "h-12 px-6 text-[15px]",
    variant === "primary" && "bg-p500 text-white hover:bg-p600",
    variant === "secondary" && "border border-t200 bg-white text-t800 hover:bg-t50",
    variant === "tertiary" && "text-p500 hover:bg-p25",
    variant === "ghost" && "text-t600 hover:bg-t50",
    variant === "dark" && "bg-t900 text-white hover:bg-t800",
    className,
  );
  const inner = (
    <>
      {Icon && <Icon size={size === "sm" ? 14 : 16} strokeWidth={2} aria-hidden />}
      {children}
      {IconRight && <IconRight size={size === "sm" ? 14 : 16} strokeWidth={2} aria-hidden />}
    </>
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  );
}

export function IconButton({
  icon: Icon,
  label,
  onClick,
  className,
}: {
  icon: React.ElementType;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cx("grid size-9 place-items-center rounded-full text-t600 hover:bg-t50 focus-visible:outline-2 focus-visible:outline-s500", className)}
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}

export function Card({ children, className, ...rest }: { children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLElement> & { "data-testid"?: string }) {
  return (
    <section {...rest} className={cx("rounded-2xl border border-t100 bg-white", className)}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  desc,
  right,
  icon: Icon,
}: {
  title: string;
  desc?: string;
  right?: React.ReactNode;
  icon?: React.ElementType;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-t50 text-t600">
            <Icon size={16} aria-hidden />
          </span>
        )}
        <div>
          <h2 className="text-[15px] font-semibold text-t900">{title}</h2>
          {desc && <p className="mt-0.5 text-[13px] text-t500">{desc}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}

const STATUS_STYLE: Record<ApprovalStatus, string> = {
  Disetujui: "bg-g50 text-g600",
  Draft: "border border-t200 bg-white text-t600",
  "Menunggu Review": "bg-w50 text-w500",
  Dikembalikan: "bg-p50 text-p600",
};
export function StatusTag({ status }: { status: ApprovalStatus }) {
  return <span className={cx("inline-flex h-6 items-center rounded-md px-2 text-xs font-medium", STATUS_STYLE[status])}>{status}</span>;
}

const LC_STYLE: Record<Lifecycle, string> = {
  Active: "bg-g50 text-g600",
  Planned: "bg-i50 text-i500",
  Sunset: "bg-w50 text-w500",
  Retired: "bg-t100 text-t500",
};
export function LifecycleTag({ lc }: { lc: Lifecycle }) {
  return (
    <span className={cx("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium", LC_STYLE[lc])}>
      <span className="size-1.5 rounded-full bg-current" />
      {lc}
    </span>
  );
}

const TYPE_STYLE: Record<ProductType, string> = {
  single: "bg-s50 text-s500",
  bundling: "bg-[#f1e8fb] text-[#6b2fa8]",
  custom: "bg-[#e3f4f1] text-[#0f6b5e]",
};
const TYPE_TXT: Record<ProductType, string> = { single: "Single", bundling: "Bundling", custom: "Solusi Custom" };
export function TypeTag({ type, className }: { type: ProductType; className?: string }) {
  return <span className={cx("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold", TYPE_STYLE[type], className)}>{TYPE_TXT[type]}</span>;
}

export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx("inline-flex h-6 items-center rounded-full bg-t50 px-2.5 text-xs font-medium text-t600", className)}>{children}</span>;
}

/** Data source marker: PRIME (read-only golden record) vs CMS (editable narrative). */
export function SourceChip({ source, detail }: { source: "PRIME" | "CMS" | "DCS"; detail?: string }) {
  const prime = source !== "CMS";
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-semibold",
        prime ? "bg-s25 text-s500" : "bg-w25 text-w500",
      )}
    >
      {prime ? <Database size={12} aria-hidden /> : <FileText size={12} aria-hidden />}
      {source}
      {detail && <span className="font-normal">· {detail}</span>}
    </span>
  );
}

export function LockedHint() {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-t400">
      <Lock size={12} aria-hidden /> Terkunci · diubah di PRIME
    </span>
  );
}

export function Progress({ value, tone }: { value: number; tone?: "auto" | "primary" }) {
  const c = tone === "primary" ? "bg-p500" : value >= 100 ? "bg-g500" : value >= 75 ? "bg-w500" : "bg-p500";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-t100" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("h-full rounded-full transition-all", c)} style={{ width: `${value}%` }} />
    </div>
  );
}

export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-t500">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1">
          {i > 0 && <ChevronRight size={14} className="text-t300" aria-hidden />}
          {it.href ? (
            <Link href={it.href} className="hover:text-p500 hover:underline">
              {it.label}
            </Link>
          ) : (
            <span className="text-t400">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-t900/45 p-4" onMouseDown={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={cx("animate-fade-up flex max-h-[88vh] w-full flex-col rounded-2xl bg-white shadow-2xl outline-none", width)}
      >
        <div className="flex items-center justify-between border-b border-t100 px-6 py-4">
          <h2 className="text-base font-semibold text-t900">{title}</h2>
          <IconButton icon={X} label="Tutup" onClick={onClose} />
        </div>
        <div className="scrollbar-thin overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-t100 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange, disabled, label }: { checked: boolean; onChange?: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cx(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-p500" : "bg-t200",
      )}
    >
      <span className={cx("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

export function Empty({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-t50 text-t400">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </div>
      <p className="font-semibold text-t900">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-t500">{desc}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Abstract hero artwork per Business Portfolio (no external images). */
export function HeroArt({ color, seed = 1, className }: { color: string; seed?: number; className?: string }) {
  const pts = Array.from({ length: 14 }, (_, i) => {
    const a = (i * 137.5 + seed * 31) % 360;
    const r = 30 + ((i * 53 + seed * 17) % 60);
    return [300 + Math.cos((a * Math.PI) / 180) * r * 2.2, 110 + Math.sin((a * Math.PI) / 180) * r];
  });
  return (
    <div
      className={cx("absolute inset-0 overflow-hidden", className)}
      style={{ background: `radial-gradient(ellipse at 78% 35%, rgba(255,255,255,0.22), transparent 55%), linear-gradient(120deg, ${color} 0%, #12141d 100%)` }}
      aria-hidden
    >
      <svg
        className="absolute top-0 right-0 h-full w-[65%]"
        viewBox="0 0 600 220"
        preserveAspectRatio="xMidYMid meet"
        style={{ maskImage: "linear-gradient(90deg, transparent, #000 35%)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 35%)" }}
      >
        {pts.map((p, i) =>
          pts.slice(i + 1, i + 3).map((q, j) => (
            <line key={`${i}-${j}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#fff" strokeOpacity="0.22" strokeWidth="1" />
          )),
        )}
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={i % 4 === 0 ? 4 : 2} fill="#fff" fillOpacity={i % 4 === 0 ? 0.9 : 0.5} />
        ))}
      </svg>
    </div>
  );
}

/** Animated expand/collapse (height via grid rows + fade). Closed content is inert. */
export function Collapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cx("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
