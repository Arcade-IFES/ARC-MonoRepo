# Feature Specification: Órbita do Saber on the Arcade Machine (offline, no stored player data)

**Feature Branch**: `002-orbita-maquina-fliperama`

**Created**: 2026-11-28

**Status**: Draft (clarified, awaiting student review)

**Epic of origin**: `jogos/docs/epics.md` — Epic 02 (pending items PEN-3 and PEN-4, requirement RE-21)

**Input**: Output of `/epic-to-spec "Epic 02"`:

```text
Origem: docs/epics.md — Epic 02 — Órbita do Saber na máquina do fliperama
Objetivo: o Órbita do Saber funciona igual na máquina do fliperama, sem rede e sem guardar dado de jogador.
Atores: jogador (teclado da máquina, sem mouse); operador do fliperama (G3).
Regras: RN-07 sem rede, nada de CDN; RN-08 não guarda placar, apelido nem preferência; RN-09 pode mostrar os
melhores placares da sessão aberta; RN-10 legível a dois metros, a partir de 1024×768; RN-11 jogabilidade,
perguntas e revisão de erros não mudam.
User stories: US-03 jogar sem internet com o mesmo visual; US-04 não guardar dados do jogador.
Gherkin: (copiado literalmente nas histórias abaixo)
Fora de escopo: ARCADE_MUDO e PLACAR pela plataforma (SDK em contratos/); teclas canônicas e partida de até três
minutos; trocar o estilo visual por pixel art com fonte bitmap.
Dúvidas: [NEEDS CLARIFICATION: constituição do G4 (Princípio V) contra RJ-18]
[NEEDS CLARIFICATION: fonte no pacote ou só fontes do sistema]
```

## Clarifications

### Session 2026-11-28

- Q: Fonts without internet: bundle "Press Start 2P" and "Nunito" (OFL) or use system fonts only? → A: Bundle the
  font files in the game package and credit them in `CREDITOS.md`; the look does not change.
- Q: The G4 constitution (Principle V) requires a `localStorage` ranking; RJ-18 forbids it. What does Órbita do? →
  A: Follow RJ-18. The ranking lives only for the open session. Record a deviation (D-3) in the Órbita
  constitution; fixing `contratos/CONSTITUICAO-JOGOS.md` goes to the four groups.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play offline with the same look (Priority: P1) — US-03

**Como** jogador **Quero** ver o jogo com as mesmas letras e o mesmo visual na máquina sem internet **Para** ler
as perguntas e o placar como no teste em sala.

**Why this priority**: The arcade machine has no network (RJ-02); without this the game looks broken there.

**Independent Test**: Open the game with the network blocked and play one wave and one question round.

**Acceptance Scenarios** (Gherkin from the epic, preserved):

```gherkin
Feature: Órbita do Saber sem rede

Scenario: Máquina sem internet mostra o visual completo
  Given a máquina do fliperama sem conexão com a internet
  When o jogador abre o Órbita do Saber
  Then o título, o placar e as perguntas aparecem na fonte do jogo
  And nenhum texto fica cortado ou fora do lugar a 1024×768

Scenario: O jogo não tenta acessar a internet
  Given a máquina do fliperama sem conexão com a internet
  When o jogador joga uma partida completa
  Then o jogo não fica esperando nada carregar
  And nenhum aviso de erro de rede aparece
```

### User Story 2 - Do not store player data (Priority: P1) — US-04

**Como** jogador **Quero** que meu apelido e meu placar não fiquem salvos na máquina **Para** que o próximo aluno
não veja nem altere meus dados.

**Why this priority**: RJ-18 is a hard rule of the platform; a shared machine must not keep player data.

**Independent Test**: Save initials, reload the page, and check the ranking, the best score, and the sound.

**Acceptance Scenarios** (Gherkin from the epic, preserved):

```gherkin
Feature: Órbita do Saber sem dados guardados

Scenario: Ranking vale só para a sessão aberta
  Given o jogador gravou suas iniciais no ranking
  When o jogo é fechado e aberto de novo
  Then o ranking aparece vazio
  And o recorde aparece zerado

Scenario: Ranking da sessão continua funcionando
  Given dois jogadores terminaram partidas na mesma sessão
  When o segundo jogador abre o ranking
  Then ele vê os dois placares em ordem do maior para o menor

Scenario: Escolha de mudo não fica salva
  Given o jogador desligou o som
  When o jogo é fechado e aberto de novo
  Then o jogo abre com o som ligado
```

### Edge Cases

- A host page that offers its own storage API: the game still stores nothing (RN-08).
- Ranking screen opened before any match in the session: shows "Nenhum placar gravado ainda. Seja o primeiro.".
- The "Não foi possível salvar o ranking neste navegador." note no longer applies, because nothing is written.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The game MUST NOT request any file from outside its package (RN-07).
- **FR-002**: Every font the game shows MUST ship inside the package, with its license credited (Clarification 1).
- **FR-003**: Text MUST keep its current look and stay readable from 1024×768 (RN-10).
- **FR-004**: The game MUST NOT write the ranking, initials, best score, or sound choice to browser storage, a host
  storage API, or a file (RN-08).
- **FR-005**: The ranking MUST keep the ten best scores of the open session, sorted from highest to lowest, and the
  HUD "recorde" MUST show the best score of the session (RN-09).
- **FR-006**: The game MUST start with sound on every time it opens.
- **FR-007**: Gameplay, questions, rewards, and the end-of-match review MUST NOT change (RN-11).

### Key Entities

- **Session ranking**: up to ten `{ initials, points, wave, accuracy, answers, date }`, kept in memory only.

## Success Criteria *(mandatory)*

- **SC-001**: With the network blocked, a full match shows no request outside the package (0 external requests).
- **SC-002**: After a reload, the ranking is empty, the best score is 0, and the sound is on, in 100% of tries.
- **SC-003**: Two matches in the same session both appear in the ranking, highest first.
- **SC-004**: The game package stays under 20 MB (RJ-03).

## Assumptions

- The arcade machine runs Chromium or Firefox in kiosk mode, as in the Recreio Arcade spec.
- Sending the score to the platform (`PLACAR`) and receiving mute (`ARCADE_MUDO`) wait for the SDK in `contratos/`.
