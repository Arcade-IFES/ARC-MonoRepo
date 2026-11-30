# Relatório de campo (RE-20)

## 1. Situação do teste no pátio

**O teste de campo no pátio não foi realizado.** Ele estava previsto para o período de 06/10 a 16/10/2026 (veja a [arquitetura, seção 8.1](planejamento/arquitetura.md#81-cronograma)).

**Motivo:** pendente de confirmação pelo G3. O motivo não está registrado no repositório nem nas issues do Multica.

Sem o teste, este relatório não apresenta dados de uso no pátio. Os três ajustes abaixo não vieram de jogadores: eles corrigem defeitos e pendências que o próprio grupo encontrou.

As verificações na máquina física também estão pendentes. A lista está em [Preparação da máquina do pátio, seção 9](ambiente-demo.md).

## 2. Os três ajustes

São as três issues da Entrega 4 com origem em RE-20. A FLIP-2 também atende à RE-21.

| Ajuste | Origem | RF | Issue | PR | Responsável |
| --- | --- | --- | --- | --- | --- |
| 1. Saída do jogo e tempo limite | Defeito conhecido e pendência das entregas anteriores | RF-L10, RF-L11, RF-L22 e RF-L24 (e RNF-L08) | FLIP-2 | [#4](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/4) e [#5](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/5) | César Augusto |
| 2. Foco no apelido e bloqueio de termos ofensivos | Pendência levantada na revisão da Entrega 3 | RF-L04 e RF-L26 | FLIP-4 | [#13](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/13) | Maycon Silva |
| 3. Esc na identificação salva como `ANON` | Defeito encontrado na revisão do PR #13 | RF-L04 e RF-L11 | FLIP-6 | [#19](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/19) | Maycon Silva |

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

### Ajuste 3: Esc na identificação salva como `ANON`

- **Antes:** Esc na identificação descartava a pontuação e o voto, embora a tela dissesse que eles seriam salvos.
- **Depois:** Esc salva a partida como `ANON`, com o voto, se houver, e só volta à atração depois da resposta do servidor local. Isso vale também durante `VERIFICANDO...`. Se o envio falhar, a tela avisa e mostra `VOLTAR SEM SALVAR`. Segurar a tecla não abre o catálogo.
- **Como verificar:** `src/pages/Identificacao/controleIdentificacao.ts` e `src/pages/Atracao/controleAtracao.ts`. Testes em `tests/controle-identificacao.test.ts` e `tests/atracao.test.ts`. No quiosque, termine uma partida, vote, pressione Esc na identificação e confira a última linha de `data/partidas.jsonl`.
- **Limite:** se a resposta se perder depois da gravação, uma nova tentativa pode duplicar a partida, porque o servidor gera um `id_partida` novo a cada envio da tela.

## 3. Pendências

As pendências que ficaram fora da Entrega 4 estão no [backlog, seção 10](planejamento/backlog.md).
