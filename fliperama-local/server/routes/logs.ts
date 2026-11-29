import type { FastifyInstance } from 'fastify'
import {
  jogoIdValido,
  motivoValido,
  registrarEventoSessao,
} from '../services/logSessaoService'

export async function registrarRotaLogs(fastify: FastifyInstance) {
  fastify.post('/logs', async (request, reply) => {
    const corpo = request.body as { motivo?: unknown; jogoId?: unknown } | undefined

    if (!corpo || !motivoValido(corpo.motivo) || !jogoIdValido(corpo.jogoId)) {
      return reply.code(400).send({ sucesso: false, erro: 'Evento de sessão inválido.' })
    }

    try {
      await registrarEventoSessao(corpo.motivo, corpo.jogoId)
    } catch (erro) {
      // Falha de disco não pode virar 500 genérico com detalhe técnico.
      console.error('Erro ao gravar o log de sessão:', erro)
      return reply.code(500).send({ sucesso: false, erro: 'Não foi possível registrar o evento.' })
    }
    return reply.code(204).send()
  })
}
