# Feature Specification: Órbita do Saber — Educational Arcade Shooter

**Feature Branch**: `001-orbita-do-saber`

**Created**: 2026-11-28

**Status**: Draft (retroactive: written from the README and the constitution for game v1.1.6, then compared with the code)

**Input**: User description: "Build "Órbita do Saber", an educational arcade game in the style of 1980s fixed shooters. The player flies a ship at the bottom of the screen against waves of invaders that move sideways and step down. Some invaders dive at the ship, and a saucer crosses the top for bonus points. A multiplier grows with consecutive kills up to x8 and resets on any hit taken. After every cleared wave, four asteroids float in carrying the alternatives of a question about women who transformed the world; the player has 20 seconds to shoot the right one. A correct answer gives points and the next reward of a fixed eight-step cycle (shield, triple shot, rapid fire, extra ship, piercing shot, bomb, double points, extra ship). A wrong answer never costs a ship: it shows the correct answer with its explanation. Every five waves a special phase alternates between a boss and a meteor shower. The player has three ships and a single difficulty. At game over, show the stats, review the missed questions, and save the score in a local top-10 ranking with three-letter initials. Chiptune music and effects are generated live, with a mute control. All on-screen text is in Brazilian Portuguese; quote it in Portuguese in the spec. It works on desktop (keyboard) and mobile (on-screen buttons and drag). The question bank is a separate questoes.json file that a teacher can edit."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play the combat waves (Priority: P1)

A player opens the game, presses "INSERIR FICHA", and fights a formation of invaders. The ship moves along the
bottom and shoots upward. The formation moves sideways, steps down at each edge, and shoots back. The player has
three ships; the match ends when the last one is lost.

**Why this priority**: This is the arcade core. With only this story the game is playable and has its arcade
identity.

**Independent Test**: Start a match, destroy a full wave without answering the question (let it time out), lose
ships to enemy shots and to a landing formation, and reach "Fim de jogo".

**Acceptance Scenarios**:

1. **Given** the menu with a valid bank, **When** the player presses "INSERIR FICHA", **Then** a match starts at
   wave 1 with three ships, score 0, multiplier x1, and the text "ONDA 1" shown before the combat begins.
2. **Given** wave N, **When** the formation is built, **Then** it has 8 columns and `min(3 + floor(N/3), 5)` rows:
   the top row is "Couraçado" (2 hits), the second "Peão", the others "Veloz".
3. **Given** a running wave, **When** an invader touches the side edge, **Then** the whole formation reverses and
   steps down.
4. **Given** a running wave, **When** an enemy shot, a diving invader, or a meteor hits the ship, **Then** one ship
   is lost, the multiplier returns to x1, and the ship becomes briefly invulnerable after it respawns.
5. **Given** a running wave, **When** the formation reaches the landing line, **Then** "A FROTA POUSOU" is shown,
   one ship is lost, and the formation is pushed back up.
6. **Given** the last ship is lost, **When** the explosion ends, **Then** the match ends and the end screen opens.
7. **Given** the formation and all divers are destroyed, **When** the wave ends, **Then** the wave bonus is awarded
   and the question round opens (User Story 2).

---

### User Story 2 - Answer the question round ("Prova") (Priority: P1)

After every cleared wave, four asteroids enter with the alternatives written on them. The statement appears in
the strip above the play area with a timer bar of 20 seconds. The player shoots one asteroid to answer.

**Why this priority**: This is what makes the game educational. It depends on User Story 1 and is the main
learning moment, so it is part of the MVP.

**Independent Test**: Clear wave 1 and answer correctly, clear wave 2 and answer wrongly, clear wave 3 and let the
timer run out. Check the reward order, the feedback, and that no ship is lost.

**Acceptance Scenarios**:

1. **Given** a cleared wave, **When** the round opens, **Then** four asteroids show the four alternatives in random
   positions, the strip shows "BÔNUS" and the statement, and "ATIRE NA RESPOSTA CERTA · 20 SEGUNDOS" is announced.
2. **Given** the round is open, **When** a shot hits an asteroid, **Then** that asteroid is the answer, and later
   hits in the same round do not change it.
3. **Given** a correct answer, **When** the round closes, **Then** the player gets 250 × wave points and the next
   reward of the cycle, announced as "<reward> · +<points> pts".
4. **Given** correct answers in sequence, **When** rewards are granted, **Then** they follow this order, repeating:
   "ESCUDO", "TIRO TRIPLO POR 2 ONDAS", "CADÊNCIA RÁPIDA POR 2 ONDAS", "NAVE EXTRA",
   "TIRO PERFURANTE POR 2 ONDAS", "BOMBA · TECLA B", "PONTOS EM DOBRO POR 1 ONDA", "NAVE EXTRA".
5. **Given** a wrong answer, **When** the round closes, **Then** no ship is lost, the correct answer and its
   explanation are shown as "Era <answer> · <explanation>" long enough to be read (FR-024), and the question is
   kept for the end-of-match review.
6. **Given** the timer reaches zero with no answer, **When** the round closes, **Then** the game behaves as for a
   wrong answer.
7. **Given** a round closes in any way, **When** the next wave starts, **Then** the match is still running.
8. **Given** a match, **When** questions are drawn, **Then** no question repeats until every question in the bank
   was used, and subjects are interleaved for balanced drawing.

---

### User Story 3 - Score and multiplier (Priority: P2)

While playing, the player sees the score, the multiplier, the wave, the ships left, the active rewards, and the
best score, and earns more for playing well.

**Why this priority**: Immediate feedback and a skill-based score are required by the arcade identity and make
the ranking meaningful.

**Independent Test**: Kill ten invaders in a row and check the multiplier rises; take a hit and check it resets;
clear a wave without damage and check the perfect-wave bonus.

**Acceptance Scenarios**:

1. **Given** a running match, **When** the player kills invaders, **Then** each kill adds its value × the active
   multiplier: "Peão" 25, "Veloz" 40, "Couraçado" 70, a diving invader 3 × its value.
2. **Given** ten consecutive scoring kills, **When** the tenth lands, **Then** the multiplier rises by one, up to x8,
   and "MULTIPLICADOR x<n>" is announced.
3. **Given** a multiplier above x1, **When** the player takes damage, **Then** it returns to x1; **when** a shield
   absorbs the hit instead, **then** it does not change.
4. **Given** a saucer crossing the top, **When** it is hit, **Then** it gives 200 to 800 points (steps of 100) × the
   multiplier and "DISCO +<points>" is announced.
5. **Given** a cleared wave, **When** the bonus is computed, **Then** it is 200 × wave, plus 1,000 if the ship took
   no damage in that wave ("ONDA PERFEITA"), all × the multiplier.
6. **Given** "PONTOS EM DOBRO" is active, **When** points are computed, **Then** the effective multiplier is doubled.
7. **Given** a correct answer, **When** the answer bonus is awarded, **Then** it is 250 × wave and is NOT multiplied,
   so knowledge is worth the same to every player.

---

### User Story 4 - Special phases (Priority: P2)

Every fifth wave replaces the formation with a special phase. The question round still follows it.

**Why this priority**: Variety that keeps longer matches interesting; the game is playable without it.

**Independent Test**: Reach wave 5 (boss) and wave 10 (meteor shower) and finish each.

**Acceptance Scenarios**:

1. **Given** waves 5, 15, 25, ..., **When** the wave starts, **Then** "FASE ESPECIAL · CHEFE" is shown and a boss with
   a health bar enters. The first boss has 40 health and each next boss has 20 more.
2. **Given** a boss fight, **When** the boss loses health, **Then** it moves faster and changes its attack at two
   thresholds (above 66%, above 33%, and below), aiming at the ship in the later stages.
3. **Given** a boss, **When** its health reaches zero, **Then** the player gets 1,000 × wave × multiplier and one
   bomb, "CHEFE DERROTADO" is announced, and the wave bonus and the question round follow.
4. **Given** waves 10, 20, 30, ..., **When** the wave starts, **Then** "FASE ESPECIAL · CHUVA DE METEOROS" is shown,
   the strip shows a 25-second timer, and meteors fall: large ones take 3 hits (60 points), small ones 1 hit
   (30 points), golden ones are worth 300.
5. **Given** a meteor shower, **When** the timer ends, **Then** "VOCÊ SOBREVIVEU À CHUVA" is announced, the bonus is
   500 × wave × multiplier, and the question round follows.

---

### User Story 5 - Review mistakes and enter the ranking (Priority: P2)

At game over the player sees the stats, the missed questions with their answers and explanations, and can save
the score with three-letter initials in a local top-10 ranking.

**Why this priority**: It closes the learning loop (Principle VII) and gives replay value.

**Independent Test**: Finish a match with at least one missed question, save initials, reload the page, and check
the ranking and the best score.

**Acceptance Scenarios**:

1. **Given** game over, **When** the end screen opens, **Then** it shows points, wave reached, shot accuracy, and
   correct answers over questions asked ("bônus" as `x/y`).
2. **Given** missed questions, **When** the end screen opens, **Then** every missed question is listed with the
   correct answer and the explanation.
3. **Given** a score above the tenth place (or fewer than ten entries), **When** the end screen opens, **Then** the
   title is "Você entrou no ranking"; otherwise it is "Fim de jogo" with "Fora do top 10 desta vez. Grave assim
   mesmo e tente de novo."
4. **Given** the initials field, **When** the player types and presses Enter or "GRAVAR PLACAR", **Then** the
   initials are kept as three characters A–Z or 0–9 (padded with "A"), the ranking keeps the ten best scores, and
   the ranking screen "Melhores pilotos" highlights the new entry.
5. **Given** the end screen, **When** the player presses "PULAR", **Then** nothing is saved and the ranking opens.
6. **Given** storage is unavailable, **When** a score is saved, **Then** the game keeps working and shows "Não foi
   possível salvar o ranking neste navegador."

---

### User Story 6 - Sound, music, and mute (Priority: P3)

The game plays chiptune music with a theme for combat, question round, boss, and meteor shower, plus effects. The
player can mute with M or the "♪ SOM" button, and the choice is remembered.

**Why this priority**: Required by Principle IV, but it does not block the gameplay stories.

**Independent Test**: Play with sound, mute with M, reload, and check it stays muted; unmute with the button.

**Acceptance Scenarios**:

1. **Given** the game, **When** each phase starts, **Then** its music theme plays; in the last 5 seconds of a
   question round the music speeds up.
2. **Given** sound on, **When** the player presses M or the button, **Then** all sound stops and the button reads
   "♪ SOM: OFF"; pressing again restores it and reads "♪ SOM: ON".
3. **Given** the player muted, **When** the page is reloaded, **Then** the game is still muted.

---

### User Story 7 - Play on a phone and pause (Priority: P3)

On a phone the player uses the on-screen buttons "◀", "▶", "ATIRAR", "BOMBA", or drags a finger on the play area.
On desktop the player can pause with P or Esc.

**Why this priority**: Mobile is a declared device (O-IV); pause is a comfort feature.

**Independent Test**: Play a match through one question round using only touch; on desktop, pause during combat
and during a question round, wait, and resume.

**Acceptance Scenarios**:

1. **Given** a narrow screen or a touch device, **When** the game opens, **Then** the button pad is shown.
2. **Given** a held "◀" or "▶", **When** the finger stays down, **Then** the ship keeps moving until release.
3. **Given** a finger dragged on the play area, **When** it moves, **Then** the ship follows it horizontally and the
   page does not scroll.
4. **Given** combat or a question round, **When** the player presses P or Esc, **Then** the game freezes, "Pausado"
   is shown with "CONTINUAR", and the sound is suspended; **when** the player presses P, Esc or "CONTINUAR",
   **then** the game resumes where it stopped.
5. **Given** the game is paused, **When** time passes, **Then** nothing moves, no timer runs, and no question round
   closes (FR-031).

---

### Edge Cases

- `questoes.json` missing, unreadable, or not served (opened with `file://`): the strip shows "ERRO" and "Não foi
  possível carregar questoes.json — abra o jogo por um servidor local." and "INSERIR FICHA" is disabled.
- A bank with an invalid entry (missing field, not four alternatives, invalid `resposta`, no `fonte`): that entry
  is skipped and the rest is used; the game starts only if at least 20 valid questions remain (FR-041).
- A bank with more than 100 questions: all valid questions are used (the teacher may add questions).
- Answer shot just before the timer ends: the first hit wins; the timeout does not override it.
- Pause right after shooting an asteroid: the round closes only after the game resumes (FR-031).
- A long alternative (up to 26 characters in the shipped bank): it MUST stay readable inside the asteroid (FR-022).
- Bomb pressed with no bomb, outside combat, or during the wave intro: nothing happens.
- Bomb during a boss fight: the boss loses 20% of its maximum health but never dies from the bomb alone.
- Extra ship at five ships: the count stays at five.
- Tab hidden: the sound is suspended and resumes when the tab is visible again (unless paused).

## Requirements *(mandatory)*

### Functional Requirements

**Core gameplay**

- **FR-001**: The game MUST show a menu with the rules, "INSERIR FICHA", and "VER RANKING".
- **FR-002**: A match MUST start at wave 1 with 3 ships, 0 points, and multiplier x1, after a short "ONDA <n>" intro.
- **FR-003**: Each normal wave MUST build the formation described in User Story 1, scenario 2.
- **FR-004**: The formation MUST speed up as the wave goes on (fewer invaders left) and from wave to wave, and MUST
  shoot more often in later waves.
- **FR-005**: From time to time an invader MUST leave the formation and dive at the ship in a curve (at most two at a
  time, only while more than three invaders are alive).
- **FR-006**: A saucer MUST cross the top of the screen from time to time.
- **FR-007**: Taking damage MUST cost one ship unless a shield absorbs it; the match MUST end with no ships left.
- **FR-008**: A formation that reaches the landing line MUST cost one ship and be pushed back up.
- **FR-009**: The player MUST have at most 5 ships.

**Controls**

- **FR-010**: Desktop controls MUST be: arrows or A/D to move, Space to shoot, B for a bomb, P or Esc to pause and
  resume, M to toggle sound.
- **FR-011**: The ship MUST shoot at most 4 shots on screen at once (7 with "CADÊNCIA RÁPIDA"), with a short cooldown.
- **FR-012**: On narrow or touch screens, the game MUST show "◀", "▶", "ATIRAR", "BOMBA"; dragging on the play area
  MUST move the ship; the page MUST NOT scroll or zoom while playing.

**Question round**

- **FR-020**: A question round MUST open after every cleared wave and every finished special phase.
- **FR-021**: The round MUST show four asteroids with the shuffled alternatives, the statement in the strip, and a
  20-second timer bar.
- **FR-022**: Every alternative MUST be fully readable inside its asteroid, breaking into two lines when it does not
  fit on one.
- **FR-023**: The first asteroid hit MUST be the answer; the round MUST close shortly after the hit.
- **FR-024**: After a wrong answer or a timeout, the correct answer and the explanation MUST stay readable on screen
  for at least 4 seconds, in a place where long text wraps instead of shrinking.
- **FR-025**: Wrong answers and timeouts MUST NOT cost a ship or end the match.
- **FR-026**: Questions MUST NOT repeat in a match until every valid question was used.

**Rewards**

- **FR-027**: Correct answers MUST grant rewards in the fixed cycle of User Story 2, scenario 4.
- **FR-028**: "ESCUDO" MUST absorb one hit without costing a ship or resetting the multiplier.
- **FR-029**: "TIRO TRIPLO", "CADÊNCIA RÁPIDA", and "TIRO PERFURANTE" MUST last the next two waves; "PONTOS EM
  DOBRO" the next wave.
- **FR-030**: "BOMBA" MUST be stored (at most 2) and, when used during combat, clear enemy shots, destroy divers and
  meteors, and deal 1 damage to every invader and 20% of the boss's maximum health (never killing the boss).
- **FR-031**: Every timer, movement, and pending round closing MUST freeze while the game is paused.

**Scoring**

- **FR-032**: Points MUST follow User Story 3. The multiplier step is 10 consecutive scoring kills; the cap is x8.
- **FR-033**: The HUD MUST show "pontos", "multi", "onda", "naves", "reforço", and "recorde" during play.

**Special phases**

- **FR-034**: Every 5th wave MUST be a special phase, alternating boss (5, 15, ...) and meteor shower (10, 20, ...).
- **FR-035**: The boss and the meteor shower MUST follow User Story 4.

**End of match and ranking**

- **FR-036**: The end screen MUST show the stats, the missed questions with answers and explanations, and the
  initials field.
- **FR-037**: The ranking MUST keep the 10 best scores with initials, points, wave, accuracy, answers, and date, in
  the browser, and MUST keep working when storage is unavailable.
- **FR-038**: The HUD "recorde" MUST show the best saved score.

**Sound**

- **FR-039**: Music and effects MUST be generated live with Web Audio, with one theme per phase type.
- **FR-040**: M and the "♪ SOM" button MUST toggle sound, and the choice MUST be remembered.

**Question bank and content**

- **FR-041**: Questions MUST be read from `questoes.json` (contract in [contracts/questoes.md](contracts/questoes.md)).
  Invalid entries MUST be skipped. The game MUST start only with at least 20 valid questions; otherwise it MUST show
  the "ERRO" message of the Edge Cases and disable "INSERIR FICHA".
- **FR-042**: The shipped bank MUST have 100 original questions about women who transformed the world, each with
  four alternatives, an explanation, and a source.

**Platform, version, and language**

- **FR-043**: All player text MUST be pt-BR. The version MUST be shown in the marquee as "v<X.Y.Z>".
- **FR-044**: The game MUST run in current desktop and mobile browsers from a static local server, offline.

### Key Entities

- **Match**: score, ships, wave, multiplier, consecutive kills, active rewards and their remaining waves, bombs,
  reward cycle position, question queue, missed questions, shots fired and hits.
- **Invader**: type ("Peão", "Veloz", "Couraçado"), position, health, alive or diving.
- **Boss**: health, maximum health, stage, attack cooldown, order number (1st, 2nd, ...).
- **Meteor**: size, health, golden or not.
- **Question**: statement, four alternatives, correct index, explanation, source, subject.
- **Ranking entry**: initials, points, wave, accuracy, answers (`x/y`), date.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new player starts a match from the menu in under 10 seconds without reading the README.
- **SC-002**: 100% of wrong answers and timeouts show the correct answer and explanation, and none costs a ship.
- **SC-003**: The reward cycle follows the same order in 16 consecutive correct answers (two full cycles).
- **SC-004**: A full match is playable start-to-finish on desktop and on a phone.
- **SC-005**: A teacher adds one question to `questoes.json` and the game uses it, with no code change.
- **SC-006**: Every alternative of the shipped bank is readable inside an asteroid on a 360 px wide phone screen.
- **SC-007**: Every missed question appears in the end-of-match review.

## Assumptions

- The game is delivered through the Recreio Arcade package (`index.html`, `game.json`, `questoes.json`, `capa.png`,
  `CREDITOS.md`). The remaining Recreio Arcade integration items (canonical keys only, no `localStorage`, no external
  font, SDK score protocol, 3-minute match) are a separate contract and out of scope for this feature.
- A phone has no on-screen pause button; pausing is a desktop feature.
- The question subject is always "mulheres", so balanced drawing is a plain shuffle until more subjects exist.
- Gameplay numbers come from v1.1.6 and can be tuned in `/speckit-clarify`.
