import type { PriceModel, Values } from "@/lib/types";

/** Hand-written CMS content for the main demo path (Astinet family). Everything else is generated. */

export const L1_CONTENT: Record<string, Values> = {
  "l1-enterprise-connectivity": {
    tagline: "Konektivitas korporat dari backbone nasional Telkom",
    description:
      "Internet dedicated, jaringan privat antar lokasi, SD-WAN, dan broadband bisnis untuk perusahaan, instansi, dan BUMN — dari satu kantor sampai ribuan cabang.",
    customerNeeds: [
      "Internet kantor lambat atau sering putus",
      "Menghubungkan kantor pusat dan cabang dengan aman",
      "Butuh IP publik untuk server atau aplikasi",
      "Biaya jaringan multi-vendor sulit dikontrol",
    ],
  },
  "l1-mobile-communication": {
    tagline: "Seluler, suara, dan pesan untuk komunikasi bisnis",
    description: "Paket seluler korporat, SIP trunk, layanan suara tetap, dan pesan A2P untuk menjangkau karyawan dan pelanggan.",
    customerNeeds: ["Biaya pulsa karyawan tidak terkontrol", "Butuh nomor khusus call center", "Kirim OTP dan notifikasi massal"],
  },
  "l1-security-data-center": {
    tagline: "Lindungi data dan aplikasi pelanggan",
    description: "Proteksi DDoS, managed security, colocation, dan cloud dengan pusat data bersertifikasi di dalam negeri.",
    customerNeeds: ["Website atau layanan diserang DDoS", "Butuh pusat data di Indonesia untuk kepatuhan", "Belum punya tim keamanan siber 24/7"],
  },
  "l1-iot-smart-city": {
    tagline: "Sensor, platform, dan dashboard untuk operasional pintar",
    description: "Platform IoT, smart building, smart parking, dan dashboard pemerintahan berbasis data real-time.",
    customerNeeds: ["Pemantauan aset jarak jauh", "Parkir dan akses gedung masih manual", "Pemda butuh dashboard layanan publik"],
  },
  "l1-digital-it-service": {
    tagline: "Aplikasi bisnis dan layanan TI terkelola",
    description: "Core banking, aplikasi distribusi, produktivitas kantor, dan solusi kesehatan dari ekosistem Telkom Group.",
    customerNeeds: ["Digitalisasi proses bisnis", "Bank daerah butuh core banking", "Klaim asuransi kesehatan masih manual"],
  },
  "l1-customer-experience-bpo": {
    tagline: "Layani pelanggan lebih baik, lebih efisien",
    description: "Contact center omnichannel, outsourcing proses bisnis, iklan digital, dan pembayaran.",
    customerNeeds: ["Antrean call center panjang", "Ingin outsource payroll atau procurement", "Butuh pembayaran QRIS untuk merchant"],
  },
};

export const L2_CONTENT: Record<string, Values> = {
  "l2-internet-dedicated": {
    useCases: [
      "Kantor pusat bank butuh internet simetris untuk core banking dan aplikasi cloud",
      "Kampus dengan ribuan pengguna di jam sibuk",
      "Server aplikasi publik yang butuh IP statis",
    ],
    segments: ["DGS", "DSS", "DPS", "RBS"],
  },
  "l2-enterprise-network-solution": {
    useCases: [
      "Menghubungkan 40+ cabang ke kantor pusat dengan SD-WAN",
      "Jaringan privat antar data center",
      "Gabungan internet, VPN, dan keamanan dalam satu solusi",
    ],
    segments: ["DGS", "DSS", "DPS"],
  },
  "l2-broadband-bisnis": {
    useCases: ["Toko, kafe, dan UMKM", "Kantor cabang kecil dengan anggaran terbatas", "Wifi untuk tamu hotel atau komunitas"],
    segments: ["RBS", "DSS"],
  },
  "l2-cyber-security": {
    useCases: ["Proteksi website e-commerce dari DDoS", "SOC 24/7 untuk bank", "Penilaian postur keamanan siber"],
    segments: ["DGS", "DSS", "DPS"],
  },
};

export const L3_CONTENT: Record<string, Values> = {
  "l3-astinet": {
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
  "l3-ddos-protection": {
    summary: "Proteksi serangan DDoS di level jaringan Telkom sebelum trafik jahat mencapai link pelanggan.",
    variantGuide: "Pakai DDoS Protection standalone untuk pelanggan yang sudah punya internet. Pakai varian bundling bila pelanggan sekaligus berlangganan Astinet atau IP Transit.",
  },
  "l3-astinet-enterprise-connectivity-suite": {
    summary:
      "Solusi custom end-to-end yang menggabungkan Astinet Premium di kantor pusat, Astinet Branch SD-WAN di cabang, DDoS Protection, dan managed service dalam satu kontrak.",
    valueProps: ["Satu kontrak, satu SLA, satu tagihan untuk seluruh lokasi", "Desain jaringan disusun bersama solution architect"],
    painPoints: ["Jaringan multi-cabang dari banyak vendor sulit dikelola", "Tidak ada visibilitas performa per cabang"],
    variantGuide: "Solusi ini disusun per proyek. Gunakan kalkulator estimasi sebagai gambaran awal sebelum workshop dengan solution architect.",
    materials: [{ name: "ECS Solution Blueprint.pdf", type: "PDF", size: "5,6 MB" }],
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
  "l4-astinet": {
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
      { name: "Product Brief Astinet.pdf", type: "PDF", size: "1,8 MB" },
      { name: "Pitch Deck Astinet 2026.pptx", type: "PPTX", size: "6,2 MB" },
      { name: "Contoh Proposal Astinet.docx", type: "DOCX", size: "420 KB" },
    ],
    pic: [],
    showInApp: true,
    featured: true,
  },
  "l4-astinet-bundling-ddos-protection": {
    summary:
      "Paket Astinet dedicated internet yang sudah termasuk DDoS Protection, sehingga link pelanggan tetap tersedia saat terjadi serangan volumetrik.",
    keywords: ["Astinet DDoS", "internet aman", "anti DDoS"],
    valueProps: ["Internet dedicated dan proteksi DDoS dalam satu kontrak", "Mitigasi di jaringan Telkom sebelum trafik mencapai pelanggan"],
    painPoints: ["Website atau aplikasi publik sering diserang DDoS", "Pelanggan harus kontrak terpisah untuk internet dan keamanan"],
    features: ["Deteksi dan mitigasi serangan otomatis", "Laporan serangan bulanan", "Semua fitur Astinet"],
    benefitsCustomer: ["Layanan tetap online saat diserang", "Lebih hemat dibanding beli terpisah"],
    usp: ["Mitigasi di backbone operator, bukan di perangkat pelanggan", "Harga paket lebih rendah dari total komponen"],
    targetMarket: "E-commerce, perbankan, fintech, dan instansi dengan layanan publik online.",
    specs: [...ASTINET_SPECS.slice(0, 4), "Kapasitas mitigasi: hingga 10 Gbps per pelanggan"],
    sla: "Availability 99,5% · waktu mulai mitigasi < 5 menit",
    tkdnValue: 38.6,
    tkdnBmp: 15,
    tkdnCert: "0214/SJ-IND.8/TKDN/3/2025",
    tkdnValid: "18 Mar 2028",
    terms: ["Kontrak minimal 24 bulan", "Harga belum termasuk PPN 11%"],
    materials: [{ name: "Brief Astinet + DDoS.pdf", type: "PDF", size: "1,1 MB" }],
    pic: [
      { name: "Rizky Pratama", role: "Product Owner", phone: "+62 811-1902-3381", email: "rizky.pratama@telkom.co.id" },
    ],
    showInApp: true,
    featured: false,
  },
  "l4-astinet-enterprise-connectivity-suite": {
    summary:
      "Solusi custom untuk perusahaan multi-cabang: Astinet Premium di kantor pusat, Astinet Branch SD-WAN di cabang, DDoS Protection, dan managed service 24/7 dalam satu kontrak.",
    keywords: [],
    valueProps: ["Satu kontrak, satu SLA, satu tagihan", "Visibilitas performa seluruh cabang dalam satu portal"],
    painPoints: ["Cabang memakai banyak vendor internet", "Tidak ada failover saat link cabang putus", "Tim IT kecil kewalahan mengelola jaringan"],
    features: ["Desain jaringan bersama solution architect", "SD-WAN dengan failover otomatis", "Proteksi DDoS di kantor pusat", "Managed service dan portal pemantauan"],
    benefitsCustomer: ["Biaya jaringan lebih terprediksi", "Cabang tetap online saat satu link gangguan"],
    usp: ["Satu-satunya penyedia dengan backbone, SD-WAN, dan keamanan dalam satu grup"],
    targetMarket: "Bank, BUMN, dan retail dengan 20+ cabang.",
    specs: ["Komponen: Astinet Premium, Astinet Branch SD-WAN, DDoS Protection, Managed Service", "Topologi: hub-and-spoke dengan dual link", "Portal monitoring terpadu"],
    sla: "Availability 99,7% kantor pusat · 99,5% cabang",
    tkdnValue: 39.8,
    tkdnBmp: 15,
    tkdnCert: "0388/SJ-IND.8/TKDN/6/2026",
    tkdnValid: "30 Jun 2029",
    terms: ["Kontrak minimal 36 bulan", "Harga final mengikuti hasil survei lokasi"],
    materials: [
      { name: "ECS Solution Blueprint.pdf", type: "PDF", size: "5,6 MB" },
      { name: "Pitch Deck ECS Perbankan.pptx", type: "PPTX", size: "8,1 MB" },
    ],
    pic: [{ name: "Dina Kartika", role: "Product Owner", phone: "+62 812-8810-4412", email: "dina.kartika@telkom.co.id" }],
    showInApp: true,
    featured: false,
  },
  "l4-astinet-premium": {
    summary: "Varian Astinet dengan SLA tertinggi (99,7%), jalur redundan, dan prioritas penanganan gangguan untuk kantor pusat dan data center.",
    sla: "Availability 99,7% per bulan · MTTR 2 jam",
    specs: ASTINET_SPECS,
    tkdnValue: 42.15,
    tkdnCert: "0213/SJ-IND.8/TKDN/3/2025",
    tkdnValid: "18 Mar 2028",
  },
  "l4-astinet-lite": {
    summary: "Varian Astinet hemat untuk kantor cabang kecil dengan kebutuhan bandwidth hingga 20 Mbps.",
    specs: ["Kecepatan: 5 – 20 Mbps", "Rasio bandwidth: 1:1 dedicated", "Media akses: Fiber optik"],
  },
};

/** Components for bundling and custom solutions (PDP "Komposisi"). */
export const COMPONENTS: Record<string, { id?: string; name: string; role: string; qty: string }[]> = {
  "l4-astinet-bundling-ddos-protection": [
    { id: "l4-astinet", name: "Astinet", role: "Konektivitas utama", qty: "1 link" },
    { id: "l4-ddos-protection", name: "DDoS Protection", role: "Keamanan", qty: "1 layanan" },
  ],
  "l4-astinet-enterprise-connectivity-suite": [
    { id: "l4-astinet-premium", name: "Astinet Premium", role: "Kantor pusat", qty: "1 link" },
    { id: "l4-astinet-branch-sd-wan", name: "Astinet Branch SD-WAN", role: "Cabang", qty: "per cabang" },
    { id: "l4-ddos-protection", name: "DDoS Protection", role: "Keamanan kantor pusat", qty: "1 layanan" },
    { id: "l4-add-on-ipv4-publik-statik-astinet", name: "Add-On IPv4 Publik Statik", role: "Opsional", qty: "/29" },
    { name: "Managed Service 24/7", role: "Operasional", qty: "1 paket" },
  ],
};

const astinetTiers = [
  { label: "10 Mbps", monthly: 1_650_000, install: 1_500_000 },
  { label: "20 Mbps", monthly: 2_750_000, install: 1_500_000 },
  { label: "50 Mbps", monthly: 5_200_000, install: 2_000_000 },
  { label: "100 Mbps", monthly: 7_850_000, install: 2_500_000 },
  { label: "200 Mbps", monthly: 13_900_000, install: 2_500_000 },
  { label: "500 Mbps", monthly: 29_500_000, install: 3_500_000 },
  { label: "1 Gbps", monthly: 52_000_000, install: 5_000_000 },
];
const astinetAddons = [
  { label: "IPv4 publik tambahan /29", monthly: 350_000 },
  { label: "Managed router", monthly: 450_000 },
  { label: "DDoS Protection Basic", monthly: 1_250_000 },
];
const scale = (k: number) => astinetTiers.map((t) => ({ ...t, monthly: Math.round((t.monthly * k) / 10_000) * 10_000 }));

export const PRICE_OVERRIDES: Record<string, PriceModel> = {
  "l4-astinet": { unit: "per bulan", tiers: astinetTiers, addons: astinetAddons },
  "l4-astinet-premium": { unit: "per bulan", tiers: scale(1.35), addons: astinetAddons },
  "l4-astinet-lite": { unit: "per bulan", tiers: scale(0.72).slice(0, 2), addons: astinetAddons.slice(0, 1) },
  "l4-astinet-fit": { unit: "per bulan", tiers: scale(0.85).slice(0, 4), addons: astinetAddons.slice(0, 2) },
  "l4-astinet-beda-bandwidth": { unit: "per bulan", tiers: scale(1.1), addons: astinetAddons },
  "l4-astinet-burstable": { unit: "per bulan", tiers: scale(1.2), addons: astinetAddons, note: "Biaya burst dihitung per Mbps di atas komitmen." },
  "l4-astinet-china": { unit: "per bulan", tiers: scale(1.5).slice(0, 5), addons: astinetAddons.slice(0, 2) },
  "l4-astinet-premium-beda-bandwidth": { unit: "per bulan", tiers: scale(1.45), addons: astinetAddons },
  "l4-add-on-ipv4-publik-statik-astinet": {
    unit: "per bulan",
    tiers: [
      { label: "/29 (8 IP)", monthly: 350_000, install: 0 },
      { label: "/28 (16 IP)", monthly: 650_000, install: 0 },
    ],
    addons: [],
  },
  "l4-astinet-bundling-ddos-protection": {
    unit: "per bulan",
    tiers: astinetTiers.map((t) => ({ ...t, monthly: t.monthly + 1_050_000 })),
    addons: astinetAddons.slice(0, 2),
    note: "Harga paket sudah termasuk DDoS Protection Basic (hemat ± Rp 200.000/bulan).",
  },
  "l4-astinet-enterprise-connectivity-suite": {
    unit: "per bulan",
    tiers: [
      { label: "Kantor pusat 500 Mbps + 10 cabang", monthly: 47_650_000, install: 16_000_000 },
      { label: "Kantor pusat 1 Gbps + 25 cabang", monthly: 88_350_000, install: 32_500_000 },
      { label: "Kantor pusat 1 Gbps + 50 cabang", monthly: 137_850_000, install: 60_000_000 },
    ],
    addons: [{ label: "SD-WAN cabang tambahan", monthly: 1_980_000 }],
    note: "Estimasi berdasarkan tarif komponen PRIME. Harga final setelah survei dan desain solusi.",
  },
};
