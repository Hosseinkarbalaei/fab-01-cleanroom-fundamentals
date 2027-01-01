# Architecture
- `src/lesson.js`: 52 route records and pedagogical text; `src/sources.js`: 65 source records.
- `src/app.js` and CSS: offline RTL presentation, routing, controls and modal focus.
- `src/room.js`, `src/*lab*.js`, `src/*3d.js`: educational interactive WebGL/Three.js scenes.
- `src/models.mjs`: browser numerical functions, independently verified by Python and C++.
- `media/`: original motion rendering source; pre-rendered WebM films embedded in offline deck.
- `assets/documentary/manifest.json`: media source, credits, rights and exact SHA-256.
- `build_assets.py` embeds only rights-reviewed assets; `build.py` bundles pinned dependencies.
- `deps/speaker-pdf.mjs` generates the separate 17-page A4 landscape speaker notes.
- `tests/`, `python/`, `cpp-verify/`: numerical tests and exact-entry verification.
