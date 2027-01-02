"""Dati per la nuova home (docs/data/home2027.json): andamento del 2026 gara per gara, calendario F1 2027 e tracciati.
Tracciati F1: github.com/bacinger/f1-circuits (licenza MIT). Buriram: ricalcato dalla mappa di Gpmat (Wikimedia Commons, CC BY-SA 3.0).
Calendario 2027: formula1.com/en/racing/2027 e motogp.com/en/calendar (letti il 23/12/2026).
Uso: python3 build_home2027.py f1-circuits.geojson"""
import glob, json, math, sys
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

GEO = {f["properties"]["id"]: f for f in json.load(open(sys.argv[1]))["features"]}
CAL = [("Bahrain", "bh-2002", "12-14 marzo", "2027-03-14"), ("Arabia Saudita", "sa-2021", "19-21 marzo", "2027-03-21"), ("Australia", "au-1953", "2-4 aprile", "2027-04-04"),
       ("Giappone", "jp-1962", "9-11 aprile", "2027-04-11"), ("Cina", "cn-2004", "16-18 aprile", "2027-04-18"), ("Miami", "us-2022", "30 aprile - 2 maggio", "2027-05-02"),
       ("Canada", "ca-1978", "21-23 maggio", "2027-05-23"), ("Monaco", "mc-1929", "4-6 giugno", "2027-06-06"), ("Portogallo", "pt-2008", "18-20 giugno", "2027-06-20"),
       ("Gran Bretagna", "gb-1948", "2-4 luglio", "2027-07-04"), ("Austria", "at-1969", "9-11 luglio", "2027-07-11"), ("Belgio", "be-1925", "23-25 luglio", "2027-07-25"),
       ("Ungheria", "hu-1986", "30 luglio - 1 agosto", "2027-08-01"), ("Italia", "it-1922", "3-5 settembre", "2027-09-05"), ("Spagna", "es-2026", "10-12 settembre", "2027-09-12"),
       ("Azerbaigian", "az-2016", "24-26 settembre", "2027-09-26"), ("Turchia", "tr-2005", "1-3 ottobre", "2027-10-03"), ("Singapore", "sg-2008", "8-10 ottobre", "2027-10-10"),
       ("Stati Uniti", "us-2012", "22-24 ottobre", "2027-10-24"), ("Messico", "mx-1962", "29-31 ottobre", "2027-10-31"), ("San Paolo", "br-1940", "5-7 novembre", "2027-11-07"),
       ("Las Vegas", "us-2023", "18-20 novembre", "2027-11-20"), ("Qatar", "qa-2004", "3-5 dicembre", "2027-12-05"), ("Abu Dhabi", "ae-2009", "10-12 dicembre", "2027-12-12")]
# Partenza delle gare, ora locale: "Official Grand Prix start times for 2027 F1 season confirmed", formula1.com, 9/12/2026. Thailandia: API MotoGP (08:00 UTC).
VIA = {"Bahrain": ("18:00", "Asia/Bahrain"), "Arabia Saudita": ("21:00", "Asia/Riyadh"), "Australia": ("15:00", "Australia/Melbourne"), "Giappone": ("15:00", "Asia/Tokyo"), "Cina": ("15:00", "Asia/Shanghai"),
       "Miami": ("16:00", "America/New_York"), "Canada": ("15:00", "America/Toronto"), "Monaco": ("15:00", "Europe/Monaco"), "Portogallo": ("15:00", "Europe/Lisbon"), "Gran Bretagna": ("15:00", "Europe/London"),
       "Austria": ("15:00", "Europe/Vienna"), "Belgio": ("15:00", "Europe/Brussels"), "Ungheria": ("15:00", "Europe/Budapest"), "Italia": ("15:00", "Europe/Rome"), "Spagna": ("15:00", "Europe/Madrid"),
       "Azerbaigian": ("15:00", "Asia/Baku"), "Turchia": ("15:00", "Europe/Istanbul"), "Singapore": ("20:00", "Asia/Singapore"), "Stati Uniti": ("15:00", "America/Chicago"), "Messico": ("14:00", "America/Mexico_City"),
       "San Paolo": ("14:00", "America/Sao_Paulo"), "Las Vegas": ("20:00", "America/Los_Angeles"), "Qatar": ("19:00", "Asia/Qatar"), "Abu Dhabi": ("17:00", "Asia/Dubai"), "Thailandia": ("15:00", "Asia/Bangkok")}
inizio = lambda nome, giorno: datetime.fromisoformat(f"{giorno}T{VIA[nome][0]}").replace(tzinfo=ZoneInfo(VIA[nome][1])).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
ANTIORARI = {"sa-2021", "us-2022", "us-2012", "br-1940", "az-2016", "tr-2005", "sg-2008", "ae-2009", "us-2023"}
VERSO_IGNOTO = {"es-2026", "jp-1962"}   # verso non verificato (o tracciato a otto): niente giro animato
BURIRAM = [(52, 343), (100, 243), (150, 138), (188, 55), (198, 38), (214, 35), (300, 54), (420, 82), (560, 113), (640, 132), (780, 147), (925, 168), (948, 180), (955, 202), (946, 226), (922, 235),
           (780, 217), (600, 191), (440, 168), (320, 152), (290, 156), (264, 174), (205, 233), (146, 291), (137, 306), (143, 328), (165, 341), (207, 356), (240, 350), (264, 332), (288, 290), (307, 254),
           (330, 236), (362, 231), (470, 243), (572, 256), (594, 267), (602, 290), (618, 385), (609, 410), (586, 424), (558, 419), (535, 398), (504, 376), (468, 368), (430, 375), (385, 401), (350, 413), (250, 417), (110, 428), (36, 433), (20, 425), (22, 406)]


def area(p):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2


def traccia(p):
    """Linea morbida chiusa (Catmull-Rom) in un riquadro largo o alto al massimo 1000."""
    x0, y0 = min(a for a, _ in p), min(b for _, b in p)
    l, h = max(a for a, _ in p) - x0, max(b for _, b in p) - y0
    k = 1000 / max(l, h)
    p = [((a - x0) * k, (b - y0) * k) for a, b in p]
    n, d = len(p), f"M{p[0][0]:.0f} {p[0][1]:.0f}"
    for i in range(n):
        a, b, c, e = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        t = 6
        d += f"C{b[0]+(c[0]-a[0])/t:.0f} {b[1]+(c[1]-a[1])/t:.0f} {c[0]-(e[0]-b[0])/t:.0f} {c[1]-(e[1]-b[1])/t:.0f} {c[0]:.0f} {c[1]:.0f}"
    return {"d": d + "Z", "l": round(l * k), "h": round(h * k)}


def da_geo(i):
    c = GEO[i]["geometry"]["coordinates"]
    lat = math.radians(c[0][1])
    p = [(x * math.cos(lat), -y) for x, y in c]
    if p[0] == p[-1]:
        p = p[:-1]
    orario = area(p) > 0          # y verso il basso: area positiva = senso orario
    if orario == (i in ANTIORARI):
        p.reverse()
    return traccia(p)


f1 = []
for nome, i, date, gara in CAL:
    pr = GEO[i]["properties"]
    f1.append({"nome": nome, "date": date, "gara": gara, "inizio": inizio(nome, gara), "circuito": pr["Name"], "metri": pr["length"], "giro": i not in VERSO_IGNOTO, **da_geo(i)})
moto = [{"nome": "Thailandia", "date": "5-7 marzo", "gara": "2027-03-07", "inizio": inizio("Thailandia", "2027-03-07"), "circuito": "Chang International Circuit", "metri": None, "giro": True, **traccia([(float(a), float(b)) for a, b in BURIRAM])}]

# ---- andamento 2026
PG, PS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], [8, 7, 6, 5, 4, 3, 2, 1]
corto = lambda n: n.replace("Gran Premio ", "").replace("GP ", "").removeprefix("d'").removeprefix("dell'").removeprefix("del ").removeprefix("della ").removeprefix("degli ").removeprefix("di ")


def andamento(gare, finale, quanti=10):
    primi = finale[:quanti]
    tot, out = {p["id"]: 0 for p in primi}, []
    tutti = {}   # tutti i piloti, non solo i primi 10 di fine anno: serve per la posizione vera dopo ogni gara (a pari punti, stessa posizione)
    for g in gare:
        for k, v in g["punti"].items():
            tutti[k] = tutti.get(k, 0) + v
            if k in tot:
                tot[k] += v
        out.append({"nome": g["nome"], "vince": g["vince"], "punti": [round(tot[p["id"]]) for p in primi],
                    "pos": [1 + sum(v > tot[p["id"]] for v in tutti.values()) for p in primi]})
    for p in primi:
        assert tot[p["id"]] == p["punti"], f"i punti non tornano: {p['nome']} {tot[p['id']]} / {p['punti']}"
    return {"piloti": [{"nome": p["nome"], "colore": p["colore"]} for p in primi], "gare": out}


gf = []
for d in sorted((json.load(open(f)) for f in glob.glob("docs/data/gare/*.json")), key=lambda d: d["inizio"]):
    if not d["inizio"].startswith("2026"):
        continue
    pt, vince = {}, None
    for s in d["sessioni"]:
        T = {"Race": PG, "Sprint": PS}.get(s["tipo"])
        for r in (s.get("risultati") or []) if T else []:
            if r.get("pos") and r["pos"] <= len(T):
                pt[r["numero"]] = pt.get(r["numero"], 0) + T[r["pos"] - 1]
            if s["tipo"] == "Race" and r.get("pos") == 1:
                vince = r["nome"]
    gf.append({"nome": corto(d["nome"]), "punti": pt, "vince": vince})
st = [{"id": p["numero"], **p} for p in json.load(open("docs/data/standings.json"))["piloti"]]

MARCA = {"Ducati": "C8102E", "Aprilia": "2B8A3E", "KTM": "F26B1D", "Honda": "1D4FA3", "Yamaha": "0B7FD1"}
gm = []
for g in sorted(json.load(open("docs/data/motogp-gare.json")).values(), key=lambda g: g["data"]):
    pt = {}
    for k in ("MotoGP", "MotoGP sprint"):
        for r in g["classifiche"].get(k) or []:
            pt[r["nome"]] = pt.get(r["nome"], 0) + (r["punti"] or 0)
    gm.append({"nome": corto(g["nome"]), "punti": pt, "vince": next(r["nome"] for r in g["classifiche"]["MotoGP"] if r["pos"] == 1)})
sm = [{**p, "id": p["nome"], "colore": MARCA.get(p["moto"], "777777")} for p in json.load(open("docs/data/motogp-classifica.json"))["categorie"]["MotoGP"]]

# L'Australia (25/10/2026) manca nei dati: l'API MotoGP ha la sprint ma non l'ordine d'arrivo della gara. I punti del weekend si ricavano per differenza dai totali ufficiali.
if not any(g["nome"] == "Australia" for g in gm):
    avuti = {}
    for g in gm:
        for k, v in g["punti"].items():
            avuti[k] = avuti.get(k, 0) + v
    resto = {p["id"]: p["punti"] - avuti.get(p["id"], 0) for p in sm}
    assert sum(resto.values()) == 140 + 49 and min(resto.values()) >= 0, "la differenza non è un weekend intero"
    # Di Giannantonio: 32 punti, meno i 7 della sprint (terzo, API ufficiale) = 25, cioè la vittoria
    assert resto["Fabio Di Giannantonio"] - 7 == 25
    gm.insert(next(i for i, g in enumerate(gm) if g["nome"] == "Malesia"), {"nome": "Australia", "punti": resto, "vince": "Fabio Di Giannantonio"})
out = {"f1": {"calendario": f1, "stagione": andamento(gf, st)}, "moto": {"calendario": moto}}
try:
    out["moto"]["stagione"] = andamento(gm, sm)
except AssertionError as e:
    print("MotoGP:", e)
json.dump(out, open("docs/data/home2027.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("gare F1", len(gf), "MotoGP", len(gm), "stagione moto:", "stagione" in out["moto"])
