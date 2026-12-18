import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import AsistenPage from "@/app/(app)/asisten/page";
import CmsHome from "@/app/(app)/cms/page";
import CmsEdit from "@/app/(app)/cms/[id]/page";
import KatalogPage from "@/app/(app)/katalog/page";
import { nav } from "./setup";
import { renderAs } from "./utils";

describe("Product Owner", () => {
  it("pohon taksonomi dimulai dari L0 Business Pillar", async () => {
    renderAs("po", <KatalogPage />);
    expect(await screen.findByText("Cari dan telusuri Business Pillar sampai varian produk.")).toBeInTheDocument();
    expect(screen.getByText("Masuk sebagai Product Owner")).toBeInTheDocument();
    for (const l0 of ["B2B ICT", "Digital Infrastructure", "International Business", "B2C", "Others"])
      expect(screen.getAllByRole("link", { name: new RegExp(`^L0 ?${l0} ?\\d+ produk`) }).length).toBe(1);
    expect(screen.getByRole("link", { name: /B2B Astinet/ })).toHaveTextContent("Dikembalikan · 93%");
    await userEvent.click(screen.getByRole("tab", { name: /^B2C/ }));
    expect(screen.queryByRole("link", { name: /^L0 ?B2B ICT/ })).not.toBeInTheDocument();
  });

  it("CMS: tab L0 dan hasil pencarian kosong", async () => {
    renderAs("po", <CmsHome />);
    expect(await screen.findByRole("tab", { name: /L0 · Business Pillar\s*5/ })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Cari"), "tidak-ada-produk-ini");
    expect(screen.getByText("Item Tidak Ditemukan")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Reset Pencarian" }));
    expect(screen.queryByText("Item Tidak Ditemukan")).not.toBeInTheDocument();
  });

  it("CMS: ubah → validasi → konfirmasi → menunggu review → notifikasi", async () => {
    const user = userEvent.setup();
    nav.params = { id: "l4-b2b-astinet" };
    renderAs("po", <CmsEdit />);
    expect(await screen.findByRole("heading", { name: "Ubah Product Variant" })).toBeInTheDocument();

    // validasi: Kontak PIC masih kosong
    await user.click(screen.getByRole("button", { name: "Ajukan" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Pengajuan belum bisa dikirim");
    expect(screen.getByRole("alert")).toHaveTextContent("Kontak PIC");

    // lengkapi lalu ajukan
    await user.click(screen.getByRole("button", { name: /Tambah PIC/ }));
    await user.type(screen.getByLabelText("Nama"), "Dina Kartika");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ajukan" }));
    const dlg = screen.getByRole("dialog", { name: "Ajukan Perubahan" });
    expect(dlg).toHaveTextContent("Approver Catalog Management");
    await user.click(within(dlg).getByRole("button", { name: "Kirim Pengajuan" }));

    // menunggu review: form dan tombol dikunci
    expect(await screen.findByText(/Menunggu review Approver Catalog Management/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menunggu Review" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Simpan sebagai Draft" })).toBeDisabled();

    // disetujui → notifikasi
    await user.click(screen.getByRole("button", { name: "Simulasikan disetujui" }));
    await user.click(screen.getByRole("button", { name: /Notifikasi, \d+ belum dibaca/ }));
    const panel = screen.getByRole("dialog", { name: "Notifikasi" });
    expect(within(panel).getByText("B2B Astinet disetujui")).toBeInTheDocument();
    expect(within(panel).getByText("B2B Astinet menunggu review")).toBeInTheDocument();
  });

  it("CMS: konfirmasi sebelum meninggalkan halaman dengan perubahan", async () => {
    const user = userEvent.setup();
    nav.params = { id: "l4-b2b-astinet" };
    renderAs("po", <CmsEdit />);
    const desc = await screen.findByRole("textbox", { name: /Deskripsi Produk/ });
    await user.type(desc, " Tambahan.");
    await user.click(within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole("link", { name: "CMS Katalog" }));
    const dlg = screen.getByRole("dialog", { name: "Konfirmasi Perubahan?" });
    expect(dlg).toHaveTextContent("Deskripsi Produk");
    expect(nav.push).not.toHaveBeenCalled();
    await user.click(within(dlg).getByRole("button", { name: "Tetap di Halaman Ini" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Agent AI: tombol kembali dan riwayat percakapan", async () => {
    const user = userEvent.setup();
    renderAs("po", <AsistenPage />);
    expect(await screen.findByRole("button", { name: "Kembali" })).toBeInTheDocument();
    const hist = screen.getByRole("navigation", { name: "Riwayat percakapan" });
    const item = within(hist).getByRole("button", { name: /Kelengkapan B2B Astinet/ });
    await waitFor(() => expect(item).toBeEnabled());
    await user.click(item);
    expect(await screen.findByText("Bantu isi Kontak PIC")).toBeInTheDocument();
  });
});
