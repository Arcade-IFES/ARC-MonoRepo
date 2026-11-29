import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
  nomeArquivoSessao,
  registrarEventoSessao,
} from '../server/services/logSessaoService'
import { criarApp } from '../server/server'

async function comPastaTemporaria(
  executar: (pasta: string) => Promise<void>,
  modo?: string
) {
  const pasta = await mkdtemp(path.join(tmpdir(), 'fliperama-logs-'))
  const pastaOriginal = process.cwd()
  const modoOriginal = process.env.MODO_OPERACAO
  try {
    process.chdir(pasta)
    if (modo === undefined) delete process.env.MODO_OPERACAO
    else process.env.MODO_OPERACAO = modo
    await executar(pasta)
  } finally {
    if (modoOriginal === undefined) delete process.env.MODO_OPERACAO
    else process.env.MODO_OPERACAO = modoOriginal
    process.chdir(pastaOriginal)
    await rm(pasta, { recursive: true, force: true })
  }
}

test('nomeArquivoSessao usa o formato sessao-AAAA-MM-DD.jsonl', () => {
  assert.equal(nomeArquivoSessao(new Date(2026, 10, 5, 23, 59)), 'sessao-2026-11-05.jsonl')
})

test('registrarEventoSessao acrescenta linhas sem reescrever as anteriores', async () => {
  await comPastaTemporaria(async (pasta) => {
    const pastaLogs = path.join(pasta, 'logs')
    const dia = new Date(2026, 10, 28, 10, 0, 0)
    await registrarEventoSessao('abandono', 'jogo-a', {
      pasta: pastaLogs,
      modoWeb: false,
      agora: () => dia,
    })
    await registrarEventoSessao('timeout_carregamento', 'jogo-b', {
      pasta: pastaLogs,
      modoWeb: false,
      agora: () => new Date(dia.getTime() + 1000),
    })

    const conteudo = await readFile(path.join(pastaLogs, nomeArquivoSessao(dia)), 'utf-8')
    const linhas = conteudo.trim().split('\n').map((l) => JSON.parse(l))
    assert.equal(linhas.length, 2)
    assert.deepEqual(linhas[0], {
      motivo: 'abandono',
      jogoId: 'jogo-a',
      horario: dia.toISOString(),
    })
    assert.equal(linhas[1].motivo, 'timeout_carregamento')
    assert.equal(linhas[1].jogoId, 'jogo-b')
  })
})

test('POST /logs grava evento válido com horário do servidor e retorna 204', async () => {
  await comPastaTemporaria(async () => {
    const app = await criarApp()
    const antes = Date.now()
    const resposta = await app.inject({
      method: 'POST',
      url: '/logs',
      payload: { motivo: 'timeout_partida', jogoId: 'jogo-x', horario: '1999-01-01T00:00:00Z' },
    })
    assert.equal(resposta.statusCode, 204)

    const arquivos = await readdir('data/logs')
    assert.equal(arquivos.length, 1)
    assert.match(arquivos[0], /^sessao-\d{4}-\d{2}-\d{2}\.jsonl$/)
    const linha = JSON.parse((await readFile(path.join('data/logs', arquivos[0]), 'utf-8')).trim())
    assert.equal(linha.motivo, 'timeout_partida')
    assert.equal(linha.jogoId, 'jogo-x')
    assert.ok(Date.parse(linha.horario) >= antes - 1000, 'horário deve ser do servidor')
  })
})

test('POST /logs rejeita motivo ou jogoId inválidos com 400', async () => {
  await comPastaTemporaria(async () => {
    const app = await criarApp()
    for (const payload of [
      { motivo: 'qualquer', jogoId: 'jogo-x' },
      { motivo: 'abandono', jogoId: '' },
      { motivo: 'abandono' },
      {},
    ]) {
      const resposta = await app.inject({ method: 'POST', url: '/logs', payload })
      assert.equal(resposta.statusCode, 400, JSON.stringify(payload))
    }
    let entradas: string[] = []
    try {
      entradas = await readdir('data')
    } catch {
      // pasta data não existe
    }
    assert.equal(entradas.includes('logs'), false)
  })
})

test('POST /logs com MODO_OPERACAO=web só escreve no console e retorna 204', async () => {
  await comPastaTemporaria(async () => {
    const app = await criarApp()
    const resposta = await app.inject({
      method: 'POST',
      url: '/logs',
      payload: { motivo: 'abandono', jogoId: 'jogo-x' },
    })
    assert.equal(resposta.statusCode, 204)
    let entradas: string[] = []
    try {
      entradas = await readdir('data')
    } catch {
      // pasta data não existe
    }
    assert.equal(entradas.includes('logs'), false)
  }, 'web')
})

test('POST /logs com falha de disco responde 500 sem detalhe técnico e registra no console', async () => {
  await comPastaTemporaria(async () => {
    // "data/logs" como arquivo faz o mkdir/append falhar
    await mkdir('data', { recursive: true })
    await writeFile('data/logs', 'não é pasta')
    const erroOriginal = console.error
    const mensagens: unknown[][] = []
    console.error = (...args: unknown[]) => {
      mensagens.push(args)
    }
    try {
      const app = await criarApp()
      const resposta = await app.inject({
        method: 'POST',
        url: '/logs',
        payload: { motivo: 'abandono', jogoId: 'jogo-x' },
      })
      assert.equal(resposta.statusCode, 500)
      assert.deepEqual(resposta.json(), {
        sucesso: false,
        erro: 'Não foi possível registrar o evento.',
      })
      assert.equal(mensagens.length, 1)
    } finally {
      console.error = erroOriginal
    }
  })
})
