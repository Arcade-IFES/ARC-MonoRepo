import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import Fastify from 'fastify'
import {
  apelidoBloqueado,
  extrairPalavrasBloqueadas,
  MENSAGEM_APELIDO_BLOQUEADO,
  MENSAGEM_APELIDO_INVALIDO,
  validarApelido,
} from '../src/service/validarApelido'
import { carregarPalavrasBloqueadas } from '../server/services/badWordsFilter'
import { registrarRotaConfiguracao } from '../server/routes/configuracao'
import { registrarRotaResultados } from '../server/routes/resultados'
import { buscarFilaResultados, prepararFilaResultados } from '../server/services/filaResultadosService'

test('validarApelido aceita apelido válido e normaliza para maiúsculas', () => {
  assert.deepEqual(validarApelido(' bia2 ', ['MERDA']), { valido: true, apelido: 'BIA2' })
  assert.deepEqual(validarApelido('   ', ['MERDA']), { valido: true, apelido: 'ANON' })
})

test('validarApelido bloqueia termo ofensivo e mantém mensagem clara', () => {
  assert.deepEqual(validarApelido('MERDA', []), { valido: true, apelido: 'MERDA' })
  assert.deepEqual(validarApelido('MERDA', ['MERDA']), {
    valido: false,
    erro: MENSAGEM_APELIDO_BLOQUEADO,
  })
  assert.deepEqual(validarApelido('xEstupido', ['ESTUPIDO']), {
    valido: false,
    erro: MENSAGEM_APELIDO_BLOQUEADO,
  })
})

test('apelidoBloqueado ignora acentos, caixa e caracteres sem significado', () => {
  assert.equal(apelidoBloqueado(' ESTÚPIDO ', ['estupido']), true)
  assert.equal(apelidoBloqueado('BIA2', ['MERDA', '', '---']), false)
})

test('validarApelido mantém a validação de formato existente', () => {
  assert.deepEqual(validarApelido('A-B', []), { valido: false, erro: MENSAGEM_APELIDO_INVALIDO })
  assert.deepEqual(validarApelido('1234567890', []), {
    valido: false,
    erro: MENSAGEM_APELIDO_INVALIDO,
  })
})

test('extrairPalavrasBloqueadas aceita somente textos não vazios da configuração', () => {
  assert.deepEqual(extrairPalavrasBloqueadas({ palavrasBloqueadas: ['MERDA', '', 42, null] }), ['MERDA'])
  assert.deepEqual(extrairPalavrasBloqueadas({}), [])
  assert.deepEqual(extrairPalavrasBloqueadas(null), [])
})

test('carregarPalavrasBloqueadas lê a lista do arquivo de configuração', async () => {
  const lista = carregarPalavrasBloqueadas()
  assert.equal(lista.includes('MERDA'), true)

  const pastaTeste = await mkdtemp(path.join(tmpdir(), 'fliperama-config-'))
  try {
    const caminho = path.join(pastaTeste, 'config.json')
    await writeFile(caminho, JSON.stringify({ palavrasBloqueadas: ['PROIBIDA'] }), 'utf-8')
    assert.deepEqual(carregarPalavrasBloqueadas(caminho), ['PROIBIDA'])
  } finally {
    await rm(pastaTeste, { recursive: true, force: true })
  }
})

test('GET /configuracao/apelidos-bloqueados expõe a lista da configuração', async () => {
  const fastify = Fastify()
  try {
    await fastify.register(registrarRotaConfiguracao)
    const resposta = await fastify.inject({
      method: 'GET',
      url: '/configuracao/apelidos-bloqueados',
    })

    assert.equal(resposta.statusCode, 200)
    assert.equal(resposta.json().palavrasBloqueadas.includes('MERDA'), true)
  } finally {
    await fastify.close()
  }
})

test('POST /resultados bloqueia apelido ofensivo sem gravar o placar e aceita apelido válido', async () => {
  const pastaTeste = await mkdtemp(path.join(tmpdir(), 'fliperama-ofensivo-'))
  const pastaOriginal = process.cwd()
  const fastify = Fastify()
  const dados = {
    jogoId: 'corrida-contra-o-sino',
    pontuacao: 120,
    avaliacao: 5,
  }

  try {
    process.chdir(pastaTeste)
    await prepararFilaResultados()
    await fastify.register(registrarRotaResultados)

    const bloqueado = await fastify.inject({
      method: 'POST',
      url: '/resultados',
      payload: { ...dados, matricula: '', apelido: 'MERDA' },
    })
    assert.equal(bloqueado.statusCode, 400)
    assert.equal(bloqueado.json().erro, MENSAGEM_APELIDO_BLOQUEADO)
    assert.deepEqual(await buscarFilaResultados(), [])

    const aceito = await fastify.inject({
      method: 'POST',
      url: '/resultados',
      payload: { ...dados, matricula: '', apelido: 'BIA2' },
    })
    assert.equal(aceito.statusCode, 200)
    assert.equal((await buscarFilaResultados()).length, 1)
  } finally {
    await fastify.close()
    process.chdir(pastaOriginal)
    await rm(pastaTeste, { recursive: true, force: true })
  }
})
