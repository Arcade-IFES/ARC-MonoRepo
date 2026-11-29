import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { buscarApelidosBloqueados } from '../../service/apiLocal'
import { MENSAGEM_APELIDO_BLOQUEADO } from '../../service/validarApelido'
import {
  decidirEnvioIdentificacao,
  decidirSalvamentoAnonimo,
  decidirTeclaIdentificacao,
  deveIgnorarEnterAbertura,
  deveIgnorarRepeticao,
  deveIgnorarRetornoVerificacao,
  MENSAGEM_CONFIG_INDISPONIVEL,
  type CampoIdentificacao,
} from './controleIdentificacao'
import './Identificacao.css'

type identificacaoProps = {
  onContinuar: (matricula: string, apelido: string) => Promise<void>
  onCancelar: () => void
  obterAberturaMs: () => number
}

function Identificacao({ onContinuar, onCancelar, obterAberturaMs }: identificacaoProps) {
  const [matricula, setMatricula] = useState('')
  const [apelido, setApelido] = useState('')
  const [palavrasBloqueadas, setPalavrasBloqueadas] = useState<string[] | null>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [falhaEnvio, setFalhaEnvio] = useState(false)
  const [campoAtual, setCampoAtual] = useState<CampoIdentificacao>('apelido')

  const carregandoRef = useRef(false)
  const salvandoRef = useRef(false)
  const geracaoVerificacaoRef = useRef(0)
  const matriculaRef = useRef<HTMLInputElement>(null)
  const apelidoRef = useRef<HTMLInputElement>(null)
  const salvarRef = useRef<HTMLButtonElement>(null)
  const anonimoRef = useRef<HTMLButtonElement>(null)
  const voltarRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let ativo = true

    void buscarApelidosBloqueados()
      .then((lista) => {
        if (ativo) setPalavrasBloqueadas(lista)
      })
      .catch(() => {
        if (ativo) setErro(MENSAGEM_CONFIG_INDISPONIVEL)
      })

    return () => {
      ativo = false
    }
  }, [])

  function focarCampo(campo: CampoIdentificacao) {
    if (campo === 'matricula') matriculaRef.current?.focus()
    else if (campo === 'apelido') apelidoRef.current?.focus()
    else if (campo === 'salvar') salvarRef.current?.focus()
    else if (campo === 'anonimo') anonimoRef.current?.focus()
    else voltarRef.current?.focus()

    setCampoAtual(campo)
  }

  async function salvar(matriculaPartida: string, apelidoPartida: string) {
    if (salvandoRef.current) return

    salvandoRef.current = true
    setSalvando(true)
    setFalhaEnvio(false)
    setErro('')
    focarCampo('apelido')

    try {
      await onContinuar(matriculaPartida, apelidoPartida)
    } catch (erroEnvio) {
      setErro(
        erroEnvio instanceof Error && erroEnvio.message === MENSAGEM_APELIDO_BLOQUEADO
          ? MENSAGEM_APELIDO_BLOQUEADO
          : 'Não foi possível salvar a partida. Verifique o servidor e tente novamente.'
      )
      setFalhaEnvio(true)
      focarCampo('apelido')
    } finally {
      salvandoRef.current = false
      setSalvando(false)
    }
  }

  function salvarAnonimo() {
    const acao = decidirSalvamentoAnonimo({
      salvando: salvandoRef.current,
      verificando: carregandoRef.current,
      geracaoVerificacao: geracaoVerificacaoRef.current,
    })

    if (acao.tipo === 'nenhuma') return

    geracaoVerificacaoRef.current = acao.geracaoVerificacao
    if (acao.cancelarVerificacao) {
      carregandoRef.current = false
      setCarregando(false)
    }

    void salvar('', 'ANON')
  }

  async function Confirmar() {
    if (salvandoRef.current || carregandoRef.current) return

    let lista = palavrasBloqueadas
    let acao = decidirEnvioIdentificacao({ apelido, matricula, palavrasBloqueadas: lista })

    if (acao.tipo === 'reverificar') {
      const geracao = geracaoVerificacaoRef.current
      carregandoRef.current = true
      setCarregando(true)
      setErro('')
      focarCampo('apelido')

      let listaVerificada: string[]
      try {
        listaVerificada = await buscarApelidosBloqueados()
      } catch {
        if (!deveIgnorarRetornoVerificacao(geracaoVerificacaoRef.current, geracao)) {
          setErro(MENSAGEM_CONFIG_INDISPONIVEL)
          focarCampo('apelido')
        }
        return
      } finally {
        if (!deveIgnorarRetornoVerificacao(geracaoVerificacaoRef.current, geracao)) {
          carregandoRef.current = false
          setCarregando(false)
        }
      }

      if (deveIgnorarRetornoVerificacao(geracaoVerificacaoRef.current, geracao)) return

      lista = listaVerificada
      setPalavrasBloqueadas(lista)
      acao = decidirEnvioIdentificacao({ apelido, matricula, palavrasBloqueadas: lista })
    }

    if (acao.tipo === 'reverificar') {
      setErro(MENSAGEM_CONFIG_INDISPONIVEL)
      focarCampo('apelido')
      return
    }

    if (acao.tipo === 'bloquear') {
      setErro(acao.erro)
      focarCampo(acao.campo)
      return
    }

    void salvar(acao.matricula, acao.apelido)
  }

  function aoPressionarTecla(event: ReactKeyboardEvent<HTMLElement>) {
    if (
      event.key === 'Enter' &&
      (deveIgnorarRepeticao(event.repeat) ||
        deveIgnorarEnterAbertura(obterAberturaMs(), event.timeStamp))
    ) {
      event.preventDefault()
      event.stopPropagation()
      return
    }

    const acao = decidirTeclaIdentificacao(event.key, campoAtual, event.repeat, falhaEnvio && !salvando)
    if (acao.tipo === 'nenhuma') return

    event.preventDefault()
    event.stopPropagation()

    if (acao.tipo === 'ignorar') return

    if (acao.tipo === 'salvar-anon') {
      salvarAnonimo()
      return
    }

    focarCampo(acao.campo)
  }

  return (
    <main className="identificacao-screen" onKeyDownCapture={aoPressionarTecla}>
      <h1>REGISTRAR PARTIDA</h1>

      <form
        className="identificacao-form"
        onSubmit={(event) => {
          event.preventDefault()
          void Confirmar()
        }}
      >
        <label htmlFor="matricula">
          Matrícula
          <input
            ref={matriculaRef}
            id="matricula"
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={matricula}
            onChange={(event) => {
              setMatricula(event.target.value.replace(/\D/g, ''))
              setErro('')
            }}
            onFocus={() => setCampoAtual('matricula')}
          />
        </label>

        <label htmlFor="apelido">
          Apelido
          <input
            ref={apelidoRef}
            id="apelido"
            type="text"
            maxLength={9}
            autoFocus
            value={apelido}
            onChange={(event) => {
              setApelido(event.target.value)
              setErro('')
            }}
            onFocus={() => setCampoAtual('apelido')}
          />
        </label>

        <p>Seu apelido pode aparecer no ranking. Sem identificação, seu placar e o voto, se informado, ainda são salvos.</p>

        {erro && (
          <p className="identificacao-erro" role="alert">
            {erro}
          </p>
        )}

        <button
          ref={salvarRef}
          type="submit"
          onFocus={() => setCampoAtual('salvar')}
          aria-disabled={salvando || carregando}
        >
          {carregando ? 'VERIFICANDO...' : salvando ? 'SALVANDO...' : 'SALVAR PARTIDA'}
        </button>
      </form>

      <button
        ref={anonimoRef}
        type="button"
        className="identificacao-anonimo"
        onFocus={() => setCampoAtual('anonimo')}
        onClick={salvarAnonimo}
        aria-disabled={salvando}
      >
        JOGAR SEM IDENTIFICAÇÃO
      </button>

      {falhaEnvio && !salvando && (
        <button
          ref={voltarRef}
          type="button"
          className="identificacao-anonimo"
          onFocus={() => setCampoAtual('voltar')}
          onClick={onCancelar}
        >
          VOLTAR SEM SALVAR
        </button>
      )}

      <p className="identificacao-teclas">[ ↑ ↓ ] ESCOLHER CAMPO  [ ENTER ] CONFIRMAR  [ ESC ] SALVAR ANON</p>
    </main>
  )
}

export default Identificacao
