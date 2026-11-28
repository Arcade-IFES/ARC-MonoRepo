# AGENTS.md — Instruções para agentes de IA (G3, Fliperama Local)

## 1. Visão geral

O **Fliperama Local (G3)** é a estação física do Recreio Arcade. Ele:

- executa jogos web dentro de iframes num quiosque local;
- coleta o placar e o voto ao fim de cada partida;
- sincroniza os placares com a **Plataforma de Gestão (G1)**.

É um projeto acadêmico da disciplina de Extensão do curso de Sistemas de Informação do IFES. As regras de cada entrega estão em [`docs/planejamento/arquitetura.md`](docs/planejamento/arquitetura.md), seção 8.

## 2. Onde o G3 vive no monorepo

Este diretório é `fliperama-local/` dentro de `Arcade-IFES/ARC-MonoRepo`. Todos os caminhos deste arquivo são relativos a ele.

```text
ARC-MonoRepo/
├── contratos/          # compartilhado entre os quatro grupos (não alterar, ver seção 6)
├── jogos/              # G4
└── fliperama-local/    # G3: único diretório que os agentes do G3 podem modificar
    ├── src/            #   frontend React + Vite
    ├── server/         #   servidor local Fastify
    ├── tests/          #   testes com node --test
    ├── scripts/        #   scripts de ambiente
    ├── public/         #   assets estáticos
    └── docs/           #   planejamento e referências
```

Os comandos `npm` rodam dentro de `fliperama-local/`.

## 3. Contexto obrigatório antes de qualquer tarefa

Antes de escrever código ou abrir PR, leia:

1. [`docs/planejamento/requisitos.md`](docs/planejamento/requisitos.md): requisitos RF-L01 a RF-L26 e RNF-L01 a RNF-L10, restrições da máquina, contrato de mensagens com o jogo e telas.
2. [`docs/planejamento/`](docs/planejamento/): backlog, features fim a fim, DSM e arquitetura. É a **fonte de verdade** para decisões internas do G3.
3. [`docs/referencia/api-gestao-g1.md`](docs/referencia/api-gestao-g1.md): endpoints da API do G1 que o fliperama consome.
4. A issue que você recebeu: requisito de origem (`RE-20`, `RE-21` ou `RE-22`), critérios em Gherkin e o que está fora do escopo.

## 4. Princípios não negociáveis

1. **Offline primeiro.** Jogar, navegar e registrar placar nunca dependem de internet ou da API do G1. A sincronização roda em segundo plano, sem bloquear o jogador.
2. **Placar idempotente.** Cada partida recebe um `id_partida` (UUID) e um horário ISO 8601 ao terminar. Reenvios por falha de rede, timeout ou reinício nunca duplicam o placar no servidor.
3. **Gravação atômica.** Todo estado em disco (fila, catálogo, configuração) é gravado em arquivo temporário e depois renomeado. Um corte de energia não pode deixar arquivo corrompido ou vazio.
4. **Jogo isolado no iframe.** O jogo roda em `<iframe sandbox="allow-scripts">`, sem `allow-same-origin`, pop-ups ou navegação no topo. A comunicação é só por `postMessage`, validando `event.source`, o identificador do jogo e o formato da mensagem.
5. **Testes com `node --test`.** Sem bibliotecas pesadas de teste. Comportamento de tela que não dá para testar assim (foco, teclas, timers) fica em funções puras testáveis, e o restante vai para o checklist manual da issue.
6. **Frontend e backend separados.** O React cuida de telas, navegação e do iframe. O Fastify é o único que acessa disco e rede externa.
7. **Erros em linguagem de jogador.** Nenhuma falha resulta em tela branca ou travada. A mensagem é em português, sem termo técnico, e sempre há como voltar ao catálogo.
8. **Não invente funcionalidade.** Tudo precisa ser rastreável a `docs/planejamento/`. Se o requisito não estiver documentado, diga isso na issue em vez de presumir.

## 5. Restrições da máquina do quiosque

Valem para todo código em `fliperama-local/`:

- Linux com **4 GB de RAM** no total. Orçamento: processo Node em até ~100 MB, Chromium ~400 MB e jogo até 400 MB.
- **Chromium em `--kiosk`**, sem Electron e sem plugins.
- Resolução mínima **1024×768, proporção 4:3**, legível a 2 metros.
- **Só teclado** (setas e Enter), sem mouse. O foco visual sempre fica visível.
- **Contrato de mensagens G3/G4:** `ARCADE_INIT` e `ARCADE_MUDO` do fliperama para o jogo, e `PLACAR` do jogo para o fliperama (detalhes em `docs/planejamento/requisitos.md`, seção 6).

## 6. Limites dos agentes (squad do G3 no Multica)

| Papel | Faz | Não faz |
| --- | --- | --- |
| **Lead** | Recebe a issue, recorta o trabalho e encaminha ao Engineer responsável | Editar código; fazer merge sem aprovação de uma pessoa do grupo |
| **Engineer** | Implementa e abre o PR com o ID da issue (`ARC-...`) no título | Mexer em arquivos fora de `fliperama-local/` |
| **Reviewer** | Revisa o diff contra os critérios em Gherkin da issue, apontando arquivo e linha | Modificar código |

Regras que valem para todos:

- **`contratos/` não muda por issue de um único grupo.** Se a tarefa exigir mudança de contrato, pare e pergunte na issue.
- **Todo merge é feito por uma pessoa do grupo**, depois de ler o PR.
- Todo PR traz colada a saída de `npm test && npm run lint && npm run build`. Não há CI do G3 no monorepo.
- Não rode o Spec-Kit aqui. Os scripts dele usam a raiz do git (`ARC-MonoRepo/`) e criariam arquivos fora de `fliperama-local/`.

## 7. Git e convenções

- Branches `feature/<nome>` ou `fix/<nome>`, criadas a partir de `main` do monorepo.
- PR para `main` do `Arcade-IFES/ARC-MonoRepo`. Nunca commit direto na `main`.
- Conventional Commits em português: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
- O commit sai com o `git config user.name` e `user.email` de quem é dono do runtime. Não altere essa configuração.

Detalhes em [`CONTRIBUTING.md`](CONTRIBUTING.md).

## 8. Stack

- Frontend: React + Vite (TypeScript).
- Servidor local: Fastify (TypeScript, executado com `tsx`).
- Testes: `node --import tsx --test tests/*.test.ts` (`npm test`).
- Lint: ESLint com plugins React (`npm run lint`).
- Build: `tsc -b && vite build` (`npm run build`), sem precisar de internet.
