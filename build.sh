#!/bin/sh
# Fügt die Quelldateien zu einer einzigen Karten-Datei zusammen.
cd "$(dirname "$0")"
cat src/0*.js > frigate-surveillance-card.js
echo "frigate-surveillance-card.js: $(wc -c < frigate-surveillance-card.js) Bytes"
