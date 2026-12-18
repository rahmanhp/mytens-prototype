from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak

NAVY = colors.HexColor("#1d2b6b"); GREY = colors.HexColor("#667085"); LINE = colors.HexColor("#d0d5dd"); BG = colors.HexColor("#f2f4f7")
H1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=20, leading=25, textColor=NAVY, spaceAfter=8)
H2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=13, leading=17, textColor=NAVY, spaceBefore=10, spaceAfter=6)
P = ParagraphStyle("p", fontName="Helvetica", fontSize=10.5, leading=15, textColor=colors.HexColor("#1d2939"), spaceAfter=6)
S = ParagraphStyle("s", parent=P, fontSize=9, leading=12, textColor=GREY)
B = ParagraphStyle("b", parent=P, leftIndent=12, bulletIndent=2)

def table(rows, widths, head=True):
    t = Table(rows, colWidths=widths, hAlign="LEFT")
    st = [("FONT", (0, 0), (-1, -1), "Helvetica", 9.5), ("VALIGN", (0, 0), (-1, -1), "TOP"),
          ("GRID", (0, 0), (-1, -1), 0.5, LINE), ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]
    if head: st += [("BACKGROUND", (0, 0), (-1, 0), BG), ("FONT", (0, 0), (-1, 0), "Helvetica-Bold", 9.5)]
    t.setStyle(TableStyle(st)); return t

def build(path, title, footer, story):
    def deco(c, d):
        c.saveState(); c.setFont("Helvetica", 8); c.setFillColor(GREY)
        c.drawString(20*mm, 12*mm, footer); c.drawRightString(190*mm, 12*mm, f"Halaman {d.page}")
        c.setFillColor(colors.HexColor("#c72037")); c.drawString(20*mm, 285*mm, "CONTOH FIKTIF - hanya untuk demo prototipe MyTEnS")
        c.restoreState()
    doc = BaseDocTemplate(path, pagesize=A4, title=title, author="Demo prototipe MyTEnS", leftMargin=20*mm, rightMargin=20*mm, topMargin=22*mm, bottomMargin=20*mm)
    doc.addPageTemplates([PageTemplate(frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height)], onPage=deco)])
    doc.build(story)

# ---------------- RFP ----------------
p = []
p += [Spacer(1, 40*mm), Paragraph("BANK DAERAH NUSANTARA", ParagraphStyle("k", parent=S, fontSize=11, textColor=NAVY, fontName="Helvetica-Bold")),
      Paragraph("Request for Proposal (RFP)<br/>Modernisasi Jaringan Kantor Pusat dan Cabang", ParagraphStyle("t", parent=H1, fontSize=24, leading=30)),
      Spacer(1, 6*mm),
      table([["Nomor", "RFP/BDN/TI/2026/014"], ["Tanggal terbit", "2 Desember 2026"], ["Unit penerbit", "Divisi Teknologi Informasi, Kantor Pusat Makassar"],
             ["Batas pengajuan proposal", "9 Januari 2027, 17.00 WITA"], ["Kontak", "Andi Pratama - Kepala Infrastruktur TI (andi.pratama@bdn.example)"]], [55*mm, 115*mm], head=False),
      Spacer(1, 10*mm), Paragraph("Dokumen ini berisi kebutuhan jaringan Bank Daerah Nusantara untuk 1 kantor pusat dan 25 kantor cabang. Calon mitra diminta mengajukan solusi teknis dan penawaran harga sesuai ketentuan di halaman 5.", P),
      PageBreak()]
p += [Paragraph("1. Latar belakang dan ruang lingkup", H2),
      Paragraph("Bank Daerah Nusantara melayani nasabah ritel dan UMKM di 4 provinsi. Seluruh transaksi cabang (core banking, ATM, dan layanan teller) bergantung pada koneksi ke kantor pusat di Makassar.", P),
      Paragraph("Ruang lingkup pekerjaan mencakup koneksi seluruh lokasi berikut:", P),
      table([["Wilayah", "Jumlah lokasi", "Keterangan"], ["Kantor pusat Makassar", "1", "Data center utama dan aplikasi core banking"],
             ["Sulawesi Selatan", "12 cabang", "Termasuk 4 cabang di luar kota besar"], ["Sulawesi Barat", "5 cabang", ""], ["Sulawesi Tenggara", "5 cabang", ""],
             ["Sulawesi Tengah", "3 cabang", "2 lokasi belum terjangkau fiber"], ["Total", "26 lokasi", "1 kantor pusat + 25 cabang"]], [55*mm, 35*mm, 80*mm]),
      Spacer(1, 4*mm), Paragraph("Saat ini sebagian besar cabang memakai internet broadband biasa tanpa jalur cadangan.", P),
      PageBreak()]
p += [Paragraph("2. Masalah yang dihadapi", H2),
      Paragraph("&bull; Link cabang sering putus, rata-rata 6 kali per bulan per cabang, sehingga transaksi teller berhenti.", B),
      Paragraph("&bull; Belum ada jalur cadangan otomatis; pemulihan bergantung pada teknisi di lokasi.", B),
      Paragraph("&bull; Website layanan nasabah terkena serangan DDoS pada Agustus 2026 dan tidak dapat diakses selama 5 jam.", B),
      Paragraph("&bull; Tim TI pusat (6 orang) kesulitan memantau 25 cabang karena perangkat dikelola terpisah.", B),
      Paragraph("3. Kebutuhan teknis", H2),
      table([["No", "Kebutuhan", "Wajib/Opsional"], ["3.1", "Ketersediaan layanan (SLA) minimal 99,5% per lokasi per bulan", "Wajib"],
             ["3.2", "Perpindahan otomatis ke jalur cadangan saat link utama putus", "Wajib"],
             ["3.3", "Seluruh lokasi dikelola dan dipantau terpusat dari satu dasbor", "Wajib"],
             ["3.4", "Internet dedicated untuk kantor pusat dan perlindungan DDoS untuk website", "Wajib"],
             ["3.5", "Laporan performa bulanan per cabang", "Opsional"]], [15*mm, 125*mm, 30*mm]),
      PageBreak()]
p += [Paragraph("4. Jadwal pelaksanaan", H2),
      table([["Tahap", "Waktu"], ["Pengajuan proposal", "s.d. 9 Januari 2027"], ["Presentasi dan klarifikasi", "Minggu ke-3 Januari 2027"],
             ["Penetapan mitra", "Februari 2027"], ["Instalasi bertahap 26 lokasi", "Maret - Mei 2027"], ["Go-live seluruh lokasi", "Kuartal 2 (Q2) 2027"]], [90*mm, 80*mm]),
      Spacer(1, 4*mm), Paragraph("Instalasi diharapkan tidak mengganggu jam operasional cabang (08.00 - 15.00 waktu setempat).", P),
      PageBreak()]
p += [Paragraph("5. Anggaran dan ketentuan proposal", H2),
      Paragraph("Perkiraan anggaran: <b>± Rp 120 juta per bulan untuk seluruh lokasi</b>, belum termasuk PPN, dengan masa kontrak 36 bulan.", P),
      Paragraph("Proposal minimal memuat:", P),
      Paragraph("&bull; Desain solusi dan produk yang diusulkan untuk kantor pusat dan cabang", B),
      Paragraph("&bull; Rincian biaya bulanan dan biaya instalasi per lokasi", B),
      Paragraph("&bull; Komitmen SLA dan mekanisme kompensasi", B),
      Paragraph("&bull; Rencana migrasi dan jadwal instalasi", B),
      Spacer(1, 6*mm), Paragraph("Proposal dikirim ke andi.pratama@bdn.example paling lambat 9 Januari 2027.", P),
      Spacer(1, 10*mm), Paragraph("Bank Daerah Nusantara, nomor RFP, alamat email, dan semua angka di dokumen ini adalah fiktif untuk keperluan demo.", S)]
build("RFP_Jaringan_Bank_Daerah_Nusantara_2027.pdf", "RFP Modernisasi Jaringan - Bank Daerah Nusantara (contoh fiktif)", "RFP/BDN/TI/2026/014 - Bank Daerah Nusantara", p)

# ---------------- Tagihan ----------------
rp = lambda n: "Rp " + f"{n:,.0f}".replace(",", ".")
sites = ["Gudang pusat Surabaya"] + [f"Gudang {k}" for k in ["Sidoarjo", "Gresik", "Mojokerto", "Pasuruan", "Malang", "Kediri", "Madiun", "Jember", "Banyuwangi", "Probolinggo", "Tuban", "Bojonegoro"]]
sub = 4_150_000 * 13; ppn = round(sub * 0.11); comp = 3 * 350_000
t = []
t += [Paragraph("NUSANET BISNIS", ParagraphStyle("k", parent=S, fontSize=11, textColor=NAVY, fontName="Helvetica-Bold")),
      Paragraph("Tagihan Layanan Internet Bisnis", H1),
      table([["Pelanggan", "PT Sinar Logistik"], ["Alamat", "Jl. Raya Margomulyo 88, Surabaya"], ["Nomor tagihan", "INV/NNB/2026/11/04471"],
             ["Periode", "1 - 30 November 2026"], ["Jatuh tempo", "15 Desember 2026"], ["Nomor kontrak", "KTR/NNB/SL/2024/019 (berakhir 31 Januari 2027)"]], [45*mm, 125*mm], head=False),
      Paragraph("Ringkasan", H2),
      table([["Uraian", "Jumlah"], ["Broadband Bisnis 100 Mbps (bandwidth bersama) x 13 lokasi @ " + rp(4_150_000), rp(sub)],
             ["Kompensasi gangguan (3 kejadian, Sep - Nov 2026)", "- " + rp(comp)], ["Subtotal", rp(sub - comp)], ["PPN 11%", rp(round((sub - comp) * 0.11))],
             ["Total tagihan", rp(round((sub - comp) * 1.11))]], [125*mm, 45*mm]),
      Spacer(1, 4*mm), Paragraph("Layanan broadband bisnis tidak termasuk jaminan SLA. Kompensasi gangguan diberikan sesuai kebijakan penyedia.", S),
      PageBreak()]
t += [Paragraph("Rincian per lokasi", H2),
      table([["No", "Lokasi", "Layanan", "Biaya/bulan"]] + [[str(i + 1), s, "Broadband 100 Mbps", rp(4_150_000)] for i, s in enumerate(sites)], [12*mm, 70*mm, 50*mm, 38*mm]),
      Paragraph("Catatan gangguan", H2),
      table([["Tanggal", "Lokasi", "Durasi", "Penyebab"], ["14 Sep 2026", "Gudang Malang", "7 jam", "Gangguan jaringan penyedia"],
             ["3 Okt 2026", "Gudang pusat Surabaya", "4 jam", "Perangkat akses rusak"], ["21 Nov 2026", "Gudang Jember", "9 jam", "Kabel terputus"]], [30*mm, 55*mm, 25*mm, 60*mm]),
      Spacer(1, 6*mm), Paragraph("NusaNet Bisnis, PT Sinar Logistik, nomor tagihan, dan semua angka di dokumen ini adalah fiktif untuk keperluan demo.", S)]
build("Tagihan_Internet_PT_Sinar_Logistik_Nov2026.pdf", "Tagihan internet PT Sinar Logistik Nov 2026 (contoh fiktif)", "INV/NNB/2026/11/04471 - NusaNet Bisnis", t)
print(sub, sub - comp)
