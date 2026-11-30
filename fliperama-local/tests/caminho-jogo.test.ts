import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizarCaminho } from '../src/service/caminhoJogo'

const URL_FASTIFY = 'http://localhost:3000/arquivos-jogos/demo/index.html'

test('no desenvolvimento, o jogo continua sendo carregado do Fastify', () => {
  assert.equal(normalizarCaminho(URL_FASTIFY, true), URL_FASTIFY)
})

test('no build (kiosk e web), o jogo é carregado de /jogos/ na mesma origem', () => {
  assert.equal(normalizarCaminho(URL_FASTIFY, false), '/jogos/demo/index.html')
})

test('caminho que não é do Fastify não muda', () => {
  assert.equal(normalizarCaminho('/jogos/demo/index.html', true), '/jogos/demo/index.html')
  assert.equal(normalizarCaminho('/jogos/demo/index.html', false), '/jogos/demo/index.html')
})
