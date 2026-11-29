# Implementation Plan: Órbita do Saber on the Arcade Machine

**Branch**: `002-orbita-maquina-fliperama` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Epic of origin**: `jogos/docs/epics.md` — Epic 02 only (PEN-3, PEN-4). Epic 01 is not planned here.

## Summary

Ship the two fonts inside the package and declare them with `@font-face` instead of the Google Fonts `<link>`;
replace the browser-storage ranking with an in-memory session list behind the same `ranking.carregar()` /
`ranking.gravar()` API; stop reading and writing `orbita_mudo`. No gameplay change.

## Technical Context

**Language/Version**: HTML5, CSS3, vanilla JavaScript (unchanged; `index.html` + `questoes.json`)

**Primary Dependencies**: None at runtime. Font files taken once from the npm packages `@fontsource/press-start-2p`
and `@fontsource/nunito` 5.3.0 (OFL 1.1), Latin subset, WOFF2

**Storage**: None (memory only during the session)

**Testing**: `index.html#teste` self-test (new checks below) and a headless browser run with the network blocked

**Target Platform**: Arcade machine (Linux, Chromium or Firefox kiosk, up to 4 GB RAM, 1024×768)

**Project Type**: Single-page browser game (static files)

**Performance Goals**: Unchanged; font files add about 70 KB

**Constraints**: RJ-02 (no network), RJ-03 (≤ 20 MB package, ≤ 400 MB tab), RJ-18 (no stored data); edit only
`jogos/Orbita-do-Saber-main/`; do not touch `contratos/`

**Scale/Scope**: 1 HTML file, 4 font files (Press Start 2P 400; Nunito 400, 700, 900), `CREDITOS.md`, README,
constitution

## Constitution Check

| Rule | Status | Note |
|------|--------|------|
| II. Technology Stack (external fonts with fallback) | Pass, stricter | No external fonts at all |
| IV. Sound (mute choice remembered) | Deviation D-3 | RJ-18 forbids storing the choice; mute still works during the session |
| V. Ranking (`localStorage`) | Deviation D-3 | RJ-18 forbids it; session ranking in memory |
| VIII. Credits | Pass | Font licenses in `CREDITOS.md` |
| Recreio Arcade Compatibility | Pass | RJ-02 and RJ-18 met; D-3 recorded, `contratos/` untouched |

**D-3** (new, in `.specify/memory/constitution.md`): Principles IV (remembered mute) and V (`localStorage`
ranking) yield to RJ-18 on the arcade machine. The fix of `contratos/CONSTITUICAO-JOGOS.md` is a question for the
four groups.

## Project Structure

```text
specs/002-orbita-maquina-fliperama/
├── spec.md
├── plan.md            # this file
├── tasks.md
└── checklists/requirements.md

jogos/Orbita-do-Saber-main/
├── index.html         # @font-face, session ranking, no mute storage, new #teste checks
├── fontes/            # NEW: press-start-2p-400.woff2, nunito-400.woff2, nunito-700.woff2, nunito-900.woff2
├── CREDITOS.md        # font credits and OFL notice
├── README.md          # offline, session ranking, no stored data
└── .specify/memory/constitution.md   # D-3
```

## Decisions

| # | Decision | Rejected alternative |
|---|----------|----------------------|
| P1 | Keep the `ranking` object API and change only its inside to a module-level array | Delete the object (more edits across `fim()`, `mostrarRank()`, `gravarPlacar()`) |
| P2 | Ignore `window.storage` too | Keep it for hosts (RN-08 forbids any storage) |
| P3 | `font-display: block` with the same family names | `swap` (flash of fallback font on the slow machine) |
| P4 | Latin subset only | Full font files (larger package, no gain for pt-BR) |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| D-3 (Principles IV and V) | RJ-18 of the platform contract | Waiting for the four groups would leave the game failing RJ-18 at the delivery |
