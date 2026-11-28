#!/bin/bash
# Scarica i video lezione prodotti dal workflow «Video lezione» (artifact "video-lezione": lezione.mp4 + lezione.capitoli.txt).
# Uso: bash studio/scarica_lezioni.sh CARTELLA_VIDEO URL...
#   gli URL sono i link temporanei di download_workflow_run_artifact (MCP GitHub, valgono ~10 minuti);
#   ogni video finisce in CARTELLA_VIDEO/NN.mp4 secondo il numero di capitolo letto da lezione.capitoli.txt.
# CARTELLA_VIDEO va nella scratchpad: i video non entrano mai nel repository.
dest="$1"; shift; mkdir -p "$dest"
for u in "$@"; do
  d=$(mktemp -d)
  if curl -sS -L -o "$d/a.zip" "$u" && unzip -o -q "$d/a.zip" -d "$d"; then
    n=$(head -1 "$d/lezione.capitoli.txt" | sed -E 's/.*(Capitolo|Argomento) ([0-9]+).*/\2/')
    mv "$d/lezione.mp4" "$dest/$(printf %02d "$n").mp4" && echo "capitolo $n ok ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$dest/$(printf %02d "$n").mp4" | cut -d. -f1) s)"
  else
    echo "ERRORE: download non riuscito (link scaduto?)"
  fi
  rm -rf "$d"
done
