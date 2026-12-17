import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import AsistenPage from "@/app/(app)/asisten/page";
import BandingkanPage from "@/app/(app)/bandingkan/page";
import KatalogPage from "@/app/(app)/katalog/page";
import { nav } from "./setup";
import { AI_WAIT, renderAs } from "./utils";

const greeted = () => screen.findByText(/Ceritakan kebutuhan pelanggan kamu/, {}, AI_WAIT);
const pdf = () => new File(["%PDF RFP"], "RFP_Jaringan_Bank_Daerah_Nusantara_2027.pdf", { type: "application/pdf" });

describe("Account Manager · Agent AI", () => {
  it("beranda meneruskan pertanyaan ke Agent AI", async () => {
    renderAs("am", <KatalogPage />);
    await userEvent.type(await screen.findByLabelText("Ceritakan kebutuhan pelanggan"), "Bank 25 cabang sering putus");
    const form = screen.getByLabelText("Ceritakan kebutuhan pelanggan").closest("form")!;
    await userEvent.click(within(form).getByRole("button", { name: /Tanya Agent AI/ }));
    expect(nav.push).toHaveBeenCalledWith("/asisten");
  });

  it("upload RFP → rekomendasi → perbandingan → simulasi harga → ringkasan", async () => {
    const user = userEvent.setup();
    renderAs("am", <AsistenPage />);
    await greeted();
    await user.upload(await screen.findByTestId("chat-file"), pdf());
    await user.click(screen.getByRole("button", { name: "Kirim" }));

    expect(await screen.findByText(/^Ringkasan RFP/, { selector: "p" }, AI_WAIT)).toBeInTheDocument();
    expect(screen.getAllByText("Bank Daerah Nusantara").length).toBeGreaterThan(0);

    await user.click(await screen.findByRole("button", { name: /Sebagian cabang masih pakai broadband/ }, AI_WAIT));
    expect(await screen.findByText("Perbandingan untuk kebutuhan pelanggan:", {}, AI_WAIT)).toBeInTheDocument();
    expect(screen.getByText("Paling cocok")).toBeInTheDocument();
    expect(screen.getAllByText("± Rp 71,5 jt/bulan").length).toBeGreaterThan(0);
    expect(JSON.parse(localStorage.getItem("mytens-proto-v2")!).compare).toEqual([
      "l4-b2b-managed-sdwan-service",
      "l4-b2b-vpn-ip",
      "l4-b2b-metro-ethernet-e-line",
    ]);

    await user.click(screen.getByRole("button", { name: "Simulasikan harga SD-WAN untuk 26 lokasi" }));
    expect(await screen.findByText("Rp 75.900.000", {}, AI_WAIT)).toBeInTheDocument();

    await user.click(await screen.findByRole("button", { name: "Buat ringkasan untuk pelanggan" }, AI_WAIT));
    expect(await screen.findByText("Ringkasan solusi untuk Bank Daerah Nusantara", {}, AI_WAIT)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kirim ke pelanggan" }));
    expect(screen.getByRole("button", { name: "Terkirim ke pelanggan" })).toBeDisabled();
  });

  it("halaman bandingkan memakai konteks Bank Daerah Nusantara", async () => {
    nav.search = new URLSearchParams("ctx=bank");
    nav.pathname = "/bandingkan";
    renderAs("am", <BandingkanPage />, { compare: ["l4-b2b-managed-sdwan-service", "l4-b2b-vpn-ip", "l4-b2b-metro-ethernet-e-line"] });
    expect(await screen.findByText(/jaringan 26 lokasi Bank Daerah Nusantara/)).toBeInTheDocument();
    const table = screen.getByRole("table");
    expect(within(table).getByText("Estimasi 26 lokasi")).toBeInTheDocument();
    expect(within(table).getByText("± Rp 91 jt/bulan")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "Tampilkan perbedaan saja" }));
    expect(within(table).queryByText("Jangkauan")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Hapus B2B Metro Ethernet E-LINE/ }));
    expect(within(screen.getByRole("table")).queryByText("B2B Metro Ethernet E-LINE")).not.toBeInTheDocument();
  });

  it("negatif: dokumen buram dan ZIP terlalu besar tidak terbaca", async () => {
    const user = userEvent.setup();
    renderAs("am", <AsistenPage />);
    await greeted();
    const zip = new File(["zip"], "Lampiran_Teknis.zip", { type: "application/zip" });
    Object.defineProperty(zip, "size", { value: 34 * 1024 * 1024 });
    await user.upload(await screen.findByTestId("chat-file"), [new File(["img"], "Scan_RFP_halaman_1-18.jpg", { type: "image/jpeg" }), zip]);
    await user.click(screen.getByRole("button", { name: "Kirim" }));
    expect(await screen.findByText("Maaf, dua dokumen ini belum bisa aku baca:", {}, AI_WAIT)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Unggah ulang" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ceritakan tanpa dokumen" })).toBeInTheDocument();
  });

  it("negatif: belum ada produk yang cocok → diteruskan ke Solution Architect", async () => {
    const user = userEvent.setup();
    renderAs("am", <AsistenPage />);
    await greeted();
    await user.type(await screen.findByLabelText("Pesan untuk Agent AI"), "Pelanggan saya rumah sakit swasta, butuh antrean pasien terhubung BPJS dan notifikasi WhatsApp");
    await user.click(screen.getByRole("button", { name: "Kirim" }));
    expect(await screen.findByText("Saranku: ajukan sebagai Solusi Custom", {}, AI_WAIT)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kirim ke Solution Architect" }));
    expect(await screen.findByText(/SA-2612-0418/, {}, AI_WAIT)).toBeInTheDocument();
  });
});
