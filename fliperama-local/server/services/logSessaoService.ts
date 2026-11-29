import { appendFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

export const MOTIVOS_LOG_SESSAO = [
  'abandono',
  'timeout_carregamento',
  'timeout_partida',
] as const

export type MotivoLogSessao = (typeof MOTIVOS_LOG_SESSAO)[number]

export type EventoLogSessao = {
  motivo: MotivoLogSessao
  jogoId: string
  horario: string
}

export function obterPastaLogs(): string {
  return './data/logs'
}

function doisDigitos(valor: number): string {
  return String(valor).padStart(2, '0')
}

/**
 * Nome do arquivo do dia, no horário local do quiosque: sessao-AAAA-MM-DD.jsonl.
 */
export function nomeArquivoSessao(data: Date): string {
  const ano = data.getFullYear()
  const mes = doisDigitos(data.getMonth() + 1)
  const dia = doisDigitos(data.getDate())
  return `sessao-${ano}-${mes}-${dia}.jsonl`
}

export function motivoValido(motivo: unknown): motivo is MotivoLogSessao {
  return (
    typeof motivo === 'string' &&
    (MOTIVOS_LOG_SESSAO as readonly string[]).includes(motivo)
  )
}

export function jogoIdValido(jogoId: unknown): jogoId is string {
  return typeof jogoId === 'string' && jogoId.trim().length > 0
}

export type OpcoesRegistroSessao = {
  agora?: () => Date
  pasta?: string
  modoWeb?: boolean
}

/**
 * Acrescenta uma linha JSON ao log de sessão do dia (append-only).
 * O horário é sempre gerado aqui, no servidor.
 * Em MODO_OPERACAO=web, só escreve no console.
 */
export async function registrarEventoSessao(
  motivo: MotivoLogSessao,
  jogoId: string,
  opcoes: OpcoesRegistroSessao = {}
): Promise<EventoLogSessao> {
  const agora = (opcoes.agora ?? (() => new Date()))()
  const evento: EventoLogSessao = {
    motivo,
    jogoId: jogoId.trim(),
    horario: agora.toISOString(),
  }
  const linha = JSON.stringify(evento)

  const modoWeb = opcoes.modoWeb ?? process.env.MODO_OPERACAO === 'web'
  if (modoWeb) {
    console.log('[MODO WEB] Evento de sessão (log):', linha)
    return evento
  }

  const pasta = opcoes.pasta ?? obterPastaLogs()
  await mkdir(pasta, { recursive: true })
  await appendFile(path.join(pasta, nomeArquivoSessao(agora)), `${linha}\n`, 'utf-8')
  return evento
}
