# Épicos — G4 (Jogos e SDK), Entrega 4

Fonte de produto do G4 para a Entrega 4 (acerto das melhorias, **sem requisito novo**). Os épicos saem de quatro
pendências que o grupo escolheu fechar. Todas são RE-21 e mexem só em `jogos/`.

| Pendência | O que está errado hoje | Requisito do contrato | Pasta | Responsável | Épico |
|---|---|---|---|---|---|
| PEN-1 | O Snake não tem `game.json` nem banco no formato do contrato; a plataforma não consegue receber o pacote | RJ-07, RJ-12 | `jogos/Snake/` | Murilo Dias | Epic 01 |
| PEN-2 | O `game.json` e o `questoes.json` do Órbita usam nomes de campo próprios (`titulo`, `pergunta`, `resposta`…) | RJ-07, RJ-12 | `jogos/Orbita-do-Saber-main/` | Murilo Dias | Epic 01 |
| PEN-3 | O Órbita baixa fontes da internet; sem rede, o visual muda | RJ-02 | `jogos/Orbita-do-Saber-main/` | Murilo Dias | Epic 02 |
| PEN-4 | O Órbita guarda placar e apelido no navegador | RJ-18 | `jogos/Orbita-do-Saber-main/` | Murilo Dias | Epic 02 |

**Fora desta lista, de propósito:** teclas canônicas (RJ-15), partida de até três minutos (RJ-08) e o SDK
`Arcade` com o validador de pacote. O SDK e o validador mudam `contratos/`, e isso precisa da decisão dos quatro
grupos. RE-20 (as três mudanças de `docs/campo.md`) é da turma: o G4 não escreve esse arquivo nem inventa dados
de campo.

---

## Epic 01 — Pacote do jogo no formato da plataforma

### Objetivo

Os dois jogos do G4 (Snake e Órbita do Saber) podem ser enviados à plataforma e aceitos na curadoria sem ajuste
manual, porque o manifesto e o banco de questões seguem o contrato comum.

### Atores

- **Curador** (G1/G2): recebe o pacote, valida e aprova o jogo.
- **Professor**: edita o banco de questões do jogo.
- **Jogador**: joga o jogo publicado no fliperama.

### Regras de negócio

- RN-01: O pacote tem na raiz `index.html`, `game.json` e o banco de questões.
- RN-02: O manifesto tem os campos `id`, `nome`, `versao`, `autores`, `descricao`, `controles`, `entrada`, `capa`,
  `classico_referencia`, `mecanica`, `tema`, `nivel` e `questoes`.
- RN-03: O banco tem `tema`, `nivel` (iguais aos do manifesto) e `questoes`. Cada questão tem `id` (texto único,
  como `q1`), `enunciado`, `alternativas` (pelo menos duas), `correta` (índice a partir de 0), `explicacao` e
  `fonte`. O jogo lê esse arquivo; não basta renomear campos se o código continuar no formato antigo.
- RN-03a: Formato completo, tipos e checklist em `jogos/docs/referencia/contrato-submissao-recreio-arcade.md`
  (contrato do portal G1 e do fliperama G3).
- RN-04: Questão sem fonte é reprovada.
- RN-05: O banco tem pelo menos 20 questões, sorteadas sem repetir na partida.
- RN-06: Mudar o formato do pacote não pode mudar o que o jogador vê nem a jogabilidade.

### User Stories

#### US-01 — Enviar o Snake à plataforma

**Como** curador **Quero** receber o pacote do Snake com manifesto e banco de questões no formato combinado
**Para** aprovar o jogo sem pedir correção ao G4.

##### Critérios de aceitação — Gherkin

```gherkin
Feature: Pacote do Snake no formato da plataforma

Scenario: Pacote completo é aceito
  Given o pacote do Snake com o manifesto e o banco de questões na raiz
  When o curador envia o pacote para validação
  Then a validação não aponta campo faltando no manifesto
  And a validação não aponta questão fora do formato
  And o jogo aparece como pronto para aprovação

Scenario: Questão sem fonte é apontada
  Given o banco de questões do Snake com uma questão sem fonte
  When o curador envia o pacote para validação
  Then a validação aponta a questão sem fonte pelo seu identificador
  And o jogo não fica pronto para aprovação

Scenario: O jogo continua igual para quem joga
  Given o Snake publicado a partir do novo pacote
  When o jogador abre o jogo e responde a uma pergunta
  Then ele vê o enunciado, as alternativas e a explicação como antes
```

#### US-02 — Enviar o Órbita do Saber à plataforma

**Como** curador **Quero** receber o pacote do Órbita do Saber com os nomes de campo combinados
**Para** aprová-lo pela mesma validação dos outros jogos.

##### Critérios de aceitação — Gherkin

```gherkin
Feature: Pacote do Órbita do Saber no formato da plataforma

Scenario: Pacote com os campos combinados é aceito
  Given o pacote do Órbita do Saber
  When o curador envia o pacote para validação
  Then a validação não aponta campo faltando no manifesto nem no banco de questões
  And o jogo aparece como pronto para aprovação

Scenario: Banco com menos de 20 questões válidas
  Given um banco do Órbita do Saber com 19 questões válidas
  When o jogador abre o jogo
  Then o jogo avisa que o banco de questões está incompleto
  And o botão de iniciar fica desativado

Scenario: Professor adiciona uma questão no formato combinado
  Given o banco do Órbita do Saber com 100 questões
  When o professor adiciona uma questão completa no formato combinado
  Then o jogo informa 101 questões carregadas
```

### Fora de escopo

- Criar o validador de pacote ou o SDK `Arcade` (dependem de `contratos/`).
- Escrever questões novas ou trocar o tema dos jogos.
- Mudar teclas, duração da partida ou visual.

### Dúvidas

- ~~Qual valor de `nivel`?~~ Resolvido em 28/11: "ensino médio técnico", nos dois jogos.
- ~~Quem entra em `autores`?~~ Resolvido em 28/11: Murilo Dias, Caio Chiabai e Arthur Valentim, nos dois jogos.
- ~~O Snake mantém o `perguntas.js`?~~ Resolvido em 28/11: mantém como está. O banco no formato da plataforma é
  acrescentado ao pacote, com as mesmas questões. Risco: duas cópias das questões; quem editar uma precisa editar a
  outra até os quatro grupos revisarem a constituição.

---

## Epic 02 — Órbita do Saber na máquina do fliperama

### Objetivo

O Órbita do Saber funciona igual na máquina do fliperama, que fica sem rede e não pode guardar dado de jogador:
mesmo visual sem internet e nenhum placar ou apelido salvo no navegador.

### Atores

- **Jogador**: joga no fliperama, sem mouse, com o teclado da máquina.
- **Operador do fliperama** (G3): liga a máquina e abre os jogos.

### Regras de negócio

- RN-07: Sem rede. Todos os arquivos que o jogo usa estão dentro do pacote; nada vem de CDN.
- RN-08: O jogo não guarda placar, apelido nem preferência no navegador ou em arquivo.
- RN-09: Durante a sessão aberta, o jogo pode mostrar os melhores placares daquela sessão.
- RN-10: O texto continua legível a dois metros da tela, a partir de 1024×768.
- RN-11: A jogabilidade, as perguntas e a revisão de erros não mudam.

### User Stories

#### US-03 — Jogar sem internet com o mesmo visual

**Como** jogador **Quero** ver o jogo com as mesmas letras e o mesmo visual na máquina sem internet
**Para** ler as perguntas e o placar como no teste em sala.

##### Critérios de aceitação — Gherkin

```gherkin
Feature: Órbita do Saber sem rede

Scenario: Máquina sem internet mostra o visual completo
  Given a máquina do fliperama sem conexão com a internet
  When o jogador abre o Órbita do Saber
  Then o título, o placar e as perguntas aparecem na fonte do jogo
  And nenhum texto fica cortado ou fora do lugar a 1024×768

Scenario: O jogo não tenta acessar a internet
  Given a máquina do fliperama sem conexão com a internet
  When o jogador joga uma partida completa
  Then o jogo não fica esperando nada carregar
  And nenhum aviso de erro de rede aparece
```

#### US-04 — Não guardar dados do jogador

**Como** jogador **Quero** que meu apelido e meu placar não fiquem salvos na máquina
**Para** que o próximo aluno não veja nem altere meus dados.

##### Critérios de aceitação — Gherkin

```gherkin
Feature: Órbita do Saber sem dados guardados

Scenario: Ranking vale só para a sessão aberta
  Given o jogador gravou suas iniciais no ranking
  When o jogo é fechado e aberto de novo
  Then o ranking aparece vazio
  And o recorde aparece zerado

Scenario: Ranking da sessão continua funcionando
  Given dois jogadores terminaram partidas na mesma sessão
  When o segundo jogador abre o ranking
  Then ele vê os dois placares em ordem do maior para o menor

Scenario: Escolha de mudo não fica salva
  Given o jogador desligou o som
  When o jogo é fechado e aberto de novo
  Then o jogo abre com o som ligado
```

### Fora de escopo

- Receber o mudo e enviar o placar pela plataforma (mensagens `ARCADE_MUDO` e `PLACAR`): depende do SDK em
  `contratos/`.
- Teclas canônicas e partida de até três minutos.
- Trocar o estilo visual por pixel art com fonte bitmap.

### Dúvidas

- A constituição do G4 (Princípio V) manda guardar o ranking com `localStorage`, e o contrato da plataforma (RJ-18)
  proíbe. O Órbita segue RJ-18 com um desvio registrado; a correção da constituição é decisão dos quatro grupos.
  [NEEDS CLARIFICATION]
- A fonte do jogo pode ir no pacote (licença livre) ou o jogo passa a usar só fontes do sistema? [NEEDS CLARIFICATION]
