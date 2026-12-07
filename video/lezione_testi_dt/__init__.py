"""Testi della video lezione «Diritto dei trasporti» (Univ. Genova, prof.ssa Brignardello): argomenti arg1.py ... arg17.py. S è definita in lezione.py (import ritardato per evitare cicli)."""
NOME_CORSO = "Diritto dei trasporti"   # nel titolo delle slide e nel messaggio Telegram
SOTTO = "Univ. Genova"                 # sottotitolo delle schermate di transizione
ETICHETTA = "Argomento"                # i documenti del corso si chiamano «Argomento n. X»
def S(*a, **k):
    import lezione
    return lezione.S(*a, **k)
