# Preparação da máquina do pátio para a demonstração

Passo a passo para deixar a máquina do pátio pronta para a demonstração do Fliperama Local. A instalação é manual, feita pelo grupo seguindo este documento na ordem.

## Decisões

| Tema | Decisão | Motivo |
| --- | --- | --- |
| Hardware | Máquina real do pátio, x86_64 | Os testes já saem com os números da máquina que vai ficar no pátio. |
| Sistema | Ubuntu 24.04 LTS com GNOME em sessão Xorg | Sistema conhecido pelo grupo, o que facilita preparar a máquina. |
| Navegador | Google Chrome `.deb` (repositório do Google) | O Chromium do Ubuntu só existe como snap, que demora mais para abrir. O motor é o mesmo e a opção `--kiosk` funciona igual. |
| Node | Node 24 LTS via NodeSource | Fica em `/usr/bin/node` e não depende do shell interativo, ao contrário do nvm. |
| Execução | `npm run build` e o Fastify serve `dist/` na porta 3000 | Um processo só, sem o servidor de desenvolvimento do Vite consumindo memória. |
| Usuário | Usuário dedicado `arcade`, sem sudo, com login automático | Se alguém escapar do kiosk, cai numa conta sem privilégio. |
| Bloqueio de atalhos | Configuração do GNOME e `xbindkeys` | O X11 recebe as combinações antes do navegador e do iframe. |
| Inicialização | `scripts/kiosk.sh` sobe o servidor e supervisiona o navegador | O Chromium volta à atração se o processo encerrar. |
| Plataforma de Gestão (G1) | Desligada na demo; `API_G1` aponta para um endereço sem serviço | Os placares ficam na fila local, o que demonstra a operação offline. |

## 1. Instalar o Ubuntu

1. Instalar o Ubuntu 24.04 LTS Desktop pela opção de instalação padrão.
2. Criar a conta de administração do grupo (com sudo) durante a instalação.
3. Ao final, atualizar o sistema:

   ```bash
   sudo apt update && sudo apt full-upgrade -y
   sudo apt install -y git curl xbindkeys
   ```

4. Em Configurações > Telas, ajustar a resolução para 1024×768 se o monitor 4:3 não vier assim por padrão.

## 2. Instalar o Google Chrome

```bash
cd /tmp
curl -fLO https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo apt install -y ./google-chrome-stable_current_amd64.deb
google-chrome --version
```

O pacote adiciona o repositório do Google, então o Chrome passa a atualizar junto com o `apt`.

## 3. Instalar o Node 24

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
node --version   # deve mostrar v24.x
```

## 4. Criar o usuário `arcade`

```bash
sudo adduser arcade
```

Não adicionar o usuário ao grupo `sudo`. Guardar a senha com o grupo, porque ela é necessária para entrar pelo TTY em caso de manutenção.

## 5. Clonar e construir o projeto

Todos os comandos desta seção rodam como `arcade`, para que os arquivos em `data/` pertençam ao usuário que executa o servidor.

```bash
sudo -iu arcade
git clone https://github.com/Arcade-IFES/ARC-MonoRepo.git ~/arcade
cd ~/arcade/fliperama-local
npm ci
npm run build
```

O `npm run build` só compila o frontend e não precisa de internet. Os 5 jogos de fallback (incluindo o Encaixe Científico) são baixados do GitHub pelo servidor na primeira sincronização e gravados em `data/jogos/`. Por isso a máquina precisa de internet na primeira vez que o servidor subir. Depois disso, os jogos ficam em disco e a demonstração funciona sem rede.

O `npm ci` precisa instalar as dependências de desenvolvimento, porque o servidor roda com `tsx`. Não usar `--omit=dev`.

Criar o arquivo `.env` (já ignorado pelo git):

```bash
cat > ~/arcade/fliperama-local/.env <<'EOF'
PORT=3000
MODO_OPERACAO=local
CORS_ORIGIN=http://localhost:3000
API_G1=http://127.0.0.1:9
EOF
```

`API_G1=http://127.0.0.1:9` aponta para uma porta sem serviço. O envio falha na hora e o placar fica na fila de reenvio.

## 6. Script de inicialização

Selecione **Ubuntu on Xorg** no login do usuário `arcade` e configure os atalhos do GNOME conforme a próxima seção. Em seguida, na sessão gráfica e dentro de `fliperama-local/`, execute:

```bash
CHROMIUM_BIN=google-chrome ./scripts/kiosk.sh
```

Com o executável `chromium` no PATH, basta executar `./scripts/kiosk.sh`. Use a porta 3000 no servidor ou defina `VITE_API_URL=http://localhost:<porta>` ao compilar o frontend se usar outra porta. O Fastify serve o build local e a sincronização ocorre em segundo plano.

O script mantém um perfil separado, usa `--password-store=basic` para evitar o diálogo do chaveiro e reabre o Chromium na atração após seu encerramento. Se Fastify ou `xbindkeys` cair, o script preserva a janela existente e tenta recuperar o processo auxiliar. Use Ctrl+C no terminal que iniciou o script ou envie SIGTERM ao PID do script para encerrar também o navegador, o servidor e o bloqueio de atalhos.

### Autostart do GNOME já documentado (RF-L19)

Este é o procedimento anterior do G3 para estações que usam o boot automático. Ele mantém o launcher legado e o caminho `/home/arcade/iniciar-quiosque.sh`. A migração dessa entrada para `scripts/kiosk.sh` depende de decisão do G3. A captura por `xbindkeys` e a recuperação automática descritas nesta página valem para a execução de `scripts/kiosk.sh`.

Ainda como `arcade`, criar `~/iniciar-quiosque.sh`:

```bash
cat > ~/iniciar-quiosque.sh <<'EOF'
#!/usr/bin/env bash
cd "$HOME/arcade/fliperama-local" || exit 1

MODO_KIOSK=1 node --env-file=.env --import tsx server/server.ts >> "$HOME/fliperama-server.log" 2>&1 &

until curl -sf http://localhost:3000/health > /dev/null; do
  sleep 1
done

exec google-chrome \
  --kiosk \
  --no-first-run \
  --noerrdialogs \
  --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-translate \
  --password-store=basic \
  http://localhost:3000
EOF
chmod +x ~/iniciar-quiosque.sh
```

A opção `--password-store=basic` evita o pedido de senha do chaveiro do GNOME no login automático. Confirme esse comportamento na estação.

Registrar o script no autostart do GNOME:

```bash
mkdir -p ~/.config/autostart
cat > ~/.config/autostart/fliperama.desktop <<'EOF'
[Desktop Entry]
Type=Application
Name=Fliperama Local
Exec=/home/arcade/iniciar-quiosque.sh
X-GNOME-Autostart-enabled=true
EOF
```

## 7. Bloquear atalhos na sessão do quiosque

O `gsettings` precisa rodar dentro da sessão gráfica do `arcade`. Sair da conta do grupo, entrar como `arcade` pela tela de login, abrir um terminal (Ctrl+Alt+T) e executar:

```bash
# Troca de janelas, fechar, minimizar, tela cheia
for k in switch-applications switch-applications-backward switch-windows \
         switch-windows-backward switch-group switch-group-backward \
         close minimize toggle-fullscreen toggle-maximized panel-main-menu \
         switch-to-workspace-left switch-to-workspace-right; do
  gsettings set org.gnome.desktop.wm.keybindings "$k" "[]"
done

# Tecla Super e visão geral
gsettings set org.gnome.mutter overlay-key ''
for k in toggle-overview toggle-application-view toggle-message-tray \
         focus-active-notification toggle-quick-settings; do
  gsettings set org.gnome.shell.keybindings "$k" "[]"
done

# Terminal, logout e bloqueio de tela
gsettings set org.gnome.settings-daemon.plugins.media-keys terminal "[]"
gsettings set org.gnome.settings-daemon.plugins.media-keys logout "[]"
gsettings set org.gnome.settings-daemon.plugins.media-keys screensaver "[]"

# Sem bloqueio, sem suspensão, sem notificações
gsettings set org.gnome.desktop.screensaver lock-enabled false
gsettings set org.gnome.desktop.session idle-delay 0
gsettings set org.gnome.settings-daemon.plugins.power sleep-inactive-ac-type 'nothing'
gsettings set org.gnome.settings-daemon.plugins.power idle-dim false
gsettings set org.gnome.desktop.notifications show-banners false
gsettings set org.gnome.desktop.lockdown disable-lock-screen true
gsettings set org.gnome.desktop.lockdown disable-log-out true

# Dock do Ubuntu
gnome-extensions disable ubuntu-dock@ubuntu.com
```

Depois disso, o Ctrl+Alt+T deixa de funcionar na conta `arcade`. Para voltar a mexer, usar a conta do grupo.

Se alguma chave não existir na versão instalada, o `gsettings` mostra erro e segue para a próxima. Vale conferir com `gsettings list-keys <schema>`.

No Xorg, `scripts/kiosk.sh` usa [xbindkeys](https://manpages.debian.org/bookworm/xbindkeys/xbindkeys.1.en.html) para consumir Ctrl+W, F11, Alt+F4 e Alt+Tab, inclusive quando o iframe está focado. A configuração acima libera Alt+F4 e Alt+Tab para essa captura. A página também cancela Ctrl+W e F11 quando o navegador entrega o evento ao React. Confirme na estação que nenhuma outra associação do GNOME disputa as quatro combinações.

## 8. Ativar o login automático

De volta na conta do grupo, editar `/etc/gdm3/custom.conf` e deixar a seção `[daemon]` assim:

```ini
[daemon]
AutomaticLoginEnable=true
AutomaticLogin=arcade
```

O login automático pode reutilizar outra sessão. Antes de testar o boot, selecione **Ubuntu on Xorg** para a conta `arcade` e, depois de reiniciar, confirme que `XDG_SESSION_TYPE=x11` na sessão iniciada.

Opcional: remover o aviso gráfico de atualizações para que ele não apareça por cima do jogo.

```bash
sudo apt purge -y update-notifier
```

## 9. Validação antes da demo

| Teste | Como fazer | Resultado esperado |
| --- | --- | --- |
| Boot automático (procedimento legado) | Reiniciar a máquina com o autostart configurado | A atração abre na conta `arcade`, em Xorg, sem pedidos de senha. |
| Memória | Pela conta do grupo, rodar `free -h` com o quiosque aberto e um jogo rodando | Anotar o valor. O orçamento do contexto do G3 prevê cerca de 700 MB para sistema e interface gráfica. |
| Offline | Desconectar o cabo de rede e jogar uma partida | Painel e partida funcionam e o placar fica na fila. |
| Escape | Testar Ctrl+W, Alt+F4, F11 e Alt+Tab com foco na página e no iframe. Conferir também Super e as variantes listadas abaixo. | As quatro combinações cobertas mantêm a aplicação em tela cheia. Registrar o comportamento das demais e confirmar setas, Enter e Escape. |
| Recuperação | Encerrar o processo do Chromium pela conta de manutenção | O script abre outro processo na tela de atração. |
| Queda de auxiliar | Encerrar Fastify e `xbindkeys`, um por vez, pela conta de manutenção | A janela permanece aberta, o auxiliar volta a responder e os atalhos voltam a ser capturados. |
| Log | Conferir a saída do launcher ou `~/fliperama-server.log` no autostart legado | Mensagem do Fastify escutando em `127.0.0.1`. Conferir a janela do Chromium visualmente. |

## Riscos aceitos

- Ctrl+Alt+F3 e combinações parecidas abrem um TTY. Essas combinações ficam fora das quatro capturas do quiosque. O TTY pede usuário e senha, e a conta `arcade` não tem sudo.
- `scripts/kiosk.sh` exige Xorg e recusa Wayland. Verifique o tipo de sessão após o login automático.
- `xbindkeys` reserva quatro combinações para toda a sessão X11, inclusive terminais da conta `arcade`. O launcher supervisiona o processo. A captura de cada tecla e a aplicação das opções do GNOME precisam de teste na estação, pois conflitos com outro atalho podem deixar o processo ativo sem todas as capturas.
- Ctrl+Shift+W, Ctrl+F4, Ctrl+Shift+Q, Ctrl+T e Ctrl+N ficam fora das quatro capturas. Verifique as variantes no Chromium em kiosk com foco na página e no iframe e registre o resultado.
- Durante a queda de `xbindkeys`, pode haver uma janela sem a captura X11. Durante a queda do Fastify, a janela do navegador continua aberta e as requisições locais podem falhar até a recuperação. O launcher legado documentado acima não supervisiona esses processos.
- Na primeira instalação, o catálogo pode ficar vazio enquanto os jogos são baixados. O launcher do quiosque abre o frontend antes da sincronização e utiliza os fallbacks já presentes em disco.
- O GNOME deve gastar mais que os cerca de 700 MB que o contexto do G3 reserva para sistema e interface. Medir com `free -h` e registrar o valor.
- A documentação do projeto cita Chromium e a demo usa Chrome. O motor é o mesmo, mas o desvio precisa constar no relatório.
- O RNF-L09 não é atendido. Ele pede instalação por comando único documentado no README, e este checklist é manual.
- O envio real de placares ao G1 não aparece na demo, só o enfileiramento.
