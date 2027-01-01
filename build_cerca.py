"""Elenco per la ricerca del sito (docs/data/cerca.json): piloti, gare e circuiti con la riga utile già pronta.
Ogni voce: [serie, nome, riga, indirizzo, altre parole da cercare]."""
import json
import unicodedata
from pathlib import Path
from urllib.parse import quote

D = Path(__file__).parent / "docs" / "data"
j = lambda n: json.loads((D / n).read_text())
slug, out = j("slug-piloti.json"), []
num = lambda p: f"{p:g}".replace(".", ",")
pl = lambda n, uno, piu: f"{n} {uno if n == 1 else piu}"

for p in sorted(j("roster.json"), key=lambda p: p.get("posizione") or 99):
    if p.get("nome"):
        riga = f"{p['posizione']}° nel Mondiale, {num(p['punti'])} punti, {p['team']}" if p.get("posizione") else (p.get("team") or "")
        out.append(["f1", p["nome"], riga, slug["f1"].get(str(p["numero"])) or f"pilota.html?n={p['numero']}", f"{p.get('acronimo') or ''} {p['numero']} {p.get('team') or ''}"])
ordine = {"MotoGP": 0, "Moto2": 1, "Moto3": 2}
for i, p in sorted(j("motogp-piloti.json").items(), key=lambda x: (ordine.get(x[1].get("categoria"), 9), x[1].get("pos") or 99)):
    if p.get("nome") and p.get("categoria") in ordine:
        out.append(["moto", p["nome"], (f"{p['pos']}° in {p['categoria']}, {num(p.get('punti') or 0)} punti, " if p.get("pos") else p["categoria"] + ", ") + (p.get("team") or ""),
                    slug["moto"].get(i) or f"pilota-moto.html?id={i}", f"{p.get('numero') or ''} {p.get('team') or ''} {p.get('moto') or ''}"])
for g in sorted(j("events.json"), key=lambda g: g["inizio"], reverse=True):
    f = D / "gare" / f"{g['id']}.json"
    v = None
    if f.exists():
        v = next((r["nome"] for s in json.loads(f.read_text())["sessioni"] if s["tipo"] == "Race" for r in s.get("risultati") or [] if r.get("pos") == 1), None)
    sede = " (in Malesia)" if "Bahrain" in g["nome"] and g.get("paese") == "Malesia" else ""   # nome ufficiale «Bahrain Grand Prix in Malaysia»
    out.append(["f1", f"{g['nome']}{sede} {g['inizio'][:4]}", f"Ha vinto {v}, {g['circuito']}" if v else g["circuito"], f"gara.html?id={g['id']}", f"{g['circuito']} {g.get('localita') or ''} {g['paese']} gp"])
for g in sorted(j("motogp-gare.json").values(), key=lambda g: g["data"], reverse=True):
    v = next((r["nome"] for r in g["classifiche"].get("MotoGP") or [] if r.get("pos") == 1), None)
    out.append(["moto", f"{g['nome']} {g['data'][:4]}", f"Ha vinto {v}, {g['circuito']}" if v else g["circuito"], f"gara-moto.html?gp={quote(g['nome'])}", f"{g['circuito']} motogp"])
parole = lambda n: frozenset(unicodedata.normalize("NFD", n).encode("ascii", "ignore").decode().lower().split())
oggi = [parole(x[1]) for x in out if x[3].startswith("pilot")]
for p in sorted(j("storici.json")["piloti"], key=lambda p: (-(p.get("titoli") or 0), -(p.get("vittorie") or 0))):
    if not any(o <= parole(p["nome"]) for o in oggi) and ((p.get("vittorie") or 0) > 0 or p["stagioni"][-1] >= 2000):
        a = p["stagioni"]
        riga = (pl(p["titoli"], "titolo mondiale", "titoli mondiali") + ", " if p.get("titoli") else "") + (pl(p["vittorie"], "vittoria", "vittorie") if p.get("vittorie") else "nessuna vittoria") + (f", F1 dal {a[0]} al {a[-1]}" if a[0] != a[-1] else f", F1 nel {a[0]}")
        out.append(["f1", p["nome"], riga, f"storico.html?id={p['id']}", ""])
(D / "cerca.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
print("ricerca:", len(out), "voci")
