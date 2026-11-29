import { useEffect, useLayoutEffect, useRef, type SyntheticEvent } from 'react'
import './Jogo.css'
import type { Jogo as TipoJogo } from '../../types/Jogo'
import { GameFrame } from './GameFrame'
import { extrairPlacarDaMensagemAtiva, sendArcadeInitMessage } from './arcadeMessages'
import type { DadosPlacar } from './extrairPontuacao'
import {
  LIMITE_CARREGAMENTO_MS,
  criarControleTempoJogo,
  decidirTeclaJogo,
  limparIframe,
  registrarSaidaEmSegundoPlano,
  verificarCaminhoJogo,
  type BuscarRecurso,
  type ControleTempoJogo,
  type EnviarLog,
  type MotivoSaida,
} from './controleTempoJogo'
import { registrarEventoSessao } from '../../service/apiLocal'

type JogoProps = {
  jogo: TipoJogo
  onFinalizar: (placar: DadosPlacar) => void
  /** Saída sem placar (abandono ou timeout): o App volta ao catálogo. */
  onSair: (motivo: MotivoSaida) => void
  enviarLog?: EnviarLog
  buscarRecurso?: BuscarRecurso
}

const buscarRecursoPadrao: BuscarRecurso = (url, init) => fetch(url, init)

function Jogo({
  jogo,
  onFinalizar,
  onSair,
  enviarLog = registrarEventoSessao,
  buscarRecurso = buscarRecursoPadrao,
}: JogoProps) {
  const iframe = useRef<HTMLIFrameElement>(null)
  const controle = useRef<ControleTempoJogo | null>(null)
  const callbacks = useRef({ onFinalizar, onSair, enviarLog, buscarRecurso })

  useLayoutEffect(() => {
    callbacks.current = { onFinalizar, onSair, enviarLog, buscarRecurso }
  })

  useLayoutEffect(() => {
    const frame = iframe.current
    // Remontagem do StrictMode (só em dev): devolve o src limpo na desmontagem anterior.
    if (frame && frame.getAttribute('src') !== jogo.caminho) {
      frame.setAttribute('src', jogo.caminho)
    }
    return () => {
      // RF-L10: about:blank antes de o React remover o iframe do DOM,
      // qualquer que seja o motivo da saída da tela de jogo.
      limparIframe(frame)
    }
  }, [jogo.caminho])

  useEffect(() => {
    const jogoId = jogo.id

    function concluirSaida(motivo: MotivoSaida) {
      limparIframe(iframe.current)
      registrarSaidaEmSegundoPlano(callbacks.current.enviarLog, motivo, jogoId)
      callbacks.current.onSair(motivo)
    }

    const controleAtual = criarControleTempoJogo({ aoTimeout: concluirSaida })
    controle.current = controleAtual
    controleAtual.iniciar()

    // Caminho inválido (404) também dispara load no iframe em sandbox:
    // a janela pai confere o recurso dentro dos 15 s de carregamento.
    const cancelarVerificacao = new AbortController()
    const limiteVerificacao = setTimeout(
      () => cancelarVerificacao.abort(),
      LIMITE_CARREGAMENTO_MS,
    )
    void verificarCaminhoJogo(
      jogo.caminho,
      callbacks.current.buscarRecurso,
      cancelarVerificacao.signal,
    ).then((resultado) => {
      clearTimeout(limiteVerificacao)
      if (resultado === 'falhou' && !cancelarVerificacao.signal.aborted) {
        controleAtual.aoFalharCarregamento()
      }
    })

    function receberMensagem(event: MessageEvent) {
      const placar = extrairPlacarDaMensagemAtiva(
        event.source,
        iframe.current,
        jogoId,
        event.data,
      )
      if (placar === null) return
      if (!controleAtual.aoReceberPlacar()) return

      limparIframe(iframe.current)
      callbacks.current.onFinalizar(placar)
    }

    function aoPressionarTecla(event: KeyboardEvent) {
      const focoNoIframe =
        iframe.current !== null && document.activeElement === iframe.current
      const acao = decidirTeclaJogo(event.key, focoNoIframe)
      if (acao.tipo !== 'sair') return

      event.preventDefault()
      if (controleAtual.encerrar()) {
        concluirSaida('abandono')
      }
    }

    window.addEventListener('message', receberMensagem)
    window.addEventListener('keydown', aoPressionarTecla)

    return () => {
      window.removeEventListener('message', receberMensagem)
      window.removeEventListener('keydown', aoPressionarTecla)
      clearTimeout(limiteVerificacao)
      cancelarVerificacao.abort()
      controleAtual.encerrar()
      if (controle.current === controleAtual) {
        controle.current = null
      }
    }
  }, [jogo.id, jogo.caminho])

  function inicializarJogo(event: SyntheticEvent<HTMLIFrameElement>) {
    const controleAtual = controle.current
    if (controleAtual === null || controleAtual.estado() !== 'carregando') return

    controleAtual.aoCarregar()
    sendArcadeInitMessage(event.currentTarget, iframe.current)
  }

  function sairPeloBotao() {
    const controleAtual = controle.current
    if (controleAtual === null || !controleAtual.encerrar()) return

    limparIframe(iframe.current)
    registrarSaidaEmSegundoPlano(callbacks.current.enviarLog, 'abandono', jogo.id)
    onSair('abandono')
  }

  return (
    <main className="jogo-screen">
        <header className="jogo-header">
          <h1>JOGO EM EXECUÇÃO</h1>

          <p>Jogo selecionado: {jogo.nome}</p>

          <button
            type="button"
            className="botao-inicio"
            onClick={sairPeloBotao}
          >
            SAIR DO JOGO [ESC]
          </button>
        </header>

        <section className="game-container">
        <GameFrame
          key={jogo.id}
          iframeRef={iframe}
          src={jogo.caminho}
          title={jogo.nome}
          onLoad={inicializarJogo}
        />
        </section>
    </main>
    )
}

export default Jogo
