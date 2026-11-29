# Implementation Plan: Snake Package in the Platform Format

**Branch**: `002-snake-pacote-plataforma` (PR #11) | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

**Epic of origin**: `jogos/docs/epics.md` — Epic 01, US-01 only (PEN-1). US-02 (Órbita) is not planned here.

## Summary

Add `game.json`, `questoes.json` and `capa.png` at the Snake root, following
`jogos/docs/referencia/contrato-submissao-recreio-arcade.md`. The game fetches `questoes.json`, converts it to the
internal `{ q, a, e, m }` shape it already uses and falls back to `perguntas.js` when the fetch fails. Drawing,
question round, scoring and screens do not change.

## Technical Context

**Language/Version**: HTML5, CSS3, vanilla JavaScript (unchanged; single `index.html`)

**Primary Dependencies**: None at runtime

**Storage**: Unchanged (this feature does not touch the ranking or the mute preference)

**Testing**: `index.html#teste` self-test (new `converterQuestoes` check); `tests/conferir-questoes.mjs` (Node,
compares both banks through the game's own `converterQuestoes`); manual contract check of sections 3 and 4;
headless Chrome run that answers one question over HTTP and by `file://`

**Target Platform**: Browser, directly or inside the arcade iframe (Linux, Chromium or Firefox, up to 4 GB RAM,
1024×768)

**Project Type**: Single-page browser game (static files)

**Performance Goals**: Unchanged; `questoes.json` is about 36 KB and is read once at start

**Constraints**: RJ-03 (≤ 20 MB package, ≤ 400 MB tab); edit only `jogos/Snake/`; do not touch `contratos/` or
`perguntas.js`; no `PLACAR` or nickname

**Scale/Scope**: `index.html` (loader only), 3 new package files, 1 Node check script, README

## Constitution Check

Snake constitution (`.specify/memory/constitution.md`) and `contratos/CONSTITUICAO-JOGOS.md`:

| Rule | Status | Note |
|------|--------|------|
| I. Language | Pass | Spec Kit documents in English; player text and README in Portuguese |
| II. Technology Stack (double-click, no server) | Pass | Double-click still works: the fetch fails on `file://` and the game uses `perguntas.js` |
| VI. Question Bank Contract (`perguntas.js`) | Pass | `perguntas.js` is kept with the same questions. `questoes.json` is added under the "Compatibilidade com a entrega do Recreio Arcade" rule; the constitution itself is not changed (decision of the four groups) |
| VII. Educational Purpose | Pass | Explanations and the miss review are unchanged |
| X. Spec-Driven Workflow | Pass | This folder: spec, plan, tasks |
| XI. Quality Gates | Pending | Second-person review on PR #11 |
| S-V. Question Round (balanced by subject `m`) | Pass | The subject travels in the extra question field `materia`, so the rotation is unchanged |

## Design

### Package files

- `game.json`: the 13 fields with the values from the spec clarifications.
- `questoes.json`: generated once from `perguntas.js` in the same order. `id` = `q1`…`q60`; `alternativas` in the
  file order, so `correta` = 0; `explicacao` = `e`; `fonte` from the verified source list; extra field `materia`
  = `m`. The contract lists the minimum fields per question and does not forbid extra ones.
- `capa.png`: headless Chrome capture of the title screen at 1024×768.

### Loader in `index.html`

- `converterQuestoes(dados)`: turns each platform question into `{ q, a, e, m }`, moving `alternativas[correta]`
  to the first position (the shape `montarPergunta` already expects); `m` = `materia`, or the bank `tema` if
  missing. An entry out of format becomes `null` and is skipped by `prepararBanco`, as before.
- `carregarQuestoes()`: `fetch("questoes.json")` → `converterQuestoes`; on any failure (blocked fetch, missing
  file, invalid JSON or structure) it returns `PERGUNTAS` from `perguntas.js`. The literal
  `fetch("questoes.json")` is what the arcade's `adaptacaoJogosService.ts` looks for to embed the bank in the
  sandboxed iframe.
- `iniciar()` disables "Jogar" until `aplicarBanco()` receives the list; `aplicarBanco()` keeps the old rules
  (skip invalid entries, warning and disabled button when nothing is valid).
- The warning text names both files: "Perguntas não encontradas. Verifique o arquivo questoes.json (ou
  perguntas.js)."

### Sources

Each `fonte` was checked by downloading the page and finding the quoted excerpt; the table with id, source and
excerpt is in PR #11.

## Risks

- Two copies of the questions (accepted in the epic): `tests/conferir-questoes.mjs` fails if they drift.
- If the official validator rejects extra fields, `materia` must go; the loader then uses `tema` and the subject
  rotation becomes a single subject.
- Section 1 of the contract wants `index.html` and `game.json` at the repository root; the monorepo path needs its
  own reference for the submission (outside this feature).
