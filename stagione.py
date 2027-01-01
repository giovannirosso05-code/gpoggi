"""Quale stagione mostra il sito. A gennaio e febbraio la nuova non è ancora cominciata e le fonti rispondono vuoto:
si resta su quella appena conclusa, altrimenti classifiche, piloti e risultati sparirebbero il 1° gennaio (successo nel 2027)."""
from datetime import datetime, timezone


def corrente(ora=None):
    ora = ora or datetime.now(timezone.utc)
    return ora.year if ora.month >= 3 else ora.year - 1
