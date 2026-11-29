# Contract: Version and Release

## Source of the version

- One line in `index.html`: `const VERSAO = "X.Y.Z";` at the start of a line.
- Shown in the marquee as `vX.Y.Z` (element `#ver`).

## Workflow `.github/workflows/versao.yml`

| Trigger | Push to `main`, except changes only in `**.md`, `.specify/**`, `.claude/**`, `.gemini/**`, `.github/skills/**`, `docs/**`, `mkdocs.yml` |
|---------|---|
| Next version | `.github/scripts/versionar.sh`: patch + 1 of the highest `vX.Y.Z` tag; if `VERSAO` is already higher (manual minor or major), publish it as is |
| Commit | `chore: versão X.Y.Z [skip ci]` by `github-actions[bot]`, only when `VERSAO` changed |
| Tag and Release | `vX.Y.Z` with generated notes |
| Concurrency | one run at a time (`versao-release`) |

## Rules

- Do not lower `VERSAO`. To publish a minor or major, raise it by hand before the push.
- If `main` is protected, allow `github-actions[bot]` to push.
- `game.json` `versao` MUST equal `VERSAO` (Recreio Arcade contract, ARC-3): the workflow writes both, a manual
  raise must change both, and `index.html#teste` checks it.
