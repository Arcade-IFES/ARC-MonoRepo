# Tarefa 2 — Reescrever o Artefato em Três Níveis

**Artefato:** o mesmo trecho da Tarefa 1: `specs/001-orbita-do-saber/spec.md`, User Story 2 e FR-020 a FR-031.

**Como foi feito:** reescrita com o prompt da tarefa, simulando o Caveman (`lite`, `full`, `ultra`):

> Reescreva esta resposta em modo conciso. Preserve causa, ação, risco e teste. Remova cortesia, justificativa genérica e repetição.

## Contagem

| Versão | Palavras | Caracteres | Tokens (aprox.) | % do original |
|--------|---------:|-----------:|----------------:|--------------:|
| Original (trecho da `spec.md`) | 616 | 3742 | ~935 | 100% |
| Lite | 272 | 1686 | ~420 | ~44% |
| Full | 130 | 798 | ~200 | ~21% |
| Ultra | 49 | 328 | ~80 | ~8% |

Palavras e caracteres contados com `wc -w` e `wc -m`. Os tokens são estimativa (caracteres ÷ 4), não medição do tokenizer. O original está em inglês e as versões em português, então a comparação de palavras é aproximada.

## O que cada nível preservou

| Item | Lite | Full | Ultra |
|------|:----:|:----:|:-----:|
| **Ação:** quando abre, 4 asteroides, 20 s, primeiro acerto vale | ✅ | ✅ | ✅ |
| **Ação:** valores e ciclo de reforços na ordem | ✅ com os textos exatos | ✅ nomes curtos | ✅ nomes curtos |
| **Causa / porquê:** bônus sem multiplicador, rodada fecha depois da explosão | ✅ | ⚠️ só o "sem multiplicador" | ❌ |
| **Risco:** pausa processar a resposta escondida; explicação encolhida | ✅ ambos | ✅ o da pausa | ❌ |
| **Teste:** roteiro de 3 ondas (quickstart B) | ✅ | ✅ | ✅ só a referência |
| Textos exatos em português da interface ("BÔNUS", "ATIRE NA RESPOSTA CERTA…") | ✅ | ⚠️ só "BÔNUS" | ❌ |
| Revisão de erros no fim da partida | ✅ | ✅ | ❌ |

**Cortado nos três níveis:** "Why this priority", Given/When/Then, o cenário 7 (repete o 5 e o FR-025), a duplicata do sorteio (cenário 8 e FR-026) e o 250 × onda repetido na US3.

---

## Versão Lite (272 palavras)

*Profissional e sem enrolação, mas ainda explica os motivos.*

### Rodada de perguntas ("Prova") — P1

É o momento educativo do jogo e faz parte do MVP. Depois de cada onda limpa (e de cada fase especial), quatro asteroides entram com as alternativas embaralhadas. O enunciado aparece na faixa com "BÔNUS" e uma barra de 20 segundos, e o jogo anuncia "ATIRE NA RESPOSTA CERTA · 20 SEGUNDOS". O jogador responde atirando em um asteroide.

**Resposta.** O primeiro asteroide atingido é a resposta; tiros seguintes não mudam nada. A rodada fecha logo depois do acerto, para a explosão aparecer. Se a barra acabar sem tiro, vale como erro.

**Acerto.** Rende 250 × onda pontos, sem multiplicador, e o próximo reforço de um ciclo fixo: "ESCUDO", "TIRO TRIPLO POR 2 ONDAS", "CADÊNCIA RÁPIDA POR 2 ONDAS", "NAVE EXTRA", "TIRO PERFURANTE POR 2 ONDAS", "BOMBA · TECLA B", "PONTOS EM DOBRO POR 1 ONDA", "NAVE EXTRA". O anúncio é "<reforço> · +<pontos> pts".

**Erro ou tempo esgotado.** Não custa nave nem encerra a partida. A faixa mostra "Era <resposta>. <explicação>" por pelo menos 4 s, num lugar onde o texto quebra linha em vez de encolher. A pergunta entra na revisão do fim da partida.

**Legibilidade.** Toda alternativa precisa caber inteira no asteroide, em até duas linhas.

**Pausa.** Pausar congela tudo, inclusive o fechamento pendente da rodada. Assim, a resposta não é processada atrás da tela de pausa.

**Sorteio.** Nenhuma pergunta se repete na partida antes de todas terem saído; os assuntos são intercalados.

**Como testar.** Limpar a onda 1 e acertar, a onda 2 e errar, a onda 3 e deixar o tempo acabar. Conferir a ordem dos reforços, a explicação na faixa e que nenhuma nave foi perdida (quickstart B).

---

## Versão Full (130 palavras)

*Frases curtas, com foco em diagnóstico e ação.*

### Prova — P1
- Abre após cada onda limpa e cada fase especial.
- 4 asteroides, alternativas embaralhadas. Faixa: "BÔNUS" + enunciado + barra de 20 s.
- 1º asteroide atingido = resposta. Tiros seguintes ignorados. Tempo esgotado = erro.
- Acerto: 250 × onda, sem multiplicador. Próximo reforço do ciclo fixo: escudo, triplo, cadência, nave, perfurante, bomba, dobro, nave.
- Erro: sem perda de nave. Faixa mostra "Era <resposta>. <explicação>" por ≥ 4 s, com quebra de linha. Pergunta vai para a revisão final.
- Alternativa inteira no asteroide, até 2 linhas.
- Pausa congela tudo, inclusive o fechamento pendente da rodada. Risco: fechar atrás da tela de pausa.
- Sem repetição até usar o banco todo.
- Teste: acertar, errar e deixar o tempo acabar em 3 ondas (quickstart B).

---

## Versão Ultra (49 palavras)

*O mínimo necessário para agir.*

- Prova após cada onda: 4 asteroides, 20 s.
- 1º acerto = resposta; tempo = erro.
- Certo: 250×onda (sem multi) + ciclo escudo/triplo/cadência/nave/perfura/bomba/dobro/nave.
- Errado: sem perda; "Era X. explicação" ≥ 4 s.
- Alternativa ≤ 2 linhas.
- Pausa congela fechamento.
- Sem repetição.
- Teste: quickstart B.

---

## Observações

- **Lite** serve para quem chega agora, como um revisor de PR ou o professor. Mantém os textos exatos da interface, que são o que a spec tem de mais verificável.
- **Full** é o melhor para o dia a dia: cabe numa tela e mantém o risco da pausa, que foi justamente o que levou a um bug real (Tarefa 3).
- **Ultra** perde os porquês e os dois riscos. "Pausa congela fechamento" sem o motivo parece detalhe, e alguém poderia trocar o contador por um `setTimeout` de novo. Não serve como registro.
- Do original para o Lite, quase tudo que saiu era template e repetição. Do Full para o Ultra, cada corte já tira informação: o risco, o porquê e os textos da interface.
