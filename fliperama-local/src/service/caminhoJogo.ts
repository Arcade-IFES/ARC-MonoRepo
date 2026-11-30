const PREFIXO_FASTIFY = 'http://localhost:3000/arquivos-jogos/'

/**
 * No build (kiosk e web), os jogos ficam em /jogos/ na mesma origem da página.
 * No desenvolvimento, a página vem do Vite, que não tem os jogos: a URL do
 * Fastify é mantida.
 */
export function normalizarCaminho(caminho: string, desenvolvimento: boolean): string {
  if (!desenvolvimento && caminho.startsWith(PREFIXO_FASTIFY)) {
    return caminho.replace(PREFIXO_FASTIFY, '/jogos/')
  }
  return caminho
}
