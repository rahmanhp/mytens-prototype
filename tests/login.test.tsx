import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import LoginPage from "@/app/login/page";
import { nav } from "./setup";
import { renderAs } from "./utils";

describe("Login peran", () => {
  it("menampilkan copy terbaru untuk Product Owner", () => {
    renderAs(null, <LoginPage />);
    expect(screen.getByRole("heading", { name: "Masuk ke Prototype" })).toBeInTheDocument();
    expect(screen.getByText("Satu katalog untuk semua produk Telkom dari portofolio sampai varian.")).toBeInTheDocument();
    expect(screen.getByText("Kelola konten L0–L4 melalui CMS")).toBeInTheDocument();
    expect(screen.getByText("Diskusi kelengkapan data dengan Agent AI")).toBeInTheDocument();
    expect(screen.getByText("Ajukan perubahan ke Approver")).toBeInTheDocument();
    expect(screen.getByText("Masuk tanpa password dan ganti peran kapanpun sesuai kebutuhan melalui menu profil.")).toBeInTheDocument();
  });

  it("masuk sebagai Account Manager", async () => {
    renderAs(null, <LoginPage />);
    await userEvent.click(screen.getByRole("button", { name: /Masuk sebagai Account Manager/ }));
    expect(nav.push).toHaveBeenCalledWith("/katalog");
    expect(JSON.parse(localStorage.getItem("mytens-proto-v2")!).role).toBe("am");
  });

  it("masuk sebagai Product Owner", async () => {
    renderAs(null, <LoginPage />);
    await userEvent.click(screen.getByText("Product Owner"));
    await userEvent.click(screen.getByRole("button", { name: /Masuk sebagai Product Owner/ }));
    expect(nav.push).toHaveBeenCalledWith("/katalog");
    expect(JSON.parse(localStorage.getItem("mytens-proto-v2")!).role).toBe("po");
  });
});
