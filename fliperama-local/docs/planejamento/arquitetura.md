# Arquitetura e roadmap de desenvolvimento: Fliperama Local (G3)

Estrutura técnica e cronograma de implementação da estação local do Recreio Arcade (Grupo 03). O documento descreve os componentes do quiosque, os fluxos de comunicação, as dependências de implementação, o planejamento das quatro entregas do semestre (E1 a E4) e o escopo da Sprint 1.

## 1. Visão geral e diretrizes técnicas

A estação do fliperama roda em um computador instalado no pátio do IFES. Os alunos jogam títulos desenvolvidos pela turma (G4), enquanto a máquina registra as pontuações e recebe avaliações sem precisar de operador ou conexão contínua com a internet.

```text
                      +------------------------------------------+
                      |   Plataforma de Gestão Central (G1)      |
                      |   (Catálogo oficial, pacotes, placares)  |
                      +------------------------------------------+
                                           ▲
                            HTTPS (Sync catálogo / Envio placar)
                                           ▼
+---------------------------------------------------------------------------------+
| QUIOSQUE FÍSICO DO PÁTIO (G3: Linux 4 GB RAM, 200 GB HD, Monitor 4:3, Teclado)  |
|                                                                                 |
|  +------------------------+                 +--------------------------------+  |
|  | Frontend React + Vite  | ◄-- HTTP/IPC -► | Servidor Local Fastify         |  |
|  | (Kiosk 1024×768,       |                 | (Node.js, static server, sync, |  |
|  |  navegação só teclado) |                 |  fila e reenvio de placares)   |  |
|  +------------------------+                 +--------------------------------+  |
|              ▲                                               ▲                  |
|  postMessage | (ARCADE_INIT, PLACAR)                         | fs (atômico)     |
|              ▼                                               ▼                  |
|  +------------------------+                 +--------------------------------+  |
|  | Runner Iframe Sandbox  | ◄-- Assets ---- | Sistema de Arquivos Local      |  |
|  | (allow-scripts isolado)|                 | (data/)                        |  |
|  +------------------------+                 +--------------------------------+  |
+---------------------------------------------------------------------------------+
```

### Diretrizes de arquitetura

- Operação offline por padrão (RF-L02): o quiosque inicializa, navega pelo catálogo, executa partidas e armazena resultados mesmo sem internet. A rede é usada apenas para sincronizar pacotes e descarregar placares pendentes.
- Isolamento dos jogos (RF-L05, RNF-L06): cada jogo roda dentro de `<iframe sandbox="allow-scripts">` sem `allow-same-origin`. O código do jogo não acessa cookies, armazenamento local nem o sistema de arquivos do quiosque.
- Tolerância a falhas elétricas (RF-L15, RNF-L04): o computador pode ser desligado puxando o cabo da tomada. Arquivos de estado usam gravação em arquivo temporário com renomeação atômica (`fs.rename`), e o registro de partidas usa formato append-only (`.jsonl`).
- Idempotência no envio de placares (RF-L08): cada partida recebe um UUID (`id_partida`) ao terminar. Repetições de envio da fila para a API usam o mesmo UUID e não duplicam pontuações. A exceção está antes da fila: se a resposta de `POST /resultados` se perder, um novo envio da tela gera outro `id_partida` e pode duplicar a partida ([backlog](backlog.md), seção 10).
- Uso exclusivo por teclado em tela 4:3 (RF-L11, RF-L12, RF-L14): toda a navegação funciona com setas e Enter, sem mouse. O layout foi feito para 1024×768. A leitura a dois metros sob a luz do pátio ainda precisa ser validada na estação.

### Restrições da máquina e orçamento de recursos

| Recurso | Limite físico | Uso estimado | Observação técnica |
| --- | --- | --- | --- |
| Sistema operacional | Linux (distribuição enxuta) | ~700 MB RAM | Sistema base com gerenciador de janelas leve. |
| Navegador quiosque | Chromium com `--kiosk` | ~400 MB RAM | Janela travada em tela cheia sem barras nem atalhos do sistema. |
| Servidor Fastify | Node.js local | ~100 MB RAM (RNF-L03) | Atende requisições locais e executa rotinas de sincronização em segundo plano. |
| Aba do jogo (iframe) | Webview isolada | ≤ 400 MB RAM | Teto de memória definido para os jogos desenvolvidos pela turma (RJ-03). |
| Folga disponível | 4 GB RAM total | ~2.400 MB livres | Margem de memória para evitar uso de swap durante o uso contínuo. |
| Armazenamento | 200 GB HD | ~10 GB ocupados | Espaço para catálogo, arquivos descompactados e logs. |
| Dispositivos de entrada | Teclado comum de PC | Sem mouse | Foco visual fixo nos botões e cartões da tela. |

## 2. Componentes centrais do sistema

A arquitetura do fliperama local é organizada em quatro componentes centrais:

```mermaid
graph TD
    subgraph Frontend["Frontend do Quiosque (React + Vite)"]
        UI_State["Máquina de Estados da Sessão"]
        UI_Nav["Controle de Teclado & Foco"]
        UI_Views["Views: Atração, Apelido, Painel, Fim"]
        UI_Timeout["Supervisor de Inatividade"]
    end

    subgraph Backend["Servidor Local (Fastify + TypeScript)"]
        API_Routes["Rotas Locais (/health, /jogos, /resultados, /logs)"]
        Static_Server["Servidor Estático (/arquivos-jogos/)"]
        Sync_Worker["Worker de Sincronização"]
        Queue_Worker["Worker de Fila & Reenvio Offline"]
    end

    subgraph Storage["Sistema de Arquivos (data/)"]
        FS_Games["jogos/<id>/"]
        FS_State["catalogo.json, ranking-oficial.json"]
        FS_Queue["fila/<id>.json & enviadas/<id>.json"]
        FS_Logs["partidas.jsonl & logs/sessao-*.jsonl"]
    end

    subgraph Runner["Runner e SDK do Jogo (G3 ↔ G4)"]
        Iframe_Box["iframe sandbox='allow-scripts'"]
        Msg_Bridge["Bridge postMessage (INIT, PLACAR)"]
        Game_Timer["Timeout de Carga e Partida (15s / 5min)"]
    end

    UI_Views --> UI_State
    UI_Nav --> UI_Views
    UI_Timeout --> UI_State
    UI_Views -- "fetch HTTP local" --> API_Routes
    UI_Views -- "monta/desmonta" --> Iframe_Box
    Msg_Bridge <--> Iframe_Box
    Msg_Bridge --> UI_Views

    API_Routes --> FS_State
    API_Routes --> FS_Queue
    API_Routes --> FS_Logs
    Static_Server --> FS_Games
    Sync_Worker --> FS_Games
    Sync_Worker --> FS_State
    Queue_Worker --> FS_Queue
    Queue_Worker --> FS_Logs
```

### 2.1. Frontend do quiosque (React + Vite)

Aplicação em React com TypeScript empacotada com Vite para rodar em tela cheia no quiosque:

- Máquina de estados: a interface transita diretamente entre estados em memória sem usar rotas de URL convencionais:
  $$\text{ATRAÇÃO} \longrightarrow \text{PAINEL} \longrightarrow \text{EM\_JOGO} \longrightarrow \text{RESULTADO (VOTAÇÃO)} \longrightarrow \text{IDENTIFICAÇÃO} \longrightarrow \text{ATRAÇÃO}$$
- Navegação por teclado (RF-L11): gerencia o foco com as setas do teclado, confirma com Enter e volta com Escape, mantendo um elemento visualmente ativo o tempo todo.
- Resolução e contraste (RF-L14): layout ajustado para 1024×768 (proporção 4:3) com contraste alto. A leitura a dois metros ainda precisa ser validada na estação.
- Retorno por inatividade (RF-L09): volta para a tela de atração e limpa dados transitórios após 60 segundos sem entrada no catálogo ou 20 segundos na tela de resultado. No resultado, o placar ainda não enviado é descartado. A identificação não tem tempo limite.
- Identificação do jogador (RF-L04, RF-L26): coleta matrícula institucional de 12 dígitos e apelido de até 9 caracteres (`A-Z`, `0-9`). O sistema preenche `ANON` se o apelido ficar vazio e barra termos da lista de bloqueio. A identificação ocorre ao término da partida para não gerar atrito na entrada do jogo.

### 2.2. Servidor local (Fastify + TypeScript)

Processo em Node.js rodando localmente na porta 3000 para atender o frontend e isolar a integração externa:

- Servidor HTTP: consome cerca de 100 MB de RAM e expõe as rotas consumidas pelo navegador local.
- Arquivos estáticos: usa `@fastify/static` para servir os jogos descompactados a partir de `data/jogos/` na rota `/arquivos-jogos/`. Com `MODO_KIOSK=1`, também serve `dist/` na raiz e os jogos em `/jogos/`, que é o caminho usado pelo frontend.
- Rotas da API local:
  - `GET /health`: retorna o status, o modo de operação e o nome do sistema.
  - `GET /jogos`: entrega a lista de jogos disponíveis a partir de `catalogo.json`.
  - `POST /sincronizar`: dispara a atualização do catálogo com a API de gestão.
  - `POST /resultados`: recebe os dados da partida concluída, enfileira para envio e grava no histórico.
  - `POST /logs`: acrescenta abandono ou tempo esgotado ao log de sessão.
  - `GET /ranking/:jogoId`: combina o ranking oficial em cache com o histórico local.
  - `GET /configuracao/apelidos-bloqueados`: entrega a lista de termos de `config.json`.
- Proteção de credenciais (RF-L20, RNF-L06): o token da estação (`est_...`) fica guardado nas configurações do servidor. O navegador e os jogos em iframe não têm acesso à chave.
- Rotina de reenvio (RF-L08): tarefa periódica em segundo plano que lê os placares pendentes no disco e tenta o envio com espera progressiva.

### 2.3. Sistema de arquivos e persistência local

A persistência em tempo de execução fica em `data/`, dentro de `fliperama-local/`. O `.env` guarda a URL da API, o token e os intervalos, e o `config.json` guarda os apelidos bloqueados. Os dois ficam na raiz de `fliperama-local/`.

```text
data/
├── catalogo.json                   # Jogos disponíveis, versões e hashes SHA-256
├── ranking-oficial.json            # Cache do ranking oficial
├── partidas.jsonl                  # Histórico local de partidas (append-only)
├── fila/                           # Placares aguardando envio
├── enviadas/                       # Placares confirmados pela API
├── rejeitadas/                     # Respostas definitivas (400, 404 e 409), com o motivo
├── jogos/                          # Pacotes descompactados
│   ├── <id>/                       #   jogos da API
│   └── <repositorio>-main/         #   jogos de fallback do GitHub
└── logs/
    └── sessao-AAAA-MM-DD.jsonl     # Abandonos e tempos esgotados
```

#### Integridade e tolerância a desligamento

1. Escrita atômica: arquivos de configuração e estado (`catalogo.json`, `ranking-oficial.json` e os itens de `fila/`) são gravados primeiro com nome temporário (`.tmp`) e renomeados com `fs.rename`. Isso evita arquivos corrompidos se a energia cair durante a escrita.
2. Histórico append-only: novas partidas entram ao final de `partidas.jsonl`. Uma queda de energia pode no máximo corromper a última linha, preservando o restante do histórico intacto.
3. Fila com dois diretórios: cada partida pendente é salva em `fila/<id_partida>.json`. Quando a API de gestão confirma o recebimento (`201` ou `200`), o servidor move o arquivo para `enviadas/<id_partida>.json`.

### 2.4. Runner em iframe e SDK do jogo (G3 e G4)

Módulo responsável por carregar os jogos desenvolvidos por outros grupos:

- Sandbox restrito (RF-L05, RNF-L06):

  ```html
  <iframe
    src="/jogos/quiz-invaders/index.html"
    sandbox="allow-scripts"
    title="Quiz Invaders"
  />
  ```

  Sem o parâmetro `allow-same-origin`, o navegador atribui uma origem nula ao iframe, impedindo que o código do jogo acesse o armazenamento local, cookies ou outras rotas do quiosque.
- Mensagens por `postMessage` (RF-L06, RF-L16, RF-L23):
  - `ARCADE_INIT` (fliperama para o jogo): após o evento de carregamento do iframe ativo, envia uma única mensagem `{ type: "ARCADE_INIT", mudo: false, recordes: [] }`, sem matrícula ou apelido.
  - `ARCADE_MUDO` (fliperama para o jogo): previsto no contrato, ainda não enviado pelo fliperama (RF-L23 não implementado).
  - `PLACAR` (jogo para o fliperama): enviado ao final da partida com pontos, duração, acertos, erros e tema.
- Validação de mensagens no sandbox: o iframe usa somente `sandbox="allow-scripts"`, sem `allow-same-origin`, pop-ups ou navegação superior. Como a origem resultante é opaca e serializada como `"null"`, esse valor não é usado como autenticação. A plataforma exige `event.source === iframe.contentWindow`, `event.data.jogo` igual ao jogo ativo e valida o tipo e a pontuação (`PLACAR.payload.pontos` ou `GAME_OVER.payload.score`, finita e não negativa).
- Limites de tempo (RF-L22): se o jogo demorar mais de 15 segundos para abrir ou a partida passar de 5 minutos, a plataforma encerra a execução, registra o motivo em log e retorna ao painel.
- Liberação de memória (RF-L10, RNF-L03): ao encerrar a partida, a aplicação remove os ouvintes de evento, altera o `src` do iframe para `about:blank` e remove o elemento do DOM para que o navegador libere a memória da aba.

## 3. Fluxos de dados e comunicação entre módulos

### 3.1. Sincronização de jogos e cache local

A sincronização busca jogos novos ou atualizados na API de gestão e atualiza a pasta local:

```mermaid
sequenceDiagram
    autonumber
    participant Worker as Fastify Sync Worker
    participant API_G1 as Plataforma de Gestão (G1)
    participant Disk as Disco (data/)
    participant UI as Frontend React

    Note over Worker,API_G1: Acionado no boot ou a cada intervalo configurado
    Worker->>API_G1: GET /api/jogos (Catálogo público)
    API_G1-->>Worker: 200 OK [ { id, nome, versao, sha256, pacote_url }, ... ]
    Worker->>Disk: Ler catalogo.json local

    loop Para cada jogo aprovado
        alt sha256 remoto == sha256 local
            Note over Worker: Jogo atualizado. Pula download.
        else sha256 divergente ou inexistente
            Worker->>API_G1: GET /api/jogos/{id}/pacote (Header: If-None-Match: "sha256_local")
            alt 304 Not Modified
                Note over Worker: Conteúdo inalterado.
            else 200 OK (Arquivo ZIP + Header X-Sha256)
                Worker->>Worker: Calcular SHA-256 do arquivo baixado
                alt SHA-256 válido
                    Worker->>Disk: Extrair ZIP em pasta temporária e trocar data/jogos/<id>/
                else Hash divergente
                    Note over Worker,Disk: Não extrai o pacote. Mantém a versão em disco, se houver, e segue para o próximo jogo.
                end
            end
        end
    end

    Note over Worker,Disk: A falha de um pacote não interrompe os outros jogos nem os de fallback
    Worker->>Disk: Limpar diretórios de jogos descontinuados
    Worker->>Disk: Gravar catalogo.json atualizado (escrita atômica .tmp -> rename)
    Note over Worker,UI: Sem notificação. A interface lê GET /jogos ao abrir o catálogo.
    UI->>Worker: GET /jogos
    Worker-->>UI: Catálogo salvo
```

### 3.2. Ciclo de vida da partida e execução isolada

A interface monta o iframe, envia os parâmetros da partida e aguarda o resultado:

```mermaid
sequenceDiagram
    autonumber
    participant Player as Jogador (Teclado)
    participant UI as Frontend React
    participant Fastify as Servidor Fastify
    participant Iframe as Iframe Runner (Sandbox)
    participant Game as Jogo (G4 / SDK)

    Player->>UI: Seleciona Jogo no Painel (Enter)
    UI->>UI: Transiciona para estado EM_JOGO
    UI->>Fastify: Requisita HTML (/jogos/<id>/index.html)
    Fastify-->>Iframe: Entrega assets estáticos
    Iframe->>Game: Inicializa scripts do jogo

    UI->>Game: postMessage(ARCADE_INIT: { type, mudo: false, recordes: [] }, "*")
    Note over Game,Player: Partida em execução no pátio (máx 5 min)

    alt Jogo conclui normalmente
        Game->>UI: postMessage(PLACAR: { jogo, payload: { pontos } })
        UI->>Iframe: src = "about:blank" e desmonta
        UI->>UI: Abre o resultado com a pontuação
    else Abandono, 15 s sem carregar ou 5 min de partida
        UI->>Iframe: src = "about:blank" e desmonta
        UI->>Fastify: POST /logs (sem esperar a resposta)
        UI->>UI: Volta ao catálogo sem placar
    end
```

### 3.3. Registro de placar, fila offline e idempotência

O resultado é gravado primeiro no disco local e enviado à API em seguida:

```mermaid
sequenceDiagram
    autonumber
    participant UI as Frontend React
    participant Fastify as Servidor Fastify
    participant Disk as Disco (data/)
    participant Queue as Worker de Reenvio (Fastify)
    participant API_G1 as Plataforma de Gestão (G1)

    UI->>Player: Solicita Voto (1 a 5 estrelas ou pular)
    Player-->>UI: Informa nota ou pula
    UI->>Player: Solicita Identificação (matrícula de 12 dígitos e apelido ou pular)
    Player-->>UI: Informa dados ou pula
    UI->>Fastify: POST /resultados { matricula, apelido, jogoId, pontuacao, avaliacao, duracao_s, ... }

    Fastify->>Fastify: Gerar id_partida (UUID v4) e jogado_em (ISO 8601)
    Fastify->>Disk: Escrita atômica em fila/<id_partida>.json
    Fastify->>Disk: Append de linha em partidas.jsonl
    Fastify-->>UI: Confirmação local, sem esperar a API

    Fastify->>API_G1: POST /api/placares em segundo plano (Bearer est_..., id_partida)

    alt Sucesso no envio imediato (Rede OK)
        API_G1-->>Fastify: 201 Created ou 200 OK (duplicada: true)
        Fastify->>Disk: Mover fila/<id_partida>.json -> enviadas/<id_partida>.json
    else Resposta 400, 404 ou 409
        Fastify->>Disk: Mover para rejeitadas/ com o motivo
    else Falha de rede / Servidor offline / Timeout
        Note over Fastify,Disk: Placar permanece seguro em fila/<id_partida>.json
    end

    Note over Queue,API_G1: Rotina periódica de reenvio (5s, 15s, 1min, 5min)
    loop Enquanto houver pendências em fila/
        Queue->>Disk: Ler próximo arquivo da pasta fila/
        Queue->>API_G1: POST /api/placares (mesmo id_partida e mesmo payload)
        alt Resposta 201 Created ou 200 OK (idempotente)
            Queue->>Disk: Mover arquivo para enviadas/
        else Nova falha de conexão
            Queue->>Queue: Incrementar tempo de espera (backoff exponencial)
        end
    end
```

## 4. Dependências técnicas e ordem de implementação

A matriz DSM (`docs/planejamento/dsm.md`) indica uma sequência acíclica de desenvolvimento:

```mermaid
graph TD
    classDef base fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef intermediate fill:#0f172a,stroke:#818cf8,stroke-width:2px,color:#fff;
    classDef leaf fill:#18181b,stroke:#34d399,stroke-width:2px,color:#fff;

    E1["1. Servidor Local Fastify (Base Local)"]:::base
    Contracts["2. Congelamento de Contratos (G1 e G4)"]:::base
    Storage["3. Persistência Atômica & Fila em Disco"]:::intermediate
    Runner["4. Runner de Iframe & postMessage"]:::intermediate
    UI["5. Interface React & Máquina de Estados"]:::leaf
    Kiosk["6. Ajustes de SO & Kiosk Restrito"]:::leaf

    E1 --> Storage
    E1 --> Runner
    Contracts --> Storage
    Contracts --> Runner
    Storage --> UI
    Runner --> UI
    UI --> Kiosk
```

### 4.1. Elementos que precisam vir primeiro

1. Base do servidor Fastify (E1): precisa rodar antes para entregar os arquivos estáticos dos jogos, prover a rota de integridade (`/health`) e servir de ponte para os arquivos locais.
2. Contratos de integração: o formato das mensagens com os jogos (`ARCADE_INIT`, `PLACAR`) e os endpoints da API de gestão (`POST /api/placares`, `GET /api/jogos`) precisam estar definidos antes do código para evitar retrabalho.
3. Persistência atômica e fila em disco (E5): a rotina de escrita com arquivo temporário e renomeação deve estar estável antes de ligar a fila de placares e o cache de jogos.
4. Isolamento do iframe (E4): validação prévia de que o sandbox sem `allow-same-origin` troca mensagens via `postMessage` e libera a memória ao fechar.

### 4.2. Frentes que podem avançar em paralelo

- Interface React e sincronizador: o painel de jogos pode ser desenvolvido com um `catalogo.json` de teste enquanto o backend implementa o download de pacotes zip e a conferência de hash SHA-256.
- Fila offline e runner do jogo: a lógica de reenvio da pasta `fila/` pode ser validada com dados simulados enquanto o componente de execução em tela cheia é construído.

## 5. Roadmap de desenvolvimento (E1 a E4)

O cronograma do projeto é organizado em quatro marcos mensais alinhados ao calendário da disciplina:

| Entrega | Data limite | Marco acadêmico | Foco principal do G3 | Status |
| --- | --- | --- | --- | --- |
| E1 | 31/08/2026 | Discovery e Viabilidade | Protótipo das 7 telas no Figma Maker e prova de conceito técnica de execução em iframe sandbox com captura de `postMessage`. | Concluído |
| E2 | 28/09/2026 | Operação Funcional e Fila | Sincronizador com a API de Gestão (G1), cache em disco, execução via Fastify, captura e reenvio de placares com fila offline e idempotência. | Implementado. O painel ficou parcial (sem capa, controles e filtro). Integração com a API, espera progressiva e rejeitadas foram concluídas em novembro |
| E3 | 26/10/2026 | Ambiente Kiosk e Teste de Campo | Modo kiosk restrito no Linux, mapa de teclas (`teclas.json`), coleta de votos de 1 a 5, timeouts de inatividade e execução do teste no pátio (≥ 10 jogadores, ≥ 15 partidas). | Parcial. Inatividade e kiosk vieram na FLIP-3, e pular o voto, na FLIP-5, as duas na E4. Mapa de teclas não implementado. **Teste no pátio não realizado** |
| E4 | 30/11/2026 | Ajustes de Campo e Fechamento | Três ajustes de origem interna, pendências anteriores e documentação final. Diagnóstico e exportação estavam no plano inicial. | Código da FLIP-2 à FLIP-6 na `main`. Documentação na FLIP-7. Diagnóstico e exportação não implementados |

O gráfico abaixo é o **planejamento original**. As barras não indicam o que foi entregue; o estado real está na tabela acima.

```mermaid
gantt
    title Planejamento original de Desenvolvimento do Fliperama Local (G3)
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m

    section Sprint 1 (E1)
    Discovery e Protótipo 7 Telas (Figma)       :done, e1_proto, 2026-08-03, 2026-08-31
    PoC Iframe Sandbox e postMessage           :done, e1_poc, 2026-08-15, 2026-08-31
    Marco E1 / Apresentação Aula 08             :milestone, m_e1, 2026-08-31, 0d

    section Sprint 2 (E2)
    Servidor Fastify e entrega estática        :done, e2_serv, 2026-09-01, 2026-09-12
    Sincronizador com G1 e download ZIPs        :e2_sync, 2026-09-10, 2026-09-28
    Fila offline em disco e idempotência        :e2_queue, 2026-09-14, 2026-09-28
    Interface funcional React e catálogo        :e2_ui, 2026-09-15, 2026-09-28
    Marco E2 / Demonstração sem rede            :milestone, m_e2, 2026-09-28, 0d

    section Sprint 3 (E3)
    Bloqueio de atalhos e modo kiosk Linux      :e3_kiosk, 2026-09-29, 2026-10-10
    Votação 1 a 5 estrelas e ranking offline    :e3_vote, 2026-10-01, 2026-10-12
    Mapa de teclas e remapeamento               :e3_keys, 2026-10-05, 2026-10-12
    Teste de Campo no Pátio (≥15 partidas)      :crit, e3_field, 2026-10-13, 2026-10-16
    Marco E3 / Relatório de campo docs/campo.md :milestone, m_e3, 2026-10-26, 0d

    section Sprint 4 (E4)
    Três melhorias do teste de campo            :e4_fix, 2026-10-27, 2026-11-20
    Tela de diagnóstico do quiosque             :e4_diag, 2026-11-01, 2026-11-22
    Exportação da sessão (JSON / CSV)           :e4_export, 2026-11-10, 2026-11-25
    Marco E4 / Encerramento e Apresentação      :milestone, m_e4, 2026-11-30, 0d
```

### Detalhamento por entrega

#### Entrega E1 (até 31/08/2026 - concluída)

- Foco: validação visual e viabilidade técnica da execução isolada.
- Entregas: protótipo das 7 telas no Figma Maker (resolução 1024×768, navegação por teclado) e demonstração em código de iframe com sandbox capturando evento `PLACAR`.

#### Entrega E2 (até 28/09/2026 - implementada, painel parcial)

- Foco: funcionamento offline, sincronização e fila de resultados.
- Escopo planejado: servidor Fastify entregando os jogos do disco, sincronizador consumindo `GET /api/jogos` e baixando zips com validação SHA-256, captura de placar com geração de `id_partida` (UUID), fila local com reenvio em intervalos progressivos (5 s, 15 s, 1 min, 5 min) e teste prático com cabo de rede desconectado.

#### Entrega E3 (até 26/10/2026 - parcial)

- Foco: ambiente kiosk e validação no pátio com alunos.
- Escopo planejado: Chromium em modo kiosk no Linux com bloqueio de atalhos (`Alt+F4`, `Ctrl+W`, `Alt+Tab`), tela de votação (nota de 1 a 5 estrelas com opção de pular), mapa de teclas com remapeamento em `teclas.json`, retorno à atração por inatividade e teste de campo no pátio (mínimo de 10 participantes e 15 partidas concluídas) com relatório em `docs/campo.md`.
- Situação: kiosk e inatividade (FLIP-3) e pular o voto (FLIP-5) foram implementados na E4. Comentário no voto e mapa de teclas não foram implementados. O teste no pátio não foi realizado ([relatório de campo](../campo.md)).

#### Entrega E4 (até 30/11/2026 - código na `main`, documentação na FLIP-7)

- Foco: ajustes, pendências anteriores e fechamento do projeto.
- Ajustes apresentados na RE-20: FLIP-2, FLIP-4 (com a correção da FLIP-6) e FLIP-5, com origem em defeitos e pendências internas. Detalhes no [relatório de campo](../campo.md).
- Pendências (RE-21): FLIP-3 (inatividade, kiosk e autostart), FLIP-5 (pular o voto, rotulada como RE-21 e também apresentada na RE-20) e parte da FLIP-2.
- Documentação (RE-22): FLIP-7.
- Não implementados: tela de diagnóstico e exportação em JSON e CSV. Veja o [backlog, seção 10](backlog.md).
- Verificações na estação física: pendentes ([preparação da máquina, seção 9](../ambiente-demo.md)).

## 6. Escopo fechado da Sprint 1

A primeira sprint delimitou o funcionamento básico da interface e comprovou a viabilidade técnica de rodar jogos isolados. Esse escopo serviu de base para a apresentação da Aula 08 e preparou a transição para o desenvolvimento orientado por especificações (Spec-Kit) previsto para a Aula 09.

### 6.1. Objetivos da Sprint 1

1. Validar a experiência do aluno no quiosque com um protótipo navegável das 7 telas.
2. Comprovar que jogos de terceiros rodam em iframe sob sandbox sem `allow-same-origin` e transmitem a pontuação para a aplicação mãe via `postMessage`.

### 6.2. Arquitetura validada na Sprint 1

A primeira sprint focou em prototipação e validação de comunicação:

```text
[ Protótipo Figma Maker ]                 [ Prova de conceito técnica ]
- 7 telas desenhadas                      - HTML e JavaScript básico
- Resolução 1024×768 (4:3)                - Iframe com sandbox="allow-scripts"
- Navegação só por teclado                - Jogo de teste emitindo postMessage
- Alto contraste para o pátio             - Captura e exibição de PLACAR
```

- Escopo concluído:
  - Telas de identificação por apelido e catálogo de jogos no protótipo (US-07, US-08, US-10).
  - Parâmetros visuais para proporção 4:3 e leitura a dois metros (US-12).
  - Página de teste com iframe em tela cheia sob sandbox (US-15).
  - Captura do evento `PLACAR` via listener de `message` (US-16).
  - Desenho da tela final com votação e tecla para pular (US-22).
- Itens deixados para a Sprint 2:
  - Servidor Fastify servindo pacotes reais descompactados.
  - Sincronização automática com verificação de hash SHA-256.
  - Fila local em disco com reenvio assíncrono.
  - Envio direto para a API da Plataforma de Gestão (G1).

### 6.3. Apresentação da Aula 08 e uso do Spec-Kit na Aula 09

- Apresentação da Aula 08: demonstração do protótipo navegável por teclado e da prova de conceito recebendo a pontuação de um jogo de teste em iframe isolado.
- Continuidade com Spec-Kit na Aula 09: a partir dos limites definidos na Sprint 1, a equipe formaliza especificações nas pastas `.specify/` e `specs/`, permitindo derivar testes e guiar o desenvolvimento da Sprint 2 com contratos claros. Essas pastas ficaram no repositório anterior do grupo ([`844702b`](https://github.com/nribjoaovictor/Fliperama-/tree/844702b)) e não foram trazidas para o monorepo.

## 7. Rastreabilidade com requisitos

Mapeamento entre os requisitos do projeto, os épicos do backlog e os arquivos ou módulos de implementação:

| Requisito | Épico | Componente | Estratégia de implementação |
| --- | --- | --- | --- |
| RF-L01 (Sync catálogo) | EPIC-01 | Fastify (`sincronizacaoService`) | Consulta `GET /api/jogos`, download condicional com `If-None-Match`, conferência de SHA-256 e extração local. |
| RF-L02 (Operação offline) | EPIC-01 | Fastify (`catalogoService`) | Usa `data/catalogo.json`. Não há aviso de modo offline no catálogo; o painel de ranking mostra se os dados são oficiais ou locais. |
| RF-L03 (Painel de seleção) | EPIC-02 | React (`Jogos`, `GameCard`) | Parcial: grade com nome e autores, navegação por ←/→ e Enter. Sem capa, controles, busca ou filtro. |
| RF-L04 (Identificação) | EPIC-02 | React (`Identificacao`) | Matrícula opcional e apelido de até 9 caracteres, em maiúsculas. Vazio ou Esc gera `ANON`. |
| RF-L05 (Execução segura) | EPIC-03 | React (`Jogo`, `GameFrame`) | `<iframe sandbox="allow-scripts">` com cabeçalho e saída visível. |
| RF-L06 (Captura de placar) | EPIC-03 | React (`arcadeMessages`, `extrairPontuacao`) | Verifica `event.source`, o jogo ativo e a pontuação. Captura também as métricas. |
| RF-L07 (Votação) | EPIC-04 | React (`Resultado`, `controleResultado`) | Parcial: nota de 1 a 5, e Esc pula o voto. Sem comentário. |
| RF-L08 (Fila offline) | EPIC-01 | Fastify (`filaResultadosService`, `reenvioService`) | Gravação atômica em `fila/<id_partida>.json`, reenvios em intervalos progressivos (5 s, 15 s, 1 min, 5 min) e idempotência via `id_partida`. |
| RF-L09 (Retorno por inatividade) | EPIC-02 | React (`controleInatividade`) | Volta à atração após 60 s no catálogo ou 20 s no resultado. A identificação não tem tempo limite. |
| RF-L10 (Limpeza de memória) | EPIC-03 | React (`Jogo`, `controleTempoJogo`) | Aponta o iframe para `about:blank` antes de removê-lo. O consumo de memória não foi medido. |
| RF-L11 (100% teclado) | EPIC-02 | React (funções `decidirTecla*` e `processarTeclaCatalogo`) | Setas, Enter e Esc no fluxo do jogador. Tab chega ao botão de saída do jogo. Com o foco no iframe, o Esc não chega ao fliperama. O botão de `/manage` não faz parte do quiosque. |
| RF-L12 (Kiosk restrito) | EPIC-03 | `scripts/kiosk.sh`, `scripts/kiosk.xbindkeysrc` e `controleInatividade` | Chromium em `--kiosk`. A página cancela `Ctrl+W` e `F11` quando recebe a tecla. No X11, o xbindkeys captura `Ctrl+W`, `F11`, `Alt+F4` e `Alt+Tab`. Falta validar na estação. |
| RF-L13 (Mapa de teclas) | EPIC-02 | — | Não implementado. |
| RF-L14 (Resolução mínima) | EPIC-02 | CSS | Layout para 1024×768. Falta validar a leitura a dois metros na estação. |
| RF-L15 (Persistência em disco) | EPIC-01 | Fastify (`server/utils/arquivos.ts`) | Arquivo temporário e renomeação para estados. Histórico e log em `.jsonl`. Não há `teclas.json`. |
| RF-L16 (Dados somente-leitura) | EPIC-03 | React (`arcadeMessages`) | Envia `ARCADE_INIT` após o carregamento, com `mudo: false` e `recordes: []`. Não envia apelido nem recordes reais. |
| RF-L17 (Histórico em disco) | EPIC-04 | Fastify (`partidas.jsonl`) | Registro de cada partida concluída em linha individual, alimentando o ranking local. |
| RF-L18 (Ranking offline) | EPIC-02 | React (`RankingPainel`) e Fastify (`rankingService`) | Combina `partidas.jsonl` com `ranking-oficial.json` e indica a origem na tela. |
| RF-L19 (Boot automático) | EPIC-01 | Autostart do GNOME e `scripts/kiosk.sh` | Configuração manual, descrita no guia da máquina. Falta validar o boot na estação. |
| RF-L20 (Configuração externa) | EPIC-01 | Fastify (`configService`, `.env`) | URL da API, token e intervalos fora do código e do navegador. |
| RF-L21 (Diagnóstico) | EPIC-04 | — | Não implementado. |
| RF-L22 (Timeout de jogo) | EPIC-03 | React (`controleTempoJogo`) e Fastify (`logSessaoService`) | Encerra após 15 s sem carregar ou 5 min de partida e registra o motivo via `POST /logs`. |
| RF-L23 (Mudo global) | EPIC-03 | — | Não implementado. |
| RF-L24 (Mensagens amigáveis) | EPIC-02 | React (`JogosErro`, `avisoTimeout`, `Identificacao`) | Parcial: avisos em português, sem códigos HTTP. Duas mensagens ainda citam "servidor", e não há `ErrorBoundary`. |
| RF-L25 (Exportação de dados) | EPIC-04 | — | Não implementado. |
| RF-L26 (Filtro de apelido) | EPIC-02 | React (`validarApelido`) e Fastify (`badWordsFilter`) | Lista em `config.json`, verificada na tela e no servidor. Não detecta trocas como `M3RDA`. |

## 8. Entregas e avaliação

Regras da disciplina que definem o que cada entrega **precisa** demonstrar. Esta seção não indica o que foi entregue; o estado real está na seção 5. O teste de campo exigido abaixo não foi realizado ([relatório de campo](../campo.md)). Os requisitos do produto estão em [requisitos.md](requisitos.md).

### 8.1. Cronograma

#### Entregas do trabalho (mensais)

| Entrega | Data | Escopo entregue pelo G3 | IDs |
| --- | --- | --- | --- |
| E1 | Seg, 31/08/2026 | Protótipo navegável das 7 telas no Figma Maker, fluxo clicável e demonstração de iframe com captura de `postMessage` | RE-03, RE-04, RE-05 |
| E2 | Seg, 28/09/2026 | Sincronização de jogos, execução local e retorno de placares (RF-L01 a RF-L08), com teste de falha de conexão | RE-10, RE-13 |
| E3 | Seg, 26/10/2026 | Ambiente kiosk restrito (RF-L09, RF-L11 a RF-L15), coleta de votos (RF-L07) e realização do teste de campo | RE-16, RE-17 |
| E4 | Seg, 30/11/2026 | Implementação de três ajustes decorrentes do teste de campo, encerramento de pendências e documentação final | RE-20 a RE-22 |

#### Checkpoints práticos (entrevista individual)

| CP | Data | Conteúdo avaliado | Exemplos de tarefas |
| --- | --- | --- | --- |
| CP1 | Seg, 31/08 | Discovery (Aulas 01 a 04) | Justificar o público-alvo com base no PRD |
| CP2 | Seg, 28/09 | Definição e planejamento (Aulas 06 e 07) | Posicionar funcionalidade na DSM e dividi-la em histórias |
| CP3 | Seg, 26/10 | Especificação e contexto de agentes (Aulas 09 e 10) | Implementar atributo de ponta a ponta, corrigir falha ou rodar Spec-Kit |
| CP4 | Seg, 30/11 | Comunicação enxuta, épicos e agentes (Aulas 12 a 14) | Escrever cenários em Gherkin para regra existente e derivar especificação a partir de épico |

#### Teste de campo no pátio

- Período: entre terça-feira (06/10) e sexta-feira (16/10/2026), com preferência para a semana de 13 a 16 de outubro.
- Participação mínima: 10 jogadores externos e 15 partidas concluídas.
- Duração: no mínimo 60 minutos ininterruptos de operação.
- Registro: relatório estruturado em `docs/campo.md` entregue no mesmo dia.

#### Prazos finais

| Data | Marco |
| --- | --- |
| Ter, 08/12/2026 | Data limite para entrega ou reenvio de pendências |
| Seg, 14/12/2026 | Prova final para quem não alcançar 60 pontos |

### 8.2. Escopo de construção por entrega

| Fase | E2 (até 28/09) | E3 (até 26/10) | Opcionais |
| --- | --- | --- | --- |
| G3 | Sincronização, cache em disco, painel de seleção, execução do jogo, captura e envio de placar, e fila de reenvio | Votação ao término da partida, proteção de kiosk, mapa de teclas, retorno por inatividade e registro de log da sessão | Modo torneio ou placar da sessão, e script de instalação empacotado |

#### Proteção de kiosk implementada

| Atalho | Página (React) | Sessão X11 (xbindkeys) |
| --- | --- | --- |
| `Ctrl+W` | Cancela se receber a tecla | Captura |
| `F11` | Cancela se receber a tecla | Captura |
| `Alt+F4` | Não trata | Captura |
| `Alt+Tab` | Não trata | Captura |

O bloqueio efetivo depende do `xbindkeys`, iniciado pelo `scripts/kiosk.sh` numa sessão Xorg com o GNOME configurado pelo [guia da máquina](../ambiente-demo.md). Com o foco no iframe, a página não recebe as teclas. O script recusa Wayland, reabre o Chromium e reinicia o Fastify e o `xbindkeys` se eles caírem. Variantes como `Ctrl+Shift+W`, `Ctrl+F4`, `Ctrl+T` e `Ctrl+N` não são capturadas. Falta validar os atalhos na estação física.

### 8.3. Critérios de aceitação

#### Critérios de aceitação gerais (E2 e E3)

| Critério | Descrição |
| --- | --- |
| Fluxo de ponta a ponta | Processo contínuo desde envio, aprovação e download até execução e registro do placar no ranking, sem intervenções manuais |
| Disponibilidade | Plataforma de gestão acessível por URL pública estável |
| Validação de campo | Participação de público externo atingindo as metas mínimas de partidas e avaliações |
| Consistência de ranking | Jogos com apenas uma avaliação não devem distorcer a liderança; métricas e contagens visíveis |
| Conformidade de contratos | Definições de pacotes, rotas de API, mensagens de placar e retorno rigorosamente alinhadas com o código |
| Tratamento de exceções | Rejeição de pacotes inválidos, exclusão de jogos reprovados, prevenção de duplicatas na fila e tolerância a quedas de rede sem perda de dados |
| Ambiente de execução | Funcionamento em Linux com navegador, respeitando limites de memória, navegação por teclado e resolução mínima de 1024×768 |
| Integração entre módulos | Comunicação regular e estável entre os quatro módulos do sistema |
| Domínio técnico | Capacidade de cada participante explicar sua parte no código e sua integração com o sistema geral |

#### Cenários de validação do G3

| Teste | Condição de aprovação |
| --- | --- |
| Sincronização: excluir jogo do disco e acionar sincronização | O pacote é recuperado com verificação de hash `sha256` e reaparece no painel sem necessidade de reiniciar |
| Operação offline: desconectar o cabo de rede | Painel, partidas, votação e ranking local continuam funcionais, indicando o estado offline na interface |
| Perda de conexão durante partida | O placar é armazenado na fila local e transmitido sem duplicação assim que a rede for restabelecida |
| Queda de energia: corte repentino de alimentação | Ao reiniciar, o sistema sobe direto na tela de atração sem perder nenhuma partida registrada |
| Reenvio em duplicidade: reenviar a fila duas vezes | O ranking no servidor permanece inalterado na segunda tentativa |
| Falha de tecla: desativar a seta direcional esquerda | O remapeamento configurado assume a função e persiste após reiniciar o sistema |
| Tentativas de escape do modo kiosk (Ctrl+W, Alt+F4, F11, Alt+Tab) | O jogador permanece restrito à interface do fliperama, sem acesso à área de trabalho |
| Jogo corrompido: iniciar jogo que não responde | A sessão é encerrada em até 15 segundos com retorno ao painel e registro do motivo em log |
| Abandono: usuário deixa o jogo durante a partida | A desistência é registrada sem enviar pontuação ao ranking, e a tela retorna ao painel inicial |
| Inatividade no painel de seleção | Após 60 segundos sem comandos no teclado, a interface volta à tela de atração e limpa o apelido |
| Consumo de memória: executar três partidas sucessivas | O uso de memória retorna aos níveis de referência após o término de cada partida |
| Instalação em máquina limpa | O fliperama inicializa com sucesso em outra máquina Linux executando apenas o comando documentado no README |

### 8.4. Reenvio e pontos extras

#### Política de reenvio de entregas

- Reenvios ilimitados são aceitos dentro do período da própria entrega, sem desconto de nota.
- As entrevistas individuais dos checkpoints não são passíveis de reenvio.
- Data limite final: terça-feira, 08/12/2026.

#### Pontos extras: observabilidade (até 10 pontos)

| Recurso | Pontuação |
| --- | --- |
| Endpoint de integridade (health check) | 3 |
| Log estruturado de erros | 3 |
| Rotina de verificação externa agendada | 4 |

> O G3 pode disponibilizar health check e logs na plataforma local para contribuir com a pontuação extra coletiva.

### 8.5. O que cada apresentação demonstra

#### E1 (31/08)

- Navegação pelo protótipo cobrindo atração, identificação, seleção, partida, placar e votação.
- Demonstração funcional de página carregando jogo em `<iframe sandbox>` e capturando a mensagem `postMessage` com o placar.

#### E2 (28/09)

- Demonstração de sincronização da plataforma local com exibição imediata do novo jogo no painel.
- Partida curta com atualização correspondente no ranking.
- Partida com a rede desconectada comprovando o enfileiramento local e o envio do placar quando a conexão é restabelecida.

#### E3 (26/10)

- Demonstração do modo kiosk bloqueando tentativas de saída pelo teclado.
- Apresentação dos dados levantados no pátio (total de partidas, jogadores participantes e taxa de conclusão).

#### E4 (30/11)

- Demonstração dos três ajustes implementados com base no retorno do teste de campo.
- Resolução e validação de pendências técnicas pendentes.
- Comparação dos dados de campo caso uma segunda rodada de testes tenha sido conduzida no pátio.
