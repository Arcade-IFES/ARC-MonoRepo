# Fliperama Local (Recreio Arcade, G3)

Aplicação web e servidor local do quiosque do Recreio Arcade. O fliperama sincroniza os jogos aprovados na Plataforma de Gestão (G1), executa cada jogo num iframe isolado, coleta placar e voto e reenvia os resultados quando a rede volta.

**Grupo:** G3, Fliperama Local.

**Integrantes:** César Augusto, João Victor, Matheus Fragoso e Maycon Silva.

Este diretório é `fliperama-local/` dentro do monorepo `Arcade-IFES/ARC-MonoRepo`. Os comandos abaixo rodam dentro dele.

## Documentação

- [Requisitos do G3](docs/planejamento/requisitos.md)
- [Arquitetura, roadmap e regras das entregas](docs/planejamento/arquitetura.md)
- [Backlog](docs/planejamento/backlog.md)
- [Referência da API de Gestão (G1)](docs/referencia/api-gestao-g1.md)
- [Preparação da máquina do pátio](docs/ambiente-demo.md)
- [Relatório de campo e ajustes da Entrega 4](docs/campo.md)
- [Instruções para agentes de IA](AGENTS.md) e [guia de contribuição](CONTRIBUTING.md)

Para abrir a documentação no MkDocs:

```sh
python -m pip install "mkdocs==1.6.1"
python -m mkdocs serve
python -m mkdocs build --strict   # gera site/ e falha se houver aviso
```

## Como subir e jogar

Requisitos: Node 24 e o monorepo clonado. O `npm ci` precisa de internet, e a primeira subida do servidor também, para baixar os jogos. O `npm run build` não precisa de internet depois do `npm ci`.

Para jogar, use o build servido pelo Fastify, que é o mesmo modo do quiosque. Dentro de `fliperama-local/`, num terminal Linux:

```bash
npm ci
npm run build
MODO_KIOSK=1 npm run server
```

Abra <http://localhost:3000>. Na primeira vez, o servidor baixa os jogos em segundo plano. Se o catálogo aparecer vazio, aguarde e recarregue a página. Para encerrar, use Ctrl+C. Sem `.env`, o servidor usa os padrões da tabela de configuração.

Na máquina do pátio, quem inicia tudo é o `scripts/kiosk.sh`, que também abre o Chromium em `--kiosk`. Ele exige uma sessão Xorg e o `xbindkeys`. Veja a [preparação da máquina](docs/ambiente-demo.md).

> **Limitação do modo de desenvolvimento:** num clone limpo, `npm run start:local` sobe o servidor e a interface, mas os jogos não abrem em <http://localhost:5173>. O frontend pede os arquivos em `/jogos/`, que o Vite serve de `public/jogos/`, e o servidor grava os pacotes em `data/jogos/`. O jogador volta ao catálogo com um aviso. Use esse modo para trabalhar na interface e o modo acima para jogar.

## Comandos principais

```bash
# Instalar dependências
npm ci

# Desenvolver a interface (Fastify :3000 + Vite :5173); os jogos não abrem, veja a limitação acima
npm run start:local

# Subir ambiente integrado (Postgres Docker + API G1 :4000 + Fliperama :3000 e :5173)
npm run start:integrado

# Subir os processos separadamente
npm run server          # Servidor Fastify na porta 3000 (carrega .env se existir)
npm run dev             # Frontend React/Vite na porta 5173

# Cadastrar os 5 jogos do fliperama no banco local da API G1
npm run seed:api-local

# Testes, lint e build
npm test                # Testes automatizados com node --test
npm run lint            # ESLint
npm run build           # Compila o frontend em dist/ (não precisa de internet)
```

`npm run start:local` cria o `.env` a partir de `.env.example` quando ele ainda não existe e sobe o servidor Fastify na porta `3000` e o frontend Vite na porta `5173`.

`npm run start:integrado` sobe o fliperama junto com a API da Plataforma de Gestão (`Portal-Web/api`) e o PostgreSQL no Docker. Ele espera o repositório `Portal-Web` clonado ao lado do `ARC-MonoRepo` (`../../Portal-Web` a partir de `fliperama-local/`), ou no caminho definido em `PORTAL_WEB_DIR`. O script aplica as migrations e o seed (`dev-estacao` e `dev-curador`), cadastra os cinco jogos do fliperama na tabela `jogos` do banco local (`npm run seed:api-local`) e inicia a API na porta `4000`. Os jogos também não abrem na porta 5173 nesse modo, pela limitação descrita acima.

## Configuração (`.env`)

Para criar o arquivo manualmente:

```dotenv
API_G1=http://localhost:4000
TOKEN_ESTACAO=dev-estacao
SYNC_INTERVAL_MS=300000
SYNC_TIMEOUT_MS=45000
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

Para conectar à API de Gestão em produção:

```dotenv
API_G1=https://recreio-arcade-api.onrender.com
TOKEN_ESTACAO=est_...
```

| Variável | Padrão | Finalidade |
| --- | --- | --- |
| `API_G1` | `http://localhost:4000` | URL base da API da Plataforma de Gestão (G1), sem `/api` no final |
| `TOKEN_ESTACAO` | `dev-estacao` | Token da estação (`est_...` em produção ou `dev-estacao` no seed local) |
| `SYNC_INTERVAL_MS` | `300000` | Intervalo da sincronização periódica, em ms |
| `SYNC_TIMEOUT_MS` | `45000` | Tempo limite das chamadas à API do G1, em ms |
| `MODO_OPERACAO` | `local` | `local`: quiosque físico com fila atômica; `web`: demonstração sem disco |
| `CORS_ORIGIN` | `http://localhost:5173` | Origem liberada no CORS |
| `PORT` | `3000` | Porta do servidor Fastify |
| `MODO_KIOSK` | vazio | Com `1`, o Fastify serve `dist/` e os jogos em `/jogos/`, só em `127.0.0.1`. O `kiosk.sh` define esse valor |
| `VITE_API_URL` | `http://localhost:3000` | URL do servidor Fastify chamada pelo React |

A lista de apelidos bloqueados fica em `config.json`, na chave `palavrasBloqueadas`.

## Sincronização do catálogo

Na inicialização do servidor, a cada `SYNC_INTERVAL_MS` ou ao receber `POST /sincronizar`, o fliperama consulta `GET /api/jogos` no endereço configurado em `API_G1`.

Para cada jogo aprovado que a API retorna, o servidor compara o `sha256` com o registrado em `data/catalogo.json`. Se o pacote já estiver em `data/jogos/<id>/` com o mesmo hash, o fliperama reutiliza os arquivos locais sem baixar o zip de novo. Quando o pacote é novo ou mudou de hash, o servidor baixa o `.zip` em `pacote_url`, confere o SHA-256, extrai os arquivos em `data/jogos/<id>/` e embute o `questoes.json` dentro do `index.html`, já que o iframe com `sandbox="allow-scripts"` tem origem opaca e bloqueia `fetch('questoes.json')` por CORS.

Depois de processar a lista da API, o sincronizador inclui os cinco jogos de fallback definidos em `server/services/sincronizacaoService.ts` (`orbita-do-saber`, `logica-em-dungeon`, `corrida-contra-o-sino`, `estrelas-da-ciencia` e `encaixe-cientifico`), baixados do GitHub na primeira sincronização, e salva `data/catalogo.json` por escrita atômica. Se a API e a internet estiverem fora do ar, o servidor mantém o catálogo já salvo em disco. Se o hash de um pacote da API divergir ou o download dele falhar, a sincronização é interrompida e o catálogo anterior continua em uso.

## Como é uma partida

1. **Atração e catálogo:** qualquer tecla abre o catálogo. ←/→ escolhem o jogo, Enter abre e Esc volta à atração. Depois de 60 s sem teclas no catálogo, a atração volta.
2. **Jogo:** Esc ou o botão `SAIR DO JOGO [ESC]` voltam ao catálogo sem registrar placar. Com o foco dentro do jogo, o Esc fica com o jogo e não chega ao fliperama.
3. **Tempo limite:** o fliperama fecha o jogo que não carrega em 15 s ou a partida que passa de 5 min sem placar. O jogador volta ao catálogo com um aviso, e nenhum placar é registrado. Se o servidor responder que o arquivo do jogo não existe, a volta acontece antes dos 15 s.
4. **Voto opcional:** ←/→ escolhem a nota de 1 a 5, e Enter confirma. A nota 3 já vem marcada. Esc pula o voto sem atribuir nota. Depois de 20 s sem teclas nessa tela, o fliperama volta à atração e **descarta o placar**.
5. **Identificação:** o foco começa no apelido. ↑/↓ mudam de campo e Enter confirma. **Esc salva a partida como `ANON`**, com o voto, se houver, e volta à atração. Isso vale também enquanto aparece `VERIFICANDO...`. Se o envio ao servidor local falhar, a tela avisa e mostra `VOLTAR SEM SALVAR`. Essa tela não tem tempo limite de inatividade.

### Regras de matrícula e apelido

| Campo | Na tela | No servidor (`POST /resultados`) |
| --- | --- | --- |
| Matrícula | Opcional. Aceita só números, até 12. Com apelido preenchido e diferente de `ANON`, precisa ter 12 ou ficar vazia. Com apelido vazio ou `ANON`, qualquer matrícula, mesmo incompleta, é descartada sem aviso | Vazia ou com 12 números. Com `ANON`, qualquer texto é aceito e descartado |
| Apelido | 1 a 9 caracteres de `A-Z` e `0-9`, convertidos para maiúsculas. Vazio vira `ANON` | A mesma regra. Um texto só com espaços também vira `ANON` |
| Apelido ofensivo | Bloqueado se contiver um termo da lista. Trocas como `M3RDA` não são detectadas | Verificado de novo. Responde 400 |

A matrícula é validada só pelo formato. O fliperama não confere se ela existe.

### Log de sessão

Cada abandono ou tempo esgotado gera uma linha em `data/logs/sessao-AAAA-MM-DD.jsonl`, com `motivo` (`abandono`, `timeout_carregamento` ou `timeout_partida`), `jogoId` e `horario`. O nome do arquivo usa a data local, e o `horario` é gerado pelo servidor em UTC. O frontend envia o evento a `POST /logs` e não espera a resposta. Início e fim de partida, sincronização e falhas de envio não entram nesse log.

## Como o placar entra no ranking

1. O jogador escolhe um jogo. Ao fim da partida, o jogo envia uma única mensagem para a janela do fliperama (`type: 'PLACAR'` com `payload: { pontos }`, ou o formato antigo `type: 'GAME_OVER'` com `payload: { score }`):

   ```js
   window.parent.postMessage({
     type: 'PLACAR',
     jogo: 'id-do-jogo',
     payload: { pontos: pontuacaoFinal }
   }, '*')
   ```

2. O fliperama aceita a mensagem somente quando ela vem do `contentWindow` do iframe ativo e traz o identificador do jogo aberto. A interface mostra a pontuação e oferece uma nota de 1 a 5, selecionada com ←/→ e confirmada com Enter. Esc pula o voto com um único pressionamento, sem atribuir nota. Nos dois caminhos, a tela seguinte solicita matrícula e apelido, preservando a pontuação.
3. `POST /resultados` grava a partida em `data/fila/<id>.json` e dispara uma tentativa imediata de envio em segundo plano. Uma rotina periódica repete a tentativa para os arquivos que continuarem pendentes, com espera progressiva (5 s, 15 s, 1 min, 5 min).
4. O servidor envia `POST /api/placares` para `API_G1` com o cabeçalho `Authorization: Bearer <TOKEN_ESTACAO>` e um JSON com `id_partida`, `jogo`, `jogo_id`, `jogador`, `pontos` e `jogado_em`. Se houve voto, inclui também `feedback: { nota }` e `nota`; ao pular, o registro local omite `avaliacao` e o envio omite `feedback` e `nota`. Quando a API responde `201` (nova partida) ou `200` (`duplicada: true`), o servidor move o arquivo de `data/fila/` para `data/enviadas/`. Respostas definitivas (`400`, `404`, `409`) movem o arquivo para `data/rejeitadas/` com o motivo. A matrícula fica apenas no arquivo local e não segue para a API.

O catálogo local usa os identificadores dos cinco jogos de fallback, além dos jogos aprovados vindos da API (como `quiz-invaders` no seed local). No envio, o servidor converte partidas antigas que ainda tenham os IDs numéricos 1, 2 e 3.

Depois da partida, com voto ou após pulá-lo, o botão `JOGAR SEM IDENTIFICAÇÃO` ou a tecla Esc salvam a pontuação e o voto, se informado, com apelido `ANON` e matrícula vazia e voltam para a tela inicial. `Corrida-Contra-o-Sino` (com `GAME_OVER`), `Estrelas da Ciência` e `Encaixe Científico` (com `PLACAR`) já enviam o placar por conta própria. Na sincronização, o fliperama altera apenas as cópias locais de `Orbita-do-Saber` e `-Logic-Dungeon-` para emitirem `PLACAR` com `payload.pontos` sem pedir nome dentro do jogo, sem mexer nos repositórios das equipes.

## Persistência em disco (`data/`)

A pasta `data/` é criada pelo servidor em tempo de execução e não é versionada.

- `data/catalogo.json`: união do catálogo sincronizado da API de Gestão (com `If-None-Match` e limpeza de jogos removidos da API) e do fallback local.
- `data/jogos/<id>/`: pacotes descompactados.
- `data/partidas.jsonl`: histórico local append-only de todas as partidas concluídas (sem matrícula).
- `data/ranking-oficial.json`: cópia em cache do ranking oficial da API, combinada com `partidas.jsonl` e servida em `GET /ranking/:jogoId`.
- `data/fila/`, `data/enviadas/` e `data/rejeitadas/`: fila de reenvio, placares confirmados e respostas definitivas isoladas. Nada devolve os arquivos de `data/rejeitadas/` à fila.
- `data/logs/sessao-AAAA-MM-DD.jsonl`: log de sessão (append-only).

## Demonstração web

A demonstração pública em <https://fliperama-local.vercel.app/> continua publicada a partir do repositório anterior do grupo, [`nribjoaovictor/Fliperama-`](https://github.com/nribjoaovictor/Fliperama-), com o frontend na Vercel e o servidor no Render com `MODO_OPERACAO=web`. Nesse modo o servidor valida os placares e só registra o resultado no log, sem gravar em disco.

O suporte a `MODO_OPERACAO=web` continua no código deste diretório, mas o deploy na nuvem não é feito a partir do monorepo.
