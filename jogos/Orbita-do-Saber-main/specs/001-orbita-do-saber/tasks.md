---

description: "Task list for the Órbita do Saber educational arcade shooter"
---

# Tasks: Órbita do Saber — Educational Arcade Shooter

**Input**: Design documents from `/specs/001-orbita-do-saber/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The plan requires a dependency-free logic self-test that runs when `index.html` is opened with
`#teste` (T040). No test framework is used, in line with the constitution.

**Organization**: Tasks are grouped by user story. The spec is retroactive: tasks already delivered by v1.1.6 are
marked [X]; open tasks are the gaps between v1.1.6 and the spec.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: The user story the task belongs to (US1 to US7)
- Source identifiers and comments MUST be in Portuguese (Principle I); every player text MUST be in pt-BR.

## Path Conventions

Flat single project in `jogos/Orbita-do-Saber-main/`, as fixed by plan.md:

- `index.html`: the whole game (markup, inline CSS, inline JavaScript)
- `questoes.json`: question bank
- `README.md`: Portuguese README
- `.github/workflows/versao.yml` and `.github/scripts/versionar.sh`: version workflow

`index.html` is one file, so tasks that edit it are NOT marked [P] against each other. Inside `index.html` each task
adds code to the numbered section named in the task: 1 banco, 2 ranking, 3 motor, 4 lógica por quadro, 5 desenho,
6 controles.

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Create `index.html` with `<html lang="pt-BR">`, the cabinet markup (marquee, HUD, strip, 900 × 500
  `<canvas id="game">`, button pad, overlays `lyMenu`, `lyPause`, `lyName`, `lyRank`), inline CSS, and one inline
  script with the six numbered sections
- [X] T002 [P] Create `questoes.json` with the `titulo`, `versao`, `instrucoes`, `questoes` shape of
  contracts/questoes.md
- [X] T003 [P] Create `README.md`, `CREDITOS.md`, `game.json`, and `capa.png` (Recreio Arcade package)

## Phase 2: Foundational (Blocking Prerequisites)

- [X] T004 Add the constants of data-model.md to section 3 of `index.html` (`W`, `H`, `LINHA`, `VERSAO`,
  `ESPECIAL_A_CADA`, `VOL_MUSICA`, `TIPOS`) and the sprite matrices `SPR`, `SPR_CHEFE` with `sprite()`
- [X] T005 Add the frame loop `loop()` with the 15 ms frame skip; call `passo()` only in `jogo` and `bonus`
- [X] T006 Add `baralhar()`, `faixa()`, `hud()`, `aviso()`, `explodir()`, and `fecharCamadas()`

**Checkpoint**: an empty match can be drawn and updated.

---

## Phase 3: User Story 1 - Play the combat waves (Priority: P1) 🎯 MVP

- [X] T007 [US1] `iniciar()` and `novaOnda()` in section 3: match state, formation of FR-003, intro "ONDA <n>"
- [X] T008 [US1] Formation movement, edge reversal, step down, and landing line in `passo()` (section 4) (FR-004, FR-008)
- [X] T009 [US1] Enemy shots, divers (FR-005), and saucer (FR-006) in `passo()`
- [X] T010 [US1] Ship movement `moverNave()`, shots `atirar()` with the limits of FR-011, `moverBalas()`
- [X] T011 [US1] `levarDano()` with shield, invulnerability, and end of match (FR-007)
- [X] T012 [US1] Draw the ship, formation, divers, saucer, shots, particles, landing line in `render()` (section 5)

**Checkpoint**: quickstart scenario A passes.

---

## Phase 4: User Story 2 - Answer the question round (Priority: P1)

- [X] T013 [US2] `carregarBanco()` in section 1: `fetch` `questoes.json` and map it to `{ q, a, e, c, m }`
- [X] T014 [US2] Validate every entry by contracts/questoes.md (four alternatives, `resposta` 0–3, `explicacao`,
  `fonte`), skip invalid ones, list skipped `id`s in the console, and require at least 20 valid (FR-041). v1.1.6
  requires exactly 100 and does not check `fonte`
- [X] T015 [US2] `atualizarStatusBanco()`: "ERRO" or "PRONTO" in the strip and the "INSERIR FICHA" state
- [X] T016 [US2] `montarFila()` balanced queue without repetition (FR-026)
- [X] T017 [US2] `abrirBonus()` and `passoBonus()`: four asteroids, statement, 20 s bar, first hit wins (FR-021, FR-023)
- [X] T018 [US2] Close the round after the answer hit with a countdown in steps inside `passoBonus()` instead of
  `setTimeout`, so a pause freezes it (FR-031, research R4)
- [X] T019 [US2] `fecharBonus()` and the `PREMIOS` table: answer bonus and reward cycle (FR-027)
- [X] T020 [US2] After a wrong answer or timeout, show "Era <answer>. <explanation>" in the strip for at least 4 s
  before restoring the wave text (FR-024, research R5)
- [X] T021 [US2] Draw alternatives on up to two lines inside the asteroid (FR-022, research R6)

**Checkpoint**: quickstart scenario B passes.

---

## Phase 5: User Story 3 - Score and multiplier (Priority: P2)

- [X] T022 [US3] `marcar()` and `mult()`: kill values, multiplier step and cap, double points (FR-032)
- [X] T023 [US3] `concluirOnda()`: wave bonus and perfect wave
- [X] T024 [US3] HUD fields of FR-033 and the reward list in `hud()`

## Phase 6: User Story 4 - Special phases (Priority: P2)

- [X] T025 [US4] `iniciarEspecial()` alternating boss and shower (FR-034)
- [X] T026 [US4] `passoChefe()`, `ataqueChefe()`, `derrotarChefe()`, `desenharChefe()` with health bar and stages
- [X] T027 [US4] `passoChuva()` and `desenharMeteoro()` with the 25 s bar
- [X] T028 [US4] `bomba()` with the rules of FR-030

## Phase 7: User Story 5 - Review mistakes and enter the ranking (Priority: P2)

- [X] T029 [US5] `ranking.carregar()` and `ranking.gravar()` in section 2 (contracts/armazenamento.md)
- [X] T030 [US5] `fim()`: stats, missed list, title by ranking cut (FR-036)
- [X] T031 [US5] `gravarPlacar()` with initials A–Z/0–9, top 10, and the failure note (FR-037)
- [X] T032 [US5] `mostrarRank()` with highlight and "recorde" in the HUD (FR-038)

## Phase 8: User Story 6 - Sound, music, and mute (Priority: P3)

- [X] T033 [US6] `audio()`, `bip()`, instruments, and the `musica` scheduler with the four `FAIXAS` themes (FR-039)
- [X] T034 [US6] `alternarSom()`, `rotuloSom()`, `orbita_mudo`, and suspend on hidden tab (FR-040)

## Phase 9: User Story 7 - Play on a phone and pause (Priority: P3)

- [X] T035 [US7] Button pad shown by media query; `segurar()` for held buttons; `touchmove` drag (FR-012)
- [X] T036 [US7] Pause and resume with P, Esc, and "CONTINUAR", suspending audio (US7 scenario 4)

## Phase 10: Polish & Cross-Cutting Concerns

- [X] T037 [P] Version workflow `versao.yml` and `versionar.sh` (contracts/versao-e-release.md)
- [X] T038 [P] Show `VERSAO` in the marquee (FR-043)
- [X] T039 [P] README sections: package, how to play, how it works, bank, ranking, technical details, versions,
  credits
- [X] T040 Add a `#teste` self-test of the pure logic in `index.html` (bank validation, queue without repetition,
  reward cycle, multiplier cap, answer bonus not multiplied, ranking cut) that prints "ok" or "falhou" per check
- [ ] T041 Run quickstart scenarios A to I on desktop and on a phone (quality gate, Principle XI)

---

## Phase 11: Convergence (Caveman review, docs/revisao-ciclo-speckit.md)

**Purpose**: Tasks created by the Tasks and Implement reviews. T040 moved before the fixes; each fix adds its own
`#teste` check.

- [X] T045 [US5] Use `entraNoRanking(lista, pontos)` in `fim()` so any score enters while the ranking has fewer than
  ten entries (US5 scenario 3), and build the missed-question list with `textContent` instead of `innerHTML`
- [X] T046 [P] Align `README.md` with the spec: real `questoes.json` example, 20-question minimum, two-line limit
  for alternatives (FR-022), answer bonus not multiplied (US3 scenario 7), the explanation in the strip, `#teste`,
  and a "Para quem desenvolve" section pointing to the Spec Kit files
- [ ] T047 Sync `game.json` `versao` with `VERSAO` (deferred to the Recreio Arcade integration contract)

**Checkpoint**: `index.html#teste` all "ok"; quickstart scenarios B, E, G, and H pass.

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 (MVP). US3 to US7 depend on US1 and can follow in priority order.
- T014 blocks T040 (the self-test checks the validation).
- T018, T020, T021 edit `passoBonus()`, `fecharBonus()`, and `render()`: run them one at a time.
- T041 is last and blocks the merge.

### Parallel Opportunities

- T002 and T003 (different files).
- T037 and T039 (different files) in parallel with `index.html` work.

## Implementation Strategy

1. MVP: US1 + US2 (combat and question round).
2. Add US3 and US4 for depth, then US5 for the learning loop, then US6 and US7.
3. Close the open tasks (T014, T018, T020, T021, T040) and run T041 before the merge.

### Quality Gates before merge (Principle XI)

- Playable start to finish on desktop and phone (T041).
- Sound and mute work (scenario F).
- Constitution Check passes, with D-1 and D-2 approved by the reviewer.
- README updated.
- A second member reviews the Pull Request.

## Notes

- Commit after each task or logical group.
- Do not add frameworks, build steps, or audio files: the constitution forbids them.
