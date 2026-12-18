"""Generate src/data/taxonomy.json from Taxonomy 3.0 (scripts/taxonomy-3.0.csv).

Hierarchy: L0 Business Pillar > L1 Business Portfolio > L2 Product Portfolio > L3 Basic Product > L4 Varian.
Source: "Taxonomy_3.0_Agt_26_shared.xlsx", sheet "View Agt" (227 L4).

Product ID, harga, deskripsi kartu, "cocok untuk", tipe produk, lifecycle, dan PIC adalah data DUMMY
untuk prototipe. Harga dibuat beragam mengikuti logika pasar (satuan per site, per VM, per kanal, dst.).

Jalankan: python3 scripts/build_catalog.py
"""
import csv
import hashlib
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from brand_map import brand_of  # noqa: E402  logo mock per merek (public/brand/products/<brand>.svg)

HERE = os.path.dirname(__file__)
rows = list(csv.DictReader(open(os.path.join(HERE, "taxonomy-3.0.csv"), encoding="utf-8")))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def h(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)


def clean(name):
    return name.replace("*", "").strip()


# ---------------------------------------------------------------- L0 ----------
PILLARS = [
    {"id": "l0-b2b-ict", "code": "PIL-01", "name": "B2B ICT", "color": "#1d2b6b",
     "desc": "Solusi konektivitas, TI, dan digital untuk korporasi, pemerintahan, dan UMKM."},
    {"id": "l0-digital-infrastructure", "code": "PIL-02", "name": "Digital Infrastructure", "color": "#0f4d4a",
     "desc": "Infrastruktur wholesale: jaringan, fiber, satelit, menara, dan data center untuk operator."},
    {"id": "l0-international-business", "code": "PIL-03", "name": "International Business", "color": "#2b1f63",
     "desc": "Konektivitas global, platform digital, dan layanan suara internasional melalui Telin."},
    {"id": "l0-b2c", "code": "PIL-04", "name": "B2C", "color": "#7a1424",
     "desc": "Layanan broadband, digital, dan komunikasi untuk pelanggan ritel."},
    {"id": "l0-others", "code": "PIL-05", "name": "Others", "color": "#4a2a12",
     "desc": "Bisnis penunjang Telkom Group seperti properti dan layanan pendukung."},
]
PIL_BY_NAME = {p["name"]: p for p in PILLARS}

# ---------------------------------------------------------------- L1 ----------
# friendly name, icon key, tagline, customer needs
L1_META = {
    "Enterprise Connectivity": ("Konektivitas Perusahaan", "link", "Internet, jaringan antar kantor, telepon, dan perangkat kantor.",
                                ["Internet kantor lambat atau sering putus", "Menghubungkan kantor pusat dan cabang dengan aman", "Butuh nomor layanan pelanggan dan SIP trunk"]),
    "Digital IT Services": ("Layanan TI & Cloud", "cloud", "Cloud, keamanan siber, aplikasi, IoT, dan BPO.",
                            ["Pindah server ke cloud tanpa beli perangkat", "Butuh aplikasi khusus sesuai proses bisnis", "Belum punya tim keamanan siber 24/7"]),
    "Enterprise Digital Solution": ("AI dan Analisis Data", "chart", "Olah data jadi insight dan dasbor analitik.",
                                    ["Data pelanggan tersebar dan sulit dianalisis", "Butuh dasbor untuk keputusan bisnis"]),
    "WS NW / Traffic": ("Jaringan Wholesale", "server", "Kapasitas jaringan dan trafik untuk operator.",
                        ["Operator butuh kapasitas backhaul", "Interkoneksi trafik antar operator"]),
    "Satellite": ("Layanan Satelit", "dish", "Transponder, VSAT, dan konektivitas satelit.",
                  ["Lokasi terpencil belum terjangkau fiber", "Siaran TV butuh kapasitas satelit"]),
    "WS FTTH/X": ("Fiber Wholesale (FTTH/X)", "globe", "Akses fiber untuk ISP dan operator.",
                  ["ISP lokal butuh akses fiber ke rumah pelanggan", "Perluasan jangkauan tanpa bangun jaringan sendiri"]),
    "Tower": ("Menara Telekomunikasi", "tower", "Sewa menara dan layanan ekosistemnya.",
              ["Operator butuh titik pancar baru", "Perluasan coverage di daerah baru"]),
    "Data Centre": ("Data Center", "server", "Colocation dan interkoneksi data center.",
                    ["Butuh ruang server dengan listrik dan pendingin terjamin", "Interkoneksi antar data center"]),
    "Digital Platform": ("Platform Digital Global", "grid", "CDN, keamanan, dan SMS A2P internasional.",
                         ["Konten global lambat diakses di Indonesia", "Kirim OTP dan notifikasi ke banyak negara"]),
    "Global Connectivity": ("Konektivitas Global", "globe", "Internet internasional dan sirkit kabel laut.",
                            ["Kantor di luar negeri butuh koneksi ke Indonesia", "Operator butuh kapasitas internasional"]),
    "International Legacy": ("Telepon Internasional", "phone", "Layanan voice internasional.",
                             ["Terminasi panggilan internasional", "Interkoneksi suara antar operator global"]),
    "B2C Digital Services": ("Layanan Digital Konsumen", "phonem", "Iklan digital, A2P, dan gaya hidup digital.",
                             ["Brand ingin menjangkau pelanggan seluler", "Layanan hiburan digital untuk pelanggan"]),
    "B2C Legacy": ("Telepon & SMS Konsumen", "phone", "Telepon rumah, seluler, dan SMS.",
                   ["Komunikasi suara dan SMS pelanggan ritel"]),
    "B2C Broadband": ("Broadband Konsumen", "home", "Internet rumah dan mobile.",
                      ["Internet rumah yang stabil", "Paket data seluler"]),
    "Ancillary Business": ("Bisnis Penunjang", "building", "Properti, sewa aset, dan layanan penunjang lainnya.",
                           ["Sewa ruang dan aset milik Telkom Group", "Layanan penunjang operasional"]),
}
L1_COLORS = ["#293780", "#1570ef", "#026aa2", "#344054", "#0f6b5e", "#027a48", "#b54708", "#155eef",
             "#6941c6", "#026aa2", "#c72037", "#c11574", "#c72037", "#293780", "#475467"]

# ---------------------------------------------------------------- partners ----
OPCO_PARTNER = {
    "Telkom (B2B)": ("Telekomunikasi Indonesia, PT", "Telkom"),
    "Telkom (Wholesale)": ("Telekomunikasi Indonesia, PT", "Telkom"),
    "Telin": ("Telekomunikasi Indonesia International, PT", "Telin"),
    "Telkomsel": ("Telekomunikasi Selular, PT", "Telkomsel"),
    "Telkomsat": ("Telkom Satelit Indonesia, PT", "Telkomsat"),
    "Sigma": ("Sigma Cipta Caraka, PT (Telkomsigma)", "Sigma"),
    "Mitratel": ("Dayamitra Telekomunikasi, PT (Mitratel)", "Mitratel"),
    "MDMedia": ("Metra Digital Media, PT", "MDMedia"),
    "Metranet": ("Metra-Net, PT", "Metranet"),
    "Infraco": ("Telkom Infrastruktur Indonesia, PT", "Infraco"),
    "Telkom Property": ("Graha Sarana Duta, PT (Telkom Property)", "Telkom Property"),
    "Metra": ("Multimedia Nusantara, PT (Metra)", "Metra"),
    "Telkom Infra": ("Telkom Infrastruktur Indonesia, PT", "Telkom Infra"),
    "Digiserve": ("Digital Aplikasi Solusi, PT (Digiserve)", "Digiserve"),
    "TDE": ("Telkom Data Ekosistem, PT", "TDE"),
    "NuTech": ("Nusantara Sukses Investasi, PT (NuTech)", "NuTech"),
    "Telkom Akses": ("Telkom Akses, PT", "Telkom Akses"),
    "SSI": ("Sigma Solusi Integrasi, PT", "SSI"),
    "Finnet": ("Finnet Indonesia, PT", "Finnet"),
    "AdMedika": ("Administrasi Medika, PT", "AdMedika"),
    "Infomedia": ("Infomedia Nusantara, PT", "Infomedia"),
    "PIN": ("PINS Indonesia, PT", "PINS"),
    "MetraTV": ("Metra Televisi, PT", "MetraTV"),
}

# ---------------------------------------------------------------- card data ---
# Hand-tuned cards for products that appear in the main demo path (sesuai desain Figma iterasi 2).
CARD_OVERRIDES = {
    "B2B Astinet": ("Internet dedicated simetris 1:1 dengan SLA dan IP publik untuk operasional yang tidak boleh putus.", "Kantor pusat, bank, kampus", "Mulai dari", 1_850_000, "/bulan", "single"),
    "B2B HSI": ("Internet fiber untuk UMKM dan kantor kecil, cepat dipasang dengan biaya hemat.", "UMKM, ruko, cabang kecil", "Mulai dari", 375_000, "/bulan", "single"),
    "B2B Managed SDWAN Service": ("Satukan jaringan banyak cabang dalam satu dasbor, dengan jalur cadangan otomatis saat link putus.", "Bank & ritel multi-cabang", "Mulai dari", 2_750_000, "/site/bulan", "single"),
    "B2B VPN IP": ("Jaringan privat aman antar kantor untuk aplikasi internal dan transaksi.", "Perbankan, pemerintahan", "Mulai dari", 1_200_000, "/site/bulan", "single"),
    "B2B Metro Ethernet E-LINE": ("Koneksi titik-ke-titik berkapasitas besar antar gedung dalam satu kota.", "Kampus, rumah sakit, pabrik", "Mulai dari", 3_500_000, "/link/bulan", "single"),
    "Wifi Managed Services": ("Wifi tamu dan karyawan yang dikelola Telkom, sudah termasuk perangkat dan pemantauan.", "Hotel, kampus, gerai ritel", "Mulai dari", 650_000, "/titik/bulan", "bundling"),
    "Wifi VAS & Add On": ("Tambahan fitur wifi: halaman login bermerek, iklan, dan laporan pengunjung.", "Ritel, kafe, mal", "Mulai dari", 150_000, "/lokasi/bulan", "single"),
    "B2B IaaS": ("Server virtual di data center Telkom yang kapasitasnya bisa ditambah kapan saja.", "Aplikasi bisnis, startup", "Mulai dari", 425_000, "/VM/bulan", "single"),
    "B2B Neucentrix": ("Titip server di data center Telkom dengan listrik, pendingin, dan keamanan terjamin.", "Bank, perusahaan data besar", "Mulai dari", 4_500_000, "/rak/bulan", "single"),
    "B2B Anti Virus & Protector": ("Lindungi laptop dan PC karyawan dari malware dan ransomware dengan satu konsol.", "Semua skala usaha", "Mulai dari", 45_000, "/perangkat/bulan", "single"),
    "B2B SIP Trunk": ("Sambungkan PBX ke jaringan telepon lewat IP, hemat biaya panggilan antar cabang.", "Kantor dengan banyak ekstensi", "Mulai dari", 150_000, "/kanal/bulan", "single"),
    "B2B Call Centre": ("Nomor layanan pelanggan dengan routing panggilan ke banyak agen.", "Perusahaan layanan pelanggan", "Mulai dari", 3_000_000, "/bulan", "single"),
    "Antares Eazy": ("Pantau suhu, lokasi, dan listrik aset dari satu dasbor IoT, sudah termasuk sensor.", "Logistik, pabrik, agribisnis", "Mulai dari", 25_000, "/perangkat/bulan", "bundling"),
    "BigBox": ("Olah data pelanggan jadi insight dan dasbor analitik siap pakai.", "Perusahaan dengan data besar", "Estimasi mulai", 12_500_000, "/proyek", "custom"),
    "B2B Software Development": ("Aplikasi khusus yang dibangun sesuai proses bisnis pelanggan, dari analisis sampai pemeliharaan.", "Pemerintahan, korporasi", "Estimasi", None, "proyek", "custom"),
    "PaDi": ("Marketplace B2B untuk BUMN dan UMKM, bebas biaya langganan.", "BUMN, UMKM pemasok", "Biaya", 0, "komisi transaksi", "single"),
    "Internet Satellite": ("Internet via satelit untuk lokasi yang belum terjangkau fiber.", "Tambang, perkebunan, daerah 3T", "Mulai dari", 1_450_000, "/bulan", "single"),
    "B2B IP Transit": ("Kapasitas internet besar langsung ke backbone untuk ISP dan penyedia konten.", "ISP, data center, konten", "Mulai dari", 22_000_000, "/Gbps/bulan", "single"),
    "B2B IPTV": ("Siaran TV dan konten hiburan untuk kamar dan ruang tunggu pelanggan.", "Hotel, rumah sakit", "Mulai dari", 85_000, "/TV/bulan", "single"),
    "B2B Music": ("Musik berlisensi untuk diputar di gerai tanpa khawatir hak cipta.", "Kafe, ritel, salon", "Mulai dari", 120_000, "/outlet/bulan", "single"),
    "B2B Game Online": ("Koneksi dan lisensi game online untuk usaha game center.", "Game center, e-sport arena", "Mulai dari", 250_000, "/PC/bulan", "single"),
    "SMS Advertising(Broadcasting)": ("Kirim pesan promosi atau notifikasi massal ke pelanggan lewat SMS.", "Ritel, layanan publik", "Mulai dari", 350, "/SMS", "single"),
    "Sigma IT Managed Services": ("Tim TI terkelola untuk operasional infrastruktur 24/7.", "Korporasi, BUMN", "Mulai dari", 8_000_000, "/bulan", "custom"),
    "Tower Rent": ("Sewa slot di menara Mitratel untuk perangkat pemancar operator.", "Operator seluler, ISP", "Mulai dari", 18_500_000, "/site/bulan", "single"),
}

# Generic card by Technology Domain: (desc template, unit, base price, step)
DOMAIN = {
    "Internet": ("Layanan {l3} dari {opco} untuk koneksi bisnis yang andal.", "/bulan", 650_000, 95_000),
    "Data Communication": ("Jaringan data {l3} untuk menghubungkan lokasi dengan aman.", "/site/bulan", 1_400_000, 120_000),
    "Voice & Communications": ("Layanan suara {l3} untuk komunikasi bisnis yang jernih.", "/kanal/bulan", 175_000, 25_000),
    "IT & Managed Services": ("Layanan {l3} terkelola oleh {opco}, dari implementasi sampai operasional.", "/bulan", 4_500_000, 450_000),
    "Cloud Services": ("Layanan cloud {l3} yang kapasitasnya bisa disesuaikan kebutuhan.", "/VM/bulan", 450_000, 60_000),
    "Data Center": ("Fasilitas {l3} di data center Telkom Group yang bersertifikasi.", "/rak/bulan", 4_800_000, 250_000),
    "Cybersecurity": ("Layanan {l3} untuk melindungi data dan sistem pelanggan.", "/bulan", 2_500_000, 300_000),
    "Satellite": ("Kapasitas satelit {l3} untuk lokasi yang sulit dijangkau jaringan darat.", "/link/bulan", 2_200_000, 400_000),
    "OTT & Platform Services": ("Platform {l3} untuk menjangkau dan melayani pelanggan digital.", "/bulan", 900_000, 150_000),
    "Digital Services": ("Layanan digital {l3} dari {opco} untuk ekosistem bisnis pelanggan.", "/bulan", 1_500_000, 200_000),
    "Infrastructure Services": ("Layanan infrastruktur {l3} untuk operator dan penyedia jaringan.", "/link/bulan", 6_500_000, 700_000),
    "Tower": ("Layanan {l3} di menara Telkom Group untuk perluasan jangkauan operator.", "/site/bulan", 15_000_000, 1_500_000),
    "Property": ("Sewa aset {l3} milik Telkom Group untuk kebutuhan operasional.", "/m²/bulan", 150_000, 15_000),
    "AI & Analitycs": ("Analitik {l3} untuk mengubah data jadi keputusan bisnis.", "/proyek", 12_500_000, 1_000_000),
    "": ("Layanan {l3} dari {opco}.", "/bulan", 1_000_000, 100_000),
}
FIT = {
    "B2B ICT": ["Korporasi & BUMN", "Pemerintahan", "UMKM & cabang", "Perbankan & keuangan", "Pendidikan & kesehatan"],
    "Digital Infrastructure": ["Operator seluler", "ISP & penyedia konten", "Operator & OTT"],
    "International Business": ["Operator global", "Korporasi multinasional", "OTT & penyedia konten"],
    "B2C": ["Pelanggan ritel", "Keluarga & rumah tangga", "Pengguna seluler"],
    "Others": ["Korporasi & mitra Telkom Group", "Instansi pemerintah"],
}
SEGMENT_TAG = {  # "Cocok untuk" filter buckets
    "UMKM": r"umkm|ruko|cabang kecil|ritel|kafe|retail",
    "Korporasi": r"korporasi|perusahaan|bumn|kantor|multinasional",
    "Perbankan & keuangan": r"bank|keuangan",
    "Pemerintahan": r"pemerintah",
    "Pendidikan": r"kampus|pendidikan",
    "Ritel & hospitality": r"hotel|ritel|gerai|kafe|mal|salon",
    "Operator & ISP": r"operator|isp|ott|konten",
}

CUSTOM_RX = re.compile(r"development|solution|consult|integration|license|maintenance|bpo|ioo|government|outsourc|professional|bigbox|managed platform|ecosystem", re.I)
BUNDLE_RX = re.compile(r"bundl|package|paket|wifi managed|antares|combo|\+", re.I)
POS = ["Dina Kartika", "Rizky Pratama", "Sekar Ayuningtyas", "Bayu Nugroho", "Laras Wulandari"]


def initials(name):
    words = [w for w in re.split(r"[^A-Za-z0-9]+", name) if w and w.upper() not in ("B2B", "THE", "&")]
    if not words:
        return name[:2].upper()
    if len(words) == 1:
        return words[0][:2].upper()
    return (words[0][0] + words[1][0]).upper()


def round_price(v):
    if v >= 10_000_000:
        return round(v / 500_000) * 500_000
    if v >= 1_000_000:
        return round(v / 50_000) * 50_000
    if v >= 100_000:
        return round(v / 5_000) * 5_000
    return round(v / 1_000) * 1_000


# Urutan tampil (mengikuti desain iterasi 2); sisanya alfabetis sesuai sumber.
L1_ORDER = ["Enterprise Connectivity", "Digital IT Services", "Enterprise Digital Solution", "WS NW / Traffic", "Satellite", "WS FTTH/X",
            "Tower", "Data Centre", "Digital Platform", "Global Connectivity", "International Legacy", "B2C Digital Services",
            "B2C Legacy", "B2C Broadband", "Ancillary Business"]
L2_ORDER = {"Enterprise Connectivity": ["Enterprise Internet", "Datacom & NMS", "Fixed Voice (B2B)", "CPE Services"]}
L3_ORDER = {"Enterprise Internet": ["Fixed Dedicated Internet", "Fixed Broadband Internet", "Wifi", "IP Transit", "Satellite Broadband"]}
PALETTE = ["#293780", "#c72037", "#0f6b5e", "#6941c6", "#1570ef", "#027a48", "#b54708", "#1d2b6b", "#c11574", "#0e7090", "#475467"]
LOGO_COLOR = {"B2B Astinet": "#293780", "B2B HSI": "#c72037", "B2B Managed SDWAN Service": "#0f6b5e", "Wifi Managed Services": "#6941c6",
              "B2B IaaS": "#1570ef", "B2B Anti Virus & Protector": "#027a48", "B2B SIP Trunk": "#b54708", "BigBox": "#1d2b6b",
              "B2B VPN IP": "#2d314a", "B2B Metro Ethernet E-LINE": "#155eef"}


INITIALS = {"B2B Managed SDWAN Service": "SD", "Wifi Managed Services": "WF", "B2B VPN IP": "VP", "B2B Metro Ethernet E-LINE": "ME",
            "B2B IP Transit": "IP", "B2B IPTV": "TV", "BigBox": "BB", "B2B Software Development": "SW", "SMS Advertising(Broadcasting)": "SA"}


def order_key(r):
    n1, n2, n3 = r["L1 Business Portfolio"], r["L2 Product Portfolio"], r["L3 Basic Product"]
    o2 = L2_ORDER.get(n1, [])
    o3 = L3_ORDER.get(n2, [])
    return (L1_ORDER.index(n1) if n1 in L1_ORDER else 99,
            o2.index(n2) if n2 in o2 else 50, n2,
            o3.index(n3) if n3 in o3 else 50, n3)


rows.sort(key=order_key)  # stabil: urutan L4 di dalam L3 tetap seperti sumber

# ---------------------------------------------------------------- build -------
l1s, l2s, l3s, l4s = [], [], [], []
l1_by, l2_by, l3_by = {}, {}, {}
seen_ids = set()

for r in rows:
    p = PIL_BY_NAME[r["L0 Business Pillar"]]
    n1, n2, n3, n4 = r["L1 Business Portfolio"], r["L2 Product Portfolio"], r["L3 Basic Product"], clean(r["L4 Varian"])
    dom, opco = r["Technology Domain"], r["OpCo"]

    if n1 not in l1_by:
        i = len(l1s)
        meta = L1_META.get(n1, (n1, "grid", "", []))
        x = {"id": "l1-" + slug(n1), "code": f"BP-{i + 1:02d}", "name": n1, "displayName": meta[0], "icon": meta[1],
             "tagline": meta[2], "needs": meta[3], "pillar": p["id"], "color": L1_COLORS[i % len(L1_COLORS)],
             "order": i + 1, "l2": []}
        l1s.append(x)
        l1_by[n1] = x
    x1 = l1_by[n1]

    k2 = (n1, n2)
    if k2 not in l2_by:
        j = len(x1["l2"])
        id2 = "l2-" + slug(n2)
        if id2 in seen_ids:
            id2 = f"{id2}-{slug(n1)}"
        seen_ids.add(id2)
        x = {"id": id2, "code": f"PP-{x1['order']:02d}{j + 1:02d}", "name": n2, "l1": x1["id"], "techDomain": dom or "-",
             "desc": f"{n2} adalah portofolio {x1['displayName'].lower()} di pillar {p['name']}.", "l3": []}
        l2s.append(x)
        l2_by[k2] = x
        x1["l2"].append(id2)
    x2 = l2_by[k2]

    k3 = (n1, n2, n3)
    if k3 not in l3_by:
        id3 = "l3-" + slug(n3)
        if id3 in seen_ids:
            id3 = f"{id3}-{slug(n2)}"
        seen_ids.add(id3)
        x = {"id": id3, "code": f"BP{x1['order']}{len(x2['l3']) + 1:02d}{len(l3s) % 100:02d}", "name": n3, "l2": [x2["id"]], "l4": []}
        l3s.append(x)
        l3_by[k3] = x
        x2["l3"].append(id3)
    x3 = l3_by[k3]

    id4 = "l4-" + slug(n4)
    if id4 in seen_ids:
        id4 = f"{id4}-{slug(n1)}"
    seen_ids.add(id4)
    s = h(n4 + n3)
    partner, opco_short = OPCO_PARTNER.get(opco, (opco or "Telekomunikasi Indonesia, PT", opco or "Telkom"))

    if n4 in CARD_OVERRIDES:
        desc, fit, plabel, pval, punit, ptype = CARD_OVERRIDES[n4]
    else:
        tpl, punit, base, step = DOMAIN.get(dom, DOMAIN[""])
        desc = tpl.format(l3=n3, opco=opco_short)
        fits = FIT[p["name"]]
        fit = ", ".join(sorted({fits[s % len(fits)], fits[(s // 7) % len(fits)]}))
        ptype = "bundling" if BUNDLE_RX.search(n4) else ("custom" if CUSTOM_RX.search(n4) or n3 == "BPO Services" else "single")
        if ptype == "single" and p["name"] != "B2C":
            b = (s // 13) % 100
            ptype = "custom" if b < 9 else ("bundling" if b < 21 else "single")
        pval = round_price(base + (s % 9) * step)
        plabel = "Mulai dari"
        if ptype == "custom":
            plabel = "Estimasi mulai"
            punit = "/proyek" if punit == "/bulan" else punit
            if s % 3 == 0:
                plabel, pval, punit = "Estimasi", None, "proyek"
    lifecycle = "Planned" if s % 29 == 0 else ("Sunset" if s % 31 == 0 else "Active")
    tags = [t for t, rx in SEGMENT_TAG.items() if re.search(rx, fit, re.I)] or ["Korporasi"]
    pid = "14494636960164" if n4 == "B2B Astinet" else str(20150000000000 + s % 99999999999)

    l4s.append({
        "id": id4, "productId": pid, "name": n4, "l3": x3["id"], "type": ptype,
        "partner": partner, "opco": opco_short, "opcoSource": opco or opco_short, "businessLine": n1, "pillarName": p["name"],
        "solutionCategory": "Connectivity" if dom in ("Internet", "Data Communication", "Satellite", "Infrastructure Services", "Tower") else "Digital",
        "classification": "POTS" if dom == "Voice & Communications" and "POTS" in n3 else "Non-POTS",
        "serviceUsage": "Layanan Telkom", "contractCategory": "GTMA (OBL), Own Channel",
        "solutionType": "Custom" if ptype == "custom" else "Standar", "techDomain": dom or "-",
        "lifecycle": lifecycle, "owner": POS[s % len(POS)], "source": "PRIME", "seed": s % 1000,
        "card": {"desc": desc, "fit": fit, "fitTags": tags, "priceLabel": plabel, "price": pval, "unit": punit,
                 "initials": INITIALS.get(n4, initials(n4)), "brand": brand_of(n4, n3, n2, n1, dom), "color": LOGO_COLOR.get(n4, PALETTE[s % len(PALETTE)])},
    })
    x3["l4"].append(id4)

for x in l1s:
    x.setdefault("l2", [])

json.dump({"pillars": PILLARS, "l1": l1s, "l2": l2s, "l3": l3s, "l4": l4s},
          open(os.path.join(HERE, "..", "src", "data", "taxonomy.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    from collections import Counter
    print("L0", len(PILLARS), "L1", len(l1s), "L2", len(l2s), "L3", len(l3s), "L4", len(l4s))
    print(Counter(x["type"] for x in l4s))
    print(Counter(x["pillarName"] for x in l4s))
