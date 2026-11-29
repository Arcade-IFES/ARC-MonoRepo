import Fastify from 'fastify'
import cors from '@fastify/cors'
import fastifyStatic from '@fastify/static'
import path from 'node:path'
import { writeFile } from 'node:fs/promises'
import { sincronizarJogos, type OpcoesSincronizacao } from './services/sincronizacaoService'
import { prepararFilaResultados } from './services/filaResultadosService'
import { prepararCatalogo, buscarCatalogo } from './services/catalogoService'
import { obterConfiguracaoG1 } from './services/configService'
import { obterRankingJogo } from './services/rankingService'
import { reenviarPendentes } from './services/reenvioService'
import { registrarRotaResultados } from './routes/resultados'
import { registrarRotaConfiguracao } from './routes/configuracao'
import { registrarRotaLogs } from './routes/logs'

const fastify = Fastify()
const modoKiosk = process.env.MODO_KIOSK === '1'

await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
})

await fastify.register(fastifyStatic, {
  root: path.resolve('./data/jogos'),
  prefix: '/arquivos-jogos/',
})

if (modoKiosk) {
  await fastify.register(fastifyStatic, {
    root: path.resolve('./dist'),
    decorateReply: false,
  })

  // O frontend também usa /jogos/ para os arquivos do catálogo em modo local.
  await fastify.register(fastifyStatic, {
    root: path.resolve('./data/jogos'),
    prefix: '/jogos/',
    decorateReply: false,
  })
}

fastify.get('/health', async () => {
  return {
    status: 'ok',
    modo: process.env.MODO_OPERACAO || 'local',
    sistema: 'Recreio Arcade',
  }
})

let sincronizando = false
async function executarSyncSeguro(opcoes: OpcoesSincronizacao = {}) {
  if (sincronizando) return buscarCatalogo()
  sincronizando = true
  try {
    return await sincronizarJogos({ maxTentativasApi: 2, ...opcoes })
  } finally {
    sincronizando = false
  }
}

fastify.get('/jogos', async () => {
  return buscarCatalogo()
})

fastify.post('/sincronizar', async () => {
  const jogos = await executarSyncSeguro()

  return {
    sucesso: true,
    quantidade: jogos.length,
  }
})

fastify.get<{ Params: { jogoId: string }; Querystring: { limite?: string } }>(
  '/ranking/:jogoId',
  async (request, reply) => {
    if (process.env.MODO_OPERACAO === 'web') {
      return reply.code(204).send()
    }

    const limiteBruto = Number(request.query?.limite)
    const limite =
      Number.isFinite(limiteBruto) && limiteBruto > 0
        ? Math.min(100, Math.floor(limiteBruto))
        : 10

    return obterRankingJogo(request.params.jogoId, limite)
  }
)

await fastify.register(registrarRotaResultados, {
  reenviarImediato: true,
})

await fastify.register(registrarRotaConfiguracao)

await fastify.register(registrarRotaLogs)

export async function criarApp() {
  return fastify
}

async function sincronizarCatalogoInicial(opcoes?: OpcoesSincronizacao) {
  try {
    await executarSyncSeguro(opcoes)
  } catch (erro) {
    console.error('Não foi possível atualizar os jogos. Usando o catálogo local.', erro)
  }
}

async function iniciarServidor() {
  try {
    const modoWeb = process.env.MODO_OPERACAO === 'web'
    const porta = Number(process.env.PORT) || 3000

    if (!modoWeb) {
      await prepararCatalogo()
      await prepararFilaResultados()

      if (!modoKiosk) {
        await sincronizarCatalogoInicial()
      }

      const { syncIntervalMs } = obterConfiguracaoG1()
      setInterval(() => {
        // Ciclo periódico: só a API de Gestão; fallbacks já em disco não são rebaixados do GitHub.
        executarSyncSeguro({ atualizarFallbackExistente: false }).catch((erro) => {
          console.error('Erro na sincronização periódica:', erro)
        })
      }, syncIntervalMs)
    }

    await fastify.listen({
      port: porta,
      host: modoKiosk ? '127.0.0.1' : '0.0.0.0',
    })

    if (modoKiosk && process.env.KIOSK_PRONTO_ARQUIVO) {
      await writeFile(process.env.KIOSK_PRONTO_ARQUIVO, '', { flag: 'wx' })
    }

    console.log(
      `Servidor rodando em http://${modoKiosk ? '127.0.0.1' : '0.0.0.0'}:${porta} (modo: ${process.env.MODO_OPERACAO || 'local'})`
    )

    if (!modoWeb) {
      if (modoKiosk) {
        void sincronizarCatalogoInicial({ atualizarFallbackExistente: false })
      }

      reenviarPendentes({ respeitarBackoff: true }).catch((erro) => {
        console.error('Erro ao reenviar resultados:', erro)
      })

      setInterval(() => {
        reenviarPendentes({ respeitarBackoff: true }).catch((erro) => {
          console.error(
            'Erro ao reenviar resultados:',
            erro
          )
        })
      }, 5_000)
    }

  } catch (erro) {
    fastify.log.error(erro)
    process.exit(1)
  }
}

import { fileURLToPath } from 'node:url'

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  iniciarServidor()
}

