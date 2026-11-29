import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  AVISO_LISTA_PADRAO,
  interpretarConfiguracaoApelidos,
  PALAVRAS_BLOQUEADAS_PADRAO,
} from '../../src/service/validarApelido'

const caminhoPadrao = fileURLToPath(new URL('../../config.json', import.meta.url))

export function carregarPalavrasBloqueadas(caminho = caminhoPadrao): string[] {
  try {
    const configuracao: unknown = JSON.parse(readFileSync(caminho, 'utf-8'))
    const { palavrasBloqueadas, aviso } = interpretarConfiguracaoApelidos(configuracao)

    if (aviso) console.warn(`[configuração de apelidos] ${aviso}`)
    return palavrasBloqueadas
  } catch {
    console.warn(`[configuração de apelidos] ${AVISO_LISTA_PADRAO}`)
    return [...PALAVRAS_BLOQUEADAS_PADRAO]
  }
}
