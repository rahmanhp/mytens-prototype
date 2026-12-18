"""Pemetaan produk L4 ke logo mock per merek (bukan logo resmi). Dipakai oleh build_catalog.py."""
import re
RULES = [
 ("astinet", r"astinet|dedicated internet"),
 ("sdwan", r"sd-?wan"),
 ("indibiz", r"\bhsi\b|indibiz|broadband internet|fixed broadband"),
 ("wifi", r"wifi|wi-fi|hotspot"),
 ("vpn", r"vpn|mpls"),
 ("metro", r"metro|e-line|e-lan|ethernet|clear channel|leased|ip ?vpn"),
 ("neucentrix", r"neucentrix|data cent|colocation|rack|hyperscale"),
 ("transit", r"ip transit|transit|peering|\bix\b|interconnect|backbone|backhaul|traffic|bandwidth|capacity|duct|dark fiber|ftth|fiber|ont|olt|access"),
 ("satelit", r"satel|vsat|transponder|telkomsat"),
 ("tower", r"tower|menara|colocation tower|site"),
 ("neucentrix", r"neucentrix|data cent|colocation|rack|hyperscale"),
 ("neucloud", r"cloud|iaas|paas|saas|vm\b|neucloud|storage|backup"),
 ("secure", r"secur|anti ?virus|protect|ddos|firewall|soc\b|cyber|waf"),
 ("antares", r"iot|antares|tracking|fleet|smart|sensor"),
 ("padi", r"padi|marketplace|commerce|procurement"),
 ("sms", r"sms|a2p|messag|otp|broadcast"),
 ("voice", r"voice|sip|call|pots|telephon|telepon|pbx|phone|itkp|fixed line|freephone|premium call|vas"),
 ("tv", r"iptv|tv\b|video|siaran|broadcast tv|ott"),
 ("music", r"music|musik|langit musik"),
 ("game", r"game|gaming|esport"),
 ("data", r"bigbox|big data|analytic|data|ai\b|insight|dashboard"),
 ("dev", r"software|develop|aplikasi|application|platform|managed app|system integra|implementation"),
 ("bpo", r"bpo|outsourc|contact cent|manpower|services? management|professional"),
 ("fintech", r"payment|finnet|fintech|billing|collection|health|medika"),
 ("property", r"property|properti|gedung|building|rent|sewa|lahan|aset|asset"),
]
def brand_of(name, l3="", l2="", l1="", dom=""):
    if re.search(r"bigbox", name, re.I): return "bigbox"
    for hay in (name, l3, l2):
        for b, rx in RULES:
            if re.search(rx, hay, re.I): return b
    d = (dom or "").lower()
    for key, b in [("internet","astinet"),("data communication","metro"),("voice","voice"),("cloud","neucloud"),("data center","neucentrix"),("cyber","secure"),("satellite","satelit"),("tower","tower"),("ott","tv"),("ai","data"),("property","property"),("infrastructure","transit"),("it & managed","dev"),("digital","digital")]:
        if key in d: return b
    return "digital"
