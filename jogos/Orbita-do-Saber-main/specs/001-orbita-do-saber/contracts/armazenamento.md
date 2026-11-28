# Contract: Browser Storage

## Keys

| Key | Value | Written when |
|-----|-------|--------------|
| `orbita_ranking_v1` | JSON array of at most 10 `{ n, s, w, a, q, d }`, sorted by `s` descending | "GRAVAR PLACAR" |
| `orbita_mudo` | `"1"` (muted) or `"0"` | M or "♪ SOM" |

## Ranking API (`ranking` object in `index.html`)

| Function | Returns | Behavior |
|----------|---------|----------|
| `carregar()` | `Promise<Array>` | Uses `window.storage.get(chave, true)` when the host provides it, otherwise `localStorage`; any error returns `[]` |
| `gravar(lista)` | `Promise<boolean>` | Same order; `false` on failure |

A host (school server, arcade runner) can replace these two functions without touching the rest of the game.

## Failure behavior

- Storage blocked or full: the game keeps working; the ranking screen shows "Não foi possível salvar o ranking
  neste navegador." after a failed save, and "Nenhum placar gravado ainda. Seja o primeiro." when it is empty.
- Mute preference unreadable: the game starts with sound on.
