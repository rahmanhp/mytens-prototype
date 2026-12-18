"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Bell, BookOpen, CheckCircle2, ChevronDown, Info, LogOut, PencilRuler, RotateCcw, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { CompareBar } from "./am";
import { ChatDrawer, useChat } from "./chat";
import { cx } from "./ui";

function greetingWord() {
  const h = new Date().getHours();
  if (h < 11) return "Semangat Pagi";
  if (h < 15) return "Semangat Siang";
  if (h < 18) return "Semangat Sore";
  return "Semangat Malam";
}

export function Logo({ light = true, className }: { light?: boolean; className?: string }) {
  // light = logo untuk latar gelap (sidebar, login); selain itu logo untuk latar terang (header tablet/mobile)
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={light ? "/brand/mytens-dark.png" : "/brand/mytens-light.png"}
      alt="MyTEnS"
      width={60}
      height={26}
      className={cx(light ? "h-[26px]" : "h-6", "w-auto max-w-none object-contain", className)}
    />
  );
}

function useNavItems() {
  const { role } = useStore();
  const items = [
    { href: "/katalog", label: "Produk & Solusi", icon: BookOpen, match: (p: string) => /^\/(katalog|produk|bandingkan)/.test(p) },
    { href: "/asisten", label: "Agent AI", icon: Sparkles, match: (p: string) => p.startsWith("/asisten") },
    ...(role === "po" ? [{ href: "/cms", label: "CMS Katalog", icon: PencilRuler, match: (p: string) => p.startsWith("/cms") }] : []),
  ];
  return items;
}

/** Navigasi bawah untuk mobile (sidebar hanya tampil mulai tablet lebar). */
function MobileNav() {
  const path = usePathname();
  const { role } = useStore();
  const { clear: clearChat } = useChat();
  const items = useNavItems();
  return (
    <nav aria-label="Menu utama (mobile)" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-white/10 bg-nav pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map((it) => {
        const active = it.match(path);
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={() => {
              if (it.href === "/asisten" && role === "am") clearChat();
            }}
            aria-current={active ? "page" : undefined}
            className={cx("flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-semibold", active ? "text-[#ffc94d]" : "text-white/70")}
          >
            <it.icon size={20} strokeWidth={1.8} aria-hidden />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Sidebar() {
  const path = usePathname();
  const { role } = useStore();
  const { clear: clearChat } = useChat();
  const items = useNavItems();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[120px] flex-col bg-nav md:flex">
      <div className="grid h-16 place-items-center">
        <Logo />
      </div>
      <nav className="flex flex-col" aria-label="Menu utama">
        {items.map((it) => {
          const active = it.match(path);
          return (
            <Link
              key={it.href}
              href={it.href}
              onClick={() => {
                // Menu Agent AI selalu membuka beranda Agent AI (percakapan sebelumnya tetap di riwayat).
                if (it.href === "/asisten" && role === "am") clearChat();
              }}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex flex-col items-center gap-1.5 px-2 py-4 text-center text-[12px] font-semibold",
                active ? "bg-white/10 text-[#ffc94d]" : "text-white/70 hover:bg-white/5 hover:text-white",
              )}
            >
              <it.icon size={22} strokeWidth={1.8} aria-hidden />
              {it.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

function UserMenu() {
  const { user, setRole, reset } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  if (!user) return null;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-t50" aria-expanded={open} aria-haspopup="menu">
        <span className="grid size-9 place-items-center rounded-full bg-s50 text-xs font-bold text-s500">{user.initials}</span>
        <ChevronDown size={16} className="text-t500" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="animate-fade-up absolute top-12 right-0 z-50 w-64 overflow-hidden rounded-xl border border-t100 bg-white py-1 shadow-xl">
          <div className="border-b border-t100 px-4 py-3">
            <p className="text-sm font-semibold text-t900">{user.name}</p>
            <p className="text-xs text-t500">
              {user.title} · NIK {user.nik}
            </p>
          </div>
          <button
            role="menuitem"
            onClick={() => {
              setRole(null);
              router.push("/login");
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-t700 hover:bg-t50"
          >
            <LogOut size={16} aria-hidden /> Ganti peran
          </button>
          <button
            role="menuitem"
            onClick={() => {
              reset();
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-t700 hover:bg-t50"
          >
            <RotateCcw size={16} aria-hidden /> Reset data prototipe
          </button>
        </div>
      )}
    </div>
  );
}

function NotificationBell() {
  const { notifs, markAllRead } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const unread = notifs.filter((n) => !n.read).length;
  const ICON = { success: CheckCircle2, warning: AlertTriangle, info: Info };
  const TONE = { success: "bg-g50 text-g600", warning: "bg-w50 text-w500", info: "bg-s50 text-s500" };
  return (
    <div className="relative" ref={ref}>
      <button
        aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-9 place-items-center rounded-full text-t600 hover:bg-t50"
      >
        <Bell size={18} aria-hidden />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-p500 px-1 text-[10px] font-bold text-white tabular-nums">{unread}</span>
        )}
      </button>
      {open && (
        <div role="dialog" aria-label="Notifikasi" className="animate-fade-up absolute top-12 right-0 z-50 w-[360px] overflow-hidden rounded-2xl border border-t100 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-t100 px-4 py-3">
            <p className="text-sm font-semibold text-t900">Notifikasi</p>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs font-semibold text-p500 hover:underline">
                Tandai semua dibaca
              </button>
            )}
          </div>
          {notifs.length ? (
            <ul className="scrollbar-thin max-h-[420px] divide-y divide-t100 overflow-y-auto">
              {notifs.map((n) => {
                const I = ICON[n.tone];
                return (
                  <li key={n.id}>
                    <button
                      onClick={() => {
                        setOpen(false);
                        markAllRead();
                        if (n.href) router.push(n.href);
                      }}
                      className={cx("flex w-full gap-3 px-4 py-3 text-left hover:bg-t25", !n.read && "bg-p25/40")}
                    >
                      <span className={cx("grid size-8 shrink-0 place-items-center rounded-full", TONE[n.tone])}>
                        <I size={15} aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-[13px] font-semibold text-t900">{n.title}</span>
                          {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-p500" aria-label="Belum dibaca" />}
                        </span>
                        <span className="mt-0.5 block text-xs text-t600">{n.body}</span>
                        <span className="mt-1 block text-[11px] text-t400">{n.at}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-8 text-center text-sm text-t500">Belum ada notifikasi.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div
      role="status"
      className={cx(
        "animate-fade-up fixed top-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl",
        toast.tone === "success" ? "bg-g500" : "bg-t900",
      )}
    >
      {toast.tone === "success" ? <CheckCircle2 size={18} aria-hidden /> : <Info size={18} aria-hidden />}
      {toast.text}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { ready, role, user } = useStore();
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (ready && !role) router.replace("/login");
  }, [ready, role, router]);

  if (!ready || !role || !user) return <div className="min-h-dvh bg-canvas" />;

  return (
    <div className="min-h-dvh">
      <Sidebar />
      <div className="md:pl-[120px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-t100 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 md:hidden">
              <Logo light={false} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-t900">
                {greetingWord()}, {user.name}
              </p>
              <p className="truncate text-xs text-t500">{user.title}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={cx("hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex", role === "po" ? "bg-s50 text-s500" : "bg-p50 text-p600")}>
              {role === "po" ? "Masuk sebagai Product Owner" : `Login sebagai ${user.title}`}
            </span>
            <NotificationBell />
            <UserMenu />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1280px] px-4 pt-5 pb-36 sm:px-6 sm:pt-6 md:pb-28">{children}</main>
      </div>
      {!/^\/(bandingkan|asisten)/.test(path) && <CompareBar />}
      <MobileNav />
      <ChatDrawer />
      <Toast />
    </div>
  );
}
