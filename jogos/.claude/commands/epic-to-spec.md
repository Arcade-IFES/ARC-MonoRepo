---
description: Recorta um épico de docs/epics.md e gera a entrada para /speckit.specify
argument-hint: <ID ou nome do épico>
---
Épico solicitado: $ARGUMENTS

1. Leia `docs/epics.md`.
2. Localize SOMENTE o épico solicitado. Ignore todos os outros.
3. Extraia: objetivo, atores, user stories, regras de negócio,
   cenários Gherkin (copiados literalmente), fora de escopo e dúvidas.
4. Marque toda lacuna com `[NEEDS CLARIFICATION: ...]`.
5. Gere um único bloco de texto pronto para colar em `/speckit.specify`,
   começando por "Origem: docs/epics.md — <ID do épico>".
Não escreva código. Não proponha stack.
