"""Aggiunge o sostituisce gli appunti riassunti (HTML) di un capitolo in studio/corsi/<corso>/appunti.py.

Uso:  python3 studio/appunti_capitolo.py --corso cg 7 appunti7.html
L'HTML contiene solo il corpo (h2, ul, table, div.ricorda, div.formule...): il riquadro «Il capitolo in breve» lo aggiunge cartelle.py da sintesi.py."""
import argparse, importlib.util
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("--corso", required=True)
ap.add_argument("n", type=int)
ap.add_argument("file", type=Path)
a = ap.parse_args()
q = Path(__file__).parent / "corsi" / a.corso / "appunti.py"
d = {}
if q.exists():
    spec = importlib.util.spec_from_file_location("appunti", q)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    d = dict(m.APPUNTI)
d[a.n] = a.file.read_text()
out = '"""Appunti riassunti per capitolo (HTML): parole e struttura diverse dalla lezione (schemi, frecce, tabelle di confronto). Si aggiornano con studio/appunti_capitolo.py."""\n\nAPPUNTI = {\n'
out += "".join(f"{k}: {d[k]!r},\n" for k in sorted(d)) + "}\n"
q.write_text(out)
print("capitoli con appunti:", sorted(d))
