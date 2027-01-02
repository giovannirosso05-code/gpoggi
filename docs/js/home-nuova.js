// Contenuti comuni della home. Il conto alla rovescia sta in home-timer.js, la classifica animata in home-tabellone.js.
import { serieAttuale, suSerie, renderHeader, renderFooter, fetchJSON, esc, credito, mischia, fotoMotoMap, nomeGp } from "./common.js";
renderHeader("home"); renderFooter();
const q = (s) => document.querySelector(s), no = (p) => p.catch(() => null);
export const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const dati = await fetchJSON("data/home2027.json");
export const giorni = (g) => Math.max(0, Math.round((Date.parse(g) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5));
export const cognome = (n) => (/(?:\b(?:Di|De|Van)\s+)?\S+$/.exec(n) || [n])[0];

const [eventi, roster, moto, ras, FM] = await Promise.all([no(fetchJSON("data/events.json")), no(fetchJSON("data/roster.json")), no(fetchJSON("data/motogp-ultima.json")), no(fetchJSON("data/rassegna.json")), no(fotoMotoMap())]);
const src = (f) => f && (f.file_grande || f.file || f.grande || f.url);

// apertura: il campione della serie scelta. Punti, vittorie e distacco si calcolano dai dati della stagione.
const ant = { file: "img/campioni/f1-2026-antonelli.jpg", autore: "Liauzh", licenza: "CC BY 4.0", pagina: "https://commons.wikimedia.org/wiki/File:2026_Chinese_GP_-_Mercedes_-_Kimi_Antonelli_-_Post_Race_Celebration.jpg" };
const mar = (FM || {})["nome:Marc Marquez"];
const campione = (cl, k, f, link, titolo, testo) => {
  const S = dati[k].stagione, fine = S.gare[S.gare.length - 1].punti, [primo, secondo] = S.piloti;
  const numeri = [[fine[0], "punti"], [S.gare.filter((g) => g.vince === primo.nome).length, "vittorie"], ["+" + (fine[0] - fine[1]), "su " + cognome(secondo.nome)]];
  return `<div class="camp ${cl}"><div class="camp-testo"><h1><a href="${link}">${esc(titolo)}</a></h1><p>${esc(testo)}</p><dl>${numeri.map(([n, t]) => `<div><dt>${esc(t)}</dt><dd>${n}</dd></div>`).join("")}</dl></div>`
    + `<figure><img src="${esc(src(f) || "")}" alt="${esc(primo.nome)}"><figcaption>${credito(f)}</figcaption></figure></div>`;
};
if (q("#campioni")) q("#campioni").innerHTML = campione("di-f1", "f1", ant, "pilota-f1-kimi-antonelli.html", "Antonelli campione del mondo", "Un italiano non vinceva il Mondiale di Formula 1 dal 1953, con Alberto Ascari.")
  + campione("di-moto", "moto", mar, "pilota-motogp-marc-marquez.html", "Márquez campione del mondo", "Marc Márquez ha vinto il Mondiale MotoGP 2026 con la Ducati.");

// ultime gare
const podio = (serie, gp, link, r) => `<article class="gara di-${serie === "MotoGP" ? "moto" : "f1"}"><h3><a href="${link}">${esc(gp)}</a></h3><p>${serie}</p><ol>${r.map((x) => `<li><span class="n">${x.pos}</span><strong>${esc(x.nome)}</strong><span class="t">${esc(x.pos === 1 ? x.tempo : x.d)}</span></li>`).join("")}</ol></article>`;
const sec = (t) => t.split(":").reduce((a, b) => a * 60 + Number(b), 0);
const primi = (l) => { const p = l.filter((r) => r.pos && r.pos <= 3).sort((a, b) => a.pos - b.pos); return p.map((r) => ({ ...r, d: "+" + (sec(r.tempo) - sec(p[0].tempo)).toFixed(3).replace(".", ",") })); };
if (q("#ultime")) {
  let h = "";
  const ev = (eventi || []).filter((g) => new Date(g.fine) < new Date()).pop();
  const d = ev && await no(fetchJSON(`data/gare/${ev.id}.json`));
  const s = d && d.sessioni.find((x) => x.tipo === "Race" && x.risultati && x.risultati.length);
  if (s) h += podio("Formula 1", nomeGp(d), `gara.html?id=${d.id}`, primi(s.risultati));
  if (moto && moto.risultati) h += podio("MotoGP", moto.nome, `gara-moto.html?gp=${encodeURIComponent(moto.nome)}`, primi(moto.risultati));
  q("#ultime").innerHTML = h;
}
// notizie della serie scelta
const notizie = (k) => { if (ras && q("#notizie")) q("#notizie").innerHTML = mischia(ras.articoli.filter((a) => /^moto/i.test(a.serie || "") === (k === "moto")), 6).map((a) => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener nofollow">${esc(a.titolo)}</a><span>${esc(a.fonte)}</span></li>`).join("") || "<li>Nessuna notizia recente.</li>"; };
// tutta la home segue l'interruttore in testata
export function segui(fn) { suSerie(fn); fn(serieAttuale()); }
segui(notizie);
