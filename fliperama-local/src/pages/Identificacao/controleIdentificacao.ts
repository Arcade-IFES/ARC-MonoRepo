import { validarApelido } from '../../service/validarApelido'

export const MENSAGEM_MATRICULA_INVALIDA = 'A matrícula deve ter 12 números ou ficar vazia.'
export const MENSAGEM_CONFIG_INDISPONIVEL =
  'Não foi possível carregar a lista de apelidos. Tente novamente.'
export const JANELA_ENTER_ABERTURA_MS = 200

export type CampoIdentificacao = 'matricula' | 'apelido' | 'salvar' | 'anonimo'

export const ORDEM_CAMPOS: readonly CampoIdentificacao[] = [
  'matricula',
  'apelido',
  'salvar',
  'anonimo',
]

export type AcaoTecladoIdentificacao =
  | { tipo: 'focar'; campo: CampoIdentificacao }
  | { tipo: 'cancelar' }
  | { tipo: 'ignorar' }
  | { tipo: 'nenhuma' }

export function decidirTeclaIdentificacao(
  tecla: string,
  campoAtual: CampoIdentificacao,
  repetida = false
): AcaoTecladoIdentificacao {
  // Esc segurado ao pular o voto não deve cancelar a identificação recém-aberta.
  if (tecla === 'Escape' && repetida) return { tipo: 'ignorar' }
  if (tecla === 'Escape') return { tipo: 'cancelar' }

  const indice = ORDEM_CAMPOS.indexOf(campoAtual)
  if (indice < 0) return { tipo: 'nenhuma' }

  if (tecla === 'ArrowDown') {
    return { tipo: 'focar', campo: ORDEM_CAMPOS[Math.min(indice + 1, ORDEM_CAMPOS.length - 1)] }
  }
  if (tecla === 'ArrowUp') {
    return { tipo: 'focar', campo: ORDEM_CAMPOS[Math.max(indice - 1, 0)] }
  }

  return { tipo: 'nenhuma' }
}

export function deveIgnorarRepeticao(repetida: boolean): boolean {
  return repetida
}

export function deveIgnorarEnterAbertura(
  aberturaMs: number,
  teclaMs: number,
  janelaMs = JANELA_ENTER_ABERTURA_MS
): boolean {
  const decorrido = teclaMs - aberturaMs
  return decorrido >= 0 && decorrido < janelaMs
}

export type AcaoEnvioIdentificacao =
  | { tipo: 'enviar'; matricula: string; apelido: string }
  | { tipo: 'bloquear'; erro: string; campo: 'matricula' | 'apelido' }
  | { tipo: 'reverificar' }

export function decidirEnvioIdentificacao(entrada: {
  apelido: string
  matricula: string
  palavrasBloqueadas: readonly string[] | null
}): AcaoEnvioIdentificacao {
  const apelidoNormalizado = entrada.apelido.trim().toUpperCase() || 'ANON'

  if (entrada.palavrasBloqueadas === null && apelidoNormalizado !== 'ANON') {
    return { tipo: 'reverificar' }
  }

  const validacao = validarApelido(entrada.apelido, entrada.palavrasBloqueadas ?? [])
  if (!validacao.valido) {
    return { tipo: 'bloquear', erro: validacao.erro, campo: 'apelido' }
  }

  if (
    validacao.apelido !== 'ANON' &&
    entrada.matricula !== '' &&
    !/^\d{12}$/.test(entrada.matricula)
  ) {
    return { tipo: 'bloquear', erro: MENSAGEM_MATRICULA_INVALIDA, campo: 'matricula' }
  }

  return {
    tipo: 'enviar',
    matricula: validacao.apelido === 'ANON' ? '' : entrada.matricula,
    apelido: validacao.apelido,
  }
}
