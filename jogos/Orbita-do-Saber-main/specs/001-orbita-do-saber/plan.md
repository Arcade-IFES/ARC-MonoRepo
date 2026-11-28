# Implementation Plan: Órbita do Saber — Educational Arcade Shooter

**Branch**: `001-orbita-do-saber` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-orbita-do-saber/spec.md`

## Summary

Órbita do Saber is a zero-dependency browser game: one `index.html` (inline CSS and JavaScript) plus a separate
`questoes.json` bank, delivered with the Recreio Arcade files (`game.json`, `capa.png`, `CREDITOS.md`). The play
area is a Canvas 2D element with a fixed 900 × 500 logical size scaled by CSS; HUD, strip, menus, and ranking are
HTML. A frame loop advances the game only in the `jogo` and `bonus` states, so pause freezes everything. Rewards
are a fixed eight-step table. Music and effects are synthesized with Web Audio through one master gain that the
mute control sets to zero. The ranking and the mute choice live in browser storage behind a small `ranking`
object that tolerates missing storage. The version is the `VERSAO` constant, bumped by a GitHub Actions workflow.

## Technical Context

**Language/Version**: HTML5, CSS3, and vanilla JavaScript (ES2020, classic inline script, `async`/`await`)

**Primary Dependencies**: None at runtime or build time. Browser APIs only: Canvas 2D, Web Audio, Fetch, Web
Storage, Touch and Mouse events, Page Visibility. Google Fonts ("Press Start 2P", "Nunito") with system fallback.

**Storage**: `localStorage` keys `orbita_ranking_v1` and `orbita_mudo`; the ranking first tries a host-provided
`window.storage` (async key-value) and falls back to `localStorage`; every access is wrapped in try/catch

**Testing**: Manual quickstart scenarios on desktop and phone, plus a dependency-free self-test of the pure logic
when the page is opened with `#teste` (added by T040)

**Target Platform**: Current desktop browsers (keyboard) and mobile browsers (touch), served by a static local
server or the Recreio Arcade runner, offline

**Project Type**: Single-page browser game (static files)

**Performance Goals**: One game step per display frame, capped at about 66 steps per second (frames closer than
15 ms are skipped)

**Constraints**: `questoes.json` is read with `fetch`, so the page must be served over HTTP (deviation D-2);
all player text in pt-BR; source identifiers and comments in Portuguese; only original or licensed content

**Scale/Scope**: 1 HTML file (~1,500 lines), 1 bank (100 questions), 4 overlay screens, 4 music themes,
1 version workflow, 1 README

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Rule | Status | How the plan satisfies it |
|------|--------|---------------------------|
| I. Language | Pass | Spec Kit files in English; on-screen text, questions, README, identifiers, and comments in Portuguese |
| II. Technology Stack | Deviation D-2 | Plain HTML/CSS/JS, no build or dependencies; external fonts have a system fallback; a static server is needed for `fetch` |
| III. Arcade Identity | Pass | Cabinet frame, marquee, scanlines, pixel sprites, short matches, multiplier |
| IV. Sound | Pass | Web Audio only; M and "♪ SOM"; `orbita_mudo` in `localStorage` |
| V. Ranking | Pass | Top 10, three-letter initials, browser storage, try/catch fallbacks |
| VI. Question Bank | Deviation D-1 | `questoes.json` instead of `perguntas.js`; missing or invalid bank shows "ERRO" and disables "INSERIR FICHA" |
| VII. Educational Purpose | Pass | Wrong answer costs no ship; answer and explanation shown; end-of-match review |
| VIII. Originality | Pass | Original questions with sources; sprites drawn from text matrices; synthesized audio; `CREDITOS.md` |
| IX. Versions | Pass | `VERSAO` shown in the marquee; `versao.yml` creates the tag and the Release |
| X. Spec-Driven Workflow | Pass | This spec, plan, and tasks; branch per feature |
| XI. Quality Gates | Pass (at merge) | Quickstart covers desktop, phone, sound, and mute; README updated; second reviewer |
| O-I to O-VII (Part II) | Pass | Mapped to FR-001 to FR-044 |

**Post-design re-check (after Phase 1)**: Pass, with D-1 and D-2 recorded in Complexity Tracking.

## Project Structure

### Documentation (this feature)

```text
specs/001-orbita-do-saber/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── questoes.md
│   ├── armazenamento.md
│   └── versao-e-release.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (game folder)

```text
index.html               # The whole game: markup, inline CSS, inline JavaScript (VERSAO constant here)
questoes.json            # Question bank, edited by teachers; read with fetch
game.json                # Recreio Arcade manifest
capa.png                 # Cover image
CREDITOS.md              # Authorship and sources
README.md                # Portuguese README
.github/
├── workflows/versao.yml # Version bump, tag, and Release on every push to main
└── scripts/versionar.sh # Computes the next version
```

**Structure Decision**: a flat single-project layout. Inside `index.html` the script is organized in numbered
sections: 1. question bank, 2. ranking, 3. engine (constants, sprites, audio, match state, rewards, end of match),
4. per-frame logic (combat, special phases, question round), 5. drawing, 6. controls and start-up.

**States**: `menu`, `jogo`, `bonus`, `pausa`, `fim`. Inside `jogo`, the field `fase` is `intro`, `combate`, or
`vitoria`. Only `jogo` and `bonus` call `passo()` (FR-031).

**Game loop**: `requestAnimationFrame`; a frame is processed only when at least 15 ms passed since the last one;
each processed frame is one game step. Timers (`intro`, question time, meteor shower, cooldowns, invulnerability)
count steps, never wall-clock time.

**Rendering**: one `<canvas>` 900 × 500 scaled to the container width; HUD, strip (with timer bar), and overlays
(`lyMenu`, `lyPause`, `lyName`, `lyRank`) are HTML.

**Input**: `keydown`/`keyup` for arrows, A, D, Space, B, P, Esc, M, Enter; held buttons through `touchstart`,
`touchend`, `touchcancel`, `mousedown`, `mouseup`, `mouseleave`; `touchmove` on the canvas maps the finger to the
ship; `touch-action: none` on the canvas.

**Audio**: one lazily created `AudioContext`; one master gain (`saida`) zeroed by mute; one music gain
(`VOL_MUSICA`); a look-ahead scheduler (`musica`) plays 16-step themes from the `FAIXAS` table.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| D-1: bank in `questoes.json` (Principle VI) | Recreio Arcade package requires `questoes.json` with `id` and `fonte` | Shipping `perguntas.js` too creates two sources of truth that drift apart |
| D-2: static server needed (Principle II) | `fetch` of a local file is blocked on `file://` | Inlining the bank in `index.html` breaks the "edit without touching code" rule |
