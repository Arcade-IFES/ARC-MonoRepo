---
description: "Task list for Órbita do Saber on the arcade machine"
---

# Tasks: Órbita do Saber on the Arcade Machine

**Epic of origin**: `jogos/docs/epics.md` — Epic 02 | **Input**: spec.md, plan.md

**Tests**: `index.html#teste` gets new checks before the code changes (as in feature 001).

## Format: `[ID] [P?] [Story] Description`

All paths are relative to `jogos/Orbita-do-Saber-main/`. `index.html` tasks are sequential.

## Phase 1: Setup

- [x] T001 [P] Add `fontes/` with the four Latin WOFF2 files from `@fontsource/press-start-2p` and `@fontsource/nunito`
  5.3.0 (Press Start 2P 400; Nunito 400, 700, 900)
- [x] T002 [P] Add the font credits and the OFL 1.1 notice to `CREDITOS.md`
- [x] T003 [P] Record deviation D-3 in `.specify/memory/constitution.md` (Principles IV and V yield to RJ-18) and bump
  it to 1.1.0

## Phase 2: Tests first

- [x] T004 Add `#teste` checks in `index.html`: (a) no `<link>` or `@import` points outside the package;
  (b) `ranking.gravar()` then `ranking.carregar()` returns the list in the same session; (c) after `gravar()`,
  `localStorage` has no `orbita_` key; (d) toggling sound writes no `orbita_mudo`. They must fail before T005–T008.
  (a) done in ARC-4: it failed before T005 and passes after it. (b)–(d) done in ARC-5: (c) and (d) failed
  before T008–T009 and pass after them; (b) already passed with `localStorage`, so it guards the session ranking.

## Phase 3: User Story 1 — Play offline with the same look (US-03, P1)

- [x] T005 [US1] Replace the Google Fonts `<link>` tags in `index.html` with `@font-face` rules for "Press Start 2P"
  and "Nunito" pointing to `fontes/`, `font-display: block`
- [x] T006 [US1] Validate scenario "Máquina sem internet mostra o visual completo" with a headless run at 1024×768
  and the network blocked; save a screenshot in `specs/002-orbita-maquina-fliperama/evidencias/`
- [x] T007 [US1] Validate scenario "O jogo não tenta acessar a internet": a full match logs 0 requests outside the
  local server

## Phase 4: User Story 2 — Do not store player data (US-04, P1)

- [x] T008 [US2] Change `ranking.carregar()` / `ranking.gravar()` in `index.html` (section 2) to a session array;
  remove `RANK_KEY`, `window.storage`, and `localStorage`
- [x] T009 [US2] Stop reading and writing `orbita_mudo` in `index.html` (section 3); sound starts on
- [x] T010 [US2] Remove the "Não foi possível salvar o ranking neste navegador." path that no longer applies
- [x] T011 [US2] Validate the three US-04 scenarios with a headless run (save, reload, check ranking, "recorde", sound):
  `evidencias/validar-sem-rede.mjs dados`, captures 5 and 6

## Phase 5: Polish

- [x] T012 [P] Update `README.md`: works offline, ranking only for the session, nothing stored
- [ ] T013 Run `index.html#teste` (all "ok") and quickstart scenarios A–C of feature 001 to confirm no gameplay
  change (RN-11)
  `#teste` 14 of 14 ok in ARC-5; manual quickstart A–C still to run by a group member. Quickstart E2, E3, F2 of
  feature 001 updated to D-3

## Gherkin coverage

| Scenario | Tasks |
|----------|-------|
| Máquina sem internet mostra o visual completo | T001, T005, T006 |
| O jogo não tenta acessar a internet | T004a, T005, T007 |
| Ranking vale só para a sessão aberta | T004b–c, T008, T011 |
| Ranking da sessão continua funcionando | T004b, T008, T011 |
| Escolha de mudo não fica salva | T004d, T009, T011 |

## Dependencies & Execution Order

- T001–T003 in parallel → T004 → US1 (T005–T007) and US2 (T008–T011) → T012, T013.
- US1 and US2 touch different parts of `index.html` but the same file: run them one after the other.
- No task belongs to Epic 01; no task edits `contratos/` or another group's folder.
