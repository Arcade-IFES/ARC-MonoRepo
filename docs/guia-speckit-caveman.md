# Guia Spec-Kit + Caveman do Grupo

Este guia diz como o grupo usa o **Caveman** (respostas concisas) em cada fase do **Spec-Kit** no Órbita do Saber. Ele resume o que aprendemos nos exercícios da aula 12 e na revisão da feature `001-orbita-do-saber`, e segue o mesmo formato do guia do Snake.

## A ideia em uma frase

O Spec-Kit gera artefatos longos de propósito. O Caveman serve para **revisar e resumir** esses artefatos rápido, mas **não substitui** o artefato nem a conferência humana.

## Qual nível usar

| Nível | Quando usar | Quando não usar |
|---|---|---|
| `lite` | Registrar uma decisão; resumir `plan.md` para o revisor do PR ou o professor | — |
| `full` | Revisões do dia a dia: comparar artefatos, listar lacunas | Registro oficial de uma decisão que precisa do "porquê" |
| `ultra` | Lembrete para quem já conhece o jogo | Como único registro: no Órbita perdeu os dois riscos da prova e os textos da interface (Tarefa 2) |
| `/caveman-review` | Revisar código contra a spec, um achado por linha | Ler código comprimido: leia o original |

**Regra:** o artefato do Spec-Kit continua sendo a fonte da verdade. O texto do Caveman é uma visão de trabalho.

## O fluxo, fase por fase

### 0. Spec de um jogo que já existe

Escreva a spec a partir do **README e da constituição**, não do código. Depois compare com o código. No Órbita, isso revelou cinco bugs; uma spec copiada do código teria descrito os bugs como requisitos.

### 1. `/speckit-specify` → `spec.md`

```text
/caveman full
Compare spec.md com o pedido original (campo Input) e com o README.
Liste apenas requisitos inventados, faltantes, ambíguos ou fora de escopo.
```

Ambiguidade vira pergunta no `/speckit-clarify`. Requisito sem número ("long enough", "shortly") ganha número na spec ou no plano.

### 2. `/speckit-plan` → `plan.md`

```text
/caveman lite
Resuma plan.md em:
Decisões:
Contratos:
Dados:
Riscos:
Desvios da constituição:
Dúvidas:
```

No Órbita, a linha "Desvios" é obrigatória: D-1 (`questoes.json`) e D-2 (servidor local) precisam de aprovação do revisor.

### 3. `/speckit-tasks` → `tasks.md`

```text
/caveman full
Compare tasks.md com spec.md, plan.md e o código já existente.
Liste tasks faltantes, fora de escopo, sem teste, em ordem errada
e marcadas [X] que não batem com a spec.
```

A última categoria foi a que mais achou coisa no Órbita: T030 e T039 estavam [X], mas o código e o README contradiziam a spec.

### 4. `/speckit-implement` → código

```text
/caveman-review
Compare o código implementado com spec.md.
Formato: arquivo:linha — divergência — teste necessário.
```

Cada achado precisa de um teste. Se dá para reproduzir no navegador, reproduza antes de corrigir (Playwright ou manual).

### 5. Fechamento da feature

```text
/caveman full
Resuma a feature em:
Spec:
Plano:
Tasks:
Implementação:
Riscos:
Próximo passo:
```

## Regras do grupo

1. **Confira todo achado na spec e no código** antes de agir. O "bônus sem multiplicador" parecia bug, mas era decisão da spec; o erro estava no README.
2. **Leia código sem compressão.** Para revisar lógica, use o arquivo original.
3. **Cite a versão junto com `arquivo:linha`.** As linhas mudam a cada correção (as da revisão são da 1.1.6).
4. **Cada achado termina numa decisão:** aceitar, adiar, rejeitar ou esclarecer. Registre a decisão.
5. **Teste antes da correção.** O `#teste` veio primeiro, e cada correção trouxe sua verificação.
6. **Uma correção, um commit, uma task.** Toda mudança vinda da revisão entra no `tasks.md` (Phase 11).
7. **README também é artefato.** Revise-o contra a spec, como as tasks.
8. **Rode `index.html#teste`** (por servidor local) depois de qualquer mudança. Todas as linhas precisam dar "ok".

## Checklist de revisão de uma feature

- [ ] `spec.md` comparada com o pedido original e o README; ambiguidades levadas ao `/speckit-clarify`
- [ ] Resumo `lite` do `plan.md` com riscos e desvios
- [ ] `tasks.md` comparado com spec, plan **e código**, incluindo tasks [X] divergentes
- [ ] `/caveman-review` do código, com um teste por achado
- [ ] Cada achado conferido no arquivo, com versão e decisão registradas
- [ ] Correções em commits separados e registradas como tasks
- [ ] `index.html#teste` todo "ok"
- [ ] Quickstart rodado no desktop e num celular real antes do merge

## Onde o Caveman ajudou e onde atrapalhou

| Ajudou | Atrapalhou |
|---|---|
| Achado com teste embutido: dois bugs reproduzidos em minutos | Resumo curto do código gerou um falso positivo (bônus sem multiplicador) |
| Categorias fechadas no prompt acharam tasks [X] que mentiam | `ultra` apagou os porquês e os riscos |
| Relatório da feature coube numa tela | Linhas citadas envelhecem a cada commit |
| Menos texto para discutir, decisão mais rápida | Sem conferir na spec, o grupo teria "corrigido" o código errado |
