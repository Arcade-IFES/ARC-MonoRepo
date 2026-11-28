# Research: Órbita do Saber — Educational Arcade Shooter

No `NEEDS CLARIFICATION` items remained in the Technical Context. The decisions below record the choices that the
constitution and the spec leave open, so later phases do not re-litigate them.

## R1. Where the question bank lives

- **Decision**: Keep `questoes.json` as the only bank and read it with `fetch("questoes.json", {cache: "no-store"})`.
  Convert each entry to the internal shape `{ q, a, e, c, f, m }` right after loading.
- **Rationale**: The Recreio Arcade package requires `questoes.json` with `id` and `fonte`. One file keeps one
  source of truth. `no-store` makes a teacher's edit show up on the next reload.
- **Alternatives considered**: `perguntas.js` (two sources of truth); inlining in `index.html` (breaks the
  "edit without touching code" rule). Recorded as deviations D-1 and D-2.

## R2. Validating the bank

- **Decision**: Validate each entry (statement, four non-empty alternatives, integer `resposta` from 0 to 3,
  explanation, source). Skip invalid entries and start only with at least 20 valid ones.
- **Rationale**: The README invites teachers to add questions, so a fixed count would lock the game. 20 is the
  Recreio Arcade minimum (`POUCAS_QUESTOES`).
- **Alternatives considered**: requiring exactly 100 (v1.1.6 behavior; adding one question disables the game).

## R3. One step per frame instead of a time accumulator

- **Decision**: Run one game step per processed frame, skipping frames closer than 15 ms; count every timer in
  steps.
- **Rationale**: Simple and deterministic; pause is just "do not call `passo()`". A background tab stops
  `requestAnimationFrame`, so the game cannot jump.
- **Alternatives considered**: fixed-step accumulator (more code for little gain at this scale); `setTimeout`
  for game events (keeps running while paused, see R4).

## R4. Closing the question round

- **Decision**: After the answer hit, close the round after a short delay counted in steps (about 280 ms).
- **Rationale**: The delay lets the explosion show before the next wave. Counting steps keeps it frozen during a
  pause (FR-031). A `setTimeout` would close the round behind the pause screen.
- **Alternatives considered**: closing at once (the player never sees which asteroid exploded).

## R5. Showing the explanation

- **Decision**: After a wrong answer or timeout, put "Era <answer>. <explanation>" in the HTML strip and keep it
  through a longer wave intro (at least 4 s), then restore the wave text.
- **Rationale**: The canvas notice is one line of 12 px pixel font that shrinks long text to fit; explanations
  reach 122 characters. The strip is HTML and wraps.
- **Alternatives considered**: a modal result screen like Snake's (stops the arcade flow between waves).

## R6. Long alternatives inside asteroids

- **Decision**: Break an alternative into at most two lines by words when it does not fit on one, and shrink the
  font only if a single word is still too wide.
- **Rationale**: 238 of the 400 shipped alternatives have more than 12 characters (the longest has 26); on one
  line `fillText` squeezes them until they are hard to read.
- **Alternatives considered**: bigger asteroids (they overlap and get easier to hit by chance); shorter
  alternatives (loses full names of the women, which is the content).

## R7. Ranking storage

- **Decision**: A `ranking` object with async `carregar()` and `gravar(lista)`. It tries `window.storage` (a
  host key-value API) first and falls back to `localStorage`; failures return an empty list or `false`.
- **Rationale**: Lets the school or the arcade host swap the storage without touching the game.
- **Alternatives considered**: direct `localStorage` calls spread in the code.

## R8. Versioning

- **Decision**: `versao.yml` bumps the patch of the latest tag on each push to `main` (unless `VERSAO` was raised
  by hand), commits `VERSAO` with `[skip ci]`, and creates the tag and the Release.
- **Rationale**: Every merge becomes a visible version with no manual step.
- **Alternatives considered**: Snake's tag-from-commit-type rule (needs Conventional Commit titles from everyone).
