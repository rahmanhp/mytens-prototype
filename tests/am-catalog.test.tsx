import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import KatalogPage from "@/app/(app)/katalog/page";
import LevelPage from "@/app/(app)/katalog/[level]/[id]/page";
import SemuaProdukPage from "@/app/(app)/katalog/semua/page";
import ProductPage from "@/app/(app)/produk/[id]/page";
import { nav } from "./setup";
import { renderAs } from "./utils";

describe("Account Manager · katalog", () => {
  it("beranda: Agent AI, 15 kategori L1 dari 5 Business Pillar, dan produk populer", async () => {
    renderAs("am", <KatalogPage />);
    expect(await screen.findByText("Ceritakan kebutuhan pelanggan, Agent AI bantu solusikan")).toBeInTheDocument();
    expect(screen.getByText("227 produk")).toBeInTheDocument();
    expect(screen.getByText("15 kategori dari 5 Business Pillar")).toBeInTheDocument();
    expect(screen.queryByText(/Taxonomy 3\.0|L0: /)).not.toBeInTheDocument();
    expect(screen.queryByText(/Belum ketemu\?/)).not.toBeInTheDocument();
    const tabs = screen.getByRole("tablist", { name: "Business Pillar" });
    expect(within(tabs).getAllByRole("tab")).toHaveLength(6);
    expect(screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.startsWith("/katalog/l1/"))).toHaveLength(15);
    await userEvent.click(within(tabs).getByRole("tab", { name: /B2B ICT/ }));
    expect(screen.getAllByRole("link").filter((a) => a.getAttribute("href")?.startsWith("/katalog/l1/"))).toHaveLength(3);
    expect(screen.getAllByTestId("product-card")).toHaveLength(8);
    // setiap produk punya logo merek
    expect(document.querySelector('img[data-brand="astinet"]')).toBeInTheDocument();
  });

  it("beranda: ganti tampilan grid ke list", async () => {
    renderAs("am", <KatalogPage />);
    await screen.findByText("Produk paling sering ditawarkan oleh AM");
    await userEvent.click(screen.getByRole("button", { name: "List" }));
    expect(screen.getAllByTestId("product-row")).toHaveLength(8);
    expect(screen.queryByTestId("product-card")).not.toBeInTheDocument();
  });

  it("semua produk: cari, filter Business Pillar, list, dan hasil kosong", async () => {
    renderAs("am", <SemuaProdukPage />);
    expect(await screen.findByText("Menampilkan 227 produk")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: /B2C/ }));
    expect(screen.getByText("Menampilkan 19 produk")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await userEvent.type(screen.getByLabelText("Cari produk"), "astinet");
    expect(screen.getByText(/Menampilkan \d+ produk/).textContent).toMatch(/Menampilkan [1-9]/);
    await userEvent.click(screen.getByRole("button", { name: "List" }));
    expect(screen.getAllByTestId("product-row")[0]).toHaveTextContent("B2B Astinet");
    await userEvent.clear(screen.getByLabelText("Cari produk"));
    await userEvent.type(screen.getByLabelText("Cari produk"), "kulkas pintar");
    expect(screen.getByText("Produk tidak ditemukan")).toBeInTheDocument();
    expect(screen.getByText(/Agent AI bisa menyarankan Solusi Custom/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(screen.getByText("Menampilkan 227 produk")).toBeInTheDocument();
  });

  it("kategori L1: Konektivitas Perusahaan dengan 37 produk dan filter sub-kategori", async () => {
    nav.params = { level: "l1", id: "l1-enterprise-connectivity" };
    renderAs("am", <LevelPage />);
    expect(await screen.findByRole("heading", { name: /Konektivitas Perusahaan/ })).toBeInTheDocument();
    expect(screen.getByText("Menampilkan 37 produk")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: /Enterprise Internet/ }));
    expect(screen.getByText("Menampilkan 9 produk")).toBeInTheDocument();
  });

  it("detail produk: B2B Astinet dari sudut pandang pelanggan + simulasi harga", async () => {
    nav.params = { id: "l4-b2b-astinet" };
    renderAs("am", <ProductPage />);
    expect(await screen.findByRole("heading", { name: "B2B Astinet" })).toBeInTheDocument();
    expect(screen.getByText("Masalah yang diselesaikan")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /50 Mbps/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Info internal (khusus AM)")).toBeInTheDocument();
    expect(screen.getByText("Tawarkan Juga Produk Lainnya")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Simulasikan harga" }));
    const dlg = screen.getByRole("dialog", { name: /Simulasi harga/ });
    expect(within(dlg).getByText("Estimasi per bulan")).toBeInTheDocument();
  });
});
