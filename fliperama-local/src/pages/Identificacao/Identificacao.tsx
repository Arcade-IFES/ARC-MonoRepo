import { useEffect, useRef, useState } from 'react'
import { buscarApelidosBloqueados } from '../../service/apiLocal'
import { MENSAGEM_APELIDO_BLOQUEADO, validarApelido } from '../../service/validarApelido'
import './Identificacao.css'

const MENSAGEM_CONFIG_INDISPONIVEL = 'Não foi possível verificar o apelido agora. Tente novamente.'

type identificacaoProps = {
    onContinuar: (matricula: string, apelido: string) => Promise<void>
}

function Identificacao( {onContinuar}: identificacaoProps ) {
    const [matricula, setMatricula] = useState('')
    const [apelido, setApelido] = useState('')
    const [palavrasBloqueadas, setPalavrasBloqueadas] = useState<string[] | null>(null)
    const [salvando, setSalvando] = useState(false)
    const [erro, setErro] = useState('')
    const salvandoRef = useRef(false)
    const apelidoRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        let ativo = true

        buscarApelidosBloqueados()
            .then((lista) => {
                if (ativo) setPalavrasBloqueadas(lista)
            })
            .catch(() => {
                if (ativo) setErro(MENSAGEM_CONFIG_INDISPONIVEL)
            })

        return () => { ativo = false }
    }, [])

    function Confirmar() {
        if (palavrasBloqueadas === null) {
            setErro(MENSAGEM_CONFIG_INDISPONIVEL)
            apelidoRef.current?.focus()
            return
        }

        const validacao = validarApelido(apelido, palavrasBloqueadas)
        if (!validacao.valido) {
            setErro(validacao.erro)
            apelidoRef.current?.focus()
            return
        }

        if (validacao.apelido !== 'ANON' && matricula !== '' && !/^\d{12}$/.test(matricula)) {
            setErro('A matrícula deve ter 12 números ou ficar vazia.')
            apelidoRef.current?.focus()
            return
        }

        void salvar(validacao.apelido === 'ANON' ? '' : matricula, validacao.apelido)
    }

    async function salvar(matriculaPartida: string, apelidoPartida: string) {
        if (salvandoRef.current) return

        salvandoRef.current = true
        setSalvando(true)
        setErro('')

        try {
            await onContinuar(matriculaPartida, apelidoPartida)
        } catch (erroEnvio) {
            setErro(
                erroEnvio instanceof Error && erroEnvio.message === MENSAGEM_APELIDO_BLOQUEADO
                    ? MENSAGEM_APELIDO_BLOQUEADO
                    : 'Não foi possível salvar a partida. Verifique o servidor e tente novamente.'
            )
            salvandoRef.current = false
            setSalvando(false)
            apelidoRef.current?.focus()
        }
    }
        
    return (
        <main className="identificacao-screen">
            <h1>REGISTRAR PARTIDA</h1>

            <form className="identificacao-form" onSubmit={(event) => {
                event.preventDefault()
                Confirmar()
            }}>
            <label>
                Matrícula
                <input
                    type="text"
                    value={matricula}
                    maxLength={12}
                    inputMode="numeric"
                    onChange={(event) => setMatricula(event.target.value.replace(/\D/g, ''))}
                    />
            </label>

            <label>
                Apelido
                <input
                    type="text"
                    value={apelido}
                    maxLength={9}
                    autoFocus
                    ref={apelidoRef}
                    onChange={(event) => {
                        setApelido(event.target.value)
                        setErro('')
                    }}
                    />
            </label>

            <p>Seu apelido pode aparecer no ranking. Sem identificação, seu placar e voto ainda são salvos.</p>

            {erro && <p className="identificacao-erro" role="alert">{erro}</p>}

            <button type="submit" disabled={salvando}>
                {salvando ? 'SALVANDO...' : 'SALVAR PARTIDA'}
            </button>
            </form>
            <button
                type="button"
                className="identificacao-anonimo"
                disabled={salvando}
                onClick={() => void salvar('', 'ANON')}
            >
                JOGAR SEM IDENTIFICAÇÃO
            </button>
        </main>
    )
}

export default Identificacao // essa exportação é necessária para que o componente seja utilizado em outros arquivos, como no App.tsx.
