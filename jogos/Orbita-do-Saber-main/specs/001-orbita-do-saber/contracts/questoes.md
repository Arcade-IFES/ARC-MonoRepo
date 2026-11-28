# Contract: `questoes.json` (Question Bank)

The game and the teacher share this file format. It replaces the `perguntas.js` contract of Principle VI under
deviation D-1, and it is also the Recreio Arcade bank pointed to by `game.json` (`bancoQuestoes`).

## File

- Name: `questoes.json`, next to `index.html`, UTF-8.
- Read with `fetch` when the page loads, so the page MUST be served over HTTP (deviation D-2).

## Shape

```json
{
  "titulo": "Mulheres que transformaram o mundo",
  "versao": "1.0.0",
  "instrucoes": "...",
  "questoes": [
    {
      "id": 2,
      "pergunta": "Qual matemática escreveu o primeiro algoritmo destinado a ser processado por uma máquina?",
      "alternativas": ["Ada Lovelace", "Marie Curie", "Katherine Johnson", "Grace Hopper"],
      "resposta": 0,
      "explicacao": "Ada Lovelace descreveu um método para calcular números de Bernoulli...",
      "fonte": "https://www.sciencehistory.org/..."
    }
  ]
}
```

| Field | Meaning | Rules |
|-------|---------|-------|
| `id` | Identifier | Unique number (Recreio Arcade) |
| `pergunta` | Statement | Non-empty; at most two lines in the strip, readable in 15 s |
| `alternativas` | Alternatives | Exactly 4 non-empty texts; at most 26 characters each so two lines fit an asteroid |
| `resposta` | Correct index | Integer from 0 to 3; the game shuffles the positions |
| `explicacao` | Explanation | Non-empty; shown after a wrong answer and in the end review |
| `fonte` | Source | Non-empty public URL |

## Game behavior

| Condition | Behavior |
|-----------|----------|
| File missing, not served, or not valid JSON | Strip shows "ERRO" and "Não foi possível carregar questoes.json — abra o jogo por um servidor local."; "INSERIR FICHA" disabled |
| An entry breaks a rule above | That entry is skipped; the console lists the skipped `id`s |
| Fewer than 20 valid entries | Same "ERRO" behavior (the message says how many valid questions were found) |
| 20 or more valid entries | Strip shows "PRONTO" and "<n> questões sobre mulheres carregadas. Insira uma ficha para começar." |
| More questions than a match uses | The queue never repeats a question until all were used |

## Content rules

- Original wording, pt-BR; no copying from exams, textbooks, or other games (Principle VIII).
- Theme: women who transformed the world (O-VII).
- 100 questions in the shipped file.
