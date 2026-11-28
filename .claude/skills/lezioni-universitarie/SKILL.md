---
name: lezioni-universitarie
description: Dagli appunti di un corso universitario (PDF o testo mandato dall'utente) crea per ogni capitolo una cartella con video lezione, mappa concettuale, appunti riassunti e domande ed esercizi, e la manda all'utente. Usala quando l'utente manda appunti, slide o dispense di un esame, chiede lezioni, mappe, appunti, cartelle di studio, o vuole rifare o correggere una lezione.
---

# Lezioni universitarie: dagli appunti alle cartelle di studio

Il prodotto finale è una cartella per capitolo:

```
<Nome corso> - capitoli/
  Capitolo 01 - <titolo>/
    1 - Video lezione.mp4        (slide chiare + voce che spiega, workflow «Video lezione» su GitHub)
    2 - Mappa concettuale.pdf    (A4 orizzontale, nodo centrale e rami, generata dalle slide)
    3 - Appunti.pdf              (A4, riassunto: NON ripete il parlato della lezione)
    4 - Domande ed esercizi.pdf  (domande aperte con i punti da toccare + esercizi svolti)
```

Più due zip: `… (con video).zip` e `… - solo PDF.zip`, mandati all'utente con SendUserFile.
Le lezioni arrivano anche sul Telegram dell'utente (lo fa il workflow).

Esempio completo già fatto: corso `cg` («Controllo di gestione delle imprese di trasporto», UniGe):
`video/lezione_testi_cg/` (testi delle lezioni) e `studio/corsi/cg/` (appunti, sintesi, domande). Usalo come modello.

## Regole decise con l'utente (valgono sempre)

1. **Regola A: solo quello che c'è negli appunti dell'utente.** Le lezioni spiegano meglio il contenuto del suo PDF,
   ma non aggiungono informazioni nuove: niente normativa, dati, autori o argomenti che nel PDF non ci sono.
   L'utente lo ha chiesto esplicitamente («sei sicuro che non sei andato oltre ai documenti che sto studiando?»).
   - Gli esempi servono solo a capire; i numeri inventati si dichiarano sempre: «con numeri di esempio, inventati per allenarsi».
   - Gli errori del PDF (refusi, segni invertiti, numeri sbagliati, definizioni scambiate) si dicono apertamente
     nella lezione: «negli appunti c'è scritto X, ma è Y», e si elencano all'utente alla consegna.
     Prima di dire che il PDF sbaglia, controlla che l'errore sia certo (coerenza interna del PDF, conti rifatti).
   - Se un dato serve e nel PDF non c'è, non inventarlo: lascialo fuori.
2. **Lezioni articolate, non lettura delle slide.** Il parlato spiega il perché, collega i concetti, fa esempi svolti
   con i numeri, dice come si commenta un risultato all'esame e gli errori tipici. La slide ha solo la parola chiave
   in grassetto e una riga di dettaglio; tutto il resto è nel parlato. Se il parlato ripete la slide, è da rifare
   («non ha niente di nuovo, legge le stesse robe degli appunti»).
3. **Voce: Giuseppe** (`it-IT-GiuseppeMultilingualNeural`, input `voce` del workflow). Velocità `+16%` e pause
   0,9 / 2,2 / 2,7 s: sono già nel codice per ogni corso con sigla (`CHIARO` in `video/lezione.py`).
   L'utente vuole una voce «meno robotica, più reale»: se nel log compaiono Piper o Kokoro (voce di riserva),
   quella lezione va rigenerata.
4. **Appunti legati alla lezione, ma diversi e più riassunti, per scriverci sopra.** Parole dell'utente: «documenti riferiti
   alle video lezioni che prendono dagli appunti, ma non devono essere le stesse cose dette nella lezione: diverse,
   un pochino più riassunte, così da prenderci appunti sopra». Quindi:
   - stessi argomenti e stesso ordine della lezione (titoli h2 numerati come le slide), così si seguono mentre si guarda il video;
   - contenuto preso dal PDF dell'utente (regola A), ma scritto in forma diversa dal parlato: definizioni brevi, formule,
     schemi con frecce, tabelle di confronto, punti da esame; mai frasi copiate dalla lezione;
   - più corti della lezione: 2-3 pagine per capitolo, lasciano la spiegazione al video;
   - margine destro largo e vuoto (55 mm, `MARGINE_NOTE` in `studio/cartelle.py`) per le note a mano: non riempirlo.
5. **Stile classico.** Fondo bianco, carattere da libro, linee nere sottili, niente colori o grafica moderna
   («troppo moderno»: l'utente ha rifiutato la prima versione per questo). Lo stile è già in `studio/cartelle.py`.
6. **Niente nel repository di quello che è dell'utente o pesante:** il PDF degli appunti, il testo estratto, i video,
   i PDF e gli zip stanno solo nella scratchpad. Nel repository vanno solo i testi delle lezioni e i dati del corso.
7. Rispondi in italiano, seguendo le preferenze dell'utente (prima la verità scomoda, livelli di certezza
   [Certo] / [Probabile] / [Ipotesi]).

## Procedura

### 1. Leggere gli appunti
- Il PDF caricato dall'utente sta in `/root/.claude/uploads/<sessione>/…pdf`. Estrai il testo con
  `pdftotext -layout` nella scratchpad, ripulisci intestazioni e piè di pagina, e trova i capitoli (righe di inizio e fine).
- Scegli una sigla breve per il corso (2-4 lettere minuscole, es. `cg`) e ricava nome del corso, università, professore.
- Se c'è un programma ufficiale o una scheda d'esame online, puoi cercarli (WebSearch) per sapere com'è l'esame
  (domande aperte, esercizi…): serve solo per la nota in `info.json`, non per il contenuto delle lezioni.

### 2. Scrivere le lezioni: `video/lezione_testi_<sigla>/`
- `__init__.py` (copia quello di `lezione_testi_cg` e cambia i dati):
  ```python
  """Testi della video lezione «<Nome completo>» (<Università>)."""
  NOME_CORSO = "<nome breve>"   # titolo delle slide e messaggio Telegram
  SOTTO = "<Università>"        # sottotitolo delle schermate di transizione
  ETICHETTA = "Capitolo"
  def S(*a, **k):
      import lezione
      return lezione.S(*a, **k)
  ```
- `sigle.py` con `SIGLE = {...}`: come si leggono a voce sigle e simboli del corso (es. `"CE": "conto economico"`,
  `"K": "cappa"`). Senza questo file si usano le sigle di Diritto dei trasporti, che hanno altri significati.
- `arg1.py`, `arg2.py`, … uno per capitolo:
  ```python
  from lezione_testi_<sigla> import S
  TITOLO = "…"
  INTRO = """Che cosa vediamo in questa lezione e perché serve (3-5 frasi)."""
  SCHERMATE = [
      S("lista", "Titolo della slide", [
          ("**Parola chiave**|una riga di dettaglio", """Parlato che spiega questo punto…"""),
      ]),
      S("tabella", "Confronto", [("**A**|colonna 2|colonna 3", """…""")], colonne=["X", "Y", "Z"]),
  ]
  ```
  Tipi di slide: `lista`, `flusso` (passi in ordine), `mappa` (concetto al centro e rami), `tabella` (con `colonne`),
  `ricorda` (punto da esame, con ⚠). Mettere un esempio svolto con i numeri in quasi ogni capitolo che ha calcoli
  (di solito una `tabella` «Esempio svolto: …»). Lunghezza indicativa: 10-20 minuti per capitolo.
- Controllo: `python3 studio/controllo_slide.py <sigla>` deve dire `problemi 0` (nessun testo fuori dalla slide).
- Rileggi ogni capitolo confrontandolo con il PDF (regola A) prima di generare.
- Commit e push su `main` (il workflow parte dal codice su `main`).

### 3. Generare i video (GitHub Actions, workflow «Video lezione», file `video-lezione.yml`)
- La voce dalla sandbox non funziona (403): i video si fanno solo su GitHub.
- Un'esecuzione per capitolo, tutte insieme (girano in parallelo):
  `mcp__github__actions_run_trigger` → `run_workflow`, workflow `video-lezione.yml`, ref `main`,
  inputs `{"corso": "<sigla>", "solo": "N", "voce": "it-IT-GiuseppeMultilingualNeural"}`.
  Per una prova veloce aggiungi `"prova": "6"` (solo le prime 6 battute, non va su Telegram).
- Durata: da 5 a 25 minuti per capitolo. Non controllare a ripetizione: aspetta con un comando Bash in background
  (un ciclo di attesa di 15 minuti) e poi guarda `list_workflow_runs`.
- Un'esecuzione che sembra ferma di solito è solo lenta: non annullarla prima di 30 minuti.

### 4. Scaricare e controllare i video
- Per ogni esecuzione finita: `list_workflow_run_artifacts` → `download_workflow_run_artifact` (link valido ~10 minuti),
  poi `bash studio/scarica_lezioni.sh <scratchpad>/video <link…>` → `NN.mp4` per capitolo.
  Gli artifact restano su GitHub 7 giorni.
- Controllo voce: `list_workflow_jobs` → `get_job_logs` (senza return_content: dà un link), scarica il log con curl e cerca
  `Piper`, `Kokoro`, `riserva`. «Azure non risponde» è normale (la chiave Azure non funziona) e
  «edge-tts, nuovo tentativo» va bene se poi non si passa alla riserva.

### 5. Appunti, sintesi e domande: `studio/corsi/<sigla>/`
- `info.json`: `nome`, `universita`, `nota_esame` (com'è l'esame, ripetuta in cima alle domande), `fonte`, `voce`.
- `sintesi.py`: `BREVE = {n: "il capitolo in 2-3 frasi"}` e `FORMULE = {n: ["formula", …]}`.
- `appunti.py`: `APPUNTI = {n: "<h2>…</h2> …html…"}`, gli appunti riassunti scritti a mano per ogni capitolo
  (h2 numerati, `ul`, `table`, schemi con frecce →, `div.ricorda` per i punti da esame). Si scrivono in un file HTML
  e si inseriscono con `python3 studio/appunti_capitolo.py --corso <sigla> N file.html`.
  Senza appunti scritti, `cartelle.py` li costruisce dalle slide (va bene come bozza, non come consegna).
- `esame.js`: `const DOMANDE = {n: [{d: "domanda", p: ["punto da toccare", …]}]}` e
  `const ESERCIZI = {n: [{t: "testo", s: ["passaggio", …], r: "risultato", src: "appunti" | "allenamento"}]}`
  (`src: "appunti"` = numeri presi dal PDF, `"allenamento"` = numeri inventati). Ogni termine usato deve essere nel PDF:
  controlla con `grep -c` sul testo estratto.

### 6. Cartelle e consegna
```bash
python3 studio/cartelle.py --corso <sigla> --video <scratchpad>/video --uscita "<scratchpad>/<Nome> - capitoli" --zip
```
- Guarda qualche pagina prima di mandare (`pdftoppm -r 50 -png -f 1 -l 1 file.pdf prova`, poi Read dell'immagine):
  mappe leggibili, niente testo tagliato, appunti di 2-3 pagine.
- Manda i due zip con SendUserFile (`display: "attach"`). Se l'utente chiede una lezione sola, mandagli il singolo mp4.
- Nel messaggio finale: cosa c'è nella cartella, durata delle lezioni, voce usata, e l'elenco degli errori del PDF
  corretti capitolo per capitolo (sono la cosa più utile per l'esame).

## Correzioni richieste dopo la consegna
- Una lezione da rifare: modifica `argN.py`, `controllo_slide.py`, commit, push, rilancia solo quel capitolo (`solo: "N"`),
  riscarica, rifai `cartelle.py --zip`, rimanda.
- Se l'utente dice che la lezione «legge le slide» o «dice le stesse cose degli appunti», riscrivi il parlato (regola 2)
  e cambia gli appunti perché siano più sintetici (regola 4): entrambe le cose, non una sola.
