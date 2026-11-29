# Órbita do Saber

## Pacote obrigatório do jogo

O jogo entregue para a atividade está na raiz da pasta com estes arquivos:

| Arquivo | Finalidade |
|---|---|
| `index.html` | Jogo completo em uma única página |
| `game.json` | Manifesto com os dados obrigatórios do jogo |
| `questoes.json` | Banco com 100 questões sobre mulheres, alternativas, gabaritos, explicações e fontes |
| `capa.png` | Imagem de capa autoral do jogo |
| `CREDITOS.md` | Declaração de autoria, pesquisa e créditos |

Abra `index.html` para jogar. Como o jogo carrega `questoes.json`, use um servidor local na pasta do projeto.

Jogo arcade educativo em HTML, CSS e JavaScript puros, no estilo dos fliperamas dos anos 1980. O jogador pilota uma nave contra ondas de invasores e, a cada onda limpa, enfrenta um campo de asteroides com uma pergunta de conhecimentos gerais. Acertar rende pontos e um reforço de combate.

O placar final entra em um ranking de dez posições com um apelido de 1 a 9 letras ou números.

---

## Como jogar

Deixe os arquivos na mesma pasta e abra o `index.html` por um servidor local. O jogo não exige instalação nem internet.

### Controles

| Ação | Teclado | Celular |
|---|---|---|
| Mover a nave | `←` `→` ou `A` `D` | botões ◀ ▶ ou arrastar o dedo na tela |
| Atirar | `espaço` | botão ATIRAR |
| Bomba (quando houver uma guardada) | `B` | botão BOMBA |
| Ligar ou desligar o som | `M` | botão ♪ SOM no topo |
| Pausar | `P` ou `Esc` | — |

---

## Como o jogo funciona

### O combate

Uma formação de invasores desce em direção à sua nave, movendo-se de lado e caindo um degrau a cada vez que encosta na borda. São três tipos:

| Inimigo | Cor | Pontos | Resistência |
|---|---|---|---|
| Peão | ciano | 25 | 1 tiro |
| Veloz | verde-limão | 40 | 1 tiro |
| Couraçado | rosa | 70 | 2 tiros |

De tempos em tempos um inimigo se solta da formação e **mergulha** em curva na sua direção: vale o triplo, mas colide com a nave. Um **disco rosa** também cruza o topo da tela de vez em quando, valendo de 200 a 800 pontos.

Se a formação alcançar a linha vermelha, você perde uma vida e ela é empurrada de volta para cima.

### A pontuação

O multiplicador é o coração da competitividade. Ele sobe a cada dez abates e vai até **x8**, mas **um único tiro recebido zera tudo**. Isso separa quem apenas sobrevive de quem domina o jogo.

- Onda limpa: 200 × número da onda
- Onda perfeita, sem levar dano: 1.000 extras
- Resposta certa na prova: 250 × número da onda

As ondas são multiplicadas pelo multiplicador ativo. A resposta certa **não**: saber vale o mesmo para todo mundo, mesmo para quem acabou de perder o multiplicador.

### A prova

Ao limpar cada onda, quatro asteroides entram flutuando com as alternativas escritas. Você tem **20 segundos** para atirar na resposta certa.

Acertar dá pontos e um reforço, num ciclo fixo que se repete:

1. **Escudo** — absorve um impacto sem custar vida **e sem zerar o multiplicador**
2. **Tiro triplo** — leque de três projéteis por duas ondas
3. **Cadência rápida** — quase o dobro da taxa de disparo por duas ondas
4. **Nave extra** — até o limite de cinco
5. **Tiro perfurante** — os projéteis atravessam os inimigos em vez de parar no primeiro, por duas ondas
6. **Bomba** — fica guardada (no máximo duas). Ao apertar `B`, limpa os tiros inimigos e os mergulhadores e causa 1 de dano em toda a formação. Não zera a onda sozinha
7. **Pontos em dobro** — dobra o multiplicador por uma onda
8. **Nave extra** — a segunda do ciclo, então ela aparece a cada quatro prêmios

O ciclo tem oito passos e a ordem ser fixa é proposital: o aluno aprende a sequência e passa a calcular se vale arriscar um chute quando o próximo prêmio é a nave extra.

Errar **não custa vida**. Você só perde o reforço daquela rodada, e a resposta correta aparece na faixa acima da tela, com a explicação, por pelo menos 4 segundos antes da próxima onda. No fim da partida, todas as questões erradas são listadas com a justificativa — é o momento didático do jogo.

### Fases especiais

A cada **cinco ondas** (5, 10, 15...) o combate normal dá lugar a uma fase especial, e a prova de conhecimento continua vindo logo depois. Elas se alternam:

| Onda | Fase | O que acontece |
|---|---|---|
| 5, 15, 25... | **Chefe** | Uma nave-mãe com barra de vida. Ela atira em leque e, conforme perde energia, fica mais rápida e passa a mirar em você (três estágios). O 1º chefe tem 40 de vida e cada chefe seguinte tem 20 a mais. Derrotá-lo vale 1.000 × onda × multiplicador e dá uma bomba |
| 10, 20, 30... | **Chuva de meteoros** | Sem inimigos: sobreviva 25 segundos destruindo o que cair. Meteoros grandes aguentam 3 tiros, os dourados valem 300. Colidir custa uma vida como qualquer outro dano |

Para mudar a frequência, edite a constante `ESPECIAL_A_CADA` no topo do script do jogo.

### A trilha sonora

Música chiptune gerada em tempo real, com um tema para cada momento: combate, prova (o ritmo acelera nos últimos 5 segundos), chefe (fica mais intenso a cada estágio) e chuva de meteoros. O volume da trilha é a constante `VOL_MUSICA`. O jogo abre sempre com o som ligado: a escolha de mudo vale só enquanto ele está aberto e não fica salva. Para trocar ou criar temas, veja a tabela `FAIXAS` e as funções `mCombate`, `mProva` e `mChefe`.

---

## Estrutura dos arquivos

```
index.html             → o jogo inteiro (motor, interface, ranking, trilha sonora)
questoes.json          → o banco de 100 questões sobre mulheres
capa.png               → imagem de capa
CREDITOS.md            → autoria e fontes
game.json              → manifesto do jogo
.github/               → workflow que cria a tag e o Release a cada push na main
.specify/ specs/ docs/ → Spec Kit: constituição, especificação e documentação do grupo
```

A separação é intencional: um professor pode editar o banco sem nunca abrir o código do jogo, e o histórico de versões mostra "adicionadas 40 questões de química" em vez de um diff gigante.

---

## O banco de questões

São **100 questões** sobre mulheres revolucionárias, cientistas, artistas, escritoras, atletas e lideranças:

| Conteúdo | Questões |
|---|---|
| Mulheres e suas contribuições históricas, científicas, artísticas, esportivas e sociais | 100 |

As questões são embaralhadas durante a partida e aparecem nos campos de asteroides.

### Como adicionar questões

O `questoes.json` segue o formato da plataforma Recreio Arcade (`jogos/docs/referencia/contrato-submissao-recreio-arcade.md`): `tema` e `nivel` na raiz, iguais aos do `game.json`, e a lista `questoes`. Copie um objeto da lista, mantendo todos os campos:

```json
{
  "id": "q101",
  "enunciado": "Qual matemática escreveu o primeiro algoritmo destinado a ser processado por uma máquina?",
  "alternativas": ["Ada Lovelace", "Marie Curie", "Katherine Johnson", "Grace Hopper"],
  "correta": 0,
  "explicacao": "Ada Lovelace descreveu um método para calcular números de Bernoulli na máquina analítica.",
  "fonte": "https://www.sciencehistory.org/education/scientific-biographies/ada-lovelace/"
}
```

Regras:

1. **`id` em texto e único** (`q1`, `q2`…) e **exatamente 4 alternativas** (uma por asteroide).
2. **O campo `correta` indica o índice da alternativa correta**, começando em zero. O jogo embaralha a ordem na hora de posicionar os asteroides.
3. **As alternativas precisam caber no asteroide**: o jogo quebra em até duas linhas, então nomes completos de até uns 26 caracteres funcionam. O enunciado aparece na faixa acima da tela e deve ser lido em poucos segundos.
4. **Toda questão deve ter `explicacao` e `fonte`**, para que a atividade também seja material de estudo.

Questões fora dessas regras são ignoradas (o console do navegador lista os `id`s). O jogo precisa de pelo menos **20 questões válidas** e usa todas as que houver, então dá para adicionar quantas quiser.

Se o `questoes.json` estiver faltando, inválido ou com menos de 20 questões válidas, o jogo avisa na faixa e desabilita o botão de iniciar.

---

## O ranking

Guarda as dez melhores partidas com apelido, pontos, onda alcançada, precisão de tiro e aproveitamento nas provas.

O ranking vale **só para a sessão aberta**: fica na memória e some quando o jogo fecha. A máquina do fliperama é compartilhada e não pode guardar dado de jogador (RJ-18), então o jogo não grava placar, apelido, recorde nem a escolha de som no navegador ou em arquivo.

## No fliperama

Ao abrir o jogo, o fliperama manda `ARCADE_INIT`; o jogo guarda a origem dessa mensagem. No fim da partida o jogador confirma um apelido de 1 a 9 caracteres (`A-Z` e `0-9`; vazio ou maior é recusado com o motivo na tela) e o jogo envia uma vez, só para aquela origem:

```js
{ type: "PLACAR", jogo: "orbita-do-saber", payload: { pontos, duracao_s, acertos, erros, tema } }
```

`acertos` e `erros` são das perguntas bônus da partida; `tema` vem do `questoes.json`. Aberto direto no navegador, não chega `ARCADE_INIT` e nada é enviado. Formato em `jogos/docs/referencia/contrato-submissao-recreio-arcade.md` (seção 5).

---

## Detalhes técnicos

- **Sem dependências.** Nenhuma biblioteca, nenhum build, nenhum `npm install`.
- **Canvas 2D** para o jogo, HTML e CSS para os menus e o placar.
- **Sprites em pixel art** desenhados por matrizes de texto no próprio código, sem arquivos de imagem.
- **Áudio via Web Audio API**, gerado em tempo real — efeitos e trilha sonora, sem arquivos de som.
- **Fontes Press Start 2P e Nunito dentro do pacote** (`fontes/`), então o jogo funciona sem internet com o mesmo visual.
- **Responsivo**, com controles de toque que aparecem automaticamente em telas pequenas.

---

## Escolhas de projeto

**Dificuldade única, sem seletor.** Se cada aluno escolhesse o próprio nível, o ranking não compararia nada. Todo mundo joga com três vidas e a mesma curva de dificuldade.

**O conteúdo não domina o jogo.** A pergunta é uma parada de vinte segundos entre ondas, não o loop principal. Isso mantém a tensão de arcade e faz o acerto parecer recompensa, não obrigação.

**Errar não pune.** Chutar custa apenas o prêmio, nunca uma vida. O objetivo é incentivar a tentativa e mostrar a explicação, não humilhar quem não sabe.

---

## Versões

O projeto segue [versionamento semântico](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`), e o número da versão aparece no canto do letreiro do jogo. O workflow `.github/workflows/versao.yml` cuida disso sozinho: a cada push na `main` ele

1. soma 1 ao patch da última tag (`v1.1.0` vira `v1.1.1`);
2. grava o novo número na constante `VERSAO` do jogo, num commit do bot com `[skip ci]`;
3. cria a tag `vX.Y.Z` e publica um Release no GitHub, com as notas geradas a partir dos commits.

Pushes que só mudam arquivos `.md` (a documentação) não geram versão.

Para um salto de minor ou major, edite `VERSAO` no jogo para o número desejado (por exemplo `"1.2.0"`) e faça o push. Quando a constante é maior que a última tag, o workflow publica exatamente esse número.

Como o bot commita na `main`, rode `git pull` antes do próximo push. Se a `main` tiver proteção de branch exigindo pull request, o bot não conseguirá gravar: libere o `github-actions[bot]` na regra.

| Versão | O que mudou |
|---|---|
| v1.0.0 | Primeira versão jogável: combate, provas com 20 questões sobre mulheres, reforços e ranking |
| v1.1.0 | Trilha sonora chiptune, três novos reforços (tiro perfurante, bomba, pontos em dobro) e fases especiais a cada cinco ondas (chefe e chuva de meteoros) |
| v1.1.1 em diante | Geradas pelo workflow; a lista completa está na página de Releases |

---

## Testes da lógica

Com o jogo aberto pelo servidor local, acrescente `#teste` ao endereço (`http://localhost:8000/#teste`). A página roda as verificações automáticas das regras (banco de questões, ciclo de reforços, multiplicador, fechamento da prova, alternativas no asteroide e ranking) e mostra "ok" ou "falhou" em cada uma.

---

## Para quem desenvolve

O jogo é documentado com o método Spec Kit, como o Snake:

- `.specify/memory/constitution.md`: a constituição (regras comuns do G4 e regras do Órbita, com os desvios D-1 e D-2);
- `specs/001-orbita-do-saber/`: especificação, plano, pesquisa, modelo de dados, contratos, quickstart e tarefas;
- `docs/`: site MkDocs com o Guia Spec-Kit + Caveman do grupo e os exercícios da aula 12 (`mkdocs serve`);
- `.claude/`, `.github/skills/`, `.gemini/`: os comandos `/speckit-*` para Claude Code, Copilot e Gemini.

---

## Créditos

Desenvolvido para uso educacional no Ifes. As questões foram escritas originalmente para este projeto, seguindo os conteúdos da BNCC do ensino médio, e não reproduzem provas de vestibular ou ENEM.

As fontes Press Start 2P e Nunito (SIL Open Font License 1.1) têm os créditos e a licença em [`CREDITOS.md`](CREDITOS.md#fontes-tipográficas) e em `fontes/OFL.txt`.
