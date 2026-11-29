import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  decidirEnvioIdentificacao,
  decidirSalvamentoAnonimo,
  decidirTeclaIdentificacao,
  deveIgnorarEnterAbertura,
  deveIgnorarRepeticao,
  deveIgnorarRetornoVerificacao,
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

test('decidirTeclaIdentificacao percorre os campos com setas e salva ANON com Esc', () => {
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
  assert.deepEqual(decidirTeclaIdentificacao('Escape', 'anonimo'), { tipo: 'salvar-anon' })
  assert.deepEqual(decidirTeclaIdentificacao('Enter', 'apelido'), { tipo: 'nenhuma' })
})

test('Esc repetido na identificação é consumido sem cancelar em qualquer campo', () => {
  for (const campo of ORDEM_CAMPOS) {
    assert.deepEqual(decidirTeclaIdentificacao('Escape', campo, true), { tipo: 'ignorar' })
    assert.deepEqual(decidirTeclaIdentificacao('Escape', campo, false), { tipo: 'salvar-anon' })
  }
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'apelido', true), {
    tipo: 'focar', campo: 'salvar',
  })
})

test('setas alcançam o botão de saída apenas depois de uma falha de envio', () => {
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'anonimo'), {
    tipo: 'focar', campo: 'anonimo',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'anonimo', false, true), {
    tipo: 'focar', campo: 'voltar',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowUp', 'voltar', false, true), {
    tipo: 'focar', campo: 'anonimo',
  })
  assert.deepEqual(decidirTeclaIdentificacao('ArrowDown', 'voltar', false, true), {
    tipo: 'focar', campo: 'voltar',
  })
  assert.deepEqual(decidirTeclaIdentificacao('Escape', 'voltar', false, true), {
    tipo: 'salvar-anon',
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

test('decidirSalvamentoAnonimo salva e invalida a verificação em andamento', () => {
  assert.deepEqual(
    decidirSalvamentoAnonimo({ salvando: false, verificando: true, geracaoVerificacao: 3 }),
    { tipo: 'salvar-anon', geracaoVerificacao: 4, cancelarVerificacao: true }
  )
})

test('decidirSalvamentoAnonimo salva sem verificação pendente', () => {
  assert.deepEqual(
    decidirSalvamentoAnonimo({ salvando: false, verificando: false, geracaoVerificacao: 0 }),
    { tipo: 'salvar-anon', geracaoVerificacao: 1, cancelarVerificacao: false }
  )
})

test('decidirSalvamentoAnonimo não salva de novo enquanto já salva', () => {
  assert.deepEqual(
    decidirSalvamentoAnonimo({ salvando: true, verificando: true, geracaoVerificacao: 2 }),
    { tipo: 'nenhuma' }
  )
})

test('deveIgnorarRetornoVerificacao descarta resposta de verificação cancelada', () => {
  assert.equal(deveIgnorarRetornoVerificacao(4, 3), true)
  assert.equal(deveIgnorarRetornoVerificacao(3, 3), false)
})
