import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extrairPalavrasBloqueadas } from '../../src/service/validarApelido'

const caminhoPadrao = fileURLToPath(new URL('../../config.json', import.meta.url))

export function carregarPalavrasBloqueadas(caminho = caminhoPadrao): string[] {
  const conteudo = readFileSync(caminho, 'utf-8')
  return extrairPalavrasBloqueadas(JSON.parse(conteudo))
}
