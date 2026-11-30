# Requisitos do Fliperama Local (G3)

> Requisitos funcionais e não funcionais, restrições da máquina e regras de integração do G3.
> Consolidado a partir da especificação do trabalho Recreio Arcade publicada pelo professor. Em caso de divergência, vale a especificação oficial da disciplina.
>
> Este documento registra o que foi **pedido**, inclusive as sugestões de pastas e ferramentas. O que existe no código está na [arquitetura](arquitetura.md), seções 2 e 7, e no [backlog](backlog.md).

## 1. O que é o G3

O G3 (Fliperama Local) é um dos quatro grupos do trabalho Recreio Arcade, projeto de extensão da turma. O grupo desenvolve e mantém a plataforma local que roda na máquina do pátio: sincroniza jogos com a plataforma de gestão online, apresenta o painel de seleção, executa cada jogo, registra placar e voto, e opera de forma autônoma, sem necessidade de operador ou conexão contínua com a internet.

## 2. Requisitos funcionais do G3 (RF-L01 a RF-L26)

Todos os requisitos abaixo são de responsabilidade do G3.

| ID | Requisito | Resumo |
| --- | --- | --- |
| RF-L01 | Sincronizar com a gestão | Baixar todos os pacotes aprovados e guardá-los descompactados em cache local no disco |
| RF-L02 | Operar offline | Jogos já baixados continuam jogáveis sem internet |
| RF-L03 | Painel de seleção | Nome, autores, controles e capa, com busca ou filtro |
| RF-L04 | Identificação do jogador | Apelido de até 9 caracteres (`A-Z`, `0-9`), digitado ou montado com setas; Enter confirma; vazio gera `ANON` |
| RF-L05 | Execução do jogo | Execução a partir do cache local, em tela cheia e com saída visível |
| RF-L06 | Captura de placar | Integração pelo protocolo `postMessage` (`PLACAR`) |
| RF-L07 | Voto ao fim da partida | Nota de 1 a 5 e comentário opcional, puláveis com uma única tecla |
| RF-L08 | Fila de reenvio | Persistir em disco e reenviar com espera crescente sem duplicar dados, usando `id_partida` para idempotência |
| RF-L09 | Retorno automático à atração | Tempo limite sem interação retorna ao painel e depois à tela de atração |
| RF-L10 | Encerramento limpo do jogo | Remoção do iframe e liberação de memória após cada partida |
| RF-L11 | 100% teclado | Navegação por setas e Enter, com foco visual sempre ativo e sem dependência de mouse |
| RF-L12 | Kiosk restrito | Bloqueio de atalhos para fechar abas, sair de tela cheia ou exibir o sistema operacional |
| RF-L13 | Mapa de teclas e remapeamento | Mapa visual na tela de atração e suporte a remapeamento caso alguma tecla falhe |
| RF-L14 | Resolução mínima | Resolução a partir de 1024×768 em proporção 4:3 com alto contraste |
| RF-L15 | Persistência em disco (JSON) | Armazenamento de pacotes, fila de placares, histórico e logs com escrita atômica (arquivo temporário e renomeação) |
| RF-L16 | Dados somente-leitura para o jogo | Fornecimento de apelido e recordes do jogo ativo por meio do SDK |
| RF-L17 | Histórico de partidas em disco | Cálculo do ranking local combinando `partidas.jsonl` com o ranking oficial da última sincronização |
| RF-L18 | Ranking offline | Exibição do ranking mesmo sem rede, indicando se os dados são oficiais ou locais |
| RF-L19 | Boot automático | Inicialização direta na tela de atração ao ligar o computador na tomada, sem intervenção manual |
| RF-L20 | Arquivo de configuração | Definição da URL do portal, token da estação e intervalo de sincronização fora do código e do navegador |
| RF-L21 | Tela de diagnóstico | Combinação reservada de teclas para exibir conectividade, última sincronização, fila e uso de disco |
| RF-L22 | Timeout de jogo | Encerramento automático de jogos que não carregam em 15 segundos ou partidas que excedem 5 minutos, com log do motivo |
| RF-L23 | Mudo global | Alternância de áudio por tecla única, retendo o estado entre partidas |
| RF-L24 | Erros em linguagem de jogador | Mensagens de erro amigáveis, sem detalhes técnicos na interface |
| RF-L25 | Exportar relatório da sessão | Exportação de dados em JSON e CSV para alimentar `docs/campo.md` |
| RF-L26 | Barrar apelido ofensivo | Filtragem baseada em lista de bloqueio presente no arquivo de configuração |

### Requisitos compartilhados com outros grupos

| ID | Requisito | Parceria |
| --- | --- | --- |
| RF-L06 | Captura de placar pelo contrato de mensagens | G3 + G4 (SDK) |
| RF-L08 | Fila de reenvio com idempotência no servidor | G3 + G1 |
| RE-04 | Fluxo clicável de ponta a ponta no protótipo (E1) | G3 + G2 |
| RE-10 | Fliperama sincronizando, executando e devolvendo placar (E2) | G3 |
| RE-13 | Teste de queda de rede com reenvio sem duplicação (E2) | G3 + G1 |
| RE-16 | Voto do jogador e ranking de jogos (E3) | G3 + G1 + G2 |
| RE-17 | Modo kiosk restrito e operação sem operador (E3) | G3 |

## 3. Requisitos não funcionais do G3 (RNF-L01 a RNF-L10)

| ID | Requisito | Meta |
| --- | --- | --- |
| RNF-L01 | Desempenho de tela | Resposta a teclas em até 150 ms; painel carregado em até 2 s |
| RNF-L02 | Desempenho de carga | Intervalo entre o Enter e a primeira tela do jogo em até 5 s |
| RNF-L03 | Memória | Processo local em até 150 MB; consumo total com Chromium e jogo em até 1,5 GB |
| RNF-L04 | Integridade | Desligamento direto da tomada não corrompe arquivos nem perde partidas salvas |
| RNF-L05 | Disponibilidade | Operação autônoma por ao menos 60 minutos; reinício automático do navegador em falhas |
| RNF-L06 | Segurança | Atributo `sandbox` sem `allow-same-origin`, validação de origem no `postMessage` e token fora do navegador |
| RNF-L07 | Usabilidade de pátio | Interface legível a 2 metros de distância; comandos por setas e Enter; apelido como única digitação |
| RNF-L08 | Observabilidade | Log em `jsonl` registrando início, fim, abandono, sincronização e falhas de envio |
| RNF-L09 | Instalação | Processo executado via comando único documentado em instalação limpa de Linux |
| RNF-L10 | Privacidade | Coleta restrita ao apelido, sem armazenar nome completo, matrícula ou endereço IP |

## 4. Restrições da máquina de destino

| Item | Valor |
| --- | --- |
| Sistema operacional | Linux |
| Memória | 4 GB de RAM no total (distribuídos entre sistema, navegador, plataforma e jogo) |
| Disco | 200 GB de disco rígido |
| Entrada | Teclado comum de PC, sem mouse e sem botões adicionais |
| Vídeo | Tela com resolução a partir de 1024×768, proporção 4:3, legível sob iluminação externa |
| Execução | Navegador web (Chromium ou Firefox), sem uso de plugins |

### Orçamento de memória estimado

| Item | Consumo |
| --- | --- |
| Linux e interface gráfica enxuta | ~700 MB |
| Chromium em modo kiosk | ~400 MB |
| Processo Node da plataforma local | ~100 MB |
| Aba do jogo (teto definido em RJ-03) | 400 MB |
| Folga disponível | ~2 GB |

> O uso de Electron deve ser evitado porque inicializa uma instância adicional do Chromium e compromete a memória disponível. A alternativa recomendada é Node com Fastify para servir a interface, executando o Chromium do sistema com a opção `--kiosk`.

## 5. Arquitetura interna do G3

### Módulos

| Módulo | Responsabilidade |
| --- | --- |
| Sincronizador | Compara o catálogo remoto com o local, realiza o download, valida o hash `sha256` e descompacta os pacotes |
| Armazém em disco | Guarda pacotes descompactados, versões anteriores, fila de envio e arquivos de log (RF-L15) |
| Índice local | Mantém os arquivos JSON locais: catálogo, partidas, ranking oficial, fila e mapeamento de teclas |
| Runner | Abre o jogo em `<iframe sandbox>`, fornece os arquivos do disco e encerra o processo ao sair |
| Sessão | Gerencia a máquina de estados: ATRAÇÃO, APELIDO, PAINEL, EM_JOGO e FIM |
| Captura de placar | Escuta o evento `postMessage`, valida a origem da mensagem e registra a partida com `id_partida` |
| Fila de envio | Grava pendências em disco, tenta o envio com espera progressiva (5 s, 15 s, 1 min, 5 min) e marca registros concluídos |
| Teclado | Normaliza entradas, descarta repetição automática de teclas e aplica remapeamentos configurados |
| Supervisor kiosk | Bloqueia comandos de saída, reinicia o navegador em falhas e retorna à tela de atração por inatividade |
| Log de sessão | Grava eventos em formato `jsonl` para o relatório da entrega E3 |

### Máquina de estados da sessão

```text
[*] → ATRAÇÃO → APELIDO → PAINEL → EM_JOGO → FIM → PAINEL
                                                  ↘ ATRAÇÃO (20 s)
                            PAINEL → ATRAÇÃO (60 s sem tecla)
```

### Layout em disco

```text
/var/lib/recreio-arcade/
├── jogos/<jogo-id>/<versao>/       # pacote descompactado
├── catalogo.json                   # jogos disponíveis, versão e sha256
├── partidas.jsonl                  # uma partida por linha, append-only
├── ranking-oficial.json            # cópia do ranking do portal + data
├── teclas.json                     # mapeamento de teclas
├── fila/<id_partida>.json          # pendência por arquivo
├── enviadas/<id_partida>.json      # pendência confirmada
└── logs/sessao-AAAA-MM-DD.jsonl    # eventos do campo
```

### Gravação em disco e integridade de dados

1. Gravação com arquivo temporário e renomeação atômica para arquivos de estado. O `catalogo.json`, por exemplo, nunca é sobrescrito de forma direta.
2. Armazenamento incremental em `partidas.jsonl`. Quedas de energia afetam, no máximo, a linha que estiver sendo escrita.
3. Arquivo individual por partida na fila de reenvio. A criação do arquivo é atômica, e a confirmação consiste em movê-lo para o diretório `enviadas/`.

## 6. Contrato de mensagens entre fliperama e jogo

A comunicação entre a plataforma e o jogo ocorre por meio de três mensagens:

| Mensagem | Direção | Momento |
| --- | --- | --- |
| `ARCADE_INIT` | Fliperama → Jogo | Após o carregamento do iframe ativo (`type`, `mudo: false`, `recordes: []`; sem matrícula ou apelido nesta feature) |
| `ARCADE_MUDO` | Fliperama → Jogo | Em alterações no estado do áudio global |
| `PLACAR` | Jogo → Fliperama | Ao encerrar a partida (pontos, tempo, acertos, erros e tema) |

Isolamento e validação: o iframe usa `sandbox="allow-scripts"` sem `allow-same-origin`, pop-ups ou navegação no contexto superior. Como a origem é opaca e aparece como `"null"`, esse valor não autentica a mensagem. O fliperama aceita mensagens somente quando `event.source === iframe.contentWindow`, `event.data.jogo` corresponde ao jogo ativo e o tipo/payload são válidos. O protocolo oficial `PLACAR` usa `payload.pontos`; a compatibilidade legada `GAME_OVER` usa `payload.score`; ambas as pontuações devem ser finitas e não negativas.

Antes de encaminhar a pontuação ao servidor via `POST /api/placares`, a plataforma local adiciona os campos `jogador`, `id_partida` (UUID) e `jogado_em`, autenticando a requisição com o token da estação.

## 7. Telas do G3 (protótipo e implementação)

| Tela | Elementos e comportamentos esperados | Requisitos |
| --- | --- | --- |
| Atração (em espera) | Mensagem de boas-vindas para o público e chamada para pressionar uma tecla | RF-L09 |
| Identificação | Campo para inserção de apelido de até 9 caracteres e informativo sobre o ranking público | RF-L04 |
| Painel de seleção | Grade de jogos exibindo capa, autoria, tema, nível e controles, com navegação por setas | RF-L03, RF-L11 |
| Em jogo | Exibição do jogo em tela cheia com instrução visível para sair | RF-L05 |
| Fim de partida | Pontuação obtida, posição no ranking, votação de 1 a 5, comentário opcional e botão para pular | RF-L06, RF-L07 |
| Sincronização | Painel com relação de jogos armazenados, estado da conexão e pendências da fila | RF-L01, RF-L02, RF-L08 |
| Mapa de teclas | Representação gráfica do teclado indicando as teclas ativas e função para remapeamento | RF-L13 |

## 8. Diretrizes do Recreio Arcade aplicadas ao G3

### Diretrizes de integração

- Decisões sobre contratos são tratadas coletivamente em plenária. O G3 não altera unilateralmente as interfaces compartilhadas.
- Qualquer proposta de mudança em contratos deve ser comunicada aos outros três grupos antes de ser enviada ao repositório.
- Enquanto os serviços externos estiverem em desenvolvimento, o G3 utiliza dados simulados estruturados segundo a especificação combinada.
- O checkpoint de integração da aula de 01/09 reserva trinta minutos para validar a ligação entre os quatro módulos.
- Os testes no pátio envolvem a presença conjunta de todos os grupos da turma.

### Autoridade de dados e persistência

- A plataforma local coleta e encaminha dados. Caso haja divergência com o servidor central, prevalecem as informações do servidor.
- O ranking armazenado em disco atende à operação offline e não pode ser apresentado como listagem oficial (RF-L18).
- A operação do fliperama local depende unicamente do fornecimento de energia elétrica na tomada.

### Limites de escopo do G3

- Escopo direto do G3: ciclo de vida da sessão, tratamento de entrada por teclado, cache local, execução isolada dos jogos, fila de retransmissão e restrição de ambiente kiosk.
- Fora do escopo do G3: fluxo de aprovação de jogos, autoridade sobre o ranking oficial e armazenamento de dados pessoais além do apelido.

### Sugestão de arquitetura técnica

| Camada | Tecnologia sugerida |
| --- | --- |
| Servidor local | Node com Fastify servindo a interface |
| Renderização | Chromium em modo kiosk com atalhos de sistema desativados |
| Cache | Diretório local em disco com arquivos JSON (`catalogo.json`, `partidas.jsonl`) |
| Testes | Vitest |
| Organização | Monorepo com pnpm workspaces compartilhando `contratos/` |
