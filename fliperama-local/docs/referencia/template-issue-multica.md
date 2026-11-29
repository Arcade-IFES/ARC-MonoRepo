# Template de issue do Multica (G3)

Modelo para todas as issues do project **Plataforma Local**. Copie o bloco abaixo para a descrição da issue e preencha cada seção. Se uma seção não se aplicar, escreva "Não se aplica" em vez de apagar.

Os critérios em Gherkin são escritos pelo integrante responsável, a partir do épico e do requisito no backlog. Não peça isso ao agente: esse texto é a evidência individual do Checkpoint 4.

## Título

```text
<tipo>(<tela ou módulo>): <o que muda, em poucas palavras>
```

Exemplos: `feat(jogo): timeout de carregamento e de partida`, `fix(identificacao): foco inicial no campo de matrícula`.

## Descrição

````markdown
## Requisito

- Origem na entrega: RE-20 | RE-21 | RE-22
- Requisitos do produto: RF-L.. (e RNF-L.., se houver)
- História do backlog: US-..

## De onde veio

<!-- Uma ou duas frases. Exemplos: "defeito conhecido na tela X", "apontamento do professor na Aula 12",
     "pendência registrada em docs/planejamento/backlog.md". Não cite teste de campo. -->

## Contexto

- `docs/planejamento/requisitos.md`, seção ..
- `docs/planejamento/backlog.md`, US-..
- Arquivos envolvidos: `src/...`, `server/...`

## Critérios de aceitação

```gherkin
# language: pt
Funcionalidade: <nome curto>

  Cenário: <caminho principal>
    Dado <estado inicial>
    Quando <ação do jogador ou do sistema>
    Então <resultado observável>

  Cenário: <caso de erro ou limite>
    Dado <estado inicial>
    Quando <ação>
    Então <resultado observável>
```

## Fora do escopo

- <o que não deve ser feito nesta issue, mesmo que pareça relacionado>
- Alterar `contratos/` ou qualquer arquivo fora de `fliperama-local/`

## Checklist manual de tela

<!-- O que não dá para testar com node --test: foco, teclas, timers, aparência a 1024x768. -->

- [ ] ...
- [ ] Tudo funciona só com teclado (setas, Enter, Esc), sem mouse
- [ ] Tela legível em 1024x768

## Definição de pronto

- [ ] Todos os cenários em Gherkin atendidos
- [ ] Lógica nova coberta por teste com `node --test` em `tests/`
- [ ] Saída de `npm test && npm run lint && npm run build` colada no PR
- [ ] PR com o ID da issue no título
- [ ] Comentários do Reviewer respondidos (corrigidos ou justificados)
- [ ] PR lido e aprovado por uma pessoa do G3 antes do merge
- [ ] Checklist manual conferido na `main` por outra pessoa depois do merge

## Dependências

- Bloqueada por: <ID da issue> | nenhuma
- Responsável: <nome> (Engineer: engineer-<nome>)
````

## Para a tabela da apresentação

Ao fechar a issue, registre:

| Campo | Onde pegar |
| --- | --- |
| Cycle Time | Histórico de status: de *In Progress* até *Done*, em horas corridas |
| Achados do Reviewer (contidos) | Comentários do Reviewer antes do merge |
| Defeitos escapados | Issues `fix` abertas a partir do checklist pós-merge |
| Justificativa | Atrasos causados pelo Multica (runtime fora do ar, reexecução do agente), sem alterar o Cycle Time |
