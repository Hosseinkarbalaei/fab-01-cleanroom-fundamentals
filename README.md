[English](README.md) · [فارسی](README.fa.md)

# Fab Start 01 | Cleanroom Fundamentals

![Original conceptual project cover](docs/media/project-poster.svg)

*Original conceptual cover; actual application screenshots appear below.*

[![Scientific checks](https://github.com/Hosseinkarbalaei/fab-01-cleanroom-fundamentals/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Hosseinkarbalaei/fab-01-cleanroom-fundamentals/actions/workflows/ci.yml)


An interactive Persian educational experience about semiconductor cleanroom
engineering, with English technical terminology. **52 slides • 65 references •
seven virtual-fab missions • two original silent motion films.**

## Download
- [Ready-to-run release](https://github.com/Hosseinkarbalaei/fab-01-cleanroom-fundamentals/releases/tag/v0.1.1): extract `Fab-Start-01-Public-Offline-v0.1.1.zip` and open `index.html` in Chrome or Edge.
- [Complete source](https://github.com/Hosseinkarbalaei/fab-01-cleanroom-fundamentals/releases/tag/v0.1.1): `Fab-Start-01-Public-Source-v0.1.1.zip` contains editable source and authorized assets. No sign-in required for public releases.

No runtime internet connection is needed. Source links optionally open online.
Use Space/PageDown for next slide and F for fullscreen. Focused interactive
controls keep their ordinary keyboard behavior; game navigation has its own
on-screen controls. The speaker script is a separate PDF.

![Virtual fab](docs/media/virtual-fab.jpg)
*Actual browser view; conceptual training model, not a photographed facility.*

![Particle deposition](docs/media/particle-deposition-model.jpg)
*Actual browser view; idealized model, not measured deposition velocity.*

## Reproduce from complete source ZIP

**Extract the complete source release asset first; the Git tree is intentionally lightweight.**
Node and Python 3, and a C++17 compiler, are required for full build and checks.
From the source root:
```sh
cd deps
npm ci
cd ..
# Linux/macOS: create dependency symlink; Windows users can copy deps/node_modules to root.
ln -s deps/node_modules node_modules
python build_assets.py
python build.py
# Generated file: Fab-Start-01-Cleanroom.html
node deps/speaker-pdf.mjs
node --test tests/*.test.mjs
(cd python && python -m unittest test_two_zone_reference.py)
python python/verify_deposition.py src/models.mjs
node cpp-verify/compare-browser.mjs
node deps/release-entry-qa.mjs index.html tests/qa/public-entry-qa.json
```
Copy the generated HTML to `index.html` before checking a modified build.
The browser test requires compatible Chromium and WebGL software rendering.
See [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md) and [QA](tests/qa/public-entry-qa.json).

## Rights and limitations
Original software code: MIT. Presentation narrative, original media and
third-party assets are not blanket MIT. See [scope](LICENSE-SCOPE.md),
[asset licenses](docs/ASSET-LICENSES.md) and
[photo credits](assets/documentary/manifest.json). The public edition excludes
private classroom affiliations and all lecture recordings and source PDFs.
The model is instructional, not a certified safety course, CFD calculation or
operating procedure. Tests cover the reported browser environment; physical
Windows/Android GPU performance is not guaranteed. No endorsement is implied.

Author: [Hosseinkarbalaei](https://github.com/Hosseinkarbalaei).

## Repository versus release archive

This Git repository contains editable code, scientific validation, documented
rights and two actual screenshots. Its root `index.html` is a download launcher,
not the 17.97 MB self-contained viewer. GitHub's automatic Code → Download ZIP
does **not** include the heavy films, 3D models, fonts or complete standalone
presentation. Download the complete source asset instead and follow the
reproduction instructions **inside that archive** (all required authorized assets
are included).

| Verified package | Bytes | SHA-256 |
|---|---:|---|
| [Offline viewer + speaker PDF](https://github.com/Hosseinkarbalaei/fab-01-cleanroom-fundamentals/releases/download/v0.1.1/Fab-Start-01-Public-Offline-v0.1.1.zip) | 12,400,830 | `95f38ffd3f0950243f4073cacc068c0bc4e5f91c460a2526adb9e1b12745614a` |
| [Complete source + assets](https://github.com/Hosseinkarbalaei/fab-01-cleanroom-fundamentals/releases/download/v0.1.1/Fab-Start-01-Public-Source-v0.1.1.zip) | 21,789,891 | `ddf3c8a3b0a824f26fb63d1dba388937be94241d39ee76b1e4dbde8c362cfc16` |

Direct links are intended for tag v0.1.0. Independently verify downloaded ZIPs
with `python scripts/verify_release.py path/to/ZIP` before extracting.

## Verification evidence (exact public edition)

| Capability | Evidence |
|---|---|
| Offline entry and all 52 routes | [60/60 browser checks](tests/qa/public-entry-qa.json); 0 errors/warnings/online requests |
| JavaScript scientific model tests | [13/13](tests/qa/public-js.log) |
| Independent Python reference | [8/8](tests/qa/public-python.log) |
| Independent C++17 cross-check | [5 self-tests, 828 cross-checks](tests/qa/public-cpp.log) |
| Deposition numerical sanity checks | [10,020 exact-rational comparisons](tests/qa/public-deposition.log) |
| Speaker PDF | 17 pages, 338 clickable source links |
| Reproducibility | Extracted complete source rebuilt exact offline HTML SHA-256 `48b516433abd48867df4ff527cc5c0487236ee4c8ee6fb314ceaf12d6e7e8848` |

The CI workflow runs the model checks directly from the lightweight Git tree,
without downloading media. Browser evidence is from the complete release
archive, not the launcher. No physical Windows or Android GPU performance
claim is made.


## v0.1.1 presenter polish
Preserves all 52 slides and seven missions; reduced redundant labels and controls, improved figure fit and RTL narrative, and automatic airflow animation. The public v0.1.0 release remains unchanged.
