"""Testi della video lezione «Diritto dei trasporti» (Univ. Genova), dagli appunti presi a lezione dall'utente (2024-25): capitoli arg1.py ... arg16.py. S è definita in lezione.py (import ritardato per evitare cicli)."""
NOME_CORSO = "Diritto dei trasporti"   # nel titolo delle slide e nel messaggio Telegram
SOTTO = "Univ. Genova"                 # sottotitolo delle schermate di transizione
ETICHETTA = "Capitolo"
def S(*a, **k):
    import lezione
    return lezione.S(*a, **k)
