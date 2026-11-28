# Data Model: Órbita do Saber — Educational Arcade Shooter

Field names are given in English for this document; the game source uses Portuguese identifiers (in brackets).
All data lives in memory during a match; only the ranking and the sound preference are persisted (see
[contracts/armazenamento.md](contracts/armazenamento.md)). Times are in game steps (about 60 per second).

## Constants

| Name | Value | Spec source |
|------|-------|-------------|
| Logical screen | 900 × 500, landing line at y = 426 | FR-008 |
| Starting / max ships | 3 / 5 | FR-002, FR-009 |
| Formation | 8 columns × `min(3 + floor(wave/3), 5)` rows | FR-003 |
| Invader values | Peão 25 (1 hit), Veloz 40 (1 hit), Couraçado 70 (2 hits); diver × 3 | US3 |
| Saucer | 200 to 800 in steps of 100 | US3 |
| Shots on screen / cooldown | 4 / 11 steps; with rapid fire 7 / 6 steps | FR-011 |
| Multiplier step / cap | +1 per 10 consecutive scoring kills / x8 | FR-032 |
| Wave bonus | 200 × wave, +1,000 if no damage, × multiplier | US3 |
| Answer bonus | 250 × wave, not multiplied | US3 |
| Question time | 20 s (1,200 steps); music faster in the last 5 s | FR-021 |
| Round closing delay | ~280 ms (17 steps) after the answer hit | R4 |
| Explanation on screen | at least 4 s (240 steps of wave intro) | FR-024 |
| Special phase interval | every 5 waves (`ESPECIAL_A_CADA`) | FR-034 |
| Boss health | 40 + 20 × (n − 1); stages at 66% and 33% | US4 |
| Boss reward | 1,000 × wave × multiplier + 1 bomb | US4 |
| Meteor shower | 25 s; big 3 hits 60 pts, small 1 hit 30 pts, golden 300; bonus 500 × wave × multiplier | US4 |
| Bombs | at most 2; boss −20% of max health, never below 1 | FR-030 |
| Minimum valid questions | 20 | FR-041 |

## Match [`g`]

| Field | Type | Notes |
|-------|------|-------|
| score [`pontos`] | integer | |
| ships [`vidas`] | integer | 0 to 5 |
| wave [`onda`] | integer | starts at 1 |
| kills in a row [`sequencia`] | integer | reset on damage |
| multiplier [`multi`] | integer | 1 to 8; effective value doubled by double points |
| phase [`fase`] | enum | `intro`, `combate`, `vitoria` |
| special [`especial`] | enum or null | `chefe`, `chuva` |
| shield [`escudo`] | boolean | |
| triple, rapid, piercing, double [`triplo`, `rapido`, `perf`, `dobro`] | integer | waves left, decremented at each new wave |
| bombs [`bombas`] | integer | 0 to 2 |
| reward position [`premios`] | integer | index in the reward table modulo 8 |
| question queue [`filaQuiz`] | list | balanced shuffle of the bank |
| questions asked / right [`quizTotal`, `quizOk`] | integer | |
| missed [`erradas`] | list of `{ q, r, e }` | for the end review |
| shots / hits [`disparos`, `acertos`] | integer | accuracy |

## Question (internal) [`BANCO[i]`]

| Field | From `questoes.json` | Notes |
|-------|----------------------|-------|
| `q` | `pergunta` | statement |
| `a` | `alternativas` | exactly 4 |
| `c` | `resposta` | index of the correct alternative |
| `e` | `explicacao` | explanation |
| `f` | `fonte` | source URL |
| `m` | — | subject, fixed as `"mulheres"` |

## Question round [`g.quiz`]

| Field | Notes |
|-------|-------|
| question, shuffled alternatives, correct text | |
| time left / max | steps |
| resolved | true after the first hit or the timeout |
| closing countdown | steps until the round closes (R4) |
| asteroids | position, speed, radius 54, text, correct flag, alive |

## Reward table [`PREMIOS`]

Order: "ESCUDO", "TIRO TRIPLO POR 2 ONDAS", "CADÊNCIA RÁPIDA POR 2 ONDAS", "NAVE EXTRA",
"TIRO PERFURANTE POR 2 ONDAS", "BOMBA · TECLA B", "PONTOS EM DOBRO POR 1 ONDA", "NAVE EXTRA".

## Ranking entry

`{ n: initials, s: points, w: wave, a: accuracy %, q: "right/asked", d: "YYYY-MM-DD" }`, at most 10, sorted by
points (descending).

## State transitions

```text
menu --INSERIR FICHA--> jogo(intro) --> jogo(combate) --wave cleared--> bonus --answer/timeout--> jogo(intro, next wave)
jogo/bonus --P, Esc--> pausa --P, Esc, CONTINUAR--> previous state
jogo(combate) --special wave--> boss or shower --> jogo(vitoria) --> bonus
jogo --no ships--> fim --GRAVAR PLACAR / PULAR--> menu (ranking screen)
```
