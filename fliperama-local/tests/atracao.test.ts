import assert from 'node:assert/strict'
import { test } from 'node:test'
import { deveIgnorarTeclaAtracao } from '../src/pages/Atracao/controleAtracao'

test('tecla repetida na atração não avança para o catálogo', () => {
  assert.equal(deveIgnorarTeclaAtracao(true), true)
  assert.equal(deveIgnorarTeclaAtracao(false), false)
})
