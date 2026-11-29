import { useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react'

import Atracao from './pages/Atracao/Atracao'
import Identificacao from './pages/Identificacao/Identificacao'
import Jogos from './pages/Jogos/Jogos'
import Jogo from './pages/Jogo/Jogo'
import Resultado from './pages/Resultado/Resultado'
import type { Jogo as TipoJogo } from './types/Jogo'
import type { DadosPlacar } from './pages/Jogo/extrairPontuacao'
import { enviarResultado, verificarServidorLocal } from './service/apiLocal'
import { Manage } from './pages/Manage/Manage'
import { avisoTimeout, type MotivoSaida } from './pages/Jogo/controleTempoJogo'


import { criarControleInatividade, ehAtalhoNavegador, limiteInatividade, renovaInatividade } from './controleInatividade'

function App() {
  const [tela, setTela] = useState('atracao')
  const [jogoSelecionado, setJogoSelecionado] = useState<TipoJogo | null>(null)
  const [dadosPlacar, setDadosPlacar] = useState<DadosPlacar | null>(null)
  const [avaliacao, setAvaliacao] = useState<number | null>(null)
  const [avisoCatalogo, setAvisoCatalogo] = useState<string | null>(null)
  const aberturaIdentificacaoRef = useRef(0)

  const obterAberturaIdentificacaoMs = useCallback(() => aberturaIdentificacaoRef.current, [])

  useEffect(() => {
    async function testarServidor() {
      try {
        const dados = await verificarServidorLocal()
        console.log('Fastify respondeu:', dados)
      } catch (erro) {
        console.error('Erro ao conectar com Fastify:', erro)
      }
    }

    testarServidor()
  }, [])

  const voltarInicio = useCallback(() => {
    setJogoSelecionado(null)
    setDadosPlacar(null)
    setAvaliacao(null)
    setAvisoCatalogo(null)
    setTela('atracao')
  }, [])

  const emGerenciamento = window.location.pathname === '/manage'

  useLayoutEffect(() => {
    if (emGerenciamento) return

    const limite = limiteInatividade(tela)
    const controle = limite === undefined ? undefined : criarControleInatividade(limite, voltarInicio)

    function aoPressionarTecla(evento: KeyboardEvent) {
      if (ehAtalhoNavegador(evento)) {
        evento.preventDefault()
        evento.stopImmediatePropagation()
        return
      }
      if (renovaInatividade(evento)) controle?.reiniciar()
    }

    controle?.reiniciar()
    window.addEventListener('keydown', aoPressionarTecla, true)
    return () => {
      window.removeEventListener('keydown', aoPressionarTecla, true)
      controle?.cancelar()
    }
  }, [emGerenciamento, tela, voltarInicio])

  function SelecionarJogo(jogo: TipoJogo) {
    setJogoSelecionado(jogo)
    setDadosPlacar(null)
    setAvaliacao(null)
    setAvisoCatalogo(null)
    setTela('jogo')
  }

  function sairDoJogo(motivo: MotivoSaida) {
    setJogoSelecionado(null)
    setDadosPlacar(null)
    setAvaliacao(null)
    setAvisoCatalogo(motivo === 'abandono' ? null : avisoTimeout(motivo))
    setTela('jogos')
  }

  function FinalizarJogo(placar: DadosPlacar) {
    setDadosPlacar(placar)
    setTela('resultado')
  }

  function confirmarAvaliacao(nota: number) {
    aberturaIdentificacaoRef.current = performance.now()
    setAvaliacao(nota)
    setTela('identificacao')
  }

  async function IdentificarJogador(matricula: string, apelido: string) {
    if (!jogoSelecionado || dadosPlacar === null || avaliacao === null) {
      throw new Error('Partida não encontrada')
    }

    const resultadoPartida = {
      matricula,
      apelido,
      jogoId: jogoSelecionado.id,
      pontuacao: dadosPlacar.pontos,
      avaliacao,
      ...(dadosPlacar.duracao_s !== undefined ? { duracao_s: dadosPlacar.duracao_s } : {}),
      ...(dadosPlacar.acertos !== undefined ? { acertos: dadosPlacar.acertos } : {}),
      ...(dadosPlacar.erros !== undefined ? { erros: dadosPlacar.erros } : {}),
      ...(dadosPlacar.tema !== undefined ? { tema: dadosPlacar.tema } : {}),
    }

    await enviarResultado(resultadoPartida)
    voltarInicio()
  }
  if (emGerenciamento) {
      return <Manage />
  }

  if (tela === 'atracao') {
    return (<Atracao 
        onContinuar={() => setTela('jogos')}
    />)
  }

  if (tela === 'identificacao') {
    return (<Identificacao 
        onContinuar={IdentificarJogador}
        onCancelar={voltarInicio}
        obterAberturaMs={obterAberturaIdentificacaoMs}
    />)
  }

  if (tela === 'jogos') {
    return (
      <Jogos
        onSelecionarJogo={SelecionarJogo}
        onVoltarInicio={voltarInicio}
        aviso={avisoCatalogo}
        onLimparAviso={() => setAvisoCatalogo(null)}
      />
  )}

  if (tela === 'jogo' && jogoSelecionado !== null) {
    return (
      <Jogo
        jogo={jogoSelecionado}
        onFinalizar={FinalizarJogo}
        onSair={sairDoJogo}
      />
    )
  }
  if (tela === 'resultado' && dadosPlacar !== null && jogoSelecionado !== null) {
    return (
      <Resultado
        jogoId={jogoSelecionado.id}
        pontuacao={dadosPlacar.pontos}
        onConfirmar={confirmarAvaliacao}
      />
    )
  }
  
  return null 
}


export default App
