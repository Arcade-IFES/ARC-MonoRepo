# Aula 13 — Notas do G4

Épico usado: **Epic 02 — Órbita do Saber na máquina do fliperama** (`jogos/docs/epics.md`), passado por
`/epic-to-spec` → `/speckit.specify` → `/speckit.clarify` → `/speckit.plan` → `/speckit.tasks`. Artefatos em
`jogos/Orbita-do-Saber-main/specs/002-orbita-maquina-fliperama/`.

## Tarefa 4 — A spec respeitou o épico?

1. **Escopo respeitado?** Sim. A spec cobre só US-03 e US-04. Os itens fora de escopo do épico (`ARCADE_MUDO`,
   `PLACAR`, teclas canônicas, três minutos, pixel art) aparecem só em Assumptions, não como requisito.
2. **Regra inventada?** Uma regra quase entrou: "a nota de falha ao salvar some" (FR/Edge Case). Ela não é regra
   nova; é consequência direta de RN-08 (se nada é gravado, não existe falha de gravação). Ficou como edge case,
   não como requisito. Nenhuma outra regra fora do épico.
3. **O que ficou `[NEEDS CLARIFICATION]`?** Duas dúvidas: fonte no pacote ou do sistema, e o conflito da
   constituição do G4 (Princípio V) com RJ-18. As duas foram respondidas no clarify (fontes no pacote; RJ-18 com
   o desvio D-3). Do Epic 01 continuam abertas as dúvidas de `nivel`, `autores` e `perguntas.js`.
4. **Gherkin preservado?** Sim, os cinco cenários foram copiados literalmente, em português, dentro da spec em
   inglês. Os requisitos (FR-001 a FR-007) apontam para eles sem reescrevê-los.
5. **O que reescrever no épico?** RN-09 ("pode mostrar os melhores placares da sessão") deveria dizer "mostra",
   porque o cenário "Ranking da sessão continua funcionando" exige isso. A dúvida da constituição deveria apontar
   que a decisão de `contratos/` é dos quatro grupos, para ninguém achar que a spec resolve isso.

## Tarefa 5 — As tasks estão boas?

1. **Dependências:** T001–T003 (arquivos diferentes) → T004 (testes primeiro) → US-03 e US-04 → polimento. As
   duas histórias não dependem uma da outra, só dividem o `index.html`.
2. **Tasks de outro épico?** Nenhuma. Nada de `game.json`, `questoes.json` (Epic 01) nem do Snake.
3. **Paralelizáveis:** T001, T002, T003 e T012. As de `index.html` são em sequência por ser um arquivo só.
4. **Cobertura dos cenários Gherkin:** os cinco têm task de implementação e task de validação (tabela "Gherkin
   coverage" no `tasks.md`). O cenário "não tenta acessar a internet" é o único que depende de medir requisições,
   por isso tem verificação no `#teste` e no navegador.
5. **A DSM precisa de atualização?** Não para o G4: a feature não cria nem remove dependência entre componentes.
   Mas o ranking deixa de existir no jogo entre sessões, e quem passa a guardar placar é a plataforma (G3) via
   `PLACAR`, quando o SDK sair. Vale registrar essa dependência futura na DSM da turma.
