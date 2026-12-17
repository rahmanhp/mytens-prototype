import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

/** Router tiruan: halaman dirender langsung, navigasi dicatat. */
export const nav = {
  push: vi.fn(),
  replace: vi.fn(),
  pathname: "/katalog",
  params: {} as Record<string, string>,
  search: new URLSearchParams(),
};
(globalThis as unknown as { __nav: typeof nav }).__nav = nav;

vi.mock("next/navigation", () => {
  const n = (globalThis as unknown as { __nav: typeof nav }).__nav;
  return {
    useRouter: () => ({ push: n.push, replace: n.replace, back: vi.fn(), prefetch: vi.fn(), refresh: vi.fn() }),
    usePathname: () => n.pathname,
    useParams: () => n.params,
    useSearchParams: () => n.search,
  };
});

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        rest.onClick?.(e);
        if (!e.defaultPrevented) {
          e.preventDefault();
          nav.push(href);
        }
      }}
    >
      {children}
    </a>
  ),
}));

// jsdom belum punya API ini
Element.prototype.scrollIntoView = vi.fn();
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });

afterEach(() => {
  cleanup();
  localStorage.clear();
  nav.push.mockClear();
  nav.replace.mockClear();
  nav.params = {};
  nav.pathname = "/katalog";
  nav.search = new URLSearchParams();
});
