# Guia de Contribuição — Fliperama Local (G3)

> Fluxo de branches no monorepo da turma, padrão de commits e mapa de versões.

---

## 1. Fluxo de branches

O código do G3 vive em `fliperama-local/` dentro de [`Arcade-IFES/ARC-MonoRepo`](https://github.com/Arcade-IFES/ARC-MonoRepo). O repositório anterior do grupo (`nribjoaovictor/Fliperama-`) fica como histórico e para a demonstração web.

| Branch | Propósito |
| --- | --- |
| `main` | Código estável do monorepo, compartilhado pelos quatro grupos |
| `feature/<nome>` | Uma branch por funcionalidade, criada a partir de `main` |
| `fix/<nome>` | Uma branch por correção, criada a partir de `main` |

**Regras:**

- Cada tarefa tem a própria branch (`feature/` ou `fix/`).
- A integração com `main` acontece só por pull request, aprovado e mergeado por uma pessoa do G3.
- Nunca faça commit direto na `main`.
- O PR do G3 só altera arquivos dentro de `fliperama-local/`. Mudança em `contratos/` é decidida pelos quatro grupos.
- O monorepo não tem CI para o G3. Todo PR traz colada a saída de `npm test && npm run lint && npm run build`, executados dentro de `fliperama-local/`.
- Em issues do Multica, o título do PR leva o ID da issue gerado pelo Multica.

```text
main ─────────────────────────────────────── main
  └── feature/timeout-jogo ───── PR ──────┘
  └── fix/foco-identificacao ─── PR ──────┘
```

---

## 2. Padrão de commits (Conventional Commits)

Todos os commits seguem o formato:

```text
<tipo>: <descrição curta>
```

### Prefixos

| Prefixo | Quando usar |
| --- | --- |
| `feat:` | Nova funcionalidade |
| `fix:` | Correção de bug |
| `docs:` | Alteração em documentação |
| `chore:` | Tarefas de manutenção (dependências, configs) |
| `refactor:` | Reestruturação de código sem mudar comportamento |

### Exemplos práticos

```text
feat: implementar sincronização de catálogo com a API
feat: adicionar tela de identificação do jogador
fix: corrigir escrita atômica do catalogo.json em queda de energia
fix: tratar timeout de 15s para jogos que não carregam
docs: documentar fluxo de reenvio da fila de placares
chore: atualizar dependências do Fastify para v5.13
refactor: extrair máquina de estados da sessão para módulo próprio
```

### Regras

- Descrição em português, letra minúscula, sem ponto final.
- Primeira linha com no máximo 72 caracteres.
- Corpo opcional para explicar o "porquê" quando não for óbvio.
- O commit sai com o `git config user.name` e `user.email` do próprio integrante. Isso vale também para commits feitos por agentes no runtime do integrante.

---

## 3. Mapa de versões (SemVer 2.0.0)

O projeto segue [Semantic Versioning 2.0.0](https://semver.org/lang/pt-BR/): `MAJOR.MINOR.PATCH`.

| Versão | Marco | Escopo |
| --- | --- | --- |
| `v0.1.0` | Primeira versão navegável | Quiosque funcional com fila local e sincronização com a API |
| `v0.1.1` | Correções iniciais | Ajustes na fila offline ou correções de layout |
| `v0.2.0` | Funcionalidades incrementais | Ordenação de catálogo ou tela de configurações locais |
| `v1.0.0` | Homologação final | Integração física final do quiosque e homologação em produção |

### Regras de incremento

| Componente | Quando incrementar |
| --- | --- |
| **PATCH** (`0.1.x`) | Correções de bugs que não alteram a interface ou o comportamento público |
| **MINOR** (`0.x.0`) | Novas funcionalidades retrocompatíveis |
| **MAJOR** (`x.0.0`) | Mudanças que quebram compatibilidade ou marco de produção |

> Enquanto a versão for `0.x.y`, mudanças de interface são esperadas e permitidas em incrementos MINOR.

---

## 4. Issues e revisão

Cada pendência vira uma issue no project **Plataforma Local** do workspace do G3 no Multica, seguindo o [template de issue](docs/referencia/template-issue-multica.md), com:

- o requisito de origem (`RE-20`, `RE-21` ou `RE-22`) e os RF envolvidos;
- critérios de aceitação em Gherkin;
- o que fica fora do escopo;
- um checklist manual para o que não dá para testar com `node --test`.

O Spec-Kit não é usado no monorepo. O histórico das especificações anteriores está em [`docs/referencia/spec-kit.md`](docs/referencia/spec-kit.md).

---

## 5. Resumo rápido

```text
1. Crie a branch: git checkout -b feature/<nome> main
2. Desenvolva dentro de fliperama-local/ e faça commits: feat: descrição curta
3. Rode npm test && npm run lint && npm run build em fliperama-local/
4. Abra o PR para main do ARC-MonoRepo com a saída dos comandos colada
5. Uma pessoa do G3 lê o PR, aprova e faz o merge
```
