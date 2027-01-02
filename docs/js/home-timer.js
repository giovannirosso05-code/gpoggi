// Conto alla rovescia grande verso la partenza della prossima gara. Gli orari sono quelli ufficiali (campo "inizio" in home2027.json, in UTC).
import { dati, segui } from "./home-nuova.js?v=5";
import "./home-tabellone.js?v=5";
const $ = (i) => document.getElementById(i), DURATA = 2.5 * 3600e3;   // dopo il via resta «Si corre adesso», poi si passa alla gara seguente
const due = (n) => String(n).padStart(2, "0");
const quando = (d) => new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" }).formatToParts(d).reduce((o, p) => ({ ...o, [p.type]: p.value }), {});
const numeri = $("conto").innerHTML;
let serie = "f1", gara, inCorso;
function scegli() {
  gara = dati[serie].calendario.find((g) => Date.parse(g.inizio) + DURATA > Date.now());
  $("timer").hidden = !gara;
  if (!gara) return;
  const q = quando(new Date(gara.inizio)), M = 40;
  $("timer-nome").textContent = gara.nome;
  $("timer-quando").textContent = `${q.weekday} ${q.day} ${q.month}, ${Number(q.hour)}:${q.minute} in Italia`;
  $("timer-pista").setAttribute("viewBox", `${-M} ${-M} ${gara.l + 2 * M} ${gara.h + 2 * M}`);
  $("timer-pista").firstElementChild.setAttribute("d", gara.d);
  inCorso = null;
}
function batti() {
  if (!gara) return;
  const ms = Date.parse(gara.inizio) - Date.now();
  if (ms + DURATA <= 0) { scegli(); return batti(); }
  if (inCorso !== ms <= 0) { inCorso = ms <= 0; $("conto").classList.toggle("testo", inCorso); $("conto").innerHTML = inCorso ? "Si corre adesso" : numeri; $("timer").firstElementChild.href = inCorso ? "live.html" : "calendario.html"; }
  if (inCorso) return;
  const s = Math.floor(ms / 1000);
  for (const [id, v] of [["c-g", Math.floor(s / 86400)], ["c-o", Math.floor(s / 3600) % 24], ["c-m", Math.floor(s / 60) % 60], ["c-s", s % 60]]) $(id).textContent = due(v);
}
segui((k) => { serie = k; scegli(); batti(); });
setInterval(batti, 1000);
