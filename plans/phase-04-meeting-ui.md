# Fase 04 — meeting-ui

Objetivo: UI de reunião e controles.

## F04-05 — controles solicitados em 2026-10-23
READY → IN_PROGRESS → WAITING_VALIDATION. Alterados Icons.tsx, MeetingApp.tsx, session.ts de mídia, processor novo, MeetingModel, allowlists web/nativa, serviço/rota de salas e testes. Sol substituído por ajustes; kick só da sala (ADR 0015); ganho de entrada 0–200%. Testes cobrem RBAC negativo, membership preservado, erro do SFU, contrato nativo, processor/restart/cleanup. Comandos e resultados em HISTORY.md. Prova de áudio e desconexão real em dois PCs e revisão independente exigidas antes de DONE.

Ajuste visual de 2026-11-04: `footer.account` separa identidade e ações em duas linhas para o nome não ser espremido; os pares do dock agora agrupam botão e chevron como um único controle segmentado. A seta herda o estado desabilitado da ação. Automatizados e builds passaram; falta abrir a sala no `.exe` e na web para aprovar espaçamento e alvos com mouse/teclado.

Segundo ajuste visual de 2026-11-04, após capturas da 0.2.19: filhos Fluent de `voice-actions` podem encolher dentro das três colunas; `device-menu`, `Field` e `Select` não ultrapassam o popover; áudio do PC usa o mesmo `Switch` dos demais ajustes. Typecheck, lint, desktop 45/45 e builds desktop/web passaram. Falta conferir os três pontos em sala real.

Terceiro ajuste visual de 2026-11-04, após captura da 0.2.20: os botões de câmera e tela do painel lateral compacto mostram só o ícone; tooltip e nome acessível preservam o significado e o dock central continua com a mesma estrutura. Typecheck, lint, formatação e desktop 45/45 passaram. Falta conferir no `.exe`.

Quarto ajuste visual de 2026-11-04: o botão de configurações do rodapé usa classe, coluna e largura explícitas. O antigo seletor `:last-child` oscilava quando o Tooltip do Fluent montava e desmontava, deslocando o botão para junto do fone. Automatizados passaram; falta confirmar o hover no `.exe`.

Ajuste de 2026-10-23: consentimento de atalhos saiu da tela principal e passou para Configurações no menu da conta. Menus de conta e de dispositivos fecham ao clicar fora. O bundle web continua sem shell nem texto de atalhos nativos.

## F04-06 — blur de fundo da câmera
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-23. Entregue: sem efeito/blur moderado, processamento só no cliente, assets MediaPipe empacotados, compatibilidade detectada, preservação ao trocar câmera e erro visível. A CSP `wasm-unsafe-eval`, sem `unsafe-eval` de JavaScript, foi autorizada pelo usuário. Testes cobrem ciclo do processor, troca de track e incompatibilidade; typecheck/lint/build e CSP passam. Falta câmera real em desktop/web/celular. Não tratar teste sem câmera como prova visual nem de desempenho.

## F04-08 — intensidade do blur de fundo
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-25. Alterados `video-background.ts`, `session.ts` e `index.ts` de mídia, `MeetingApp.tsx`, `PocApp.tsx` e o teste do processor. Slider "Intensidade do desfoque" (raio 2–30 px, padrão 10) logo abaixo da opção de blur; valor salvo em `localStorage` (`openmeet.blurRadius`), o efeito continua nascendo desligado. Com o blur ligado, a troca chama `switchTo` no mesmo processor e não republica a faixa. Teste cobre limite, valor salvo, troca sem novo processor e ajuste com efeito desligado. Falta prova humana: câmera real em desktop e web, mexer no slider durante a chamada e conferir que o outro lado vê a mudança sem queda de vídeo.

Roteiro pendente: abrir web e instalador; conferir ambos os ícones e menus por teclado; falar entre dois PCs com volume em 0/50/100/200%; trocar microfone, mutar/desmutar, sair/entrar e reconectar; verificar ausência de eco local e áudio da tela inalterado. Como admin membro do servidor, desconectar participante pela sidebar, conferir encerramento da mídia remota e novo ingresso permitido; como participante, chamada direta deve retornar 403. SFU indisponível deve mostrar erro e permitir repetir. Nada disso foi marcado PASS por mock.

## F04-09 — efeitos de voz no microfone
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-26, branch `task/F04-09-efeitos-de-voz`. Entregue: `voice-effects.ts` (grafo por efeito), `InputGain` com efeito → ganho e monitor, worklet em `apps/desktop/public/media/pitch-shift-worklet.js`, `setVoiceEffect`/`setVoiceMonitor` na sessão, seletor e "Ouvir minha voz" nos ajustes; o monitor desliga ao fechar o painel e o efeito volta a "Sem efeito" ao desconectar. Teste do worklet em tom de 440 Hz confere o pitch com tolerância de 8%: o crossfade gera bandas laterais na taxa do grão, o que pode soar levemente trêmulo na voz real.

Arquivos previstos: `input-gain.ts` vira cadeia de áudio (efeito → ganho) ou ganha um módulo `voice-effects.ts` chamado por ele; worklet de pitch em `packages/media/src/worklets/`; `session.ts` e `index.ts` de mídia; painel em `MeetingApp.tsx`; testes em `packages/media/test/`.

Escopo: Desligado, Robô, Rádio, Telefone, Eco, Caverna, Grave, Esquilo e Monstro. Troca no mesmo processor, sem republicar. Nada salvo; nasce desligado. "Ouvir minha voz" local, com aviso de fone, desligado ao fechar o painel. Sem `AudioWorklet`, esconder os efeitos de pitch. Erro no efeito volta para voz normal com aviso.

Testes automatizados: grafo montado por efeito; troca sem novo processor; reinício do grafo na troca de dispositivo mantém o efeito; destruir libera nós e worklet; ganho continua valendo com efeito; ausência de `AudioWorklet` filtra a lista; falha do worklet cai para Desligado. Typecheck, lint, format:check, build desktop e web; CSP sem mudança.

Prova humana antes de DONE: dois PCs, cada efeito ouvido do outro lado no `.exe` e na web (Chrome, Edge, Firefox); latência percebida nos efeitos de pitch; sem eco com alto-falante; mute, troca de microfone e reconexão mantêm o efeito; áudio da tela sem efeito; CPU aceitável em 10 min com efeito ligado.

## F04-10 — biblioteca de sons do servidor
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-26, branch `task/F04-10-biblioteca-de-sons`, em três commits (API; ponte e mídia; UI). Entregue: `sound.ts` em shared (validador e codificador WAV), migration `0009_sounds.sql`, `rooms/sounds.ts` e rotas, `instance_sound` no Rust, `fetchSound` web/nativo, chamadas no `MeetingModel`, portão de voz e barramento de sons no `InputGain`, `playSound`/`stopSound`/`setSoundVolume` na sessão e `sounds.tsx` (biblioteca do servidor da chamada, envio, importar e apagar com dois cliques). Renomear existe na API e não tem tela. Durante o som com mic mutado, o próprio botão do mic aparece ligado. Grande: dividir em commits de API, ponte nativa, mídia e UI.

Correção visual em 2026-11-06: o botão Sons no painel de voz acompanha os botões de câmera e compartilhamento em altura, ícone, borda, raio e fundo. O preenchimento indica painel aberto, não o estado normal. Teste estrutural adicionado; falta conferir no `.exe`.

Simplificação em 2026-11-06: removida a segunda entrada de Sons do dock central da chamada. A biblioteca permanece acessível somente pelo painel lateral de voz, junto aos controles de microfone e fone. Teste estrutural garante uma única instância do painel; mudança preparada para v0.2.23.

Arquivos previstos: migration `0009` (`sound`, `server_sound`); rotas de sons no servidor com testes de permissão; leitor/validador WAV em `packages/shared`; rotas na lista fechada do Rust (F10-18) e no cliente web; `packages/media/src/sound-board.ts` (conversão para WAV 24 kHz mono, tocar/parar, ganho do painel); `input-gain.ts` com a entrada dos sons e a voz em zero para tocar mutado; painel em `MeetingApp.tsx`.

Escopo: listar a biblioteca do servidor, subir, renomear o próprio som, tocar, parar, importar o próprio som para outro servidor, tirar da biblioteca (dono do som, dono e moderadores do servidor) e apagar de vez (dono do som). Volume do painel salvo neste aparelho. Mutado, a faixa abre só durante o som com a voz em zero.

Testes automatizados: WAV fora do formato, cabeçalho mentiroso, dados truncados, mais de 20 s e nome com controle/bidi recusados; não membro não lista nem baixa; importar som alheio ou para servidor sem membership dá 403; moderador tira mas não apaga de vez; apagar de vez some das duas bibliotecas; limite de upload por tempo; conversão no cliente gera WAV válido e corta acima de 20 s com erro; tocar corta o anterior; som fora do efeito e do ganho do mic; mutado desmuta, zera a voz e remuta ao fim e ao Parar; troca de dispositivo não deixa som órfão. Typecheck, lint, format:check, `cargo test`, builds desktop e web; CSP sem mudança.

Prova humana antes de DONE: migration em implantação real; dois PCs no `.exe` e na web; som ouvido do outro lado com mic aberto e mutado; voz não vaza durante som mutado; indicador de mic volta ao estado anterior; importar para outro servidor e tocar lá; moderador remove; alto-falante sem eco do próprio som.
## F04-11 — rádio da sala
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-26, branch `task/F04-11-radio`. Entregue: `radio.ts` (captura e publicação), `setRadio` na sessão, áudio da tela e rádio separados pelo nome da faixa, card `radio` em `layout.ts` e `Cards.tsx` (fixável, nunca em destaque sozinho), seção Rádio nos ajustes com aviso de eco, de mesma entrada do microfone e de direito autoral. Achado: `setScreenShareEnabled(false)` do SDK despublica a primeira faixa `screen_share_audio`, que pode ser o rádio; a sessão republica o rádio em seguida, com um corte curto no som.

Arquivos previstos: `packages/media/src/radio.ts` (captura sem filtros, preset de música, publicação como `screen_share_audio` com nome `openmeet-radio`), `session.ts` (ligar, trocar entrada, desligar, exclusão com áudio do PC, fim ao sair), `layout.ts` (card do rádio separado do áudio da tela), volume e mute locais por card em `playback.ts`, controles em `MeetingApp.tsx` e `Cards.tsx`; testes em `packages/media/test/`.

Escopo: escolher entrada, ligar e desligar o rádio, trocar entrada com ele ligado, card "Rádio de <nome>" com volume 0–100% e mute locais, ensurdecer cala o rádio, aviso de direito autoral e de eco ao ligar, aviso quando a entrada for a mesma do microfone. Rádio e áudio do PC do compartilhamento se excluem.

Testes automatizados: captura pede `deviceId` exato e desliga eco, ruído e ganho automático; publica com fonte e nome certos e preset de música; desligar despublica e para a captura; sair da sala e desconexão encerram; ligar rádio com áudio do PC ligado desliga um deles com aviso; faixa remota `openmeet-radio` vira card de rádio e não card de tela; volume e mute do card não mexem no microfone nem no áudio da tela; diagnóstico sem nome de dispositivo. Typecheck, lint, format:check, builds desktop e web; grant e CSP sem mudança.

Prova humana antes de DONE: dois PCs no `.exe` e na web; VB-Audio Cable e mixagem estéreo listados; música estéreo ouvida do outro lado; volume e mute locais; sair encerra; LiveKit real aceita rádio e compartilhamento com áudio sem confundir faixas; rede ruim sem cortar a voz.

## F04-12 — configurações globais
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-27, branch `task/F04-12-ajustes-globais`. Pedido do usuário: o painel de ajustes da chamada não cabia na tela. Ficam na chamada: entrada, volume do microfone, efeito de voz, "Ouvir minha voz" e rádio, mais um botão para Configurações. Vão para Configurações (desktop e web): saída, câmera, blur e intensidade, atualizar dispositivos, diagnóstico e exportação. A escolha de entrada, saída e câmera fica em `localStorage` (`openmeet.device.<tipo>`) e é aplicada uma vez por chamada, quando conecta, se o aparelho ainda existir. O blur continua começando desligado (ADR 0016). Sem mudança de mídia, servidor, grant ou CSP.

Revisão em 2026-11-06: menus rápidos de microfone, fone e câmera ficam restritos à troca de dispositivo e não abrem mais Configurações globais. O dock passa a oferecer troca da saída quando suportada. Ajustes da chamada ganham volume geral de saída, aplicado sobre os volumes individuais sem sobrescrevê-los. A engrenagem continua sendo a entrada explícita para Configurações globais.

Correção posterior em 2026-11-06: a validação visual mostrou “Mais opções” cortado no topo em uma janela estreita que ainda usava o layout desktop. O limite de altura e a rolagem interna passam a valer em todas as larguras. Esta correção é posterior à tag v0.2.22 e precisa de release seguinte.

Segundo ajuste posterior em 2026-11-06: os filhos flexíveis do painel deixam de encolher quando a altura disponível acaba. Assim, a rolagem interna absorve o excesso e preserva a altura do botão final “Saída, câmera e diagnóstico”. Correção posterior à tag v0.2.22; falta validação visual e release seguinte.

Quarto ajuste em 2026-11-07: captura do `.exe` mostrou scrollbar horizontal porque nomes longos de dispositivos e controles Fluent impunham largura mínima ao painel. Escopo: conter `Field`, `Select`, botões, seção de rádio e textos na largura útil, mantendo somente a rolagem vertical. Branch `task/F04-12-overflow-horizontal-opcoes`; validação visual no Windows continua obrigatória.

Implementado na mesma data: `.more-body` usa `overflow-x: hidden`; filhos diretos e controles Fluent recebem `min-width: 0` e `max-width: 100%`; fields/selects/rádio ocupam a largura disponível e dicas longas quebram em qualquer ponto. Teste estrutural 9/9 e desktop 50/50 PASS; typecheck, ESLint, Prettier e build PASS. Estado `WAITING_VALIDATION` até nova captura do `.exe`.

Prova humana antes de DONE: escolher saída e câmera fora da chamada, entrar e ver os dois aplicados; trocar dentro da chamada pelas Configurações; dispositivo salvo desconectado cai no padrão sem erro; painel da chamada cabe em 768 px de altura; `.exe` e web.

## Execução
Consultar as tarefas `F04-*` em `PLAN.md`, seus pré-requisitos e os quality gates. Dividir implementações em pequenos commits e evidenciar testes.

## Critério de saída
M09, A05-A07 e 60 min com cinco pessoas.

## F04-01
A janela padrão confirma `GET /api/v1/instance` antes de enviar senha. Login, bootstrap, salas e entrada usam só essa origem. Sair da sala volta à lista. A prova de mídia fica em `?poc=1`. O ADR 0005 libera `https:` e `wss:` na CSP. O refresh fica na memória do processo, separado por origem, e some ao reiniciar: o cofre nativo ainda não foi avaliado. Controles de mídia ficam na F04-02. A fase não fecha aqui.

## F04-02
Na reunião, o microfone e a câmera ligam e desligam a publicação. O volume e o silêncio de cada áudio remoto mudam só o elemento neste PC. A falha do controle aparece na tela. A janela não foi aberta. A fase não fecha aqui.

## F04-03
A reunião tem o botão de compartilhar e o de parar. Compartilhar abre o seletor; parar encerra a publicação em vez de trocar a origem. A tela compartilhada fica em destaque e as câmeras ficam na grade. O aviso diz monitor, janela ou guia. O áudio do sistema continua desligado. A janela não foi aberta. A fase não fecha aqui.

## F04-13 — remover salas e servidores
READY → IN_PROGRESS → WAITING_VALIDATION em 2026-10-27, branch `task/F04-13-remover-salas-servidores`. ADR 0023: `deleted_at` em `servers` e `rooms` (migração 0010), rotas `POST /rooms/:id/delete` (dono ou moderador) e `POST /servers/:id/delete` (só dono). Remover encerra, revoga convites e fecha a mídia depois do commit, com nova tentativa se o SFU falhar (S-04). Lixeira ao lado da sala e seção "Remover servidor" nas configurações, ambas com confirmação. Rotas liberadas na lista do cliente (`instance.ts`) e do Tauri (`session.rs`).
## F04-04
A reunião troca microfone, saída e câmera sem criar outra sala. O relógio segue na reconexão e zera ao sair ou numa falha fatal. As métricas aparecem a cada 5 s. Sair de uma sala persistente deixa essa sala na lista do mesmo cliente. A janela não foi aberta. Os 60 min com cinco pessoas não rodaram. M09, M11 e A05 seguem sem PASS. A fase não fecha aqui.

## Observação
Não concluir fase por implementação superficial ou mocks. Dependências externas e validações reais precisam de evidência ou status WAITING_VALIDATION.

## F04-14 — preferências de reunião
READY em 2026-12-21 por pedido explícito, sobre os controles F04-02 e a sidebar F09-04 já implementados. Escopo: indicador de silêncio local no card e lista; mute/volume individual por conta e instância; restaurar blur local ao iniciar o aplicativo. Branch `codex/F04-14-preferencias-reuniao`. Arquivos previstos: MeetingApp.tsx, Cards.tsx, Icons.tsx, App.css, meeting-preferences.ts, video-background.ts, testes desktop/mídia e documentação. Testes: persistência/releitura, isolamento de conta/instância, dados inválidos, processor suportado/incompatível, typecheck, lint e builds. Prova em chamada real permanece pendente.

WAITING_VALIDATION em 2026-12-21. Implementação e testes automatizados concluídos; 52/52 desktop, 103/103 mídia, typecheck, ESLint e builds Vite desktop/web PASS. O teste do atualizador que dependia de um intervalo de 10 ms foi estabilizado com relógio controlado. Handoff em HISTORY.md. Conferir no .exe e na web: silenciar um colega, conferir o ícone em ambos os locais, sair e voltar, reiniciar, conferir volume/mute restaurados, voltar a ouvir e reiniciar novamente. Ativar/desativar blur e reiniciar com câmera desligada; ligar a câmera e conferir o efeito escolhido. Revisão independente pendente.

## F04-15 — chat da sala dentro da própria caixa

WAITING_VALIDATION em 2026-12-22. Reproduzido no app real com API e LiveKit locais, em 800x630, com duas pessoas com áudio na chamada. A hipótese do cartão vazando era parte da causa: `.text-room` é `position: absolute` e saía de `.call-chat`, cobrindo a chamada inteira em qualquer largura; a caixa vazia do chat e os cards, sem `min-width: 0`, transbordavam sobre os membros.

Agora o chat fica ao lado dos cards a partir de 1180 px de janela com os membros abertos, ou 940 px com eles fechados. Abaixo disso ele ocupa a área da chamada, como já acontecia, e os cards saem do layout; o áudio das pessoas continua.

## F04-16 — aviso de conexão

WAITING_VALIDATION em 2026-12-22 (iniciativa 9). Regra em `packages/media/src/connection-quality.ts`, alimentada pela leitura de 5 em 5 s que já existia.

- **Instável:** perda de 5% ou mais, jitter do áudio de 60 ms ou mais, RTT 300 ms acima do melhor da própria chamada, ou envio limitado por banda com menos de 1 Mbps disponível. O RTT absoluto não conta.
- **PC sobrecarregado:** encoder limitado pela CPU em metade do intervalo ou mais. A rede tem prioridade.
- **Sem piscar:** 2 leituras seguidas para avisar, 4 para voltar a "boa", e limites mais baixos para sair do que para entrar.

Limites: os limiares vêm de amostras e devem ser ajustados com chamada real; a perda de um colega pode chegar pelo SFU e aparecer como instável aqui, por isso o texto não culpa a internet da pessoa; PC lento só ao receber vídeo não é detectado; em tela cheia o aviso não aparece.

Falta conferir em chamada real: rede normal com RTT de 250 ms fica em "Conexão boa"; rede ruim mostra "instável" e volta; compartilhar tela em PC fraco mostra "PC sobrecarregado"; leitor de tela anuncia a mudança uma vez.
