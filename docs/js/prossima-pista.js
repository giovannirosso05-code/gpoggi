// Riquadro della prossima gara quando il programma con gli orari non c'è ancora (pausa invernale): nome, giorni e tracciato.
import { fetchJSON, esc } from "./common.js";
export async function riquadroPista(el, serie) {
  const oggi = new Date().toISOString().slice(0, 10), d = await fetchJSON("data/home2027.json").catch(() => null);
  const g = d && d[serie].calendario.find((x) => x.gara >= oggi);
  el.classList.add("con-pista"); el.href = "calendario.html";
  if (!g) { el.innerHTML = `<strong class="pross-gp">Stagione conclusa</strong><span class="pross-sess">Il nuovo calendario arriva presto</span>`; return; }
  const n = Math.round((Date.parse(g.gara) - Date.parse(oggi)) / 864e5);
  el.innerHTML = `<svg viewBox="-40 -40 ${g.l + 80} ${g.h + 80}" aria-hidden="true"><path class="bordo" d="${g.d}"/><path d="${g.d}"/></svg><strong class="pross-gp">${esc(g.nome)}</strong><span class="pross-sess">${n ? `Tra ${n} giorni` : "Oggi"}, ${esc(g.date)}</span>`;
}
