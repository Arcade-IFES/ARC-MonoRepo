# Tarefa 1 — Diagnóstico de Verbosidade no Spec-Kit

**Artefato escolhido:** `specs/001-orbita-do-saber/spec.md`, trecho da **User Story 2 (rodada de perguntas)** e dos requisitos **FR-020 a FR-031** (perguntas e reforços). São 616 palavras.

**Por que este:** é o coração educativo do jogo e o trecho mais longo da spec. Ele junta o formato do template (Given/When/Then, "Why this priority", "Independent Test") com as regras que realmente viram código.

## Legenda

| Marca | Significado |
|-------|-------------|
| 🟢 **DECISÃO** | Trecho que ajudou a tomar uma decisão de implementação |
| 🔴 **CORTE** | Transição, cortesia, repetição ou boilerplate do template |
| 🟡 **PARECE ÚTIL** | Soa importante, mas não é acionável (ninguém muda o código por causa dele) |
| ⭐ **MANTER** | Precisa ficar mesmo numa versão curta |

---

## Trechos anotados

### 1. "Why this priority"

```markdown
**Why this priority**: This is what makes the game educational. It depends on User Story 1 and is the main
learning moment, so it is part of the MVP.
```

> 🟡 **PARECE ÚTIL**. Justifica o P1, mas ninguém muda o código por causa disso. A única informação acionável é "depende da US1", e ela já está em `tasks.md` (Dependencies).

### 2. "Independent Test"

```markdown
**Independent Test**: Clear wave 1 and answer correctly, clear wave 2 and answer wrongly, clear wave 3 and let the
timer run out. Check the reward order, the feedback, and that no ship is lost.
```

> ⭐ **MANTER** como roteiro: "acertar, errar e deixar o tempo acabar em três ondas" é o teste mais barato da história.
>
> 🔴 **CORTE** na versão curta: o mesmo roteiro está, passo a passo, no cenário B do `quickstart.md`. Basta apontar para lá.

### 3. Cenário 1 — abertura da rodada

```markdown
1. **Given** a cleared wave, **When** the round opens, **Then** four asteroids show the four alternatives in random
   positions, the strip shows "BÔNUS" and the statement, and "ATIRE NA RESPOSTA CERTA · 20 SEGUNDOS" is announced.
```

> 🟢 **DECISÃO** + ⭐ **MANTER**. Os textos exatos em português ("BÔNUS", "ATIRE NA RESPOSTA CERTA · 20 SEGUNDOS") e os 20 s viram strings e constantes no código.
>
> 🔴 **CORTE** no "Given a cleared wave, When the round opens". O formato Given/When/Then só repete o título da história.

### 4. Cenário 2 — primeiro acerto vale

```markdown
2. **Given** the round is open, **When** a shot hits an asteroid, **Then** that asteroid is the answer, and later
   hits in the same round do not change it.
```

> 🟢 **DECISÃO** + ⭐ **MANTER**. Regra curta e testável: virou o `q.resolvido` de `passoBonus()`. Sem ela, um tiro triplo poderia responder três vezes.

### 5. Cenário 3 e cenário 7 da US3 — bônus da resposta

```markdown
3. **Given** a correct answer, **When** the round closes, **Then** the player gets 250 × wave points ...
```

> 🟢 **DECISÃO** + ⭐ **MANTER** o "250 × onda".
>
> 🔴 **CORTE**: o mesmo valor aparece de novo na US3, cenário 7, e no `data-model.md`. Na US3 está a parte que importa, "**sem** multiplicador". Na versão curta, as duas informações ficam juntas numa linha só.

### 6. Cenário 4 — ciclo de reforços

```markdown
4. ... "ESCUDO", "TIRO TRIPLO POR 2 ONDAS", "CADÊNCIA RÁPIDA POR 2 ONDAS", "NAVE EXTRA",
   "TIRO PERFURANTE POR 2 ONDAS", "BOMBA · TECLA B", "PONTOS EM DOBRO POR 1 ONDA", "NAVE EXTRA".
```

> 🟢 **DECISÃO** + ⭐ **MANTER**. É a tabela `PREMIOS` do código, na ordem exata. O FR-027 aponta para cá em vez de repetir a lista, e é assim que deve ser.

### 7. Cenário 5 contra FR-024 — mostrar a explicação

```markdown
5. ... the correct answer and its explanation are shown as "Era <answer> · <explanation>" long enough to be read (FR-024)
...
- **FR-024**: ... MUST stay readable on screen for at least 4 seconds, in a place where long text wraps instead of shrinking.
```

> 🟡 **PARECE ÚTIL** no cenário: "long enough to be read" não é verificável.
>
> 🟢 **DECISÃO** + ⭐ **MANTER** no FR-024: "pelo menos 4 s" e "quebra linha em vez de encolher" são critérios que dá para testar. Esse requisito depois revelou um defeito real (Tarefa 3).

### 8. Cenário 7 — a partida continua

```markdown
7. **Given** a round closes in any way, **When** the next wave starts, **Then** the match is still running.
```

> 🔴 **CORTE**. Repete o cenário 5 ("no ship is lost") e o FR-025 ("MUST NOT cost a ship or end the match"). É a mesma regra dita três vezes.

### 9. Cenário 8 contra FR-026 — sorteio

```markdown
8. ... no question repeats until every question in the bank was used, and subjects are interleaved for balanced drawing.
- **FR-026**: Questions MUST NOT repeat in a match until every valid question was used.
```

> ⭐ **MANTER** a regra uma vez. 🔴 **CORTE** da duplicata.
>
> 🟡 "subjects are interleaved": hoje todo assunto é `"mulheres"`. A regra é correta, mas não muda nada no jogo atual.

### 10. FR-022 — alternativas legíveis

```markdown
- **FR-022**: Every alternative MUST be fully readable inside its asteroid, breaking into two lines when it does not fit on one.
```

> 🟢 **DECISÃO** + ⭐ **MANTER**. Concreto ("duas linhas") e verificável. Contrapõe o README, que fala em "uns 12 caracteres", enquanto 238 das 400 alternativas passam disso.

### 11. FR-023 — "shortly after"

```markdown
- **FR-023**: The first asteroid hit MUST be the answer; the round MUST close shortly after the hit.
```

> 🟡 **PARECE ÚTIL**. "shortly" não tem número. O valor (~280 ms) só aparece em `research.md` (R4). A versão curta pode omitir o tempo, mas o plano precisa dele.

### 12. FR-031 — pausa congela tudo

```markdown
- **FR-031**: Every timer, movement, and pending round closing MUST freeze while the game is paused.
```

> 🟢 **DECISÃO** + ⭐ **MANTER**. O trecho "pending round closing" parece um detalhe, mas foi ele que apontou o `setTimeout` em `passoBonus()` (Tarefa 3).

---

## Resumo das marcações

| # | Trecho | Marca |
|---|--------|-------|
| 1 | "Why this priority" | 🟡 Parece útil, não acionável |
| 2 | "Independent Test" | ⭐ Manter como roteiro / 🔴 corte (repete o quickstart B) |
| 3 | Cenário 1: textos e 20 s | 🟢⭐ Decisão / manter |
| 3 | Given/When/Then que repete o título | 🔴 Corte |
| 4 | Cenário 2: primeiro acerto vale | 🟢⭐ Decisão / manter |
| 5 | 250 × onda repetido na US3 | 🔴 Corte (repetição) |
| 6 | Ciclo de reforços | 🟢⭐ Decisão / manter |
| 7 | "long enough to be read" | 🟡 Parece útil |
| 7 | FR-024: ≥ 4 s e quebra de linha | 🟢⭐ Decisão / manter |
| 8 | Cenário 7: partida continua | 🔴 Corte (dito três vezes) |
| 9 | Cenário 8 contra FR-026 | 🔴 Corte da duplicata / 🟡 assuntos intercalados |
| 10 | FR-022: duas linhas | 🟢⭐ Decisão / manter |
| 11 | FR-023 "shortly" | 🟡 Parece útil, sem número |
| 12 | FR-031: pausa congela o fechamento | 🟢⭐ Decisão / manter |

**Total:** 16 marcações (7 de preservação, 5 de corte, 4 "parece útil").

## Versão curta proposta (~16 linhas)

```markdown
### Prova (P1) — teste: quickstart B
- Abre após cada onda limpa e fase especial. 4 asteroides, alternativas embaralhadas.
- Faixa: "BÔNUS" + enunciado + barra de 20 s. Aviso: "ATIRE NA RESPOSTA CERTA · 20 SEGUNDOS".
- 1º asteroide atingido = resposta; tempo esgotado = erro.
- Acerto: 250 × onda, sem multiplicador, + próximo reforço:
  ESCUDO → TIRO TRIPLO → CADÊNCIA RÁPIDA → NAVE EXTRA → TIRO PERFURANTE → BOMBA → PONTOS EM DOBRO → NAVE EXTRA.
- Erro: não custa nave. Faixa: "Era <resposta>. <explicação>" por ≥ 4 s, quebrando linha. Vai para a revisão final.
- Alternativa sempre inteira no asteroide (até 2 linhas).
- Pausa congela tudo, inclusive o fechamento pendente da rodada.
- Sem repetição até usar o banco todo.
```

## Conclusão

O trecho tem 616 palavras, e cerca de metade é estrutura do template: Given/When/Then que repete o título, "Why this priority", e regras ditas duas ou três vezes (partida continua, sem repetição, 250 × onda). As partes que orientaram o código têm **texto exato em português, número ou um caso de borda nomeado**: "BÔNUS", 20 s, 250 × onda, a ordem dos reforços, "≥ 4 s", "duas linhas", "fechamento pendente". O padrão é o mesmo do Snake: **trecho com valor concreto fica; trecho que só confirma ou repete sai.** Uma diferença: na spec, o que parece só "precisão demais" (FR-024, FR-031) acabou sendo o que achou bugs.
