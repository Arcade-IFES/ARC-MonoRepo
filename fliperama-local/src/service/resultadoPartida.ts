import type { DadosPlacar } from '../pages/Jogo/extrairPontuacao'

export function criarResultadoPartida(
  jogoId: string,
  placar: DadosPlacar,
  matricula: string,
  apelido: string,
  avaliacao: number | null
) {
  return {
    matricula,
    apelido,
    jogoId,
    pontuacao: placar.pontos,
    ...(avaliacao !== null ? { avaliacao } : {}),
    ...(placar.duracao_s !== undefined ? { duracao_s: placar.duracao_s } : {}),
    ...(placar.acertos !== undefined ? { acertos: placar.acertos } : {}),
    ...(placar.erros !== undefined ? { erros: placar.erros } : {}),
    ...(placar.tema !== undefined ? { tema: placar.tema } : {}),
  }
}
