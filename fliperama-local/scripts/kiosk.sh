#!/usr/bin/env bash
set -eu

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

if [[ ${XDG_SESSION_TYPE:-} != x11 || -z ${DISPLAY:-} ]]; then
  echo 'Abra uma sessão gráfica Xorg na conta do quiosque.' >&2
  exit 1
fi

chromium=${CHROMIUM_BIN:-chromium}
for comando in "$chromium" node curl flock xbindkeys; do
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
encerrar() {
  for pid in "$navegador" "$atalhos" "$servidor"; do
    if [[ -n $pid ]]; then
      kill "$pid" 2>/dev/null || true
      wait "$pid" 2>/dev/null || true
    fi
  done
}
trap encerrar EXIT
trap 'exit 0' INT TERM

MODO_KIOSK=1 node --env-file-if-exists=.env --import tsx server/server.ts 9>&- &
servidor=$!
url="http://localhost:$porta"
for ((tentativa = 0; tentativa < 30; tentativa++)); do
  if ! kill -0 "$servidor" 2>/dev/null; then
    echo 'O servidor local encerrou durante a inicialização.' >&2
    exit 1
  fi
  if curl -fs --max-time 1 "$url/health" >/dev/null; then
    break
  fi
  sleep 1
done
if ((tentativa == 30)); then
  echo 'O servidor local não ficou pronto.' >&2
  exit 1
fi

xbindkeys -n -f "$PWD/scripts/kiosk.xbindkeysrc" 9>&- &
atalhos=$!

servicos_ativos() {
  kill -0 "$servidor" 2>/dev/null && kill -0 "$atalhos" 2>/dev/null
}

while servicos_ativos; do
  "$chromium" --ozone-platform=x11 --user-data-dir="$perfil" \
    --kiosk --no-first-run --noerrdialogs --disable-session-crashed-bubble "$url/" 9>&- &
  navegador=$!
  # O código de saída do Chromium pode ser zero mesmo após um fechamento.
  while servicos_ativos && kill -0 "$navegador" 2>/dev/null; do
    sleep 1
  done
  if ! servicos_ativos; then
    break
  fi
  wait "$navegador" 2>/dev/null || true
  navegador=''
done

echo 'O servidor local ou a proteção de atalhos encerrou.' >&2
exit 1
