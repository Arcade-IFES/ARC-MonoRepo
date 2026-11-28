# Órbita do Saber — Arcade IFES

Órbita do Saber é um jogo arcade educativo para o navegador, no estilo dos jogos de nave dos anos 1980. A nave enfrenta ondas de invasores e, a cada onda limpa, quatro asteroides trazem as alternativas de uma pergunta sobre mulheres que transformaram o mundo. Acertar dá pontos e um reforço; errar mostra a resposta certa com a explicação e nunca custa uma nave.

O jogo é documentado com o fluxo do **Spec-Kit**: constituição, especificação, plano, tarefas e implementação. Os artefatos ficam em `.specify/memory/constitution.md` e `specs/001-orbita-do-saber/`.

## O que há nesta documentação

- **[Guia Spec-Kit + Caveman do Grupo](guia-speckit-caveman.md):** como o grupo usa o Caveman em cada fase do Spec-Kit, com prompts, regras e cuidados.
- **[Aplicação no projeto](aplicacao-no-projeto.md):** a revisão da feature `001-orbita-do-saber` com Caveman, as correções aplicadas e o resultado.
- **Exercícios da aula 12:** as tarefas que levaram ao guia.
- **Referência:** os comandos do Spec-Kit e o guia da constituição.

## Como ver esta documentação localmente

```bash
pip install mkdocs-material
mkdocs serve
```

Depois, abra `http://127.0.0.1:8000`.

## Como jogar

Na pasta do jogo, rode `python3 -m http.server 8000` e abra `http://localhost:8000`. O jogo lê o `questoes.json`, por isso precisa de um servidor local (desvio D-2 da constituição). Os controles e as regras estão no `README.md`.
