import { describe, expect, it } from "vitest";
import { buildBase, cardPrice } from "@/lib/catalog";
import { suiteEstimate } from "@/lib/agent";

describe("Data Taxonomy 3.0", () => {
  const all = Object.values(buildBase());
  const count = (l: string) => all.filter((e) => e.level === l).length;

  it("jumlah item per level sesuai Excel (View Agt)", () => {
    expect([count("l0"), count("l1"), count("l2"), count("l3"), count("l4")]).toEqual([5, 15, 34, 149, 227]);
  });

  it("jumlah L4 per Business Pillar", () => {
    const by = (id: string) => all.filter((e) => e.level === "l4" && e.pillar === id).length;
    expect(by("l0-b2b-ict")).toBe(67);
    expect(by("l0-digital-infrastructure")).toBe(70);
    expect(by("l0-international-business")).toBe(34);
    expect(by("l0-b2c")).toBe(19);
    expect(by("l0-others")).toBe(37);
  });

  it("setiap produk punya kartu dengan harga atau 'Sesuai lingkup proyek'", () => {
    for (const e of all.filter((x) => x.level === "l4")) {
      expect(e.card?.desc).toBeTruthy();
      expect(cardPrice(e).value).toBeTruthy();
    }
  });

  it("simulasi jaringan bank 1 pusat + 25 cabang", () => {
    const est = suiteEstimate(1, 25, 36, true);
    expect(est.monthly).toBe(82_500_000);
    expect(est.monthlyNet).toBe(75_900_000);
  });
});
