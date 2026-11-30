# Relatório de campo (RE-20)

## 1. Situação do teste no pátio

**O teste de campo no pátio não foi realizado.** Ele estava previsto para o período de 06/10 a 16/10/2026 (veja a [arquitetura, seção 8.1](planejamento/arquitetura.md#81-cronograma)).

**Motivo:** no dia do teste, a máquina destinada a ele não estava funcionando.

Sem o teste, este relatório não apresenta dados de uso no pátio. Os três ajustes abaixo não vieram de jogadores: eles corrigem defeitos e pendências que o próprio grupo encontrou.

As verificações na máquina física também estão pendentes. A lista está em [Preparação da máquina do pátio, seção 9](ambiente-demo.md).

## 2. Os três ajustes

Os três ajustes são a FLIP-2, a FLIP-4 e a FLIP-5:

- A FLIP-2 está rotulada como RE-20 e RE-21, e a FLIP-4, como RE-20.
- A FLIP-5 está rotulada como RE-21 (pendências anteriores). O grupo também a apresenta na RE-20, como terceiro ajuste.
- A FLIP-6, rotulada como RE-20, faz parte do ajuste 2. Ela corrige um defeito apontado na revisão do PR da FLIP-4.

| Ajuste | Origem | RF | Issue | PR | Responsável |
| --- | --- | --- | --- | --- | --- |
| 1. Saída do jogo e tempo limite | Defeito conhecido e pendência das entregas anteriores | RF-L10, RF-L11, RF-L22 e RF-L24 (e RNF-L08) | FLIP-2 | [#4](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/4) e [#5](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/5) | César Augusto |
| 2. Foco no apelido e bloqueio de termos ofensivos | FLIP-4: pendência registrada na revisão Spec-Kit + Caveman da Aula 12 (foco inicial ausente na identificação e filtro de termos ofensivos fora do escopo da spec 003). FLIP-6: defeito apontado na revisão do PR #13 e corrigido depois do merge | RF-L04 e RF-L26 (FLIP-4); RF-L04 e RF-L11 (FLIP-6) | FLIP-4, com a correção da FLIP-6 | [#13](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/13) e [#19](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/19) | Maycon Silva |
| 3. Pular o voto com uma tecla | Diferença entre o RF-L07, que pede nota pulável com uma única tecla, e o código, que obrigava a escolher uma nota para seguir | RF-L07 | FLIP-5 | [#18](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/18) | Matheus Fragoso |

### Ajuste 1: saída do jogo e tempo limite

- **Antes:** um jogo que não carregava ou não terminava prendia o quiosque. O iframe não era limpo na saída.
- **Depois:** Esc, com o foco fora do jogo, ou o botão `SAIR DO JOGO [ESC]` voltam ao catálogo. O fliperama fecha o jogo depois de 15 s sem carregar ou de 5 min de partida sem placar. No tempo limite, o catálogo mostra um aviso. O iframe vai para `about:blank` antes de ser removido, e cada abandono ou tempo esgotado entra no log de sessão.
- **Como verificar:** `src/pages/Jogo/controleTempoJogo.ts`, `src/pages/Jogo/Jogo.tsx` e `server/services/logSessaoService.ts`. Testes em `tests/controle-tempo-jogo.test.ts`, `tests/aviso-timeout.test.ts` e `tests/log-sessao.test.ts`. No quiosque, abra um jogo e, com o foco fora dele, pressione Esc. Para testar o botão `SAIR DO JOGO [ESC]`, abra outro jogo, chegue ao botão com Tab e pressione Enter. Depois, confira a nova linha em `data/logs/`.
- **Limite:** com o foco dentro do jogo, o Esc não chega ao fliperama. Nesse caso, a saída garantida é o tempo limite da partida.

### Ajuste 2: foco no apelido e bloqueio de termos ofensivos

- **Antes:** a tela de identificação não colocava o foco no apelido, e o servidor aceitava apelidos ofensivos.
- **Depois:** o foco começa no apelido, e ↑/↓ percorrem os campos. Se o apelido contiver um termo da lista em `config.json`, a tela mostra "Esse apelido não é permitido. Escolha outro." e devolve o foco ao campo. O servidor faz a mesma verificação.
- **Como verificar:** `src/pages/Identificacao/Identificacao.tsx`, `src/service/validarApelido.ts` e `server/routes/resultados.ts`. Testes em `tests/apelido-ofensivo.test.ts` e `tests/controle-identificacao.test.ts`. Na tela, digite `IDIOTA` e pressione Enter.
- **Limite:** trocas de letras por números, como `M3RDA`, não são detectadas.

#### Correção da FLIP-6: Esc na identificação salva como `ANON`

O defeito foi apontado na revisão do PR #13 e corrigido depois do merge, no PR #19.

- **Antes:** Esc na identificação descartava a pontuação e o voto, embora a tela dissesse que eles seriam salvos.
- **Depois:** Esc salva a partida como `ANON`, com o voto, se houver, e só volta à atração depois da resposta do servidor local. Isso vale também durante `VERIFICANDO...`. Se o envio falhar, a tela avisa e mostra `VOLTAR SEM SALVAR`. Segurar a tecla não abre o catálogo.
- **Como verificar:** `src/pages/Identificacao/controleIdentificacao.ts` e `src/pages/Atracao/controleAtracao.ts`. Testes em `tests/controle-identificacao.test.ts` e `tests/atracao.test.ts`. No quiosque, termine uma partida, vote, pressione Esc na identificação e confira a última linha de `data/partidas.jsonl`.
- **Limite:** se a resposta se perder depois da gravação, uma nova tentativa pode duplicar a partida, porque o servidor gera um `id_partida` novo a cada envio da tela.

### Ajuste 3: pular o voto com uma tecla

- **Antes:** para seguir do resultado para a identificação, o jogador precisava confirmar uma nota de 1 a 5 com Enter. A nota 3 já vinha marcada, e não havia tecla para pular. O servidor recusava partidas sem nota.
- **Depois:** um toque em Esc pula o voto e abre a identificação, sem perder a pontuação. O arquivo da partida não tem `avaliacao`, e o envio à API do G1 não tem `nota` nem `feedback`. ←/→ e Enter continuam servindo para votar. Se o Esc ficar pressionado, as repetições da tecla são ignoradas na identificação. Se uma nota for enviada, o servidor só aceita números inteiros de 1 a 5 e responde 400 para os outros valores.
- **Como verificar:** `src/pages/Resultado/controleResultado.ts`, `src/service/resultadoPartida.ts`, `server/utils/avaliacao.ts` e `server/services/envioResultadosService.ts`. Testes em `tests/pular-voto.test.ts` e `tests/controle-identificacao.test.ts`. No quiosque, termine uma partida, pressione Esc no resultado e salve na identificação. O arquivo da partida fica em `data/fila/`, `data/enviadas/` ou `data/rejeitadas/`, conforme a resposta da API. Confira que ele não tem `avaliacao`.
- **Limite:** a nota 3 continua marcada ao abrir a tela, então pressionar Enter sem escolher envia nota 3. Depois de 20 s sem teclas no resultado, o placar é descartado. O comentário opcional do RF-L07 não foi implementado.

## 3. Pendências

As pendências que ficaram fora da Entrega 4 estão no [backlog, seção 10](planejamento/backlog.md).
