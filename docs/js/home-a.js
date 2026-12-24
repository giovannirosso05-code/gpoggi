// Proposta A: il Mondiale 2026 che si riavvolge. Le barre sono i punti veri dopo ogni gara; la classifica si riordina mentre si scorre.
import { dati, fermo, cognome, giorni, interruttore } from "./home-nuova.js";
const $ = (i) => document.getElementById(i), R = 38;
let S, serie = "f1", ora = 0, timer = null, righe = [];
const ordine = (g) => S.gare[g].punti.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
// due piloti con lo stesso cognome (i fratelli Marquez): si aggiunge l'iniziale
const nomeCorto = (n) => (S.piloti.filter((p) => cognome(p.nome) === cognome(n)).length > 1 ? n[0] + ". " : "") + cognome(n);
function monta(k) {
  ferma(); serie = k; S = dati[k].stagione;
  $("pista").style.height = S.piloti.length * R + "px";
  $("pista").innerHTML = S.piloti.map((p) => `<li style="--c:#${p.colore}"><span class="pos"></span><span class="chi">${nomeCorto(p.nome)}</span><span class="barra"><i></i></span><span class="pt"></span></li>`).join("");
  righe = [...$("pista").children];
  $("cursore").max = S.gare.length - 1;
  $("titolo-a").textContent = k === "f1" ? "Così Antonelli ha vinto il Mondiale" : "Così Márquez ha vinto la MotoGP";
}
function vai(g, da) {
  const max = Math.max(...S.gare[S.gare.length - 1].punti), nuovo = ordine(g), prima = da == null ? nuovo : ordine(da);
  righe.forEach((r, i) => {
    const pos = nuovo.indexOf(i);
    r.style.transform = `translateY(${pos * R}px)`;
    r.querySelector(".pos").textContent = pos + 1;
    r.querySelector(".pt").textContent = S.gare[g].punti[i];
    r.querySelector("i").style.transform = `scaleX(${S.gare[g].punti[i] / max})`;
    r.classList.toggle("vince", S.piloti[i].nome === S.gare[g].vince);
    r.classList.toggle("sale", prima.indexOf(i) > pos);
    r.setAttribute("aria-label", `${pos + 1}° ${S.piloti[i].nome}, ${S.gare[g].punti[i]} punti`);
  });
  ora = g; $("cursore").value = g;
  $("cursore").setAttribute("aria-valuetext", `Dopo ${S.gare[g].nome}`);
  $("gara-nome").textContent = S.gare[g].nome; $("gara-vince").textContent = `Vince ${S.gare[g].vince}`;
}
function ferma() { clearInterval(timer); timer = null; $("via").textContent = "Rivedi la stagione"; }
function parti() {
  if (timer) return ferma();
  vai(0); $("via").textContent = "Ferma";
  timer = setInterval(() => { if (ora >= S.gare.length - 1) return ferma(); vai(ora + 1, ora); }, 330);
}
$("cursore").addEventListener("input", (e) => { ferma(); vai(Number(e.target.value), ora); });
$("via").addEventListener("click", parti);
interruttore("#serie-a", (k) => { monta(k); vai(S.gare.length - 1); });
monta("f1"); vai(S.gare.length - 1);
if (!fermo) setTimeout(parti, 500);
$("riparte").innerHTML = [["f1", "Formula 1"], ["moto", "MotoGP"]].map(([k, n]) => { const g = dati[k].calendario[0]; return `<li><svg viewBox="-40 -40 ${g.l + 80} ${g.h + 80}" aria-hidden="true"><path d="${g.d}"/></svg><div><strong>${g.nome}, tra ${giorni(g.gara)} giorni</strong><span>${n}, ${g.date}</span></div></li>`; }).join("");
