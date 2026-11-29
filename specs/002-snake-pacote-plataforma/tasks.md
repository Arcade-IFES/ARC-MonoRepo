---
description: "Task list for the Snake package in the platform format"
---

# Tasks: Snake Package in the Platform Format

**Epic of origin**: `jogos/docs/epics.md` — Epic 01, US-01 | **Input**: spec.md, plan.md

**Tests**: `index.html#teste` gets the `converterQuestoes` check; `tests/conferir-questoes.mjs` compares both banks.

## Format: `[ID] [P?] [Story] Description`

All paths are relative to `jogos/Snake/`. `index.html` tasks are sequential.

## Phase 1: Package data

- [x] T001 [P] [US1] Find and verify one real source per question (page downloaded, excerpt found); record id,
  source and excerpt in the PR
- [x] T002 [US1] Generate `questoes.json` from `perguntas.js`: `tema`, `nivel`, ids `q1`–`q60`, `correta` 0,
  `explicacao`, `fonte`, `materia` (FR-003, FR-004)
- [x] T003 [P] [US1] Write `game.json` with the 13 contract fields (FR-002)
- [x] T004 [P] [US1] Capture the title screen at 1024×768 as `capa.png` (FR-001)

## Phase 2: Tests (written together with Phase 3)

- [x] T005 [US1] Add the `#teste` check "converterQuestoes: questoes.json vira o formato interno" (correct answer
  moved to first place, subject fallback, entry out of format skipped)
- [x] T006 [P] [US1] Add `tests/conferir-questoes.mjs`: the 60 questions built from `questoes.json` equal those of
  `perguntas.js` (statement, alternatives, correct answer, explanation, subject) (SC-003)

## Phase 3: User Story 1 — Send Snake to the platform (US-01, P1)

- [x] T007 [US1] `index.html`: add `converterQuestoes` and `carregarQuestoes` with fallback to `perguntas.js`
  (FR-005, FR-006)
- [x] T008 [US1] `index.html`: load the bank asynchronously in `iniciar()`; "Jogar" disabled until `aplicarBanco()`;
  warning text names both files (FR-007)
- [x] T009 [P] [US1] README: how to edit `questoes.json`, the fallback and the file list (FR-008)

## Phase 4: Validation

- [x] T010 [US1] Scenario 1: manual check of contract sections 3 and 4 on the package → ready (SC-001)
- [x] T011 [US1] Scenario 2: same check on a copy with `q7` without `fonte` → `q7` reported (SC-002)
- [x] T012 [US1] Scenario 3: `#teste` all pass; `tests/conferir-questoes.mjs` OK; headless Chrome answers a question
  over HTTP and by `file://` with the same texts; a copy without `perguntas.js` loads 60 questions (SC-003, SC-004)
- [x] T013 Mark FR-051 and FR-053 of `specs/001-snake-game/spec.md` and `contracts/perguntas.md` as superseded by
  this feature
- [ ] T014 Second-person review of PR #11 (constitution XI)

## Dependencies

T001 → T002. T005–T008 in the same change. T010–T012 after Phase 3.
