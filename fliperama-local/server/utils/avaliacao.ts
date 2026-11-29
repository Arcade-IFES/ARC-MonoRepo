export function avaliacaoValida(avaliacao: unknown): avaliacao is number | undefined {
  return avaliacao === undefined || (
    typeof avaliacao === 'number' &&
    Number.isInteger(avaliacao) &&
    avaliacao >= 1 &&
    avaliacao <= 5
  )
}
