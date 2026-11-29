import { extrairPalavrasBloqueadas } from './validarApelido'
import type { Jogo } from '../types/Jogo'
import type { RankingJogo } from '../types/Ranking'

export type ResultadoPartida = {
  matricula: string
  apelido: string
  jogoId: string
  pontuacao: number
  avaliacao?: number
  duracao_s?: number
  acertos?: number
  erros?: number
  tema?: string
}

export function obterUrlApi(): string {
  const url = import.meta.env.VITE_API_URL
  return url ? url.replace(/\/$/, '') : 'http://localhost:3000'
}

function normalizarCaminho(caminho: string): string {
  if (caminho.startsWith('http://localhost:3000/arquivos-jogos/')) {
    return caminho.replace('http://localhost:3000/arquivos-jogos/', '/jogos/')
  }
  return caminho
}

export async function verificarServidorLocal() {
  const resposta = await fetch(`${obterUrlApi()}/health`)

  if (!resposta.ok) {
    throw new Error('Servidor local indisponível')
  }

  return resposta.json()
}

export async function buscarJogos(): Promise<Jogo[]> {
  try {
    const resposta = await fetch(`${obterUrlApi()}/jogos`)
    if (resposta.ok) {
      const jogos: Jogo[] = await resposta.json()
      return jogos.map((j) => ({ ...j, caminho: normalizarCaminho(j.caminho) }))
    }
  } catch {
    // API dormindo ou offline: busca catálogo estático na CDN
  }

  try {
    const respostaEstatica = await fetch('/jogos/catalogo.json')
    if (respostaEstatica.ok) {
      return await respostaEstatica.json()
    }
  } catch {
    // Catálogo estático indisponível
  }

  throw new Error('Não foi possível buscar os jogos')
}

export async function buscarApelidosBloqueados(): Promise<string[]> {
  const resposta = await fetch(`${obterUrlApi()}/configuracao/apelidos-bloqueados`)

  if (!resposta.ok) {
    throw new Error('Não foi possível carregar os apelidos bloqueados')
  }

  return extrairPalavrasBloqueadas(await resposta.json())
}

export const TEMPO_LIMITE_ENVIO_RESULTADO_MS = 10_000

export async function enviarResultado(
  resultado: ResultadoPartida
) {
  const resposta = await fetch(
    `${obterUrlApi()}/resultados`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resultado),
      signal: AbortSignal.timeout(TEMPO_LIMITE_ENVIO_RESULTADO_MS),
    }
  )

  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => null) as { erro?: unknown } | null
    throw new Error(
      typeof corpo?.erro === 'string' ? corpo.erro : 'Não foi possível salvar o resultado'
    )
  }

  return resposta.json()
}

export type MotivoEventoSessao = 'abandono' | 'timeout_carregamento' | 'timeout_partida'

/**
 * Registra abandono ou timeout no log de sessão do servidor local.
 * Quem chama não deve esperar a resposta: a saída do jogo não depende disso.
 */
export async function registrarEventoSessao(
  motivo: MotivoEventoSessao,
  jogoId: string
): Promise<void> {
  const resposta = await fetch(`${obterUrlApi()}/logs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ motivo, jogoId }),
    keepalive: true,
  })

  if (!resposta.ok) {
    throw new Error('Não foi possível registrar o evento de sessão')
  }
}

export async function buscarRankingJogo(
  jogoId: string,
  limite = 100
): Promise<RankingJogo | null> {
  try {
    const resposta = await fetch(
      `${obterUrlApi()}/ranking/${encodeURIComponent(jogoId)}?limite=${limite}`
    )
    if (resposta.status === 204 || !resposta.ok) {
      return null
    }
    return (await resposta.json()) as RankingJogo
  } catch {
    return null
  }
}

