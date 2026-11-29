<!--
Sync Impact Report
Version change: 1.0.0 -> 1.1.0 (MINOR: new recorded deviation D-3)
Modified principles: none (Part I unchanged; IV and V yield to RJ-18 through D-3)
Added sections: Recorded Deviations D-3
Removed sections: none
Deferred TODOs: fixing Principles IV and V in contratos/CONSTITUICAO-JOGOS.md is a decision for the four
  groups. D-3 is tracked in specs/002-orbita-maquina-fliperama/plan.md (Complexity Tracking).
Previous: 1.0.0 added Part I, Governance, Part II O-I to O-VII, and D-1 and D-2.
-->

# Arcade-IFES Games Constitution — Órbita do Saber

## Part I — Arcade-IFES Common Rules (G4)

These rules are the English version of `contratos/CONSTITUICAO-JOGOS.md` in the monorepo, which follows the
constitution of the central Spec-Game repository. They apply to every G4 game and MUST NOT be edited inside a
game folder. A game adds its own rules only in Part II.

### I. Language
Spec Kit artifacts (this constitution, specs, plans, tasks, checklists, and the central documentation) MUST be
written in English. Everything the player sees and the game's README MUST be written in Brazilian Portuguese
(pt-BR). Source code and comments MUST be written in Portuguese. When an English spec refers to on-screen text,
it MUST quote that text in Portuguese.

### II. Technology Stack
Every game MUST use plain HTML, CSS, and vanilla JavaScript only. Frameworks, bundlers, package dependencies,
and servers MUST NOT be required to run the game. The game MUST open by double-clicking its HTML file and MUST
work offline. External web fonts MAY be used only with a system-font fallback.

### III. Arcade Identity
Every game MUST have an arcade identity: cabinet-inspired presentation, short matches, immediate feedback, and a
score that rewards skill. Difficulty, controls, and supported devices are defined by each game's spec.

### IV. Sound
Every game MUST offer sound effects and music. The player MUST be able to mute the sound with a keyboard
shortcut and with a visible button, and the choice MUST be remembered in the browser. Sound MUST be generated in
real time with the Web Audio API; audio files MUST NOT be required.

### V. Ranking
Every game MUST offer a local top-10 ranking with three-letter initials, kept in the browser with
`localStorage`; each device keeps its own ranking. The game MUST NOT depend on a server, an account, or a network
call for the ranking, and MUST keep working when browser storage is unavailable.

### VI. Question Bank
Questions MUST live in a separate file named `perguntas.js`, editable without touching game code, declaring
`const PERGUNTAS = [{ q, a, e, m }, ...]` (`q` statement, `a` alternatives with the correct one first before
shuffling, `e` short explanation shown after the answer, `m` subject used for balanced drawing). If the file is
missing or empty, the game MUST show a clear warning and disable the start instead of failing. Extra limits
(statement length, number of alternatives) belong to the game's spec.

### VII. Educational Purpose
Every game MUST teach something. A wrong answer MUST NOT punish excessively, and the correct answer with its
explanation MUST be shown. At the end of the match, the game MUST review the player's mistakes. Educational
content MUST NOT replace the arcade loop.

### VIII. Originality and Credits
Questions, art, and music MUST be original or used under a compatible license. Copying from exams, books, or
other games is prohibited. Credits MUST appear in the game's README.

### IX. Versions and Releases
Every game MUST follow semantic versioning (`MAJOR.MINOR.PATCH`), published on GitHub as tags (`vX.Y.Z`) and
Releases, and MUST show the current version in its interface. The automation is defined by the game.

### X. Spec-Driven Workflow
A feature MUST NOT be implemented without an approved spec, plan, and tasks. Each feature MUST have its own
branch and Pull Request, and its `specs/NNN-.../` folder MUST be committed with the code. Specs SHOULD describe
behavior without binding to technology details that do not matter for the requirements.

### XI. Quality Gates
A feature MUST NOT be merged unless: the game starts and is playable start-to-finish on the devices its spec
declares; sound and the mute controls work; the constitution check passed; the game's README is updated; and a
second person reviewed the Pull Request.

### Recreio Arcade Compatibility
When a delivery also requires a package format, manifest, limit, runtime environment, SDK, or score protocol,
those integration requirements MUST be recorded separately in their own contracts and met together with these
rules, without silently changing the shared contracts.

## Governance

Part I changes only through a Pull Request to `contratos/CONSTITUICAO-JOGOS.md`, with a semantic version bump and
an announcement to the group; this file then syncs Part I deliberately. MAJOR removes or redefines a rule, MINOR
adds a rule, and PATCH is wording only. Part II belongs to Órbita do Saber. Specs, plans, tasks, and Pull Requests
MUST identify any conflict with this constitution, and a deviation requires a written rationale (section
"Recorded Deviations") and reviewer approval.

## Part II — Game-Specific Rules

These rules apply only to Órbita do Saber. They add to Part I and MUST NOT contradict it, except where a
deviation is recorded below.

### O-I. Core Gameplay
The game MUST be a fixed shooter: the player moves a ship along the bottom of the screen and shoots upward at
waves of invaders that move sideways and step down when they touch an edge. The player starts with three ships
(lives). Taking a hit costs one ship; the match ends when no ship is left. An invader formation that reaches the
landing line MUST cost one ship and be pushed back up.

### O-II. Difficulty Model
The game MUST have a single difficulty, with no selection, so the ranking compares every player on the same
curve. Each new wave MUST be harder (speed, shot rate, dive rate). Every fifth wave MUST be a special phase that
alternates between a boss with a health bar and a meteor shower to survive. The spec MUST define the special
phase interval and the boss health as concrete values.

### O-III. Controls
On desktop: arrows or A and D move, Space shoots, B uses a stored bomb, P or Esc pause and resume, and M toggles
sound. On phones: on-screen buttons for left, right, shoot, and bomb, plus dragging a finger on the play area to
move. Holding a movement button MUST keep the ship moving until it is released.

### O-IV. Supported Devices
The game MUST be playable start-to-finish in current desktop browsers with a keyboard and in mobile browsers with
touch. The layout MUST adapt to the screen width. Under Principle XI, both device classes MUST be verified before
a feature is merged.

### O-V. Question Round ("Prova")
After every cleared wave (including special phases), four asteroids MUST enter carrying the alternatives, with
the statement shown above the play area and a visible 20-second timer. The player answers by shooting one
asteroid.

- Correct answer: the game MUST award points and the next reward of a fixed, repeating eight-step cycle, in the
  same order every time, and MUST announce the reward on screen.
- Wrong answer or timeout: the game MUST NOT take a ship. It MUST show the correct answer and its explanation for
  long enough to be read, and MUST record the question for the end-of-match review.
- Only the first asteroid hit counts as the answer.

### O-VI. Scoring
Every kill MUST award points multiplied by the active multiplier. The multiplier MUST grow with consecutive kills
up to a cap and MUST reset to x1 when the player takes damage. A shield that absorbs a hit MUST NOT reset it.
The spec MUST define the kill values, the multiplier step and cap, and the wave and answer bonuses. The current
score, multiplier, wave, ships, and active rewards MUST be visible during play.

### O-VII. Theme and Question Content
The questions MUST be about women who transformed the world (science, politics, arts, sports, and social
movements), written in pt-BR for Ifes students. Every question MUST have exactly four alternatives, an
explanation, and a public source (`fonte`). Alternatives MUST stay readable inside an asteroid on a phone.

## Recorded Deviations

### D-1. Question bank in `questoes.json` (deviates from Principle VI)
The Recreio Arcade package requires `questoes.json` (with `id` and `fonte` per question) and a `game.json`
manifest that points to it. Keeping a second copy in `perguntas.js` would create two sources of truth. The game
therefore keeps `questoes.json` as its only question bank, under the Recreio Arcade Compatibility rule, and the
contract is recorded in `specs/001-orbita-do-saber/contracts/questoes.md`. The behavior that Principle VI
protects stays mandatory: the bank is editable without touching code, and a missing or invalid bank shows a
warning and disables the start.

### D-2. Local server needed to load the bank (deviates from Principle II)
Browsers block `fetch` of a local file opened with `file://`, so the game needs a static local server (or the
Recreio Arcade runner) to read `questoes.json`. The game still needs no install beyond a browser and runs
offline once served. This deviation follows from D-1 and MUST be revisited if the group moves the bank to a
format that a classic `<script>` can load.

### D-3. Nothing stored on the arcade machine (deviates from Principles IV and V)
The Recreio Arcade machine is shared, and the platform contract (RJ-18) forbids a game from storing player
data. Órbita do Saber therefore does not remember the mute choice (Principle IV) and does not keep the ranking in
`localStorage` (Principle V): the top-10 ranking and the best score live in memory for the open session only, and
the game opens with sound on. Mute with the `M` key and the visible button still works during the session. The
game writes nothing to browser storage, a host storage API, or a file. Fixing Principles IV and V in
`contratos/CONSTITUICAO-JOGOS.md` is a decision for the four groups; until then this deviation stands.

**Version**: 1.1.0 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-29
