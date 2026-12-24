// La prossima pista, grande come la prima schermata. Il nome si allarga o si stringe per riempire la riga, come una scritta sull'asfalto.
import { dati, fermo, giorni, interruttore } from "./home-nuova.js";
import "./home-tabellone.js";
const $ = (i) => document.getElementById(i);
// si apre sulla prima gara non ancora corsa
const oggi = new Date().toISOString().slice(0, 10), prossima = (k) => Math.max(0, dati[k].calendario.findIndex((g) => g.gara >= oggi));
let serie = "f1", n = prossima("f1"), anim = 0;
function adatta() {   // cerca la larghezza del carattere (50-150%) che riempie la riga
  const el = $("nome-gp"), max = el.parentElement.clientWidth;
  let a = 50, b = 150;
  for (let i = 0; i < 8; i++) { const m = (a + b) / 2; el.style.fontStretch = m + "%"; if (el.scrollWidth > max || el.offsetWidth > max) b = m; else a = m; }
  el.style.fontStretch = a + "%";
  el.style.transform = `scaleX(${Math.min(1, max / el.offsetWidth)})`;
}
function mostra() {
  const c = dati[serie].calendario, g = c[n], M = 60;
  $("nome-gp").textContent = g.nome;
  $("tra").textContent = giorni(g.gara); 
  $("quando").textContent = g.date;
  $("dove").textContent = g.circuito + (g.metri ? `, ${(g.metri / 1000).toLocaleString("it-IT", { minimumFractionDigits: 3 })} km` : "");
  const v = $("tracciato"); v.setAttribute("viewBox", `${-M} ${-M} ${g.l + 2 * M} ${g.h + 2 * M}`);
  v.setAttribute("aria-label", `Tracciato di ${g.circuito}`);
  v.querySelectorAll("path").forEach((p) => { p.setAttribute("d", g.d); });
  const st = $("asfalto"), L = st.getTotalLength(), auto = $("auto");
  cancelAnimationFrame(anim); auto.style.display = g.giro && !fermo ? "" : "none";
  if (!fermo) {
    v.classList.remove("disegna"); void v.getBoundingClientRect(); v.classList.add("disegna");
    const t0 = performance.now() + 900, giro = 9000;
    const passo = (t) => { const k = Math.max(0, (t - t0) / giro) % 1, p = st.getPointAtLength(k * L); auto.setAttribute("cx", p.x); auto.setAttribute("cy", p.y); anim = requestAnimationFrame(passo); };
    if (g.giro) anim = requestAnimationFrame(passo);
  }
  $("indietro").disabled = n === 0; $("avanti").disabled = n === c.length - 1;
  $("passi").hidden = c.length < 2;
  $("avanti-nome").textContent = n < c.length - 1 ? c[n + 1].nome : ""; $("indietro-nome").textContent = n ? c[n - 1].nome : "";
  adatta();
}
const muovi = (d) => { const k = n + d; if (k >= 0 && k < dati[serie].calendario.length) { n = k; mostra(); } };
$("avanti").addEventListener("click", () => muovi(1)); $("indietro").addEventListener("click", () => muovi(-1));
let x0 = null;
$("tracciato").addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
$("tracciato").addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) muovi(d < 0 ? 1 : -1); }, { passive: true });
interruttore("#serie-b", (k) => { serie = k; n = prossima(k); document.body.classList.toggle("serie-moto", k === "moto"); mostra(); });
await document.fonts.load('800 60px "Anybody"').catch(() => {});
mostra(); addEventListener("resize", adatta);
