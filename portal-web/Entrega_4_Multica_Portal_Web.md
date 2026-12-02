# Entrega 4 do Recreio Arcade

**G1/G2 · Plataforma de Gestão · Evidências do trabalho no Multica**

O grupo documentou a execução local do Portal-Web e importou a versão atualizada para `ARC-MonoRepo/portal-web/`. As duas issues aparecem em **Done** no Multica e os dois PRs foram mesclados na branch `main`.

## Evidências por issue

### GRUP2-1 · Documentar a configuração local do Portal-Web

- **Antes.** O README listava a URL de `/health`, mas faltava orientar a criação inicial de `api/.env` no PowerShell e explicar como reconhecer que o banco respondeu.
- **Depois.** O README orienta a copiar `api/.env.example` para `api/.env` quando o arquivo local ainda não existir. Também orienta a abrir `http://localhost:3000/health` e procurar `"banco": "ok"`.
- **Revisão.** O Reviewer conferiu que a mudança ficou no README, testou a cópia no PowerShell e verificou os scripts documentados. Como o Docker estava indisponível naquele ambiente, verificou a resposta esperada de `/health` pela implementação da rota.
- **Evidência no GitHub.** [PR #5 mesclado na main](https://github.com/Arcade-IFES/Portal-Web/pull/5) · [README atualizado](https://github.com/Arcade-IFES/Portal-Web/blob/55f1ab9d50613f50786d7a1f0d0a05429ec1600d/README.md)

### GRUP2-2 · Importar o Portal-Web para o ARC-MonoRepo

- **Antes.** A pasta `portal-web/` continha apenas o arquivo `a.txt`.
- **Depois.** O PR adicionou 191 arquivos sob `portal-web/`, incluindo a API, o frontend e o README da primeira issue. O arquivo `a.txt` foi removido. O README importado é idêntico ao da versão atualizada do Portal-Web.
- **Revisão.** O Reviewer deu o parecer **Ready to merge** após conferir o escopo da importação e os registros de instalação e build. O Engineer registrou que `npm.cmd run install:all` e `npm.cmd run build:web` passaram em `portal-web/` com Node.js 24.
- **Evidência no GitHub.** [PR #23 mesclado na main](https://github.com/Arcade-IFES/ARC-MonoRepo/pull/23) · [Pasta antes da importação](https://github.com/Arcade-IFES/ARC-MonoRepo/tree/693d2806e44f82cdeceb5536cd81eaa49a60d40e/portal-web) · [Pasta após a importação](https://github.com/Arcade-IFES/ARC-MonoRepo/tree/49d478160ceb0aa32d3fd3bb536cd18d39c54fc6/portal-web)

## Tabela da Entrega 4

| Issue | Requisito | Tempo de ciclo · In Progress → Done | Achados do Reviewer | Defeitos encontrados após o merge |
|---|---|---|---|---|
| `GRUP2-1` | `RE-22` · Atualização do README | Cerca de 15 min (início inferido) | 0 pedidos de correção | 0 observados |
| `GRUP2-2` | Integração obrigatória · Publicação do Portal-Web em `portal-web/` no monorepo da turma | Cerca de 13 min | 0 pedidos de correção | 0 observados |

Os tempos são estimativas baseadas no histórico do Multica. Na `GRUP2-1`, a entrada em **In Progress** foi estimada pelo intervalo entre a criação da issue e a passagem para **In Review**. Na `GRUP2-2`, a estimativa vem da diferença entre as transições para **In Progress** e **Done**.

A importação para o monorepo era obrigatória, e cada grupo publicou seu trabalho na pasta correspondente. O grupo não observou defeitos após os merges. [Especificação do Recreio Arcade](https://paulossjunior.github.io/aula-extensao/trabalho/recreio-arcade/) · [Roteiro da Aula 14](https://paulossjunior.github.io/aula-extensao/plano-de-aula/aulas/aula-14-2026-11-23/#tarefa-de-casa-passo-a-passo)

## Horários confirmados no GitHub

Horário de Brasília em 30/11/2026.

| Issue | Abertura do PR | Merge do PR |
|---|---|---|
| `GRUP2-1` | 23:20:02 | 23:34:39 |
| `GRUP2-2` | 23:40:19 | 23:51:31 |

