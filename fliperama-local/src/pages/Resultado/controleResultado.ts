export type AcaoResultado =
  | { tipo: 'selecionar'; nota: number }
  | { tipo: 'identificar'; avaliacao: number | null }
  | { tipo: 'nenhuma' }

export function decidirTeclaResultado(
  tecla: string,
  notaAtual: number,
  repetida = false
): AcaoResultado {
  if (repetida && (tecla === 'Escape' || tecla === 'Enter')) return { tipo: 'nenhuma' }
  if (tecla === 'Escape') return { tipo: 'identificar', avaliacao: null }
  if (tecla === 'Enter') return { tipo: 'identificar', avaliacao: notaAtual }
  if (tecla === 'ArrowRight') return { tipo: 'selecionar', nota: notaAtual < 5 ? notaAtual + 1 : 1 }
  if (tecla === 'ArrowLeft') return { tipo: 'selecionar', nota: notaAtual > 1 ? notaAtual - 1 : 5 }
  return { tipo: 'nenhuma' }
}
