// Contenuti comuni alle due proposte della nuova home (dati veri del sito). L'elemento che si ricorda sta in home-a.js e home-b.js.
import { renderHeader, renderFooter, fetchJSON, esc, credito, mischia, fotoMotoMap, nomeGp, punti } from "./common.js";
renderHeader("home"); renderFooter();
const q = (s) => document.querySelector(s), no = (p) => p.catch(() => null);
export const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const dati = await fetchJSON("data/home2027.json");
export const giorni = (g) => Math.max(0, Math.round((Date.parse(g) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5));
export const cognome = (n) => (/(?:\b(?:Di|De|Van)\s+)?\S+$/.exec(n) || [n])[0];

const [eventi, roster, moto, ras, FM] = await Promise.all([no(fetchJSON("data/events.json")), no(fetchJSON("data/roster.json")), no(fetchJSON("data/motogp-ultima.json")), no(fetchJSON("data/rassegna.json")), no(fotoMotoMap())]);
const src = (f) => f && (f.file_grande || f.file || f.grande || f.url);

// campioni
const ant = { file: "img/foto/campione-f1-2026-antonelli.jpg", autore: "Liauzh", licenza: "CC BY 4.0", pagina: "https://commons.wikimedia.org/wiki/File:2026_Chinese_GP_-_Mercedes_-_Kimi_Antonelli_-_Post_Race_Celebration.jpg" };
const mar = (FM || {})["nome:Marc Marquez"];
const camp = (cl, f, link, nome, testo) => `<figure class="${cl}"><a href="${link}"><img src="${esc(src(f) || "")}" alt="${esc(nome)}" loading="lazy"><h3>${esc(nome)}</h3><p>${esc(testo)}</p></a><figcaption>${credito(f)}</figcaption></figure>`;
if (q("#campioni")) q("#campioni").innerHTML = camp("c-f1", ant, "pilota-f1-kimi-antonelli.html", "Kimi Antonelli", "Campione di Formula 1 con 442 punti e 10 vittorie. Un italiano non ci riusciva dal 1953, con Alberto Ascari.")
  + camp("c-moto", mar, "pilota-motogp-marc-marquez.html", "Marc Márquez", "Campione della MotoGP con la Ducati: 459 punti e 7 vittorie.");

// ultime gare
const podio = (serie, gp, link, r) => `<article class="gara"><h3><a href="${link}">${esc(gp)}</a></h3><p>${serie}</p><ol>${r.map((x) => `<li><span class="n">${x.pos}</span><strong>${esc(x.nome)}</strong><span class="t">${esc(x.pos === 1 ? x.tempo : x.d)}</span></li>`).join("")}</ol></article>`;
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
// classifica semplice (solo dove non c'è quella animata)
export function classifica(k) {
  const s = dati[k].stagione, p = s.gare[s.gare.length - 1].punti;
  q("#classifica").innerHTML = s.piloti.map((x, i) => `<li style="--c:#${x.colore};--p:${p[i] / p[0]}"><span class="n">${i + 1}</span><strong>${esc(x.nome)}</strong><span class="t">${punti(p[i])}</span></li>`).join("");
}
if (ras && q("#notizie")) q("#notizie").innerHTML = mischia(ras.articoli, 5).map((a) => `<li><a href="${esc(a.url)}" target="_blank" rel="noopener nofollow">${esc(a.titolo)}</a><span>${esc(a.serie || "")}, ${esc(a.fonte)}</span></li>`).join("");
// interruttore F1 / MotoGP
export function interruttore(sel, fn) {
  const box = q(sel);
  box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); fn(b.dataset.s); });
}
