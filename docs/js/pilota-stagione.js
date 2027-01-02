// Accanto alla foto del pilota: la stagione da scorrere gara per gara e il duello col compagno di squadra.
// Nessun dato in più: legge la tabella dei risultati che è già nella pagina (e, su richiesta, quella della pagina del compagno).
const box = document.getElementById("pil-stagione"), { serie, nome, colore, compagno, compagnoNome } = box.dataset, totale = parseFloat(box.dataset.punti.replace(",", "."));
const PG = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], PS = [8, 7, 6, 5, 4, 3, 2, 1], F1 = serie === "f1";
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cognome = (n) => (/(?:\b(?:Di|De|Van)\s+)?\S+$/.exec(n) || [n])[0];
function leggi(doc) {
  const t = [...doc.querySelectorAll("table.results")].find((x) => /Gara/.test(x.tHead?.textContent || ""));
  let tot = 0;
  return [...(t?.tBodies[0].rows || [])].map((r) => {
    const c = [...r.cells], n = (i) => c[i].textContent.trim(), p = (i) => (/^\d+°$/.test(n(i)) ? parseInt(n(i), 10) : null);
    const g = { gp: n(0).replace(/^GP (?:(?:dell'|d'|del|della|degli|dei|di)\s*(?=[A-Z]))?/, ""), link: F1 ? c[0].querySelector("a")?.getAttribute("href") : null, pagella: F1 ? c[4].querySelector("a")?.getAttribute("href") : null, quali: F1 ? p(1) : null, sprint: p(F1 ? 2 : 1), gara: p(F1 ? 3 : 2), testo: n(F1 ? 3 : 2) };
    g.punti = F1 ? (PG[g.gara - 1] || 0) + (PS[g.sprint - 1] || 0) : parseFloat(n(3).replace(",", ".")) || 0;
    g.dopo = tot += g.punti;
    return g;
  });
}
const io = leggi(document), prima = F1 ? "quali" : "sprint";
const SIGLE = { RIT: "Ritirato", NP: "Non partito", SQ: "Squalificato", "n.c.": "Non classificato", "–": "Nessun risultato" };
const puntiOk = Math.abs((io.at(-1)?.dopo ?? 0) - totale) < 0.01;   // se i conti non tornano con la classifica ufficiale, i punti non si mostrano
let k = io.length - 1, lui = null;
if (io.length > 1) {
  box.innerHTML = `<div class="ps-su"><div><h2 id="ps-gp"></h2><p id="ps-det"></p></div><strong id="ps-pos"></strong></div>
    <svg id="ps-graf" role="img" aria-label="Posizione di ${esc(nome)} in ogni gara"></svg>
    <input type="range" id="ps-gara" min="0" max="${io.length - 1}" aria-label="Scegli la gara">
    <p class="ps-chiave"><span class="ps-pieno">Gara</span><span class="ps-vuoto">${F1 ? "Qualifica" : "Sprint"}</span><span class="ps-lui" id="ps-lui" hidden></span></p>
    <div class="ps-giu">${compagno ? `<button type="button" id="ps-duello" aria-pressed="false">Confronta con ${esc(cognome(compagnoNome))}</button>` : ""}<p id="ps-esito" aria-live="polite"></p></div>`;
  box.style.setProperty("--pil", "#" + colore);
  const $ = (i) => document.getElementById(i), svg = $("ps-graf");
  const suo = (g) => lui && lui.find((x) => x.gp === g.gp);
  const disegna = () => {
    const W = svg.clientWidth, H = svg.clientHeight, S = 30, n = io.length - 1;
    if (!W) return;
    const max = Math.max(10, ...[io, lui || []].flat().flatMap((g) => [g.gara, g[prima]]).filter(Boolean)), fondo = H - 12;
    const x = (i) => S + 10 + (i * (W - S - 24)) / n, y = (p) => (p ? 14 + ((p - 1) * (H - 58)) / (max - 1) : fondo);
    const linea = (l) => { let d = "", su = false; io.forEach((g, i) => { const v = l(g); if (v && v.gara) { d += (su ? "L" : "M") + x(i).toFixed(1) + " " + y(v.gara).toFixed(1); su = true; } else su = false; }); return d; };
    let h = [1, 5, 10, 15, 20].filter((p) => p <= max).map((p) => `<line x1="${S}" x2="${W}" y1="${y(p)}" y2="${y(p)}" class="griglia"/><text x="0" y="${y(p) + 5}">${p}°</text>`).join("") + `<text x="0" y="${fondo + 5}">${F1 ? "Rit." : "n.c."}</text>`;
    h += `<line x1="${x(k)}" x2="${x(k)}" y1="2" y2="${H}" class="scelta"/>`;
    if (lui) h += `<path d="${linea(suo)}" class="l-lui"/>` + io.map((g, i) => { const v = suo(g); return v && (v.gara || v.testo !== "–") ? `<rect x="${x(i) - 4}" y="${y(v.gara) - 4}" width="8" height="8" class="q-lui"/>` : ""; }).join("");
    h += `<path d="${linea((g) => g)}" class="l-io"/>`;
    io.forEach((g, i) => {
      if (!lui && g[prima] && (g.gara || g.testo !== "–")) h += `<line x1="${x(i)}" x2="${x(i)}" y1="${y(g[prima])}" y2="${y(g.gara)}" class="salto"/>`;
      if (!lui && g[prima]) h += `<circle cx="${x(i)}" cy="${y(g[prima])}" r="4.5" class="c-prima"/>`;
      if (g.gara || g.testo !== "–") h += `<circle cx="${x(i)}" cy="${y(g.gara)}" r="${i === k ? 9 : 5.5}" class="c-gara"/>`;
    });
    svg.innerHTML = h;
  };
  const vai = (i) => {
    k = i;
    const g = io[k], v = suo(g), pezzi = [];
    $("ps-gp").innerHTML = g.link ? `<a href="${esc(g.link)}">${esc(g.gp)}</a>` : esc(g.gp);
    $("ps-pos").textContent = g.gara ? g.gara + "°" : SIGLE[g.testo] || g.testo; $("ps-pos").classList.toggle("parola", !g.gara);
    if (F1 && g.quali) pezzi.push(`Qualifica ${g.quali}°`);
    if (g.sprint) pezzi.push(`Sprint ${g.sprint}°`);
    if (puntiOk) pezzi.push(`${String(g.dopo).replace(".", ",")} punti dopo la gara`);
    if (v) pezzi.push(`${cognome(compagnoNome)} ${v.gara ? v.gara + "°" : (SIGLE[v.testo] || v.testo).toLowerCase()}`);
    $("ps-det").innerHTML = pezzi.map(esc).join(" · ") + (g.pagella ? ` · <a href="${esc(g.pagella)}">Pagella</a>` : "");
    $("ps-gara").value = k; $("ps-gara").setAttribute("aria-valuetext", `${g.gp}, ${g.gara ? g.gara + "°" : SIGLE[g.testo] || g.testo}`);
    disegna();
  };
  $("ps-gara").addEventListener("input", (e) => vai(Number(e.target.value)));
  const punta = (e) => { const r = svg.getBoundingClientRect(); vai(Math.max(0, Math.min(io.length - 1, Math.round(((e.clientX - r.left - 40) / (r.width - 54)) * (io.length - 1))))); };
  svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) punta(e); }); svg.addEventListener("pointerdown", punta);
  $("ps-duello")?.addEventListener("click", async (e) => {
    const b = e.currentTarget, c = cognome(compagnoNome);
    if (lui) { lui = null; b.setAttribute("aria-pressed", "false"); b.textContent = `Confronta con ${c}`; $("ps-esito").textContent = ""; }
    else {
      try { const r = await fetch(compagno); if (!r.ok) throw 0; lui = leggi(new DOMParser().parseFromString(await r.text(), "text/html")); } catch (x) { lui = null; $("ps-esito").textContent = "Confronto non disponibile, riprova tra poco."; return; }
      const due = io.map((g) => [g.gara, suo(g)?.gara]).filter(([a, d]) => a && d), a = due.filter(([p, q]) => p < q).length;
      b.setAttribute("aria-pressed", "true"); b.textContent = `Togli ${c}`;
      $("ps-esito").textContent = (due.length ? `${cognome(nome)} ${a}, ${c} ${due.length - a}: chi è arrivato davanti nelle gare finite da entrambi.` : "Nessuna gara finita da entrambi.")
        + (!F1 && io.some((g) => g.gp === "Australia" && g.testo === "–") ? " Esclusa l'Australia: ci manca l'ordine d'arrivo." : "");
    }
    $("ps-lui").textContent = c; $("ps-lui").hidden = !lui; box.querySelector(".ps-vuoto").hidden = !!lui;
    vai(k);
  });
  new ResizeObserver(disegna).observe(svg);
  vai(k);
}
