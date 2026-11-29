import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import Fastify from 'fastify'
import { decidirTeclaResultado } from '../src/pages/Resultado/controleResultado'
import { criarResultadoPartida } from '../src/service/resultadoPartida'
import { avaliacaoValida } from '../server/utils/avaliacao'
import { registrarRotaResultados } from '../server/routes/resultados'
import { buscarFilaResultados } from '../server/services/filaResultadosService'
import { lerHistoricoPartidas } from '../server/services/rankingService'
import { formatarPlacar } from '../server/services/envioResultadosService'
import { reenviarPendentes } from '../server/services/reenvioService'

const jogoId = 'corrida-contra-o-sino'
const placar = { pontos: 150, duracao_s: 80, acertos: 4, erros: 0, tema: 'Matemática' }

test('Esc abre a identificação sem atribuir a nota selecionada', () => {
  for (let nota = 1; nota <= 5; nota++) {
    assert.deepEqual(decidirTeclaResultado('Escape', nota), {
      tipo: 'identificar', avaliacao: null,
    })
  }
})

test('setas percorrem as notas de 1 a 5 e Enter confirma a nota escolhida', () => {
  for (let nota = 1; nota <= 5; nota++) {
    assert.deepEqual(decidirTeclaResultado('ArrowRight', nota), {
      tipo: 'selecionar', nota: nota === 5 ? 1 : nota + 1,
    })
    assert.deepEqual(decidirTeclaResultado('ArrowLeft', nota), {
      tipo: 'selecionar', nota: nota === 1 ? 5 : nota - 1,
    })
    assert.deepEqual(decidirTeclaResultado('Enter', nota), {
      tipo: 'identificar', avaliacao: nota,
    })
  }
  for (const tecla of ['Escape', 'Enter']) {
    assert.deepEqual(decidirTeclaResultado(tecla, 3, true), { tipo: 'nenhuma' })
  }
  assert.deepEqual(decidirTeclaResultado('ArrowRight', 3, true), { tipo: 'selecionar', nota: 4 })
  assert.deepEqual(decidirTeclaResultado('ArrowLeft', 3, true), { tipo: 'selecionar', nota: 2 })
  assert.deepEqual(decidirTeclaResultado('a', 3), { tipo: 'nenhuma' })
})

test('validação aceita ausência ou nota inteira de 1 a 5, sem coerção', () => {
  for (const nota of [undefined, 1, 2, 3, 4, 5]) assert.equal(avaliacaoValida(nota), true)
  for (const nota of [null, 0, -1, 6, 1.5, NaN, Infinity, '3', false, {}, []]) {
    assert.equal(avaliacaoValida(nota), false)
  }
})

test('pular voto preserva jogo, pontuação e métricas até a fila, histórico e envio', async () => {
  const pastaTeste = await mkdtemp(path.join(tmpdir(), 'fliperama-pular-voto-'))
  const pastaOriginal = process.cwd()
  const fetchOriginal = globalThis.fetch
  const modoOriginal = process.env.MODO_OPERACAO
  const fastify = Fastify()

  try {
    process.chdir(pastaTeste)
    delete process.env.MODO_OPERACAO
    await fastify.register(registrarRotaResultados)
    const acao = decidirTeclaResultado('Escape', 3)
    assert.equal(acao.tipo, 'identificar')
    if (acao.tipo !== 'identificar') assert.fail('Esc deve abrir a identificação')

    for (const apelido of ['BIA2', 'ANON']) {
      const payload = criarResultadoPartida(jogoId, placar, '', apelido, acao.avaliacao)
      assert.equal('avaliacao' in payload, false)
      assert.equal(payload.pontuacao, placar.pontos)
      const resposta = await fastify.inject({ method: 'POST', url: '/resultados', payload })
      assert.equal(resposta.statusCode, 200)
      const resultado = resposta.json().resultado
      assert.equal('avaliacao' in resultado, false)
      assert.equal(resultado.jogoId, jogoId)
      assert.equal(resultado.apelido, apelido)
      assert.equal(resultado.pontuacao, placar.pontos)
      const arquivo = JSON.parse(await readFile(`data/fila/${resultado.id}.json`, 'utf8'))
      assert.deepEqual(arquivo, resultado)
      const historico = await lerHistoricoPartidas()
      const partida = historico.find((item) => item.id_partida === resultado.id)
      assert.equal(partida?.jogo, jogoId)
      assert.equal(partida?.jogador, apelido)
      assert.equal(partida?.pontos, placar.pontos)
      assert.equal('avaliacao' in (partida ?? {}), false)
    }

    const fila = await buscarFilaResultados()
    assert.equal(fila.length, 2)
    const esperados = fila.map((partida) => ({
      id_partida: partida.id,
      jogo: jogoId,
      jogo_id: jogoId,
      jogador: partida.apelido,
      ...placar,
      jogado_em: partida.jogadoEm,
    }))
    assert.deepEqual(fila.map(formatarPlacar), esperados)

    // Sem rede a partida continua na fila, sem nota inventada no reenvio.
    globalThis.fetch = async () => { throw new Error('Sem rede') }
    await reenviarPendentes()
    assert.equal((await buscarFilaResultados()).length, 2)

    const enviados: unknown[] = []
    globalThis.fetch = async (_url, opcoes) => {
      enviados.push(JSON.parse(String(opcoes?.body)))
      return new Response(null, { status: 201 })
    }
    await reenviarPendentes()
    assert.deepEqual(enviados, esperados)
    assert.equal((await buscarFilaResultados()).length, 0)
    for (const partida of fila) {
      const enviada = JSON.parse(await readFile(`data/enviadas/${partida.id}.json`, 'utf8'))
      assert.equal('avaliacao' in enviada, false)
    }
  } finally {
    await fastify.close()
    globalThis.fetch = fetchOriginal
    if (modoOriginal === undefined) delete process.env.MODO_OPERACAO
    else process.env.MODO_OPERACAO = modoOriginal
    process.chdir(pastaOriginal)
    await rm(pastaTeste, { recursive: true, force: true })
  }
})

test('servidor mantém votos de 1 a 5 e recusa notas inválidas com 400', async () => {
  const pastaTeste = await mkdtemp(path.join(tmpdir(), 'fliperama-validar-voto-'))
  const pastaOriginal = process.cwd()
  const modoOriginal = process.env.MODO_OPERACAO
  const fastify = Fastify()

  try {
    process.chdir(pastaTeste)
    delete process.env.MODO_OPERACAO
    await fastify.register(registrarRotaResultados)
    for (let nota = 1; nota <= 5; nota++) {
      const acao = decidirTeclaResultado('Enter', nota)
      if (acao.tipo !== 'identificar') assert.fail('Enter deve abrir a identificação')
      const payload = criarResultadoPartida(jogoId, placar, '', 'BIA2', acao.avaliacao)
      const resposta = await fastify.inject({ method: 'POST', url: '/resultados', payload })
      assert.equal(resposta.statusCode, 200)
      const partida = (await buscarFilaResultados()).find((item) => item.id === resposta.json().resultado.id)
      assert.ok(partida)
      assert.equal(partida.avaliacao, nota)
      assert.deepEqual(formatarPlacar(partida).feedback, { nota })
      assert.equal(formatarPlacar(partida).nota, nota)
    }

    for (const avaliacao of [0, -1, 6, 2.5, null, '3', false, {}, []]) {
      const resposta = await fastify.inject({
        method: 'POST', url: '/resultados',
        payload: { ...criarResultadoPartida(jogoId, placar, '', 'BIA2', null), avaliacao },
      })
      assert.equal(resposta.statusCode, 400, `Deveria recusar ${JSON.stringify(avaliacao)}`)
    }
    assert.equal((await buscarFilaResultados()).length, 5)

    process.env.MODO_OPERACAO = 'web'
    const respostaWeb = await fastify.inject({
      method: 'POST', url: '/resultados',
      payload: criarResultadoPartida(jogoId, placar, '', 'ANON', null),
    })
    assert.equal(respostaWeb.statusCode, 200)
    assert.equal('avaliacao' in respostaWeb.json().resultado, false)
    assert.equal(respostaWeb.json().resultado.pontuacao, placar.pontos)
    assert.equal((await buscarFilaResultados()).length, 5)
  } finally {
    await fastify.close()
    if (modoOriginal === undefined) delete process.env.MODO_OPERACAO
    else process.env.MODO_OPERACAO = modoOriginal
    process.chdir(pastaOriginal)
    await rm(pastaTeste, { recursive: true, force: true })
  }
})
