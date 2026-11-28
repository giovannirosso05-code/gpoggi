"""Controlla che nessuna slide della video lezione strabordi (testo fuori dal riquadro o titolo troppo lungo).
Uso:  python3 studio/controllo_slide.py cg [--solo 3,4]      Deve dire «problemi 0» prima di lanciare il workflow."""
import argparse, asyncio, os, sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("corso")
ap.add_argument("--solo")
a = ap.parse_args()
os.environ["LEZIONE_CORSO"] = a.corso
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "video"))
import lezione as L  # noqa: E402
from playwright.async_api import async_playwright  # noqa: E402


async def main():
    args = L.carica({int(x) for x in a.solo.split(",")} if a.solo else None)
    bad = tot = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/opt/pw-browsers/chromium", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": L.W, "height": L.H})
        for arg in args:
            for sl in arg["schermate"]:
                await pg.set_content(L.pagina(arg, sl, len(sl["beats"]) - 1, 0.5))
                r = await pg.evaluate("""()=>{const a=document.querySelector('.area');let m=0;a.querySelectorAll('.c,tr,.mc').forEach(e=>{m=Math.max(m,e.getBoundingClientRect().bottom)});
                 const h=document.querySelector('h1').getBoundingClientRect().bottom; return [m, h, a.scrollHeight>a.clientHeight+2]}""")
                tot += 1
                if r[0] > 1012 or r[1] > 178 or r[2]:
                    bad += 1
                    print("FUORI", arg["n"], sl["titolo"], r)
        await b.close()
    print("slide", tot, "problemi", bad)


asyncio.run(main())
