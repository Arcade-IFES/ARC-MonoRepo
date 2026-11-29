> Cópia de referência do contrato de submissão do portal (G1) e da integração com o fliperama (G3), recebida pelo G4 em 29/11/2026. O G4 não é dono deste texto: mudanças vêm de G1/G3. Formato da mensagem conferido em `fliperama-local/src/pages/Jogo/extrairPontuacao.ts`.

# Contrato de submissão — Recreio Arcade

Este contrato é uma lista reutilizável de requisitos para preparar jogos para
`https://recreio-arcade-portal.onrender.com/enviar`. Ele separa a validação do
pacote (G1) da integração de jogo com o fliperama (G3).

## 1. Repositório e versão enviada

- O repositório GitHub deve ser público.
- `index.html` e `game.json` devem estar na raiz da referência enviada.
- Envie uma branch ou tag cujo commit já contenha todos os arquivos corrigidos.
- Para uma versão publicada, mantenha `game.json.versao` igual à versão da tag,
  por exemplo `1.0.0` e `v1.0.0`.
- Atualizações mantêm o mesmo `id` do jogo e usam uma versão/tag nova.
- Não reutilize uma versão que já esteja pendente ou aprovada no portal.

## 2. Arquivos e caminhos

Arquivos mínimos na raiz:

```text
index.html
game.json
questoes.json
capa.png
```

Arquivos adicionais são permitidos. Os valores de `entrada`, `capa` e
`questoes` no manifesto precisam apontar para arquivos existentes na referência
enviada. Prefira caminhos relativos à raiz do repositório. A capa e as questões
podem estar em subpastas se os caminhos forem atualizados corretamente.

Limites informados pelo portal:

- Até 20 MB compactados.
- Até 100 MB descompactados.

## 3. Manifesto `game.json`

O arquivo precisa ser JSON válido e conter todos os campos abaixo, na raiz do
objeto. Não substitua campos por nomes alternativos, objetos aninhados ou
valores de outro tipo.

```json
{
  "id": "meu-jogo",
  "nome": "Meu Jogo",
  "versao": "1.0.0",
  "autores": ["Nome do Autor"],
  "descricao": "Descrição do funcionamento do jogo.",
  "controles": "Setas movimentam e espaço confirma.",
  "entrada": "index.html",
  "capa": "capa.png",
  "classico_referencia": "Pac-Man",
  "mecanica": "labirinto",
  "tema": "Matemática",
  "nivel": "Ensino fundamental",
  "questoes": "questoes.json"
}
```

Regras dos valores:

- `id`: texto único no portal, até 60 caracteres; somente `a-z`, `0-9` e hífen.
- `nome`, `descricao`, `controles`, `classico_referencia`, `tema` e `nivel`:
  textos não vazios.
- `versao`: versão semântica, por exemplo `1.0.0` ou `1.0.0-beta.1`.
- `autores`: vetor com pelo menos um nome não vazio.
- `mecanica`: exatamente `plataforma`, `labirinto`, `tiro`, `encaixe` ou
  `corrida`.
- `entrada`, `capa` e `questoes`: textos com caminhos para arquivos existentes.

## 4. Banco `questoes.json`

O arquivo precisa ser JSON válido. Deve haver pelo menos 20 questões, e cada
questão deve fornecer os campos abaixo:

```json
{
  "tema": "Matemática",
  "nivel": "Ensino fundamental",
  "questoes": [
    {
      "id": "q1",
      "enunciado": "Quanto é 7 × 8?",
      "alternativas": ["56", "48", "64", "54"],
      "correta": 0,
      "explicacao": "7 multiplicado por 8 é 56.",
      "fonte": "https://exemplo.com/referencia"
    }
  ]
}
```

- `tema` e `nivel`: textos não vazios; devem corresponder aos valores do
  manifesto.
- `questoes`: vetor com 20 ou mais itens.
- `id`: identificador textual não vazio; use valores únicos, como `q1`, `q2`.
- `enunciado`, `explicacao` e `fonte`: textos não vazios.
- `alternativas`: vetor de pelo menos duas alternativas textuais não vazias.
- `correta`: inteiro entre zero e o índice da última alternativa. `0` significa
  que a primeira alternativa é a resposta correta.

Se o jogo atualmente usa outra estrutura (por exemplo `pergunta`,
`resposta_correta` ou um banco embutido em JavaScript), adapte o carregador do
jogo para ler o formato acima e preserve a resposta correta. Não basta renomear
campos se o código continuar esperando a estrutura antiga.

## 5. Integração G3

O portal pode aceitar o pacote antes de testar a integração com o fliperama. Para
funcionar no G3, ao terminar uma partida:

- solicite um apelido de 1 a 9 caracteres, contendo somente letras `A-Z` e
  números;
- reúna os dados da partida, incluindo pontos, duração, acertos, erros e tema;
- envie uma mensagem `PLACAR` ao contêiner usando
  `window.parent.postMessage(...)`;
- permita os controles documentados para o jogo e para o fliperama.

Teste o jogo dentro de um iframe/fliperama além de testar a execução direta no
navegador. Use o formato de mensagem e a origem de destino acordados com o
fliperama; não invente uma API ou envie mensagens para qualquer origem.

## 6. Checklist antes de enviar

- [ ] Repositório público e referência acessível.
- [ ] `index.html`, `game.json`, `questoes.json` e capa presentes na referência.
- [ ] Manifesto contém os 13 campos obrigatórios, com tipos e valores válidos.
- [ ] Caminhos do manifesto resolvem para arquivos existentes.
- [ ] Banco contém pelo menos 20 questões válidas e índices corretos.
- [ ] Tema e nível do banco correspondem ao manifesto.
- [ ] Tamanhos compactado e descompactado estão dentro dos limites.
- [ ] `id` é o identificador correto e a versão ainda pode ser submetida.
- [ ] Commit contém as mudanças; tag e `versao` correspondem, se usar tag.
- [ ] Fluxo G3 e mensagem de placar testados no contêiner.

## 7. Publicar uma versão

Depois de revisar e commitar os arquivos:

```bash
git push origin main
git tag v1.0.0
git push origin v1.0.0
```

Use uma tag nova se `v1.0.0` já existir. No formulário do portal, informe o
repositório e exatamente a branch/tag que contém os arquivos validados. A
validação automática não substitui a curadoria.

## Anexo do G4 — formato da mensagem `PLACAR` aceito pelo fliperama (G3)

Lido em `fliperama-local/src/pages/Jogo/extrairPontuacao.ts` e `arcadeMessages.ts` (main, 29/11/2026):

```js
window.parent.postMessage({
  type: "PLACAR",
  jogo: "<id do game.json>",          // tem que ser igual ao id do jogo ativo
  payload: { pontos, duracao_s, acertos, erros, tema }   // pontos >= 0 obrigatório
}, origemDoArcadeInit);
```

- O fliperama aceita a mensagem só se `event.source` for o iframe ativo e `jogo` for o id ativo.
- O iframe roda com `sandbox="allow-scripts"`, sem `allow-same-origin`: `localStorage` lança erro e `fetch("questoes.json")` é bloqueado por CORS. Hoje o G3 embute o `questoes.json` e injeta o `PLACAR` no `fim()` do Órbita (`server/services/adaptacaoJogosService.ts`). Quando o jogo enviar o `PLACAR` sozinho, combinar com o G3 a retirada dessa adaptação.
- O fliperama envia `ARCADE_INIT` ao carregar o iframe; o jogo pode guardar `event.origin` dessa mensagem e responder só para ela, em vez de `"*"`.
