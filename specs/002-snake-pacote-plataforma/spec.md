# Feature Specification: Snake Package in the Platform Format

**Feature Branch**: `002-snake-pacote-plataforma` (delivered on PR #11, issue ARC-2)

**Created**: 2026-11-29

**Status**: Implemented, awaiting review

**Epic of origin**: `jogos/docs/epics.md` — Epic 01, US-01 (pending item PEN-1, requirement RE-21)

**Input**: Issue ARC-2 and the decisions recorded on it by Murilo Dias:

```text
Origem: docs/epics.md — Epic 01 — Pacote do jogo no formato da plataforma, US-01 (PEN-1)
Objetivo: o Snake pode ser enviado à plataforma e aceito na curadoria sem ajuste manual.
Atores: curador (G1/G2); professor; jogador.
Regras: RN-01 pacote com index.html, game.json e banco na raiz; RN-02 manifesto com 13 campos; RN-03 banco com
tema, nivel e questoes (id, enunciado, alternativas, correta, explicacao, fonte); RN-03a formato completo em
jogos/docs/referencia/contrato-submissao-recreio-arcade.md; RN-04 questão sem fonte é reprovada; RN-05 pelo menos
20 questões, sem repetir na partida; RN-06 mudar o formato não muda o que o jogador vê nem a jogabilidade.
Gherkin: (copiado literalmente na história abaixo)
Fora de escopo: validador de pacote e SDK Arcade (contratos/); apagar perguntas.js ou mudar a constituição do G4;
escrever questões novas, mudar teclas, duração ou visual; PLACAR e apelido.
```

## Clarifications

### Session 2026-11-28 (issue ARC-2 and `jogos/docs/epics.md`)

- Q: Value of `nivel`? → A: "ensino médio técnico".
- Q: Who goes in `autores`? → A: Murilo Dias, Caio Chiabai, Arthur Valentim.
- Q: Does Snake keep `perguntas.js`? → A: Yes, as it is. The platform bank is added with the same questions.
  Risk accepted: two copies of the questions must be edited together until the four groups revise the
  constitution.

### Session 2026-11-29 (decisions by Murilo Dias on ARC-2)

- Q: Is there a contract for the manifest and the bank? → A: Yes. The official portal contract is
  `jogos/docs/referencia/contrato-submissao-recreio-arcade.md` (PR #9) and overrides earlier answers where they
  differ. It is a provisional format: the official validator does not exist yet. `contratos/` does not change.
- Q: Is renaming fields enough? → A: No. The game MUST read `questoes.json`; `perguntas.js` stays only as the
  fallback when reading `questoes.json` fails (opening the file by double-click).
- Q: What goes in `fonte`? → A: A real, verifiable reference per question (official documentation or a book, with
  section or URL) that confirms the answer. No generic authorship value, no invented references. A question
  without a confirming reference is left without `fonte` and listed in the PR.
- Q: Field values? → A: question `id` as text `q1`–`q60`; `correta` is a 0-based index; manifest `id`
  "snake-banco-de-dados"; `nome` "Snake"; `versao` equal to the game's `VERSAO`; `classico_referencia` "Snake";
  `mecanica` "labirinto"; `tema` "Bancos de Dados"; `controles` one text copied from the README; `entrada`,
  `capa`, `questoes` point to files that exist.
- Q: Cover? → A: A capture of the Snake title screen, `capa.png` at the package root.
- Q: `PLACAR` and nickname? → A: Not in this feature; they go to another issue.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Send Snake to the platform (Priority: P1) — US-01

**Como** curador **Quero** receber o pacote do Snake com manifesto e banco de questões no formato combinado
**Para** aprovar o jogo sem pedir correção ao G4.

**Why this priority**: Without the manifest and the bank in the contract format, the platform cannot receive
the game (RJ-07, RJ-12).

**Independent Test**: Check the package against sections 3 and 4 of the contract, remove one `fonte` and check
again, then open the game and answer a question.

**Acceptance Scenarios** (Gherkin from the epic and the issue, preserved):

```gherkin
Feature: Pacote do Snake no formato da plataforma

Scenario: Pacote completo é aceito
  Given o pacote do Snake com o manifesto e o banco de questões na raiz
  When o curador envia o pacote para validação
  Then a validação não aponta campo faltando no manifesto
  And a validação não aponta questão fora do formato
  And o jogo aparece como pronto para aprovação

Scenario: Questão sem fonte é apontada
  Given o banco de questões do Snake com uma questão sem fonte
  When o curador envia o pacote para validação
  Then a validação aponta a questão sem fonte pelo seu identificador
  And o jogo não fica pronto para aprovação

Scenario: O jogo continua igual para quem joga
  Given o Snake publicado a partir do novo pacote
  When o jogador abre o jogo e responde a uma pergunta
  Then ele vê o enunciado, as alternativas e a explicação como antes
```

### Edge Cases

- The game is opened by double-click (`file://`): the browser blocks reading `questoes.json`, so the game uses
  `perguntas.js` and plays the same.
- `questoes.json` is missing or is not valid JSON: same fallback to `perguntas.js`.
- Neither bank has a valid question: the title screen shows "Perguntas não encontradas. Verifique o arquivo
  questoes.json (ou perguntas.js)." and "Jogar" is disabled.
- The game runs inside the arcade iframe (`sandbox="allow-scripts"`): the arcade embeds `questoes.json` when the
  page fetches it, so the game still reads the platform bank.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The package root MUST contain `index.html`, `game.json`, `questoes.json` and `capa.png` (RN-01).
- **FR-002**: `game.json` MUST contain the 13 fields of the contract, with the values from the clarifications
  (RN-02, RN-03a).
- **FR-003**: `questoes.json` MUST have `tema` and `nivel` equal to the manifest and a `questoes` list with the
  60 questions of `perguntas.js`; each question has `id`, `enunciado`, `alternativas`, `correta`, `explicacao`
  and `fonte` (RN-03, RN-05).
- **FR-004**: Each `fonte` MUST be a real, verifiable reference that confirms the answer; a question without one
  MUST be listed in the PR by its `id` (RN-04).
- **FR-005**: The game MUST read its questions from `questoes.json`.
- **FR-006**: When `questoes.json` cannot be read, the game MUST use `perguntas.js`, unchanged, as the fallback.
- **FR-007**: The statement, alternatives, correct answer, explanation and subject rotation the player sees MUST
  be the same as before this feature (RN-06).
- **FR-008**: The README MUST tell the educator that `questoes.json` is the official bank and that both files
  must be edited together while the fallback exists.

### Key Entities

- **Manifest (`game.json`)**: the 13 platform fields that describe the game.
- **Platform bank (`questoes.json`)**: `tema`, `nivel` and the list of questions with their sources.
- **Fallback bank (`perguntas.js`)**: the existing `{ q, a, e, m }` bank from the constitution, used only when
  the platform bank cannot be read.

## Success Criteria *(mandatory)*

- **SC-001**: A check of contract sections 3 and 4 reports no missing manifest field and no question out of
  format.
- **SC-002**: The same check on a copy with one question without `fonte` reports that question by its `id`.
- **SC-003**: For all 60 questions, the statement, alternatives, correct answer and explanation the game builds
  from `questoes.json` equal those from `perguntas.js`.
- **SC-004**: Opening the game over HTTP and by double-click, the player answers a question and sees the same
  statement, alternatives and explanation as before.

## Assumptions

- The official validator does not exist yet; the checks above are manual and do not replace it or the curation.
- Section 1 of the contract asks for `index.html` and `game.json` at the root of the submitted repository. In the
  monorepo they are in `jogos/Snake/`, so the submission will need a repository or reference of its own. That is
  outside this feature.
