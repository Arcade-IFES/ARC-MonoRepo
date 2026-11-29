import { useEffect, useState } from 'react'
import { RankingPainel } from '../../components/RankingPainel/RankingPainel'
import { useRankingJogo } from '../../components/RankingPainel/useRankingJogo'
import { decidirTeclaResultado } from './controleResultado'
import './Resultado.css'

type ResultadoProps = {
  jogoId: string
  pontuacao: number
  onConfirmar: (avaliacao: number | null) => void
}

function Resultado({ jogoId, pontuacao, onConfirmar }: ResultadoProps) {
  const [avaliacao, setAvaliacao] = useState(3)
  const ranking = useRankingJogo(jogoId)

  useEffect(() => {
    function aoPressionarTecla(event: KeyboardEvent) {
      const acao = decidirTeclaResultado(event.key, avaliacao, event.repeat)
      if (acao.tipo === 'nenhuma') return

      event.preventDefault()
      if (acao.tipo === 'selecionar') setAvaliacao(acao.nota)
      else onConfirmar(acao.avaliacao)
    }

    window.addEventListener('keydown', aoPressionarTecla)

    return () => {
      window.removeEventListener('keydown', aoPressionarTecla)
    }
  }, [avaliacao, onConfirmar])

  return (
    <main className="resultado-screen">
      <section className="resultado-container">
        <p className="resultado-status">PARTIDA FINALIZADA</p>

        <h1>FIM DE JOGO</h1>

        <div className="pontuacao-box">
          <span>PONTUAÇÃO</span>
          <strong>{pontuacao}</strong>
        </div>

        <div className="avaliacao-container">
          <h2>AVALIE O JOGO</h2>

          <div className="notas">
            {[1, 2, 3, 4, 5].map((nota) => (
              <span
                key={nota}
                className={
                  nota === avaliacao
                    ? 'nota nota-selecionada'
                    : 'nota'
                }
              >
                {nota}
              </span>
            ))}
          </div>
        </div>

        <p className="resultado-instrucao">
          ← → SELECIONAR · [ ESC ] PULAR VOTO
        </p>

        <p className="resultado-confirmar">
          [ ENTER ] CONFIRMAR E IDENTIFICAR
        </p>

        <RankingPainel ranking={ranking} pontuacaoAtual={pontuacao} />
      </section>
    </main>
  )
}

export default Resultado
