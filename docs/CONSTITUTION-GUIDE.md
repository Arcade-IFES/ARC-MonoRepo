# Constitution guide — Órbita do Saber

The **constitution** (`.specify/memory/constitution.md`) is the one document that every Spec Kit command reads:
`/speckit-plan` checks the design against it, `/speckit-analyze` treats any violation as CRITICAL, and
`/speckit-implement` follows it while coding.

Status: **filled — version 1.0.0 (2026-11-28)**.

## How it is built

| Part | Source | Who changes it |
|---|---|---|
| Part I — Common Rules (I to XI) and Recreio Arcade Compatibility | English version of `contratos/CONSTITUICAO-JOGOS.md` in the monorepo | The G4 group, through a PR to `contratos/` |
| Governance | Same rules as the central constitution | The G4 group |
| Part II — O-I to O-VII | This game | Órbita do Saber |
| Recorded Deviations D-1, D-2 | This game | Órbita do Saber, with reviewer approval |

## Part II at a glance

| Rule | What it fixes |
|---|---|
| O-I Core gameplay | Fixed shooter, waves, three ships, landing line costs a ship |
| O-II Difficulty | Single difficulty; harder each wave; special phase every 5 waves (boss / meteor shower) |
| O-III Controls | Arrows/A/D, Space, B, P/Esc, M; phone buttons and drag |
| O-IV Devices | Desktop and phone, both verified before merge |
| O-V Question round | Four asteroids, 20 s, first hit counts; eight-step reward cycle; wrong answer costs no ship |
| O-VI Scoring | Multiplier up to x8, reset on damage (not on a shield hit) |
| O-VII Theme | Women who transformed the world; four alternatives, explanation, and source per question |

## Why two deviations

| Deviation | Rule | Reason |
|---|---|---|
| D-1 | VI (`perguntas.js`) | The Recreio Arcade package requires `questoes.json` with `id` and `fonte`; two banks would drift apart |
| D-2 | II (double-click, no server) | `fetch` of `questoes.json` is blocked on `file://`, so a static server is needed |

The behavior that Principle VI protects stays mandatory: the bank is edited without touching code, and a missing or
invalid bank shows "ERRO" and disables "INSERIR FICHA".

## Amending later

- **Common rule:** change `contratos/CONSTITUICAO-JOGOS.md` by PR, announce it, then sync Part I here with
  `/speckit-constitution`.
- **Game-only rule:** `/speckit-constitution` here, touching **Part II or the deviations only**.
- After any amendment, run `/speckit-analyze` on the features in progress.
