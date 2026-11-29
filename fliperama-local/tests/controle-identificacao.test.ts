import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  decidirEnvioIdentificacao,
  decidirTeclaIdentificacao,
  deveIgnorarEnterAbertura,
  deveIgnorarRepeticao,
  JANELA_ENTER_ABERTURA_MS,
  MENSAGEM_CONFIG_INDISPONIVEL,
  MENSAGEM_MATRICULA_INVALIDA,
  ORDEM_CAMPOS,
} from '../src/pages/Identificacao/controleIdentificacao'
import { MENSAGEM_APELIDO_BLOQUEADO, MENSAGEM_APELIDO_INVALIDO } from '../src/service/validarApelido'

test('decidirEnvioIdentificacao envia ANON mesmo sem a lista de bloqueio', () => {
  assert.deepEqual(
    decidirEnvioIdentificacao({ apelido: '', matricula: '', palavrasBloqueadas: null }),
    { tipo: 'enviar', matricula: '', apelido: 'ANON' }
  )
})

test('decidirEnvioIdentificacao pede nova busca quando a lista falhou e há apelido', () => {
  assert.deepEqual(
    decidirEnvioIdentificacao({ apelido: 'BIA', matricula: '', palavrasBloqueadas: null }),
    { tipo: 'reverificar' }
  )
})

test('decidirEnvioIdentificacao envia apelido válido e descarta matrícula de ANON', () => {
  assert.deepEqual(
    decidirEnvioIdentificacao({
      apelido: 'bia2',
      matricula: '123456789012',
      palavrasBloqueadas: ['MERDA'],
    }),
    { tipo: 'enviar', matricula: '123456789012', apelido: 'BIA2' }
  )
  assert.deepEqual(
    decidirEnvioIdentificacao({
      apelido: '',
      matricula: '123456789012',
      palavrasBloqueadas: ['MERDA'],
    }),
    { tipo: 'enviar', matricula: '', apelido: 'ANON' }
  )
})

test('decidirEnvioIdentificacao bloqueia apelido ofensivo ou inválido no campo apelido', () => {
  assert.deepEqual(
    decidirEnvioIdentificacao({
      apelido: ' MERDA ',
      matricula: '',
      palavrasBloqueadas: ['MERDA'],
    }),
    { tipo: 'bloquear', erro: MENSAGEM_APELIDO_BLOQUEADO, campo: 'apelido' }
  )
  assert.deepEqual(
    decidirEnvioIdentificacao({
      apelido: 'A-B',
      matricula: '',
      palavrasBloqueadas: ['MERDA'],
    }),
    { tipo: 'bloquear', erro: MENSAGEM_APELIDO_INVALIDO, campo: 'apelido' }
  )
})

test('decidirEnvioIdentificacao bloqueia matrícula inválida no campo matrícula', () => {
  assert.deepEqual(
    decidirEnvioIdentificacao({
      apelido: 'BIA',
      matricula: '123',
      palavrasBloqueadas: ['MERDA'],
    }),
    { tipo: 'bloquear', erro: MENSAGEM_MATRICULA_INVALIDA, campo: 'matricula' }
  )
})

test('MENSAGEM_CONFIG_INDISPONIVEL orienta nova tentativa sem termo técnico', () => {
  assert.equal(MENSAGEM_CONFIG_INDISPONIVEL, 'Não foi possível carregar a lista de apelidos. Tente novamente.')
})

test('decidirTeclaIdentificacao percorre os campos com setas e cancela com Esc', () => {
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'apelido'), {
    tipo: 'focar',
    campo: 'salvar',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'salvar'), {
    tipo: 'focar',
    campo: 'anonimo',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'anonimo'), {
    tipo: 'focar',
    campo: 'anonimo',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowUp', 'salvar'), {
    tipo: 'focar',
    campo: 'apelido',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowUp', 'matricula'), {
    tipo: 'focar',
    campo: 'matricula',
  })
  assert.deepEqual(decidirTeclaIdentificacao('Escape', 'anonimo'), { tipo: 'cancelar' })
  assert.deepEqual(decidirTeclaIdentificacao('Enter', 'apelido'), { tipo: 'nenhuma' })
})

test('Esc repetido na identificação é consumido sem cancelar em qualquer campo', () => {
  for (const campo of ORDEM_CAMPOS) {
    assert.deepEqual(decidirTeclaIdentificacao('Escape', campo, true), { tipo: 'ignorar' })
    assert.deepEqual(decidirTeclaIdentificacao('Escape', campo, false), { tipo: 'cancelar' })
  }
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'apelido', true), {
    tipo: 'focar', campo: 'salvar',
  })
})

test('deveIgnorarEnterAbertura cobre o Enter herdado da tela anterior', () => {
  assert.equal(deveIgnorarEnterAbertura(1000, 1050), true)
  assert.equal(deveIgnorarEnterAbertura(1000, 1000 + JANELA_ENTER_ABERTURA_MS), false)
  assert.equal(deveIgnorarEnterAbertura(1000, 999), false)
  assert.equal(deveIgnorarEnterAbertura(1000, 1400, 500), true)
})

test('deveIgnorarRepeticao identifica Enter segurado', () => {
  assert.equal(deveIgnorarRepeticao(true), true)
  assert.equal(deveIgnorarRepeticao(false), false)
})
