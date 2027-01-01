// Votazioni, pronostico, stelle e consigli del sito: Cloudflare Worker + KV (gratuito). Dopo ogni modifica va ripubblicato a mano su Cloudflare (Edit code → incolla → Deploy).
//
// Come attivarlo:
//   1. Cloudflare → Workers & Pages → Create → Worker, incolla questo file.
//   2. Workers → Settings → Bindings → KV namespace: crea "VOTI" e collegalo al Worker con questo nome.
//   3. Copia l'indirizzo del Worker (https://voti.<nome>.workers.dev) in VOTI_URL, nel file docs/js/common.js.
//
// GET  ?gp=<chiave>              -> { voti: { "Nome Pilota": 12, ... } }
// POST { gp, scelta }            -> registra il voto e restituisce lo stesso conteggio.
// Un voto per indirizzo IP (conservato solo come impronta, per 7 giorni) e per gara: limite contro i voti ripetuti, non una garanzia.
// Solo il sito può leggere le risposte dal browser (prima: qualunque sito). Le chiamate dirette senza browser non hanno Origin e restano possibili.
const ORIGINI = ["https://gpoggi.it", "https://www.gpoggi.it"];
let CORS = { "Access-Control-Allow-Origin": ORIGINI[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", "Vary": "Origin" };
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", ...CORS } });
const impronta = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");

// Ora di partenza delle gare (file del sito, aggiornato a ogni giro dei dati): serve a chiudere i voti e a tenere nascosto il podio scelto fino al via.
let orariCache = { t: 0, v: null };
// Comandi di chi gestisce il sito (pannello admin-gp-oggi.html). Sempre POST, con la chiave nell'intestazione "Authorization: Bearer ..." e i dati nel corpo:
// così chiave ed email non finiscono negli indirizzi e quindi nei registri.
const COMANDI_ADMIN = ["/sospetti", "/vincitore", "/voti-admin", "/consigli-admin", "/ripristina", "/svincola", "/cancella"];
const MAX_ERRORI = 5, BLOCCO = 3600;   // chiavi sbagliate ammesse per connessione, poi un'ora di blocco
// Si confrontano le impronte, sempre tutte intere: il tempo di risposta non dice quanto la chiave provata somiglia a quella vera.
async function stessaChiave(a, b) {
  const [x, y] = await Promise.all([a, b].map(async (t) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))));
  let diverse = 0;
  for (let i = 0; i < x.length; i++) diverse |= x[i] ^ y[i];
  return diverse === 0;
}
// null se la chiave è giusta, altrimenti la risposta da dare. Spazi e "a capo" all'inizio o alla fine non contano (capita incollandola in Cloudflare).
// KV si aggiorna con qualche secondo di ritardo: il blocco frena i tentativi, ma la difesa vera è una chiave lunga e casuale.
async function rifiutoAdmin(req, env) {
  const vera = String(env.ADMIN_KEY || "").trim();
  const data = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!vera || !data) return new Response("non trovato", { status: 404, headers: CORS });
  const conto = `limite:admin:${await impronta((req.headers.get("CF-Connecting-IP") || "") + "|admin")}`;
  const errori = Number((await env.VOTI.get(conto)) || 0);
  if (errori >= MAX_ERRORI) return json({ errore: "troppi tentativi sbagliati, riprova tra un'ora" }, 429);
  if (await stessaChiave(data, vera)) return null;
  await env.VOTI.put(conto, String(errori + 1), { expirationTtl: BLOCCO });
  return new Response("non trovato", { status: 404, headers: CORS });
}

async function orariGara() {
  if (orariCache.v && Date.now() - orariCache.t < 300000) return orariCache.v;
  try { const r = await fetch("https://gpoggi.it/data/gara-orari.json", { cf: { cacheTtl: 300 } }); if (r.ok) orariCache = { t: Date.now(), v: await r.json() }; } catch (e) {}
  return orariCache.v || {};
}

// Email per il premio: si toglie il "+alias" e, per Gmail, i punti, così la stessa casella non conta due volte.
function normalizzaEmail(e) {
  const m = String(e || "").trim().toLowerCase().match(/^([^\s@]+)@([^\s@]+\.[^\s@]{2,})$/);
  if (!m || e.length > 80) return null;
  let [, loc, dom] = m;
  loc = loc.split("+")[0];
  if (dom === "googlemail.com") dom = "gmail.com";
  if (dom === "gmail.com") loc = loc.replace(/\./g, "");
  return loc ? loc + "@" + dom : null;
}

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
async function idDa(nick, codice) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nick.trim().toLowerCase() + ":" + codice.trim().toUpperCase()));
  return "g" + [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
}

export default {
  async fetch(req, env) {
    const origine = req.headers.get("Origin") || "";
    CORS = { ...CORS, "Access-Control-Allow-Origin": ORIGINI.includes(origine) ? origine : ORIGINI[0] };
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    // da un altro sito niente scritture (i browser mandano sempre Origin con i POST)
    if (req.method === "POST" && origine && !ORIGINI.includes(origine)) return json({ errore: "origine non consentita" }, 403);
    const url = new URL(req.url);
    const comando = COMANDI_ADMIN.includes(url.pathname);
    let dati = {};
    if (comando) {
      if (req.method !== "POST") return json({ errore: "metodo non consentito" }, 405);
      const rifiuto = await rifiutoAdmin(req, env);
      if (rifiuto) return rifiuto;
      dati = (await req.json().catch(() => null)) || {};
    }
    // dice solo se la chiave admin è impostata (mai il valore): serve a capire perché il pannello non entra
    if (req.method === "GET" && url.pathname === "/admin-stato") return json({ chiave_impostata: !!String(env.ADMIN_KEY || "").trim() });
    if (req.method === "GET" && url.pathname === "/pronostici") {
      // Tutti i pronostici del gioco "Pronostico del podio" (opzionale ?gp=ID): nome, podio e orario di invio dato dal server
      const gp = (url.searchParams.get("gp") || "").replace(/[^\w-]/g, "").slice(0, 40);
      const prefisso = gp ? `pron:${gp}:` : "pron:";
      const out = [];
      const orari = await orariGara();
      let cursor;
      for (let i = 0; i < 5; i++) {
        const r = await env.VOTI.list({ prefix: prefisso, cursor, limit: 1000 });
        for (const k of r.keys) {
          if (!k.metadata) continue;
          const gara = k.name.split(":")[1], via = orari[gara] ? Date.parse(orari[gara]) : null;
          // prima della partenza il podio scelto non si vede: restano nickname e orario del voto
          if (via && Date.now() >= via) { const { h, ...pubblico } = k.metadata; out.push({ gp: gara, ...pubblico }); }
          else out.push({ gp: gara, nick: k.metadata.nick, ts: k.metadata.ts });
        }
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      return json({ pronostici: out });
    }
    if (url.pathname === "/sospetti") {
      // Solo per chi gestisce il sito: nickname collegati tra loro (stessa connessione o stesso dispositivo). Serve il segreto ADMIN_KEY impostato in Cloudflare.
      const perConn = {}, perDisp = {};
      let cursor;
      for (let i = 0; i < 10; i++) {
        const r = await env.VOTI.list({ prefix: "pron:", cursor, limit: 1000 });
        for (const k of r.keys) {
          if (!k.metadata) continue;
          const [, gp, id] = k.name.split(":");
          if (k.metadata.h) ((perConn[k.metadata.h] ||= {})[k.metadata.nick] ||= new Set()).add(gp);
          ((perDisp[id] ||= {})[k.metadata.nick] ||= new Set()).add(gp);
        }
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      const raggruppa = (m, tipo) => Object.entries(m).filter(([, n]) => Object.keys(n).length >= 2).map(([chiave, n]) => ({ tipo, chiave, nickname: Object.entries(n).map(([nick, g]) => ({ nick, gare: g.size })) }));
      return json({ sospetti: [...raggruppa(perDisp, "stesso dispositivo"), ...raggruppa(perConn, "stessa connessione")] });
    }
    if (url.pathname === "/vincitore") {
      // Solo per chi gestisce il sito: email salvata per un nickname (serve ADMIN_KEY). Dati: nick oppure email
      let cerca = String(dati.nick || "").trim().toLowerCase();
      const emailCerca = normalizzaEmail(dati.email);
      const idDaEmail = emailCerca ? await env.VOTI.get(`mailacc:${await impronta(emailCerca)}`) : null;
      if (emailCerca && !idDaEmail) return json({ email: emailCerca, nickname: null, nota: "nessun giocatore collegato a questa email" });
      const trovati = {};
      let cursor;
      for (let i = 0; i < 10; i++) {
        const r = await env.VOTI.list({ prefix: "pron:", cursor, limit: 1000 });
        for (const k of r.keys) {
          if (!k.metadata) continue;
          const id = k.name.split(":")[2];
          if (idDaEmail ? id !== idDaEmail : String(k.metadata.nick).toLowerCase() !== cerca) continue;
          cerca = String(k.metadata.nick).toLowerCase();
          trovati[id] = (await env.VOTI.get(`mail:${id}`)) || null;
        }
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      return json({ nickname: cerca, email: Object.entries(trovati).map(([id, email]) => ({ id, email })) });
    }
    if (url.pathname === "/voti-admin") {
      // Solo per chi gestisce il sito: tutti i pronostici con il podio scelto (anche prima del via). Serve ADMIN_KEY.
      const voti = [];
      let cursor;
      for (let i = 0; i < 10; i++) {
        const r = await env.VOTI.list({ prefix: "pron:", cursor, limit: 1000 });
        for (const k of r.keys) if (k.metadata) voti.push({ gp: k.name.split(":")[1], nick: k.metadata.nick, podio: k.metadata.podio, pole: k.metadata.pole, giro: k.metadata.giro, ts: k.metadata.ts });
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      return json({ voti });
    }
    if (url.pathname === "/consigli-admin") {
      // Solo per chi gestisce il sito: gli ultimi consigli dei visitatori (i più recenti per primi). Serve ADMIN_KEY.
      const chiavi = [];
      let cursor;
      for (let i = 0; i < 5; i++) {
        const r = await env.VOTI.list({ prefix: "consiglio:", cursor, limit: 1000 });
        chiavi.push(...r.keys.map((k) => k.name));
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      const ultimi = chiavi.sort().reverse().slice(0, 100);
      const consigli = await Promise.all(ultimi.map(async (k) => ({ quando: k.split(":").slice(1, -1).join(":"), ...JSON.parse((await env.VOTI.get(k)) || "{}") })));
      return json({ consigli, totale: chiavi.length });
    }
    if (url.pathname === "/ripristina") {
      // Solo per chi gestisce il sito: "password dimenticata". Dà al giocatore un NUOVO codice di recupero e sposta lì i suoi punti.
      // Prima controlla che chi scrive sia davvero il titolare (la mail deve essere quella salvata: vedi /vincitore). Dati: nick
      const cerca = String(dati.nick || "").trim().toLowerCase();
      if (!cerca) return json({ errore: "manca il nickname" }, 400);
      const voci = [];
      let cursor;
      for (let i = 0; i < 10; i++) {
        const r = await env.VOTI.list({ prefix: "pron:", cursor, limit: 1000 });
        for (const k of r.keys) if (k.metadata && String(k.metadata.nick).toLowerCase() === cerca) voci.push(k);
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      if (!voci.length) return json({ errore: "nickname non trovato" }, 404);
      const nickVero = String(voci[0].metadata.nick);
      const codice = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => ALFABETO[b % 32]).join("");
      const nuovoId = await idDa(nickVero, codice);
      const vecchi = new Set();
      for (const k of voci) {
        const [, gara, vecchio] = k.name.split(":");
        vecchi.add(vecchio);
        await env.VOTI.put(`pron:${gara}:${nuovoId}`, "1", { metadata: k.metadata, expirationTtl: 90 * 86400 });
        if (vecchio !== nuovoId) await env.VOTI.delete(k.name);
        await env.VOTI.put(`nick:${gara}:${nickVero.toLowerCase()}`, nuovoId, { expirationTtl: 90 * 86400 });
      }
      for (const vecchio of vecchi) {
        const em = await env.VOTI.get(`mail:${vecchio}`);
        if (!em) continue;
        await env.VOTI.put(`mail:${nuovoId}`, em, { expirationTtl: 400 * 86400 });
        await env.VOTI.put(`mailacc:${await impronta(em)}`, nuovoId, { expirationTtl: 400 * 86400 });
        await env.VOTI.delete(`mail:${vecchio}`);
      }
      return json({ nickname: nickVero, codice, nota: "Manda questo codice all'email salvata. Il giocatore lo inserisce in 'Riprendi il tuo nickname' con il nickname." });
    }
    if (url.pathname === "/svincola") {
      // Solo per chi gestisce il sito: libera un'email dal giocatore a cui è collegata (per chi ha perso il codice). Dati: email
      const em = normalizzaEmail(dati.email);
      if (!em) return json({ errore: "email non valida" }, 400);
      await env.VOTI.delete(`mailacc:${await impronta(em)}`);
      return json({ ok: true, email: em });
    }
    if (url.pathname === "/cancella") {
      // Solo per chi gestisce il sito: cancella TUTTI i dati di un giocatore del pronostico (pronostici, nickname, email), per le richieste di cancellazione arrivate per email.
      // Dati: nick, conferma: "si" (senza conferma mostra soltanto quante voci verrebbero cancellate)
      const cerca = String(dati.nick || "").trim().toLowerCase();
      if (!cerca) return json({ errore: "manca il nickname" }, 400);
      const ids = new Set(), chiavi = [];
      let cursor;
      for (let i = 0; i < 10; i++) {
        const r = await env.VOTI.list({ prefix: "pron:", cursor, limit: 1000 });
        for (const k of r.keys) if (k.metadata && String(k.metadata.nick).toLowerCase() === cerca) { chiavi.push(k.name); ids.add(k.name.split(":")[2]); }
        if (r.list_complete) break;
        cursor = r.cursor;
      }
      for (const k of [...chiavi]) chiavi.push(`nick:${k.split(":")[1]}:${cerca}`);   // copia: la lista si allunga mentre la si scorre
      for (const id of ids) {
        const em = await env.VOTI.get(`mail:${id}`);
        chiavi.push(`mail:${id}`);
        if (em) chiavi.push(`mailacc:${await impronta(em)}`);
      }
      const uniche = [...new Set(chiavi)];
      if (dati.conferma !== "si") return json({ nickname: cerca, da_cancellare: uniche.length, nota: "manda conferma: si per cancellare" });
      for (const k of uniche) await env.VOTI.delete(k);
      return json({ nickname: cerca, cancellate: uniche.length });
    }
    if (req.method === "GET" && url.pathname === "/valutazione") {
      // Voto medio del sito (da 1 a 5 stelle): { media, voti }
      const a = JSON.parse((await env.VOTI.get("valutazione:totale")) || "{}");
      return json({ media: a.n ? Math.round((a.somma / a.n) * 10) / 10 : null, voti: a.n || 0 });
    }
    if (req.method === "GET" && url.pathname === "/consiglio") return json({ consigli: true });   // il sito lo usa per sapere se il modulo dei consigli funziona
    if (req.method === "GET") {
      const voti_url = url.searchParams.get("voti");
      if (voti_url) {
        // Voti accumulati per una notizia (report giornaliero)
        const chiave = `voti:${voti_url}`;
        const n = parseInt(await env.VOTI.get(chiave) || "0");
        return json({ voti: n, url: voti_url });
      }
      const gp = (url.searchParams.get("gp") || "").slice(0, 80);
      return json({ voti: JSON.parse((await env.VOTI.get("conteggio:" + gp)) || "{}") });
    }
    if (req.method !== "POST") return json({ errore: "metodo non consentito" }, 405);

    // Callback di Telegram: vota_<url_encoded>
    const body = await req.json().catch(() => ({}));
    if (body.callback_query && body.callback_query.data && body.callback_query.data.startsWith("vota_")) {
      // se è impostato il segreto del webhook, i voti delle notizie si accettano solo da Telegram
      if (env.WEBHOOK_SECRET && req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.WEBHOOK_SECRET) return json({ errore: "non autorizzato" }, 401);
      const voti_url = decodeURIComponent(body.callback_query.data.slice(5));
      const chiave = `voti:${voti_url}`;
      let count = parseInt(await env.VOTI.get(chiave) || "0") + 1;
      await env.VOTI.put(chiave, String(count), { expirationTtl: 30 * 86400 });
      const botToken = env.TELEGRAM_BOT_TOKEN;
      if (botToken && body.callback_query.id) {
        const msg = count >= 75 ? "✅ Voto registrato! Questa notizia è il video di domani." : `✅ Voto registrato (${count}/75)`;
        fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
          method: "POST",
          body: JSON.stringify({ callback_query_id: body.callback_query.id, text: msg, show_alert: false }),
          headers: { "Content-Type": "application/json" }
        }).catch(() => {});
      }
      return json({ ok: true, voti: count });
    }

    if (url.pathname === "/pronostico") {
      const c = body;
      const gp = String(c.gp || "").replace(/[^\w-]/g, "").slice(0, 40), id = String(c.id || "").replace(/[^\w-]/g, "").slice(0, 40);
      const nick = String(c.nick || "").trim().replace(/\s+/g, " ");
      const podio = Array.isArray(c.podio) ? c.podio.map((x) => String(x).slice(0, 10)) : [];
      if (!gp || id.length < 8 || !/^[\p{L}\p{N} _.-]{3,16}$/u.test(nick) || podio.length !== 3 || new Set(podio).size !== 3) return json({ errore: "dati non validi" }, 400);
      const orari = await orariGara(), via = orari[gp], viaQuali = orari["q:" + gp];
      // si chiude tutto all'inizio delle qualifiche (se l'orario c'è), altrimenti alla partenza della gara
      const chiude = viaQuali || via;
      if (chiude && Date.now() >= Date.parse(chiude)) return json({ errore: "votazioni chiuse" }, 403);
      const breve = (x) => (x === undefined || x === null || x === "" ? null : String(x).replace(/[^\w-]/g, "").slice(0, 10));
      let pole = breve(c.pole), tp = Date.now();
      const giro = breve(c.giro);
      const emailNorm = c.email ? normalizzaEmail(c.email) : null;
      if (c.email && !emailNorm) return json({ errore: "email non valida" }, 400);
      if (emailNorm) {
        // una email = un solo giocatore: se è già collegata a un altro codice, non se ne crea un secondo
        const usata = await env.VOTI.get(`mailacc:${await impronta(emailNorm)}`);
        if (usata && usata !== id) return json({ errore: "email gia collegata a un altro giocatore" }, 409);
      }
      // chi aggiorna un voto che ha già (cambia il podio, aggiunge pole e giro) non conta nel limite giornaliero
      const prima = await env.VOTI.getWithMetadata(`pron:${gp}:${id}`);
      const chiaveNome = `nick:${gp}:${nick.toLowerCase()}`;
      const occupato = await env.VOTI.get(chiaveNome);
      if (occupato && occupato !== id) return json({ errore: "nome già usato" }, 409);
      if (!(prima && prima.metadata)) {
        const limite = `limite:pron:${await impronta((req.headers.get("CF-Connecting-IP") || "") + new Date().toISOString().slice(0, 10))}`;
        const n = Number((await env.VOTI.get(limite)) || 0);
        if (n >= 60) return json({ errore: "troppi invii oggi" }, 429);
        await env.VOTI.put(limite, String(n + 1), { expirationTtl: 86400 });
      }
      await env.VOTI.put(chiaveNome, id, { expirationTtl: 90 * 86400 });
      if (emailNorm) {
        await env.VOTI.put(`mailacc:${await impronta(emailNorm)}`, id, { expirationTtl: 400 * 86400 });
        await env.VOTI.put(`mail:${id}`, emailNorm, { expirationTtl: 400 * 86400 });
      }
      // la pole si sceglie entro l'inizio delle qualifiche: dopo resta quella di prima
      const vecchio = (prima && prima.metadata) || {};
      if (viaQuali && Date.now() >= Date.parse(viaQuali)) { pole = vecchio.pole || null; tp = vecchio.tp || vecchio.ts || null; }
      const h = (await impronta((req.headers.get("CF-Connecting-IP") || "") + "|pron")).slice(0, 8);
      await env.VOTI.put(`pron:${gp}:${id}`, "1", { metadata: { nick, podio, pole, giro, ts: Date.now(), tp, h }, expirationTtl: 90 * 86400 });
      return json({ ok: true });
    }
    if (url.pathname === "/valutazione") {
      // Un voto per dispositivo (id casuale conservato nel browser); chi cambia idea sostituisce il voto precedente. Nessun dato personale.
      const c = body;
      const id = String(c.id || "").replace(/[^\w-]/g, "").slice(0, 40), stelle = Math.round(Number(c.stelle));
      if (id.length < 8 || !(stelle >= 1 && stelle <= 5)) return json({ errore: "dati non validi" }, 400);
      const limite = `limite:val:${await impronta((req.headers.get("CF-Connecting-IP") || "") + new Date().toISOString().slice(0, 10))}`;
      const n = Number((await env.VOTI.get(limite)) || 0);
      if (n >= 20) return json({ errore: "troppi voti oggi" }, 429);
      await env.VOTI.put(limite, String(n + 1), { expirationTtl: 86400 });
      const prima = Number((await env.VOTI.get(`valutazione:${id}`)) || 0);
      const a = JSON.parse((await env.VOTI.get("valutazione:totale")) || "{}");
      a.somma = (a.somma || 0) - prima + stelle; a.n = (a.n || 0) + (prima ? 0 : 1);
      await env.VOTI.put(`valutazione:${id}`, String(stelle));
      await env.VOTI.put("valutazione:totale", JSON.stringify(a));
      return json({ media: Math.round((a.somma / a.n) * 10) / 10, voti: a.n });
    }
    if (url.pathname === "/consiglio") {
      // Consigli dei visitatori: solo testo, nessun dato personale. Massimo 3 al giorno per indirizzo; si leggono nel pannello KV di Cloudflare.
      const c = body;
      const testo = typeof c.testo === "string" ? c.testo.trim().slice(0, 600) : "";
      const tipo = ["funzione", "errore", "altro"].includes(c.tipo) ? c.tipo : "altro";
      if (testo.length < 5 || c.sito) return json({ errore: "testo troppo corto" }, 400);
      const chiave = `limite:consiglio:${await impronta((req.headers.get("CF-Connecting-IP") || "") + new Date().toISOString().slice(0, 10))}`;
      const n = Number((await env.VOTI.get(chiave)) || 0);
      if (n >= 3) return json({ errore: "troppi consigli oggi" }, 429);
      await env.VOTI.put(chiave, String(n + 1), { expirationTtl: 86400 });
      await env.VOTI.put(`consiglio:${new Date().toISOString()}:${Math.random().toString(36).slice(2, 6)}`, JSON.stringify({ tipo, testo }), { expirationTtl: 90 * 86400 });
      return json({ ok: true });
    }
    const { gp, scelta } = body;
    if (typeof gp !== "string" || typeof scelta !== "string" || !gp || !scelta || gp.length > 80 || scelta.length > 60 || !/^[\p{L}\p{N} .'_:-]+$/u.test(gp + scelta)) return json({ errore: "dati non validi" }, 400);
    const chiaveIp = `ip:${gp}:${await impronta(req.headers.get("CF-Connecting-IP") || "")}`;
    const conteggio = JSON.parse((await env.VOTI.get("conteggio:" + gp)) || "{}");
    if (!(await env.VOTI.get(chiaveIp))) {
      conteggio[scelta] = (conteggio[scelta] || 0) + 1;
      await env.VOTI.put("conteggio:" + gp, JSON.stringify(conteggio));
      await env.VOTI.put(chiaveIp, "1", { expirationTtl: 7 * 86400 });
    }
    return json({ voti: conteggio });
  },
};
