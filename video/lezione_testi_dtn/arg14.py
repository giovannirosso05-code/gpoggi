from lezione_testi_dtn import S

TITOLO = "Il trasporto multimodale"
INTRO = """Il trasporto multimodale è il trasporto della globalizzazione: un container che parte su un camion, sale su una nave e arriva in treno, tutto con un unico contratto. Il problema è giuridico: per ogni tratta esiste una regola, ma per il tutto non esiste una convenzione in vigore. Vediamo la definizione, le figure simili da cui distinguerlo, le tre tesi su quale normativa applicare, la riforma italiana e le regole UNCTAD e CCI."""

SCHERMATE = [
    S("lista", "Nozione", [
        ("Origini: anni '60, **container**|ma può esistere anche senza",
         """Il multimodale nasce negli anni sessanta con i container, anche se in teoria può esistere senza contenitori. Ha molti sinonimi: intermodale, combinato, misto, in inglese door to door."""),
        ("**Definizione**|merci, **almeno 2 modalità**, **un unico contratto**, un **vettore multimodale**",
         """La definizione giuridica: trasferimento di merci con almeno due diverse modalità di trasporto, in virtù di un unico contratto con cui un unico soggetto, il vettore multimodale, si obbliga a trasferire il carico da un luogo all'altro."""),
        ("Tre elementi|**pluralità di tratte**, entrambe fondamentali; **unicità del contratto**; **un solo responsabile**",
         """Tre elementi: più tratte, di modalità diverse, tutte fondamentali, nessuna accessoria; un unico contratto che le racchiude; e un unico responsabile, il vettore multimodale, che risponde di tutto il trasferimento anche se una tratta la fa fare ad altri."""),
    ]),
    S("tabella", "Figure simili", [
        ("**Trasporto cumulativo**|più tratte, un contratto|**più vettori** in solido",
         """Per riconoscerlo bisogna distinguerlo da figure vicine. Il trasporto cumulativo: più tratte e un contratto, ma più vettori, che rispondono in solido per i danni."""),
        ("**Prespedizione / rispedizione**|più tratte, **due contratti**|lo **spedizioniere** risponde solo della scelta di un vettore diligente",
         """La prespedizione o rispedizione: lo spedizioniere organizza e stipula i contratti di trasporto per conto del mittente, deve scegliere un vettore diligente, ma non risponde del trasferimento. Due contratti, due soggetti con responsabilità diverse."""),
        ("**Trasporto accessorio**|una tratta principale + una accessoria|è **unimodale**: si applica la normativa della principale",
         """Il trasporto accessorio: una tratta principale e una accessoria, come il volo con un breve tratto in autobus che fa parte del viaggio aereo. È unimodale: ai danni si applica la normativa aerea."""),
        ("**Trasporto sovrapposto**|il veicolo carico sale su un altro mezzo (camion su nave)|un contratto, un responsabile: **CMR**",
         """Il trasporto sovrapposto è il più vicino: il veicolo carico viene caricato su un altro mezzo, come un camion su una nave. Più tratte, un solo contratto, di solito un solo responsabile, ed è regolato dalla CMR."""),
    ], colonne=["Figura", "Struttura", "Chi risponde e come"]),
    S("lista", "Il vuoto normativo internazionale", [
        ("**Manca una disciplina specifica**|«la normativa che non c'è crea più problemi di quella che c'è»",
         """Il grande problema è che manca una disciplina specifica. Come dicono gli appunti, la normativa che non c'è crea più problemi di quella che c'è."""),
        ("**Convenzione di Ginevra 1980**|firmata, mai entrata in vigore",
         """A livello internazionale ci sono stati due tentativi. La convenzione di Ginevra del 1980 sul multimodale internazionale: firmata, ma non ha mai raggiunto le ratifiche necessarie. Ricordate il primo capitolo: il numero minimo di ratifiche."""),
        ("**Regole di Rotterdam 2009**|poche ratifiche; comunque solo trasporti con tratta marittima",
         """Le regole di Rotterdam del 2009, sul trasporto in tutto o in parte via mare: pochissime ratifiche, e anche se fossero in vigore non risolverebbero, perché valgono solo se c'è una tratta marittima. Oggi non c'è nessuna convenzione in vigore."""),
    ]),
    S("tabella", "Tre tesi su quale normativa applicare", [
        ("**Sistema a rete**|normativa della tratta in cui è avvenuto il danno|pro: **rivalsa piena** sul subvettore; contro: spesso non si sa **dove** (container)",
         """Prima della riforma la dottrina si divideva in tre tesi. Il sistema a rete: si applica la normativa della tratta dove è avvenuto il danno. Vantaggio: il vettore multimodale può rivalersi pienamente sul subvettore di quella tratta, con le stesse regole. Svantaggio: presuppone di sapere dove è avvenuto il danno, e con un container sigillato spesso non si sa."""),
        ("**Sistema uniforme**|una sola normativa per tutto|pro: non serve localizzare; contro: niente rivalsa piena, e **quale** tratta scegliere?",
         """Il sistema uniforme: una sola normativa per tutto il trasporto, dovunque sia il danno. Supera il problema della localizzazione, ma perde la rivalsa piena, e resta da decidere quale tratta scegliere."""),
        ("**Sistema a rete modificato**|una normativa unica, ma per alcuni aspetti (es. **limite**) quella della tratta, se il danno è localizzato|compromesso; contro: capire cosa applicare a cosa",
         """Il sistema a rete modificato è un compromesso: una normativa unica in generale, ma se il danno è localizzato, per alcuni aspetti come il limite del debito si usa quella della tratta. Il problema è capire quale regola vale per quale aspetto."""),
    ], colonne=["Tesi", "Regola", "Pro e contro"]),
    S("lista", "Cassazione e riforma italiana", [
        ("**Cassazione**: sistema uniforme|codice civile, limite di **1 € per kg**",
         """La Cassazione aveva scelto il sistema uniforme, applicando il codice civile sul trasporto di cose, con il suo limite di un euro al chilo, irrisorio."""),
        ("**Riforma** (fine 2020 / 2021)|danno **localizzato** → normativa della tratta",
         """Poi è arrivata la riforma italiana. Se il danno è localizzato, si applica la normativa di quella tratta."""),
        ("Danno **non localizzato**|**1 €/kg** nazionali, **3 €/kg** internazionali",
         """Se non è localizzato, il limite è di un euro al chilo nei trasporti nazionali e tre euro al chilo in quelli internazionali. Facciamo un conto, con numeri inventati per allenarsi: un container di diecimila chili danneggiato in un punto sconosciuto vale come limite diecimila euro se il trasporto è nazionale, trentamila se è internazionale."""),
        ("⚠ Date e cifre negli appunti|riforma «fine 2020» e «2021»; 1 €/kg riferito agli internazionali",
         """Una nota: negli appunti la riforma è datata sia fine 2020 sia 2021, e il limite di un euro del codice civile è riferito ai trasporti internazionali. Controllate data e importi sul manuale."""),
    ]),
    S("tabella", "La riforma: pregi e difetti", [
        ("**Pregi**|riconosce il multimodale; compromesso simile al **sistema a rete modificato**",
         """La riforma ha due pregi: riconosce finalmente il multimodale nella legge, e sceglie un compromesso simile al sistema a rete modificato."""),
        ("**Difetti**|non dice mai «trasporto multimodale»; nessuna differenza se c'è una tratta marittima; limiti **esigui**; nulla su natura e cause di esonero",
         """E quattro difetti: non usa mai esplicitamente le parole trasporto multimodale; non distingue i limiti se c'è o no una tratta marittima; i limiti sono esigui e inadeguati; e non regola gli altri aspetti della responsabilità, come la natura e le cause di esonero."""),
    ], colonne=["", "Contenuto"]),
    S("lista", "Le regole UNCTAD/CCI", [
        ("**Modelli contrattuali**|efficacia **pattizia**: valgono se inseriti nel contratto",
         """Nella pratica il vuoto lo colmano le regole uniformi UNCTAD e CCI, cioè della camera di commercio internazionale. Sono modelli contrattuali: valgono se le parti li mettono nel contratto. Ricordate la differenza tra convenzioni e regole uniformi del primo capitolo."""),
        ("Danni e durata|perdita, avaria; **ritardo** solo con dichiarazione di interesse; presa in consegna → riconsegna",
         """Danni: perdita totale o parziale, avaria, e ritardo solo se il mittente ha dichiarato il suo interesse alla puntualità. Durata: dalla presa in consegna alla riconsegna."""),
        ("Natura **colposa**|con tratta marittima: **colpe eccettuate**, come la colpa nautica",
         """Natura: colposa; ma se il danno avviene in una tratta marittima valgono le colpe eccettuate, come la colpa nautica del capitolo scorso."""),
        ("Limite: **rete modificato**|non localizzato con mare: **Aja-Visby**; senza mare: **CMR**; ritardo: **prezzo del trasporto**; localizzato: la tratta",
         """Il limite segue un sistema a rete modificato. Danno non localizzato in un trasporto con tratta marittima: Aja Visby. Senza tratta marittima: i limiti stradali della CMR. Ritardo: il prezzo del trasporto. Danno localizzato: la normativa della tratta. E il limite cade con dichiarazione di valore, atto intenzionale o temerario e consapevole."""),
        ("Pro e contro|diffuse e colmano il vuoto; ma non coprono tutto e possono urtare **norme inderogabili** (prescrizione)",
         """Il vantaggio è la diffusione. I limiti: non regolano tutto, e possono contenere clausole contrarie a norme inderogabili nazionali, come la prescrizione. Negli appunti sono chiamate «Unctad/CCI»: è il nome corretto, UNCTAD e camera di commercio internazionale."""),
    ]),
    S("ricorda", "Da ricordare per l'esame", [
        ("Tre elementi|più modalità fondamentali, un contratto, un responsabile",
         """Riepilogo. Il multimodale ha tre elementi."""),
        ("Distinguerlo da|cumulativo, prespedizione, accessorio, sovrapposto",
         """Va distinto da cumulativo, prespedizione, accessorio e sovrapposto."""),
        ("Nessuna convenzione in vigore|Ginevra 1980 mai in vigore; Rotterdam 2009 poche ratifiche",
         """Nessuna convenzione in vigore."""),
        ("Rete, uniforme, rete modificato|riforma: localizzato = tratta; non localizzato = 1 o 3 €/kg",
         """Tre tesi, e la riforma con uno e tre euro al chilo."""),
    ]),
]
