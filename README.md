# Snake — Fliperama Ifes

Um jogo de cobrinha no estilo dos fliperamas antigos, com perguntas sobre bancos de dados, do inicial ao avançado.
Coma frutas para crescer e pontuar, e, de tempos em tempos, responda a uma pergunta para ganhar um
bônus. Feito para os estudantes do Ifes.

**Versão:** aparece no topo do jogo e na página de Releases

## Como abrir

1. Baixe a pasta do jogo (ou o `.zip` da página de Releases do GitHub) e extraia.
2. Dê dois cliques no arquivo `index.html`. Ele abre no navegador.

Não precisa instalar nada, nem de internet, nem de servidor. Funciona no computador e no celular.

## Como jogar

Guie a cobra pela grade de 20 por 20. A partida termina quando a cabeça bate em uma parede ou no próprio
corpo. Você tem uma vida só.

| Ação | Computador | Celular |
|------|------------|---------|
| Mover | Setas ou W, A, S, D | Deslizar o dedo na tela ou usar os botões de direção |
| Pausar e continuar | P ou Esc, ou o botão "Pausar" | Botão "Pausar" |
| Responder à pergunta | Teclas 1, 2, 3 ou 4 | Tocar na alternativa |
| Ligar ou desligar o som | M | Botão "Som" |

Uma contagem 3-2-1 aparece antes do primeiro movimento da partida e depois de cada pausa ou pergunta.
A cobra não pode dar meia-volta de uma vez. Ela começa devagar e vai ficando mais rápida a cada fruta, até
um limite de velocidade.

### A fruta "?"

A cada 5 frutas aparece uma fruta especial com um "?". Ao comê-la, o jogo para e mostra uma pergunta com
quatro alternativas e 15 segundos para responder.

- **Acertou:** você ganha 50 pontos e um bônus temporário, sempre nesta ordem, que se repete:
  1. **Câmera lenta:** a cobra anda na metade da velocidade (8 s).
  2. **Atravessar o corpo:** a cobra passa pelo próprio corpo, mas a parede continua fatal (8 s).
  3. **Pontos em dobro:** tudo que você ganha vale o dobro (10 s).
  4. **Escudo:** absorve uma batida (uma vez, ou 30 s).
- **Errou ou o tempo acabou:** o jogo mostra a resposta certa e uma explicação, zera o combo e a cobra
  fica mais rápida por um tempo (**Turbo**, 8 s). Errar nunca acaba a partida.

Só um efeito fica ativo por vez: o novo substitui o anterior. O tempo dos efeitos só corre enquanto você
joga (não durante a pausa nem durante as perguntas).

### Pontuação

- Cada fruta vale 10 pontos, multiplicados pelo **combo**.
- O combo sobe a cada 5 frutas seguidas (x1, x2, ... até x5). Uma resposta certa também conta como uma
  fruta seguida. Errar ou deixar o tempo acabar volta o combo para x1.
- Cada resposta certa dá 50 pontos de bônus (sem multiplicar pelo combo).

### Fim de jogo e ranking

No fim, o jogo mostra a **revisão das perguntas** que você errou, com a resposta certa e a explicação, e pede um
**apelido** de 1 a 9 letras (A-Z) ou números. Se o apelido estiver vazio ou passar de 9 caracteres, o jogo diz o que
corrigir e não segue. Ao confirmar:

- dentro do fliperama do Recreio Arcade, o jogo envia a mensagem `PLACAR` com pontos, duração, acertos, erros e
  tema, só para a origem que mandou o `ARCADE_INIT`;
- se a pontuação entrar no top 10, o apelido entra no ranking.

O ranking vale **só para a sessão aberta**: fica na memória e some quando o jogo fecha. A máquina do fliperama é
compartilhada e não pode guardar dado de jogador (RJ-18), então o jogo não grava placar, apelido nem a escolha de
som no navegador. Ele sempre abre com o som ligado.

Para conferir o placar num iframe que faz o papel do fliperama, rode `tests/validar-placar.mjs` (instruções no
começo do arquivo).

## Como editar as perguntas

O banco oficial é o arquivo `questoes.json`, no formato da plataforma Recreio Arcade. Abra-o em qualquer
editor de texto. Cada questão tem este formato:

```json
{
  "id": "q5",
  "enunciado": "Qual é a função de uma chave primária?",
  "alternativas": ["Identificar cada linha de forma única", "Ordenar a tabela por nome", "Criptografar os dados", "Apagar linhas repetidas sozinha"],
  "correta": 0,
  "explicacao": "A chave primária identifica cada linha de modo único, sem repetição.",
  "fonte": "PostgreSQL 19 Documentation, seção 5.5.4 \"Primary Keys\". https://www.postgresql.org/docs/19/ddl-constraints.html",
  "materia": "Fundamentos"
}
```

- `id`: identificador único em texto (`q1`, `q2`...).
- `enunciado`: no máximo 160 caracteres.
- `alternativas`: pelo menos 4 itens de até 40 caracteres cada. O jogo embaralha ao mostrar e, se houver
  mais de 4, sorteia 3 erradas.
- `correta`: a posição da alternativa certa, contando a partir de 0.
- `explicacao`: uma explicação curta, mostrada depois da resposta.
- `fonte`: uma referência real que confirme a resposta (documentação oficial ou livro, com seção ou
  endereço). Questão sem fonte é reprovada pela curadoria.
- `materia`: o tópico. O jogo alterna entre os tópicos e não repete uma pergunta até usar todas.

O `tema` e o `nivel` no começo do arquivo precisam ser iguais aos do `game.json`.

Quando o jogo é aberto com dois cliques no `index.html`, o navegador não deixa ler o `questoes.json`. Nesse
caso o jogo usa a reserva `perguntas.js`, com as mesmas perguntas no formato antigo (`q`, `a` com a certa
primeiro, `e` e `m`). **Ao editar uma pergunta, edite os dois arquivos.** Para conferir que eles estão iguais,
rode `node tests/conferir-questoes.mjs` nesta pasta.

Perguntas fora do formato são ignoradas (o console do navegador lista quais). Se nenhum banco tiver
pergunta válida, a tela inicial mostra "Perguntas não encontradas. Verifique o arquivo questoes.json (ou
perguntas.js)." e o botão "Jogar" fica desativado.

O jogo acompanha 60 perguntas de bancos de dados, em 6 tópicos, do mais inicial ao mais avançado:
Fundamentos, Modelagem, SQL básico, SQL avançado, Transações e índices, e NoSQL e arquitetura.

## Testes da lógica

Abra `index.html#teste` (o mesmo arquivo, com `#teste` no final do endereço) para rodar as verificações
automáticas das regras do jogo. A página mostra "ok" ou "falhou" para cada uma.

## Créditos

- **Código, arte e som:** feitos para este projeto. Os gráficos são desenhados pelo próprio jogo e os sons
  e a música são gerados na hora pelo navegador (Web Audio), sem arquivos de áudio.
- **Perguntas:** escritas para este projeto, sem cópia de provas, livros ou de outros jogos. A referência que
  confirma cada resposta está no campo `fonte` do `questoes.json`.
- **Ferramenta de especificação:** [GitHub Spec Kit](https://github.com/github/spec-kit).

## Versões e publicação

O jogo usa versionamento semântico (`MAIOR.MENOR.CORREÇÃO`). O número mora em um só lugar: a constante
`VERSAO` no começo do script de `index.html`.

A versão sobe sozinha a cada commit na `main` (inclusive na junção de um Pull Request). O GitHub Actions
aumenta o número em `VERSAO`, faz um commit `chore: versão X.Y.Z [skip ci]`, cria a tag `vX.Y.Z` e publica a
Release com o `.zip` do jogo. Como o número sobe:

- mensagem com `BREAKING CHANGE` ou `tipo!:` (por exemplo `feat!:`): sobe o MAIOR (2.0.0);
- mensagem que começa com `feat`: sobe o MENOR (1.1.0);
- qualquer outro commit: sobe a CORREÇÃO (1.0.1).

Não mude `VERSAO` à mão. Para escolher o tipo de aumento, use o título do Pull Request no formato
`feat: ...`, `fix: ...` ou `feat!: ...`, porque é ele que aparece na mensagem da junção.

## Para quem desenvolve

O jogo é desenvolvido com o método Spec Kit. A constituição está em `.specify/memory/constitution.md` e a
especificação, o plano e as tarefas estão em `specs/001-snake-game/`.

Arquivos do jogo:

- `index.html`: o jogo inteiro (HTML, CSS e JavaScript, sem dependências)
- `game.json`: o manifesto do jogo para a plataforma Recreio Arcade
- `questoes.json`: o banco de perguntas oficial, com a fonte de cada uma
- `perguntas.js`: a reserva do banco, usada quando o jogo é aberto com dois cliques
- `capa.png`: a capa do jogo (captura da tela de título)
- `tests/conferir-questoes.mjs`: confere que `questoes.json` e `perguntas.js` têm as mesmas perguntas
- `.github/workflows/release.yml`: publicação automática das Releases
