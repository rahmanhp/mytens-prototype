"""Generate src/data/catalog.json from the MyTEnS product CSV.
Taxonomy (L0 pillar > L1 Business Portfolio > L2 Product Portfolio > L3 Basic Product > L4 Variant)
is a prototype assumption based on PRD v0.6. Prices, TKDN, PIC and completeness are dummy."""
import csv, json, re, random, hashlib, os
random.seed(7)
HERE = os.path.dirname(__file__)
rows = list(csv.DictReader(open(os.path.join(HERE, 'source-products.csv'), encoding='utf-8-sig')))

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

PILLARS = [
    {"id": "dc", "name": "Digital Connectivity"},
    {"id": "dp", "name": "Digital Platform"},
    {"id": "ds", "name": "Digital Services"},
]
# L1 -> pillar, L2 list, each L2 -> L3 list (name, regex)
TAX = [
 ("Enterprise Connectivity", "dc", "IP & Transport Network", "#1d2b6b", [
   ("Internet Dedicated", "Internet korporat dedicated dengan bandwidth simetris dan SLA.", [
     ("Astinet", r"^astinet(?!.*(sd-wan|ddos|bundling))|ipv4 publik statik astinet"),
     ("IP Transit", r"^ip transit(?!.*ddos)|ip peering"),
     ("Global Internet", r"global link|cdn connectivity|content aggregator|specific content|data secured"),
   ]),
   ("Enterprise Network Solution", "Jaringan privat antar lokasi, SD-WAN, dan solusi konektivitas end-to-end.", [
     ("SD-WAN", r"sd-?wan|cloudx hub"),
     ("VPN IP", r"vpn ip|mpls|global vpn"),
     ("Metro Ethernet", r"metro|sl wdm|global ethernet|remote ncix|telin cloud exchange"),
     ("Astinet Enterprise Connectivity Suite", r"^astinet enterprise connectivity suite"),
   ]),
   ("Broadband Bisnis", "Internet broadband untuk UMKM dan kantor cabang dengan biaya efisien.", [
     ("HSI Bisnis", r"^hsi|indihome|triple play|iptv"),
     ("Wifi Bisnis", r"wifi|wms|homespot|sooltanwifi|mesh"),
     ("sooltanNet", r"sooltannet"),
   ]),
 ]),
 ("Mobile & Communication", "dc", "Mobile & Voice", "#7a1424", [
   ("Mobile Enterprise", "Paket seluler korporat, B2B2C, dan perangkat untuk karyawan.", [
     ("Paket Korporat", r"compack|enterprise plus|teamplan|combo postpaid|halo|enterprise connectivity neo|nsp corporate|aparatur|ukm plus|bulk package|internet corporate|mobile internet|b2b2c|orbit|broadband b2b2c|gbr|femtocell"),
     ("Device Bundling", r"device bundling|mobile device"),
   ]),
   ("Voice & Messaging", "Layanan suara, SIP trunk, dan pesan A2P untuk komunikasi bisnis.", [
     ("SIP Trunk", r"sip trunk"),
     ("Fixed Voice", r"pstn|fixed voice|telkom lokal|sljj|sli 007|unicall|vote call|split charging|telkom premium|pooling voice|phone multi|itfs|toll free|hosted pbx|call orchestrator"),
     ("Messaging & Masking", r"sms|masking|voice otp|ngage|smart voice|touch to talk|2 way"),
   ]),
 ]),
 ("Security & Data Center", "dp", "Cloud & Security", "#0f4d4a", [
   ("Cyber Security", "Proteksi jaringan dan aplikasi dari serangan siber.", [
     ("DDoS Protection", r"ddos"),
     ("Managed Security Service", r"soc|security|firewall|cybersecurity|cti|cpa|breach"),
   ]),
   ("Data Center & Cloud", "Colocation, cloud publik/privat, dan disaster recovery.", [
     ("Colocation & Data Center", r"collocation|colocation|neucentrix|data center|tape safe"),
     ("Cloud Service", r"cloud|azure|oracle|sap|backup|disaster|pdns"),
   ]),
 ]),
 ("IoT & Smart City", "dp", "IoT", "#5b3a00", [
   ("Internet of Things", "Platform IoT, smart building, dan sensor untuk operasional.", [
     ("IoT Platform", r"antares|iot|smart (building|home|water|metering)|gate system"),
     ("Smart Mobility", r"parking|access control|visitor|its"),
   ]),
   ("Smart Government", "Dashboard dan aplikasi layanan publik pemerintah.", [
     ("Smart Dashboard", r"dashboard|idsg|control center|e-lapor|e-pemda|112|spgdt"),
   ]),
 ]),
 ("Digital IT Service", "ds", "IT Service", "#2b1f63", [
   ("Enterprise Application", "Aplikasi bisnis, ERP, core banking, dan produktivitas.", [
     ("Core Banking & Finance", r"core banking|alphabits|cash management|satu|debit link|payroll|finance"),
     ("Business Application", r"bosnet|ingenium|arium|humancloudz|office|workspace|microsoft|google|chromebook|gemini|enterprise application|software|koperasi|point of sale|cashless|seat management|mdm|field force|smart tax|blackberry"),
   ]),
   ("Health & Insurance Tech", "Solusi klaim, layanan kesehatan, dan analitik medis.", [
     ("Health Solution", r"adclaim|admedika|adkes|health|healthical|medika|mcu|manage care|admobile"),
   ]),
 ]),
 ("Customer Experience & BPO", "ds", "CX & BPO", "#4a2a12", [
   ("Contact Center & CRM", "Contact center omnichannel, CRM, dan layanan pelanggan.", [
     ("Contact Center", r"contact center|omnichannel|i-assist|call center|olive|service desk|crm"),
   ]),
   ("Business Process Outsourcing", "Outsourcing proses SDM, keuangan, dan pengadaan.", [
     ("Shared Service", r"sso|hr outsource|procurement|aci "),
   ]),
   ("Digital Advertising & Payment", "Iklan digital, pembayaran, dan QRIS.", [
     ("Digital Advertising", r"advertis|signage|media placement|darts|messaging digital|measurement"),
     ("Payment", r"finpay|qris|wicopay|payment"),
   ]),
 ]),
]

l1s, l2s, l3s, l4s = [], [], [], []
l3rules = []
for i, (n1, pil, dom, color, l2list) in enumerate(TAX):
    id1 = "l1-" + slug(n1)
    l1s.append({"id": id1, "code": f"BP-{i+1:02d}", "name": n1, "pillar": pil, "color": color, "order": i + 1, "l2": []})
    for j, (n2, d2, l3list) in enumerate(l2list):
        id2 = "l2-" + slug(n2)
        l2s.append({"id": id2, "code": f"PP-{i+1:02d}{j+1:02d}", "name": n2, "l1": id1, "techDomain": dom, "desc": d2, "l3": []})
        l1s[-1]["l2"].append(id2)
        for k, (n3, rx) in enumerate(l3list):
            id3 = "l3-" + slug(n3)
            l3s.append({"id": id3, "code": f"BP{i+1}{j+1}{k+1:02d}", "name": n3, "l2": [id2], "l4": []})
            l2s[-1]["l3"].append(id3)
            l3rules.append((re.compile(rx, re.I), id3))

L3 = {x["id"]: x for x in l3s}
seen = set()
def ptype(name, sol_type):
    if re.search(r"bundl|\+", name, re.I): return "bundling"
    if sol_type == "Custom": return "custom"
    return "single"

# owners/PIC dummy
POS = ["Dina Kartika", "Rizky Pratama", "Sekar Ayuningtyas", "Bayu Nugroho", "Laras Wulandari"]
for x in rows:
    name = x["Commercial Product Name"].strip().rstrip("?").strip()
    if not name or name.lower() in seen: continue
    target = None
    for rx, id3 in l3rules:
        if rx.search(name): target = id3; break
    if not target: continue
    seen.add(name.lower())
    pid = x["Product ID"].strip() or ("IDMYTENS" + hashlib.md5(name.encode()).hexdigest()[:5].upper())
    retired = x["isProductRetired"] == "TRUE" or "retire" in name.lower()
    h = int(hashlib.md5(name.encode()).hexdigest(), 16)
    lifecycle = "Retired" if retired else ("Planned" if h % 23 == 0 else ("Sunset" if h % 19 == 0 else "Active"))
    l4 = {
        "id": "l4-" + slug(name), "productId": pid, "name": name, "l3": target,
        "type": ptype(name, x["Solution Type"]),
        "partner": x["Partner Name"] or "Telekomunikasi Indonesia, PT",
        "businessLine": x["Business Line"] or "-", "solutionCategory": x["Solution Category"] or "-",
        "classification": x["Classification"] or "-", "serviceUsage": x["Service Usage"] or "-",
        "contractCategory": x["Contract Category"] or "-", "solutionType": x["Solution Type"] or "-",
        "guardian": x["Guardian Classification"] if x["Guardian Classification"] not in ("No", "") else None,
        "rdm": {k: x["RDM " + k] or "0" for k in ["DGS", "DSS", "DPS", "RBS"]},
        "lifecycle": lifecycle, "owner": POS[h % len(POS)],
        "source": "DCS" if x["Service Usage"] == "Layanan Mitra" and h % 4 == 0 else "PRIME",
        "seed": h % 1000,
    }
    l4s.append(l4)
    L3[target]["l4"].append(l4["id"])

# Make sure the hand-written Astinet solution exists
sol = {"id": "l4-astinet-enterprise-connectivity-suite", "productId": "SOL-20260310001", "name": "Astinet Enterprise Connectivity Suite",
       "l3": "l3-astinet-enterprise-connectivity-suite", "type": "custom", "partner": "Telekomunikasi Indonesia, PT",
       "businessLine": "Enterprise Connectivity", "solutionCategory": "Digital Connectivity", "classification": "Non-POTS",
       "serviceUsage": "Layanan Telkom", "contractCategory": "NGTMA Direct Contract, GTMA (OBL)", "solutionType": "Custom",
       "guardian": "SD-WAN", "rdm": {"DGS": "30", "DSS": "30", "DPS": "30", "RBS": "30"}, "lifecycle": "Planned",
       "owner": "Dina Kartika", "source": "PRIME", "seed": 11}
l4s.append(sol); L3[sol["l3"]]["l4"].append(sol["id"])

# N:M — Astinet also appears under Enterprise Network Solution; DDoS under Internet Dedicated
L3["l3-astinet"]["l2"].append("l2-enterprise-network-solution")
L3["l3-ddos-protection"]["l2"].append("l2-internet-dedicated")
for l2 in l2s:
    if l2["id"] == "l2-enterprise-network-solution": l2["l3"].append("l3-astinet")
    if l2["id"] == "l2-internet-dedicated": l2["l3"].append("l3-ddos-protection")

# drop empty L3
l3s = [x for x in l3s if x["l4"]]
ok3 = {x["id"] for x in l3s}
for l2 in l2s: l2["l3"] = [i for i in l2["l3"] if i in ok3]

json.dump({"pillars": PILLARS, "l1": l1s, "l2": l2s, "l3": l3s, "l4": l4s},
          open(os.path.join(HERE, "..", "src", "data", "taxonomy.json"), "w"), ensure_ascii=False, indent=1)
print(len(l1s), len(l2s), len(l3s), len(l4s))
for l3 in l3s: print(l3["id"], len(l3["l4"]))
