/**
 * ATENÇÃO: isto é um plugin do Vite, não código do Fastify.
 *
 * Só roda nos servidores do Vite (`npm run dev` / `start:local` e
 * `vite preview`), registrado em `vite.config.ts`. O servidor Fastify
 * (`server/server.ts`) não importa este arquivo. Ele fica em `server/utils/`
 * só porque essa pasta já está no `include` do `tsconfig.node.json`, que
 * também cobre o `vite.config.ts`.
 */
import { statSync } from 'node:fs'
import path from 'node:path'
import type { Plugin, Connect } from 'vite'

export const PREFIXO_JOGOS = '/jogos/'

function ehArquivo(caminho: string): boolean {
  try {
    return statSync(caminho).isFile()
  } catch {
    return false
  }
}

/**
 * Diz se uma URL pede um arquivo de jogo que não existe em `raiz`
 * (a pasta servida em /jogos/). URLs fora de /jogos/ nunca são afetadas.
 * Pasta (com ou sem barra final) conta como existente se tiver index.html.
 */
export function jogoInexistente(
  url: string,
  raiz: string,
  existe: (caminho: string) => boolean = ehArquivo,
): boolean {
  const pathname = url.split(/[?#]/)[0]
  if (!pathname.startsWith(PREFIXO_JOGOS)) return false

  let relativo: string
  try {
    relativo = decodeURIComponent(pathname.slice(PREFIXO_JOGOS.length))
  } catch {
    return true
  }

  const raizAbsoluta = path.resolve(raiz)
  const alvo = path.resolve(raizAbsoluta, relativo)
  if (alvo !== raizAbsoluta && !alvo.startsWith(raizAbsoluta + path.sep)) {
    return true
  }

  if (pathname.endsWith('/')) {
    return !existe(path.join(alvo, 'index.html'))
  }
  return !existe(alvo) && !existe(path.join(alvo, 'index.html'))
}

function middleware404(obterRaiz: () => string): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (req.url && jogoInexistente(req.url, obterRaiz())) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end('Jogo não encontrado')
      return
    }
    next()
  }
}

/**
 * O fallback de SPA do Vite responde 200 com o index.html do fliperama para
 * qualquer caminho inexistente, inclusive /jogos/<jogo-que-não-existe>/.
 * Este plugin devolve 404 só para /jogos/, no dev (`npm run dev`,
 * `start:local`) e no `vite preview`, para o fliperama detectar jogo
 * com `caminho` inválido (RF-L22).
 */
export function jogosInexistentes404(): Plugin {
  let pastaPublica = ''
  let pastaBuild = ''
  return {
    name: 'fliperama-jogos-404',
    configResolved(config) {
      pastaPublica = path.resolve(config.publicDir || path.join(config.root, 'public'), 'jogos')
      pastaBuild = path.resolve(config.root, config.build.outDir, 'jogos')
    },
    configureServer(server) {
      server.middlewares.use(middleware404(() => pastaPublica))
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware404(() => pastaBuild))
    },
  }
}
