"""Cartelle per capitolo di un corso universitario: video lezione, mappa concettuale (PDF orizzontale), appunti (PDF),
domande ed esercizi (PDF). Stile classico: fondo bianco, carattere da libro, linee nere sottili.

Uso:  python3 studio/cartelle.py --corso cg [--video DIR] [--uscita DIR] [--zip]
  - i capitoli (titoli e slide) si leggono da video/lezione_testi_<corso>/argN.py: mappa e appunti automatici partono da lì
  - i dati del corso stanno in studio/corsi/<corso>/: info.json, sintesi.py (BREVE, FORMULE), appunti.py (APPUNTI), esame.js (DOMANDE, ESERCIZI)
  - --video: cartella con i video NN.mp4 (scaricati con studio/scarica_lezioni.sh); senza video le cartelle hanno solo i PDF
  - --zip: crea anche «<cartella> (con video).zip» e «<nome> - solo PDF.zip» accanto alla cartella di uscita
Video, PDF e zip non vanno mai nel repository: si creano nella scratchpad e si mandano all'utente."""
import argparse, html, importlib, json, re, shutil, subprocess, sys, types
from pathlib import Path
from playwright.sync_api import sync_playwright

QUI = Path(__file__).parent
RADICE = QUI.parent
ap = argparse.ArgumentParser()
ap.add_argument("--corso", required=True)
ap.add_argument("--video", type=Path)
ap.add_argument("--uscita", type=Path)
ap.add_argument("--zip", action="store_true")
ARGS = ap.parse_args()
DATI = QUI / "corsi" / ARGS.corso
INFO = json.loads((DATI / "info.json").read_text())
ETICH = INFO.get("etichetta", "Capitolo")   # «Argomento» per i corsi i cui documenti si chiamano così
CORSO = INFO["nome"]
sys.path.insert(0, str(DATI))


def _modulo(nome, attr):
    try:
        return getattr(importlib.import_module(nome), attr)
    except (ModuleNotFoundError, AttributeError):
        return {}


BREVE, FORMULE, APPUNTI = _modulo("sintesi", "BREVE"), _modulo("sintesi", "FORMULE"), _modulo("appunti", "APPUNTI")


def capitoli():
    """Legge i capitoli dai testi della video lezione (S finta: solo i dati, senza caricare lezione.py)."""
    pkg_nome = f"lezione_testi_{ARGS.corso}"
    pkg = types.ModuleType(pkg_nome)
    pkg.__path__ = [str(RADICE / "video" / pkg_nome)]
    pkg.S = lambda tipo, titolo, voci, **k: {"tipo": tipo, "titolo": titolo, "voci": [[v[0], v[1]] for v in voci],
                                            **({"colonne": k["colonne"]} if k.get("colonne") else {})}
    sys.modules[pkg_nome] = pkg
    out = []
    for f in sorted(Path(pkg.__path__[0]).glob("arg[0-9]*.py"), key=lambda f: int(re.search(r"arg(\d+)", f.name).group(1))):
        n = int(re.search(r"arg(\d+)", f.name).group(1))
        m = importlib.import_module(f"{pkg_nome}.arg{n}")
        out.append({"n": n, "titolo": m.TITOLO, "intro": m.INTRO, "slide": m.SCHERMATE})
    return out


CAP = capitoli()
OUT = (ARGS.uscita or (Path.cwd() / f"{CORSO} - capitoli")).resolve()
VIDEO = ARGS.video

# domande ed esercizi dal file JS (sono oggetti JS: si convertono con node)
if (DATI / "esame.js").exists():
    dati = json.loads(subprocess.check_output(["node", "-e", (DATI / "esame.js").read_text() + ";console.log(JSON.stringify({DOMANDE,ESERCIZI}))"]))
    DOM, ESE = dati["DOMANDE"], dati["ESERCIZI"]
else:
    DOM, ESE = {}, {}

esc = lambda s: html.escape(s, quote=False)
md = lambda s: re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", esc(s))
plain = lambda s: s.replace("**", "")


def taglia(s, n):
    return s if len(s) <= n else s[: s.rfind(" ", 0, n)].rstrip(",;:·") + "…"


def foglia(v, tipo):
    p = [x.strip() for x in v.split("|")]
    if tipo == "tabella" and len(p) > 2:
        return taglia(plain(p[0]) + ": " + plain(p[1]), 80)
    h = plain(p[0])
    if len(p) == 1:
        return taglia(h, 80)
    tutto = h + ": " + plain(p[1])
    if len(tutto) <= 80 or len(h) < 16 or "**" not in p[0]:
        return taglia(tutto, 80)
    return taglia(h, 80)


BASE_CSS = """
@page{margin:0}
*{box-sizing:border-box}
html,body{margin:0;background:#fff;color:#000}
body{font-family:'Bitstream Charter','Liberation Serif','DejaVu Serif',serif}
"""

MAPPA_CSS = BASE_CSS + """
.pag{width:297mm;height:210mm;padding:11mm 12mm 10mm;position:relative;page-break-after:always;overflow:hidden}
.pag:last-child{page-break-after:auto}
.int{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid #000;padding-bottom:2mm;font-size:10pt}
.int b{font-size:12pt}
.area{position:absolute;left:12mm;right:12mm;top:22mm;bottom:12mm;display:grid;grid-template-columns:1fr 62mm 1fr;column-gap:16mm}
.col{display:flex;flex-direction:column;justify-content:space-around;gap:4mm;min-height:0}
.centro{display:flex;align-items:center;justify-content:center}
.radice{border:3px double #000;border-radius:7mm;padding:6mm 5mm;text-align:center;font-weight:bold;font-size:15pt;line-height:1.2;background:#fff;position:relative;z-index:2}
.radice small{display:block;font-weight:normal;font-size:9pt;margin-top:2mm;font-style:italic}
.ramo{border:1px solid #000;padding:2.2mm 3mm;background:#fff;position:relative;z-index:2}
.ramo h3{margin:0 0 1.2mm;font-size:10.5pt;text-transform:uppercase;letter-spacing:.02em;border-bottom:.5px solid #000;padding-bottom:.8mm}
.ramo ul,.ramo ol{margin:0;padding-left:4.5mm;font-size:9pt;line-height:1.28}
.ramo li{margin:0}
.ramo.ricorda{border-width:2px}
.ramo.ricorda h3::after{content:"  ★";}
svg{position:absolute;inset:0;width:100%;height:100%;z-index:1;overflow:visible}
"""

MAPPA_JS = """
function disegna(){
  document.querySelectorAll('.pag').forEach(p=>{
    const area=p.querySelector('.area'), svg=p.querySelector('svg'), r=p.querySelector('.radice');
    // riduce il testo finché tutto sta nella pagina
    let fs=9;
    const troppo=()=>[...p.querySelectorAll('.col')].some(c=>c.scrollHeight>c.clientHeight+1);
    while(troppo()&&fs>6.2){fs-=0.2;p.querySelectorAll('.ramo ul,.ramo ol').forEach(u=>u.style.fontSize=fs+'pt');p.querySelectorAll('.ramo h3').forEach(h=>h.style.fontSize=(fs+1.3)+'pt')}
    const A=area.getBoundingClientRect(), R=r.getBoundingClientRect();
    let s='';
    p.querySelectorAll('.ramo').forEach(b=>{
      const B=b.getBoundingClientRect(), sx=B.left>R.right;
      const x1=(sx?R.right:R.left)-A.left, y1=R.top+R.height/2-A.top;
      const x2=(sx?B.left:B.right)-A.left, y2=B.top+B.height/2-A.top;
      s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-width="0.8"/>`;
    });
    svg.innerHTML=s;
  });
  document.body.dataset.pronto='1';
}
document.fonts.ready.then(disegna);
"""


def html_mappa(c):
    rami = c["slide"]
    gruppi = [rami[i:i + 8] for i in range(0, len(rami), 8)]
    if len(gruppi) > 1 and len(gruppi[-1]) < 4:  # bilancia le pagine
        tutti = rami
        m = (len(tutti) + 1) // 2
        gruppi = [tutti[:m], tutti[m:]]
    pagine = []
    for gi, g in enumerate(gruppi):
        meta = (len(g) + 1) // 2
        def box(s):
            L = "ol" if s["tipo"] == "flusso" else "ul"
            voci = "".join(f"<li>{md(foglia(v[0], s['tipo']))}</li>" for v in s["voci"])
            return f'<div class="ramo {s["tipo"]}"><h3>{md(s["titolo"])}</h3><{L}>{voci}</{L}></div>'
        parte = f" ({gi + 1}/{len(gruppi)})" if len(gruppi) > 1 else ""
        pagine.append(f"""<div class="pag"><div class="int"><b>Mappa concettuale{parte}</b><span>{CORSO} · {ETICH} {c['n']}</span></div>
<div class="area"><svg></svg><div class="col">{''.join(box(s) for s in g[:meta])}</div>
<div class="centro"><div class="radice">{md(c['titolo'])}<small>{ETICH} {c['n']}</small></div></div>
<div class="col">{''.join(box(s) for s in g[meta:])}</div></div></div>""")
    return f"<!doctype html><html lang=it><meta charset=utf-8><style>{MAPPA_CSS}</style><body>{''.join(pagine)}<script>{MAPPA_JS}</script></body></html>"


TESTO_CSS = BASE_CSS + """
@page{size:A4;margin:22mm 22mm 20mm}
body{font-size:11.5pt;line-height:1.5;text-align:justify;hyphens:auto}
h1{font-size:19pt;margin:0 0 2mm;text-align:left;font-weight:bold}
.sopra{font-size:10pt;text-transform:uppercase;letter-spacing:.12em;margin-bottom:3mm}
.linea{border:0;border-top:1.5px solid #000;margin:4mm 0 6mm}
.intro{font-style:italic;margin:0 0 6mm}
h2{font-size:13.5pt;margin:7mm 0 2.5mm;text-align:left;break-after:avoid}
h2 .num{font-weight:normal;margin-right:2mm}
p{margin:0 0 2.6mm}
.voce{margin:0 0 2.6mm}
.ricorda{border:1px solid #000;padding:3mm 4mm;margin:2mm 0 4mm;break-inside:avoid}
.ricorda .tit{font-variant:small-caps;font-weight:bold;margin-bottom:1.5mm;letter-spacing:.04em}
table{border-collapse:collapse;width:100%;margin:2mm 0 3.5mm;font-size:10.3pt;text-align:left;break-inside:avoid}
th,td{border:.6pt solid #000;padding:1.6mm 2.2mm;vertical-align:top}
th{font-weight:bold;background:#fff}
ol.passi{margin:0 0 3mm;padding-left:6mm}
ol.passi li{margin-bottom:1.6mm}
.d{margin:0 0 5mm;break-inside:avoid}
.d .q{font-weight:bold;margin-bottom:1.5mm}
.d ul{margin:0;padding-left:6mm}
.d li{margin-bottom:.8mm}
.calc{font-family:'Liberation Mono','DejaVu Sans Mono',monospace;font-size:10pt;text-align:left}
.ris{font-weight:bold}
.nota{font-size:10pt;font-style:italic;margin-bottom:5mm}
.righe{border-bottom:.4pt solid #999;height:7mm}
"""


APPUNTI_CSS = """
body{font-size:11pt;line-height:1.38;text-align:left}
h2{font-size:12pt;margin:5mm 0 1.5mm;border-bottom:.5pt solid #000;padding-bottom:.6mm}
.breve{border:1.2pt solid #000;padding:3mm 4mm;margin:0 0 4mm}
.breve .tit,.formule .tit{font-variant:small-caps;font-weight:bold;letter-spacing:.05em;margin-bottom:1mm}
.formule{border:.6pt solid #000;border-left:3pt solid #000;padding:2.5mm 4mm;margin:0 0 3mm}
.formule div.f{font-family:'Liberation Mono','DejaVu Sans Mono',monospace;font-size:9.6pt;margin:.8mm 0}
ul.n,ol.n{margin:0 0 1mm;padding-left:5.5mm}
ul.n li,ol.n li{margin:0 0 .9mm}
.ricorda{padding:2mm 3.5mm;margin:1mm 0 2mm}
table{font-size:9.6pt;margin:1mm 0 2mm}
th,td{padding:1.1mm 1.8mm}
"""


def nota(v):
    p = v.split("|")
    return md(p[0]) + (" — " + "; ".join(md(x) for x in p[1:]) if len(p) > 1 else "")


def breve(c):
    b = BREVE.get(c["n"]) or c.get("intro", "")
    return f'<div class="breve"><div class="tit">Il capitolo in breve</div>{esc(b)}</div>' if b else ""


def html_appunti(c):
    """Appunti riassunti: l'idea del capitolo, le formule, e per ogni argomento solo i punti (niente parlato della lezione)."""
    if c["n"] in APPUNTI:   # appunti scritti a mano: parole e struttura diverse dalla lezione
        return f"""<!doctype html><html lang=it><meta charset=utf-8><style>{TESTO_CSS}{APPUNTI_CSS}@page{{margin:22mm {MARGINE_NOTE} 20mm 18mm}}
.blocchi td{{width:50%}} .d{{font-size:9pt;color:#333}} .calc{{font-family:'Liberation Mono',monospace;font-size:9.6pt}}</style><body>
<div class="sopra">{CORSO} · {ETICH} {c['n']} · appunti</div><h1>{md(c['titolo'])}</h1><hr class="linea">
{breve(c)}{APPUNTI[c['n']]}</body></html>"""
    corpo = []
    for i, s in enumerate(c["slide"], 1):
        h = f'<h2>{c["n"]}.{i}&nbsp; {md(s["titolo"])}</h2>'
        if s["tipo"] == "tabella":
            righe = [v[0].split("|") for v in s["voci"]]
            n = max(len(r) for r in righe)
            th = "<tr>" + "".join(f"<th>{md(x)}</th>" for x in s["colonne"]) + "</tr>" if s.get("colonne") else ""
            tr = "".join("<tr>" + "".join(f"<td>{md(r[k] if k < len(r) else '')}</td>" for k in range(n)) + "</tr>" for r in righe)
            corpo.append(f"{h}<table>{th}{tr}</table>")
        elif s["tipo"] == "ricorda":
            corpo.append(f'{h}<div class="ricorda"><ul class="n">{"".join(f"<li>{nota(v[0])}</li>" for v in s["voci"])}</ul></div>')
        else:
            L = "ol" if s["tipo"] == "flusso" else "ul"
            corpo.append(f'{h}<{L} class="n">{"".join(f"<li>{nota(v[0])}</li>" for v in s["voci"])}</{L}>')
    f = "".join(f'<div class="f">{esc(x)}</div>' for x in FORMULE.get(c["n"], []))
    return f"""<!doctype html><html lang=it><meta charset=utf-8><style>{TESTO_CSS}{APPUNTI_CSS}@page{{margin:22mm {MARGINE_NOTE} 20mm 18mm}}</style><body>
<div class="sopra">{CORSO} · {ETICH} {c['n']} · appunti</div><h1>{md(c['titolo'])}</h1><hr class="linea">
{breve(c)}
<div class="formule"><div class="tit">Formule e regole da sapere</div>{f}</div>{''.join(corpo)}</body></html>"""


def html_domande(c):
    n = str(c["n"])
    d = "".join(f'<div class="d"><div class="q">{k}. {x["d"]}</div><div class="nota">Punti da toccare:</div><ul>{"".join(f"<li>{p}</li>" for p in x["p"])}</ul></div>'
                for k, x in enumerate(DOM.get(n, []), 1))
    e = "".join(f'<div class="d"><div class="q">Esercizio {k}{" (esempio degli appunti)" if x["src"] == "appunti" else " (allenamento)"}. {x["t"]}</div>'
                f'<ol class="passi calc">{"".join(f"<li>{p}</li>" for p in x["s"])}</ol><div class="ris">Risultato: {x["r"]}</div></div>'
                for k, x in enumerate(ESE.get(n, []), 1))
    if not e:
        e = "<p>In questo capitolo non ci sono calcoli: all'esame arriva come domanda aperta.</p>"
    return f"""<!doctype html><html lang=it><meta charset=utf-8><style>{TESTO_CSS}.d .nota{{margin:0 0 1mm}}</style><body>
<div class="sopra">{CORSO} · {ETICH} {c['n']}</div><h1>Domande ed esercizi</h1><hr class="linea">
<p class="nota">{esc(INFO.get("nota_esame", "Le domande qui sotto sono costruite dal programma e dagli appunti: non sono domande vere d'esame."))}</p>
<h2>Domande aperte</h2>{d}<h2>Esercizi</h2>{e}</body></html>"""


MARGINE_NOTE = "55mm"   # spazio libero a destra negli appunti, per le note a mano


def nome_cartella(c):
    t = re.sub(r"[:/\\?*\"<>|]", "", c["titolo"]).strip()
    return f"{ETICH} {c['n']:02d} - {t}"


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    piede = '<div style="width:100%;font-size:8pt;font-family:serif;text-align:center;color:#000"><span class="pageNumber"></span></div>'
    # appunti: margine destro largo e vuoto per scriverci sopra a mano (richiesta dell'utente: «così da prenderci appunti sopra»)
    piede_note = ('<div style="width:100%;font-size:8pt;font-family:serif;color:#000;position:relative;height:20mm">'
                  '<span style="position:absolute;left:18mm;right:' + MARGINE_NOTE + ';text-align:center;top:6mm"><span class="pageNumber"></span></span></div>')
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path="/opt/pw-browsers/chromium")
        pg = b.new_page()
        for c in CAP:
            d = OUT / nome_cartella(c)
            d.mkdir()
            v = VIDEO / f"{c['n']:02d}.mp4" if VIDEO else None
            if v and v.exists():
                shutil.copy(v, d / "1 - Video lezione.mp4")
            pg.set_content(html_mappa(c))
            pg.wait_for_function("document.body.dataset.pronto==='1'")
            pg.pdf(path=str(d / "2 - Mappa concettuale.pdf"), width="297mm", height="210mm", print_background=True)
            for nome, fn, destro in (("3 - Appunti.pdf", html_appunti, MARGINE_NOTE), ("4 - Domande ed esercizi.pdf", html_domande, "22mm")):
                pg.set_content(fn(c))
                pg.evaluate("document.fonts.ready")
                pg.pdf(path=str(d / nome), format="A4", print_background=True, display_header_footer=True,
                       header_template="<div></div>", footer_template=piede if fn is html_domande else piede_note,
                       margin={"top": "22mm", "bottom": "20mm", "left": "18mm" if fn is html_appunti else "22mm", "right": destro})
            print(d.name)
        b.close()
    if ARGS.zip:
        for nome, extra in ((f"{OUT.name} (con video).zip", ["-0"]), (f"{CORSO} - solo PDF.zip", ["-x", "*.mp4"])):
            z = OUT.parent / nome
            z.unlink(missing_ok=True)
            cmd = ["zip", "-q", "-r"] + (extra if extra == ["-0"] else []) + [str(z), OUT.name] + (extra if extra != ["-0"] else [])
            subprocess.run(cmd, cwd=OUT.parent, check=True)
            print("zip:", z)


if __name__ == "__main__":
    main()
