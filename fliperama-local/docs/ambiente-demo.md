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
| Inicialização | O autostart do GNOME chama `scripts/kiosk.sh`, que sobe o servidor e supervisiona o navegador | O Chromium volta à atração se o processo encerrar. |
| Plataforma de Gestão (G1) | Ligada na demo; `API_G1` aponta para a API de produção | A demo mostra os jogos aprovados no portal. Se a API ou a rede cair, os jogos já baixados e os de fallback continuam disponíveis. |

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

O `npm run build` só compila o frontend e não precisa de internet. Na primeira sincronização, o servidor baixa os jogos aprovados no portal e, do GitHub, os 5 jogos de fallback (incluindo o Encaixe Científico). Todos ficam em `data/jogos/`. Por isso a máquina precisa de internet na primeira vez que o servidor subir. Depois disso, os jogos ficam em disco e a demonstração funciona sem rede.

O `npm ci` precisa instalar as dependências de desenvolvimento, porque o servidor roda com `tsx`. Não usar `--omit=dev`.

Criar o arquivo `.env` (já ignorado pelo git):

```bash
cat > ~/arcade/fliperama-local/.env <<'EOF'
PORT=3000
MODO_OPERACAO=local
CORS_ORIGIN=http://localhost:3000
API_G1=https://recreio-arcade-api.onrender.com
TOKEN_ESTACAO=est_...
SYNC_INTERVAL_MS=300000
SYNC_TIMEOUT_MS=45000
EOF
chmod 600 ~/arcade/fliperama-local/.env
```

Substitua `est_...` pelo token da estação gerado por um curador do G1. Não versione nem compartilhe o token. Sem um token válido, os jogos do portal são baixados, mas os placares ficam na fila de reenvio.

Com o token válido, os placares vão para a produção, inclusive os que já estavam na fila, e as partidas identificadas podem entrar no ranking público. Combine os testes com o G1. Placares de jogos que não estão cadastrados no portal, como pode ocorrer com os de fallback, são recusados com 404 e vão para `data/rejeitadas/`.

Antes da demo, inicie o quiosque com internet e espere a sincronização. Confira o catálogo e jogue cada jogo até o placar. Depois, repita o teste sem rede. Não apague `data/`, porque é dela que vêm os jogos offline.

Para demonstrar só a operação offline, use `API_G1=http://127.0.0.1:9`, uma porta sem serviço. O envio falha na hora e o placar fica na fila de reenvio.

## 6. Script de inicialização

Selecione **Ubuntu on Xorg** no login do usuário `arcade` e configure os atalhos do GNOME conforme a próxima seção. Em seguida, na sessão gráfica e dentro de `fliperama-local/`, execute:

```bash
CHROMIUM_BIN=google-chrome ./scripts/kiosk.sh
```

Com o executável `chromium` no PATH, basta executar `./scripts/kiosk.sh`. Use a porta 3000 no servidor ou defina `VITE_API_URL=http://localhost:<porta>` ao compilar o frontend se usar outra porta. O Fastify serve o build local e a sincronização ocorre em segundo plano.

O script mantém um perfil separado, usa `--password-store=basic` para evitar o diálogo do chaveiro e reabre o Chromium na atração após seu encerramento. Se Fastify ou `xbindkeys` cair, o script preserva a janela existente e tenta recuperar o processo auxiliar. Use Ctrl+C no terminal que iniciou o script ou envie SIGTERM ao PID do script para encerrar também o navegador, o servidor e o bloqueio de atalhos.

### Autostart do GNOME (RF-L19)

Na conta `arcade`, crie a entrada abaixo. Em uma estação já configurada, ela substitui o mesmo arquivo `fliperama.desktop` e deixa de chamar `~/iniciar-quiosque.sh`. O GNOME executa o launcher na sessão gráfica e registra a saída dele e dos processos auxiliares em `~/fliperama-kiosk.log`.

```bash
mkdir -p ~/.config/autostart
entrada=$(mktemp ~/.config/autostart/.fliperama.XXXXXX)
cat > "$entrada" <<'EOF' && mv -- "$entrada" ~/.config/autostart/fliperama.desktop
[Desktop Entry]
Type=Application
Name=Fliperama Local
Exec=/usr/bin/env CHROMIUM_BIN=/usr/bin/google-chrome /bin/bash -c "exec /home/arcade/arcade/fliperama-local/scripts/kiosk.sh >> /home/arcade/fliperama-kiosk.log 2>&1"
X-GNOME-Autostart-enabled=true
EOF
```

Conclua a configuração dos atalhos e do login automático nas seções 7 e 8 antes de reiniciar. Em uma estação que ainda roda o launcher anterior, use o reinício para encerrar os processos antigos antes de validar a nova entrada. Para testar o novo autostart, deixe o GNOME iniciar o launcher ao entrar na conta `arcade`.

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

As verificações abaixo estão pendentes na estação física. Use o navegador instalado na estação e confirme a sessão GNOME em Xorg antes de testar os atalhos, o chaveiro, a operação offline e o autostart no boot.

| Teste | Como fazer | Resultado esperado |
| --- | --- | --- |
| Boot automático | Reiniciar a máquina com o login automático e a nova entrada do GNOME configurados | O GNOME inicia `scripts/kiosk.sh` na conta `arcade` em Xorg e o navegador abre direto na atração em tela cheia. |
| Chaveiro | Observar a primeira abertura do navegador pelo autostart, inclusive com perfil dedicado novo em uma instalação nova | A atração fica visível sem pedido de senha do chaveiro. |
| Memória | Pela conta do grupo, rodar `free -h` com o quiosque aberto e um jogo rodando | Anotar o valor. O orçamento do contexto do G3 prevê cerca de 700 MB para sistema e interface gráfica. |
| Offline | Com os jogos do portal e os de fallback já em disco, desconectar a rede, reiniciar a máquina e jogar uma partida | O autostart abre a atração, o catálogo e a partida funcionam e o placar fica na fila. |
| Escape | Testar Ctrl+W, Alt+F4, F11 e Alt+Tab com foco na página e no iframe. Conferir também Super e as variantes listadas abaixo. | As quatro combinações cobertas mantêm a aplicação em tela cheia. Registrar o comportamento das demais e confirmar setas, Enter e Escape. |
| Recuperação | Encerrar o processo do Chromium pela conta de manutenção | O script abre outro processo na tela de atração. |
| Queda de auxiliar | Encerrar Fastify e `xbindkeys`, um por vez, pela conta de manutenção | A janela permanece aberta, o auxiliar volta a responder e os atalhos voltam a ser capturados. |
| Log | Conferir a saída do launcher ou `~/fliperama-kiosk.log` no autostart | Mensagem do Fastify escutando em `127.0.0.1`. Conferir a janela do Chromium visualmente. |

## Riscos aceitos

- Ctrl+Alt+F3 e combinações parecidas abrem um TTY. Essas combinações ficam fora das quatro capturas do quiosque. O TTY pede usuário e senha, e a conta `arcade` não tem sudo.
- `scripts/kiosk.sh` exige Xorg e recusa Wayland. Verifique o tipo de sessão após o login automático.
- `xbindkeys` reserva quatro combinações para toda a sessão X11, inclusive terminais da conta `arcade`. O launcher supervisiona o processo. A captura de cada tecla e a aplicação das opções do GNOME precisam de teste na estação, pois conflitos com outro atalho podem deixar o processo ativo sem todas as capturas.
- Ctrl+Shift+W, Ctrl+F4, Ctrl+Shift+Q, Ctrl+T e Ctrl+N ficam fora das quatro capturas. Verifique as variantes no Chromium em kiosk com foco na página e no iframe e registre o resultado.
- Durante a queda de `xbindkeys`, pode haver uma janela sem a captura X11. Durante a queda do Fastify, a janela do navegador continua aberta e as requisições locais podem falhar até a recuperação.
- Na primeira instalação, o catálogo pode ficar vazio enquanto os jogos são baixados. O launcher do quiosque abre o frontend antes da sincronização e utiliza os fallbacks já presentes em disco.
- O GNOME deve gastar mais que os cerca de 700 MB que o contexto do G3 reserva para sistema e interface. Medir com `free -h` e registrar o valor.
- A documentação do projeto cita Chromium e a demo usa Chrome. O motor é o mesmo, mas o desvio precisa constar no relatório.
- O RNF-L09 não é atendido. Ele pede instalação por comando único documentado no README, e este checklist é manual.
- O envio real de placares ao G1 depende de um token de estação válido, da rede e de o jogo estar cadastrado no portal. Sem token ou rede, a demo mostra só o enfileiramento.
