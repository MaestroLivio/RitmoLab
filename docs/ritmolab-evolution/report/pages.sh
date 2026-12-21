#!/usr/bin/env bash
# Run from the repository root after the web build. Preserve relative ES imports.
set -euo pipefail
preview=docs/ritmolab-evolution
test -s dist/index.html
mkdir -p "dist/$preview"/{mockup,schermate} dist/src/{engine,data}
cp "$preview"/{index,piazza,prova,mondi,biblioteca}.html "$preview/piazza.svg" "dist/$preview/"
cp "$preview"/mockup/{atlante,tre-direzioni}.webp "dist/$preview/mockup/"
cp "$preview"/schermate/{jump,menu375,menu768,menu1920,salto375,salto768,salto1920}.jpg "dist/$preview/schermate/"
cp src/data/repertoire.js dist/src/data/
cp src/engine/{Transport,PitchDetector,PitchMath,AudioDevices,SettingsManager,Profile}.js dist/src/engine/
