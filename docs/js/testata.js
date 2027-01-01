// Testata del sito: una riga con logo, interruttore F1 / MotoGP, social, cerca e menu. L'interruttore vale per tutto il sito e resta ricordato.
const PAG = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
const MOTO = /motogp|^gara-moto$|^pilota-moto$|^storico-moto$/, AUTO = /^(f1|gara|pilota|storico|archivio)$|-f1(-|$)/;
// pagine gemelle: l'interruttore porta dall'una all'altra
const GEMELLE = { f1: "motogp", archivio: "motogp-archivio", "calendario-f1-2026": "calendario-motogp-2026", "classifica-f1-2026": "classifica-motogp-2026", "giochi-f1-online": "giochi-motogp-online" };
// dove la pagina ha già una sua scelta, l'interruttore la comanda
const SCELTE = {
  piloti: ["#serie-pills", (k) => `[data-serie="${k === "moto" ? "motogp" : "f1"}"]`], classifiche: ["#serie-barra", (k) => `[data-s="${k === "moto" ? "motogp" : "f1"}"]`],
  notizie: ["#filtro-serie", (k) => `[data-s="${k === "moto" ? "MotoGP" : "F1"}"]`], statistiche: ["#st-serie", (k) => `[data-k="${k === "moto" ? "motogp" : "f1"}"]`],
  pagella: ["#pg-serie", (k) => `[data-k="${k === "moto" ? "motogp" : "f1"}"]`], live: [".live-tab", (k) => `[data-s="${k}"]`],
};
const fissa = MOTO.test(PAG) ? "moto" : AUTO.test(PAG) ? "f1" : null;
const daUrl = (() => { const s = (new URLSearchParams(location.search).get("serie") || "").toLowerCase(); return s ? (/^moto/.test(s) ? "moto" : "f1") : null; })();
const leggi = () => { try { return localStorage.getItem("serie") === "moto" ? "moto" : "f1"; } catch (e) { return "f1"; } };
let attuale = fissa || daUrl || leggi();
const ascolto = [];
export const serieAttuale = () => attuale;
export const suSerie = (fn) => { ascolto.push(fn); };

function imposta(k, avvisa = true) {
  const cambia = k !== attuale;
  attuale = k;
  document.body.classList.toggle("serie-moto", k === "moto");
  document.querySelectorAll("#scegli-serie button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.serieSito === k));
  if (avvisa) try { localStorage.setItem("serie", k); } catch (e) {}
  if (cambia) ascolto.forEach((f) => f(k));
}
function comanda(k) {   // tocca la scelta interna della pagina, se c'è
  if (PAG === "calendario") { document.querySelectorAll("#filtri .chip-serie").forEach((b) => { if (b.classList.contains("attivo") !== (b.dataset.s === k)) b.click(); }); return true; }
  const s = SCELTE[PAG], b = s && document.querySelector(`${s[0]} ${s[1](k)}`);
  if (!b) return false;
  if (!b.matches(".active, .on")) b.click();
  return b.matches(".active, .on") || !!document.querySelector(`${s[0]} ${s[1](k)}`)?.matches(".active, .on");
}
function collegaPagina() {
  const s = SCELTE[PAG];
  if (s) document.addEventListener("click", (e) => {   // e viceversa: chi tocca la scelta della pagina muove l'interruttore
    const b = e.isTrusted && e.target.closest(`${s[0]} button`), t = b && b.textContent.trim();
    if (b && !/^tutte$/i.test(t)) imposta(/^moto/i.test(t) ? "moto" : "f1");
  }, true);
  const partenza = attuale;
  if ((s && partenza === "moto" && !daUrl) || PAG === "calendario") { let n = 0; const prova = () => { if (attuale === partenza && !comanda(partenza) && n++ < 40) setTimeout(prova, 150); }; addEventListener("load", () => setTimeout(prova, PAG === "calendario" ? 400 : 60)); }
}

const ico = (d, n = 22) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IG = ico('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>'), TT = ico('<path d="M14 3.5v11a3.6 3.6 0 1 1-3.6-3.6"/><path d="M14 3.5c.4 2.7 2.2 4.3 5 4.5"/>');
const SOCIAL = `<a href="https://www.instagram.com/gp.oggi/" target="_blank" rel="noopener" aria-label="Instagram @gp.oggi">${IG}</a><a href="https://www.tiktok.com/@gp.oggi" target="_blank" rel="noopener" aria-label="TikTok @gp.oggi">${TT}</a>`;
const VOCI = [["live", "live.html", "Live"], ["piloti", "piloti.html", "Piloti"], ["classifiche", "classifiche.html", "Classifiche"], ["gare", "calendario.html", "Calendario"], ["notizie", "notizie.html", "Notizie"], ["giochi", "giochi.html", "Giochi"]];
const ALTRE = [["f1", "f1.html", "Formula 1"], ["motogp", "motogp.html", "MotoGP"], ["statistiche", "statistiche.html", "Statistiche"], ["pagella", "pagella.html", "Pagella"], ["archivio", "archivio.html", "Archivio"], ["consigli", "consigli.html", "Consigli"], ["social", "social.html", "Social"]];

export function montaTestata(pagina, { lingua, tema }) {
  const a = ([id, h, n]) => `<a href="${h}"${id === pagina ? ' aria-current="page"' : ""}>${n}</a>`;
  document.getElementById("site-header").innerHTML = `<div class="tst">
    <a href="index.html" class="tst-logo brand" aria-label="GP Oggi, home"><img src="img/logo-wide.png" alt="" class="brand-logo chiaro" width="98" height="54"><img src="img/logo-wide-scuro.png" alt="" class="brand-logo scuro" width="98" height="54"></a>
    <div class="tst-serie notranslate" id="scegli-serie" role="group" aria-label="Scegli il campionato"><button type="button" data-serie-sito="f1">F1</button><button type="button" data-serie-sito="moto">MotoGP</button></div>
    <nav class="tst-voci" aria-label="Sezioni">${VOCI.map(a).join("")}</nav>
    <div class="tst-social">${SOCIAL}</div>
    <button type="button" class="tst-ico" id="apri-cerca" aria-label="Cerca">${ico('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>')}</button>
    <button type="button" class="tst-ico" id="apri-menu" aria-label="Apri il menu">${ico('<path d="M4 7h16M4 12h16M4 17h16"/>', 24)}</button></div>
  <dialog class="tst-pannello" id="menu-sito" aria-label="Menu"><div class="tst-capo"><strong>Menu</strong><button type="button" class="tst-ico" data-chiudi aria-label="Chiudi">${ico('<path d="M5 5l14 14M19 5 5 19"/>', 24)}</button></div>
    <nav class="tst-grandi" aria-label="Sezioni principali">${a(["home", "index.html", "Home"])}${VOCI.map(a).join("")}</nav><nav class="tst-altre" aria-label="Altre pagine">${ALTRE.map(a).join("")}</nav>
    <div class="tst-imposta"><div><span>Lingua</span>${lingua}</div><div><span>Tema chiaro o scuro</span>${tema}</div></div><div class="tst-social grande">${SOCIAL}<span>Seguici: @gp.oggi</span></div></dialog>
  <dialog class="tst-pannello" id="cerca-sito" aria-label="Cerca"><div class="tst-capo"><input type="search" id="cerca-testo" placeholder="Pilota, gara o circuito" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Cerca un pilota, una gara o un circuito"><button type="button" class="tst-ico" data-chiudi aria-label="Chiudi">${ico('<path d="M5 5l14 14M19 5 5 19"/>', 24)}</button></div><ul id="cerca-esiti" aria-live="polite"></ul></dialog>`;
  const $ = (i) => document.getElementById(i), menu = $("menu-sito"), cerca = $("cerca-sito");
  for (const d of [menu, cerca]) d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-chiudi]")) d.close(); });
  $("apri-menu").addEventListener("click", () => menu.showModal());
  $("apri-cerca").addEventListener("click", () => { cerca.showModal(); $("cerca-testo").focus(); esiti(); });
  $("cerca-testo").addEventListener("input", esiti);
  $("cerca-testo").addEventListener("keydown", (e) => { const p = document.querySelector("#cerca-esiti a"); if (e.key === "Enter" && p) location.href = p.href; });
  $("scegli-serie").addEventListener("click", (e) => {
    const b = e.target.closest("button"), k = b && b.dataset.serieSito;
    if (!k || k === attuale) return;
    imposta(k);
    if (!fissa) return void comanda(k);
    const g = k === "moto" ? GEMELLE[PAG] : Object.keys(GEMELLE).find((x) => GEMELLE[x] === PAG);
    location.href = (g || (k === "moto" ? "motogp" : "f1")) + ".html";
  });
  imposta(attuale, !!(fissa || daUrl));
  collegaPagina();
}

// ---- ricerca: l'elenco si scarica solo quando serve
let elenco = null;
const nor = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ");
const h = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
async function esiti() {
  const box = document.getElementById("cerca-esiti"), campo = document.getElementById("cerca-testo");
  try { elenco ||= (await (await fetch("data/cerca.json")).json()).map((x) => ({ s: x[0], n: x[1], d: x[2], u: x[3], c: nor(x[1] + " " + (x[4] || "")) })); } catch (e) { box.innerHTML = "<li class=\"vuoto\">La ricerca non risponde. Controlla la connessione e riprova.</li>"; return; }
  const q = nor(campo.value).trim().split(/\s+/).filter(Boolean);
  // ogni parola cercata deve essere l'inizio di una parola del nome (o del circuito); prima la serie scelta
  const voto = (x) => { const p = x.c.split(/\s+/); let v = 0; for (const w of q) { if (p.includes(w)) v += 2; else if (p.some((y) => y.startsWith(w))) v += 1; else return -1; } return v + (x.s === attuale ? 0.5 : 0) - (/^storico/.test(x.u) ? 0.8 : 0); };
  const r = q.length ? elenco.map((x, i) => [voto(x), i, x]).filter((x) => x[0] >= 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 12).map((x) => x[2]) : elenco.filter((x) => x.s === attuale).slice(0, 6);
  box.innerHTML = r.map((x) => `<li><a href="${h(x.u)}"><i class="${x.s}" aria-hidden="true"></i><span><strong>${h(x.n)}</strong><small>${h(x.d)}</small></span></a></li>`).join("") || `<li class="vuoto">Nessun risultato per «${h(campo.value)}». Prova con il cognome del pilota o con il Paese della gara.</li>`;
}
