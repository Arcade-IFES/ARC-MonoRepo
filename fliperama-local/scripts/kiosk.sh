#!/usr/bin/env bash
set -eu

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

if [[ ${XDG_SESSION_TYPE:-} != x11 || -z ${DISPLAY:-} ]]; then
  echo 'Abra uma sessão gráfica Xorg na conta do quiosque.' >&2
  exit 1
fi

chromium=${CHROMIUM_BIN:-chromium}
for comando in "$chromium" node flock xbindkeys; do
  if ! command -v "$comando" >/dev/null; then
    echo "Comando necessário ao quiosque: $comando" >&2
    exit 1
  fi
done

if [[ ! -f dist/index.html ]]; then
  echo 'Gere o frontend com npm run build antes de iniciar o quiosque.' >&2
  exit 1
fi

porta=$(node --env-file-if-exists=.env -p 'Number(process.env.PORT) || 3000')
perfil="${XDG_DATA_HOME:-$HOME/.local/share}/fliperama-kiosk"
mkdir -p -- "$perfil"
exec 9>"$perfil/kiosk.lock"
if ! flock -n 9; then
  echo 'O quiosque já está em execução nesta conta.' >&2
  exit 1
fi

servidor=''
atalhos=''
navegador=''
estado=$(mktemp -d)
pronto="$estado/servidor-pronto"
encerrar() {
  for pid in "$navegador" "$atalhos" "$servidor"; do
    if [[ -n $pid ]]; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
  rm -f -- "$pronto"
  rmdir -- "$estado"
}
trap encerrar EXIT
trap 'exit 0' INT TERM

processo_ativo() {
  [[ -n $1 ]] && kill -0 "$1" 2>/dev/null
}

iniciar_servidor() {
  rm -f -- "$pronto"
  MODO_KIOSK=1 KIOSK_PRONTO_ARQUIVO="$pronto" \
    node --env-file-if-exists=.env --import tsx server/server.ts 9>&- &
  servidor=$!
}

iniciar_atalhos() {
  xbindkeys -n -f "$PWD/scripts/kiosk.xbindkeysrc" 9>&- &
  atalhos=$!
}

url="http://localhost:$porta"
iniciar_servidor
for ((tentativa = 0; tentativa < 30; tentativa++)); do
  if ! processo_ativo "$servidor"; then
    echo 'O servidor local encerrou durante a inicialização.' >&2
    exit 1
  fi
  if [[ -f $pronto ]]; then
    break
  fi
  sleep 1
done
if ((tentativa == 30)); then
  echo 'O servidor local não ficou pronto.' >&2
  exit 1
fi

iniciar_atalhos
sleep 1

while true; do
  # A queda de um auxiliar não deve fechar uma janela de quiosque saudável.
  if ! processo_ativo "$servidor"; then
    wait "$servidor" 2>/dev/null || true
    echo 'Fastify encerrou. Reiniciando o servidor local.' >&2
    iniciar_servidor
  fi

  if ! processo_ativo "$atalhos"; then
    wait "$atalhos" 2>/dev/null || true
    echo 'xbindkeys encerrou. Reiniciando a captura de atalhos.' >&2
    iniciar_atalhos
    sleep 1
  fi

  if [[ -f $pronto ]] && processo_ativo "$servidor" && processo_ativo "$atalhos" \
      && ! processo_ativo "$navegador"; then
    if [[ -n $navegador ]]; then
      wait "$navegador" 2>/dev/null || true
    fi
    "$chromium" --ozone-platform=x11 --user-data-dir="$perfil" \
      --kiosk --no-first-run --noerrdialogs --disable-session-crashed-bubble \
      --password-store=basic "$url/" 9>&- &
    navegador=$!
  fi
  sleep 1
done
