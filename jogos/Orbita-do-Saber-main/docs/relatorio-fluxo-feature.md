# Tarefa 5 — Aplicar no Fluxo do Projeto

**Feature:** `specs/001-orbita-do-saber/` (Órbita do Saber — jogo de nave educativo)

**Fontes:** `constitution.md`, `spec.md`, `plan.md`, `tasks.md` e `index.html` (versão 1.1.6). As revisões detalhadas estão em `docs/revisao-ciclo-speckit.md` (Tarefa 3).

## Relatório conciso

**Spec:** jogo de nave fixo com 3 naves e dificuldade única. A cada onda limpa vem uma prova: 4 asteroides com alternativas sobre mulheres que transformaram o mundo e 20 s para atirar na certa. Acerto dá 250 × onda (sem multiplicador) e o próximo de 8 reforços em ciclo fixo. Erro não custa nave e mostra "Era X. explicação" por ≥ 4 s. Multiplicador até x8, zera com dano (escudo não zera). Chefe nas ondas 5, 15…; chuva de meteoros nas 10, 20… No fim: estatísticas, revisão dos erros, top 10 local. Desktop e celular.

**Plano:** um `index.html` + `questoes.json` (pacote Recreio Arcade), sem build nem dependências. Loop de um passo por quadro; só `jogo` e `bonus` avançam. Áudio Web Audio com um ganho mestre. Ranking por um objeto `ranking` trocável. Dois desvios da constituição: banco em `questoes.json` (D-1) e servidor local para lê-lo (D-2).

**Tasks:** 41 tasks, 35 entregues pela 1.1.6. Abertas: validação do banco (T014), fechamento da prova por passos (T018), explicação na faixa (T020), alternativas em duas linhas (T021), autoteste (T040) e validação final (T041). A revisão achou o README contradizendo a spec em três pontos, T030 e T039 marcadas [X] sem bater com a spec, e T040 na ordem errada.

**Implementação:** cinco bugs. `index.html:257`: banco exige exatamente 100 questões. `index.html:1230`: `setTimeout` fecha a prova durante a pausa (reproduzido). `index.html:719`: explicação espremida numa linha do canvas por ~2 s (reproduzido). `index.html:1319`: alternativa longa espremida. `index.html:746`: "Fora do top 10" com ranking incompleto. Um falso positivo: o bônus sem multiplicador é decisão da spec; o erro está no README.

**Riscos:** um professor que adiciona uma questão trava o jogo. Pausar na hora errada deixa a tela de pausa aberta com o jogo rodando. O aluno que erra não consegue ler a explicação, que é o momento didático do jogo. O `game.json` está com a versão 1.0.0. A integração com o SDK do Recreio Arcade (teclas canônicas, sem `localStorage`, sem fonte externa) ainda não foi feita.

**Próximo passo:**
1. Criar o autoteste `#teste` antes das correções.
2. Corrigir os cinco bugs, cada um com seu teste, e rodar `#teste` até tudo dar "ok".
3. Alinhar o README com a spec.
4. Rodar o quickstart no desktop e num celular real (T041) e só então abrir o PR.

## Checklist para validar `/speckit.implement`

- [ ] `index.html#teste` (por servidor local): todas as linhas "ok"
- [ ] Partida completa no desktop, com teclado, com uma prova certa, uma errada e uma por tempo
- [ ] Partida completa num celular real, só com toque (botões e arrastar)
- [ ] Erro e tempo esgotado nunca custam nave e mostram a explicação inteira na faixa por ≥ 4 s
- [ ] Ciclo de reforços na ordem certa em 8 acertos seguidos
- [ ] Pausar logo depois de atirar no asteroide mantém a prova aberta até "CONTINUAR"
- [ ] Toda alternativa legível no asteroide, incluindo "Carlota Pereira de Queirós"
- [ ] Chefe na onda 5 e chuva na onda 10, cada uma seguida de prova
- [ ] Som, música e mudo funcionando; o mudo continua após recarregar
- [ ] Ranking salvo continua após reabrir; com armazenamento bloqueado aparece "Não foi possível salvar o ranking neste navegador."
- [ ] `questoes.json` renomeado, ou aberto com duplo clique, mostra "ERRO" e desativa "INSERIR FICHA"
- [ ] Banco com 101 questões inicia; questão sem `fonte` é ignorada

## Onde o Caveman ajudou ou atrapalhou

**Ajudou**

- O formato `arquivo:linha — divergência — teste` transformou cada achado em algo verificável. Dois bugs foram reproduzidos no navegador em minutos, porque o teste já vinha escrito no achado.
- Spec de 329 linhas, plano de 124 e tasks de 163 viraram 6 blocos que cabem numa tela.
- A lista "marcadas [X] mas divergentes" só apareceu porque o prompt pedia uma lista fechada de categorias.

**Atrapalhou**

- O resumo curto do código chamou de bug o bônus sem multiplicador. Só lendo a spec inteira (US3, cenário 7) ficou claro que o código estava certo e o README errado.
- No `ultra`, "pausa congela fechamento" perde o motivo. Sem o porquê, alguém pode trocar o contador por um `setTimeout` de novo.
- As linhas citadas (`index.html:257` etc.) são da versão 1.1.6 e mudam a cada correção. O relatório precisa dizer de qual versão é.

**Regra do grupo:** usar `full` para revisar e `lite` para registrar; conferir todo achado na spec **e** no código; citar a versão junto com `arquivo:linha`.
