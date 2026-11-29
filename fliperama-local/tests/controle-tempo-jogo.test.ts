import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  LIMITE_CARREGAMENTO_MS,
  LIMITE_PARTIDA_MS,
  avisoTimeout,
  criarControleTempoJogo,
  decidirTeclaJogo,
  limparIframe,
  registrarSaidaEmSegundoPlano,
  verificarCaminhoJogo,
  type BuscarRecurso,
  type MotivoSaida,
  type Relogio,
} from '../src/pages/Jogo/controleTempoJogo'

function criarRelogioSimulado() {
  let agora = 0
  let proximoId = 1
  const timers = new Map<number, { quando: number; callback: () => void }>()
  const relogio: Relogio = {
    setTimeout(callback, ms) {
      const id = proximoId++
      timers.set(id, { quando: agora + ms, callback })
      return id
    },
    clearTimeout(id) {
      timers.delete(id as number)
    },
  }
  function avancar(ms: number) {
    const alvo = agora + ms
    for (;;) {
      const pendentes = [...timers.entries()]
        .filter(([, t]) => t.quando <= alvo)
        .sort((a, b) => a[1].quando - b[1].quando)
      if (pendentes.length === 0) break
      const [id, timer] = pendentes[0]
      timers.delete(id)
      agora = timer.quando
      timer.callback()
    }
    agora = alvo
  }
  return { relogio, avancar, pendentes: () => timers.size }
}

function montar() {
  const simulado = criarRelogioSimulado()
  const timeouts: MotivoSaida[] = []
  const controle = criarControleTempoJogo({
    relogio: simulado.relogio,
    aoSair: (motivo) => timeouts.push(motivo),
  })
  return { ...simulado, timeouts, controle }
}

test('limites são 15 segundos de carregamento e 5 minutos de partida', () => {
  assert.equal(LIMITE_CARREGAMENTO_MS, 15_000)
  assert.equal(LIMITE_PARTIDA_MS, 300_000)
})

test('jogo que não carrega em 15 s gera timeout_carregamento', () => {
  const { controle, avancar, timeouts } = montar()
  controle.iniciar()
  avancar(14_999)
  assert.deepEqual(timeouts, [])
  avancar(1)
  assert.deepEqual(timeouts, ['timeout_carregamento'])
  assert.equal(controle.estado(), 'encerrado')
})

test('load antes de 15 s cancela o carregamento e inicia os 5 min de partida', () => {
  const { controle, avancar, timeouts, pendentes } = montar()
  controle.iniciar()
  avancar(10_000)
  controle.aoCarregar()
  assert.equal(controle.estado(), 'jogando')
  assert.equal(pendentes(), 1)
  avancar(10_000)
  assert.deepEqual(timeouts, [])
  avancar(LIMITE_PARTIDA_MS - 10_001)
  assert.deepEqual(timeouts, [])
  avancar(1)
  assert.deepEqual(timeouts, ['timeout_partida'])
})

test('PLACAR antes do limite cancela os contadores e é aceito uma vez', () => {
  const { controle, avancar, timeouts, pendentes } = montar()
  controle.iniciar()
  controle.aoCarregar()
  avancar(60_000)
  assert.equal(controle.aoReceberPlacar(), true)
  assert.equal(pendentes(), 0)
  avancar(LIMITE_PARTIDA_MS)
  assert.deepEqual(timeouts, [])
  assert.equal(controle.aoReceberPlacar(), false)
})

test('PLACAR depois do timeout é ignorado', () => {
  const { controle, avancar } = montar()
  controle.iniciar()
  controle.aoCarregar()
  avancar(LIMITE_PARTIDA_MS)
  assert.equal(controle.aoReceberPlacar(), false)
})

test('saída cancela contadores, ignora PLACAR posterior e não duplica', () => {
  const { controle, avancar, timeouts, pendentes } = montar()
  controle.iniciar()
  assert.equal(controle.encerrar(), true)
  assert.equal(pendentes(), 0)
  assert.equal(controle.encerrar(), false)
  assert.equal(controle.aoReceberPlacar(), false)
  avancar(LIMITE_PARTIDA_MS * 2)
  assert.deepEqual(timeouts, [])
})

test('load do about:blank depois do encerramento não reinicia contagem', () => {
  const { controle, pendentes } = montar()
  controle.iniciar()
  controle.encerrar()
  controle.aoCarregar()
  assert.equal(controle.estado(), 'encerrado')
  assert.equal(pendentes(), 0)
})

test('segundo load (navegação interna do jogo) não reinicia os 5 min', () => {
  const { controle, avancar, timeouts } = montar()
  controle.iniciar()
  controle.aoCarregar()
  avancar(LIMITE_PARTIDA_MS - 1000)
  controle.aoCarregar()
  avancar(1000)
  assert.deepEqual(timeouts, ['timeout_partida'])
})

test('Escape com foco fora do iframe sai; com foco no iframe, não', () => {
  assert.deepEqual(decidirTeclaJogo('Escape', false), { tipo: 'sair' })
  assert.deepEqual(decidirTeclaJogo('Escape', true), { tipo: 'nenhuma' })
  assert.deepEqual(decidirTeclaJogo('Enter', false), { tipo: 'nenhuma' })
  assert.deepEqual(decidirTeclaJogo('ArrowLeft', false), { tipo: 'nenhuma' })
})

test('aviso de timeout não tem termo técnico', () => {
  for (const motivo of ['timeout_carregamento', 'timeout_partida'] as const) {
    const aviso = avisoTimeout(motivo)
    assert.ok(aviso.length > 0)
    assert.doesNotMatch(
      aviso,
      /timeout|erro|error|http|iframe|\.html|\.js|\d{3}|servidor|carregamento|_/i,
    )
  }
})

test('envio do log em segundo plano não lança nem espera o servidor', async () => {
  const erroOriginal = console.error
  console.error = () => {}
  try {
    const chamadas: string[] = []
    registrarSaidaEmSegundoPlano(async (motivo, jogoId) => {
      chamadas.push(`${motivo}:${jogoId}`)
      throw new Error('servidor fora do ar')
    }, 'abandono', 'jogo-a')
    registrarSaidaEmSegundoPlano(() => {
      throw new Error('falha síncrona')
    }, 'timeout_partida', 'jogo-b')
    registrarSaidaEmSegundoPlano(() => new Promise(() => {}), 'abandono', 'jogo-c')
    assert.deepEqual(chamadas, ['abandono:jogo-a'])
    await new Promise((resolver) => setImmediate(resolver))
  } finally {
    console.error = erroOriginal
  }
})

test('limparIframe aponta o iframe para about:blank e tolera ausência', () => {
  const frame = { src: '/jogos/exemplo/index.html' }
  limparIframe(frame)
  assert.equal(frame.src, 'about:blank')
  limparIframe(null)
  limparIframe(undefined)
})

test('recurso com erro (404) encerra como timeout_carregamento antes dos 15 s', () => {
  const { controle, avancar, timeouts, pendentes } = montar()
  controle.iniciar()
  controle.aoCarregar() // a página 404 também dispara load no iframe
  avancar(2_000)
  assert.equal(controle.aoFalharCarregamento(), true)
  assert.deepEqual(timeouts, ['timeout_carregamento'])
  assert.equal(pendentes(), 0)
  assert.equal(controle.aoFalharCarregamento(), false)
  assert.equal(controle.aoReceberPlacar(), false)
  avancar(LIMITE_PARTIDA_MS)
  assert.deepEqual(timeouts, ['timeout_carregamento'])
})

test('falha de recurso depois da saída é ignorada', () => {
  const { controle, timeouts } = montar()
  controle.iniciar()
  controle.encerrar()
  assert.equal(controle.aoFalharCarregamento(), false)
  assert.deepEqual(timeouts, [])
})

test('verificarCaminhoJogo: não-ok falha; ok, HEAD sem suporte e erro de rede não concluem', async () => {
  const chamadas: Array<{ url: string; method: string }> = []
  const responder = (ok: boolean, status: number): BuscarRecurso => async (url, init) => {
    chamadas.push({ url, method: init.method })
    return { ok, status }
  }
  assert.equal(await verificarCaminhoJogo('/jogos/x/index.html', responder(true, 200)), 'ok')
  assert.equal(await verificarCaminhoJogo('/jogos/x/index.html', responder(false, 404)), 'falhou')
  assert.equal(await verificarCaminhoJogo('/jogos/x/index.html', responder(false, 500)), 'falhou')
  assert.equal(await verificarCaminhoJogo('/jogos/x/index.html', responder(false, 405)), 'indeterminado')
  assert.equal(await verificarCaminhoJogo('/jogos/x/index.html', responder(false, 501)), 'indeterminado')
  assert.equal(
    await verificarCaminhoJogo('/jogos/x/index.html', async () => {
      throw new TypeError('Failed to fetch')
    }),
    'indeterminado',
  )
  assert.deepEqual(chamadas[0], { url: '/jogos/x/index.html', method: 'HEAD' })
})

test('abandono passa pelo mesmo aoSair dos timeouts, uma vez só', () => {
  const { controle, avancar, timeouts, pendentes } = montar()
  controle.iniciar()
  controle.aoCarregar()
  assert.equal(controle.abandonar(), true)
  assert.equal(controle.abandonar(), false)
  assert.equal(pendentes(), 0)
  avancar(LIMITE_PARTIDA_MS)
  assert.deepEqual(timeouts, ['abandono'])
  assert.equal(controle.aoReceberPlacar(), false)
})

test('encerrar (desmontagem) não chama aoSair', () => {
  const { controle, timeouts } = montar()
  controle.iniciar()
  controle.encerrar()
  assert.equal(controle.abandonar(), false)
  assert.deepEqual(timeouts, [])
})
