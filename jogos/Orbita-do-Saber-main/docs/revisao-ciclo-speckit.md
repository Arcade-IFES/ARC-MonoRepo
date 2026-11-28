# Tarefa 3 — Revisar o Ciclo Spec-Kit com Caveman

**Feature:** `specs/001-orbita-do-saber/`

**Fases escolhidas:** Tasks e Implement. Como no Snake, o código já existe (versão 1.1.6). Assim, a revisão compara artefato com artefato e artefato com código real.

**Como foi feito:** os prompts da tarefa rodaram em modo `full` (simulação manual do Caveman). Cada achado foi conferido no arquivo e na linha citados antes de entrar aqui, e o código foi lido **sem compressão** (regra que veio do Snake).

---

## Revisão 1 — Tasks

### Pedido feito

```text
/caveman full
Compare tasks.md com spec.md, plan.md e o código já existente.
Liste tasks faltantes, fora de escopo, sem teste ou em ordem errada.
```

### Resposta concisa

**Faltantes**

- README contra a spec: nenhuma task. O README diz "no máximo uns 12 caracteres" (`README.md:142`), mostra um exemplo `{ q, a, e, m }` que não é o formato do `questoes.json` (`README.md:132`) e diz que o bônus da resposta é multiplicado (`README.md:63`). A spec (FR-022, contracts/questoes.md, US3 cenário 7) diz o contrário nos três pontos.
- `game.json` com `"versao": "1.0.0"` enquanto `VERSAO` é `1.1.6`: o contrato de versão registra a diferença, mas não há task para resolvê-la.
- SC-001 (começar em menos de 10 s sem ler o README): nenhuma task de verificação.

**Marcadas [X] mas divergentes**

- T039 (README) está [X], mas o README contradiz a spec nos três pontos acima.
- T030 (`fim()`, título pelo corte do ranking) está [X], mas não cobre o ranking com menos de dez entradas (ver Revisão 2).

**Sem teste**

- T018 (fechar a rodada por contador), T020 (explicação na faixa) e T021 (duas linhas): a lista da T040 não inclui nenhum dos três. São justamente as regras de FR-031, FR-024 e FR-022, as mais fáceis de quebrar de novo.

**Ordem errada / estrutura**

- T040 (self-test) está na Phase 10, depois das histórias. A estratégia diz "self-test primeiro", como no Snake. Ela deveria vir antes de T014 e T018.
- T041 depende de T040, mas a seção Dependencies só diz "T041 is last".

### Decisão do grupo

| Achado | Decisão |
|--------|---------|
| README contra a spec | **Aceito.** Nova task para alinhar o README (T046). |
| `game.json` com versão antiga | **Adiado.** É do contrato Recreio Arcade; registrar como risco e resolver junto com a integração do SDK. |
| SC-001 sem task | **Adiado.** Verificação com alunos em sala, fora do `tasks.md`. |
| T039 e T030 marcadas [X] | **Aceito.** T030 ganha uma correção (T045); T039 é coberta pela T046. |
| T018, T020, T021 sem teste | **Aceito em parte.** O self-test cobre o contador de fechamento da rodada e a quebra de linha, que são lógica pura. A explicação na faixa é DOM e fica no quickstart B. |
| T040 na ordem errada | **Aceito.** Mover para antes das correções; as correções novas rodam o `#teste` no fim. |

---

## Revisão 2 — Implement

### Pedido feito

```text
/caveman-review
Compare o código implementado com spec.md.
Formato: arquivo:linha — divergência — teste necessário.
```

### Resposta concisa

- `index.html:257` — `BANCO_OK` exige **exatamente 100** questões e não confere `fonte`. Adicionar uma questão (como manda o README) desativa o jogo. FR-041 pede ≥ 20 válidas e descarte das inválidas. — Teste: banco com 101 questões inicia; banco com uma questão sem `fonte` inicia com 99; banco com 19 válidas mostra "ERRO".
- `index.html:1230` — `setTimeout(() => fecharBonus(certo), 280)` roda fora do loop. Pausar logo depois de acertar o asteroide fecha a rodada atrás da tela "Pausado": o estado volta para `jogo` com a camada de pausa ainda aberta. Viola FR-031. — Teste: acertar um asteroide, apertar P em menos de 280 ms e conferir que `estado` continua `pausa` e a rodada continua aberta.
- `index.html:719` — depois do erro, "Era X · explicação" vai só para o aviso do canvas: uma linha de fonte pixel 12 px, por 120 passos (~2 s), espremida por `fillText` com largura máxima. Explicações chegam a 122 caracteres. Viola FR-024 (≥ 4 s, quebra de linha). Além disso, `novaOnda()` troca o texto da faixa na mesma hora. — Teste: errar uma questão de explicação longa e conferir que a faixa mostra o texto inteiro por 4 s.
- `index.html:1319` — `ctx.fillText(r.txt, 0, 0, r.r*1.7)` escreve a alternativa numa linha de no máximo ~92 px. "Carlota Pereira de Queirós" (26 caracteres) fica espremida até ficar ilegível. Viola FR-022. — Teste: função de quebra em linhas devolve no máximo 2 linhas que cabem na largura, para todas as 400 alternativas.
- `index.html:746` — `entra = g.pontos > corte` com corte 0 quando há menos de dez placares. Uma partida com 0 ponto e ranking vazio mostra "Fora do top 10 desta vez", embora a entrada vá aparecer no ranking. Viola o cenário 3 da US5 ("or fewer than ten entries"). — Teste: ranking com 3 entradas e 0 ponto mostra "Você entrou no ranking".
- `index.html:710` — `g.pontos += b` sem `mult()`. **Não é divergência do código**: a spec (US3 cenário 7) escolheu isso. A divergência está no `README.md:63`.
- `index.html:740` — `innerHTML` com o texto da questão. Um `<` no `questoes.json` quebra a revisão. A spec não proíbe; é risco, não divergência.

**Reproduzido no Chrome headless** (Playwright, sobre a versão 1.1.6): depois de acertar um asteroide e pausar em 50 ms, `estado` vira `jogo`, a camada "Pausado" continua aberta e a rodada some. Depois do erro, a faixa já mostra "ONDA 2 | 24 alvos…", sem a explicação.

Conferido sem divergência: ciclo de oito reforços na ordem do cenário 4 da US2, teto x8 do multiplicador, escudo sem zerar o multiplicador, bomba que nunca mata o chefe, alternância chefe/chuva, limite de 5 naves, mudo lembrado, ranking com try/catch e "Não foi possível salvar o ranking neste navegador.".

### Decisão do grupo

| Achado | Decisão |
|--------|---------|
| Banco exige exatamente 100 | **Aceito como bug.** Validar cada questão, descartar as inválidas e exigir ≥ 20 (T014). |
| `setTimeout` fecha a rodada durante a pausa | **Aceito como bug.** Contar o atraso em passos dentro de `passoBonus()` (T018). |
| Explicação ilegível | **Aceito como bug.** Mostrar na faixa e alongar a intro da próxima onda para 4 s (T020). |
| Alternativa espremida | **Aceito como bug.** Quebrar em até duas linhas (T021). |
| "Fora do top 10" com ranking incompleto | **Aceito como bug.** Entrar quando houver menos de dez placares (T045). |
| Bônus da resposta sem multiplicador | **Manter o código; corrigir o README** (T046). |
| `innerHTML` na revisão | **Aceito, barato.** Montar com `textContent` junto com a T045. |

---

## O que aprendemos

- A revisão de **Tasks** achou **artefatos que mentem**: duas tasks marcadas [X] que não batiam com a spec, e um README que ninguém conferia. A de **Implement** achou **bugs de tempo e de leitura**: pausa e explicação. Como no Snake, os bugs estavam nas regras que a revisão de Tasks apontou como sem teste.
- Escrever a spec a partir do README, e não do código, foi o que fez os bugs aparecerem. Uma spec copiada do código teria descrito os bugs como requisitos.
- A resposta curta precisou de conferência: o "bônus sem multiplicador" parecia bug no código, mas a decisão da spec foi manter, e o erro estava no README.
