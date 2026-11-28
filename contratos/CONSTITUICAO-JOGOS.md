# Constituição dos jogos — G4

Este documento define as regras comuns e oficiais dos jogos mantidos pelo G4. As regras gerais da Parte I seguem a constituição do repositório [Spec-Game](https://github.com/Arcade-IFES/Spec-Game). Cada jogo complementa essas regras com sua própria especificação.

## Parte I — Regras comuns

### 1. Idioma

- Documentos Spec Kit — constituição, especificações, planos, tarefas, checklists e documentação central — devem ser escritos em inglês.
- Textos apresentados ao jogador e o README de cada jogo devem ser escritos em português brasileiro.
- O código-fonte e os comentários devem ser escritos em português. Quando uma especificação em inglês citar um texto da interface, deve reproduzi-lo em português.

### 2. Tecnologia e execução

- Os jogos devem usar somente HTML, CSS e JavaScript sem framework.
- Frameworks, bundlers, dependências de pacote e servidores não podem ser requisitos para executar o jogo.
- O jogo deve abrir ao clicar duas vezes em seu arquivo HTML e funcionar offline.
- Fontes web externas podem ser usadas somente se houver uma alternativa de fonte do sistema.

### 3. Identidade de arcade

- Cada jogo deve apresentar identidade de fliperama: apresentação inspirada em gabinete, partidas curtas, retorno imediato ao jogador e pontuação que recompense habilidade.
- Dificuldade, controles e dispositivos suportados são definidos na especificação de cada jogo, respeitando o ambiente de execução acordado para a entrega.

### 4. Som

- Todo jogo deve oferecer efeitos sonoros e música.
- O jogador deve poder silenciar o som por um atalho de teclado e por um botão visível.
- A preferência de som deve ser lembrada no navegador.
- O som deve ser gerado em tempo real com Web Audio API; arquivos de áudio não podem ser requisitos.

### 5. Ranking

- Todo jogo deve oferecer ranking local com as dez maiores pontuações e iniciais de três letras.
- O ranking deve ser guardado no navegador com `localStorage`; cada dispositivo mantém seu próprio ranking.
- O jogo não pode depender de servidor, conta ou chamada de rede para o ranking.
- Se o armazenamento do navegador estiver indisponível, o jogo deve continuar funcionando.

### 6. Banco de perguntas

- As perguntas devem ficar em um arquivo separado chamado `perguntas.js`, editável sem alterar o código do jogo.
- O arquivo deve declarar `const PERGUNTAS = [{ q, a, e, m }, ...]`:
  - `q`: enunciado em português brasileiro;
  - `a`: alternativas, com a primeira alternativa correta antes do embaralhamento;
  - `e`: explicação curta em português brasileiro, exibida depois da resposta;
  - `m`: assunto usado para equilibrar o sorteio.
- Se o arquivo estiver ausente ou vazio, o jogo deve mostrar um aviso claro e desabilitar o início, em vez de falhar.
- Limites adicionais, como tamanho do enunciado ou número de alternativas, devem ser definidos na especificação do jogo.

### 7. Proposito educativo

- Todo jogo deve ensinar algo.
- Uma resposta errada não pode punir excessivamente; a resposta correta e sua explicação devem ser apresentadas.
- Ao terminar a partida, o jogo deve revisar os erros do jogador.
- O conteúdo educativo não deve substituir o ciclo de jogo de arcade.

### 8. Originalidade e créditos

- Perguntas, artes e músicas devem ser originais ou usadas sob licença compatível.
- Não é permitido copiar conteúdo de provas, livros ou outros jogos.
- Os créditos devem aparecer no README do jogo.

### 9. Versões e releases

- Cada jogo deve seguir versionamento semântico (`MAJOR.MINOR.PATCH`).
- Versões devem ser publicadas no GitHub por tags (`vX.Y.Z`) e Releases.
- A versão atual deve aparecer na interface do jogo.
- A automação e o fluxo de release podem ser definidos pelo próprio jogo.

### 10. Fluxo orientado a especificação

- Uma funcionalidade não deve ser implementada sem especificação, plano e tarefas aprovados.
- Cada funcionalidade deve ter sua própria branch e Pull Request.
- A pasta `specs/NNN-.../` da funcionalidade deve ser enviada junto com o código.
- As especificações devem descrever comportamento sem se prender a detalhes de tecnologia quando eles não forem relevantes para os requisitos.

### 11. Critérios de qualidade

Uma funcionalidade só deve ser integrada quando:

- o jogo inicia e pode ser jogado do início ao fim nos dispositivos declarados em sua especificação;
- som e controles de mudo funcionam;
- a verificação de conformidade com esta constituição foi aprovada;
- o README do jogo está atualizado; e
- uma segunda pessoa revisou o Pull Request.

## Parte II — Regras específicas de cada jogo

Cada jogo deve definir sua própria especificação para os detalhes que não são comuns, incluindo gênero, público, tema, mecânica, dificuldade, controles, dispositivos, pontuação, progressão, condições de fim e limites específicos das perguntas.

As regras específicas do Educational Snake descritas na Parte II da constituição do Spec-Game aplicam-se somente àquele jogo. Elas não tornam obrigatórios para todos os jogos o uso de cobrinha, três vidas, pontuação `+100/-25`, controles por toque ou qualquer outra mecânica particular do Snake.

## Compatibilidade com a entrega do Recreio Arcade

Esta constituição define regras de desenvolvimento dos jogos do G4. Quando uma entrega também exigir um formato de pacote, manifesto, limite, ambiente de execução, SDK ou protocolo de placar, esses requisitos de integração devem ser registrados separadamente nos contratos correspondentes e atendidos junto com estas regras, sem alterar silenciosamente os contratos compartilhados.

## Referências

- [Constituição oficial do Spec-Game](https://github.com/Arcade-IFES/Spec-Game/blob/main/.specify/memory/constitution.md)
- [Repositório Spec-Game](https://github.com/Arcade-IFES/Spec-Game)
- [Especificação do trabalho Recreio Arcade](https://github.com/paulossjunior/aula-extensao/blob/main/docs/trabalho/recreio-arcade.md)
