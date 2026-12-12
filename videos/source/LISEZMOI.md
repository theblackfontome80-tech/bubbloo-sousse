# Vidéos BUBBLOO (style jeu en blocs)
Générées en 3D (Three.js) dans Chromium, musique et bruitages synthétisés (libres de droits).
- `npm i three@0.170.0` puis `node render.cjs v1 v1.mp4` (v1 à v5) et `python3 audio.py v1 v1.wav`
- Assemblage : `ffmpeg -i v1.mp4 -i v1.wav -c:v copy -c:a aac -shortest final.mp4`
- Textes, timings et cadrages : `scenes.js`. Personnages, décor, sous-titres : `engine.js`.
