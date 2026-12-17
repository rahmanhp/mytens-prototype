import type { PriceModel, Values } from "@/lib/types";

/** Hand-written CMS content for the main demo path (Astinet family). Everything else is generated. */

export const L1_CONTENT: Record<string, Values> = {
  "l1-enterprise-connectivity": {
    tagline: "Semua yang dibutuhkan kantor untuk tetap terhubung",
    description:
      "Internet, jaringan antar cabang, telepon dan call center, sampai perangkat kantor untuk perusahaan, instansi, dan BUMN — dari satu kantor sampai ribuan cabang.",
    customerNeeds: ["Internet stabil untuk transaksi", "Hubungkan kantor cabang", "Telepon & call center", "Perangkat kantor terkelola"],
  },
};

export const L2_CONTENT: Record<string, Values> = {
  "l2-enterprise-internet": {
    useCases: [
      "Kantor pusat bank butuh internet simetris untuk core banking dan aplikasi cloud",
      "Kampus dengan ribuan pengguna di jam sibuk",
      "Server aplikasi publik yang butuh IP statis",
    ],
    segments: ["DGS", "DSS", "DPS", "RBS"],
  },
  "l2-datacom-nms": {
    useCases: [
      "Menghubungkan 25+ cabang ke kantor pusat dengan SD-WAN",
      "Jaringan privat antar data center",
      "Koneksi antar gedung dalam satu kota dengan Metro Ethernet",
    ],
    segments: ["DGS", "DSS", "DPS"],
  },
};

export const L3_CONTENT: Record<string, Values> = {
  "l3-fixed-dedicated-internet": {
    summary:
      "Astinet adalah keluarga layanan internet dedicated Telkom dengan rasio 1:1 (simetris) ke arah internet domestik dan global. Tersedia dari varian Lite untuk cabang kecil sampai Premium untuk kantor pusat dan data center.",
    valueProps: [
      "Bandwidth dedicated simetris 1:1, tidak dibagi dengan pelanggan lain",
      "Backbone nasional milik Telkom dengan akses IIX dan internasional",
      "SLA availability hingga 99,7% dengan restitusi",
    ],
    painPoints: [
      "Internet kantor melambat di jam sibuk karena layanan shared",
      "Butuh IP publik statis untuk server, VPN, atau CCTV",
      "Downtime langsung berdampak ke transaksi dan layanan pelanggan",
    ],
    variantGuide:
      "Astinet Lite untuk cabang ≤ 20 Mbps. Astinet (standar) untuk kantor menengah 20–500 Mbps. Astinet Premium untuk kantor pusat atau data center yang butuh SLA 99,7%. Pilih Beda Bandwidth bila kebutuhan domestik dan internasional berbeda, dan Burstable bila trafik naik-turun musiman.",
    faq: [
      { q: "Apa beda Astinet dengan HSI Bisnis?", a: "Astinet dedicated 1:1 dengan SLA; HSI Bisnis broadband shared tanpa jaminan bandwidth." },
      { q: "Berapa lama instalasi?", a: "Umumnya 7–14 hari kerja setelah order disetujui, tergantung ketersediaan jaringan akses." },
    ],
    materials: [
      { name: "Astinet Product Overview 2026.pdf", type: "PDF", size: "3,4 MB" },
      { name: "Astinet Battlecard vs Kompetitor.pdf", type: "PDF", size: "860 KB" },
    ],
  },
};

const ASTINET_SPECS = [
  "Kecepatan: 10 Mbps – 10 Gbps",
  "Rasio bandwidth: 1:1 dedicated simetris",
  "Media akses: Fiber optik (FO), alternatif radio",
  "Interface: Ethernet RJ-45 / Optical SFP",
  "IP publik: /30 standar, opsi tambahan /29",
  "Perangkat: CPE router disediakan Telkom",
];

export const L4_CONTENT: Record<string, Values> = {
  "l4-b2b-astinet": {
    priceHint: "Paket 10 Mbps · biaya pasang Rp 2.500.000 (sekali bayar) · kontrak minimal 12 bulan",
    summary:
      "Astinet adalah layanan dedicated high-end broadband internet access ke arah global internet dan domestik dengan kualitas simetris (upload = download), untuk perusahaan yang membutuhkan koneksi stabil, aman, dan berkelanjutan.",
    keywords: ["Astinet", "internet dedicated", "internet korporat", "dedicated internet", "internet simetris"],
    segments: ["DGS", "DSS", "DPS", "RBS"],
    valueProps: [
      "Guaranteed uninterrupted service dengan backbone nasional milik Telkom",
      "Bandwidth dedicated simetris tanpa sharing",
      "Satu kontrak, satu layanan, satu pintu dukungan untuk seluruh lokasi",
    ],
    painPoints: [
      "Koneksi kantor lambat di jam sibuk karena internet shared",
      "Butuh IP publik statis untuk server dan VPN",
      "Gangguan internet menghentikan transaksi dan layanan",
    ],
    features: [
      "Astinet Beda Bandwidth: bandwidth berbeda untuk jalur global dan domestik",
      "Monitoring trafik dan performa real-time melalui portal pelanggan",
      "Layanan IP Address publik (IPv4/IPv6)",
      "Customer Service dan Network Operation Center 24×7",
    ],
    benefitsCustomer: ["Jangkauan layanan di seluruh Indonesia", "Koneksi stabil dengan bandwidth dedicated", "Dukungan teknis 24×7 dengan jaminan SLA"],
    usp: [
      "Bandwidth dedicated (bukan shared) sehingga performa konsisten di jam sibuk",
      "SLA dengan restitusi bila target tidak terpenuhi",
      "Jaringan nasional dan koneksi langsung ke jalur global dan domestik",
    ],
    targetMarket: "Industri perbankan, manufaktur, pemerintahan, pendidikan, dan retail skala enterprise. Pengambil keputusan: Div IT, CIO, Network Manager.",
    specs: ASTINET_SPECS,
    sla: "Availability 99,5% per bulan · MTTR 4 jam",
    tkdnValue: 42.15,
    tkdnBmp: 15,
    tkdnCert: "0213/SJ-IND.8/TKDN/3/2025",
    tkdnValid: "18 Mar 2028",
    promo: "Diskon 15% biaya bulanan 3 bulan pertama untuk pelanggan baru segmen DSS, berlaku s.d. 31 Des 2026.",
    terms: ["Kontrak minimal 12 bulan", "Harga belum termasuk PPN 11%", "Biaya instalasi dibayar sekali di awal"],
    materials: [
      { name: "Brosur B2B Astinet 2027.pdf", type: "PDF", size: "1,8 MB" },
      { name: "Pricelist B2B Astinet.xlsx", type: "XLSX", size: "220 KB" },
      { name: "Studi kasus: Bank Daerah X.pdf", type: "PDF", size: "2,1 MB" },
    ],
    faq: [
      { q: "Apa beda Astinet dengan internet broadband biasa?", a: "Bandwidth Astinet tidak dibagi (1:1) dan dijamin SLA, sedangkan broadband berbagi kapasitas dengan pengguna lain." },
      { q: "Berapa lama pemasangannya?", a: "Rata-rata 14–21 hari kerja setelah kontrak, tergantung kesiapan jaringan di lokasi." },
      { q: "Bisa upgrade kecepatan di tengah kontrak?", a: "Bisa, kapan saja. Biaya bulanan menyesuaikan paket baru mulai bulan berikutnya." },
    ],
    problems: [
      { q: "Internet kantor lambat di jam sibuk.", a: "Bandwidth dedicated 1:1, kecepatan tetap sama walau semua karyawan online." },
      { q: "Transaksi berhenti kalau internet putus.", a: "SLA 99,7% dengan kompensasi jika target tidak tercapai, plus dukungan 24/7." },
      { q: "Butuh IP publik untuk server dan VPN.", a: "Sudah termasuk IP publik statik, bisa ditambah sesuai kebutuhan." },
    ],
    highlights: [
      { q: "1:1", a: "Rasio bandwidth simetris" },
      { q: "99,7%", a: "SLA ketersediaan" },
      { q: "10 Mbps–10 Gbps", a: "Pilihan kecepatan" },
      { q: "24/7", a: "Dukungan teknis" },
    ],
    fitChips: ["Kantor pusat", "Perbankan", "Kampus", "Rumah sakit", "Pemerintahan"],
    lead: "Internet dedicated dengan bandwidth simetris 1:1 yang tidak dibagi dengan pelanggan lain. Cocok untuk kantor yang operasionalnya bergantung pada internet: transaksi, aplikasi cloud, sampai server yang diakses publik.",
    pic: [],
    showInApp: true,
    featured: true,
  },
  "l4-b2b-managed-sdwan-service": {
    summary:
      "B2B Managed SD-WAN Service menyatukan jaringan banyak cabang dalam satu dasbor, dengan jalur cadangan otomatis saat link utama putus dan konfigurasi terpusat oleh Telkom.",
    keywords: ["SD-WAN", "jaringan cabang", "failover", "multi-cabang", "bank daerah"],
    valueProps: ["Pindah otomatis ke jalur cadangan saat link utama putus", "Semua cabang dipantau dari satu dasbor", "Konfigurasi terpusat, tanpa teknisi di tiap cabang"],
    painPoints: ["Link cabang sering putus dan tidak ada cadangan", "Tim IT kecil kewalahan mengelola puluhan cabang", "Tidak ada visibilitas performa per cabang"],
    sla: "Availability 99,5% per bulan",
    highlights: [
      { q: "Otomatis", a: "Pindah ke jalur cadangan" },
      { q: "99,5%", a: "SLA ketersediaan" },
      { q: "1 dasbor", a: "Pantau semua cabang" },
      { q: "24/7", a: "Dukungan teknis" },
    ],
    fitChips: ["Perbankan", "Ritel multi-cabang", "BUMN", "Logistik"],
    terms: ["Kontrak minimal 12 bulan", "Harga per site, belum termasuk PPN 11%", "Perangkat SD-WAN disediakan Telkom"],
    showInApp: true,
    featured: true,
  },
  "l4-b2b-vpn-ip": {
    summary: "Jaringan privat (MPLS) antar kantor untuk aplikasi internal dan transaksi yang aman, dikelola per lokasi oleh Telkom.",
    keywords: ["VPN IP", "MPLS", "jaringan privat", "antar kantor"],
    valueProps: ["Jaringan privat aman untuk transaksi", "Jangkauan seluruh Indonesia", "Biaya per site lebih hemat"],
    painPoints: ["Data transaksi cabang lewat internet publik", "Butuh jaringan privat dengan biaya terjangkau"],
    sla: "Availability 99,5% per bulan",
    showInApp: true,
    featured: false,
  },
  "l4-b2b-metro-ethernet-e-line": {
    summary: "Koneksi titik-ke-titik berkapasitas besar antar gedung dalam satu kota, cocok untuk kampus, rumah sakit, dan pabrik.",
    keywords: ["Metro Ethernet", "E-Line", "antar gedung", "kapasitas besar"],
    valueProps: ["Bandwidth besar antar gedung", "Latensi rendah dalam satu kota"],
    painPoints: ["Gedung dalam satu kota butuh koneksi berkapasitas besar", "Transfer data besar antar lokasi lambat"],
    sla: "Availability 99,7% per bulan",
    terms: ["Kontrak minimal 24 bulan", "Harga per link, belum termasuk PPN 11%"],
    showInApp: true,
    featured: false,
  },
};

/** Komposisi untuk produk bundling/solusi (PDP "Komposisi"). */
export const COMPONENTS: Record<string, { id?: string; name: string; role: string; qty: string }[]> = {
  "l4-wifi-managed-services": [
    { id: "l4-b2b-hsi", name: "B2B HSI (Indibiz)", role: "Akses internet", qty: "1 per lokasi" },
    { name: "Access point terkelola", role: "Perangkat wifi", qty: "per titik" },
    { id: "l4-wifi-vas-add-on", name: "Wifi VAS & Add On", role: "Opsional", qty: "per lokasi" },
  ],
};

const astinetTiers = [
  { label: "10 Mbps", monthly: 1_850_000, install: 2_500_000, hint: "Kantor cabang, ± 20 pengguna" },
  { label: "50 Mbps", monthly: 5_900_000, install: 2_500_000, hint: "Kantor menengah, aplikasi cloud" },
  { label: "100 Mbps", monthly: 9_750_000, install: 2_500_000, hint: "Kantor pusat, server publik" },
  { label: "1 Gbps", monthly: 48_000_000, install: 5_000_000, hint: "Data center, kampus besar" },
];
const astinetAddons = [
  { label: "IPv4 publik tambahan /29", monthly: 350_000 },
  { label: "Managed router", monthly: 450_000 },
  { label: "Proteksi DDoS (add-on)", monthly: 1_250_000 },
];

export const PRICE_OVERRIDES: Record<string, PriceModel> = {
  "l4-b2b-astinet": { unit: "/bulan", tiers: astinetTiers, addons: astinetAddons, popular: 1 },
  "l4-b2b-managed-sdwan-service": {
    unit: "/site/bulan",
    tiers: [
      { label: "SD-WAN Basic (≤ 50 Mbps)", monthly: 2_750_000, install: 1_500_000, hint: "Cabang kecil–menengah" },
      { label: "SD-WAN Advanced (≤ 200 Mbps)", monthly: 4_200_000, install: 1_500_000, hint: "Kantor wilayah" },
      { label: "SD-WAN Premium (≤ 1 Gbps)", monthly: 7_900_000, install: 2_500_000, hint: "Kantor pusat, data center" },
    ],
    addons: [{ label: "Link cadangan 4G per site", monthly: 350_000 }],
    popular: 0,
  },
  "l4-b2b-vpn-ip": {
    unit: "/site/bulan",
    tiers: [
      { label: "10 Mbps", monthly: 1_200_000, install: 1_000_000 },
      { label: "50 Mbps", monthly: 3_400_000, install: 1_000_000 },
      { label: "100 Mbps", monthly: 5_600_000, install: 1_500_000 },
    ],
    addons: [],
  },
  "l4-b2b-metro-ethernet-e-line": {
    unit: "/link/bulan",
    tiers: [
      { label: "100 Mbps", monthly: 3_500_000, install: 3_000_000 },
      { label: "1 Gbps", monthly: 11_500_000, install: 4_000_000 },
      { label: "10 Gbps", monthly: 42_000_000, install: 6_000_000 },
    ],
    addons: [],
  },
};
