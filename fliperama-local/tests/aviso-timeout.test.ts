import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  acaoLimpaAviso,
  processarTeclaCatalogo,
} from '../src/pages/Jogos/catalogoJogos'
import type { Jogo } from '../src/types/Jogo'

const jogos = [
  { id: 'a', nome: 'A' },
  { id: 'b', nome: 'B' },
] as unknown as Jogo[]

test('aviso some ao navegar com setas, abrir outro jogo ou voltar ao início', () => {
  for (const tecla of ['ArrowRight', 'ArrowLeft', 'Enter', 'Escape']) {
    const acao = processarTeclaCatalogo(tecla, jogos, 0, null)
    assert.equal(acaoLimpaAviso(acao), true, tecla)
  }
})

test('aviso continua quando a tecla não faz nada no catálogo', () => {
  for (const tecla of ['a', 'ArrowUp', 'Tab']) {
    const acao = processarTeclaCatalogo(tecla, jogos, 0, null)
    assert.equal(acaoLimpaAviso(acao), false, tecla)
  }
})

test('catálogo segue navegável por setas e Enter com o aviso na tela', () => {
  assert.deepEqual(processarTeclaCatalogo('ArrowRight', jogos, 0, null), {
    tipo: 'selecionar_indice',
    indice: 1,
  })
  assert.deepEqual(processarTeclaCatalogo('Enter', jogos, 1, null), {
    tipo: 'iniciar_jogo',
    jogo: jogos[1],
  })
})
