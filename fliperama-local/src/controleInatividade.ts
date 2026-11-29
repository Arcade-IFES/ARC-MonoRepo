export function limiteInatividade(tela: string): number | undefined {
  if (tela === 'jogos') return 60_000
  if (tela === 'resultado') return 20_000
}

export function criarControleInatividade(limite: number, aoExpirar: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancelar() {
    clearTimeout(timer)
    timer = undefined
  }

  function reiniciar() {
    cancelar()
    timer = setTimeout(() => {
      timer = undefined
      aoExpirar()
    }, limite)
  }

  return { reiniciar, cancelar }
}

export function ehAtalhoNavegador(
  tecla: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'metaKey'>,
): boolean {
  if (tecla.altKey || tecla.metaKey || tecla.shiftKey) return false
  return tecla.ctrlKey ? tecla.key.toLowerCase() === 'w' : tecla.key === 'F11'
}

export function renovaInatividade(tecla: Pick<KeyboardEvent, 'repeat'>): boolean {
  return !tecla.repeat
}
