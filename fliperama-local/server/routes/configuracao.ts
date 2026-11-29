import type { FastifyInstance } from 'fastify'
import { carregarPalavrasBloqueadas } from '../services/badWordsFilter'

export async function registrarRotaConfiguracao(fastify: FastifyInstance) {
  fastify.get('/configuracao/apelidos-bloqueados', async () => {
    return { palavrasBloqueadas: carregarPalavrasBloqueadas() }
  })
}
