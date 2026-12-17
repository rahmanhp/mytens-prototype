import { render } from "@testing-library/react";
import { Providers } from "@/app/providers";
import { Shell } from "@/components/shell";
import type { Role } from "@/lib/types";

/** Render satu halaman di dalam provider + shell, dengan peran yang sudah login. */
export function renderAs(role: Role | null, ui: React.ReactNode, extra: Record<string, unknown> = {}) {
  localStorage.setItem("mytens-proto-v2", JSON.stringify({ role, overrides: {}, drafts: {}, compare: [], ...extra }));
  return render(
    <Providers>
      {role ? <Shell>{ui}</Shell> : ui}
    </Providers>,
  );
}

export const AI_WAIT = { timeout: 6000 };
