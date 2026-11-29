# Fliperama Local (G3)

Estação física do Recreio Arcade instalada no pátio para executar jogos educativos sem dependência contínua de internet e sincronizar acervo, placares e rankings com a gestão central.

## Componentes do Ecossistema

**Fliperama Local (G3)**:
A estação física do Recreio Arcade operada por teclado, capaz de listar jogos, executar partidas e registrar resultados mesmo offline.
_Evitar_: quiosque web, cliente web, segunda API

**Servidor Local (G3)**:
O serviço interno da estação física responsável por manter o acervo em disco, proteger a credencial da estação e mediar toda comunicação com a gestão central.
_Evitar_: segunda API, API central, proxy do portal

**API de Gestão (G1)**:
O serviço central do Recreio Arcade que detém a autoridade sobre jogos aprovados, pacotes oficiais, credenciais de estações e rankings oficiais.
_Evitar_: API do portal (quando confundida com o site), servidor local

**Portal Web**:
A interface web pública destinada a pessoas para navegar pelo catálogo, consultar rankings e conduzir a curadoria de jogos.
_Evitar_: API de Gestão, endpoint do fliperama

**Estação**:
Uma unidade física cadastrada na API de Gestão com credencial própria, autorizada a submeter placares oficiais.
_Evitar_: jogador, curador, sessão

## Catálogo e Jogos

**Catálogo Oficial**:
O conjunto de jogos aprovados na curadoria e disponibilizados pela API de Gestão.
_Evitar_: catálogo do GitHub, lista estática

**Fallback Local**:
O acervo de jogos mantido localmente na estação para preservar a oferta de títulos que ainda não constam no Catálogo Oficial.
_Evitar_: cache oficial, jogo aprovado

**Acervo da Estação**:
A união do Catálogo Oficial sincronizado com o Fallback Local apresentada no painel de seleção ao jogador.
_Evitar_: lista do servidor

## Partidas, Placares e Fila

**Partida**:
Uma rodada concluída de um jogo na estação, com identificador próprio, pontuação, avaliação opcional, identificação do jogador e métricas de desempenho.
_Evitar_: resultado genérico, sessão completa

**Jogador Anônimo (`ANON`)**:
Participante que conclui a partida sem informar apelido; seu placar e voto são preservados, mas não entram no ranking.
_Evitar_: convidado, sem registro

**Fila de Envio**:
O conjunto de partidas gravadas na estação que ainda aguardam confirmação definitiva da API de Gestão.
_Evitar_: histórico local, log de sessão

**Partida Enviada**:
Uma partida cujo recebimento foi confirmado pela API de Gestão, incluindo confirmações idempotentes após reenvio.
_Evitar_: partida salva localmente

**Partida Rejeitada**:
Uma partida recusada de forma definitiva pela API de Gestão por dados inválidos ou ausência do jogo no Catálogo Oficial, mantida localmente fora da Fila de Envio.
_Evitar_: falha de rede, pendência

**Histórico Local**:
O registro cronológico contínuo de todas as partidas concluídas na estação, independentemente da confirmação na API de Gestão.
_Evitar_: fila de envio

## Rankings

**Ranking Oficial**:
A classificação de melhores pontuações por jogo obtida da API de Gestão na última sincronização.
_Evitar_: ranking local, ranking geral

**Ranking Local**:
A classificação exibida pela estação em modo offline ou quando combina o Ranking Oficial com partidas do Histórico Local ainda não refletidas na API de Gestão.
_Evitar_: ranking oficial
