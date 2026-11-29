// Confere que o jogo mostra o mesmo conteúdo lendo o questoes.json ou o perguntas.js (reserva).
// Usa a função converterQuestoes do próprio index.html, sem cópia.
// Uso: node tests/conferir-questoes.mjs   (na pasta jogos/Snake)
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const ler = (nome) => readFileSync(path.join(raiz, nome), 'utf8')

const html = ler('index.html')
const trecho = html.match(/function converterQuestoes\(dados\) \{[\s\S]*?\n\}\n/)
if (!trecho) throw new Error('converterQuestoes não encontrada no index.html')
const converterQuestoes = new Function(trecho[0] + 'return converterQuestoes;')()
const PERGUNTAS = new Function(ler('perguntas.js') + ';return PERGUNTAS;')()

const convertidas = converterQuestoes(JSON.parse(ler('questoes.json')))
const erros = []
if (convertidas.length !== PERGUNTAS.length) {
  erros.push(`quantidade: questoes.json ${convertidas.length}, perguntas.js ${PERGUNTAS.length}`)
}
PERGUNTAS.forEach((p, i) => {
  const c = convertidas[i]
  const id = `q${i + 1}`
  if (!c) return erros.push(`${id}: fora do formato no questoes.json`)
  if (c.q !== p.q) erros.push(`${id}: enunciado diferente`)
  if (JSON.stringify(c.a) !== JSON.stringify(p.a)) erros.push(`${id}: alternativas ou correta diferentes`)
  if (c.e !== p.e) erros.push(`${id}: explicação diferente`)
  if (c.m !== p.m) erros.push(`${id}: tópico diferente`)
})

if (erros.length) {
  console.error(erros.join('\n'))
  process.exit(1)
}
console.log(`OK: ${convertidas.length} questões iguais (enunciado, alternativas, correta, explicação e tópico).`)
