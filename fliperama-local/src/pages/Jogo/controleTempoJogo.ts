export const LIMITE_CARREGAMENTO_MS = 15_000
export const LIMITE_PARTIDA_MS = 5 * 60_000

export type MotivoTimeout = 'timeout_carregamento' | 'timeout_partida'
export type MotivoSaida = MotivoTimeout | 'abandono'

export type EstadoTempoJogo = 'parado' | 'carregando' | 'jogando' | 'encerrado'

export type Relogio = {
  setTimeout: (callback: () => void, ms: number) => unknown
  clearTimeout: (id: unknown) => void
}

export const relogioPadrao: Relogio = {
  setTimeout: (callback, ms) => globalThis.setTimeout(callback, ms),
  clearTimeout: (id) => globalThis.clearTimeout(id as ReturnType<typeof setTimeout>),
}

export type ControleTempoJogo = {
  /** Abertura do jogo: começa a contar os 15 s de carregamento. */
  iniciar: () => void
  /** Evento load do iframe: troca o contador de carregamento pelo de partida. */
  aoCarregar: () => void
  /**
   * PLACAR válido recebido: cancela os contadores.
   * Retorna false se o jogo já foi encerrado (o placar deve ser ignorado).
   */
  aoReceberPlacar: () => boolean
  /**
   * Saída do jogo por qualquer motivo: cancela os contadores.
   * Retorna false se já estava encerrado (saída duplicada).
   */
  encerrar: () => boolean
  estado: () => EstadoTempoJogo
}

export type OpcoesControleTempo = {
  aoTimeout: (motivo: MotivoTimeout) => void
  relogio?: Relogio
  limiteCarregamentoMs?: number
  limitePartidaMs?: number
}

export function criarControleTempoJogo({
  aoTimeout,
  relogio = relogioPadrao,
  limiteCarregamentoMs = LIMITE_CARREGAMENTO_MS,
  limitePartidaMs = LIMITE_PARTIDA_MS,
}: OpcoesControleTempo): ControleTempoJogo {
  let estado: EstadoTempoJogo = 'parado'
  let contador: unknown = null

  function cancelarContador() {
    if (contador !== null) {
      relogio.clearTimeout(contador)
      contador = null
    }
  }

  function agendar(motivo: MotivoTimeout, ms: number) {
    cancelarContador()
    contador = relogio.setTimeout(() => {
      contador = null
      estado = 'encerrado'
      aoTimeout(motivo)
    }, ms)
  }

  return {
    iniciar() {
      if (estado !== 'parado') return
      estado = 'carregando'
      agendar('timeout_carregamento', limiteCarregamentoMs)
    },
    aoCarregar() {
      if (estado !== 'carregando') return
      estado = 'jogando'
      agendar('timeout_partida', limitePartidaMs)
    },
    aoReceberPlacar() {
      if (estado === 'encerrado' || estado === 'parado') return false
      cancelarContador()
      estado = 'encerrado'
      return true
    },
    encerrar() {
      if (estado === 'encerrado') return false
      cancelarContador()
      estado = 'encerrado'
      return true
    },
    estado: () => estado,
  }
}

export type AcaoTeclaJogo = { tipo: 'sair' } | { tipo: 'nenhuma' }

/**
 * Decide o que fazer com uma tecla recebida pela página do fliperama
 * durante o jogo. Com o foco dentro do iframe, o Escape é do jogo.
 */
export function decidirTeclaJogo(tecla: string, focoNoIframe: boolean): AcaoTeclaJogo {
  if (tecla === 'Escape' && !focoNoIframe) {
    return { tipo: 'sair' }
  }
  return { tipo: 'nenhuma' }
}

const AVISOS_TIMEOUT: Record<MotivoTimeout, string> = {
  timeout_carregamento: 'Esse jogo não conseguiu abrir agora. Escolha outro jogo ou tente de novo.',
  timeout_partida: 'O tempo da partida acabou! Escolha um jogo para jogar de novo.',
}

export function avisoTimeout(motivo: MotivoTimeout): string {
  return AVISOS_TIMEOUT[motivo]
}

export type EnviarLog = (motivo: MotivoSaida, jogoId: string) => Promise<unknown>

/**
 * Dispara o envio do log em segundo plano: nunca lança erro nem espera resposta.
 */
export function registrarSaidaEmSegundoPlano(
  enviar: EnviarLog,
  motivo: MotivoSaida,
  jogoId: string,
): void {
  try {
    enviar(motivo, jogoId).catch((erro) => {
      console.error('Não foi possível registrar o evento de sessão:', erro)
    })
  } catch (erro) {
    console.error('Não foi possível registrar o evento de sessão:', erro)
  }
}

export const SRC_IFRAME_VAZIO = 'about:blank'

/**
 * RF-L10: aponta o iframe para about:blank antes de removê-lo do DOM,
 * para o navegador descarregar o jogo e liberar a memória.
 */
export function limparIframe(frame: { src: string } | null | undefined): void {
  if (frame && frame.src !== SRC_IFRAME_VAZIO) {
    frame.src = SRC_IFRAME_VAZIO
  }
}
