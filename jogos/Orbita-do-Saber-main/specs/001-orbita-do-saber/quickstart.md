# Quickstart: Validate Órbita do Saber End to End

A run-and-check guide for the finished game. It covers the quality gates of Part I, Principle XI. Contracts and
data details are in [contracts/](contracts/) and [data-model.md](data-model.md).

## Prerequisites

- The game folder with `index.html`, `questoes.json`, and the other package files.
- Python 3 (or any static server), one desktop browser with a keyboard, and one phone (or phone emulation).

## Run

1. In the game folder: `python3 -m http.server 8000`.
2. Open `http://localhost:8000/`. Expect "PRONTO" and "100 questões sobre mulheres carregadas."
3. For the logic self-test, open `http://localhost:8000/#teste` and expect every line to say "ok".

## Scenarios

### A. Combat (User Story 1)

1. Press "INSERIR FICHA". Expect "ONDA 1", three ships, x1.
2. Move with arrows and with A/D; shoot with Space. Expect at most 4 shots on screen.
3. Let an enemy shot hit you. Expect one ship lost, multiplier x1, a blinking respawn.
4. Let the formation reach the dashed line. Expect "A FROTA POUSOU" and one ship lost.
5. Lose every ship. Expect the end screen.

### B. Question round (User Story 2)

1. Clear wave 1. Expect four asteroids, "BÔNUS" with the statement, and a 20 s bar.
2. Shoot the correct asteroid. Expect "ESCUDO · +250 pts".
3. Keep answering correctly. Expect the order of spec US2, scenario 4.
4. Shoot a wrong asteroid. Expect no ship lost and "Era <answer>. <explanation>" readable in the strip for at
   least 4 s.
5. Let a round time out. Expect the same as a wrong answer.
6. Check every alternative is readable, including long names such as "Carlota Pereira de Queirós".

### C. Score (User Story 3)

1. Kill ten invaders without damage. Expect "MULTIPLICADOR x2".
2. Clear a wave without damage. Expect "ONDA PERFEITA".
3. With "ESCUDO", take a hit. Expect "ESCUDO ABSORVEU O IMPACTO" and the multiplier unchanged.

### D. Special phases (User Story 4)

1. Reach wave 5. Expect "FASE ESPECIAL · CHEFE", a health bar, faster attacks as it weakens, "CHEFE DERROTADO".
2. Reach wave 10. Expect "FASE ESPECIAL · CHUVA DE METEOROS", a 25 s bar, "VOCÊ SOBREVIVEU À CHUVA".
3. Use a bomb on the boss. Expect health −20% and the boss alive.

### E. End and ranking (User Story 5)

1. Finish with at least one missed question. Expect stats and the missed list with explanations.
2. Type initials, press Enter. Expect "Melhores pilotos" with the entry highlighted; reload and expect an empty
   ranking (session only since feature 002, deviation D-3).
3. Removed in feature 002: nothing is saved, so there is no "could not save" note.

### F. Sound (User Story 6)

1. Hear the combat theme, the question theme (faster in the last 5 s), the boss theme.
2. Press M. Expect silence and "♪ SOM: OFF". Reload. Expect "♪ SOM: ON" (not remembered since feature 002, D-3).

### G. Phone and pause (User Story 7)

1. On a phone, play a full match with "◀", "▶", "ATIRAR", "BOMBA" and by dragging.
2. On desktop, press P during combat and during a question round, right after shooting an asteroid. Expect
   "Pausado", nothing moving, and the round still open until "CONTINUAR".

### H. Bank errors

1. Rename `questoes.json`. Expect "ERRO" and a disabled "INSERIR FICHA".
2. Open `index.html` with a double click (`file://`). Expect the same message.
3. Add a 101st valid question. Expect "101 questões sobre mulheres carregadas."
4. Break one entry (remove `fonte`). Expect 99 valid and the game still starts.

### I. Version

1. Expect `vX.Y.Z` in the marquee, equal to `VERSAO`.
2. After a merge to `main`, expect a new tag and Release.
