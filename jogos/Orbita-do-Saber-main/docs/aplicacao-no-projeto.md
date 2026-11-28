# Aplicação no projeto — feature `001-orbita-do-saber`

**Funcionalidade escolhida:** a feature inteira do Órbita do Saber (`specs/001-orbita-do-saber/`), com foco na prova (rodada de perguntas), na pausa e no banco de questões.

**Como foi feito:** primeiro escrevemos a constituição, a spec, o plano e as tasks **a partir do README e da constituição do G4**, não do código. Depois revisamos `tasks.md` e `index.html` com o Caveman (`full` e `/caveman-review`), seguindo o [Guia Spec-Kit + Caveman do Grupo](guia-speckit-caveman.md). As revisões completas estão na [Tarefa 3](revisao-ciclo-speckit.md) e no [relatório da Tarefa 5](relatorio-fluxo-feature.md).

## Correções aplicadas

Cada linha virou um commit separado na branch `002-orbita-speckit-caveman`.

| Achado da revisão (linha na 1.1.6) | Correção aplicada | Onde | Task |
|---|---|---|---|
| Sem testes automáticos da lógica | Autoteste `index.html#teste`, criado antes das correções | `index.html` (seção 7) | T040 |
| `index.html:257` — banco exigia exatamente 100 questões e não conferia `fonte` | `validarQuestao` e `prepararBanco`: descarta as inválidas, lista os `id`s no console, libera com ≥ 20 | `index.html` (seção 1) | T014 |
| `index.html:1230` — `setTimeout` fechava a prova durante a pausa | Fechamento contado em passos (`contarFechamento`) | `index.html` (`passoBonus`) | T018 |
| `index.html:719` — explicação espremida numa linha do canvas por ~2 s | Explicação na faixa HTML e intro de 4 s (`mostrarExplicacao`) | `index.html` (`fecharBonus`, `passo`) | T020 |
| `index.html:1319` — alternativa longa espremida no asteroide | Até duas linhas, fonte mínima de 11 px (`ajustarTexto`) | `index.html` (desenho) | T021 |
| `index.html:746` — "Fora do top 10" com ranking incompleto | `entraNoRanking`; revisão de erros com `textContent` | `index.html` (`fim`) | T045 |
| README contra a spec (exemplo de questão, 12 caracteres, bônus multiplicado) | README reescrito nesses pontos, mais `#teste` e "Para quem desenvolve" | `README.md` | T046 |
| Tasks corrigidas fora de ordem e sem registro | Phase 11 (Convergence) no `tasks.md`, tasks marcadas conforme o código | `tasks.md` | — |

## Validação

- `index.html#teste` no Chrome headless: **10 de 10 testes "ok"** (eram 0; o jogo não tinha autoteste). Inclui as 400 alternativas do banco cabendo no asteroide.
- Roteiro no Chrome headless (Playwright), antes e depois:

| Cenário | Versão 1.1.6 | Depois |
|---|---|---|
| Acertar um asteroide e pausar em 50 ms | `estado` = `jogo` com "Pausado" na tela; a prova some | `estado` = `pausa`; a prova continua aberta |
| Faixa logo depois de errar | "ONDA 2 · 24 alvos…" | "RESPOSTA · Era <resposta>. <explicação>" |
| Faixa 3 s depois de errar | — | Explicação ainda na tela |
| Faixa quando o combate começa | — | Volta "ONDA 2 · 24 alvos…" |
| Banco com 101 questões, uma sem `fonte` | "ERRO" (não tinha exatamente 100) | "100 questões sobre mulheres carregadas" |
| Abrir com duplo clique (`file://`) | "ERRO" e botão desativado | Igual (desvio D-2, esperado) |

- Evidência visual: `specs/001-orbita-do-saber/evidencias/prova-duas-linhas.png`.
- **Ainda não validado:** som e música ouvidos por uma pessoa (cenário F), partida num celular real (G) e release no GitHub (I). A T041 continua aberta e bloqueia o merge.

## Não aplicado

- **`game.json` com `versao` 1.0.0** (T047): fica para o contrato de integração com o Recreio Arcade, junto com teclas canônicas, persistência pelo SDK e fonte sem CDN.
- **Pausa no celular** e **pausa automática ao sair da janela**: a spec não pede (só o Snake pede). Se o grupo quiser, a mudança volta para a spec primeiro.
- **SC-001** (começar em menos de 10 s sem ler o README): depende de teste em sala.

## Como a abordagem melhorou o processo

- **Achamos bugs que ninguém tinha visto.** Os cinco bugs estavam em regras de tempo, leitura e contagem, e nenhum quebrava o jogo de forma óbvia. A revisão `arquivo:linha` contra a spec chegou neles.
- **Escrever a spec a partir do README foi decisivo.** Uma spec copiada do código teria transformado os bugs em requisitos ("o banco tem exatamente 100 questões").
- **Teste antes da correção.** Com o `#teste` criado primeiro, cada commit de correção trouxe sua verificação, e o número de testes "ok" cresceu de 5 para 10.
- **Artefatos e código voltaram a bater.** README, tasks e spec agora dizem a mesma coisa, e toda correção tem uma task.
