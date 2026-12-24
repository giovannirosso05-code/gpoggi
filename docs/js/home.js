import { iniz, renderHeader, renderFooter, fetchJSON, esc, img, credito, intervalloWeekend, formattaDataOra, punti, stemma, stemmaMoto, coloreMoto, ND, mischia, fotoMotoMap, mappeMotoMap, nomeGp } from "./common.js";

import { montaPronostico, colonnaF1, colonnaMoto } from "./prono.js";

renderHeader("home");
renderFooter();

const tema = document.documentElement.dataset.theme ? "&tema=" + document.documentElement.dataset.theme : "";

// ---- Prossimo GP: due riquadri, F1 a sinistra e MotoGP a destra, ciascuno con il suo timer
function prossimaSessione(weekend) {
  const ora = Date.now();
  for (const g of weekend) {
    const s = g.sessioni.filter((x) => new Date(x.fine).getTime() > ora).sort((a, b) => new Date(a.inizio) - new Date(b.inizio))[0];
    if (s) return { g, s };
  }
  return null;
}
const conto = (diff) => {
  const g = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60, d = (n) => String(n).padStart(2, "0");
  return g > 0 ? `${g}g ${d(h)}h ${d(m)}m ${d(s)}s` : `${d(h)}h ${d(m)}m ${d(s)}s`;
};
const timer = [];
function riquadro(id, sigla, classe, trovata, link, foto, favorito, liveLink) {
  const el = document.getElementById(id);
  if (!trovata) { el.innerHTML = `<span class="cd-sigla ${classe}">${sigla}</span><span class="muted">Nessun weekend in programma</span>`; return; }
  const { g, s } = trovata;
  el.href = link(g);
  const f = foto && (foto.file_grande || foto.grande || foto.file || foto.url);
  if (f) el.style.setProperty("--foto", `url("${new URL(f, document.baseURI).href}")`);
  el.innerHTML = `<span class="cd-sigla ${classe}">${sigla}</span>
    <span class="hero2-kicker">Prossimo GP</span>
    <strong class="pross-gp">${esc(nomeGp(g))}</strong>
    <span class="pross-circ">${esc(g.circuito)}</span>
    <span class="pross-sess">${esc(s.nome)} · ${formattaDataOra(s.inizio)}</span>
    <span class="pross-timer cd-tempo"></span>
    ${favorito ? `<span class="hero2-fav">Favorito: <b>${esc(favorito)}</b></span>` : ""}
    ${foto ? `<span class="hero2-credito">${credito(foto)}</span>` : ""}`;
  const t = el.querySelector(".pross-timer");
  timer.push(() => {
    const diff = new Date(s.inizio).getTime() - Date.now();
    t.textContent = diff > 0 ? conto(diff) : "In corso";
    t.classList.toggle("live", diff <= 0);
    el.href = diff <= 0 && liveLink ? liveLink : link(g);   // sessione in corso: il riquadro porta alla pagina Live
  });
}
setInterval(() => timer.forEach((f) => f()), 1000);

// ---- Pausa invernale (dopo l'ultima gara 2026 e fino all'inizio di marzo 2027): campioni al posto del prossimo GP.
// Dati verificati il 23/12/2026: classifica finale F1 (formula1.com, Jolpica/Ergast: 442 punti, 10 vittorie su 23 gare, +101 su Verstappen),
// MotoGP (classifica del sito e motogp.com), calendari 2027 ufficiali (formula1.com/en/racing/2027, motogp.com/en/calendar).
const INVERNO = {
  da: "2026-12-07T00:00:00+01:00", fino: "2027-03-01T00:00:00+01:00",
  f1: { nome: "Kimi Antonelli", numero: 12, team: "Mercedes", punti: 442, vittorie: 10, gare: 23, nota: "Il primo italiano campione del mondo dopo Alberto Ascari (1953)",
    link: "pilota-f1-kimi-antonelli.html", via: "2027-03-14T00:00:00+03:00", prossima: "Si riparte: GP del Bahrain, 12-14 marzo · test dal 24 febbraio", breve: "Bahrain, 14 marzo" },
  moto: { nome: "Marc Márquez", chiave: "Marc Marquez", team: "Ducati Lenovo Team", punti: 459, vittorie: 7, nota: "",
    link: "pilota-motogp-marc-marquez.html", via: "2027-03-07T00:00:00+07:00", prossima: "Si riparte: GP di Thailandia, 5-7 marzo", breve: "Thailandia, 7 marzo" },
  // foto della stagione 2026, libera (Wikimedia Commons), salvata nel sito; per Márquez resta il primo piano della scheda pilota (quella 2026 in griglia lo mostrava troppo piccolo)
  fotoF1: { file: "img/foto/campione-f1-2026-antonelli.jpg", autore: "Liauzh", licenza: "CC BY 4.0", pagina: "https://commons.wikimedia.org/wiki/File:2026_Chinese_GP_-_Mercedes_-_Kimi_Antonelli_-_Post_Race_Celebration.jpg" },
  calendario: [
    ["F1", "Test pre-stagione", "Bahrain International Circuit", "24-27 febbraio 2027"],
    ["MotoGP", "GP di Thailandia", "Chang International Circuit, Buriram", "5-7 marzo 2027"],
    ["F1", "GP del Bahrain", "Bahrain International Circuit", "12-14 marzo 2027"],
    ["MotoGP", "GP del Qatar", "Lusail International Circuit", "12-14 marzo 2027"],
    ["F1", "GP dell'Arabia Saudita", "Jeddah Corniche Circuit", "19-21 marzo 2027"]],
};
const inverno = Date.now() >= Date.parse(INVERNO.da) && Date.now() < Date.parse(INVERNO.fino);
const giorniA = (iso) => Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 864e5));
function campione(id, sigla, classe, c, foto) {
  const el = document.getElementById(id);
  el.href = c.link + (tema ? "?" + tema.slice(1) : "");
  el.classList.add("campione");
  const f = foto && (foto.file_grande || foto.grande || foto.file || foto.url);
  if (f) el.style.setProperty("--foto", `url("${new URL(f, document.baseURI).href}")`);
  const g = giorniA(c.via);
  el.innerHTML = `<span class="cd-sigla ${classe}">${sigla}</span>
    <span class="hero2-kicker">🏆 Campione del mondo 2026</span>
    <strong class="pross-gp">${esc(c.nome)}</strong>
    <span class="pross-circ">${esc(c.team)} · ${c.punti} punti · ${c.vittorie} vittorie${c.gare ? ` su ${c.gare} gare` : ""}</span>
    <span class="hero2-fav">${c.nota ? esc(c.nota) : "&nbsp;"}</span>
    <span class="pross-sess">${esc(c.prossima)}</span>
    <span class="pross-timer cd-tempo">${g === 1 ? "Domani si corre" : `Mancano ${g} giorni`}</span>
    <span class="campione-via">Prima gara: ${esc(c.breve)}</span>
    ${foto ? `<span class="hero2-credito">${credito(foto)}</span>` : ""}`;
}

// ---- Ultima gara
const coloreTeam = {};
function podioF1(g, foto) {
  const sess = [...g.sessioni].reverse().find((s) => s.tipo === "Race" && s.risultati && s.risultati.length);
  if (!sess) return "";
  const top = sess.risultati.filter((r) => r.pos && r.pos <= 3).sort((a, b) => a.pos - b.pos);
  return blocco("F1", "", nomeGp(g), `${g.circuito}, ${g.paese}`, `gara.html?id=${g.id}${tema}`, top.map((r) => `<a href="pilota.html?n=${r.numero}${tema}" style="--team:#${esc(coloreTeam[r.team] || "8b8a92")}">
      <div class="posto">${r.pos}°</div>${foto[r.numero] ? img(foto[r.numero], r.nome || "") : '<span class="vuota"></span>'}
      <strong>${esc(r.nome || "Pilota #" + r.numero)}</strong><div>${stemma(r.team, coloreTeam[r.team])}</div><div class="tempo">${r.tempo ? esc(r.tempo) : ND}</div></a>`).join(""));
}
const FM = await fotoMotoMap();
function podioMoto(u) {
  const top = u.risultati.filter((r) => r.pos && r.pos <= 3).sort((a, b) => a.pos - b.pos);
  return blocco("MotoGP", "moto", u.nome, u.circuito, `gara-moto.html?gp=${encodeURIComponent(u.nome)}${tema}`, top.map((r) => `<a href="gara-moto.html?gp=${encodeURIComponent(u.nome)}${tema}" style="--team:#${esc(coloreMoto(r.moto) || "8b8a92")}">
      <div class="posto">${r.pos}°</div>${FM["nome:" + r.nome] ? img(FM["nome:" + r.nome], r.nome) : '<span class="vuota"></span>'}
      <strong>${esc(r.nome)}</strong><div>${stemmaMoto(r.moto)}</div><div class="tempo">${r.tempo ? esc(r.tempo) : ND}</div></a>`).join(""));
}
function blocco(sigla, classe, nome, sotto, link, podio) {
  return `<div class="ultima-gara serie-${classe || "f1"}">
    <div class="ultima-gara-testa"><div><span class="cd-sigla ${classe}">${sigla}</span><h3>${esc(nome)}</h3></div>
      <div class="muted">${esc(sotto)} · <a href="${link}" class="accent">Risultati</a></div></div>
    <div class="podio-home">${podio}</div>
    <a class="guarda-gara" href="${link}">Guarda il resto della gara →</a></div>`;
}

// ---- Classifica con scelta F1 / MotoGP
const classifica = {};
function tabellaF1() {
  const { standings: s, foto } = classifica;
  document.getElementById("riassunto-nota").textContent = inverno ? "Classifica finale 2026" : s.dopo ? `Dopo il ${s.dopo}` : "";
  return s.piloti.length ? `<div class="table-wrap"><table class="results"><thead><tr><th>Pos</th><th>Pilota</th><th>Team</th><th>Punti</th></tr></thead>
    <tbody>${s.piloti.slice(0, 10).map((p) => `<tr class="${p.posizione <= 3 ? "podio" : ""}"><td>${p.posizione}</td>
      <td><a class="cella-pilota" href="pilota.html?n=${p.numero}${tema}">${foto[p.numero] ? img(foto[p.numero], p.nome || "", "foto-mini") : '<span class="foto-mini"></span>'}<strong>${esc(p.nome || "Pilota #" + p.numero)}</strong></a></td>
      <td><span class="cella-team">${stemma(p.team, p.colore)}${esc(p.team || "")}</span></td><td><strong>${punti(p.punti)}</strong></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Classifica non ancora disponibile.</p>`;
}
function tabellaMoto() {
  const c = classifica.moto;
  document.getElementById("riassunto-nota").textContent = inverno ? "Classe MotoGP · classifica finale 2026" : "Classe MotoGP";
  const lista = (c.categorie || {}).MotoGP || c.piloti || [];
  return lista.length ? `<div class="table-wrap"><table class="results"><thead><tr><th>Pos</th><th>Pilota</th><th>Team</th><th>Punti</th></tr></thead>
    <tbody>${lista.slice(0, 10).map((p) => `<tr class="${p.pos <= 3 ? "podio" : ""}"><td>${p.pos}</td>
      <td><a class="cella-pilota" href="pilota-moto.html?id=${esc(p.id)}${tema}">${FM["nome:" + p.nome] ? img(FM["nome:" + p.nome], p.nome, "foto-mini") : iniz(p.nome)}<strong>${esc(p.nome)}</strong></a></td>
      <td><span class="cella-team">${stemmaMoto(p.moto)}${esc(p.team)}</span></td><td><strong>${punti(p.punti)}</strong></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">Classifica non disponibile.</p>`;
}
function mostraClassifica(k) {
  document.querySelectorAll("#home-serie .pill").forEach((b) => b.classList.toggle("active", b.dataset.s === k));
  document.getElementById("top-classifica").innerHTML = k === "f1" ? tabellaF1() : tabellaMoto();
  document.getElementById("home-tutte").href = `classifiche.html?serie=${k}${tema}`;
}

const sicuro = (p) => p.catch(() => null);
const [roster, eventi, standings, cal, clMoto, ultMoto, ras] = await Promise.all([
  sicuro(fetchJSON("data/roster.json")), sicuro(fetchJSON("data/events.json")), sicuro(fetchJSON("data/standings.json")),
  sicuro(fetchJSON("data/motogp.json")), sicuro(fetchJSON("data/motogp-classifica.json")), sicuro(fetchJSON("data/motogp-ultima.json")), sicuro(fetchJSON("data/rassegna.json"))]);

const prono = await fetchJSON("data/pronostici.json").catch(() => null);
const leaderF1 = (roster || []).find((p) => p.posizione === 1 && p.foto) || (roster || []).find((p) => p.foto);
const favF1 = prono && prono.f1 && (roster || []).find((p) => p.nome === prono.f1.favoriti[0].nome && p.foto);
const favP = prono && prono.motogp && prono.motogp.favoriti[0];
// la foto è quella del favorito, così coincide con il nome scritto sotto
const favMoto = favP && (FM[favP.id] || FM["nome:" + favP.nome]);
const leaderMoto = ((clMoto && (clMoto.categorie || {}).MotoGP) || [])[0];
if (inverno) {
  campione("pross-f1", "F1", "", INVERNO.f1, INVERNO.fotoF1 || ((roster || []).find((p) => p.numero === INVERNO.f1.numero) || {}).foto);
  campione("pross-moto", "MotoGP", "moto", INVERNO.moto, INVERNO.fotoMoto || FM["nome:" + INVERNO.moto.chiave]);
  document.getElementById("pross").setAttribute("aria-label", "Campioni del mondo 2026");
} else {
  riquadro("pross-f1", "F1", "", eventi && prossimaSessione(eventi), (g) => `gara.html?id=${g.id}${tema}`, (favF1 && favF1.foto) || (leaderF1 && leaderF1.foto), prono && prono.f1 && prono.f1.favoriti[0].nome, `live.html?serie=f1${tema}`);
  riquadro("pross-moto", "MotoGP", "moto", cal && prossimaSessione(cal.weekend), (g) => `gara-moto.html?gp=${encodeURIComponent(g.nome)}${tema}`, favMoto || (leaderMoto && FM["nome:" + leaderMoto.nome]), prono && prono.motogp && prono.motogp.favoriti[0].nome, `live.html?serie=moto${tema}`);
}
timer.forEach((f) => f());

if (standings) standings.costruttori.forEach((c) => (coloreTeam[c.team] = c.colore));
const foto = Object.fromEntries((roster || []).filter((p) => p.foto).map((p) => [p.numero, p.foto]));
const ultime = document.getElementById("ultime-gare");
let html = "";
if (eventi) {
  const passati = eventi.filter((g) => new Date(g.fine) < new Date()).reverse();
  for (const ev of passati.slice(0, 3)) {
    try { const h = podioF1(await fetchJSON(`data/gare/${ev.id}.json`), foto); if (h) { html += h; break; } } catch (e) {}
  }
}
if (ultMoto && ultMoto.risultati) html += podioMoto(ultMoto);
ultime.innerHTML = html || `<p class="muted">Nessuna gara ancora disputata.</p>`;


// ---- Ultimi risultati in grande (qualifiche, sprint, gara): appena una sessione ha i risultati compaiono in cima alla home per 4 giorni
const GIORNI_RIS = 4;
const cognomeGrande = (n) => ((/(?:\b(?:Di|De|Da|Van|Von|Del)\s+)?\S+$/i.exec(String(n || "").trim()) || [n || ""])[0]);
const ETICHETTA = { Qualifying: ["Qualifiche", "Pole position"], Sprint: ["Sprint", "Vince la sprint"], Race: ["Gara", "Vittoria"],
  Q2: ["Qualifiche", "Pole position"], SPR: ["Sprint", "Vince la sprint"], RAC: ["Gara", "Vittoria"] };
const urlFoto = (f) => f && new URL(f.file_grande || f.grande || f.file || f.url, document.baseURI).href;
function distacco(r, primo) {
  if (primo) return r.tempo || "";
  const d = r.distacco;
  if (d && d !== "0.000") return /^[+-]/.test(String(d)) || /LAP/i.test(String(d)) ? String(d) : "+" + d;
  return r.tempo || "";
}
function colonnaRisultati(serie, classe, chiave, titolo, sotto, link, top, fotoDi, coloreDi, stemmaDi) {
  const [sess, vince] = ETICHETTA[chiave] || ["Risultati", "Primo"];
  const carte = top.map((r) => {
    const f = fotoDi(r);
    const u = urlFoto(f);
    return `<a class="ris-card p${r.pos}" href="${link}" style="--team:#${esc(coloreDi(r) || "8b8a92")};${u ? `--foto:url('${esc(u)}')` : ""}">
      <span class="ris-pos">${r.pos}</span>
      ${r.pos === 1 ? `<span class="ris-tag">${esc(vince)}</span>` : ""}
      <span class="ris-info"><strong class="ris-nome${cognomeGrande(r.nome).length >= 11 ? " lungo" : ""}">${esc(cognomeGrande(r.nome))}</strong>
      <span class="ris-team">${stemmaDi(r)}</span>
      <span class="ris-tempo">${esc(distacco(r, r.pos === 1)) || ND}</span></span>
      ${f ? `<span class="ris-credito" title="${esc(f.autore || "")} · ${esc(f.licenza || "")}">Foto: ${esc(f.autore || "")}</span>` : ""}</a>`;
  }).join("");
  return `<div class="ris-colonna serie-${classe || "f1"}">
    <div class="ris-testa"><span class="cd-sigla ${classe}">${serie}</span><div><div class="ris-sess">${esc(sess)}</div><h2 class="ris-gp">${esc(titolo)}</h2></div>
      <a class="ris-tutti" href="${link}">Tutti i risultati →</a></div>
    <div class="ris-podio">${carte}</div></div>`;
}
async function risultatiF1() {
  if (!eventi) return "";
  const ora = Date.now();
  const recenti = eventi.filter((g) => new Date(g.inizio) <= ora).sort((a, b) => new Date(b.inizio) - new Date(a.inizio)).slice(0, 2);
  for (const ev of recenti) {
    let d; try { d = await fetchJSON(`data/gare/${ev.id}.json`); } catch (e) { continue; }
    const s = (d.sessioni || []).filter((x) => ["Race", "Sprint", "Qualifying"].includes(x.tipo) && x.risultati && x.risultati.length && new Date(x.fine) <= ora)
      .sort((a, b) => new Date(b.fine) - new Date(a.fine))[0];
    if (!s) continue;
    if (ora - new Date(s.fine) > GIORNI_RIS * 864e5) return "";
    const top = s.risultati.filter((r) => r.pos && r.pos <= 3).sort((a, b) => a.pos - b.pos);
    if (top.length < 3) return "";
    return colonnaRisultati("F1", "", s.tipo, nomeGp(d), `${d.circuito}`, `gara.html?id=${d.id}${tema}`, top, (r) => foto[r.numero], (r) => coloreTeam[r.team], (r) => stemma(r.team, coloreTeam[r.team]));
  }
  return "";
}
async function risultatiMoto() {
  const sm = await sicuro(fetchJSON("data/motogp-sessioni.json"));
  if (!sm || !sm.weekend) return "";
  const ordine = ["Q2", "SPR", "RAC"];
  const pesi = [...sm.weekend].reverse();
  const w = pesi.find((x) => x.stato === "CURRENT") || pesi.find((x) => x.stato === "FINISHED");
  if (!w) return "";
  const ok = (w.sessioni || []).filter((x) => ordine.includes(x.codice) && x.risultati && x.risultati.length >= 3);
  const s = ok[ok.length - 1];
  if (!s) return "";
  // senza orario della sessione si mostra solo durante il weekend in corso (prima il podio di Valencia restava in cima per settimane)
  if (s.inizio ? Date.now() - new Date(s.inizio) > (GIORNI_RIS * 864e5 + 3 * 36e5) : w.stato !== "CURRENT") return "";
  const top = s.risultati.filter((r) => r.pos && r.pos <= 3).sort((a, b) => a.pos - b.pos);
  if (top.length < 3) return "";
  const moto = (r) => ((clMoto && (clMoto.categorie || {}).MotoGP) || []).find((p) => p.nome === r.nome);
  return colonnaRisultati("MotoGP", "moto", s.codice, w.nome, "", `gara-moto.html?gp=${encodeURIComponent(w.nome)}${tema}`, top, (r) => FM["nome:" + r.nome],
    (r) => coloreMoto((moto(r) || {}).moto), (r) => stemmaMoto((moto(r) || {}).moto));
}
if (!inverno) {   // d'inverno i podi stanno solo in «Le ultime gare del 2026»: niente doppioni in cima
  const [cf, cm] = await Promise.all([risultatiF1().catch(() => ""), risultatiMoto().catch(() => "")]);
  const hero = document.getElementById("ris-hero");
  if (hero && (cf || cm)) {
    hero.classList.toggle("uno", !(cf && cm));
    hero.innerHTML = cf + cm;
    hero.hidden = false;
  }
}

Object.assign(classifica, { standings, foto, moto: clMoto });
if (standings && clMoto) {
  mostraClassifica("f1");
  document.getElementById("home-serie").addEventListener("click", (e) => { const b = e.target.closest("[data-s]"); if (b) mostraClassifica(b.dataset.s); });
} else if (standings) { document.getElementById("home-serie").hidden = true; mostraClassifica("f1"); }

if (ras) {
  document.getElementById("ultime-notizie").innerHTML = mischia(ras.articoli, 5).map((a) => `
    <a class="evento-widget-mini" href="${esc(a.url)}" target="_blank" rel="noopener nofollow"><div>
      <div class="evento-widget-mini-nome">${esc(a.titolo)}</div>
      <div class="evento-widget-mini-data"><b>${esc(a.serie || "")}</b> · ${esc(a.fonte)}</div></div></a>`).join("");
}

// prossimi weekend di entrambe le serie, in ordine di data
const prossimi = [...(eventi || []).filter((g) => new Date(g.fine) > new Date()).map((g) => ({ ...g, serie: "F1", link: `gara.html?id=${g.id}${tema}` })),
  ...((cal && cal.weekend) || []).filter((g) => new Date(g.fine || g.sessioni[g.sessioni.length - 1].fine) > new Date()).map((g) => ({ ...g, serie: "MotoGP", inizio: g.inizio || g.sessioni[0].inizio, fine: g.fine || g.sessioni[g.sessioni.length - 1].fine, link: `motogp.html${tema ? "?" + tema.slice(1) : ""}` }))]
  .sort((a, b) => new Date(a.inizio) - new Date(b.inizio)).slice(0, 5);
const MAPPE = await mappeMotoMap();
if (inverno && !prossimi.length) {
  document.getElementById("prossimi-titolo").textContent = "Si riparte nel 2027";
  document.getElementById("ultima-titolo").textContent = "Le ultime gare del 2026";
  document.getElementById("prossimi-mini").innerHTML = INVERNO.calendario.map(([serie, nome, circ, date]) => `
  <a class="evento-widget-mini" href="calendario.html${tema ? "?" + tema.slice(1) : ""}">
    <div><div class="evento-widget-mini-nome"><span class="cd-sigla ${serie === "MotoGP" ? "moto" : ""}">${serie}</span> ${esc(nome)}</div>
    <div class="evento-widget-mini-data">${esc(circ)} · ${esc(date)}</div></div>
  </a>`).join("");
} else document.getElementById("prossimi-mini").innerHTML = prossimi.length ? prossimi.map((g) => `
  <a class="evento-widget-mini" href="${g.link}">
    ${g.serie === "F1" ? (g.mappa ? img(g.mappa, "Tracciato di " + g.circuito) : "") : (MAPPE[g.circuito] ? img(MAPPE[g.circuito], "Tracciato di " + g.circuito) : "")}
    <div><div class="evento-widget-mini-nome"><span class="cd-sigla ${g.serie === "MotoGP" ? "moto" : ""}">${g.serie}</span> ${esc(nomeGp(g))}</div>
    <div class="evento-widget-mini-data">${esc(g.circuito)} · ${intervalloWeekend(g)}</div></div>
  </a>`).join("") : `<p class="muted" style="font-size:12px">Nessun weekend in programma.</p>`;

// ---- Pronostico: indice calcolato dai dati (forma, campionato, stesso circuito l'anno scorso) e voto dei visitatori
if (!inverno && prono && (prono.f1 || prono.motogp)) {   // senza gare il pronostico non ha senso
  montaPronostico(document.getElementById("prono-griglia"), [colonnaF1(prono, roster), colonnaMoto(prono, clMoto, FM)]);
  document.getElementById("prono-nota").textContent = prono.metodo;
  document.getElementById("prono").hidden = false;
}
