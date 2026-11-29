import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

test('modo kiosk serve a aplicação, o catálogo e os jogos locais', async () => {
  const pasta = await mkdtemp(path.join(tmpdir(), 'fliperama-kiosk-'))
  const cwdOriginal = process.cwd()
  const modoOriginal = process.env.MODO_KIOSK

  try {
    await mkdir(path.join(pasta, 'dist'))
    await mkdir(path.join(pasta, 'data/jogos/demo'), { recursive: true })
    await writeFile(path.join(pasta, 'dist/index.html'), '<main>Atração</main>')
    await writeFile(path.join(pasta, 'data/jogos/demo/index.html'), '<main>Jogo local</main>')
    const catalogo = [{ id: 'demo', caminho: '/jogos/demo/index.html' }]
    await writeFile(path.join(pasta, 'data/catalogo.json'), JSON.stringify(catalogo))

    process.chdir(pasta)
    process.env.MODO_KIOSK = '1'
    const { criarApp } = await import('../server/server')
    const app = await criarApp()

    try {
      const raiz = await app.inject('/')
      assert.equal(raiz.statusCode, 200)
      assert.match(raiz.body, /Atração/)

      const saude = await app.inject('/health')
      assert.equal(saude.statusCode, 200)
      assert.equal(saude.json().status, 'ok')

      const jogos = await app.inject('/jogos')
      assert.equal(jogos.statusCode, 200)
      assert.deepEqual(jogos.json(), catalogo)

      for (const prefixo of ['/jogos', '/arquivos-jogos']) {
        const jogo = await app.inject(`${prefixo}/demo/index.html`)
        assert.equal(jogo.statusCode, 200)
        assert.match(jogo.body, /Jogo local/)
        assert.equal((await app.inject(`${prefixo}/inexistente/index.html`)).statusCode, 404)
      }
    } finally {
      await app.close()
    }
  } finally {
    process.chdir(cwdOriginal)
    if (modoOriginal === undefined) delete process.env.MODO_KIOSK
    else process.env.MODO_KIOSK = modoOriginal
    await rm(pasta, { recursive: true, force: true })
  }
})
