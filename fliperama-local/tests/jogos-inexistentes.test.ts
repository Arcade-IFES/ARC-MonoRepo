import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { jogoInexistente } from '../server/utils/jogosInexistentes'

async function comPastaJogos(executar: (raiz: string) => Promise<void> | void) {
  const base = await mkdtemp(path.join(tmpdir(), 'fliperama-jogos-'))
  const raiz = path.join(base, 'jogos')
  try {
    await mkdir(path.join(raiz, 'existe', 'assets'), { recursive: true })
    await writeFile(path.join(raiz, 'existe', 'index.html'), '<html></html>')
    await writeFile(path.join(raiz, 'existe', 'assets', 'jogo.js'), '')
    await writeFile(path.join(raiz, 'catalogo.json'), '[]')
    await writeFile(path.join(base, 'segredo.txt'), '')
    await executar(raiz)
  } finally {
    await rm(base, { recursive: true, force: true })
  }
}

test('jogo existente não é afetado (index, pasta, assets, query string)', async () => {
  await comPastaJogos((raiz) => {
    assert.equal(jogoInexistente('/jogos/existe/index.html', raiz), false)
    assert.equal(jogoInexistente('/jogos/existe/', raiz), false)
    assert.equal(jogoInexistente('/jogos/existe', raiz), false)
    assert.equal(jogoInexistente('/jogos/existe/assets/jogo.js?v=1', raiz), false)
    assert.equal(jogoInexistente('/jogos/catalogo.json', raiz), false)
  })
})

test('jogo inexistente é marcado para 404', async () => {
  await comPastaJogos((raiz) => {
    assert.equal(jogoInexistente('/jogos/naoexiste/index.html', raiz), true)
    assert.equal(jogoInexistente('/jogos/naoexiste/', raiz), true)
    assert.equal(jogoInexistente('/jogos/existe/assets/faltando.js', raiz), true)
  })
})

test('rotas fora de /jogos/ seguem para o Vite (fallback de SPA intacto)', async () => {
  await comPastaJogos((raiz) => {
    for (const url of ['/', '/manage', '/src/main.tsx', '/@vite/client', '/jogos']) {
      assert.equal(jogoInexistente(url, raiz), false, url)
    }
  })
})

test('caminho que escapa da pasta de jogos é recusado', async () => {
  await comPastaJogos((raiz) => {
    assert.equal(jogoInexistente('/jogos/../segredo.txt', raiz), true)
    assert.equal(jogoInexistente('/jogos/%2e%2e/segredo.txt', raiz), true)
    assert.equal(jogoInexistente('/jogos/%E0%A4%A', raiz), true)
  })
})
