import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarControleInatividade, ehAtalhoNavegador, limiteInatividade, renovaInatividade } from '../src/controleInatividade'

test('somente catálogo e resultado têm limite de inatividade', () => {
  assert.equal(limiteInatividade('jogos'), 60_000)
  assert.equal(limiteInatividade('resultado'), 20_000)
  for (const tela of ['atracao', 'jogo', 'identificacao', 'manage']) {
    assert.equal(limiteInatividade(tela), undefined)
  }
})

for (const prazo of [60_000, 20_000]) {
  test(`um comando reinicia todo o prazo de ${prazo} ms`, ({ mock }) => {
    mock.timers.enable({ apis: ['setTimeout'] })
    const expirar = mock.fn()
    const controle = criarControleInatividade(prazo, expirar)

    controle.reiniciar()
    mock.timers.tick(prazo - 1)
    controle.reiniciar()
    mock.timers.tick(prazo - 1)
    assert.equal(expirar.mock.callCount(), 0)
    mock.timers.tick(1)
    mock.timers.tick(prazo)
    assert.equal(expirar.mock.callCount(), 1)
  })
}

test('sair da tela impede que o prazo anterior expire', ({ mock }) => {
  mock.timers.enable({ apis: ['setTimeout'] })
  const expirar = mock.fn()
  const controle = criarControleInatividade(20_000, expirar)
  controle.reiniciar()
  controle.cancelar()
  mock.timers.tick(20_000)
  assert.equal(expirar.mock.callCount(), 0)
})

test('bloqueia atalhos do navegador sem bloquear as teclas do jogador', () => {
  const tecla = { ctrlKey: false, altKey: false, metaKey: false, shiftKey: false }
  assert.equal(ehAtalhoNavegador({ ...tecla, key: 'w', ctrlKey: true }), true)
  assert.equal(ehAtalhoNavegador({ ...tecla, key: 'F11' }), true)
  for (const key of ['w', 'ArrowLeft', 'Enter', 'Escape', 'Tab']) {
    assert.equal(ehAtalhoNavegador({ ...tecla, key }), false)
  }
  assert.equal(ehAtalhoNavegador({ ...tecla, key: 'Tab', altKey: true }), false)
})

test('autorrepetição não renova a inatividade', ({ mock }) => {
  mock.timers.enable({ apis: ['setTimeout'] })
  const expirar = mock.fn()
  const controle = criarControleInatividade(20_000, expirar)

  assert.equal(renovaInatividade({ repeat: false }), true)
  controle.reiniciar()
  mock.timers.tick(10_000)
  if (renovaInatividade({ repeat: true })) controle.reiniciar()
  mock.timers.tick(10_000)
  assert.equal(expirar.mock.callCount(), 1)
})
