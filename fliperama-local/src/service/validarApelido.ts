export const MENSAGEM_APELIDO_BLOQUEADO = 'Esse apelido não é permitido. Escolha outro.'
export const MENSAGEM_APELIDO_INVALIDO = 'Use até 9 letras ou números no apelido, sem espaços.'
export const AVISO_LISTA_PADRAO = 'Lista de apelidos bloqueados ausente ou inválida; usando a lista padrão.'
export const AVISO_LISTA_VAZIA = 'Lista de apelidos bloqueados vazia; o filtro ficou desativado.'

export const PALAVRAS_BLOQUEADAS_PADRAO: readonly string[] = [
  'MERDA',
  'CARALHO',
  'BUCETA',
  'PIROCA',
  'BOSTA',
  'IDIOTA',
  'IMBECIL',
  'ESTUPIDO',
  'RETARDADO',
  'PUTA',
  'PORRA',
  'FODA',
  'FDP',
]

function normalizarTexto(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
}

function somenteLetrasENumeros(texto: string): string {
  return normalizarTexto(texto).replace(/[^A-Z0-9]/g, '')
}

export function apelidoBloqueado(
  apelido: string,
  palavrasBloqueadas: readonly string[]
): boolean {
  const texto = somenteLetrasENumeros(apelido)

  return palavrasBloqueadas.some((palavra) => {
    const termo = somenteLetrasENumeros(palavra)
    return termo.length > 0 && texto.includes(termo)
  })
}

export function extrairPalavrasBloqueadas(configuracao: unknown): string[] {
  if (typeof configuracao !== 'object' || configuracao === null) return []

  const valor = (configuracao as { palavrasBloqueadas?: unknown }).palavrasBloqueadas
  if (!Array.isArray(valor)) return []

  return valor.filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  )
}

export function interpretarConfiguracaoApelidos(configuracao: unknown): {
  palavrasBloqueadas: string[]
  aviso: string | null
} {
  const valor = (configuracao as { palavrasBloqueadas?: unknown } | null)?.palavrasBloqueadas

  if (!Array.isArray(valor)) {
    return { palavrasBloqueadas: [...PALAVRAS_BLOQUEADAS_PADRAO], aviso: AVISO_LISTA_PADRAO }
  }

  const palavrasBloqueadas = extrairPalavrasBloqueadas({ palavrasBloqueadas: valor })
  if (palavrasBloqueadas.length === 0) {
    return { palavrasBloqueadas: [], aviso: AVISO_LISTA_VAZIA }
  }

  return { palavrasBloqueadas, aviso: null }
}

export type ResultadoValidacaoApelido =
  | { valido: true; apelido: string }
  | { valido: false; erro: string }

export function validarApelido(
  apelido: string,
  palavrasBloqueadas: readonly string[]
): ResultadoValidacaoApelido {
  const apelidoNormalizado = apelido.trim().toUpperCase() || 'ANON'

  if (!/^[A-Z0-9]{1,9}$/.test(apelidoNormalizado)) {
    return { valido: false, erro: MENSAGEM_APELIDO_INVALIDO }
  }

  if (apelidoNormalizado !== 'ANON' && apelidoBloqueado(apelidoNormalizado, palavrasBloqueadas)) {
    return { valido: false, erro: MENSAGEM_APELIDO_BLOQUEADO }
  }

  return { valido: true, apelido: apelidoNormalizado }
}
