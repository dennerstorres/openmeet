# HISTORY — registro cronológico

### 2026-12-23 — F07-23, preparação da release 0.2.30 — Claude
Direto na `main`, a partir de `0df8a2c` (CI 51241684445 PASS, `verify` e `native`), por pedido explícito do usuário de lançar a versão. Versão `0.2.30` em `apps/desktop/package.json`, `Cargo.toml`, `Cargo.lock` e `tauri.conf.json`. Conteúdo novo do instalador: F05-02, F04-15 e F04-16.
Windows 11, Node 24.18.0: desktop 72/72 (inclui builds Vite desktop e web), scripts 27/27, typecheck do desktop, Prettier e `cargo metadata --locked` PASS. Media 127/127 rodou em `0df8a2c`, sem mudança depois. Demais suítes ficam a cargo do CI. Instalador não compilado localmente: o workflow da tag faz o build assinado.

### 2026-12-22 — F05-02, F04-15 e F04-16, janela lembrada, chat sem vazar e aviso de conexão — Claude
Direto na `main`, a partir de `74be4cc`, por ordem do usuário. F05-02: `window_state.rs` guarda limites e maximização, sem plugin, permissão ou comando novo. F04-15: o chat da sala volta para a própria caixa; antes cobria a chamada inteira em qualquer largura e, em janela estreita, a caixa vazia e os cards vazavam sobre os membros. F04-16: `ConnectionMonitor` na mídia e aviso na faixa e no painel de voz. Detalhes e limites nos planos das fases 04 e 05. Sem ADR, migration, dependência nova ou mudança no servidor.
Windows 11, Node 24.18.0: Rust 47/47 (10 novos), media 127/127 (14 novos), desktop 72/72 (3 novos, inclui builds Vite desktop e web), shared 94/94, scripts 27/27; typecheck, ESLint e Prettier PASS. O teste do chat falha com o CSS anterior; os demais cobrem código que não existia. Navegador, com API e LiveKit v1.13.10 locais: chat em 375, 800, 960 e 1280 px; perda simulada de 10% virou "Conexão instável" em 9 s e voltou sozinha. `.exe` de desenvolvimento com identificador próprio, em um monitor de 1920x1080: seis casos (primeira abertura, reabrir, maximizada, bandeja com segunda abertura, posição fora da tela, arquivo quebrado) PASS. Na primeira execução, junto com os builds, o caso da bandeja falhou: a janela ainda não tinha sido posicionada após mais de 3 s e o processo terminou ao ser fechada. Não repetiu em seis execuções da bandeja sem essa carga; a causa provável é a lentidão da partida, não confirmada. NÃO executado: `.exe` instalado, segundo monitor, chamada real, revisão independente. Sem tag nem release.

### 2026-12-22 — F07-22 e F17-06, release 0.2.29 publicada e tela conferida em chamada real — Claude
Commit `c934be2`; `main` e tag anotada `v0.2.29` enviadas atomicamente. CI da tag 51234424829 e da `main` 51234423981 PASS; release 51234424892 PASS (Windows 10m10s, publicação 10s). Release pública em https://github.com/dennerstorres/openmeet/releases/tag/v0.2.29. Quatro assets baixados e conferidos: instalador de 8.407.454 bytes, SHA-256 `3c84138d8bc9a597163f42b1d6c119aa3900e4269bf490f8bbc2f46b96ace7cb` igual ao SHA256SUMS e ao digest do GitHub; `latest.json` declara 0.2.29, URL correta e assinatura igual à do `.sig`. Versão 0.2.29 instalada no PC do usuário.
Chamada real repetida com o `.exe` 0.2.29 e o mesmo iPhone: o usuário relata texto nítido. Diagnóstico: 51 de 51 amostras (100 s) no mesmo tamanho, 930x1004, com um encoder e nenhuma limitada por banda; banda disponível mediana de 5.226 kbps, contra 969 antes. Numa queda momentânea a 701 kbps o tamanho não caiu. A janela tinha outro tamanho (antes 1266x792), então os dois testes não são idênticos. Pendentes: revisão independente, comparação com o navegador (F17-08), M07 no PC.

### 2026-12-22 — F07-22, preparação da release 0.2.29 — Claude
Direto na `main`, a partir de `b44be1d`, por pedido explícito do usuário de lançar a versão. Versão `0.2.29` em `apps/desktop/package.json`, `Cargo.toml`, `Cargo.lock` e `tauri.conf.json`. Conteúdo novo do instalador: tela compartilhada em um fluxo só (F17-06).
Windows 11, Node 24.18.0: desktop 69/69 (inclui builds Vite desktop e web), scripts 27/27, typecheck do desktop, Prettier dos manifests JSON e `cargo metadata --locked` PASS. Media 113/113 e shared 94/94 rodaram em `b44be1d`, sem mudança depois. Servidor e Rust ficam a cargo do CI. Instalador não compilado localmente: o workflow da tag faz o build assinado.

### 2026-12-22 — F17-06, tela compartilhada em um fluxo só — Claude
Direto na `main`, a partir de `b515167`, por ordem do usuário. Em chamada real (`.exe` 0.2.28 para iPhone, SFU de produção) o texto nunca ficou nítido. O diagnóstico exportado mostrou a tela saindo em dois fluxos VP9, inteiro e metade, com cerca de 1 Mbps disponível: 75 de 120 amostras só com a metade. Causa: `livekit-client` 2.23.0 define L1T3 para a tela e depois lê esse modo, somado ao `simulcast: true` padrão, como pedido de simulcast. `screenPublish` agora manda `simulcast: false` com VP9; os experimentos continuam mudando só o próprio parâmetro. O teste que exigia a opção indefinida foi invertido.
Windows 11, Node 24.18.0: SFU local v1.13.10 com Edge headless, espectador recebia 633x396 e passa a receber 1266x792. media 113/113, shared 94/94, desktop 69/69; typecheck, ESLint e Prettier PASS. NÃO executado: repetição da chamada real, banda baixa simulada, revisão independente. Na mesma chamada, sem mudança de código: voz nos dois sentidos, chat e presença com duas contas funcionaram; o iPhone (Safari, Wi-Fi) voltou sozinho cerca de 10 s depois de 60 s em modo avião, com o microfone ligado, conforme relato do usuário. M07 fica parcial: falta cortar a rede do PC, no `.exe` e na web. Observado: o seletor de janelas do WebView2 travou uma vez (duas threads do processo do WebView2 esperando uma à outra), com a janela sob automação; não repetiu com a pessoa clicando sozinha. Causa não determinada.

### 2026-12-22 — F06-04, compressão do cliente web e cache curto da presença — Claude
Branch `claude/f06-04-compressao-e-presenca-b2d3a3`, a partir de `b834bd0`; integrada à `main` por fast-forward, por ordem do usuário, sem PR. Achados E6 e E7. `web-client.ts` comprime com gzip na carga, só os tipos que ganham com isso, e negocia por `Accept-Encoding`, somando `Accept-Encoding` ao `Vary: Origin` do CORS; CSP, tipos e `cache-control` não mudaram. `rooms/occupant-cache.ts` divide a consulta de ocupantes por sala, com validade de 1,5 s e uma chamada em andamento por sala; falha não fica guardada e o acesso é conferido antes do cache em todo pedido. `occupants` só era usado por `serverPresence`: corte, expulsão e encerramento falam direto com o LiveKit e não mudaram. Sem dependência nova, migration ou ADR. O `Caddyfile` não mudou.
Windows 11, Node 24.18.0, 2026-12-22: os testes novos de gzip, SSE ao lado do cliente comprimido e cache falhavam antes e passam agora. Servidor 137/137, `web.test.mjs` 7/7 (com teto de 500 KB para o JS comprimido), typecheck, ESLint e Prettier PASS. Build web real servido pela API: JS de 1.604.155 para 437.561 bytes; carga dos arquivos em cerca de 1,3 s. NÃO executado: as outras suítes do desktop, shared e media (código delas sem mudança), LiveKit real, navegador, proxy de produção e revisão independente. Risco: a partida da API fica cerca de 1 s mais lenta. Próximo passo: depois do deploy, o roteiro da F06-04 em `plans/phase-06-resilience.md`.

### 2026-12-22 — F07-21, publicação da release 0.2.28 — Claude
Commit `291d6c0` integrado por fast-forward; `main` e tag anotada `v0.2.28` enviadas atomicamente. CI da tag 51187108274 e da `main` 51187109029 PASS; release 51187108063 PASS (Windows 11m01s, publicação 9s). Release pública em https://github.com/dennerstorres/openmeet/releases/tag/v0.2.28. Quatro assets baixados e conferidos: instalador de 8.407.407 bytes, SHA-256 `a0d1163d25b8dbcda81892c180403ec5cda24631d99279290c31d99db1c71403` igual ao SHA256SUMS e ao digest do GitHub; `latest.json` declara 0.2.28, URL correta e assinatura igual à do `.sig`. Instalação, atualização da 0.2.27, M07 e deploy do servidor (F06-02 e cliente web) pendentes. Estado `WAITING_VALIDATION`.

### 2026-12-22 — F07-21, preparação da release 0.2.28 — Claude
Branch `task/F07-21-release-0.2.28`, a partir da `main` em `fc2f981` (CI 51177932410 PASS, `verify` e `native`). Versão `0.2.28` em `apps/desktop/package.json`, `Cargo.toml`, `Cargo.lock` e `tauri.conf.json`. Conteúdo novo do instalador: reingresso automático e falha transitória do refresh (F06-03). A F06-02 é da API e exige deploy separado, assim como o cliente web. Nada foi publicado: tag, release e deploy aguardam ordem.
Windows 11, Node 24.18.0: shared 94/94, media 113/113, desktop 69/69 (inclui builds Vite desktop e web), scripts 27/27, typecheck, ESLint, Prettier e `cargo metadata --locked` PASS. Servidor: na primeira execução, em paralelo com as outras suítes, três arquivos (`abuse`, `attachments`, `delete`) caíram por falta de memória do Node; repetidos à parte, 13/13 PASS, e os demais já haviam passado. Instalador não compilado localmente, para poupar disco: o workflow da tag faz o build assinado. Pendentes: M07 com rede real, instalação e atualização da 0.2.27 para a 0.2.28.

### 2026-12-22 — F06-03, falha transitória do refresh não desloga — Claude
Mesma branch, depois de `b3c33c8`. Achado da revisão, confirmado: com o access token vencido, o `join` do reingresso recebia 401; se o refresh falhasse por 408, 429 ou 5xx (e, no `.exe`, também sem resposta), `renew.ts` e `web/session.ts` devolviam o 401 original e o `MeetingModel` fazia logout. Agora a falha transitória do refresh sobe como ela é e conta como tentativa. Só um refresh recusado, ou a falta de sessão guardada, mantém o 401 que encerra. Vale para qualquer chamada à instância, não só para o reingresso: fora dele, a pessoa vê um erro em vez de ser deslogada. O teste antigo de `renew.test.mjs` que fixava 401 para refresh sem resposta foi trocado. Sem mudança no servidor nem no código nativo.
Windows 11, Node 24.18.0: `rejoin-session.test.mjs` cobre `.exe` (a renovação de `renew.ts`, sem o processo nativo) e web; 9 dos 12 casos falhavam antes e todos passam agora. shared 94/94, media 113/113, desktop 69/69; typecheck, ESLint e Prettier PASS. M07 segue NOT_RUN.

### 2026-12-22 — F06-03, reingresso automático na chamada — Claude
Branch `task/F06-03-reingresso-automatico`, a partir de `a8ff29e`. Achado E3. Antes, quando o SDK desistia, a fase virava `fatal` e a pessoa tinha de sair e entrar. Agora `dropKind` (`packages/media/src/phase.ts`) separa queda de rede ou servidor de saída definitiva; a sessão avisa o `MeetingModel`, que repete o `join` com token novo, até 8 vezes e com espera crescente. O cancelamento usa contador próprio, porque `generation` muda com qualquer ação da tela. O SDK apaga as faixas locais antes de avisar a queda, então a escolha do microfone fica guardada na sessão. A faixa mostra o estado em `role="status"`, com texto legível no lugar do código do motivo, e "Tentar de novo" no fim. Detalhes e limites em `plans/phase-06-resilience.md`. Sem mudança de servidor, permissão ou arquitetura.
Windows 11, Node 24.18.0, 2026-12-22: os testes novos falhavam no código anterior e passam agora. shared 94/94, media 113/113, desktop 56/56 (inclui builds Vite desktop e web), server 128/128; typecheck, ESLint e Prettier PASS. Faixa conferida em Edge headless, com API e SFU simulados, em 1280, 390 e 320 px: isso não é prova de mídia. NÃO executado: M07 com rede real, `.exe` instalado, revisão independente. Riscos: conta que entra por outro aparelho enquanto este está sem rede é derrubada uma vez na volta. Próximo passo: roteiro do M07 em `docs/TEST_MATRIX.md`.

### 2026-12-22 — F06-02, keepalive do chat e testes Rust no CI — Claude
Branch `task/F06-02-keepalive-e-testes-rust`, em PR para a `main`. Aprovado pelo usuário a partir de `docs/reviews/evolution-audit-2026-12-22.md` (E1 e E2). Antes, uma falha do banco durante o keepalive do SSE rejeitava dentro do timer e encerrava a API. Agora `ChatEvents.tick` mantém os streams abertos, registra a falha uma vez por ciclo, só com o código, e volta a conferir as sessões no ciclo seguinte; também não escreve em stream fechado durante a conferência. Consequência aceita: com o banco fora, uma sessão revogada mantém o stream até a primeira conferência que funcionar. CI: job `native` com `cargo test --locked --lib`, toolchain 1.98.1 e cache.
Windows 11, Node 24.18.0: os dois testes novos falhavam antes da correção e passam depois; servidor 130/130; Rust 37/37; typecheck, lint e formatação PASS. Pendências: primeira execução do job `native` no GitHub, prova com o Postgres real parado e revisão independente. Próxima iniciativa sugerida: reingresso automático na chamada (E3).

### 2026-12-21 — F07-20, publicação da release 0.2.27 — Codex
Commit `f4c704f` integrado por fast-forward, main e tag anotada `v0.2.27` enviadas atomicamente. CI da tag 50840145044 PASS; workflow 50840144978 PASS (Windows 6m43s, publicação 10s). Release pública em https://github.com/dennerstorres/openmeet/releases/tag/v0.2.27. Quatro assets baixados e conferidos, instalador de 8.405.340 bytes, SHA-256 `285882985b2a478e7d5f79fea12f94e2ab03dbc498c74874ea145c83acdaced3` compatível com SHA256SUMS e digest do GitHub; latest.json declara a versão e URL corretas, assinatura igual à do .sig. Testes de release 6/6 PASS no Windows. Instalação e chamada real pendentes, WAITING_VALIDATION.


### 2026-12-21 — F07-20, preparação da release 0.2.27 — Codex
Pedido explícito para commitar F04-14, integrar a main e publicar a tag v0.2.27. Versões ajustadas nos quatro manifests; branch `codex/F04-14-preferencias-reuniao`; main local e origin/main conferidas no mesmo commit d2faf21 antes da integração. Desktop 52/52 e mídia 103/103 PASS na implementação. Aguardar CI e confirmação de assets; teste manual pendente.

### 2026-12-21 — F04-14, preferências da reunião — Codex
Branch `codex/F04-14-preferencias-reuniao`, sem commit. Ícone de alto-falante silenciado com rótulo acessível no card e na lista de ocupantes. Mute e volume individual persistidos por origem, conta e identidade estável; desfoque salvo no aparelho e restaurado somente ao ligar a câmera em cliente compatível. Dados locais inválidos ou armazenamento bloqueado têm fallback. ADR 0016 atualizado. Windows, Node 24.18.0, pnpm 10.30.2: `pnpm --filter @openmeet/media build` PASS; `pnpm --filter @openmeet/media test` 103/103 PASS; `pnpm --filter @openmeet/desktop test` 52/52 PASS, incluindo builds Vite desktop/web. A primeira execução teve 51/52 e travou após falha de relógio no teste preexistente do atualizador; o teste foi estabilizado simulando Date.now, e a suíte completa repetida passou. `pnpm --filter @openmeet/desktop typecheck` e `pnpm --filter @openmeet/media typecheck` PASS. ESLint e Prettier dos arquivos de código alterados e `git diff --check` PASS. Risco/pendência: inspeção visual, áudio e câmera reais no .exe e navegador, e revisão independente. Estado WAITING_VALIDATION. Sem publicação.

### 2026-11-04 — F07-15, preparação da release 0.2.21 — Codex
Branch `main`. Pedido explícito para commitar, enviar e gerar nova release do `.exe` com os ajustes de densidade e estabilidade descritos abaixo. Versão preparada nos quatro manifests. Windows 11: desktop 45/45, scripts de release 6/6, typecheck, ESLint, Prettier e build PASS; somente o aviso preexistente de chunk acima de 500 kB. Commit `9806a63`, `main` e tag `v0.2.21` enviados. Workflow 41954982856 PASS; release pública com instalador, assinatura, manifesto e checksums. Download conferiu SHA-256 `421168734f39504b77ae887df2ea82b956bab8f7c640ce632870b54a2a2d65b4` e `latest.json` consistente. Instalação e atualização no Windows real continuam pendentes; estado `WAITING_VALIDATION`.

### 2026-11-04 — F04-05, estabilidade do botão de configurações — Codex
Branch `main`, sem commit. Corrigido o salto/piscar do ícone de configurações no hover: o alinhamento dependia de `.account > .fui-Button:last-child`; ao montar o Tooltip do Fluent, o botão perdia temporariamente essa condição e voltava ao início da terceira coluna, ao lado do fone. `account-settings` agora fixa coluna, alinhamento e largura em 32 px, independentemente do tooltip. Windows 11: typecheck, ESLint, Prettier e desktop 45/45 PASS. Alteração ainda não publicada; falta confirmar o hover no `.exe`.

### 2026-11-04 — F04-05, ícones no painel compacto — Codex
Branch `main`, sem commit. Após captura da 0.2.20, removidos os textos visíveis “Câmera” e “Tela” somente de `voice-actions`, seguindo a densidade do Discord; cada botão mantém tooltip dinâmico e `aria-label` de ligar/desligar ou compartilhar/parar. O dock central e a mídia não mudaram. Windows 11: typecheck, ESLint, Prettier e desktop 45/45 PASS. Alteração ainda não publicada; falta inspeção no `.exe`.

### 2026-11-04 — F07-14, preparação da release 0.2.20 — Codex
Branch `main`. Pedido explícito para commitar, enviar e gerar nova release do `.exe` com os três ajustes visuais descritos abaixo. Versão preparada nos quatro manifests do desktop. Windows 11: desktop 45/45, scripts de release 6/6, typecheck, ESLint, Prettier e build PASS; somente o aviso preexistente de chunk acima de 500 kB. Commit `1794bb4`, `main` e tag `v0.2.20` enviados. Workflow 41945056162 PASS; release pública com instalador, assinatura, manifesto e checksums. Download conferiu SHA-256 `f448ddb9d3392640e426d212b3b9f2273b116d3fba677a595755d3e9351ca9ca` e `latest.json` consistente. Instalação e atualização no Windows real continuam pendentes; estado `WAITING_VALIDATION`.

### 2026-11-04 — F04-05, contenção dos controles após a 0.2.19 — Codex
Branch `main`, sem commit. Três ajustes pedidos por captura: `voice-actions` zera a largura mínima dos botões Fluent e do painel de sons para impedir sobreposição; `device-menu` e os wrappers Fluent de campo/select ficam limitados à largura do popover; o checkbox “Incluir áudio do PC” virou `Switch`, preservando estado, persistência e bloqueio durante compartilhamento. Windows 11: typecheck, ESLint, Prettier, desktop 45/45 e builds desktop/web PASS; aviso preexistente de chunk acima de 500 kB. A fixture Playwright carregou a chamada e confirmou ausência de overflow global em 320 px, mas parou num passo antigo que ainda procura o botão Grade no cabeçalho; a automação do navegador embutido falhou ao inicializar. Validação visual específica dos três popovers permanece pendente. Alterações ainda não commitadas nem publicadas.

### 2026-11-04 — F07-13, preparação da release 0.2.19 — Codex
Branch `main`. Pedido explícito para commitar, enviar e gerar a release do `.exe`. Versão preparada em `apps/desktop/package.json`, `src-tauri/Cargo.toml`, `Cargo.lock` e `tauri.conf.json`. A release contém a correção visual F04-05 já descrita abaixo. Windows 11: desktop 45/45, scripts de release 6/6, typecheck, ESLint, Prettier e build PASS; somente o aviso preexistente de chunk acima de 500 kB. Commit `ed7038a`, `main` e tag `v0.2.19` enviados. Workflow 41911229682 PASS; release pública com instalador, assinatura, manifesto e checksums. Download repetido conferiu SHA-256 `f09ef7cd4526c2b6d3464b62e0f68ae1366723aa7952a8586aeb1c7b54053abd` e `latest.json` consistente. Instalação e atualização no Windows real continuam pendentes; estado `WAITING_VALIDATION`.

### 2026-11-04 — F04-05, correção de densidade no rodapé e dock — Codex
Branch `main`, sem commit. Pedido do usuário a partir de captura do `.exe`. `App.css`: o rodapé da sidebar passou de uma linha comprimida para duas linhas, mantendo avatar/nome com a largura inteira e os controles agrupados abaixo; os pares do dock ganharam superfície segmentada, divisor, chevron com 28 px e estados hover coerentes. `MeetingApp.tsx`: a seta de dispositivo agora também fica desabilitada quando a ação principal está indisponível. Nenhuma mudança de mídia, permissão, servidor ou arquitetura.
Windows 11, 2026-11-04: `pnpm --filter @openmeet/desktop typecheck` PASS; ESLint do `MeetingApp.tsx` PASS; Prettier dos dois arquivos PASS; `pnpm --filter @openmeet/desktop test` 45/45 PASS; builds desktop e web PASS (mantido o aviso preexistente de chunk acima de 500 kB). A fixture `artifacts/mobile/check-layout.mjs` foi tentada, mas a página não terminou de carregar pelo Vite dev e expirou antes do login; isso não conta como prova visual. Risco/pendência: conferir no `.exe` e na web, em sala real, o rodapé lateral e os chevrons por mouse e teclado. Estado permanece `WAITING_VALIDATION`.

### 2026-11-04 — ADR 0031, chat na sala de voz — Claude
Mesma branch. ADR aceito pelo usuário. Servidor: `roomChat` aceita sala de voz (sai o 409 `voice_room` nas mensagens); `unreadState` conta salas de voz; `endRoom`/`deleteRoom` de sala temporária chamam `purgeRoomMessages` na mesma transação (respostas cortadas, anexos/reações/menções em cascata). SSE e push já seguiam membros do servidor, sem filtro de canal. Cliente: balão ao lado do canal de voz na lista (hover) abre o chat; na chamada, balão no `call-strip` abre o chat ao lado dos cards (`call-body`/`call-chat`), com aviso em sala temporária.
Windows 11, 2026-11-04: server `messages/unread/events/rooms/delete/push` 33/33 (2 casos novos: voz para membros e 404 para fora; temporária apaga, persistente mantém), typecheck desktop e server, eslint, prettier, desktop 17/17. Sem teste manual; sem caso novo de SSE específico de voz.

### 2026-11-04 — Paridade com o Discord, itens 5 e 7 — Claude
Mesma branch. Dock da chamada: [mic ˅ · ensurdecer · câmera ˅ · tela ˅] | [sons · ⋯] | [sair]. A seta da tela leva "Incluir áudio do PC" e a qualidade, que saíram da barra. O botão de engrenagem do dock virou "⋯ Mais opções", com Destaque/Grade e cards por tela no topo (saíram do cabeçalho). Item 6 (chat na sala de voz) BLOCKED: fora do escopo pelo ADR 0024, pede ADR.
Windows 11, 2026-11-04: typecheck, eslint, prettier; `node --test` scaffold/markdown/dm/chat-events. Sem teste manual.

### 2026-11-04 — Paridade de posição com o Discord, itens 1–4 — Claude
Branch `task/discord-paridade-1-4`, a partir da `main` 2c4bedc. Análise em `docs/UX_DISCORD_PARIDADE.md` (Discord observado dentro de sala de voz). Mudanças em `MeetingApp.tsx`, `sounds.tsx`, `App.css`: (1) botão Sons no painel "Voz conectada", ao lado de Câmera e Tela, popup abre para cima a partir da lateral; o do dock continua. (2) Mic e fone aparecem fora da chamada: mic fora da chamada decide se a próxima chamada abre com microfone (`openmeet.micOnJoin`, padrão desligado, como antes); ensurdecer antes de entrar vale para a chamada e zera ao sair (ADR 0013, nada salvo). (3) Engrenagem abre Configurações direto; o menu Conta (Perfil, Atualizar, instância, sair) foi para o clique no avatar/nome. (4) Setinha ao lado do mic (entrada) e do fone (saída, só onde o navegador deixa escolher), com atalho para Configurações.
Windows 11, 2026-11-04: `pnpm -F @openmeet/desktop typecheck`, eslint e prettier nos arquivos alterados, `node --test` scaffold/markdown/dm/chat-events 17/17. Não rodados: bundle/web (build lento). WAITING_VALIDATION: sem teste manual no app (não havia API de dev pronta nesta sessão).

### 2026-10-29 — F08-01, preparação open source — Claude
Branch `task/F08-01-oss`. Licenças revisadas: 183 pacotes JS de produção e 571 crates Rust, sem GPL/AGPL/SSPL obrigatória; MPL-2.0 (`web-push` e crates CSS do Tauri) usada sem modificação. Relatório em `docs/THIRD_PARTY.md`. `SECURITY.md` ganhou canal (GitHub private vulnerability reporting), escopo e a seção de push; `CONTRIBUTING.md` reescrito (checks, regra de licença, seção 5 da Apache); README com cliente web/PWA e links. Varredura do histórico inteiro (`git log --all -p`) por chaves privadas, tokens AWS/GitHub/Google/OpenAI/Slack e chave de assinatura do Tauri: nada. Nenhum `.env`, `.pem`, `.pfx` ou dump versionado. Kit Teams/Figma fora do git.
Pendente (humano): ativar *Private vulnerability reporting* nas configurações do repositório; revisão do Codex exigida pelo PLAN; decidir versão e tag do release candidate.

### 2026-10-29 — F02-06, GO de Tauri/WebView2 — Claude
Decisão humana do usuário: uso contínuo nas reuniões da equipe, desktop e web juntos, com microfone, câmera e compartilhamento funcionando. Registrado no ADR 0004 (Accepted, GO). M01–M12 não rodados item a item; o GO se apoia no uso real. F02-06 DONE; F08-01 READY.

### 2026-10-29 — F14-06, push no cliente web — Claude
Branch `task/F14-06-push-ui`, a partir da `main` 0f2d957. ADR 0027. A caixa "Mostrar notificações do navegador" (Configurações) agora também inscreve este navegador no push: permissão só no clique; ao entrar com a permissão já dada, sincroniza sem perguntar; desmarcar ou "Sair da conta" apaga no servidor e depois no navegador. Par VAPID trocado no servidor refaz a inscrição. Sem VAPID (404) fica só a notificação da aba, sem erro. `sw.js`: `push` pula se há aba com foco e visível, uma notificação por chat (`tag`); `notificationclick` foca a aba aberta e manda `openmeet:open-chat`, ou abre `/?chat=room:<id>`, lido uma vez e tirado da barra. Servidor: `POST /api/v1/push/unsubscribe` (o cliente só fala GET/POST), e as três rotas de push entraram no allowlist do `prepareInstanceRequest`.
Windows 11, 2026-10-29: `test/sw.test.mjs` 7/7 (2 novos: push e clique, ids inválidos recusados), server 125/125, shared 78/78, desktop 42/43 (a mesma falha "atalhos globais" de antes), `pnpm typecheck`, `pnpm lint`, `vite build --mode web`. Sem push real: precisa de VAPID, rede até FCM/Mozilla e navegador real (F14-07).

### 2026-10-29 — F14-05, envio de push — Claude
Branch `task/F14-05-push-send`, a partir da `main` 2073b52. ADR 0027. Lib `web-push` 3.6.7 (fixada no lockfile). `pushMessage` em `rooms/push.ts`, chamado depois da resposta nas duas rotas de envio (sala e DM), sem atrasar a mensagem; o `onClose` espera os envios. Destinatários: nunca o autor, nunca quem bloqueou o autor, nunca chat em "none"; sala só menção (inclui @everyone) ou resposta à própria mensagem; DM também qualquer mensagem no nível "all" (padrão de DM). Payload: tipo, nome do autor, chat, servidor, sala, trecho de até 120 caracteres (`<@id>` vira `@`) e id. 404/410 apaga a inscrição; 2xx atualiza `last_used_at`. Erro vai ao log só com código. Sender injetável (`buildApp({ pushSender })`).
Windows 11, 2026-10-29: `pnpm --filter ./apps/server test` (125/125; `push.test.ts` 9/9 com 3 casos novos), `pnpm typecheck`, `pnpm lint`. Sem envio real a FCM/Mozilla: depende da F14-06 e da F14-07.

### 2026-10-29 — F14-04, inscrições de push — Claude
Branch `task/F14-04-push-subscriptions`, a partir da `main` 0472c83. ADR 0027. Migração `0013_push_subscriptions.sql` (uma linha por navegador, endpoint único, até 20 por conta, as mais velhas caem). Rotas: `GET /api/v1/push/key` (chave pública VAPID; 404 sem o par), `POST` e `DELETE /api/v1/push/subscriptions` (204; apagar só a própria, a dos outros fica e a resposta é a mesma). Endpoint só de serviços de push dos navegadores (FCM, Mozilla, WNS, Apple), em HTTPS e sem porta ou credencial, para o envio da F14-05 não virar SSRF. Mesmo navegador entrando em outra conta move a inscrição. Limite de 10 escritas/min por conta. `VAPID_*` no compose e no `DEPLOYMENT.md`.
Windows 11, 2026-10-29: `pnpm --filter ./apps/server test` (122/122, inclui `push.test.ts` com 6 casos de permissão e validação e `schema.test.ts` com a 0013), `tsc --noEmit`, `pnpm lint`. Sem teste em Postgres real nem navegador: a UI é F14-06.

### 2026-10-29 — F14-03, service worker com cache seguro — Claude
Branch `task/F14-03-service-worker`, a partir da `task/F14-02-manifest` df72b49. ADR 0027. `apps/desktop/pwa/sw.js` é emitido como `/sw.js` com o id do build (hash dos nomes do bundle). Navegação sempre da rede, com página "Sem conexão" se cair; só `/assets/*` com hash é cacheado; `/api`, SSE, convite, health e `media/` não passam pelo SW. O primeiro SW ativa na hora; os seguintes ficam em `waiting` até o clique em "Recarregar" (`WebUpdateNotice`, canto superior direito), e o aviso some enquanto há chamada (`setInCall` no `MeetingApp`). No `activate`, apaga caches `openmeet-*` de outros builds. Só registra no build web de produção.
Windows 11, 2026-10-29: `pnpm --filter ./apps/desktop test` (42 de 43; a falha "atalhos globais" já existia na `main`), `test/sw.test.mjs` (5/5, regras de cache em sandbox), `web-client.test.ts` (5/5, `/sw.js` com `no-cache`), `tsc --noEmit`, `pnpm lint`. Navegador interno com o `dist-web` servido pela API: SW ativo e controlando, assets com hash no cache; deploy simulado (id do build trocado e servidor reiniciado) fez aparecer o aviso, o clique recarregou e o cache antigo foi apagado. Falta: esconder o aviso com chamada real aberta, deploy de verdade e revisão.

### 2026-10-29 — F14-02, manifest e ícones do PWA — Claude
Branch `task/F14-02-manifest`, a partir da `main` 0472c83. ADR 0027. Plugin `openmeet-web-manifest` no `vite.config.ts`, só no modo `web`: emite `manifest.webmanifest` e `pwa/icon-{192,512,maskable-512}.png` (gerados do desenho de `public/icon.svg`) e injeta `link rel=manifest`, `apple-touch-icon` e `theme-color`. O `.exe` não leva nada disso. CSP web ganha `manifest-src 'self'` e `worker-src 'self'`.
Windows 11, 2026-10-29: `node --test test/web.test.mjs` (6 de 7; a falha "atalhos globais" no bundle web já existia na `main`, fora do escopo), `web-client.test.ts` (5/5), `tsc --noEmit` em desktop e server. Navegador interno em `vite --mode web`: link do manifest, manifest e os três ícones com 200. Falta: instalar de fato (depende da F14-03) e revisão.

### 2026-10-28 — release 0.2.7 — Claude
Branch `main`, após merge da `fix/camera-mic-desfoque` (OverconstrainedError da câmera/mic, .wasm do desfoque no web, captura que termina depois de sair da sala é parada). Versão 0.2.6 → 0.2.7 nos quatro arquivos, por pedido do usuário. Push da `main` e tag `v0.2.7`. Bug do ícone de câmera na aba ainda não validado no fluxo real.
Release 0.2.7: run 40691187103 concluída com sucesso; GitHub Release `v0.2.7` com `OpenMeet_0.2.7_x64-setup.exe`, `.sig`, `latest.json` e `SHA256SUMS`.

### 2026-10-27 — F07-11, release 0.2.6 — Claude
Branch `main`, após o merge da F07-10. Versão 0.2.5 → 0.2.6 nos quatro arquivos, por pedido do usuário, com as salas de texto (fase 13) e a atualização baixada sem perguntar. Push da `main` e tag `v0.2.6` para o workflow de release. Quem está na 0.2.5 ainda vê o aviso antigo ("Instalar e reiniciar"); o fluxo novo vale a partir da 0.2.6 → 0.2.7.
Release 0.2.6: run 40591821567 concluída com sucesso; GitHub Release `v0.2.6` com `OpenMeet_0.2.6_x64-setup.exe`, `.sig`, `latest.json` e `SHA256SUMS`.

### 2026-10-27 — F07-10, atualização baixada sem perguntar — Claude
Branch `task/F07-10-atualizacao-silenciosa`, a partir da `main` 875629e. Pedida pelo usuário: baixar sozinho e só avisar que falta reiniciar. ADR 0025 (proposto) substitui o "Comportamento" do ADR 0018. `updater.rs`: `update_check` baixa o pacote (`Update::download`, assinatura conferida pelo plugin) antes de responder e guarda versão + bytes só no Rust; mesma versão não baixa de novo; em chamada recusa com `update_in_call`. `update_install` instala os bytes já baixados (`Update::install`), ainda recusando em chamada. Front: aviso "Versão X pronta" com "Reiniciar agora"/"Depois"; checagem recusada ou com falha tenta de novo em 10 min (`UPDATE_RETRY_MS`), com teste novo em `apps/desktop/test/update.test.mjs`.
Windows 11, 2026-10-27: `pnpm --filter ./apps/desktop test` (36), `pnpm typecheck`, `pnpm lint` e `cargo test` (37, `CARGO_INCREMENTAL=0`) passaram; `cargo fmt` indisponível (rustfmt não instalado). Sem teste manual: falta a prova do ADR 0025 com release N → N+1 no `.exe`. Estado: WAITING_VALIDATION.

### 2026-10-27 — F13-14, docs e revisão independente da fase 13 — Claude
Branch `task/F13-14-docs`, a partir da `main` 16ae998. Revisão do `git diff 7593247 main` (F13-01 a F13-13), lendo `rooms/{routes,messages,dms,events,attachments,emojis,unread}.ts`, `instance.ts` (`instancePath`), `session.rs` (`allowed_call`), `events.rs`, `attachments.rs`, `chat-markdown.ts`, `Markdown.tsx` e `MeetingApp.tsx` (notificação). Nenhum achado alto.

Achados médios, corrigidos com teste em `apps/server/test/dms.test.ts`:
- **M1 — fixar furava a DM só leitura.** `pinMessage` (`messages.ts`) não chamava `requireOpen`: numa DM 1:1 com bloqueio, os dois ainda fixavam e desfixavam, gerando evento para quem bloqueou; o mesmo numa sala encerrada. ADR 0024: "DM existente fica só leitura". Correção: `requireOpen(chat)` em `pinMessage`. Evidência: o teste de bloqueio agora exige `403 { error: "blocked" }` no pin para os dois lados.
- **M2 — mudanças sem limite de taxa enchiam o buffer SSE de todos.** Fixar, adicionar/sair/renomear DM, bloquear e renomear/remover emoji não tinham limite, e cada chamada publica um evento numerado no buffer de reposição global (2000 eventos, `events.ts`). Uma conta alternando o pin em loop empurrava para fora a janela de todo mundo, forçando `reset` e recarga em todos os clientes, além de inundar os fluxos. Correção: portão `changing` de 20 por 10 s por conta nessas rotas (`routes.ts`). Evidência: teste novo "pinning and other chat changes are rate limited per person" (21º pin 429, bloqueio na mesma janela 429, outra conta segue 200).

Achados baixos, só anotados:
- **B1** `POST /api/v1/{rooms|dms}/:id/read` não tem limite e repetir a leitura da mesma mensagem publica outro evento `read` no buffer global; o efeito é o do M2, mas só a própria conta recebe. Corrigir publicando só quando o ponteiro avança.
- **B2** `POST /api/v1/users/:id/block` responde 404 para id inexistente e 204 para existente: enumera contas, mas só com o UUID em mãos.
- **B3** `GET /api/v1/emojis/:id` entrega emoji de qualquer servidor de alguém com quem a pessoa tem DM, mesmo sem ele aparecer numa mensagem. Mais largo que "quem pode ver a mensagem" do ADR; emoji não é dado sensível.
- **B4** Logout e remoção do servidor não fecham o fluxo na hora (`closeUser` existe e ninguém chama): logout fecha no próximo keep-alive (até 25 s, como o ADR permite) e quem saiu do servidor deixa de receber no evento seguinte, porque o público é calculado na hora. A reposição por `Last-Event-ID` ainda entrega eventos publicados antes da saída, que a pessoa podia ver.
- **B5** Bloqueio não vale dentro de grupo criado por terceiro (decisão; documentado no `SECURITY.md`).
- **B6** A notificação mostra o começo da mensagem, inclusive na tela bloqueada (documentado).
- **B7** GETs de mensagens, fixadas, anexo e emoji não têm limite de taxa próprio; só a autenticação e o tamanho da página seguram.

Conferido e sem achado: não membro e membro removido recebem 404 em sala de texto, mensagem, anexo e leitura (`loadRoomAccess` + `requireMember`, `messageChat` traduz para `message_not_found`); DM alheia nunca aparece para dono, moderador nem admin (`loadDm` exige `dm_members` ativo; `dmAudience` idem); resposta só a mensagem da mesma conversa; anexo só reivindicado pelo próprio uploader; markdown vira árvore React sem `dangerouslySetInnerHTML` e link só `http`/`https` sem credencial; anexo e emoji com tipo pelos bytes, `attachment`, `nosniff` e CSP `sandbox`; nome salvo no Windows sem separador, nome reservado nem bidi, com `Zone.Identifier`; texto, busca e nome de anexo só em corpo de POST e fora de log (nenhum `request.log` com corpo, nenhum `console`/`println` novo); rotas da fase iguais em `allowed_call` e `instancePath`, só cursor numérico na query; eventos levam `publicMessage` (sem `canEdit`/`canDelete`) e só ao público calculado.

Docs: `docs/DEPLOYMENT.md` (migração 0011 e seguintes, SSE atrás de proxy com Traefik/Coolify, Caddy e Nginx, keep-alive de 25 s, corpo de ~14 MB, uma réplica só, tabela de limites e armazenamento, retenção), `SECURITY.md` (DM sem E2EE, dado guardado para sempre, acesso, bloqueio, markdown e anexos, logs, notificações) e `docs/TROUBLESHOOTING.md` (roteiro para SSE que não conecta, 413 e notificação).

Windows 11, 2026-10-27: `pnpm typecheck` e `pnpm lint` passaram; `pnpm test` passou (scripts 27, shared 74, media 77, server 115, desktop 35); `cargo test` passou (37) depois de apagar `target/debug/incremental` (cache), porque o disco C: estava com 0 bytes livres e o `rustc` caiu com `STATUS_ACCESS_VIOLATION`; rodado com `CARGO_INCREMENTAL=0`. `pnpm --filter ./apps/desktop build` passou (só o aviso de chunk acima de 500 kB, que já existia). Sem teste manual: `.exe`, web e proxy real ficam com o usuário. Estado: WAITING_VALIDATION.

### 2026-10-27 — F13-13, não lidas e notificação — Claude
Branch `task/F13-13-notificacao`, a partir da `main` f1e0d3e. Sem migração: usa `chat_reads` e `notify_prefs` da 0011. API (`rooms/unread.ts`): `GET /api/v1/unread` (não lidas e menções por sala de texto e DM, contadas na hora a partir de `messages`, sem as próprias nem as removidas; níveis por servidor), `POST /api/v1/{rooms|dms}/:id/read` (até uma mensagem ou, sem `messageId`, até a última; nunca volta; evento SSE `read` para as outras abas da conta) e `POST /api/v1/notify-prefs` (`scope` server/room/dm, `level` all/mentions/none ou null para herdar). Quem envia lê até a própria mensagem. Não membro recebe 404. Shared (`unread.ts`): `countMessage`, `shouldNotify`, `effectiveLevel` (sala: própria, senão servidor, senão só menções; DM: todas), `badgeCount` (menções em salas + não lidas de DM), `titleWithCount`. Cliente (`meeting/notify.tsx`): contador persistido no lugar do que ficava só na memória do `MeetingApp`; sala em negrito e contador de menções, contador/ponto no ícone do servidor e na entrada de DMs, ponto na conversa; seletor de nível no servidor, na sala e na DM; abrir a conversa ou voltar o foco à janela marca lida. Desktop (`src-tauri/src/alerts.rs`): `shell_notify` mostra toast WinRT cujo clique abre a conversa (evento `shell-open-chat`); `shell_badge` desenha o número no ícone da bandeja e no tooltip. Rotas em `allowed_call` e `instancePath`; permissões `allow-shell-notify`/`allow-shell-badge`; stubs web: título `(n) OpenMeet`, ponto no favicon e `Notification` só se ativada em Configurações (pede permissão no clique).
Windows 11: `pnpm typecheck`, `pnpm lint`, `pnpm test` (scripts 27, shared 74, media 77, server 114, desktop 35), `cargo test` (37) e `pnpm --filter ./apps/desktop build` passaram; build web também. Teste do plano em `packages/shared/test/unread.test.ts` (menção e DM notificam fora de foco, não na conversa aberta, `none` silencia, título zera ao ler) e da API em `apps/server/test/unread.test.ts`. Web local com API PGlite em `buildApp` e duas contas (admin no navegador, Ana pela API): menção + mensagem comum + DM deram título `(2) OpenMeet`, favicon com ponto, sala em negrito com 1, servidor e DMs com 1; abrir a sala deixou `(1)`, menção com a sala aberta e em foco não contou, abrir a DM voltou a `OpenMeet` e ao favicon normal, e recarregar manteve zerado; servidor em "Nada" não contou nova menção.
Riscos: toast do Windows e número na bandeja só se veem no `.exe` (não testados); em build de desenvolvimento o toast usa o app id do PowerShell, como o plugin; `Notification` do navegador não testada (pede permissão real); contagem por consulta pode pesar em sala com histórico enorme. Próximo passo: validar no `.exe` e F13-14.

### 2026-10-27 — F13-12, DM na interface — Claude
Branch `task/F13-12-dm-ui`, a partir da `main` b0a49fe. Shared: `ChatMessage` com `roomId` ou `dmId` (o parser exige exatamente um), `ChatRef`/`chatPath`/`inChat`, `DmSummary` (`parseDm`, `dmTitle`, `upsertDm`, `bumpDm`) e no modelo `listDms`, `openDm`, `addDmMember`, `leaveDm`, `renameDm`, `listBlocks`, `setBlock`; as chamadas de mensagem recebem `ChatRef`. API: a `DmView` traz `members` com nome e avatar da conta, para a DM mostrar as pessoas fora de qualquer servidor. Cliente: `TextRoom` generalizado (prop `chat` com `kind`, `closed`, `canPin`; `actions` e `banner` opcionais), sem mexer no seletor de emoji nem nas reações; `DirectMessages.tsx` com a entrada de DMs acima dos servidores, lista de conversas (mais recente primeiro, ao vivo por `dm.created`, `dm.updated` e mensagem com `dmId`), card do membro (mensagem direta, bloquear/desbloquear), novo grupo até 10, pessoas do grupo (adicionar e renomear só para quem criou, sair com confirmação), bloquear no cabeçalho da 1:1 e aviso fixo "sem criptografia de ponta a ponta". `dm-state.ts` decide o texto do só leitura (só quem bloqueou sabe que bloqueou). Cabeçalho da conversa quebra linha em tela estreita. Rotas já estavam em `allowed_call` e `instancePath` (F13-11); nada novo no nativo.
Windows 11: `pnpm typecheck`, `pnpm lint`, `pnpm test` (scripts 27, shared 67, media 77, server 108, desktop 34), `cargo test` (31) e `pnpm --filter ./apps/desktop build` passaram; build web também. Web local com API PGlite em `buildApp` e duas contas (Ana no navegador, Bia pela API): DM aberta pelo card do membro, mensagem da Bia ao vivo com markdown, resposta enviada, bloqueio pela Ana deixa só leitura e a API recusa a Bia (403), bloqueio pela Bia chega ao vivo e fecha o composer, desbloqueio reabre; grupo criado, renomeado, pessoa adicionada, saída remove da lista. Em 375 px: entrada de DMs na barra, card do membro no painel, conversa com título visível, mensagem ao vivo e bloqueio.
Riscos: não visto no `.exe`; candidatos do grupo são só o servidor aberto e quem já está em alguma DM; avatar da conta de quem não divide mais servidor cai na inicial; menção em DM não conta nem notifica (F13-13). Próximo passo: F13-13.

### 2026-10-27 — F13-08, menções — Claude
Branch `task/F13-08-mencoes`, a partir da `task/F13-07-mensagens-ricas` a53f7f3. API: a menção vai no corpo como `<@id>`; `sendMessage` e `editMessage` resolvem só membros ativos do servidor da sala (até 20, fora de código) em `message_mentions`, e `mentions_everyone` só liga com `@everyone`/`@here` de dono ou moderador; o `MessageView` e os eventos trazem `mentions` e `mentionsEveryone`. Shared: `mentionDisplay`/`mentionWire` (o composer mostra `@nome` e envia `<@id>`), `mentionQuery`, `mentionCandidates`, `mentionsUser`, `plainBody` nas prévias. Cliente: lista de sugestões ao digitar `@` (setas, Enter/Tab, Esc; `@everyone`/`@here` só para dono e moderador), menção em destaque no markdown, mensagem que chama a pessoa destacada, contador de menções na lista de salas (só em memória até a F13-13). ESLint ignora `.claude/**` (worktrees das sessões paralelas).
Windows 11: `pnpm typecheck`, `pnpm lint`, `pnpm test` (shared 61, media 77, server 97, desktop 33, scripts 27) e builds desktop e web passaram. Web local com API PGlite e três contas: sugestão `@Caio` por `@ca` e Tab, `@everyone` de participante ficou texto e sem sugestão, menção do dono em outra sala mostrou contador 2 e zerou ao abrir, `@everyone` e `@Bia` do dono destacados ao vivo.
Riscos: não visto no `.exe`; contador some ao recarregar (persistência na F13-13); `@here` marca todos como `@everyone` (só a notificação da F13-13 distingue online). Próximo passo: F13-10, F13-12, F13-13.

### 2026-10-27 — F13-11, DM na API — Claude
Branch `task/F13-11-dm-api`, a partir da `task/F13-07-mensagens-ricas` a53f7f3. Sem migração nova: a 0011 já tinha `dm_channels`, `dm_members` e `user_blocks`. `rooms/dms.ts`: `POST /dms` com uma pessoa abre ou devolve a DM 1:1 por `direct_key` (201 nova, 200 existente; corrida resolvida por `on conflict`), com 2 a 9 pessoas (ou com `name`) cria grupo; acima de 10 com quem cria é 409 `dm_full`. Só abre com conta ativa que divide servidor vivo (senão 404, sem revelar quem existe). `GET /dms`, `GET /dms/:id`, `members` (só o criador, idempotente, quem saiu volta), `leave` (só grupo; se o criador sai, o membro mais antigo herda), `rename` (só o criador). Bloqueio: `POST /users/:id/block` `{ blocked }` e `GET /blocks` (só quem eu bloqueei); bloqueio em qualquer sentido impede abrir DM e incluir em grupo e deixa a 1:1 existente só leitura (403 `blocked` para enviar, editar, reagir e digitar; `readOnly` na DM). Um terceiro ainda pode pôr os dois no mesmo grupo. `messages.ts` reaproveitado com `dm_id` (parâmetro `kind`, `MessageView` com `roomId`/`dmId`): rotas `/dms/:id/messages`, `pins`, `messages/search`, `typing`; editar, remover, fixar e reagir pelas rotas `/messages/:id`. Na DM qualquer membro fixa e só o autor remove; dono, moderador e admin recebem 404. SSE: público por `dm_members` ativos; eventos `dm.created` e `dm.updated` (novo, também no bloqueio e para quem sai). Rotas em `allowed_call` e `instancePath`.
Windows 11: `pnpm typecheck`, `pnpm lint`, `prettier --check .`, `pnpm test` (scripts 27, shared 58, media 77, server 101 com o novo `test/dms.test.ts`, desktop 32) e `cargo test session` (9) passaram.
Riscos: sem UI (F13-12); o cliente da sala ignora eventos de DM porque o parser exige `roomId`; mensagens antigas ficam visíveis para quem é readicionado ao grupo. Próximo passo: F13-12, DM na UI.

### 2026-10-27 — F13-07, markdown, reações, fixadas e busca — Claude
Branch `task/F13-07-mensagens-ricas`, a partir da `task/F13-06-ui-texto` 16572cd. API: reações (`POST /messages/:id/reactions` com `{ emoji, on }`, só emoji Unicode, uma por pessoa e emoji, até 20 tipos por mensagem, 20 por 10 s; o `MessageView` traz `reactions` com quem reagiu e o evento é `message.updated`) e `?around=<id>` (a mensagem entre até 25 mais antigas e 25 mais novas, com `hasNewer`). Rotas nas listas do Rust e do shared. Rust: `open_chat_link` abre só http/https sem credenciais no navegador do sistema. Cliente: `chat-markdown.ts` (subconjunto do Discord numa árvore; link só http/https; profundidade limitada) e `Markdown.tsx` (elementos React, spoiler, aviso com o domínio antes de abrir), reações com seletor rápido, fixar e painel de fixadas, painel de busca, pular para mensagem (também pela resposta) com janela no passado e "Ver mensagens mais recentes".
Windows 11: `pnpm typecheck`, `pnpm lint`, `pnpm test` (shared 58, media 77, server 96, desktop 32, scripts 27), `cargo test` (28) e builds desktop e web passaram. O build do desktop pegou `markdown.ts` e `Markdown.tsx` colidindo no Windows e `.at()` fora do `lib`; parser renomeado para `chat-markdown.ts`. Web local: markdown com `<script>`, `javascript:` e `onerror` como texto, reação pela tela e da outra conta ao vivo ("🎉 2"), aviso do link com o domínio (cancelado), fixar e painel de fixadas, busca e pulo com destaque.
Riscos: não visto no `.exe` (link pelo navegador do sistema, fluxo nativo); seletor só com 20 emojis rápidos; prévia das fixadas e da busca mostra o markdown cru. Próximo passo: F13-08, F13-09, F13-10 e F13-11.

### 2026-10-27 — F13-06, tela da sala de texto — Claude
Branch `task/F13-06-ui-texto`, a partir da `task/F13-05-ponte-sse` da9c10f. Shared: `RoomSummary.channel`, `chat.ts` (parser, mesclagem por id numérico, quem edita e remove, corpo enviável), `userId` no snapshot, `createRoom` com canal e chamadas de mensagem no modelo; a checagem de caminhos da instância passa as rotas de mensagem só com `?before=`/`?after=`. Desktop: `TextRoom.tsx` sobre a área da chamada (a chamada continua por baixo), histórico ao rolar, envio com Enter, resposta, edição (também pela seta para cima), remoção com confirmação, "digitando…" e texto sempre como texto; `#` na lista, canal Voz/Texto ao criar sala, um feed SSE por sessão ligado por hub, stub no build web.
Windows 11: `pnpm typecheck`, `pnpm lint`, `pnpm test` (shared 58, media 77, server 94, desktop 28, scripts 27) e builds desktop e web passaram. Na web local (API PGlite em 3020 servindo `dist-web`): sala aberta, mensagem com `<b>` mostrada literal, mensagem da segunda conta enviada pela API chegou ao vivo com resposta e duas linhas, "Ana está digitando…" apareceu, edição e remoção pela tela, layout em 375 px. A primeira tentativa achou a checagem de caminhos do shared barrando as rotas novas; corrigida e testada.
Riscos: não visto no `.exe` (fluxo nativo) nem com duas pessoas em dois aparelhos; sem markdown, menções, anexos, não lidas e notificação (F13-07 a F13-13). Próximo passo: F13-07, F13-08, F13-09 e F13-11.

### 2026-10-27 — F13-05, ponte do fluxo SSE — Claude
Branch `task/F13-05-ponte-sse`, a partir da `task/F13-04-sse` 92703a9. Rust: `events.rs` com parser SSE (quebra entre pedaços, CRLF, comentários, várias linhas de `data`, linha acima de 1 MiB ou UTF-8 quebrado derruba o fluxo), `instance_events_open` com o token que o processo nativo guarda e `Last-Event-ID` só no formato da API, `instance_events_close`; um fluxo por vez, eventos para a página como `chat-event` e o fim como `chat-closed` com o status; 401 esquece o token. `allowed_call` passa as rotas de mensagem e aceita só `?before=`/`?after=` com id numérico. JS: `meeting/chat-events.ts` com o parser, o feed (guarda o último id, renova a sessão uma vez no 401, espera crescente até 30 s, 429 espera mais, `reset` pede recarga) e o transporte web por `fetch` com cookie e `x-openmeet-web`; `createDesktopChatTransport` e `renewDesktopSession` em `shell/native.ts`.
Windows 11: `cargo test` (27, quatro novos do parser e rotas novas no teste de `allowed_call`), `pnpm typecheck`, `pnpm lint`, testes do desktop (28, novo `test/chat-events.test.mjs`) e build do desktop passaram. `cargo fmt` não está instalado nesta máquina.
Riscos: o fluxo nativo não foi aberto contra uma API de verdade nem no `.exe`; nenhuma tela usa o feed ainda. Próximo passo: F13-06, UI base.

### 2026-10-27 — F13-04, fluxo SSE — Claude
Branch `task/F13-04-sse`, a partir da `task/F13-03-api-mensagens` 3f63b24. `rooms/events.ts`: hub em memória com id `<época>-<seq>`, reposição dos últimos 2000 eventos por `Last-Event-ID` (época diferente ou buraco grande manda `reset`), público calculado na hora a partir dos membros ativos do servidor, 5 fluxos por conta, keep-alive de 25 s que também confere sessão e conta e fecha o que morreu. `GET /api/v1/events` (hijack, `text/event-stream`, `x-accel-buffering: no`), `POST /rooms/:id/typing` (sinal sem número, 1 a cada 2 s, não vai para quem digita). Criar, editar, remover e fixar publicam o evento sem as flags que dependem de quem vê. Os fluxos fecham no `preClose`.
Windows 11: `pnpm typecheck`, `pnpm lint` e testes do servidor (94, novo `test/events.test.ts` com conexão HTTP real: público, membro removido, reposição, reset, 401, 429, digitando e sessão revogada) passaram.
Riscos: logout só fecha o fluxo no keep-alive seguinte (até 25 s); não testado atrás do Traefik/Coolify, que pode bufferizar; um nó só. Próximo passo: F13-05, ponte Rust.

### 2026-10-27 — F13-03, API de mensagens das salas — Claude
Branch `task/F13-03-api-mensagens`, a partir da `task/F13-02-schema-mensagens` 0524f0f. Sala ganha `channel` na criação e nas listas (texto só `persistent`); `join` em sala de texto responde 409. `rooms/messages.ts`: listar com cursor (`before`, `after`, 50/100 por página), enviar com resposta, editar (só o autor), remover (autor, dono ou moderador; apaga corpo, anexos, reações e menções), fixar e listar fixadas (dono e moderador), busca `simple` por `POST .../messages/search` para o texto não ir parar na URL nem no log. Corpo: até 4000 caracteres, CRLF vira LF, controles e bidi recusados. Limite de 10 envios/edições e 10 buscas por 10 s por conta.
Windows 11: `pnpm typecheck`, `pnpm lint`, testes do servidor (90, novo `test/messages.test.ts` com permissão, sala de voz, sala removida, membro removido, validação, cursor, edição, remoção, fixar, busca, 429 e corpo fora dos logs) e testes do desktop (22) passaram.
Riscos: ainda sem entrega em tempo real (F13-04) nem cliente; menções, reações e anexos chegam nas F13-07 a F13-09. Próximo passo: F13-04, SSE.

### 2026-10-27 — F13-02, schema de mensagens — Claude
Branch `task/F13-02-schema-mensagens`, a partir da `main` 7593247. F13-01 na mesma branch: ADR 0024 aceito pelo usuário (salas de texto, DM, emoji próprio, anexos, SSE, retenção para sempre), SPEC item 23, item 17 e out of scope ajustados, F13 no PLAN e `plans/phase-13-salas-de-texto.md`. Migração `0011_text_rooms.sql`: `rooms.channel` (sala de texto só `persistent`), `dm_channels`/`dm_members` (1:1 única por `direct_key`), `messages` com sala xor DM e corpo vazio ao remover, menções, reações (Unicode ou `custom:<id>`), anexos com teto de 25 MiB, `server_emojis` com nome único entre ativos, bloqueios, leituras e preferências de notificação. Schema Drizzle espelha tudo.
Windows 11: `pnpm typecheck`, `pnpm lint` e testes do servidor (85, novo teste das restrições da 0011) passaram. O teste achou um check que aceitava DM 1:1 sem `direct_key`; corrigido. `pnpm format:check` acusa só `.claude/launch.json` e os caches `.impeccable`, preexistentes.
Riscos: migração não aplicada em implantação real; GIN de busca e índices sem medição de carga. Próximo passo: F13-03, API de mensagens das salas.


### 2026-10-27 — F04-13, remover salas e servidores — Claude
Branch `task/F04-13-remover-salas-servidores`, a partir da `main` 95ba845. Pedido do usuário: opção de remover salas e servidores. ADR 0023 (proposto): remoção lógica com `deleted_at` (migração `0010_soft_delete.sql`, slug único só entre salas ativas). `deleteRoom`/`deleteServer` no service, rotas `POST .../delete`, métodos no modelo compartilhado, lixeira na lista de salas e seção no modal do servidor, com confirmação. Todas as consultas de sala/servidor filtram `deleted_at is null`.
Comandos (Windows 11, 2026-10-27): `pnpm typecheck`, `npx eslint .`, `pnpm test` e `cargo test` em `src-tauri` — todos passaram; novo `apps/server/test/delete.test.ts` cobre permissão, ocultação, slug reaproveitado, convite revogado e nova tentativa após falha do SFU. Na web local (API PGlite com SFU falso, portas 3012/1430): sala e servidor removidos pela interface, `closeRoom` chamado para cada sala.
Riscos: não testado com LiveKit real nem no `.exe`; não há restauração pela interface. Próximo passo: aceite do ADR 0023 e teste com pessoas numa sala que é removida.

### 2026-10-27 — F04-12, configurações globais — Claude
Branch `task/F04-12-ajustes-globais`, a partir da `main` 5e17aa5. Pedido do usuário: ajustes da chamada grandes demais. Saída, câmera, blur, atualizar dispositivos e diagnóstico foram para Configurações, que passa a existir também na web; a página quebra em uma coluna pela própria largura (container query). Escolha de dispositivo salva no aparelho e aplicada ao conectar; fora da chamada a lista vem de `enumerateDevices`.
Windows 11: `pnpm typecheck`, `pnpm lint`, testes (shared 53, media 77, server 82, desktop 22), builds desktop e web e prettier nos arquivos tocados passaram. Um teste do servidor falhou na primeira rodada paralela e passou ao repetir, sem mudança no servidor. Configurações vista no navegador com API local, sem erro no console; o navegador do teste não listou aparelhos (sem permissão). Não vista numa chamada nem no `.exe`.

### 2026-10-26 — F07-09, release 0.2.5 — Claude
Branch `main`, após o merge da F04-11. Versão 0.2.4 → 0.2.5 nos quatro arquivos, por pedido do usuário, com o rádio da sala. Push da `main` e tag `v0.2.5` para o workflow de release.

### 2026-10-26 — F04-11, rádio da sala — Claude
Branch `task/F04-11-radio`, a partir da `main` 41b70e5 (ADR 0022 aceito pelo usuário). `radio.ts` captura a entrada pelo `deviceId` exato, sem eco, ruído nem ganho automático, estéreo, e publica como `screen_share_audio` com nome `openmeet-radio`, preset `musicHighQualityStereo`, sem DTX nem RED. A sessão separa rádio e áudio do PC pelo nome, desliga um ao ligar o outro, republica o rádio quando parar a tela o derruba e esquece o rádio ao desconectar. Card `radio` com volume e mute locais; ensurdecer também o cala.
Windows 11: `pnpm test` (shared 53, media 77, server 82, desktop 22), `pnpm typecheck`, `pnpm lint`, builds desktop e web passaram. `pnpm format:check` acusa só `apps/desktop/.impeccable/hook.cache.json`, preexistente. Nenhum rádio foi ouvido; o LiveKit real ainda precisa aceitar a faixa nomeada ao lado de um compartilhamento.

### 2026-10-26 — F04-11, desenho do rádio — Claude
Branch `main`, só documentação. Pedido do usuário: bot de música na sala. Spotify (DRM, sem API de áudio) e retransmissão do YouTube (termos) ficaram fora; o usuário trocou por transmitir um canal de áudio do próprio PC. ADR 0022 proposto, item 22 e RF-26 na SPEC, F04-11 `PENDING` no PLAN e escopo/testes em `plans/phase-04-meeting-ui.md`. Faixa `screen_share_audio` com nome `openmeet-radio`, já coberta pelo grant; falta provar no LiveKit real. Nenhum código nem teste executado.
Release 0.2.4: run 40443440366 concluída com sucesso; GitHub Release `v0.2.4` com `OpenMeet_0.2.4_x64-setup.exe`, `.sig`, `latest.json` e `SHA256SUMS`.

### 2026-10-26 — F07-08, release 0.2.4 — Claude
Branch `main`. Versão 0.2.3 → 0.2.4 nos quatro arquivos, por pedido do usuário, com efeitos de voz (F04-09) e biblioteca de sons (F04-10). Push da `main` e tag `v0.2.4` para o workflow de release; primeira atualização N → N+1 pelo updater. A API com a migration 0009 só entra em produção quando o deploy da instância rodar.

### 2026-10-26 — F04-10, biblioteca de sons — Claude
Branch `task/F04-10-biblioteca-de-sons`, a partir da `main` df48aa1 (commits d7567ca API, fe45881 ponte/mídia e o da UI). Shared valida e gera o WAV canônico (PCM 16 bits mono 24 kHz, até 20 s). Migration 0009 cria `sounds` e `server_sounds`; rotas listam, enviam (limite de 20 envios por conta a cada 10 min, `bodyLimit` próprio), leem, importam (só o dono do som, membro do destino), tiram (dono do som, dono ou moderador), renomeiam e apagam (só o dono). Rust ganhou as rotas na lista fechada e `instance_sound`, que só devolve o WAV canônico. Mídia: portão de voz e barramento de sons depois do ganho; com mic mutado, `playSound` fecha a voz, desmuta, toca e muta de novo antes de reabrir a voz; o usuário mutar durante o som para o som.
Windows 11: `pnpm test` (shared 53, media 70, server 82, desktop 22), `pnpm typecheck`, `pnpm lint`, builds desktop e web e `cargo test --lib` (23) passaram. `pnpm format:check` acusa só `apps/desktop/.impeccable/hook.cache.json`, preexistente. Nenhum som foi ouvido; a migration não rodou fora do PGlite e o painel não foi visto numa chamada. Riscos: crescimento do Postgres sem teto de quantidade, eco do som no alto-falante, e o botão do mic aparecendo ligado durante o som mutado.

### 2026-10-26 — F04-10, desenho do painel de sons — Claude
Branch `main`, só documentação. Pedido do usuário: biblioteca de sons por servidor, compartilhada pelos membros, importável pelo dono do som para outro servidor, ouvida pela sala inteira mesmo mutado. ADR 0021 proposto, item 21 e RF-25 na SPEC, F04-10 `PENDING` no PLAN e escopo/testes em `plans/phase-04-meeting-ui.md`. Primeira versão (sons só no aparelho, 12 sons, 1 MB, 10 s) trocada no mesmo dia a pedido do usuário. Sem limite de quantidade; 20 s em WAV PCM 16 bits mono 24 kHz dão teto de ~940 KB por som, e o upload tem limite por tempo. Nenhum código nem teste executado. ADR 0021 aceito pelo usuário no mesmo dia; F04-10 passa a `READY`.

### 2026-10-26 — F04-09, efeitos de voz — Claude
Branch `task/F04-09-efeitos-de-voz`, a partir da `main` b19a338. `voice-effects.ts` monta Robô (modulação em anel), Rádio, Telefone, Eco, Caverna (impulso fixo) e, por `AudioWorklet`, Grave, Esquilo e Monstro. `InputGain` passa a ligar fonte → efeito → ganho, troca o efeito sem trocar a faixa publicada, carrega o worklet uma vez por contexto e cai para "Sem efeito" se o módulo falhar. Monitor local liga o ganho ao `destination`. Sessão: `voiceEffects`, `voiceEffect`, `voiceMonitor`, reset ao desconectar. CSP intacta: worklet em `public/media`, servido por `'self'`.
Windows 11: `pnpm test` (shared 49, media 66, server 78, desktop 22), `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:web` passaram; `pitch-shift-worklet.js` presente em `dist` e `dist-web`. `pnpm format:check` acusa só `apps/desktop/.impeccable/hook.cache.json`, que já falhava antes desta branch. Teste do worklet com tom sintético: 440 Hz vira ~704/330/264 Hz dentro de 8%. Nenhum efeito foi ouvido com microfone real; UI não inspecionada numa reunião. Riscos: leve trêmulo nos efeitos de pitch (bandas laterais do crossfade) e microfonia se "Ouvir minha voz" for usado sem fone.

### 2026-10-26 — F04-09, desenho dos efeitos de voz — Claude
Branch `main`, só documentação. Pedido do usuário: painel de efeitos de voz ouvidos pela sala. ADR 0020 proposto, item 20 e RF-24 na SPEC, F04-09 `PENDING` no PLAN e escopo/testes em `plans/phase-04-meeting-ui.md`. Efeito entra no mesmo processor do `InputGain`, depois do cancelamento de eco; pitch por `AudioWorklet` próprio servido por `'self'`, sem mudar CSP. Nenhum código nem teste executado. ADR 0020 aceito pelo usuário no mesmo dia; F04-09 passa a `READY`.

### 2026-10-26 — F07-07, release 0.2.3 — Claude
Branch `main`. Repo `dennerstorres/openmeet` tornado público pelo usuário após auditoria: gitleaks v8.21.2 via Docker em 93 commits de todas as branches, sem achados; busca manual só achou valores de teste e os domínios `openmeet`/`livekit.dennerstorres.dev`. Tag `v0.2.2` falhou (run 40339165942): `dtolnay/rust-toolchain` fixado por SHA sem `toolchain`, mesmo defeito da run da 0.2.0. Workflow passa `toolchain: 1.98.1` (igual ao `rust-toolchain.toml`). Versão 0.2.2 → 0.2.3 nos quatro arquivos, porque a 0.2.2 local já foi instalada. A tag `v0.2.2` ficou sem release. Quem tem build local precisa instalar a 0.2.3 uma vez; prova N → N+1 do ADR 0018 pendente.
Run 40339799398: instalador e assinatura gerados (SHA-256 `cc034966cf1878ca914b6709c75d570f3f09375bb580b7084371bb49a541d816`), mas o job `publish` falhou: `gh release create` sem checkout precisa de `--repo`. Release `v0.2.3` publicada à mão com os artefatos dessa run; workflow corrigido para as próximas.

### 2026-10-26 — F07-06, instalador 0.2.2 — Claude
Branch `main`. Versão 0.2.1 → 0.2.2 em `apps/desktop/package.json`, `src-tauri/Cargo.toml`, `Cargo.lock` e `tauri.conf.json`, por pedido do usuário. Reúne a intensidade do blur (F04-08) e ícone/avatar/perfil por servidor (F09-10, merge `95ec029`). O 0.2.1 local foi movido para `bundle/nsis/archive`.
Windows 11: após o merge da F09-10, `pnpm test` (scripts 27, shared 49, media 60, server 78, desktop 19), `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, builds desktop e web passaram; `cargo test --lib` (22) passou. `tauri build --bundles nsis` gerou `OpenMeet_0.2.2_x64-setup.exe`, 7.984.830 bytes, SHA-256 `4501849064d2d4adbcf9efe4df62dd3dc4a43735a889c3c966a5b4f1457a53c5`. Build local, sem assinatura do updater, sem tag, release ou deploy. Instalação e câmera real não testadas.

### 2026-10-25 — F04-08 — Claude
Branch / commit: `task/F04-08-intensidade-blur` (partindo da main 5b4b6f1) / `f9d4f01`, mesclado na `main` em `d3692a5`.
Arquivos alterados: `packages/media/src/video-background.ts`, `session.ts`, `index.ts`, `packages/media/test/video-background.test.ts`, `apps/desktop/src/meeting/MeetingApp.tsx`, `apps/desktop/src/poc/PocApp.tsx`, PLAN, plano da fase 04 e adendo do ADR 0016.
Decisão tomada: raio do blur ajustável 2–30 px (padrão 10), salvo em `localStorage`; mudança aplicada por `switchTo` no processor existente, sem republicar. CSP inalterada.
Comandos executados: `pnpm test`; `pnpm typecheck`; `pnpm lint`; `pnpm format:check`; `pnpm --filter ./apps/desktop build`; `pnpm --filter ./apps/desktop build:web`. Windows 11, 2026-10-25.
Resultados/artefatos: testes passaram (scripts 27, shared 45, media 60, server 73, desktop 19); typecheck, lint, formatação e os dois bundles passaram.
Testes manuais (máquina/rede): não executados; nenhuma câmera foi aberta.
Pendências e riscos: raio alto pode pesar em aparelho fraco; qualidade e FPS só com câmera real. F04-08 fica `WAITING_VALIDATION`.
Próxima tarefa: ligar o blur numa chamada, mover o slider e conferir no outro cliente que o vídeo segue sem queda.

### 2026-10-25 — F09-10, ícone, avatar e perfil por servidor — Claude
Branch `task/F09-10-imagens-perfil`, não commitado. ADR 0019 aceito pelo usuário. Migration `0008_images_profiles.sql`: tabela `images` (`bytea`, tipo, tamanho, lado, SHA-256, CHECKs de 256 KB e 512 px), `users.avatar_image_id`, `servers.icon_image_id`, `server_members.nickname` e `avatar_image_id`. `sniffImage` em `packages/shared` aceita só PNG (exige IEND), JPEG (exige SOF e FFD9) e WebP (tamanho RIFF exato, sem animação). Rotas: avatar da conta, ícone (só dono, auditado), perfil no servidor (só o próprio membro, apelido com a validação de nome da F10-01) e `GET /api/v1/images/:id` com `nosniff`, CSP `sandbox` e cache imutável; 10 envios por minuto por conta. Lista de membros, ocupação das salas e token LiveKit usam o nome efetivo. Remoção do servidor apaga apelido e avatar dali. Rust: `instance_image` só aceita id UUID e devolve bytes PNG/JPEG/WebP até 256 KB; três rotas novas na lista fechada. Web: `fetch` com cabeçalho web. As duas CSPs não mudaram. UI: ícone na barra, avatar em membros, ocupantes, cards e conta; modal Perfil (conta e servidor) e seção Ícone nas configurações do dono. O cliente corta e reduz para 256 px em WebP antes de enviar.
Comandos (Windows 11): `pnpm test` (scripts 27, shared 49, media 59, server 78, desktop 19), `pnpm typecheck`, `pnpm lint`, `pnpm --filter @openmeet/desktop build` e `build:web`, `cargo test` (22) — passaram. `pnpm format:check` só acusa `apps/desktop/.impeccable/hook.cache.json`, cache local fora do Git. `cargo fmt` e `clippy` não estão instalados nesta máquina.
Manual: web servida pela API com PGlite em memória e contas fictícias em `localhost:3010`. Ícone, avatar do servidor, perfil e troca do ícone por JPEG 800×500 (recortado para quadrado) vistos no Edge do preview. `.exe` e instância real não testados. Status `WAITING_VALIDATION`.

### 2026-10-25 — preparo para repositório público — Claude
Branch `main`. Updater (F07-05) mesclado. README atualizado (sem "privado", Releases existentes, updater). Menções ao Discord tiradas dos ADRs 0008/0009. Domínios da VPS e IDs do Coolify trocados por placeholders (`*.exemplo.com`, `<deploy>`, `<id-coolify>`) neste arquivo e na revisão F01-04; o histórico do Git ainda contém os valores antigos. Paleta escura trocada por tons próprios com leve verde, mesmo contraste (texto fraco 4,6:1 sobre o fundo principal). Tela inicial conferida no preview; salas e chamada não foram vistas com a paleta nova. `pnpm test`, `typecheck`, `lint`, `format:check` passaram.

### 2026-10-24 — licença Apache-2.0 — Claude
Branch `main`. Decisão do usuário: repositório inteiro open source, sem fins comerciais, antes de torná-lo público. `LICENSE` (texto oficial da Apache-2.0 via API do GitHub), `NOTICE`, campo `license` nos cinco `package.json` e no `Cargo.toml`, seção no README. Varredura do histórico antes de abrir: nenhum segredo real; ficam públicos os domínios de produção e o e-mail dos commits.

### 2026-10-24 — F07-05, atualização automática — Claude
Branch `task/F07-05-updater`. `tauri-plugin-updater` 2.14.0 registrado no Rust; a página só ganhou `update_check` e `update_install` (`src-tauri/src/updater.rs`). O install recusa reunião ao vivo (`shell_tracks` marca o estado) e só instala o update achado no último check. Aviso fixo no canto (`UpdateNotice`) checa ao abrir e a cada 6 h. Chave pública no `tauri.conf.json`; o endpoint entra só na build da release a partir de `GITHUB_REPOSITORY`. O workflow assina, gera `.sig` e `latest.json` (`scripts/updater-manifest.mjs`) e recusa tag diferente da versão.
Chave gerada em `~/.tauri/openmeet-updater.key` com senha em `~/.tauri/openmeet-updater.password`, fora do repo. Falta guardar cópia offline e criar os secrets `TAURI_SIGNING_PRIVATE_KEY` e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
Comandos: `pnpm test` (scripts 27, shared 45, media 59, server 73, desktop 19), `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `cargo test --lib` (21) — passaram. `tauri build --bundles nsis` com `createUpdaterArtifacts` e a chave gerou `OpenMeet_0.2.1_x64-setup.exe.sig` e o manifesto validou. Essa build sobrescreveu o `OpenMeet_0.2.1_x64-setup.exe` registrado em 2026-10-23 (SHA-256 `3ff5928f…`).
Bloqueio: o repositório é privado, e o updater não baixa asset de release privada sem token; token embutido no app está fora de cogitação. Prova do ADR 0018 (N → N+1, assinatura trocada, downgrade, chamada ao vivo) não executada. Status `WAITING_VALIDATION`.

### 2026-10-24 — ADR 0018, atualização automática — Claude
Proposta em `docs/adr/0018-atualizacao-automatica.md`: `tauri-plugin-updater` com `latest.json` na GitHub Release, chave de assinatura só no secret do Actions e cópia offline, checagem no Rust com dois comandos próprios, instalação apenas com confirmação e fora de chamada. Substitui o veto ao updater da revisão de 2026-10-19 se aceito. PLAN ganhou F07-05 `PENDING`. Sem código, sem testes.

### 2026-10-24 — fix: saída Bluetooth Hands-Free com outro microfone — Claude
Branch `main`, não commitado. Sintoma relatado: fone Bluetooth como saída e microfone na P2 deixa o fone mudo; só funciona com o Bluetooth nos dois. Hipótese (não confirmada, fone indisponível): o Windows expõe saída Estéreo e saída Hands-Free, e a Hands-Free só toca com o microfone do fone aberto. Novo `packages/media/src/bluetooth-output.ts`: se a saída escolhida é Hands-Free e o microfone ativo não é do mesmo fone (groupId ou nome), a chamada toca na saída Estéreo irmã; volta à Hands-Free se o microfone do fone for escolhido. A lista marca a Hands-Free com "só com o microfone do fone". Sessão reavalia a saída ao trocar microfone e ao ligá-lo.
Comandos: `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm --filter @openmeet/desktop build` — todos passaram (Windows 11). 7 testes novos em `packages/media/test/bluetooth-output.test.ts`.
Testes manuais: não executados. Status `WAITING_VALIDATION`: validar segunda-feira no PC do trabalho com o fone Bluetooth + mic P2, conferindo os nomes reais das saídas no Windows.

### 2026-10-23 — F09-09, instalador regenerado — Claude
Commit `d6f3a09`, versão mantida 0.2.1. `tauri build --bundles nsis` (com `~/.cargo/bin` no PATH) gerou `OpenMeet_0.2.1_x64-setup.exe`, 7.334.865 bytes, SHA-256 `3ff5928f3fd49bac9df09a4ce6130f1defb7246436abe42dc6374a25458f4e03`. O 0.2.1 anterior foi movido para `bundle/nsis/archive`. Sem assinatura, sem instalação manual, sem release.

### 2026-10-23 — F09-09, navegação de servidor e UTF-8 — Codex
Branch `main`, alteração ainda não commitada neste registro. A coluna esquerda agora contém as salas e o botão de criar sala no cabeçalho. Membros foram movidos para painel direito recolhível, com drawer no web móvel. O modal Adicionar servidor reúne criação e entrada por convite. Configurações do servidor reúne geração/cópia de convite e, para o dono, política de invisibilidade. Permissões existentes foram preservadas.

A ponte nativa deixou de converter respostas JSON primeiro para texto e passa a desserializar os bytes UTF-8 diretamente. Teste Rust cobre `João Ação` por escape JSON e `Gustavo Pavão` em UTF-8 real. Isso corrige a camada de transporte; se um registro já contiver o caractere substituto `�` no banco, seu texto original não pode ser inferido automaticamente.

Windows/PowerShell, 2026-10-23: desktop 16 PASS; sessão Rust 7 PASS; typecheck desktop, lint e builds desktop/web PASS. `artifacts/mobile/check-layout.mjs` PASS em 320×568, 390×844, 844×390, 768×1024 e 1280×800, sem overflow horizontal ou dock cortado. Inspeção das capturas confirmou a lista com `João Ação`/`Gustavo Pavão`, o modal Adicionar servidor e as configurações de convite/privacidade. Fechamento (Claude, mesma data): `pnpm test`, `typecheck`, `lint`, `format:check` e `git diff --check` PASS; `cargo test` 19 PASS; `cargo fmt --check` não rodou (rustfmt ausente no toolchain 1.98.1). Falta teste no `.exe` com a instância real; F09-09 fica `WAITING_VALIDATION`.

### 2026-10-23 — F07-04, instalador 0.2.1 — Codex
Branch `main`. Integração por fast-forward dos commits `3944cc2`, `e8ef5ce` e `8d464de`; versão atualizada de 0.2.0 para 0.2.1 em `apps/desktop/package.json`, `src-tauri/Cargo.toml`, `Cargo.lock` e `tauri.conf.json`. A entrega reúne configurações de atalhos, fechamento externo dos menus, blur local da câmera e presença dos membros do servidor com a migration 0007. Autorização explícita do usuário para gerar o `.exe`, commitar e enviar a `main`.

Windows/PowerShell, 2026-10-23: `pnpm test` PASS (24 scripts + 45 shared + 52 media + 73 server + 16 desktop = 210 testes); `cargo test` PASS (18); `pnpm typecheck`, `pnpm lint`, `pnpm format:check` e `git diff --check` PASS. `pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou `OpenMeet_0.2.1_x64-setup.exe`, 7.335.407 bytes. SHA-256: `c2d811d2f2423869f5aea472d6cdba1f36082db359238b4a028d7f15b6ec0b0c`. O instalador 0.2.0 foi movido para `bundle/nsis/archive` antes de regenerar o `SHA256SUMS`; bundles não são versionados.

O instalador continua sem assinatura e sem instalação manual nesta execução. Blur com câmera real, estados de presença entre dois clientes e migration na implantação real continuam `WAITING_VALIDATION`. Nenhuma tag, GitHub Release ou deploy público faz parte desta entrega.

### 2026-10-23 — F04-06, blur de fundo — Codex
Branch `codex/F04-05-settings-menu`, continuação isolada após `3944cc2`. Blur moderado opcional usa `@livekit/track-processors` 0.8.2 e MediaPipe no cliente antes da publicação; runtime Wasm, modelo e aviso Apache-2.0 entram no bundle, sem CDN em execução. A opção fica nos ajustes de câmera, detecta incompatibilidade, mantém a preferência com câmera desligada e reaplica numa nova track. O usuário autorizou `script-src 'self' 'wasm-unsafe-eval'` para desktop/web; `unsafe-eval` de JavaScript segue proibido.

Windows/PowerShell, 2026-10-23: mídia 52 PASS, desktop 16 PASS; typecheck de mídia/desktop, builds desktop/web, lint e `git diff --check` PASS. Os assets adicionam cerca de 19,4 MB a cada bundle; o JS sobe para cerca de 994 kB e mantém o aviso de chunk acima de 500 kB. Sem câmera real nesta execução: qualidade, FPS, consumo, WebView2 e celular continuam `WAITING_VALIDATION`.

### 2026-10-23 — configurações de atalhos e fechamento dos menus — Codex
Continuação de F04-05. O consentimento de atalhos globais foi removido da área principal e colocado em uma página de Configurações acessível pelo menu da conta no desktop. Os menus de conta e de dispositivos/diagnóstico agora fecham em `pointerdown` fora de seus limites; ações internas continuam disponíveis e o botão Configurações fecha o menu antes de abrir a página. A página se adapta abaixo de 900 px. O alvo web não expõe a página nem inclui o shell nativo.

Windows/PowerShell, 2026-10-23: `pnpm --filter @openmeet/desktop test` PASS (16), `pnpm --filter @openmeet/desktop typecheck`, `pnpm --filter @openmeet/desktop build:web`, `pnpm lint` e `git diff --check` PASS. O build mantém apenas o aviso conhecido de chunk acima de 500 kB. Falta inspeção manual na janela Tauri; F04-05 continua `WAITING_VALIDATION`.

### 2026-10-23 — release 0.2.0 e deploy — Codex
Branch `codex/F12-08-web-mobile`, base `86e5ab5`. Versão atualizada de 0.1.0 para 0.2.0 em `apps/desktop/package.json`, `src-tauri/Cargo.toml`, `Cargo.lock` e `tauri.conf.json`. A entrega reúne F04-05 e F12-08, sem migration de banco. Autorização explícita do usuário para deploy e novo `.exe`.

Windows/PowerShell, 2026-10-23: `pnpm test` PASS (24 workspace/scripts + 43 shared + 50 media + 72 server + 16 desktop = 205 testes); `pnpm typecheck`, `pnpm lint`, `pnpm format:check` e `git diff --check` PASS. O primeiro bundle compilou o binário, mas o Tauri recusou recriar o `NSIS.exe` no cache com erro 4395 de ponto de nova análise. O executável antigo do cache foi movido para `.old-20261023`, sem apagar; a repetição terminou. `pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou `OpenMeet_0.2.0_x64-setup.exe`, 2.306.616 bytes. SHA-256: `438210afacc9e6ae9b37271b9788d26cae7b288fe2e194f47c6ca9143fdb2fa9`. O instalador antigo 0.1.0 foi movido para `bundle/nsis/archive` antes de regenerar o `SHA256SUMS`; não é arquivo versionado.

Commit `96d206e` integrado por fast-forward em `main` e enviado com a tag `v0.2.0`. O GitHub Actions recusou iniciar o job por limite de orçamento da conta, sem executar etapas; a release foi publicada manualmente a partir do bundle local com o instalador e `SHA256SUMS`. Download independente do asset publicado confirmou 2.306.616 bytes e SHA-256 `438210afacc9e6ae9b37271b9788d26cae7b288fe2e194f47c6ca9143fdb2fa9`.

Coolify, aplicação `openmeet-api`: deploy manual do commit `96d206e`, status Success em 02m11s. Em 2026-10-23, `https://meet.exemplo.com/` respondeu 200 com o bundle web novo e `https://meet.exemplo.com/health/ready` respondeu 200, banco `ok`. F07-03 passa a `WAITING_VALIDATION`: o instalador segue sem assinatura; faltam instalar a 0.2.0 e executar as provas físicas de mídia, kick e mobile.

### 2026-10-23 — F12-08, responsividade web — Codex
Branch `codex/F12-08-web-mobile`, base `86e5ab5`; alterações locais F04-05 preservadas, sem commit/deploy. Pedido do usuário amplia ADR0014/SPEC somente para adaptação visual da web móvel. Abaixo de 900px, navegação alterna Salas/Chamada sem desmontar mídia; entrar mostra chamada e sair mostra salas. Lista de servidores horizontal, salas roláveis, alvos de toque de 44px, inputs 16px, altura dinâmica e safe areas. Menus de conta/dispositivos cabem na viewport e ajustes têm botão Fechar. Cards revelam controles sem hover; paisagem usa participantes em coluna ao lado do destaque. Regras principais limitadas a web-shell/web-auth. Layout desktop preservado.

Windows/PowerShell, 2026-10-23: `pnpm --filter @openmeet/desktop typecheck`, `pnpm lint`, `pnpm --filter @openmeet/desktop build`, `pnpm --filter @openmeet/desktop build:web`, `pnpm --filter @openmeet/desktop test` (16 PASS), `git diff --check` PASS. Aviso existente de chunks >500 kB permanece.

`pnpm --filter @openmeet/desktop exec vite --mode web --host 127.0.0.1` e `node artifacts/mobile/check-layout.mjs`: Edge headless 155, toque emulado, viewports 320x568, 390x844, 844x390, 768x1024, 1280x800. Largura do documento igual à viewport em todos; dock e menus dentro dos limites. Login, lista longa de salas, cinco cards, Grade, tela cheia, fechar ajustes e Salas/Voltar à chamada verificados. Screenshots em artifacts/mobile. Fixture intercepta API e conexão de mídia SOMENTE no browser de teste: não envia credenciais reais, não toca SFU e não prova áudio/vídeo. Primeira tentativa falhou pelo formato do token fictício; fixture corrigida, repetição passou.

Status WAITING_VALIDATION. Pendências: celular físico Android/iOS, teclado virtual, barras/notch reais, mídia e revisão independente. Sem deploy ou instalador. Próximo passo: publicar quando solicitado e testar no aparelho do usuário em retrato/paisagem, abrir menus, trocar salas durante chamada e digitar no login/convite.

### 2026-10-23 — F04-05, ajustes, kick e volume de entrada — Codex
Branch `codex/F04-05-controles-sala`, base `86e5ab5`, alterações locais sem commit. Pedido explícito do usuário executado sequencialmente por Codex. Ícone de sol substituído por sliders nos dois menus. Sidebar oferece desconectar da sala com confirmação. Endpoint novo POST participants/:userId/kick preserva membership, exige admin membro/dono/moderador, protege dono e a própria conta e revoga tokens anteriores através do adapter existente. Join e corte serializados pelas travas de sala/membro. ADR 0015 registra decisão e limitações; revisão independente pendente.

Volume de entrada 0–200% com GainNode no processor LiveKit, 100% padrão e duração nesta janela. SDK instalado exige atribuir AudioContext antes de setProcessor; implementação cria tracks via participante, conecta processor e só então publica. Falha de publicação encerra captura. Troca de dispositivo reinicia grafo; destruição libera saída sem fechar contexto do SDK. Não altera áudio da tela nem volume remoto.

Validação em Windows/PowerShell em 2026-10-23: `pnpm --filter @openmeet/media test` 50 PASS; `pnpm --filter @openmeet/shared test` 43 PASS; `pnpm --filter @openmeet/desktop test` 16 PASS; em apps/server, `pnpm exec tsx --test test/media-cut.test.ts` 4 PASS (PGlite e SFU falso, só contrato/RBAC). `C:/Users/Administrador/.cargo/bin/cargo.exe test session::tests --lib` em src-tauri: 6 PASS. Cargo inicialmente não encontrado no PATH, resolvido pelo caminho absoluto. Typecheck inicial detectou exactOptionalPropertyTypes, corrigido sem relaxar tipagem. Build desktop/web com aviso de chunk >500 kB. Resultado final dos checks registrado abaixo.

Checks finais: `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm --filter @openmeet/desktop build:web` e `git diff --check` PASS. Suites acima totalizam 119 testes PASS; shared repetido após adicionar o caso de allowlist do kick, 43 PASS. Build mantém apenas o aviso de tamanho de chunk.

Riscos e próximos passos: operação mantém transação durante RPC do SFU; queda entre efeito externo e commit pode exigir repetição. A ação permite novo ingresso, não é banimento. Revogação real do token, captura/ganho ouvido no outro PC, troca de dispositivo, inspeção visual e instalador não verificados nesta sessão. Sem deploy, sem instalador novo e sem aprovação final dos gates. F04-05 fica WAITING_VALIDATION; seguir roteiro em plans/phase-04-meeting-ui.md e obter revisão independente.

### 2026-10-22 — prova do `.exe` entre duas cidades — operador, registro Claude
Relato do operador. Dois Windows em cidades e redes diferentes, ambos com o instalador do `.exe` apontado para `meet.exemplo.com`. A conta `walkyr` (participante) foi criada por `POST /api/v1/admin/users`, rodado pelo operador no PowerShell; a primeira tentativa deu `weak_password` (a senha precisa ter de 12 a 128 caracteres). O convidado entrou no servidor pelo convite e os dois ficaram na mesma sala por quase 1 hora. Microfone, webcam e compartilhamento de tela funcionaram sem travar e sem cortes na voz. A sessão passou de 15 min sem cair, o que confirma no instalador a renovação do access token (complemento da F10-18). Não informado: ensurdecer, reconexão depois de queda de rede, áudio do PC no compartilhamento, versões do WebView2 e diagnóstico exportado. As senhas do admin e do convidado passaram pelo chat e pelo terminal durante o teste; o operador vai trocá-las.

### 2026-10-20 — instância da VPS em `meet.exemplo.com` — Claude
Coolify, app `openmeet-api`, a pedido do operador. O DNS já cobre `*.exemplo.com`. As labels manuais tinham o host em três pontos (as duas regras `Host()` do Traefik, HTTP e HTTPS, e mais uma); troquei as três de `api.exemplo.com` para `meet.exemplo.com` com o substituir do editor, sem reescrever a label do segredo do proxy. `API_DOMAIN` passou para `meet.exemplo.com` e fiz um novo deploy. Depois dele, `https://meet.exemplo.com/` serve o cliente web com a CSP, `/api/v1/instance` responde 200, login com senha errada dá 401 `invalid_credentials` (o middleware `openmeet-proxy` continua no roteador HTTPS) e refresh web sem sessão dá 401. O endereço antigo responde 503. O retorno do Google, quando houver chaves, passa a `https://meet.exemplo.com/api/v1/auth/google/callback`. Os `.exe` instalados ficam presos ao endereço antigo; o operador vai reinstalá-los e informar a instância nova. Convites enviados com o host antigo não abrem mais.

### 2026-10-20 — VPS com o cliente web (F12) — Claude
Coolify, app `openmeet-api`, a pedido do operador. O push do `main` não dispara deploy sozinho: deploy manual no commit `e76e35f`. Depois dele, `https://api.exemplo.com/` serve o `index.html` com `no-store` e a CSP do ADR 0014 (`connect-src 'self' wss://livekit.exemplo.com`), `nosniff` e `DENY`; o asset com hash vem `immutable`; `/api/v1/nada` segue 404 JSON; `/convite/:code` mostra "Abrir no navegador"; login web de outra origem dá 403. O refresh da própria página também dava 403 `origin_rejected`: o app não tinha `API_DOMAIN`. Criei `API_DOMAIN=api.exemplo.com` (build e runtime) e fiz outro deploy; agora o refresh sem sessão responde 401 e a página não tem erro de CSP. `API_DOMAIN` também fixa o retorno do Google em `https://api.exemplo.com/api/v1/auth/google/callback`, sem efeito enquanto as chaves do Google não existem. Não feito: login real e o roteiro W01–W14 (F12-07 segue `WAITING_VALIDATION`).

### 2026-10-19 — renovação do access token no `.exe` (complemento da F10-18) — Claude
Branch `task/F10-18-renovacao`, sobre o `main` com a F12. Risco anotado na F12-03: o access token de 15 min do processo nativo não era renovado e o primeiro 401 derrubava a sessão. `apps/desktop/src/shell/renew.ts`: `createRenewal` faz um refresh por vez (`session_refresh`, que já guarda o access novo no Rust e o refresh no cofre) e repete a chamada uma vez. Chamadas paralelas com 401 esperam o mesmo refresh, porque dois refreshes com o mesmo token seriam reuso de família (F10-03). A recusa `unauthorized` do `instance_call` (sem token, logo depois do 401 de outra chamada) conta como 401. Refresh recusado devolve o primeiro 401 e o `MeetingModel` encerra a sessão como antes. O `refresh` do broker usa o mesmo voo. Rust não mudou.
Comandos, Windows 11: `pnpm --filter @openmeet/desktop test` 16 pass (4 novos em `test/renew.test.mjs`: três 401 paralelos com um refresh e todas repetidas, chamada sem token espera o mesmo refresh, refresh recusado, nulo ou com erro devolve o 401 sem repetir, 403 e outros erros passam sem refresh). `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `cargo test` não rodou (Rust intacto). Não feito: sessão de mais de 15 min no instalador. `WAITING_VALIDATION`.

### 2026-10-19 — F12-02 sessão por cookie na API — Claude
Branch `task/F12-02-cookie`. `apps/server/src/auth/web-session.ts`: pedido web é o que traz `X-OpenMeet-Web: 1`; muda estado só com `Origin` igual a `https://{API_DOMAIN}` (ou `WEB_ORIGIN`, só https ou http em loopback, para dev). GET pode vir sem `Origin`, porque o navegador não o manda no mesmo site, mas `Origin` diferente é recusado. Login, bootstrap, Google (poll), refresh e troca de senha, no modo web, gravam `om_access` (`Path=/api`, 900 s) e `om_refresh` (`Path=/api/v1/auth`, 30 dias), `HttpOnly; Secure; SameSite=Strict`, e o corpo leva só `expiresIn` e `user`. Refresh e logout web leem o refresh do cookie, nunca do corpo. Refresh recusado (reuso de família ou desconhecido) apaga os dois cookies. Logout web apaga os cookies e faz o corte da F10-05; 502 mantém os cookies para repetir. As rotas aceitam `Bearer` ou o cookie; os dois juntos são 401. Cabeçalho web com outra origem é 403 `origin_rejected`, para a página não entrar em laço de refresh. Sem o cabeçalho, nada muda para o `.exe`.
Comandos, Windows 11: `pnpm --filter @openmeet/server test` 65 pass (7 novos em `test/web-session.test.ts`: atributos do cookie, corpo sem token, CSRF sem cabeçalho, sem `Origin` e com outra origem, `Bearer` mais cookie, rotação e reuso que apaga o cookie, join e logout com corte, `.exe` igual). `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. Não feito: navegador real. `IMPLEMENTED`.

### 2026-10-19 — instância da VPS atualizada para o main — Claude
Coolify, app `openmeet-api`. O app tinha a branch `main`, mas o commit fixado em `ee43028`, de antes da F09; todo redeploy refazia o código antigo. Mudanças: `git_commit_sha` para `HEAD`; variável `PROXY_AUTH` (48 caracteres aleatórios, não impressa); "Label management" passou de automático para manual, pela tela, porque a API do Coolify não aceita esse campo; middleware do Traefik `openmeet-proxy` que injeta `X-OpenMeet-Proxy` no roteador HTTPS. O Traefik reescreve `X-Forwarded-For` com o IP de quem conecta, que atrás do Cloudflare é a borda do Cloudflare: o limite de login fica por borda, não por pessoa. O script com o User-Agent padrão do Python foi barrado pelo Cloudflare do Coolify (1010); o operador rodou os scripts. Deploy `<deploy>` terminou no commit `1876229`. Depois dele: cartão com `googleLogin`, `/api/v1/servers` 401 sem sessão, login com senha errada 401 `invalid_credentials` (não 503), bootstrap fechado 404 `bootstrap_closed`, `/health/ready` com banco ok. Depois disso o operador entrou como admin pelo instalador da F10 e o login funcionou. Labels manuais não acompanham mudança de domínio: trocar o domínio do app exige ajustar as labels à mão.

### 2026-10-19 — "A instância não respondeu" depois do login — Claude
`main`. Relato: instalador novo, login de admin em `https://api.exemplo.com`, erro "A instância não respondeu". Causa: a API dessa instância é anterior à F09. O cartão não traz `googleLogin`, `GET /api/v1/servers` responde 404 de rota inexistente do Fastify e `GET /api/v1/rooms` responde 401. O app chama `/servers` logo depois do login, e esse 404 caía em `request_failed`. O cliente nativo não é a causa: uma sonda Rust temporária (removida) recebeu 401 `invalid_credentials` da mesma instância. Correção no app: rota inexistente vira `instance_outdated`, com a mensagem de pedir ao operador para atualizar a API. A correção de fato é atualizar a VPS para o `main`. A instância está atrás do Cloudflare e a raiz do domínio responde nginx; se o proxy da VPS não for o Caddy deste repositório, a API nova com `TRUST_PROXY=1` responde 503 `proxy_rejected` no login até o proxy mandar `X-OpenMeet-Proxy` e um `X-Forwarded-For` de um hop só, com o IP real (`CF-Connecting-IP`).
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok (shared 41). Instalador não regerado.

### 2026-10-19 — F12-01 ADR 0014 aceito — Claude
`main`. Aceite humano no chat. ADR 0014 em `Accepted`. SPEC: visão com cliente web, item 17 do escopo, RF-02 com cofre no `.exe` e cookie `HttpOnly` na web, RF-19 do cliente web e navegadores suportados. Sem código. F12-01 `DONE`; F12-02 e F12-03 `READY`.

### 2026-10-19 — instalador com a F10 — Claude
`main` (ba5a36b, código; o commit seguinte só tem o desenho da F12). `pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou `OpenMeet_0.1.0_x64-setup.exe`, 2,20 MiB, SHA256 `39a5d6df7cbfbb1ec0e9df4024f791497b9d51b640fe3a722c61705299be69fd`, copiado para a Área de Trabalho. Antes do build o disco tinha 0,5 GB livres; apaguei `src-tauri/target/debug` (cache). O app agora fala com a instância pelo processo nativo (F10-17 e F10-18): a API do teste precisa estar no `main` com as migrations até `0006` e, atrás do Caddy, com `PROXY_AUTH`. O instalador não foi aberto.

### 2026-10-19 — desenho do cliente web (F12) — Claude
`main`. ADR 0014 em `Proposed`: a instância serve o mesmo frontend em `https://{API_DOMAIN}/`, mesma origem da API; sessão em cookies `HttpOnly` (`om_access` e `om_refresh`) com `SameSite=Strict`, `Origin` e `X-OpenMeet-Web` contra CSRF; CSP própria só com o domínio do LiveKit. Fica igual: salas, servidores, convite, presença, cards, ensurdecer, mídia e diagnóstico. Muda: áudio do PC só em Chrome e Edge, saída de som só com `setSinkId`, Google em janela nova. Não existe na web: bandeja, atalhos globais, notificação nativa e cofre. Plano em `plans/phase-12-web.md`, sete tarefas F12, gate G12. Sem código, sem teste.

### 2026-10-19 — F10-18 salas e join no processo nativo (S-06) — Claude
Branch `task/F10-18-salas-nativas`, sobre `task/F10-17-auth-nativa`. O access token passou a viver só no Rust (`NativeSession`, memória, preso à origem). Os comandos `session_*` trocam o `accessToken` do corpo por um marcador (`held-by-native`) antes de devolver à página; logout e 401 esquecem o token. `instance_call(origin, method, path, body)` chama a instância com o bearer guardado, sem redirect, 10 s, e só aceita as rotas de sala e servidor que o app usa: listar e criar salas e servidores, salas e convites de um servidor, presença, aceitar convite e join. Auth, admin, senha e remoção de membro ficam de fora. O join devolve à página o URL do signaling e o JWT da sala, que a mídia precisa. O desenho pedia `room_create`, `room_list` e `room_join`; depois da F09 o app chama também rotas de servidor, convite e presença, então entrou um comando só com lista fechada no lugar de três. Na página, `createDesktopApi` manda pelo nativo toda chamada com sessão; instância e início do Google seguem no fetch. `MeetingModel` não mudou: no desktop o campo guarda o marcador. No navegador de dev, sem Tauri, o token real continua na página. `connect-src` não mudou.
Comandos, Windows 11: `cargo test` 18 pass (marcador no lugar do token; token preso à instância; lista de rotas aceita e recusada, inclusive `admin`, `auth/password`, `DELETE` de membro, id inválido, query e `//host`). `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok. Não feito: uso real pelo instalador (entrar, criar sala, convite, presença, join). `WAITING_VALIDATION`.

### 2026-10-19 — F10-17 login, refresh e logout no processo nativo (S-05 parte 2, S-18) — Claude
Branch `task/F10-17-auth-nativa`, sobre `task/F10-16-bandeja`. `src-tauri/src/session.rs`: `session_login`, `session_bootstrap`, `session_google`, `session_refresh` e `session_logout`, com `reqwest` 0.13.5 (TLS do Windows, sem redirect, 10 s). Sucesso grava o refresh no slot da F10-15 e devolve à página `{ status, body }` sem `refreshToken`; erro e espera do Google passam sem refresh. `session_refresh` usa só o slot da origem pedida. `session_logout` lê o refresh do slot, nunca da página, e só limpa o slot com resposta abaixo de 500 e se o slot ainda guarda aquele token; 5xx mantém o slot e falha de rede vira `media_disconnect_failed`. `session_load`, `session_save` e `session_clear` saíram dos comandos, das permissões e da capability. Bootstrap e Google entraram no nativo além do desenho, porque também devolviam refresh à página. No `packages/shared`, `SessionBroker` com `vaultSessionBroker` para navegador e testes; `MeetingModel` não tem mais campo de refresh e aceita cofre ou broker. A repetição do logout ficou no `MeetingModel` (o desenho pedia no comando Rust): a janela esconde em vez de fechar, e uma sessão nova para as repetições da anterior. `connect-src` não mudou. Residual nomeado: o access token ainda fica no `MeetingModel` para salas e join até a F10-18.
Comandos, Windows 11: `cargo test` 15 pass (sessão chega sem refresh; sucesso sem refresh é recusado; erro e 202 nunca levam refresh). `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok (shared 40). Não feito: login, renovação e saída pelo instalador contra uma instância real. `WAITING_VALIDATION`.

### 2026-10-19 — F10-16 contrato visível da bandeja (S-16) — Claude
Branch `task/F10-16-bandeja`, sobre `task/F10-15-cofre`. Implementada a recomendação do desenho: fechar continua escondendo. Os dois menus da bandeja nascem de `tray_menu`: "Sair" virou "Fechar o OpenMeet" (sai do processo, conta continua) e entrou "Sair da conta", que mostra a janela e emite `shell-action` `sign-out`; a tela chama o mesmo `model.signOut()` do botão. `Preferences` ganhou `close_notice_shown` e `#[serde(default)]` nos dois campos; consentimento e aviso leem o arquivo inteiro e gravam os dois. Na primeira vez que fechar esconde, `notify` avisa que a conta continua conectada neste PC; não repete. `close_hides` não marca `quitting`.
Comandos, Windows 11: `cargo test` 12 pass (preferências com default e os dois campos; fechar esconde sem sair). `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok. O disco encheu durante o build: apaguei `target/debug/incremental`, o cache de `target/release` (o instalador em `release/bundle` ficou) e a imagem `busybox` do teste da F10-09. Não feito: bandeja e aviso no Windows com o instalador. `WAITING_VALIDATION`.

### 2026-10-19 — F10-15 cofre de um slot, recusa outra origem (S-05, parte 1) — Claude
Branch `task/F10-15-cofre`, sobre `task/F10-14-prova`. `shell.rs` guarda um único item do keyring, conta `active`, com `{ origin, refresh }`. `session_load` só devolve o refresh se a origem pedida é a gravada; outra origem é `invalid_origin`, sem o token no erro. `session_clear` de outra origem não apaga o slot. `session_save` substitui o slot: trocar de instância perde o refresh da anterior e a pessoa entra de novo. Salvar ou limpar uma origem também apaga o item antigo por origem, de antes desta mudança; os itens antigos de outras origens ficam no Gerenciador de Credenciais sem ninguém que os leia. A decisão está em `load_slot`/`save_slot`/`clear_slot` sobre um `SlotStore`, testada com cofre falso. No JS, `invalid_origin` no `load` vira "sem sessão", para a tela poder confirmar outra instância. O refresh ainda atravessa o IPC; isso sai na F10-17.
Comandos, Windows 11: `cargo test` 11 pass (novo: o slot responde só à própria origem, troca apaga a anterior, erro sem token). `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok. Não feito: o cofre real do Windows no instalador. `WAITING_VALIDATION`.

### 2026-10-19 — F10-14 prova de mídia fora do instalador (S-13) — Claude
Branch `task/F10-14-prova`, sobre `task/F10-13-capability`. `App.tsx` carrega `PocApp` por `lazy(import())` dentro de `import.meta.env.DEV`; o link "Prova de mídia" do formulário de instância também só existe nesse ramo. O build de produção derruba o ramo, o import e o módulo. Nenhuma webview nova, nenhum comando copiado.
Comandos, Windows 11: `pnpm --filter @openmeet/desktop build` e o teste novo `apps/desktop/test/bundle.test.mjs` (build do Vite em pasta temporária; `PocApp`, `?poc=1`, "Prova de mídia" e `poc_unconfigured` ausentes). No `pnpm dev` (porta 1420), o link aparece e `?poc=1` abre "OpenMeet POC" sem erro no console. `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok (desktop 6). `IMPLEMENTED`.

### 2026-10-19 — F10-13 capability mínima e CSP de base (S-14, S-15) — Claude
Branch `task/F10-13-capability`, sobre `task/F10-12-origem`. `capabilities/default.json` trocou `core:default` por `core:event:allow-listen`, `core:event:allow-unlisten` e `core:webview:deny-internal-toggle-devtools`, mais os comandos próprios que já existiam; sem `allow-emit`, sem `remote`. A CSP ganhou `base-uri 'none'` e `style-src 'self'`, sem `unsafe-inline`. Como o Tauri 2 usa a `csp` também no `tauri dev` quando não há `devCsp`, entrou um `devCsp` igual com `'unsafe-inline'` só no estilo, porque o Vite serve CSS em `<style>` no dev; o release não usa esse campo.
Comandos, Windows 11: `pnpm --filter @openmeet/desktop build` ok; `dist/index.html` sem `<style>` nem `style=`, CSS em arquivo. `cargo build` e `cargo test` (10 pass) com a capability nova. `pnpm typecheck`, `pnpm lint`, `prettier --check` e `pnpm test` ok (desktop 4). Não feito: abrir o instalador e ver o estilo aplicado e o `shell-action` chegando com a capability nova. `WAITING_VALIDATION`.

### 2026-10-19 — F10-12 mídia e navegação só na origem do bundle (S-07, S-08) — Claude
Branch `task/F10-12-origem`, sobre `task/F10-11-backup`. `lib.rs` separou `is_bundle_origin` (`tauri://localhost` e `http://tauri.localhost`) de `is_dev_server` (porta 1420 só com `debug`, alimentado por `cfg!(debug_assertions)`). `media_permission` tem um braço para microfone, câmera e autoplay e outro para captura de tela; o resto é Deny. `app.windows` saiu do `tauri.conf.json`; a única `main` nasce no `setup` com `WebviewWindowBuilder` 800×600, `on_navigation` só para a página do app e `on_new_window` Deny, antes de `shell::install`. A capability não ganhou `remote`.
Comandos, Windows 11: `cargo test` 10 pass, três novos (release recusa `127.0.0.1:1420`, `localhost:1420`, `https://meet.example` e `https://tauri.localhost`; o bundle recebe mídia e tela nos dois perfis; o servidor de dev só no debug). `cargo build` e o binário debug abriu a janela "OpenMeet" e ficou vivo 8 s. `rustfmt` e `clippy` não estão instalados nesta toolchain. Não feito: pedido de câmera e tela no WebView2 do instalador, e tentativa de navegar para fora. `WAITING_VALIDATION`.

### 2026-10-19 — F10-11 backup cifrado e contrato de firewall (S-17) — Claude
Branch `task/F10-11-backup`, sobre `task/F10-10-turn`. `pg-copy.mjs` grava só `generated/*.sql.enc`: byte de versão `1`, IV de 12 bytes, AES-256-GCM com chave SHA-256 de `BACKUP_KEY`, tag de 16 bytes no fim. A busca pela senha do Postgres corre no pipe antes da cifra, inclusive na borda entre pedaços; achou, apaga o parcial e falha. Restaurar decifra em memória e confere a tag antes de mandar qualquer linha ao `psql`; `.sql` antigo dentro de `generated` restaura sem chave por um caminho separado. `BACKUP_KEY` e `POSTGRES_PASSWORD` vêm do ambiente ou de `infra/compose/.env`. `host.mjs` gera `BACKUP_KEY` sem imprimir. `acl.mjs` aplica `icacls /inheritance:r /grant:r usuário:(R,W)` no `.env` e no backup no Windows; leitura e escrita, não só leitura, porque o `.env` é regravado e o backup é substituído. `docs/DEPLOYMENT.md` ganhou a seção de firewall (80, 443/tcp e udp, 7881, 7882/udp; 3478/udp e 5349 só com TURN de certificado; nunca 3000 e 5432) e diz para não usar o compose de POC numa VPS.
Comandos, Windows 11, Docker 29.8.1: `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 24, todos pass. Prova real com o Postgres do Compose num projeto descartável: tabela `canary`, `backup` gerou `.sql.enc` de 1098 bytes começando por `01` e sem o texto da linha; `drop table`; `restore` devolveu `canary-row-visible`; restore com outra `BACKUP_KEY` falhou com "could not be decrypted"; `down -v` e arquivo apagado. `icacls` provado num arquivo de rascunho: só o usuário atual com `(R,W)`. `IMPLEMENTED`.

### 2026-10-19 — F10-10 TURN sem TLS externo e sem 5349 solto (S-20) — Claude
Branch `task/F10-10-turn`, sobre `task/F10-09-dockerignore`. `renderLiveKitYaml` recusa `TURN_EXTERNAL_TLS=1` (nenhum terminador roda nesta stack) e recusa `TURN_USERNAME`/`TURN_PASSWORD`; o YAML nunca grava `external_tls` nem credencial fixa. TURN só liga com `TURN_DOMAIN` e certificado. `docker-compose.turn.yml` publica só `3478/udp`; `5349` está só em `docker-compose.turn-certs.yml`, que monta o certificado. `docs/DEPLOYMENT.md` deixou de ensinar o modo externo.
Comandos, Windows 11: `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 21, todos pass. `docker compose config` com os três arquivos publica `3478` e `5349` só com o overlay de certificado. Não feito: TURN numa VPS real. `IMPLEMENTED`.

### 2026-10-19 — F10-09 contexto de build sem o .env da stack (S-19) — Claude
Branch `task/F10-09-dockerignore`, sobre `task/F10-08-bootstrap`. `.dockerignore` ganhou `infra/compose/.env`, `infra/compose/.env.*`, `**/.env` e `**/.env.*`. Dockerfile sem mudança; sem allowlist e sem `--filter`, como o desenho manda. `scripts/dockerignore.test.mjs` exige os quatro padrões e nenhuma reinclusão com `!`.
Comandos, Windows 11, Docker 29.8.1: com `infra/compose/.env`, `infra/compose/.env.local` e `apps/server/sub/.env` de mentira criados, `docker build --no-cache` com contexto na raiz e `COPY . /ctx` rodou `test ! -e` nos três e imprimiu `CONTEXT_CLEAN`; os arquivos foram apagados depois. `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 21, todos pass. `IMPLEMENTED`.

### 2026-10-19 — F10-08 bootstrap sem oráculo e sem stdout (S-12) — Claude
Branch `task/F10-08-bootstrap`, sobre `task/F10-07-proxy`. Com `bootstrap_completed`, a rota responde 404 `bootstrap_closed` antes de ler token ou corpo; token certo, errado ou corpo vazio dão a mesma resposta. O app usa o código do erro, não o status. `host.mjs` não imprime mais o token ("BOOTSTRAP_TOKEN written to infra/compose/.env"). `--clear-bootstrap` pergunta ao Postgres por `docker compose exec -T postgres psql`, sem porta e sem senha no argumento, e só apaga a chave com saída 0 e `t`; marca `BOOTSTRAP_DONE=1` para uma nova rodada não recriar o token. O Compose aceita token vazio. O entrypoint tirou a checagem de tamanho de antes da migration; depois dela, `dist/db/bootstrap-state.js` diz `open` ou `closed`; fechado faz `unset BOOTSTRAP_TOKEN` antes do `exec node`; aberto com token curto só avisa e a rota responde 503. `docs/DEPLOYMENT.md` explica o clear e a recriação do serviço.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `prettier --check` ok; `sh -n` no entrypoint ok. `pnpm test`: scripts 20, shared 38, media 44, server 58, desktop 2, todos pass. O teste do clear injeta o resultado do exec (`t`/0 apaga; `f`, vazio ou saída 1 não mudam). Não feito: entrypoint e `--clear-bootstrap` na stack real. `WAITING_VALIDATION`.

### 2026-10-19 — F10-07 limite só atrás do segredo do proxy (S-11) — Claude
Branch `task/F10-07-proxy`, sobre `task/F10-06-grant`. `host.mjs` gera `PROXY_AUTH` (mesmo critério do `AUTH_SECRET`) e não o imprime; o Compose o entrega ao `api` e ao `caddy`. O Caddy reescreve `X-Forwarded-For` com `{remote_host}` e manda `X-OpenMeet-Proxy`; o site do LiveKit não recebe o segredo. O entrypoint recusa subir com `TRUST_PROXY=1` e `PROXY_AUTH` abaixo de 32 caracteres, inclusive ausente sob `set -u`. Com `TRUST_PROXY=1`, login, bootstrap, refresh, troca de senha e início do Google exigem o segredo e um hop único; senão 503 `proxy_rejected`, sem cair no IP do socket. Health não passa por isso. O mapa de tentativas para em 4096 chaves e recusa chave nova sem apagar chave viva. Refresh ganhou limite: 60 por IP e 12 por hash do token, injetáveis. `docs/ENVIRONMENT.md` e `docs/DEPLOYMENT.md` dizem que a API não é publicada fora do Caddy.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 19, shared 38, media 44, server 58, desktop 2, todos pass. `docker compose config -q` ok; `caddy validate` na imagem `caddy:2.10.2` deu "Valid configuration". Teste de host lê o Compose e falha se `api` ou `postgres` publicarem porta. Não feito: a stack real com Caddy entregando o cabeçalho e a API healthy. `WAITING_VALIDATION`.

### 2026-10-19 — F10-06 grant só com as fontes autorizadas (S-09) — Claude
Branch `task/F10-06-grant`, sobre `task/F10-05-desativar`. `apps/server/src/rooms/grant.ts` monta o único grant do join e do POC: `roomJoin`, a sala, `canSubscribe`, `canPublish` com `canPublishSources` = microfone, câmera, tela e áudio da tela (`TrackSource` do `livekit-server-sdk`, sem número solto), `canPublishData: false`, sem `roomAdmin`, `roomCreate`, `hidden` ou parecidos. O desenho dizia "sem áudio do PC"; a F09-06 implementou o ADR 0008, então `screen_share_audio` entra, como o plano da fase pede. O body do join é ignorado: o teste manda `canPublishSources`, `canPublishData` e `roomAdmin` e o token sai igual. `POC_JOIN` segue 0 no Compose.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 18, shared 38, media 44, server 55, desktop 2, todos pass. `TokenVerifier` confere as quatro fontes no token da sala e no do POC. Não feito: LiveKit real recusando uma fonte fora da lista. Falta a revisão do G10. `IMPLEMENTED`.

### 2026-10-19 — F10-05 desativar conta, senha, recuperação e corte no logout (S-02, S-18) — Claude
Branch `task/F10-05-desativar`, sobre `task/F10-04-corte`. Rotas novas: `POST /api/v1/auth/password` (senha atual, revoga todas as famílias, devolve só uma sessão nova, limite por IP), `GET /api/v1/admin/users`, `POST /api/v1/admin/users/:id/password`, `/disable` e `/enable`, todas `no-store`. O admin não é alvo das rotas de admin; ele é o único admin pela trava do banco. Desativar grava `disabled_at`, revoga todas as sessões, liga `livekit_hold` e corta a conta das salas abertas de todos os servidores em que é membro; 502 não desfaz nada e repetir corta de novo. Reativar responde 502 enquanto o hold estiver ligado e não cria sessão. Logout revoga só a família apresentada, liga o hold, corta e baixa o hold quando todas as salas confirmam; sem sala aberta baixa no mesmo commit, sem rede. Refresh já revogado repete o corte só com o hold ligado. A outra família recebe 200 em `/auth/me` e 403 no join durante o hold. `media-hold.ts` concentra `revokeAfter`, a lista de salas e a baixa do hold. `db/recover-admin.ts`: senha pelo stdin, URL montada com `POSTGRES_*`, revoga as sessões do admin, audita `admin_password_recover`, não imprime segredo nem reabre o bootstrap; procedimento em `docs/DEPLOYMENT.md`. No app, `MeetingModel` só limpa o cofre em 204 (e só se o cofre ainda guarda aquele token), repete em segundo plano com espera de 1 s dobrando até 60 s, e na abertura seguinte um refresh 401 chama logout antes de esquecer o token.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 18, shared 38, media 44, server 55, desktop 2, todos pass. Testes novos em `apps/server/test/accounts.test.ts` e `packages/shared/test/meeting.test.ts`. Não feito: o comando de recuperação dentro do container real, e o corte com LiveKit real. `WAITING_VALIDATION`.

### 2026-10-19 — F10-04 corte no SFU repetível e join na mesma trava (S-04) — Claude
Branch `task/F10-04-corte`, sobre `task/F10-03-refresh`. O desenho é de antes da F09 e falava de `memberships` por sala; o acesso hoje é `server_members`, então o corte de pessoa vive lá. Migration `0006_media_cut.sql`: `rooms.media_closed_at`, `rooms.last_join_nbf`, `server_members.media_cut_at`, `server_members.last_join_nbf`, `users.livekit_hold`. O nome `last_join_nbf` evita a palavra `token`, que o teste de schema reserva para segredo. Remoções e encerramentos antigos contam como cortados. `joinRoom` é uma transação: trava usuário, a refresh session do access token, sala e membership, nessa ordem; convite, assinatura e o `nbf` do JWT assinado ficam na mesma trava. `livekit_hold` responde `forbidden`; sessão revogada ou conta desativada, 401. Remover e encerrar gravam a decisão, commitam e só depois chamam o SFU com `revokeAt = maior nbf + 1` lido sob `for update`; sucesso grava a confirmação, falha é 502 e a repetição chama de novo. Até confirmar, o removido não recebe token nem volta por convite (também em `/invites/accept`). `RoomMedia` recebe o `revokeAt` em vez de usar o relógio.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 18, shared 36, media 44, server 50, desktop 2, todos pass. Teste novo `apps/server/test/media-cut.test.ts`: 502 mantém a remoção; join sem e com convite novo dá 403 sem credencial até a repetição; `revokeAt` maior que o `nbf` do JWT emitido; terceira chamada não vai ao SFU; o mesmo para encerrar; `livekit_hold` e sessão revogada não assinam. Não feito: `revokeTokenTs` contra o LiveKit real derrubando quem tem token válido. `WAITING_VALIDATION`.

### 2026-10-19 — F10-03 reuso de refresh revoga a família (S-03) — Claude
Branch `task/F10-03-refresh`, sobre `task/F10-02-membro`. Migration `0005_session_family.sql` (o desenho dizia `0002`; a F09 ocupou até `0003` e a F10-01 a `0004`): `refresh_sessions.family_id not null`, preenchido pela raiz da cadeia `replaced_by`, com índice. Login, bootstrap e Google abrem família com o id da linha nova; refresh herda a família. `refreshSession` trava a família inteira em ordem de id (`for update`, sem advisory lock, por causa do PGlite). Token já substituído revoga toda a família ainda viva, audita `refresh_reuse` e responde `invalid_session`; a revogação é confirmada antes do erro sair, senão o rollback a desfaria. Revogado sem substituto, expirado ou conta desativada: `invalid_session` sem mexer em nada. Outra família da mesma conta continua.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `prettier --check` ok. `pnpm test`: scripts 18, shared 36, media 44, server 47, desktop 2, todos pass. Testes: o substituto morre (refresh e `/auth/me` 401) quando o anterior volta; o outro aparelho segue 200; expirar e sair não revogam irmã; a migration nomeia a cadeia pela raiz e recusa linha sem família. Rollback de imagem depois da `0005` é restaurar o backup. Falta a revisão do G10. `IMPLEMENTED`.

### 2026-10-19 — F10-02 sala só para membro, sem username (S-01, S-10) — Claude
Branch `task/F10-02-membro`, sobre `task/F10-01-nomes`. A F09-01 já tinha tirado o ramo de admin de `listRooms`, `loadAccess`, `joinRoom` e `canManage`; o código atual só confere `server_members` ativo. Sobrou um vazamento: `joinRoom` respondia `room_ended` (409) antes de conferir membership, e quem não é membro nem tem convite descobria que a sala existe e acabou. Agora é 403 `forbidden` primeiro. `getRoom` devolve `{ id, displayName, role }` pela mesma função dos membros do servidor, ordenado por nome e id, sem `username`. `/api/v1/auth/me` e `POST /api/v1/admin/users` seguem com o login.
Comandos, Windows 11: `pnpm typecheck` e `pnpm lint` ok. `pnpm test`: scripts 18, shared 36, media 44, server 45, desktop 2, todos pass. Teste novo `apps/server/test/membership.test.ts`: admin fora do servidor não lista, lê 404, join 403 sem `url`, `token` nem `eyJ`, mesmo com a sala encerrada; com convite entra como participante; o que ele cria continua dele; membro não vê `username` de ninguém. Falta a revisão do G10. `IMPLEMENTED`.

### 2026-10-19 — F10-01 nomes sem controle e bidi (S-21) — Claude
Branch `task/F10-01-nomes`, sobre `main` (0b845a5). `parseLabel` e `isHiddenCharacter` em `packages/shared` recusam C0, DEL, C1, `U+2028`, `U+2029`, `U+061C`, `U+200E`, `U+200F`, `U+202A`–`U+202E` e `U+2066`–`U+2069`, antes do trim: quebra de linha no fim é recusada, não cortada. Bootstrap e criação de conta respondem `invalid_display_name`; sala e servidor respondem `invalid_body`. `issueRoomToken` não assina nome gravado antes da `0004`. `INSTANCE_NAME` inválido cai em "OpenMeet". O Google usa a mesma lista ao limpar o nome do perfil, que antes deixava passar `U+061C`, `U+200E` e `U+200F`. O app recusa sala com nome escondido. Migration `0004_display_name.sql`: `openmeet_without_controls` e `openmeet_is_label` com faixas em `chr`, sem `[[:cntrl:]]`; troca `users_display_name_length`, `rooms_name_length` e `servers_name_length`. Fora do desenho: `servers.name` entrou, porque a F09 criou o mesmo rótulo depois do desenho. Linha antiga que violar faz a migration falhar; o operador corrige. Fazer backup antes.
Comandos, Windows 11: `pnpm typecheck` e `pnpm lint` ok. `pnpm test`: scripts 18, shared 36, media 44, server 43, desktop 2, todos pass. `prettier --check .` só reclama de `apps/desktop/.impeccable/hook.cache.json`, ignorado no git local e fora do repositório. Teste novo `apps/server/test/labels.test.ts`: 400 sem JWT em bootstrap, conta, sala e servidor; CHECK recusa `U+0085` e bidi no PGlite. Falta a revisão do G10. `IMPLEMENTED`.

### 2026-10-19 — F11-01 ícone novo — Claude
`main`, sem branch. Símbolo C aprovado no Claude Design. SVGs em `apps/desktop/brand/` (`icon`, `icon-white-on-black`, `icon-black-on-white`, `icon-green-on-dark` e `symbol` em `currentColor`). `pnpm exec tauri icon brand/icon.svg` regenerou `src-tauri/icons`. As saídas Android e iOS foram descartadas. Favicon trocado e `vite.svg`/`tauri.svg` removidos. O logo do login usa o mesmo símbolo. A bandeja herda o ícone da janela.
Comandos, Windows 11: `prettier`, `typecheck` e `eslint` ok, login visto no navegador. `tauri build --bundles nsis` gerou `OpenMeet_0.1.0_x64-setup.exe`, 2,02 MiB, SHA256 `6c68297f5e90bf400616f47b938dea69e70b342190a27eb31c16b83ba9403cc5`, copiado para a Área de Trabalho. O instalador não foi aberto. `WAITING_VALIDATION`.

### 2026-10-19 — instalador com o visual verde — Claude
`main` (9e228da), branch `task/visual-verde` integrada e apagada. `pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou `OpenMeet_0.1.0_x64-setup.exe`, 2,02 MiB, SHA256 `299443a4a051a5128c7bebcc1d89c271d302d48107816bebf9feb1c456066285`, copiado para a Área de Trabalho. O instalador não foi aberto.

### 2026-10-19 — visual escuro com verde — Claude
Sem branch ainda, sobre `main` (b5f6adc). Protótipo aprovado no Claude Design. `App.css` reescrito com tokens (`--bg-*`, `--accent` #15803d, `--glow` #3ddc84). Login virou um cartão com marca ao lado. Sidebar ganhou painel "Voz conectada" com Câmera/Tela e sair, e o rodapé da conta tem microfone, ensurdecer e menu de conta. A barra de controles usa botões redondos com ícones SVG (`meeting/Icons.tsx`) e `aria-label`. Fonte do sistema (Segoe UI): a CSP não deixa carregar fonte externa. Nenhuma regra de mídia mudou.
Comandos, Windows 11: `prettier --write`, `pnpm typecheck`, `eslint apps/desktop/src`, `pnpm --filter @openmeet/desktop build` e `test` ok. Conferido no navegador (Vite :1420) contra API local, Postgres descartável e LiveKit `--dev`: login, sidebar com salas e ocupantes, painel "Voz conectada", controles redondos, Destaque/Grade e menu da conta. Não feito: janela Tauri, câmera e compartilhamento com outra pessoa. `WAITING_VALIDATION`.

### 2026-10-19 — instalador da F09 — Claude
Branch `task/F09-07-google` (b228275). `pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou `OpenMeet_0.1.0_x64-setup.exe`, 2,02 MiB, SHA256 `c7cfae2962052c7ac990c1c6e94fbd3a6b1622f1841026fad17c0a2a20f8fe18`, copiado para a Área de Trabalho. A API usada no teste precisa estar nesta branch, com as migrations `0002` e `0003`. O instalador não foi aberto. Sem GO/NO-GO.

### 2026-10-19 — F09-07 login com Google — Claude
Branch `task/F09-07-google`, sobre `task/F09-06-audio-pc`. Migration `0003_google_login.sql`: `user_identities` (Google `sub` → usuário) e `oauth_logins` (estado e segredo de espera em hash, PKCE e nonce só no servidor, 10 min). `POST /api/v1/auth/google/start` devolve a URL do Google e um segredo de espera; `GET /callback` confere estado, troca o código com PKCE, valida emissor, audiência, validade, nonce e e-mail verificado, e mostra só "Pode voltar ao OpenMeet"; `POST /poll` entrega a sessão uma vez. A primeira entrada cria participante sem servidor; conta desativada não entra; nome passa por filtro de controle e bidi. A URI de retorno vem de `API_DOMAIN` ou `GOOGLE_REDIRECT_URI`, nunca do Host. O log troca a query do callback por `[redacted]`. O app só abre `https://accounts.google.com/o/oauth2/v2/auth`, conferido no TypeScript e de novo no Rust, pelo `tauri-plugin-opener` 2.7.2 sem permissão de opener para o webview. O id_token não tem assinatura conferida: chega direto do endpoint de token do Google por TLS (OIDC Core 3.1.3.7).
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint`, `prettier --write .` e `pnpm --filter @openmeet/desktop build` ok. `pnpm test`: shared 35, media 44, server 38, desktop 2, todos pass. `cargo test`: 7 pass. Não feito: cliente OAuth real no Google Cloud, entrada pelo navegador de verdade e o instalador. Por isso `WAITING_VALIDATION`. Sem GO/NO-GO.

### 2026-10-19 — F09-06 áudio do PC no compartilhamento — Claude
Branch `task/F09-06-audio-pc`, sobre `task/F09-05-ensurdecer`. Ao lado de Compartilhar tela há a marca "Incluir áudio do PC", desligada por padrão e lembrada neste PC. Sem a marca o pedido continua `audio: false`. Com ela, o mesmo seletor pede imagem e som (`audio: true`, `systemAudio: include`); parar encerra os dois. Se a origem não entregar a faixa, a imagem continua, a tela avisa e o diagnóstico registra `screen audio missing`. Quem compartilha não ouve a própria faixa; os outros ouvem pelo card do compartilhamento, sob o mesmo Ativar som e o Ensurdecer. Não há captura nativa do Windows.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `pnpm --filter @openmeet/desktop build` ok. `pnpm -r test`: shared 32, media 44, server 34, desktop 2, todos pass. Não feito: os quatro passos de prova do ADR 0008 com build instalado e dois PCs. Risco: a F10-06 (S-09) precisa incluir `screen_share_audio` no grant. Sem GO/NO-GO.

### 2026-10-19 — F09-05 ensurdecer — Claude
Branch `task/F09-05-ensurdecer`, sobre `task/F09-04-presenca`. A barra da chamada ganhou Ensurdecer. Ligado, todo áudio remoto deste PC fica mudo, inclusive o de compartilhamento, sem mexer no microfone e sem avisar o servidor. O volume e o silêncio de cada card ficam guardados e voltam ao desligar. Nasce desligado, zera ao sair da sala e não grava em disco. Se o som ainda estiver bloqueado, o corte já vale quando a pessoa clicar em Ativar som, porque o elemento de áudio nasce mudo.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint` e `pnpm --filter @openmeet/desktop build` ok. `pnpm -r test`: shared 32, media 43, server 34, desktop 2, todos pass. Não ouvido em chamada real. Sem GO/NO-GO.

### 2026-10-19 — F09-04 presença e anel de fala — Claude
Branch `task/F09-04-presenca`, sobre `task/F09-02-convite`. `GET /api/v1/servers/:id/presence` pergunta ao LiveKit quem está em cada sala aberta do servidor, só para membros. O nome vem do banco pelo id; identidade desconhecida vira "Participante"; ninguém aparece duas vezes; sala que o SFU não conhece fica vazia. Nada vai para o Postgres. Se o SFU falha, a rota responde 503 e o app esconde os nomes e mantém as salas. O app pergunta a cada 5 s, fora da fila de ações, sem travar botões. A sessão de mídia guarda o alto-falante ativo do LiveKit; o card de quem fala e o nome dessa pessoa na sidebar ganham o anel verde, só na sala atual.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint`, `prettier --write .` e `pnpm --filter @openmeet/desktop build` ok. `pnpm test`: shared 32, media 42, server 34, desktop 2, todos pass. No navegador, com API em memória e o LiveKit `--dev` local, duas contas na mesma sala apareceram debaixo dela na sidebar. Não visto: o anel com áudio real, porque o navegador de teste não tinha microfone. Por isso `WAITING_VALIDATION`. Sem GO/NO-GO.

### 2026-10-19 — F09-02 convite por link — Claude
Branch `task/F09-02-convite`, sobre `task/F09-03-layout`. O dono ou moderador copia `openmeet://convite?host=<host da API>&code=<código>`, que vale 24 h e 10 usos. O link leva só host e código; `POST /api/v1/invites/accept` acha o servidor pelo hash do código e não abre sala. Colar o link, a URL `https://<host>/convite/<código>` ou só o código continua valendo. O app sempre pede confirmação; um link de outra instância avisa o host, sai da conta atual só depois do clique e aceita o convite logo após o login. `GET /convite/:code` devolve HTML sem script, `no-store`, `no-referrer` e CSP `default-src 'none'`, e não consulta o banco. O log de requisição troca o código por `[redacted]`. O Tauri ganhou `tauri-plugin-deep-link` 2.6.2 e `tauri-plugin-single-instance` 2.5.4; o Rust só repassa `openmeet://convite` e o webview pega o link uma vez por `invite_take`.
Comandos, Windows 11: `pnpm typecheck`, `pnpm lint`, `prettier --write .` e `pnpm --filter @openmeet/desktop build` ok. `pnpm test`: shared 31, media 41, server 32, desktop 2, todos pass. `cargo test` no `src-tauri`: 6 pass. No navegador, com API em memória: o dono gerou o link, a outra conta colou, viu a confirmação, aceitou e passou a ver o servidor como participante, sem sala aberta. Não executado: instalador novo, registro do protocolo no Windows e clique no link com o app aberto e fechado. Por isso `WAITING_VALIDATION`. Sem GO/NO-GO.

### 2026-10-19 — F09-03 layout da sala — Claude
Branch `task/F09-03-layout`, sobre `task/F09-01-servidores`. O app passou a usar `/api/v1/servers`: barra de servidores com a inicial, sidebar de salas do servidor escolhido e área de cards. O admin cria servidor pelo +; dono e moderador criam sala. Dá para olhar outro servidor sem sair da chamada, e a faixa com o nome da sala volta ao servidor dela. Cada pessoa tem card, com inicial quando não há câmera; cada compartilhamento tem card próprio. Volume e silêncio neste PC ficam no card. Destaque com faixa, grade, fixar e tela cheia com Esc. Sem fixação, o centro é a tela de outra pessoa, depois a câmera de outra pessoa, depois a própria tela, depois outra pessoa. O cliente só aceita os caminhos novos `/api/v1/servers` e `/api/v1/servers/:id/rooms`. O código de convite saiu da tela; volta na F09-02.
Comandos, Windows 11: `pnpm typecheck` ok, `pnpm lint` ok, `prettier --check .` ok, `pnpm --filter @openmeet/desktop build` ok, `pnpm test` com shared 22, media 41, server 29 e desktop 2, todos pass. Prévia no navegador com API em memória e o LiveKit `--dev` local: login, três servidores, entrar na sala, trocar de servidor durante a chamada, segunda pessoa na faixa, fixar, grade, tela cheia e Esc. Não visto: câmera, compartilhamento de tela e áudio reais, nem o WebView2 instalado.
Correção do registro da F09-01: o `pnpm -s typecheck` daquela entrada escondia uma falha que já existia no commit anterior, fixture de `poc-logic.test.ts` sem `label`. O fixture foi corrigido aqui. Sem GO/NO-GO.

### 2026-10-19 — F09-01 servidores — Claude
Branch `task/F09-01-servidores`. Migration `0002_servers.sql`: `servers`, `server_members` (um dono por servidor), `server_invites`, `rooms.server_id` obrigatório e slug único por servidor. A migração cria `Geral` quando há sala, põe o admin como dono, quem tinha sala ativa como participante, e revoga os convites de sala. Rotas `/api/v1/servers`. As rotas de sala agem no servidor da sala, então o app atual continua funcionando. O token e o corte do LiveKit usam o id da sala. O admin não vê nem entra em servidor de que não é membro. `pnpm typecheck` e `pnpm lint` ok. `pnpm -r test`: server 29, shared 19, media 34, desktop 2, todos pass, Windows 11. `prettier --check` acusa só `PocApp.tsx` e `TrackView.tsx`, que vieram de antes. Sem stack real e sem SFU vivo. Riscos: as migrations do desenho F10 precisam começar em `0003`; `GET /api/v1/rooms/:id` ainda mostra username (S-10, F10-02). Sem GO/NO-GO.

### 2026-10-19 — F10 no PLAN — Claude
Os 18 PRs do desenho de segurança entraram como F10-01 a F10-18, com as dependências do desenho e o gate G10. Detalhe em `plans/phase-10-seguranca.md`. Nada implementado. Sem GO/NO-GO.

### 2026-10-19 — desenho das correções de segurança — Grok e Claude
O desenho de S-01 a S-21 está em `docs/reviews/security-fixes-design-2026-10-19.md`, com 18 PRs e a ordem mínima entre eles. Grok escreveu e passou por três revisões. A última caiu no limite do Grok; Claude fechou os dois pontos menores abertos: restore de `.sql` antigo fora do guard do backup, e teste do `PROXY_AUTH` separado entre API e Caddy. Sem código. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — auditoria de segurança — Grok
Leitura estática, sem teste de invasão e sem mudança de comportamento. O registro está em `docs/reviews/security-audit-2026-10-19.md`. Não achei invasão sem credencial. Cinco pontos altos: admin entra em qualquer sala, não há corte de conta, refresh reapresentado não mata a sessão nova, o SFU pode deixar a pessoa na chamada, e o cofre entrega refresh de outra origem ao JavaScript. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — F09 no SPEC e no PLAN — Grok
Os ADR 0007–0013 entraram no SPEC como RF-11 a RF-18 e no PLAN como F09-01 a F09-07. O detalhe está em `plans/phase-09-servidores.md`. Nada foi implementado. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — presença, link e ensurdecer — Grok
O ADR 0011 mostra quem está na sala e o anel de quem fala. O ADR 0012 troca o código colado por um link `openmeet://`. O ADR 0013 corta o som remoto neste PC sem mexer no microfone. Sem código. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — desenho do login Google — Grok
O ADR 0010 propõe entrar com Google pelo navegador do sistema. As chaves ficam no servidor. Sem elas, o botão não aparece. O primeiro administrador continua no token de instalação. Sem código. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — desenho do layout da sala — Grok
O ADR 0009 propõe três colunas: servidores, salas e cards. Cada pessoa tem card, cada compartilhamento tem o seu. Há destaque, grade, fixar e tela cheia. Dá para ver outro servidor sem sair da chamada. Sem código. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — desenho do áudio do PC — Grok
O ADR 0008 propõe a marca "Incluir áudio do PC", desligada por padrão. Se a origem não entregar a faixa, a imagem continua e a tela avisa. Sem faixa, não há captura nativa. Sem código. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — desenho dos servidores — Grok
O ADR 0007 propõe vários servidores dentro de uma API, com salas dentro de cada um. O convite é do servidor. A chamada passa a usar o id da sala. O áudio do PC ficou de fora. Sem código. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — script de self-host — Grok
`node infra/compose/host.mjs` gera `infra/compose/.env` e o YAML do LiveKit fora do Git. Na primeira vez imprime só o `BOOTSTRAP_TOKEN`. O Compose passa esse token para a API. `--up` sobe a stack. Sem essa flag, nada sobe. `node --test scripts/host.test.mjs` 2 pass. A stack não foi iniciada. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — README do self-host — Grok
O README deixou de dizer que o aplicativo não existe. O repositório segue privado. O Compose ainda não recebe `BOOTSTRAP_TOKEN`. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — sessão expirada volta ao login — Grok
Um pedido recusado com `unauthorized` encerra a sessão, apaga o acesso guardado e volta para o login com "A sessão expirou." `pnpm --filter @openmeet/shared test` 19 pass. O instalador foi gerado de novo, SHA256 `534b35446d55291c101989408205962ec4c456846cb144da7439f6d3052f1118`, e copiado para a Área de Trabalho. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — instalador com a tela nova — Grok
`pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou de novo `OpenMeet_0.1.0_x64-setup.exe`, 1,94 MiB, SHA256 `7b6099f428d4c3269e9e5299f5dfa006a287b2e10a7d881319e64fbf35508e3d`. A cópia foi para a Área de Trabalho. A tela de instância, o login, a sala e a barra com Ativar som foram vistos no navegador. O exe já instalado nos PCs não muda sozinho. Sem commit. Sem GO/NO-GO.

### 2026-10-19 — visual da reunião — Grok
A reunião passou a usar fundo escuro, destaque verde, lista à esquerda e controles embaixo. O nome do participante vai no token da sala. Um id cru aparece como Você ou Participante. Sem GO/NO-GO.

### 2026-10-19 — som remoto sem ligar o microfone — Grok
O outro PC só ouvia depois de ligar o próprio microfone. A reunião agora mostra **Ativar som**, que chama `startAudio` no clique. O instalador já aberto não tem esse botão. Sem GO/NO-GO.

### 2026-10-19 — áudio de um lado não chega — Grok
No teste de 10 minutos, o microfone deste PC não saiu no outro. Câmera e tela já tinham passado. M03 segue aberto. Sem GO/NO-GO.

### 2026-10-19 — janela compartilhada nos dois PCs — Grok
M06 ficou `PASS`. Os dois lados compartilharam uma janela, a imagem apareceu no outro PC e sumiu ao parar. M03 em diante segue aberto. Sem GO/NO-GO.

### 2026-10-19 — monitor compartilhado nos dois PCs — Grok
M05 ficou `PASS`. Os dois lados compartilharam o monitor inteiro, a imagem apareceu no outro PC e sumiu ao parar. M06 em diante segue `NOT_RUN`. Sem GO/NO-GO.

### 2026-10-19 — dois PCs com mídia — Grok
O instalador abriu nos dois PCs e os dois entraram na mesma sala. Microfone, câmera e compartilhamento de tela funcionaram. Não houve medida de duração, resolução, rede distinta, parar e republicar, janela contra monitor, queda de 5 s, TURN, troca de dispositivo, minimizar nem diagnóstico. M01–M12 seguem `NOT_RUN`. F02-06 segue `BLOCKED`. Sem GO/NO-GO.

### 2026-10-18 — F05 a F07-02 no remoto — Grok
O shell, o diagnóstico, o compose e o instalador entraram nesta branch. Nada passou a `DONE`. Sem GO/NO-GO. O teste nos dois PCs ainda não rodou.

### 2026-10-18 — instalador Windows e CI de release — Grok
F07-02 ficou `IMPLEMENTED` na branch `task/F07-02-installer`. O bundle é NSIS por usuário, sem assinatura. `pnpm --filter @openmeet/desktop exec tauri build --bundles nsis` gerou `OpenMeet_0.1.0_x64-setup.exe`, 1,94 MiB. SHA256 `96762deb4217ae39e38131f70e3979d014b4b1de92e8a642da82786a415950ce`. `node --test scripts/installer-checksum.test.mjs` 3 pass. O workflow publica só numa tag `v*` e as actions estão presas por SHA. O GitHub Actions não rodou. O instalador não foi aberto. A01 segue sem PASS. Windows, Node v24.18.0, rustc 1.98.1. F08 segue `PENDING`. Sem commit. Sem GO/NO-GO.

### 2026-10-18 — Compose, TLS, TURN e backup — Grok
F07-01 ficou `IMPLEMENTED` na branch `task/F07-01-compose`. A stack de um nó está em `infra/compose`: Postgres 17.6, API, LiveKit v1.13.10 sem `--dev` e Caddy 2.10.2. O POC em `infra/livekit` não mudou. O YAML do LiveKit sai fora do Git. TURN só liga com domínio e certificados, ou com TLS externo. `node --test scripts/livekit-config.test.mjs scripts/pg-copy.test.mjs` 4 pass. O restore local apagou a linha 7 e a restauração devolveu 7. A imagem da API subiu, aplicou migration e `/health/ready` respondeu `database ok`. Windows, Node v24.18.0, Docker 29.8.1. A VPS, o certificado público e as duas redes não rodaram. F07-02 ficou `READY`. Sem commit. Sem GO/NO-GO.

### 2026-10-18 — diagnóstico e medição da reconexão — Grok
F06-01 ficou `IMPLEMENTED` na branch `task/F06-01-resilience`. A reunião mostra a última reconexão e exporta `openmeet-diagnostico.json` só com consentimento. O arquivo não leva token, JWT, Bearer nem e-mail. Sair durante a reconexão não vira falha. `pnpm --filter @openmeet/media test` 32 pass. `pnpm --filter @openmeet/media build` e `pnpm --filter @openmeet/desktop typecheck` exit 0. Windows, Node v24.18.0. A janela não foi aberta. A queda de 5 s não rodou. M01–M12 seguem NOT_RUN. F07-01 ficou READY. Sem commit. Sem GO/NO-GO.

### 2026-10-18 — bandeja, atalhos e sessão nativa — Grok
F05-01 ficou `IMPLEMENTED` na branch `task/F05-01-shell`, com a F04-04 ainda em espera. Fechar a janela esconde o app. A bandeja mostra, alterna microfone e câmera, e sai. Os atalhos globais só registram com consentimento; conflito não entra. O refresh vai para o cofre do Windows, uma entrada por origem, e o access token não é gravado. A preferência fica em JSON local. `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml --lib shell::tests` 5 pass. `pnpm --filter @openmeet/desktop typecheck` exit 0. Windows, Node v24.18.0, rustc 1.98.1. A janela não foi aberta. O instalador não rodou. M01–M12 seguem NOT_RUN. F06-01 ficou READY. Sem commit. Sem GO/NO-GO.

### 2026-10-18 — duração, métricas e dispositivos na reunião — Grok
F04-04 ficou `WAITING_VALIDATION` na `main`. A reunião troca entrada, saída e câmera sem novo join. O relógio continua na reconexão e some ao sair ou numa falha fatal. As métricas saem a cada 5 s. Sair de uma sala persistente deixa a sala na lista. Cinco câmeras cabem na grade. Áudio de sistema segue desligado. O refresh continua só na memória. `pnpm --filter @openmeet/media test` 28 pass. `pnpm --filter @openmeet/shared test` 18 pass. `pnpm --filter @openmeet/media build` e `pnpm --filter @openmeet/desktop typecheck` exit 0. Windows, Node v24.18.0. A janela não foi aberta. Os 60 min com cinco pessoas não rodaram. M01–M12 seguem NOT_RUN. F05-01 não começou. Sem GO/NO-GO.

### 2026-10-18 — compartilhamento e layout da reunião — Grok
F04-03 ficou `IMPLEMENTED` na `main`. O botão abre o seletor ou para a publicação. A tela remota fica em destaque; a local só ocupa o destaque se ninguém mais compartilha. O aviso nomeia monitor, janela ou guia, e some ao parar. Troca silenciosa da origem entra no diagnóstico. Áudio de sistema segue desligado. `pnpm --filter @openmeet/media test` 25 pass. `pnpm --filter @openmeet/desktop typecheck` exit 0. Windows, Node v24.18.0. A janela não foi aberta. F04-04 não começou. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — controles de volume, mute e câmera — Grok
F04-02 ficou `IMPLEMENTED` na `main`. O microfone e a câmera usam a publicação já existente da sessão. O volume e o silêncio de cada áudio remoto ficam no elemento local, sem pedido à API. `pnpm --filter @openmeet/media test` 19 pass. `pnpm --filter @openmeet/desktop typecheck` exit 0. Windows, Node v24.18.0. A janela não foi aberta. F04-03 não começou. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — correções das revisões numa branch só — Grok
Branch `main`, a partir de `task/F01-04-review`. F03-04 voltou para `IMPLEMENTED`. O boot abre `DATABASE_URL` e fecha a conexão no shutdown. Readiness responde `ok` ou `error`. Encerrar sala e remover membro chamam o LiveKit, revogam o token anterior e devolvem 502 se o SFU falhar, sem desfazer o banco. O access token carrega a sessão e morre no logout e na rotação; a outra sessão segue válida. Convite anterior à remoção não readmite; convite posterior readmite. CORS aceita PATCH e DELETE. Login e bootstrap têm limite, e `TRUST_PROXY=1` usa só o primeiro hop. ADR 0006 registra o token. O handler da janela libera microfone, câmera, tela e autoplay só na origem do app. `format:check` e `permissions: contents: read` entraram no CI. `cargo check` continua local. A UI de reunião do F04-01 entrou no mesmo commit.
`pnpm test` exit 0: workspace 9, shared 17, media 16, server 26, desktop 2. `pnpm typecheck`, `pnpm lint` e `pnpm format:check` exit 0. `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml` exit 0 em 1m29s. Windows, Node v24.18.0, pnpm 10.30.2. A janela não foi aberta. PostgreSQL externo e SFU ao vivo não rodaram. G3 não foi reaprovado. F02-06 segue `BLOCKED`. M01–M12 seguem NOT_RUN. Sem GO/NO-GO. Sem push.

### 2026-10-18 — UI de instância, salas e reunião — Grok
F04-01 ficou `IMPLEMENTED`. `GET /api/v1/instance` devolve nome, `v1` e se o bootstrap está aberto, sem segredo. A janela confirma essa origem antes do login, lista as salas e entra na reunião. Sair volta para a lista. `?poc=1` abre a prova de mídia. O ADR 0005 troca a CSP para `https:` e `wss:`, sem domínio pessoal. O refresh fica só na memória e não sobrevive ao reinício. `pnpm --filter @openmeet/shared test` 17 pass. `pnpm --filter @openmeet/server test` 18 pass, fail 0, Windows, PGlite. `pnpm --filter @openmeet/desktop typecheck` exit 0. A janela não foi aberta. A API no ar não foi reiniciada e segue sem banco. F03-04 segue `BLOCKED`. F04-02 não começou. M01–M12 seguem NOT_RUN. Sem commit. Sem GO/NO-GO.

### 2026-10-18 — revisão F01-04 — Claude
Branch `task/F01-04-review`, base `9b5bf94`, sem commit. Parecer em `docs/reviews/F01-04-review.md`. F01-04 segue `IMPLEMENTED`: o CI nunca rodou no GitHub. `pnpm format:check` falha em 5 arquivos. A seção Senha do ENVIRONMENT confere com o código. Windows 11, Node v24.18.0, pnpm 10.30.2. Não rodou `cargo check` nem a janela.
Achados: R1 alto, a CSP do desktop só conecta em `127.0.0.1:3000` e no domínio do VPS e impede o multi-instância do ADR 0003. R2 médio, CI sem `format:check` e sem `cargo check`. R3 médio, endpoints do ARCHITECTURE divergem do servidor e falta `GET /instance`. R4 baixo, CI sem `permissions`. R5 baixo, ADRs sem data e consequências, sem ADR do banco nem do token HMAC.
Próximo passo: ADR da CSP/HTTP do desktop antes do F04-01. Executor corrige R2–R4. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — revisão F03-04 concluída com bloqueios — Codex
Branch: `task/F03-04-auth-review`; base `d746a5eb35230b7c9806383286c45642ed20763d`, sem commit novo. Plataforma Windows/PowerShell, Node v24.18.0, pnpm 10.30.2.
Alterados: testes auth/rooms, PLAN, plano fase 03, HISTORY; criado `docs/reviews/F03-04-parecer.md`. Nenhuma alteração em código de produção.
Comandos/resultados: `pnpm --filter @openmeet/server test` exit 0, 15/15; `pnpm lint`, `pnpm typecheck`, `pnpm build` exit 0. Build avisa chunk >500 kB, não inclui instalador. `pnpm exec prettier --write apps/server/test/auth.test.ts apps/server/test/rooms.test.ts` exit 0.
Achados: A1 runtime sem banco; A2 moderação sem ação SFU; A3 access token sobrevive logout; A4 convite anterior readmite removido; M1 CORS impede PATCH/DELETE; M2 ausência de limitação de tentativas. Evidências e critérios no parecer. Caracterizações passam ao reproduzir defeitos, não aprovam segurança.
Estado final: F03-04 BLOCKED, G3 não aprovado; nenhum DONE. PGlite/inject e assinatura real, sem PostgreSQL externo, concorrência real ou mídia em dois PCs. M01–M12 não alterados; sem GO/NO-GO.
Próximo passo: executor corrige achados, atualiza expectativas dos testes e entrega para nova revisão/validação operacional.

### 2026-10-18 — início F03-04 — Codex
Branch: `task/F03-04-auth-review`. Dependência F03-03 IMPLEMENTED; F03-04 promovida de PENDING para READY antes da execução.
Escopo: revisão de auth/RBAC/convites/tokens, testes negativos e reprodução dos achados, sem alterar segurança em produção.
Arquivos previstos: `apps/server/test/auth.test.ts`, `apps/server/test/rooms.test.ts`, `docs/reviews/F03-04-parecer.md`, `PLAN.md`, `plans/phase-03-identity.md`, `HISTORY.md`.
Plano de testes: suíte server com PGlite e assinaturas reais, lint, typecheck e build; distinguir reprodução de falha de aceite. Sem validação de mídia por mocks; PostgreSQL externo e dois PCs não presumidos.

### 2026-10-18 — salas, convite e token LiveKit — Grok
F03-03 ficou `IMPLEMENTED`. Admin cria sala e conta. Convite guarda só o hash e vale uma vez. Participante entra com token de 10 minutos, sala e identidade opaca. Remoção e sala encerrada bloqueiam o join. `pnpm --filter @openmeet/server test` 15 pass, fail 0, Windows, PGlite. `/health/ready` segue `not_configured`. A API no ar não recebeu banco. F03-04 não começou. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — bootstrap, login e sessão — Grok
F03-02 ficou `IMPLEMENTED`. Bootstrap de um admin, login, refresh com rotação e logout. Senha em Argon2id (19456 KiB, 2 iterações, paralelismo 1). Sessão, bootstrap e senha ficam só como hash. `pnpm --filter @openmeet/server typecheck` exit 0. `pnpm --filter @openmeet/server test` 13 pass, fail 0, Windows, PGlite. `/health/ready` segue `not_configured`. A API no ar não recebeu banco. F03-03 não começou. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — schema de identidade — Grok
F03-01 ficou `IMPLEMENTED`. SQL `apps/server/drizzle/0001_identity.sql` e o schema Drizzle cobrem usuários, sessões, salas, memberships, convites, auditoria, settings e bootstrap. Só entram hashes. `pnpm --filter @openmeet/server typecheck` exit 0. `pnpm --filter @openmeet/server test` 11 pass, fail 0, Windows. A migration rodou duas vezes no PGlite, não no VPS. `/health/ready` segue `not_configured`. F03-02 não começou. Sem commit. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — teste de dois PCs vai para o fim — Grok
F03-01 ficou `READY` e depende de F02-01. F02-02–F02-06 continuam sem evidência e passaram para o fim do plano. F08 só segue com o GO. F03–F07 podem ser implementadas. M01–M12 seguem NOT_RUN. Sem GO/NO-GO.

### 2026-10-18 — o que ainda não rodou — Grok
M01–M12 continuam NOT_RUN. Não houve mídia nos dois PCs: microfone nos dois sentidos, câmera, tela e janela no segundo PC. M4, a permissão ao vivo num perfil limpo do app empacotado, não rodou. O Claude não deu GO nem NO-GO. F02-06 segue BLOCKED. F03+ segue PENDING.

### 2026-10-18 — câmera remota muda quando silencia — Grok
`TrackMuted` e `TrackUnmuted` atualizam o tile. Câmera silenciada deixa de ser quadro ao vivo e a tela mostra `vídeo pausado`. `pnpm --filter @openmeet/media test` 16 pass, build e typecheck do desktop exit 0. A janela não foi clicada. M01–M12 continuam NOT_RUN.

### 2026-10-18 — dispositivos mostram rótulo e o ativo — Grok
Depois da permissão, o rótulo aparece. Sem permissão, a lista diz `permissão pendente`. A lista atualiza no `MediaDevicesChanged` e marca o dispositivo ativo. `pnpm --filter @openmeet/media test` 15 pass, build e typecheck do desktop exit 0. A janela não foi clicada. M01–M12 continuam NOT_RUN.

### 2026-10-18 — mute do microfone continua capturando — Grok
`stopMicTrackOnMute` permanece `false`. Desligar o microfone silencia a publicação e não para a captura. M01–M12 continuam NOT_RUN.

### 2026-10-18 — G2 fecha em M01–M10 — Grok
G2 passa a ser M01–M10 mais os itens do ADR 0004. M11 fica no G4 e M12 no G3. Nenhum caso virou PASS. Sem GO/NO-GO. M01–M12 continuam NOT_RUN.

### 2026-10-18 — tauri build sem instalador — Grok
O release gerou `apps/desktop/src-tauri/target/release/openmeet-desktop.exe`. O MSI não saiu: o download do WiX parou em `timeout: global`. Não é CI PASS nem pacote instalável. M01–M12 continuam NOT_RUN.

### 2026-10-18 — CSP da POC e restos do template — Grok
A CSP de distribuição deixa a API local, `wss`, `blob:` e `mediastream:`. O comando `greet` e a permissão `opener:default` saíram. `cargo check` do shell exit 0. A janela não foi reaberta. M01–M12 continuam NOT_RUN.

### 2026-10-18 — desconexão mostra o motivo — Grok
Falha recuperável fica em `reconnecting`. Falha fatal fica em `fatal` com o `DisconnectReason`. Sair fica em `disconnected` com `CLIENT_INITIATED`. `pnpm --filter @openmeet/media test` 14 pass, build e `pnpm --filter @openmeet/desktop typecheck` exit 0. A janela não foi clicada. M01–M12 continuam NOT_RUN.

### 2026-10-18 — diagnóstico lê o relatório da faixa — Grok
O resumo mostra candidato `host`, `srflx` ou `relay`, fps e resolução de saída, `displaySurface`, `userAgent` e a versão do app. O jitter guardado é o pior. O RTT é o do par nominado com maior atraso. A sessão chama `getRTCStatsReport()` da faixa. `pnpm --filter @openmeet/media test` 13 pass, build e `pnpm --filter @openmeet/desktop typecheck` exit 0. A janela não foi clicada. M01–M12 continuam NOT_RUN.

### 2026-10-18 — erro de mídia aparece na tela — Grok
Microfone, câmera e tela mostram o erro no banner e travam o botão enquanto a ação está pendente. Cancelar o seletor de tela diz `NotAllowedError: permissão negada ou seleção cancelada`. `refreshStats` não rejeita mais a cada 5 s se o peer connection fechou. `pnpm --filter @openmeet/media test` 7 pass, build e `pnpm --filter @openmeet/desktop typecheck` exit 0. A janela não foi clicada. M01–M12 continuam NOT_RUN.

### 2026-10-18 — servidor lê o .env da raiz — Grok
`pnpm --filter @openmeet/server dev` e `start` usam `node --env-file-if-exists=../../.env`. Arquivo ausente não impede a subida. Variável já definida no terminal não é trocada. `pnpm --filter @openmeet/server test` 10 pass. O processo que aponta para o VPS não foi reiniciado. M01–M12 continuam NOT_RUN.

### 2026-10-18 — join do POC só em loopback — Grok
Com `POC_JOIN=1`, `HOST` fora de loopback impede o boot. A rota não é registrada quando o POC está desligado. Pedido com IP ou `Host` de fora responde 404 e não emite token. `pnpm --filter @openmeet/server test` 9 pass e typecheck exit 0. A API que já estava em `127.0.0.1:3000` recarregou: join local 200 para `wss://livekit.exemplo.com`, `Host` estranho 404. M01–M12 continuam NOT_RUN.

### 2026-10-18 — microfone local sem retorno — Grok
Achado A2: a faixa local de áudio não gera mais `<audio>`. `shouldAttachPlayback` recusa áudio local e mantém o áudio remoto. `pnpm --filter @openmeet/media test` 6 pass. `pnpm --filter @openmeet/media build` e `pnpm --filter @openmeet/desktop typecheck` exit 0. A janela não foi clicada. M01–M12 continuam NOT_RUN.

### 2026-10-18 — win-b connected na mesma sala do VPS — Grok
Operador confirmou Estado `connected` no outro PC. Log 20:09:38Z: `win-b` (`PA_UVaVaTfk9Rxc`) entrou em `poc` (`RM_4HqoVhrthNKj`) com `numParticipants` 1. 20:09:39Z: `participant active`, `connectionType` `udp`, candidato local na porta 7882. Dois clientes. M01–M12 continuam NOT_RUN.

### 2026-10-18 — campo de token colado no POC — Grok
`PocApp` entra com token colado e URL `wss` quando o campo Token não está vazio. Vazio, segue o `POST` local. `parsePastedJoin` recusa `ws` público. `pnpm --filter @openmeet/shared test` 7 pass. `pnpm --filter @openmeet/shared build` e `pnpm --filter @openmeet/desktop typecheck` exit 0. A janela Tauri não foi clicada daqui. M01–M12 continuam NOT_RUN.

### 2026-10-18 — win-a connected no LiveKit do VPS — Grok
Operador confirmou Estado `connected`. Log 19:38:09Z: sala `poc` (`RM_4HqoVhrthNKj`), participante `win-a` (`PA_z4SCQJ8dqtUp`). 19:38:10Z: `participant active`, `connectionType` `udp`, candidato local selecionado na porta 7882. Um cliente, SDK JS 2.23.0 no Edge/WebView. M01–M12 continuam NOT_RUN.

### 2026-10-18 — API local apontada para o LiveKit do VPS — Grok
Processo em `http://127.0.0.1:3000`, `POC_JOIN=1`, `LIVEKIT_URL=wss://livekit.exemplo.com`. Chave só no ambiente do processo e em `~\.openmeet-livekit.env`. `GET /health/live` 200. `POST /api/v1/poc/join` devolveu essa URL `wss` e um token de 300 caracteres, sem gravar o token. Bind `127.0.0.1`. M01–M12 continuam NOT_RUN.

### 2026-10-18 — UDP 7882 publicado no container do LiveKit — Grok
Só o container `<app-livekit>` foi recriado. Os outros containers não reiniciaram. Portas no host: `7881/tcp` e `7882/udp`. A `3478` ficou intocada porque um `turnserver` do host já escuta nela. `GET https://livekit.exemplo.com` respondeu 200 `OK`. O log passou a anunciar IP externo. Um novo deploy pelo Coolify regrava o compose e tira esse mapeamento. M01–M12 continuam NOT_RUN.

### 2026-10-18 — UDP do LiveKit não publicado — Grok
A aplicação `<app-livekit>` aceita mapeamento `7881:7881` e recusa qualquer sufixo `/udp` ou `/tcp`. Um serviço Compose `livekit-udp` (`<id-coolify>`) gravou `7881/tcp`, `7882/udp` e `3478/udp` no compose, ficou `starting:unknown` sem container e foi apagado. `GET https://livekit.exemplo.com` segue 200 `OK`. M01–M12 continuam NOT_RUN.

### 2026-10-18 — LiveKit no ar em livekit.exemplo.com — Grok
O serviço Compose ficava em `starting` e não criava container. Foi removido. No lugar, aplicação Docker `livekit` (`<app-livekit>`), imagem `livekit/livekit-server:v1.13.10`, deploy `<deploy>` terminou às 19:03:54Z. `GET https://livekit.exemplo.com` respondeu 200 `OK`. Chave continua só no Coolify e em `~\.openmeet-livekit.env`. As portas UDP do host ainda não foram publicadas: a API da aplicação recusou o formato `/udp`. M01–M12 continuam NOT_RUN.

### 2026-10-18 — LiveKit no Coolify, container ainda não sobe — Grok
Projeto OpenMeet (`<id-coolify>`), serviço `livekit` (`<id-coolify>`), domínio `https://livekit.exemplo.com`. Chave própria no Coolify e em `~\.openmeet-livekit.env`. Sem modo dev, sem chave no Git. Proxy ajustado para a porta 7880. O script chamava `livekit-server` e o binário é `/livekit-server`; isso foi corrigido. Às 18:36Z o status seguia `starting:unknown`, sem container, e o domínio respondia 526. M01–M12 continuam NOT_RUN.

### 2026-10-18 — minimizar e restaurar win-a — Grok
Operador minimizou a janela, esperou e restaurou. Confirmou Estado `connected` e a imagem da câmera de volta. Log 17:54:12Z: `win-a` ainda na sala `poc`, ping com rtt 5 ms. Nos 3 min anteriores não houve disconnect nem unpublish. Um só cliente, `tauri dev`. M10 continua NOT_RUN.

### 2026-10-18 — troca de câmera de win-a — Grok
Operador trocou o seletor Câmera e confirmou que a imagem mudou. A faixa segue `TR_VCZViSV3NBBur9`, origem CAMERA. O log do servidor não registra o id do dispositivo. Um só cliente, `tauri dev`. M09 continua NOT_RUN.

### 2026-10-18 — janela de win-a interrompida — Grok
Operador confirmou que a imagem da janela sumiu e o botão voltou. Log 17:46:42Z: faixa `TR_VSwpviyhEqCefW` unpublished, origem SCREEN_SHARE, `expectedToResume` false, perda de pacotes 0. Um só cliente, `tauri dev`. M06 continua NOT_RUN.

### 2026-10-18 — janela de win-a publicada — Grok
Operador escolheu uma janela e viu a imagem. Log 17:46:13Z: faixa nova `TR_VSwpviyhEqCefW`, tipo VIDEO, origem SCREEN_SHARE, 1920x1080, mime video/VP8. O log não separa janela de monitor. Um só cliente, `tauri dev`. Parada ainda não testada. M06 continua NOT_RUN.

### 2026-10-18 — tela de win-a interrompida — Grok
Operador confirmou que a imagem da tela sumiu e o botão voltou. Log 17:45:32Z: faixa `TR_VScmV9QoxjRddw` unpublished, origem SCREEN_SHARE, `expectedToResume` false, perda de pacotes 0 no fechamento. Um só cliente, `tauri dev`. M05 continua NOT_RUN.

### 2026-10-18 — tela de win-a publicada — Grok
Operador confirmou o compartilhamento da tela inteira. Log: faixa `TR_VScmV9QoxjRddw`, tipo VIDEO, origem SCREEN_SHARE, 1920x1080, mime video/VP8. Um só cliente, `tauri dev`. A parada ainda não foi testada. M05 continua NOT_RUN.

### 2026-10-18 — câmera de win-a publicada — Grok
Operador aceitou a permissão e viu a própria webcam. Log: faixa `TR_VCZViSV3NBBur9`, tipo VIDEO, origem CAMERA, 1280x720, mime video/VP8, simulcast. Um só cliente, `tauri dev`. M04 continua NOT_RUN.

### 2026-10-18 — F02-06 parecer provisório — Claude
Branch / commit: `task/F01-01-monorepo-bootstrap` / sem commit
Arquivos alterados: `docs/reviews/F02-06-parecer.md` (novo), `docs/adr/0004-capture.md`, `PLAN.md`, `HISTORY.md`. Nenhum código alterado.
Decisão tomada: parecer PROVISÓRIO, sem GO e sem NO-GO. F02-06 segue BLOCKED; F03+ não liberada.
Comandos executados: `pnpm typecheck`, `pnpm lint`, `pnpm test` (29/29), `pnpm build` com exit 0; `pnpm format:check` exit 1 (5 arquivos); `docker logs livekit-livekit-1`.
Resultados/artefatos: 4 achados Altos: PC B sem caminho de rede (A1), eco do microfone local (A2), LiveKit anunciando IP do container `172.19.0.2` (A3), `POC_JOIN` sem guarda de bind/Host (A4). Mais 6 Médios e 5 Baixos. Detalhes e linhas no parecer.
Testes manuais (máquina/rede): M01–M12 NOT_RUN. Nenhuma janela Tauri aberta pelo revisor.
Pendências e riscos: A1 exige decisão humana sobre VPS/TLS/TURN de teste. Grok e revisor escreveram na mesma worktree ao mesmo tempo.
Próxima tarefa: Grok corrige A2, A3, A4, B1, M3; humano decide a topologia A1. Ver "Próximos passos" no parecer.

### 2026-10-18 — microfone de win-a publicado — Grok
Operador aceitou a permissão e o botão ficou "Microfone ligado". Log: faixa `TR_AMvi3q8vCisJ6C`, tipo AUDIO, origem MICROPHONE, mime audio/red. Um só cliente, `tauri dev`. M03 continua NOT_RUN.

### 2026-10-18 — win-a connected no tauri dev — Grok
Operador confirmou Estado `connected`. Log do LiveKit: participante `win-a` ativo, ICE `connected`, par UDP `127.0.0.1:7882`, `connectTime` 32 ms, cliente Edge/WebView2 155. É `tauri dev`, não o app empacotado. M01–M12 seguem NOT_RUN.

### 2026-10-18 — ICE local do LiveKit — Grok
A janela conectou o sinal (`win-a`) e caiu em `fatal` / `could not establish pc connection`. O candidato host era o IP da rede Docker. Compose passou a `--node-ip 127.0.0.1`. Log de subida: `nodeIP` 127.0.0.1. Mídia ainda não retestada.

### 2026-10-18 — correção beforeDevCommand — Grok
`tauri dev` rodava `pnpm --dir .. dev` a partir de `apps/desktop` e caía em `apps/`, sem package.json. `beforeDevCommand` e `beforeBuildCommand` passaram a `pnpm dev` e `pnpm build`. Sem teste de mídia.

### 2026-10-18 — validação manual F02 iniciada — Grok
Branch / commit: `task/F01-01-monorepo-bootstrap` / sem commit
Comandos: `pnpm test` e `pnpm typecheck` exit 0. `docker compose -f infra/livekit/docker-compose.yml up -d`. API com `POC_JOIN=1` em `http://127.0.0.1:3000`.
Resultados: LiveKit `http://127.0.0.1:7880` HTTP 200. `GET /health/live` 200. `POST /api/v1/poc/join` 200, URL loopback, JWT com 3 partes, `cache-control: no-store`. Token não registrado.
Ambiente: Windows 11 25H2 build 26200, WebView2 155.0.4283.62, LiveKit 1.13.10. `.env` ausente; o servidor não lê esse arquivo, as variáveis foram só do processo.
Testes manuais: M01–M12 continuam NOT_RUN. Janela Tauri não aberta. Fase 3 não iniciada.
Próxima tarefa: operador abre `pnpm --filter @openmeet/desktop tauri dev` e confirma cada caso.

### 2026-10-18 — F02-02, F02-03, F02-04, F02-05, F02-06 — Grok
Branch / commit: `task/F01-01-monorepo-bootstrap` / sem commit
Arquivos alterados: `packages/shared`, `packages/media`, `apps/server/src/poc-join.ts`, `apps/server/src/app.ts`, `apps/desktop/src/poc`, `docs/POC_F02.md`, `docs/adr/0004-capture.md`, `PLAN.md`, `plans/phase-02-media-poc.md`, `.env.example`.
Decisão tomada: endpoint de token só com `POC_JOIN=1`, URL de sinal loopback `ws` ou `wss`, TTL 10m, grant de uma sala. Compartilhamento pede vídeo sem áudio de sistema. F02-06 não foi decidido.
Comandos executados: `pnpm typecheck`; `pnpm lint`; `pnpm test`; `pnpm build`.
Resultados/artefatos: typecheck, lint, teste e build com exit 0. Shared 6 testes, media 5, server 7, desktop 2, workspace 9. Vite 8.3.4 gerou o bundle do cliente (aviso de chunk > 500 kB). Nenhum cliente Windows foi aberto. LiveKit não foi religado nesta etapa.
Testes manuais (máquina/rede): M01–M12 NOT_RUN.
Pendências e riscos: F02-02 a F02-05 ficam WAITING_VALIDATION. F02-06 BLOCKED, dono Claude, sem evidência G2. F03+ congelada. CORS permite só origens locais do Tauri/Vite. Revisão externa ainda ausente.
Próxima tarefa: humano executa `docs/POC_F02.md` em dois Windows. Sem isso não há tarefa de produto elegível.

### 2026-10-18 — F01-01, F01-02, F01-03, F01-04, F02-01 — Grok
Branch / commit: `task/F01-01-monorepo-bootstrap` / sem commit
Arquivos alterados: monorepo pnpm (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.base.json`, `.npmrc`, `.prettierrc.json`, `eslint.config.mjs`), `apps/desktop` (create-tauri-app react-ts, identificador `com.openmeet.desktop`), `apps/server` (Fastify 5, health), `.github/workflows/ci.yml`, `docs/ENVIRONMENT.md`, `docs/POC_F02.md`, `infra/livekit/docker-compose.yml`, `.env.example`, `PLAN.md`, planos das fases 01 e 02.
Decisão tomada: fundação e SFU local apenas. Nenhuma feature de produto. Nenhuma tarefa marcada DONE. Credencial de dev do LiveKit não versionada; `.env.example` só tem placeholder.
Comandos executados: `pnpm install`; `pnpm lint`; `pnpm typecheck`; `pnpm test`; `pnpm build`; `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml`; `docker compose -f infra/livekit/docker-compose.yml config`; `docker compose -f infra/livekit/docker-compose.yml up -d` e `down`.
Resultados/artefatos: testes do workspace, do desktop e do server passaram. Typecheck e build (Vite 8.3.4 e `tsc` do server) passaram. ESLint passou depois de corrigir `URL` no teste. `cargo check` exit 0 em 4m29s, crate `tauri` 2.12.4. LiveKit 1.13.10 respondeu HTTP 200 em `http://127.0.0.1:7880` e o container foi removido. Plataforma: Windows, Node v24.18.0, pnpm 10.30.2, rustc 1.98.1, WebView2 155.0.4283.62.
Testes manuais (máquina/rede): M01–M12 NOT_RUN. Janela Tauri não foi aberta. Sem segundo PC.
Pendências e riscos: revisão Claude (F01-04/ADR/CSP `null` do template) e Codex ausentes; CI não rodou em remoto; Node local 24.18.0, blog LTS 24.22.0; Rust fora do PATH; pnpm avisou 12.14.0 e o repo ficou em 10.30.2; G2 bloqueado.
Próxima tarefa: revisão da fundação; depois F02-02 só com dois Windows reais.

## 2026-10-18 — criação do harness
- Estado: planejamento; nenhum código funcional implementado.
- Decisão: Windows primeiro, Tauri 2/React, Fastify/Postgres, LiveKit SFU, instâncias independentes.
- Execução: Grok como agente principal; Claude arquitetura/segurança; Codex QA/revisão.
- Bloqueio principal: compatibilidade real de captura monitor/janela com WebView2; POC exige dois Windows em redes diferentes.
- Próxima tarefa: F01-01.

### 2026-10-23 — F09-08 — Codex
Branch / commit: `codex/F09-08-server-presence` / commit que contém este registro.
Arquivos alterados: migration `0007_server_presence.sql`; schema, rotas, serviço e registro efêmero da API; modelo compartilhado; UI desktop/web; allowlist nativa; testes; SPEC, PLAN, arquitetura e ADR 0017.
Decisão tomada: todos os membros ativos do servidor aparecem na lista mesmo fora de salas. Heartbeat autenticado fica somente na memória da API: atividade recente é online, cinco minutos inativo ou página oculta é ausente e 75 segundos sem heartbeat é desconectado. O dono governa a invisibilidade e decide se dono/moderadores podem identificá-la; membros comuns veem invisíveis como desconectados. O banco persiste somente a política e a preferência.
Comandos executados: `pnpm test`; `pnpm typecheck`; `pnpm lint`; `pnpm format:check`; `pnpm --filter @openmeet/desktop build`; `pnpm --filter @openmeet/desktop build:web`; `cargo test session::tests --lib` com o Cargo do usuário; `git diff --check`.
Resultados/artefatos: 210 testes TypeScript passaram (scripts 24, shared 45, media 52, server 73, desktop 16); typecheck, lint, formatação e `git diff --check` passaram; bundles desktop e web passaram. Seis testes Rust da sessão passaram. O primeiro format check encontrou o teste da migration sem formatação e dois JavaScripts vendorizados do MediaPipe; o teste foi formatado e os artefatos externos foram excluídos do Prettier antes da repetição final.
Testes manuais (máquina/rede): não executados; nenhum segundo cliente nem janela do produto foi aberto nesta tarefa.
Pendências e riscos: reiniciar a API apaga a presença até o próximo heartbeat; fechar abruptamente pode levar até 75 segundos para aparecer desconectado. A UI, minimizar/ausência, fechar e a privacidade entre duas contas exigem validação real. F09-08 fica `WAITING_VALIDATION`, nunca `DONE`.
Próxima tarefa: abrir dois clientes com contas no mesmo servidor e validar verde, âmbar, vermelho, invisível comum e invisível visível ao dono/moderador conforme política.

## Template de registro
```
### YYYY-MM-DD HH:mm — TASK-ID — Agente
Branch / commit:
Arquivos alterados:
Decisão tomada:
Comandos executados:
Resultados/artefatos:
Testes manuais (máquina/rede):
Pendências e riscos:
Próxima tarefa:
```

## F13-09 — anexos (2026-10-27, branch `task/F13-09-anexos`)
- API: `POST /api/v1/rooms/:id/attachments` (base64 em JSON, tipo pelos bytes: PNG/JPEG/GIF/WebP com medidas, resto `application/octet-stream`), `GET /api/v1/attachments/:id` sempre `Content-Disposition: attachment` + nosniff + CSP sandbox; `attachmentIds` no envio (transação, só upload próprio não enviado < 24 h); órfãos purgados a cada hora; `ATTACHMENT_MAX_BYTES` (padrão 10 MiB, 413 acima); 20 MiB/min e 30 pendentes por pessoa. `src/rooms/attachments.ts`, `test/attachments.test.ts`.
- Rust: `attachments.rs` (`instance_attachment` para prévia, `instance_attachment_save` grava em Downloads com nome seguro, Zone.Identifier e mostra no Explorer); rota de upload em `allowed_call` com timeout 120 s.
- Cliente: `ChatFiles.tsx` (prévia, visualizador, download), clipe/colar/arrastar na `TextRoom.tsx`, stubs web em `web/native.ts`, `instancePath`.
- Validação (Windows 11): `pnpm typecheck`, `pnpm lint`, `prettier --check`, `pnpm test` (shared 60, media 77, server 101, desktop 32, scripts 27), `cargo test` (31), `pnpm --filter ./apps/desktop build` e `build:web` passam. Web local (PGlite, Ana no navegador + Dono pela API): upload de PNG real com prévia, PNG falso e SVG viraram arquivo, envio, visualizador, mensagem do Dono com anexo ao vivo, cabeçalhos de download conferidos com a outra conta.
- 375 px (web local, 2026-10-27): composer com dois arquivos, mensagem com imagem 1600×900 e arquivo, sem rolagem horizontal. Defeito achado e corrigido: a prévia encolhia na largura e mantinha a altura (faixas); agora usa `aspect-ratio` (285×160, 16:9).
- Clique real em "Baixar" na web (autorizado pelo usuário, 2026-10-27, navegador do app): `GET /api/v1/attachments/:id` 200 e aviso "Baixado: relatorio.txt". Depois da confirmação do usuário no navegador, `relatorio.txt` ficou em `%USERPROFILE%\Downloads` com 19 bytes, idêntico ao enviado.
- Falta: `.exe` real (prévia e salvar em Downloads). DM (F13-11) precisa estender `readAttachment` para `dm_id`. Estado: WAITING_VALIDATION.

## Integração F13-07/08/09/11 (2026-10-27, branch `task/F13-integracao`)
- F13-09 juntada na integração (que já tinha F13-07, F13-08 e F13-11), mantendo os dois lados em 13 arquivos. Anexos valem também em DM: `POST /api/v1/dms/:id/attachments` e `attachmentIds` no envio da DM; o download confere a leitura pela mensagem (`requireReadableMessage`), então só membros da DM baixam (dono do servidor recebe 404). Novo teste em `test/attachments.test.ts`. A tela de DM (F13-12) ainda não tem o clipe; ela deve reaproveitar `ChatFiles.tsx`.

## F13-10 — emoji próprio do servidor (2026-10-27, branch `task/F13-10-emoji`, a partir da `main` b0a49fe)
- Sem migração: `server_emojis` já estava na 0011. API em `apps/server/src/rooms/emojis.ts`: `GET /api/v1/emojis` (todos os servidores da pessoa), `GET|POST /api/v1/servers/:id/emojis`, `GET /api/v1/emojis/:id` (imagem, nosniff, CSP sandbox, imutável), `POST /api/v1/emojis/:id/rename|delete`. Dono e moderador mexem; participante 403, não membro 404. Remoção é `deleted_at`: o nome fica para o texto antigo.
- Limites: PNG/GIF/WebP pelos bytes (`sniffEmoji` no shared, GIF animado pela contagem de quadros, WebP animado pelo VP8X), até 256 KB (`emoji_too_large` 413), lado até 256 px, 50 estáticos e 50 animados por servidor (ADR 0024; `emoji_limit` 409), nome `[A-Za-z0-9_]{2,32}` único sem maiúsculas por servidor (`emoji_name_taken` 409). Trava na linha do servidor contra corrida. Evento SSE `emoji.updated` `{ serverId }` para os membros.
- Texto: `<:nome:id>` (ADR). A leitura reescreve o corpo: emoji removido, de outro servidor (sala) ou de servidor do qual o autor não é membro (DM) vira `:nome:`; renomeado mostra o nome atual. `MessageView.emojis` lista `{ id, name, animated, removed }` do corpo e das reações. Reação `custom:<id>` só entra com emoji vivo do servidor da sala (DM: de servidor da pessoa); tirar a reação sempre vale.
- Cliente: `apps/desktop/src/meeting/emojis.tsx` (imagem por blob, seletor com abas Padrão + um por servidor, gerenciar: enviar/renomear/remover; estático vira 128 px no cliente, animado vai como está). No composer, `:nome:` vira token no envio (`emojiWire`, fora de código) e volta na edição (`emojiDisplay`). Emoji removido com a sala aberta vira `:nome:` sem recarregar. Mexida mínima em `TextRoom.tsx` e só textos de erro em `MeetingApp.tsx`.
- Rust: `instance_emoji` (PNG/GIF/WebP, 256 KB), rotas em `allowed_call`, permissão e capability; `instancePath` e stub `fetchEmoji` em `web/native.ts`.
- Validação (Windows 11, 2026-10-27): `pnpm typecheck`, `pnpm lint`, `pnpm test` (shared 65, media 77, server 111, desktop 34, scripts 27), `cargo test` (33), `pnpm --filter ./apps/desktop build` e `vite build --mode web` passam. Testes do plano em `apps/server/test/emojis.test.ts`: participante 403, acima de 256 KB e do limite de 50 recusados, nome repetido 409, emoji de outro servidor não resolve na sala (texto e reação), removido vira `:nome:`.
- Web local (API PGlite com `buildApp`, Dono no navegador do app, Ana pela API): `:festa:` pelo seletor sai como imagem; mensagem e reação `custom:` da Ana chegam ao vivo com imagem; participante recebe 403 ao enviar; remover pelo "Gerenciar emojis" troca mensagem e reação por `:ok_verde:` na hora. 375 px sem rolagem horizontal.
- Falta: `.exe` real (`instance_emoji`), DM na UI (F13-12) passar `usable` com todos os servidores da pessoa. Estado: WAITING_VALIDATION.

## Correção — câmera, microfone e desfoque (2026-10-28, branch `fix/camera-mic-desfoque`)
- `OverconstrainedError` ao ligar câmera (desktop) e câmera/mic (web) sem permissão prévia: antes da permissão o navegador lista dispositivos com `deviceId` vazio; sem nada salvo, `storedDevice` devolvia `""`, casava com eles e `selectDevice` gravava `{ exact: "" }` nos defaults do LiveKit. Agora sem dispositivo salvo usa o padrão do sistema (`MeetingApp.tsx`).
- Desfoque na web abortava com "both async and sync fetching of the wasm failed": o servidor web ignorava `.wasm` e `.tflite` em `media/`. Tipos adicionados em `apps/server/src/web-client.ts`, com teste.
- Validação (Windows 11, 2026-10-28): `tsx --test test/web-client.test.ts` (5 pass), typecheck de desktop e server passam. Sem teste com câmera real nem navegador. Estado: WAITING_VALIDATION.

## ADR 0026 — POC do Fluent UI v9 (2026-10-28, branch `poc/fluent-ui`)
- Dependências fixas: `@fluentui/react-components` 9.75.0, `@fluentui/react-icons` 2.0.344, `@griffel/vite-plugin` 1.0.1 (dev). Página isolada `apps/desktop/fluent-poc.html` + `src/poc/FluentPoc.tsx` (Button, Dialog, Menu, TabList, temas light/dark/HC), build com `FLUENT_POC=1 vite build` em `dist-poc/`, servida por `vite preview` com a CSP de produção em cabeçalho (`.claude/launch.json`, `fluent-poc`).
- Com `style-src 'self'`: página sem estilo, 14 `<style>` vazios bloqueados. Extração do plugin não aceita os `__styles` pré-compilados do Fluent (erro de build).
- Com `style-src 'self' 'sha256-47DEQ…'` (hash do `<style>` vazio): tokens aplicados (`--colorBrandBackground` #0f6cbd), menu, diálogo e os três temas renderizam, contador de `securitypolicyviolation` em 0. Bundle da POC: 530 kB (151 kB gzip).
- Validação: Chromium do painel do app, Windows 11. Sem build Tauri/WebView2 real. CSP com o hash aplicada em `tauri.conf.json` e `web-client.ts` com aprovação do usuário (2026-10-28); `web-client.test.ts` 5 pass, desktop `pnpm test` 36 pass, typecheck ok. Falta WebView2 real na primeira tela migrada. Estado: WAITING_VALIDATION.

## ADR 0026 — primeira tela no Fluent (2026-10-28, branch `poc/fluent-ui`)
- `FluentProvider` (`webDarkTheme`, fundo transparente) na raiz em `App.tsx`; o app segue só escuro até todas as telas migrarem. `ShellConsent` usa `Switch`/`Caption1`; `UpdateNotice` usa `Card`/`Button` com ícone Fluent. CSS morto removido (`.update-*`, `.shortcuts p/label`).
- Validação (Windows 11): `pnpm typecheck`, `pnpm lint`, desktop `pnpm test` 36 pass, `pnpm build` (JS 1.313 kB, 361 kB gzip). `tauri build --no-bundle` e o `.exe` aberto com depuração remota do WebView2: `FluentProvider` com token `--colorBrandBackground` #115ea3, 9 regras Griffel inseridas, 0 mensagens de CSP no log após reload.
- Falta: ver `ShellConsent` e `UpdateNotice` na tela (exige instância configurada e uma atualização publicada). Estado: WAITING_VALIDATION.

## ADR 0026 — servidores e salas no Fluent (2026-10-28, branch `poc/fluent-ui`)
- `MeetingApp.tsx`: botões de ícone da barra de salas (membros, criar sala, configurações, remover sala, desconectar pessoa) viraram `IconAction` (`meeting/fluent.tsx`: `Button` subtle + `Tooltip`); ícones da barra de servidores e das salas trocados por `@fluentui/react-icons`; "encerrada" é `Badge`; formulário de criar sala usa `Field`/`Input`/`Select`/`Button`. `.mobile-members-button` ganhou especificidade para vencer o `display` do Griffel.
- Validação (Windows 11, 2026-10-28): typecheck, lint, desktop `pnpm test` 36 pass, `pnpm build`. Web local (API PGlite + `vite --mode web`, conta de teste): servidor com 3 salas (voz, temporária, texto), ícones e tooltips certos, lixeira no hover, formulário de criar sala abre. O CSS global antigo de `label`/`input`/`button` ainda pinta por cima de parte dos campos Fluent; some quando os estilos globais forem removidos no fim da migração.
- Falta: `.exe` real e conferir mobile (375 px). Estado: WAITING_VALIDATION.

## ADR 0026 — controles da sala no Fluent (2026-10-28, branch `poc/fluent-ui`)
- Painel de voz e rodapé da conta: sair (`IconAction` com `CallEndRegular`), Câmera/Tela como `ToggleButton` (`Video*`, `ShareScreenStartRegular`), microfone `IconAction` (`Mic*`), ensurdecer `ToggleButton` + `Tooltip` de descrição.
- Validação (Windows 11): typecheck, lint 0 achados, desktop `pnpm test` 36 pass, `pnpm build` (JS 1.425 kB, 391 kB gzip). Sem teste visual em chamada: a API local não tem LiveKit. Estado: WAITING_VALIDATION.

## ADR 0026 — chat de texto no Fluent (2026-10-28, branch `poc/fluent-ui`)
- `TextRoom`: cabeçalho (fixadas/buscar como toggle, Fechar), ações da mensagem, confirmações, composer (emoji/anexo) e botões de texto viraram `IconAction`/`Button`. `IconAction` ganhou `pressed` (vira `ToggleButton`) e `expanded`. Reações, resultados e lista de menções seguem nativos.
- Validação (Windows 11): typecheck, desktop `pnpm test` 36 pass, `pnpm build` ok. Sem teste visual (precisa API + conta). Estado: WAITING_VALIDATION.

## ADR 0026 — DMs no Fluent (2026-10-28, branch `poc/fluent-ui`)
- `DirectMessages`: novo grupo e pessoas do grupo como `IconAction` (`AddRegular`, `PeopleAddRegular`); seletor de pessoas, cartão do membro, bloquear, renomear (`Input`), adicionar e sair do grupo como `Button`. Itens da lista de conversas seguem nativos.
- Validação (Windows 11): typecheck, desktop `pnpm test` 36 pass, `pnpm build` ok. Sem teste visual (precisa API + conta). Estado: WAITING_VALIDATION.

## ADR 0026 — menu da conta no Fluent (2026-10-28, branch `poc/fluent-ui`)
- `details.account-menu` virou `Menu` (gatilho `SettingsRegular` com `Tooltip`; Perfil, Atualizar, Configurações, Trocar instância, Sair da conta com ícones). Fechamento por clique fora e Esc agora é do Fluent; CSS `.account-menu` removido do `App.css`.
- Validação (Windows 11): typecheck, desktop `pnpm test` 36 pass, `pnpm build` ok. Sem teste visual (precisa API + conta), incluindo 375 px. Estado: WAITING_VALIDATION.

## ADR 0026 — diálogos no Fluent (2026-10-28, branch `poc/fluent-ui`)
- Novo `ConfirmDialog` (`fluent.tsx`, `modalType="alert"`, confirmar em vermelho, Esc/fundo cancelam salvo com pedido em andamento) para desconectar participante e remover sala/servidor (antes `inline-form`). Perfil virou `Dialog` com `DialogTitle` + fechar; conteúdo interno igual. Configurações do servidor e adicionar servidor seguem no modal antigo.
- Validação (Windows 11): typecheck, eslint 0 achados, desktop `pnpm test` 36 pass, `pnpm build` ok. Sem teste visual (precisa API + conta). Estado: WAITING_VALIDATION.

## ADR 0026 — modais restantes no Fluent (2026-10-28, branch `poc/fluent-ui`)
- Adicionar servidor e configurações do servidor viraram `Dialog` (título + fechar, conteúdo igual). CSS `.modal-backdrop`/`.app-modal` removido; a regra móvel `.call-area:has(.modal-backdrop)` saiu porque o `Dialog` usa portal no `body`.
- Validação (Windows 11): typecheck, eslint, desktop `pnpm test` 36 pass, `pnpm build` ok. Sem teste visual (precisa API + conta), incluindo 375 px. Estado: WAITING_VALIDATION.

## ADR 0026 — teste visual das telas migradas (2026-10-28, branch `poc/fluent-ui`)
- Web local (Chrome do app, API PGlite 3020 + vite 1460, conta de teste): adicionar servidor, criar sala, chat (enviar, ações por hover, fixar como toggle, painel de fixadas, remover inline), menu da conta, Perfil, configurações do servidor, `ConfirmDialog` de remover servidor/sala; 375 px: remover sala, menu, chat, novo grupo de DM. Funciona.
- Corrigido no teste: `.danger-text` não pintava `Button` do Fluent (agora `.fui-Button.danger-text`); kick/remover sala trocavam o celular para a aba de chamada (sobra do `inline-form`); "Fechar" do chat em `size="small"`.
- Não testado: conversa de DM (precisa 2ª conta), chamada (sem LiveKit), `.exe`. Notado, pré-existente: sala sem identificador dá "Os dados não foram aceitos"; cabeçalho do chat quebra linha a 800 px com membros aberto.

## ADR 0026 — limpeza de CSS e ícones (2026-10-28, branch `poc/fluent-ui`)
- Premissa do handoff corrigida: `Icons.tsx` ainda é usado e restam ~140 controles nativos (emojis, sons, cards, formulários), então apagar o CSS global quebraria a UI. Feito: regras globais de `button` passam a valer só para `button:not(.fui-Button)` (o Fluent não é mais pintado por cima); `.fui-Button.danger` para o botão vermelho do grupo de DM; 12 ícones sem uso removidos de `Icons.tsx`.
- Validação (Windows 11): typecheck, eslint, desktop `pnpm test` 36 pass, `pnpm build` ok; tela conferida no web local (chat, configurações do servidor, vermelho de remover). Estado: WAITING_VALIDATION.

## ADR 0026 — controles nativos restantes no Fluent (2026-10-28, branch `poc/fluent-ui`)
- Migrados para `Button`/`IconAction`/`Field`+`Input`/`Select`/`Checkbox`/`Slider`: configurações (dispositivos, desfoque, notificações, exportar), login/instância/convite, perfil e servidor (campos, convite, presença), painel de dispositivos da chamada, cards, arquivos do chat, DMs, busca do chat, emojis, sons, nível de notificação. Ícones dentro de botões agora são `@fluentui/react-icons`; `Icons.tsx` fica só com logo, sinal, # e pessoas.
- Mantidos nativos de propósito (layout próprio): abas móveis, trilho de servidores, linhas de sala/membro/chat/reação/menção/emoji, botões redondos `.ctl` do dock, Destaque/Grade, textareas do composer e edição, volume por card, seletores de arquivo.
- Tema: `createDarkTheme` com rampa verde do accent (#15803d), senão o primário ficava azul. CSS global de `button`/`label` agora em `:where(:not(.fui-*))` (especificidade zero, não sobe acima das classes do app). `.icon-btn` removido; × dos membros com 44 px no móvel.
- Validação (Windows 11): typecheck, eslint src, desktop `pnpm test` 36 pass, `pnpm build` ok; tela conferida no web local (configurações do servidor, página de configurações, painel de membros em 375 px). Sem chamada (LiveKit) nem `.exe`. Estado: WAITING_VALIDATION.

## ADR 0026 — auditoria visual e padronização (web) (2026-10-28, branch `poc/fluent-ui`)
- Escala única = rampas do Fluent: espaçamento 2/4/6/8/10/12/16/20/24/32, raio 4/6/8 (+círculo), fonte 10/12/14/16/20/24/28. Script encaixou 68 valores fora da régua no `App.css` (ex.: 13→14 px de fonte, 14→16 de padding, raio 10/16→8).
- 77 seletores legados por descendente (`X span`, `X input`, `X button`…) ganharam `:where(:not([class*="fui-"]))`: não atingem mais o interior do Fluent (ex.: ícones de 12 px no cabeçalho do servidor). Mantidos de propósito: fonte 16 px anti-zoom do iOS e alinhamento de `.modal-section > button`.
- Toque (≤900 px): todo `Button`, `Input`, `Select` e `MenuItem` do Fluent com 44 px. Desktop: todo botão de ícone 24 px com ícone de 20 px (medido no DOM).
- Corrigido: seções dos diálogos alinhadas ao título (padding horizontal 0); seletor de notificação do chat em linha própria no celular (cortava texto); "Configurações" no celular agora troca para a aba onde a página aparece.
- Validação (Windows 11): typecheck, eslint src, desktop `pnpm test` 36 pass, `pnpm build` ok; web local conferido em 1280 px e 375 px (login, salas, chat, menu, configurações, diálogos). Estado: WAITING_VALIDATION.
- Desktop (`.exe` release do código atual, Windows 11, WebView2, 1456 px, só visualização na instância real): barra de salas, chat, membros, menu da conta (com Trocar instância) e configurações do servidor iguais ao web, ícones 20 px, sem quebras. Pendente estético: botões subtle e checkboxes ficam recuados ~8 px do texto da seção (padding interno do Fluent).
- Alinhamento: checkbox do Fluent com `margin-inline-start: -8px` (caixa alinha ao texto); "Remover servidor" isolado virou `secondary`. Conferido no web; testes 36 pass, build ok.
- Campos x botões: neutros do tema Fluent agora seguem a paleta do app (superfície #1f2423, borda #3a423f, hover/pressed), e a linha inferior do campo usa a mesma cor da borda. Campos e botões ficam com 32 px (44 px no toque), raio 4 e mesma borda. O contorno de foco global saiu dos campos Fluent, que agora mostram só o sublinhado verde. Conferido no web em 1280 e 375 px; testes 36 pass, build ok.

## ADR 0026 — POC removido (2026-10-28, branch `poc/fluent-ui`)
- Saíram `apps/desktop/fluent-poc.html`, `src/poc/FluentPoc.tsx`, o bloco `FLUENT_POC` do `vite.config.ts` e `dist-poc/` do `.gitignore`. Validação: typecheck, eslint, `pnpm test` 36 pass, `pnpm build` e `pnpm build:web` ok.

## S-02 — tela de usuários da instância (2026-10-29, branch `main`)
- Configurações ganham "Usuários da instância", só para o administrador: criar conta (usuário, nome, senha, participante/moderador), listar, trocar senha, desativar/reativar. Usa as rotas `/api/v1/admin/users*` que já existiam; o filtro de caminhos do cliente passou a aceitá-las (`packages/shared/src/instance.ts`). Novos: `packages/shared/src/accounts.ts`, `apps/desktop/src/meeting/Accounts.tsx`, teste `packages/shared/test/accounts.test.ts`.
- Validação (Windows 11): `pnpm typecheck` ok, eslint ok, shared accounts/instance/meeting 38 pass. Não conferido no navegador (sem Postgres/API local). Estado: WAITING_VALIDATION.

## ADR 0010 — Google só cria conta com convite (2026-10-29, branch `main`)
- Conta Google desconhecida só nasce se o login começou com um convite de servidor válido. `POST /auth/google/start` aceita `invite`; o hash fica em `oauth_logins.invite_hash` (migration `0012_google_invite.sql`). Sem convite: `invite_required` na página e no poll, nenhum usuário criado. Conta existente entra sem convite. O cliente manda o convite pendente da mesma instância.
- Validação (Windows 11): `pnpm typecheck` ok, eslint ok, server google/schema/invite 14 pass, shared 78 pass. Não testado contra o Google real. Estado: WAITING_VALIDATION.

## ADR 0010 — páginas públicas de privacidade e termos (2026-10-29, branch `main`)
- A API serve `/privacidade` e `/termos` (HTML estático, sem script, CSP `default-src 'none'`), links pedidos pela tela de consentimento do Google. Novo `apps/server/src/legal-pages.ts` e teste `legal-pages.test.ts`; DEPLOYMENT.md cita os links.
- Validação (Windows 11): server tsc ok, eslint ok, teste 1 pass. Texto genérico para instância privada; operador deve revisar. Estado: WAITING_VALIDATION.

## 2026-10-29 — Sessões por aparelho (ADR 0028)
- Branch `main`. Migration `0014_session_client.sql`: `refresh_sessions` guarda tipo de cliente (web/desktop, decidido pelo servidor), versão (`x-openmeet-version`) e user agent.
- `GET /api/v1/admin/users` devolve `sessions` por conta; o painel web lista cada aparelho com versão, navegador/sistema e último acesso.
- Desktop esconde o painel de contas (rotas admin bloqueadas por S-06); usa `__WEB__` para não vazar código nativo no bundle web.
- Testes (Windows 11): shared 79/79, server 125+/0 falhas, desktop 44/1 — a falha "atalhos globais" no bundle web é anterior (DesktopOffer, RF-27).
- Pendente: verificação manual no navegador e no .exe; sessões antigas aparecem como "Cliente desconhecido" até o próximo refresh.

## 2026-10-29 — Editar e reordenar salas
- Migration `0015_room_position.sql` (`rooms.position`). Rotas `POST /api/v1/rooms/:id/rename` e `POST /api/v1/servers/:id/rooms/order` (dono/moderador; a ordem precisa listar todas as salas vivas uma vez). Liberadas no filtro do cliente e no `allowed_call` do Rust.
- UI: lápis ao lado da lixeira abre "Editar sala"; arrastar reordena dentro do grupo (voz ou texto). Voz primeiro, texto depois, com divisória; ícones centralizados na linha.
- Testes: shared 79/0, server 126/0 (novo teste de rename/ordem), cargo allowed 2/0, desktop 44/1 (falha antiga "atalhos globais").
- Pendente: teste manual de arrastar no .exe e na web.

## 2026-11-04 — F15-01 perfis de compartilhamento de tela

Branch `task/F15-01-qualidade-tela`. ADR 0029 (proposto), com base na análise do cliente público do salinha.live. Novo `screen-quality.ts` e `setScreenShare(enabled, audio, mode)`. Comandos: `pnpm --filter @openmeet/media typecheck` e `test`, 80/80 passando, no Windows 11. Testes antigos de opções de captura passaram a usar `screenCapture`. Riscos: banda e CPU maiores, VP9 não provado no SFU real. Próximo passo: chamada real nos dois perfis, depois F15-02 (UI).

## 2026-11-04 — F15-02 seletor de perfil da tela

ADR 0029 aceito. Seletor na barra da chamada, salvo por aparelho. Typecheck, lint ok; teste desktop com 1 falha preexistente (web.test.mjs, atalhos globais). Falta inspeção visual e chamada real.

## 2026-11-04 — F15-03 adaptiveStream e dynacast

Room criado com `roomOptions()`. Mídia 81/81, typecheck e lint ok. Risco: vídeo pausado em card escondido demorar a voltar. Falta chamada real com 3+ pessoas.

## 2026-11-04 — F15-04 buffer baixo no vídeo da tela

`jitterBufferTarget = 0` só no vídeo de tela recebido. Mídia 82/82. Riscos: travadas com rede ruim e dessincronia com o áudio do PC. Falta medição real.

## 2026-11-04 — F15-05 RNNoise no microfone

ADR 0030 proposto. Dependência @sapphi-red/web-noise-suppressor 0.4.1 (MIT) + RNNoise (BSD-3), assets em public/media/rnnoise, switch nos ajustes. Mídia 83/83, lint ok, desktop com 1 falha preexistente. Riscos: CPU e contexto a 44,1 kHz. Falta chamada real.

ADR 0030 aceito pelo usuário em 2026-11-04.

## 2026-11-06 — F09-03 correção da tela cheia

- Branch/commit: branch corrente, commit ainda não criado. Escopo: corrigir a regressão visual do modo tela cheia sem alterar captura ou transporte de mídia.
- `apps/desktop/src/App.css`: a grade externa passa de quatro áreas para somente `call` durante a tela cheia; em viewport web estreita, a navegação móvel é escondida e sobra uma única linha para a chamada.
- `apps/desktop/test/scaffold.test.mjs`: teste estrutural impede que as regras desktop e web estreita voltem a preservar o mapa parcial.
- Windows 11, 2026-11-06: `node --test apps/desktop/test/scaffold.test.mjs` PASS (5/5); typecheck do desktop, ESLint de `src` + teste, Prettier dos arquivos alterados, build desktop e build web PASS. A suíte desktop completa avançou por 34 testes sem falha, incluindo a nova regressão, mas ficou sem progresso nos testes paralelos de bundle e foi interrompida; não é registrada como PASS.
- Risco restante: conferir numa chamada real no `.exe` e no navegador; até lá F09-03 não é `DONE`.

## 2026-11-06 — F09-03 auditoria de overflow em modais

- Branch/commit: branch corrente, commit ainda não criado. Escopo: corrigir controles e conteúdo que ultrapassam modais, sem alterar fluxos ou componentes funcionais.
- `apps/desktop/src/App.css`: todos os `DialogSurface` Fluent passam a respeitar o viewport; corpo, conteúdo, formulários e seções podem encolher; `Input`/`Select`/campos nativos ficam limitados a 100%; títulos e dicas longos quebram linha; a coluna de imagem deixa de impor largura mínima.
- `apps/desktop/test/scaffold.test.mjs`: teste estrutural para limites do modal, clipping horizontal e encolhimento dos controles.
- Windows 11, 2026-11-06: Prettier PASS; teste estrutural do desktop PASS (6/6); typecheck e ESLint PASS; builds desktop e web PASS. Os builds mantêm o aviso preexistente de chunk principal acima de 500 kB.
- Pendente inspeção visual nos modais reais em viewport estreito e no `.exe`.

## 2026-11-06 — F09-03 destaque automático do compartilhamento

- Branch/commit: branch corrente, commit ainda não criado. Escopo: destacar automaticamente uma tela nova sem bloquear escolhas locais posteriores.
- `packages/media/src/layout.ts`: `newShareCard` detecta compartilhamentos ainda não vistos e prioriza o remoto; teste cobre prioridade e reação única.
- `apps/desktop/src/meeting/MeetingApp.tsx`: ao chegar uma tela, fixa seu card, muda Grade para Destaque e sai de tela cheia; a lista de telas vistas é atualizada a cada mudança, então fixar outro card ou voltar à Grade depois não é revertido.
- Windows 11, 2026-11-06: Prettier PASS; mídia 84/84 PASS; build e typecheck da mídia PASS; typecheck e ESLint do desktop PASS; builds desktop e web PASS. A primeira tentativa de typecheck do desktop encontrou o `dist` anterior da mídia sem a nova exportação; após o build obrigatório do pacote, passou. Os builds mantêm o aviso preexistente de chunk principal acima de 500 kB.
- Pendente chamada real com duas pessoas e chegada/saída de compartilhamentos.

## 2026-11-06 — F04-10 consistência do botão Sons

- Branch/commit: branch corrente, commit ainda não criado. A captura enviada mostrou o botão Sons preenchido e arredondado ao lado de dois botões Fluent contornados.
- `apps/desktop/src/App.css`: o `summary` de Sons no painel de voz passa a ter 32 px, borda neutra, raio de 4 px e fundo transparente; hover acompanha a paleta e o preenchimento fica reservado ao painel aberto.
- `apps/desktop/src/meeting/sounds.tsx`: ícone do painel passa de 18 para 20 px, igual aos controles vizinhos.
- `apps/desktop/test/scaffold.test.mjs`: teste estrutural protege o estilo contornado e o estado aberto.
- Windows 11, 2026-11-06: Prettier PASS; teste estrutural do desktop PASS (7/7); typecheck e ESLint PASS; build desktop PASS. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- Pendente inspeção visual no `.exe`.

## 2026-11-06 — F04-12 menus de dispositivo e volume de saída

- Branch/commit: branch corrente, commit ainda não criado. Escopo: separar troca rápida de dispositivo dos ajustes da chamada e das Configurações globais.
- `MeetingApp.tsx`: menus rápidos deixam de oferecer “Configurações de voz”; o fone ganha seletor de saída também no dock quando `setSinkId` é suportado; ajustes da chamada ganham volume geral de saída de 0–100%.
- `Cards.tsx` e `packages/media/src/playback.ts`: o volume geral multiplica o volume de cada áudio recebido sem alterar a preferência individual do card; ensurdecer continua tendo precedência.
- Testes: unidade cobre composição de volume geral + individual; teste estrutural cobre ausência do atalho, seletor de saída e slider da chamada.
- Windows 11, 2026-11-06: Prettier PASS; mídia 84/84 PASS; desktop estrutural 8/8 PASS; build da mídia, typecheck do desktop e ESLint PASS; builds desktop e web PASS. Os builds mantêm o aviso preexistente de chunk principal acima de 500 kB.
- Pendente ouvir o volume e trocar a saída no `.exe`/WebView2 real.

## 2026-11-06 — F07-16 preparação da release 0.2.22

- Pedido explícito do usuário para commit, push na `main` e nova release. `main` estava sincronizada com `origin/main`; versão elevada de 0.2.21 para 0.2.22 em `package.json`, `tauri.conf.json`, `Cargo.toml` e entrada `openmeet-desktop` do `Cargo.lock`.
- Escopo: tela cheia ocupa a janela; compartilhamento novo vira destaque fixado; modais contêm campos longos; botão Sons acompanha os controles vizinhos; menus rápidos mostram só dispositivos; saída pode ser escolhida no dock; volume geral de saída preserva volumes individuais.
- Windows 11, 2026-11-06: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` PASS. Testes: workspace 27/27, shared 79/79, mídia 84/84, servidor 128/128 e desktop 49/49. Build mantém o aviso preexistente de chunk principal acima de 500 kB.
- Commit/tag/push e workflow de release ainda não executados neste ponto. Instalação, atualização e mídia reais permanecem `WAITING_VALIDATION`.

## 2026-11-06 — F04-12 painel de opções cortado no topo

- A validação visual do usuário em `http://127.0.0.1:4173` mostrou o painel “Mais opções” maior que o espaço acima do dock e cortado no topo. A largura aparente era estreita, mas o breakpoint desktop ainda estava ativo; somente a regra móvel limitava a altura.
- `apps/desktop/src/App.css`: `.more-body` ganha `max-height` baseado em `100dvh`, rolagem vertical própria, contenção de overscroll, gutter estável e `box-sizing` em todas as larguras.
- `apps/desktop/test/scaffold.test.mjs`: teste estrutural protege a contenção independente do breakpoint.
- Windows 11, 2026-11-06: Prettier, teste estrutural do desktop 9/9, typecheck, ESLint e build web PASS. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- A tag v0.2.22 já havia sido enviada antes desta evidência e não foi movida ou apagada. Correção destinada à próxima release; falta nova conferência visual do usuário.

## 2026-11-06 — Publicação v0.2.22

- Commit `61a2a7b`, tag anotada `v0.2.22` e `main` enviados ao GitHub. A release foi publicada em <https://github.com/dennerstorres/openmeet/releases/tag/v0.2.22>.
- GitHub Actions: CI da `main` `42325596131` PASS e workflow de release `42325596893` PASS. O CI adicional disparado pela tag ainda estava em execução no momento deste registro.
- Artefatos verificados após download: `OpenMeet_0.2.22_x64-setup.exe`, assinatura, `latest.json` e `SHA256SUMS`. SHA-256 do instalador confere (`3d1b91bce85d14338c5f3ae9b5967dcad195b017075272281312b9676de9153f`), manifesto declara `0.2.22`, aponta para o instalador correto e contém a mesma assinatura publicada no arquivo `.sig`.
- A correção subsequente de contenção do painel “Mais opções” não pertence à `v0.2.22`; deverá compor uma próxima versão após validação visual.

## 2026-11-06 — F04-12 botão final comprimido

- A segunda validação visual do usuário mostrou o botão “Saída, câmera e diagnóstico” comprimido na base do painel. A altura máxima e a rolagem estavam corretas, mas os filhos diretos do contêiner flexível ainda podiam encolher.
- `apps/desktop/src/App.css`: filhos diretos de `.more-body` passam a usar `flex-shrink: 0`, preservando suas alturas enquanto o painel rola.
- `apps/desktop/test/scaffold.test.mjs`: o teste de contenção agora também protege contra regressão do encolhimento.
- Windows 11, 2026-11-06: Prettier, desktop 50/50, typecheck, ESLint e build web PASS. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- Correção posterior à tag `v0.2.22`; falta nova conferência visual e release seguinte.

## 2026-11-06 — F04-10 acesso único aos sons e preparação v0.2.23

- Pedido do usuário: retirar o botão Sons do dock da chamada, pois a mesma biblioteca já está disponível no painel lateral de voz junto de microfone e fone.
- `apps/desktop/src/meeting/MeetingApp.tsx`: removida somente a instância duplicada de `SoundPanel` do dock; a instância lateral e toda a lógica de reprodução permanecem.
- `apps/desktop/test/scaffold.test.mjs`: teste estrutural exige exatamente uma instância de `SoundPanel` e confirma que ela usa a variante lateral.
- Versão preparada de `0.2.22` para `0.2.23` no pacote desktop, Cargo, lockfile e configuração Tauri.
- Windows 11, 2026-11-06: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` e `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml` PASS. Testes: workspace 27/27, shared 79/79, mídia 84/84, servidor 128/128 e desktop 50/50. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- Commit, push, tag e publicação ainda pendentes neste ponto. Validação visual do `.exe` permanece `WAITING_VALIDATION`.

## 2026-11-06 — Publicação v0.2.23

- Commit `8ffe5ec`, tag anotada `v0.2.23` e `main` enviados atomicamente ao GitHub. Release publicada em <https://github.com/dennerstorres/openmeet/releases/tag/v0.2.23>.
- GitHub Actions: CI da `main` `42328229001` PASS, CI da tag `42328229028` PASS e workflow de release `42328229066` PASS.
- Artefatos baixados e verificados: `OpenMeet_0.2.23_x64-setup.exe`, `.sig`, `latest.json` e `SHA256SUMS`. SHA-256 do instalador confere (`baead02e02a6b9a5f9e0d24f10358428ecbde7485342f8b51b8feff3d4790a4d`); manifesto declara `0.2.23`, aponta para o instalador correto e contém a mesma assinatura publicada no `.sig`.
- A remoção duplicada do botão Sons está publicada; instalação e validação visual do `.exe` permanecem `WAITING_VALIDATION`.

## 2026-11-04 — web.test.mjs volta a passar

O bundle web levava "atalhos globais" (texto do DesktopOffer, desde f3042ba) e "openmeet.instance" (funções de instância sem guarda `__WEB__`). O texto do convite mudou para "atalhos de teclado" e as funções retornam cedo no web. Desktop 45/45, typecheck e lint ok.
## 2026-11-04 — F07-12 retomada da release 0.2.18

- Pedido explícito do usuário para concluir commit, tag e push interrompidos após o merge 093699b. Branch `codex/F07-12-release-0.2.18`; quatro mudanças de versão preservadas.
- Revisão Codex: CI 41895806817 falhou no teste de anexos, que ainda exigia rejeição em sala de voz. Expectativa alinhada ao ADR 0031 aceito; acrescentada recusa de upload por não membro. Nenhuma mudança no código de produção ou nas permissões.
- Windows, 2026-11-04: `node --test scripts/installer-checksum.test.mjs scripts/updater-manifest.test.mjs` PASS (6/6); `pnpm exec prettier --check apps/server/test/attachments.test.ts apps/desktop/package.json apps/desktop/src-tauri/tauri.conf.json` PASS; `git diff --check` PASS. Versão 0.2.18 consistente nos manifests JSON e diff Cargo revisado.
- Testes `pnpm --filter @openmeet/server exec node --import tsx --test test/attachments.test.ts test/messages.test.ts test/events.test.ts`: PASS, 20/20. CI completo do commit 26a90fd: https://github.com/dennerstorres/openmeet/actions/runs/41898690823 — PASS em install, format, lint, typecheck, test e build (runner Windows).
- Gate G7 permanece WAITING_VALIDATION para instalação e atualização real. Assinatura do updater não equivale a Authenticode Windows. Causa da interrupção do agente anterior não verificada.
- `git merge --ff-only codex/F07-12-release-0.2.18` e `git push --atomic origin main refs/tags/v0.2.18`: PASS. Tag anotada v0.2.18 aponta para 6734f70; workflow https://github.com/dennerstorres/openmeet/actions/runs/41899548934 em compilação. Sem alteração de secrets ou do workflow.
- Resultado final: workflow 41899548934 PASS (windows-installer e publish); CI da tag 41899548742 PASS. Release publicada em 2026-11-04 15:53 America/Cuiaba: https://github.com/dennerstorres/openmeet/releases/tag/v0.2.18.
- `gh release download v0.2.18 --repo dennerstorres/openmeet --dir <diretório temporário exclusivo>` e `Get-FileHash -Algorithm SHA256`: PASS. Instalador de 8.402.711 bytes, SHA256 `df4faa64ba3e68e6fc961418ac30c72bda50b9b92c3cdee319ff279e5394413f`, igual a SHA256SUMS e ao digest do GitHub. Manifest 0.2.18 aponta para o instalador correto e contém a mesma assinatura do asset .sig. Não executado o instalador nem validada criptograficamente a assinatura pelo cliente; próximo passo humano: instalar/atualizar e testar chamada/chat.

## 2026-11-07 — F15-06 telemetria da rampa inicial da tela

- Branch: `task/F15-06-telemetria-rampa`; commit ainda não criado. Pedido do usuário: iniciar a correção da baixa legibilidade nos primeiros segundos do compartilhamento com evidência antes de alterar codec, FPS ou `dynacast`.
- `packages/media/src/stats.ts`: parser seguro dos campos WebRTC da publicação de tela e amostra com tempo relativo, bitrate por delta de `bytesSent`, resolução/FPS, codec, `qualityLimitationReason`, `targetBitrate` e `availableOutgoingBitrate`. Reinício do contador não produz bitrate falso.
- `packages/media/src/session.ts` e `report.ts`: uma amostra por segundo nos primeiros 15 s da tela local, somente em memória; coleta para ao parar/desconectar e entra apenas na exportação consentida. Não inclui mídia, nomes, SDP, IP, SSRC ou IDs persistentes.
- Windows 11, 2026-11-07: `pnpm --filter @openmeet/media test` PASS (87/87); `pnpm --filter @openmeet/media typecheck`, `pnpm --filter @openmeet/media build`, `pnpm exec eslint packages/media/src packages/media/test` e `pnpm --filter @openmeet/desktop typecheck` PASS; Prettier e `git diff --check` PASS.
- Estado: `WAITING_VALIDATION`. Não foi feita chamada real. Próximo passo humano: compartilhar uma tela por pelo menos 15 s no `.exe` e no navegador, exportar o diagnóstico e comparar `screenRamp` para decidir entre ajuste de perfil, pedido de camada alta/keyframe ou mudança em `dynacast`/`adaptiveStream`.

## 2026-11-07 — F07-17 preparação da release 0.2.24

- Pedido explícito do usuário para commit, push na `main` e nova release do `.exe`. Escopo: F15-06 (telemetria consentida dos primeiros 15 s da tela), registros e versão `0.2.24` nos quatro manifests do desktop.
- Windows 11, 2026-11-07: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` PASS. Testes: workspace 27/27, shared 79/79, mídia 87/87, servidor 128/128 e desktop 50/50. Scripts de checksum/manifesto 6/6 PASS. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- `C:\Users\Administrador\.cargo\bin\cargo.exe check --manifest-path apps/desktop/src-tauri/Cargo.toml` PASS com Rust 1.98.1; o primeiro comando `cargo check` sem caminho não executou porque `cargo` não estava no `PATH`, e não foi contado como evidência.
- Branch: `task/F15-06-telemetria-rampa`; commit, merge fast-forward, tag, push, CI/publicação e conferência de assets ainda pendentes neste ponto. Instalação, atualização e chamada real continuam `WAITING_VALIDATION`.

## 2026-11-07 — Publicação v0.2.24

- Commit `a11e8ad`, `main` e tag anotada `v0.2.24` enviados atomicamente. Release publicada em <https://github.com/dennerstorres/openmeet/releases/tag/v0.2.24>.
- GitHub Actions: CI da tag `42427235195` PASS; workflow de release `42427235208` PASS (`windows-installer` 11m17s e `publish` 6s). O CI redundante da `main` `42427235269` permanecia no passo Test no último acompanhamento, depois de format, lint e typecheck PASS; não foi alegado como concluído.
- Assets baixados em diretório temporário exclusivo: `OpenMeet_0.2.24_x64-setup.exe` (8.403.471 bytes), `.sig`, `latest.json` e `SHA256SUMS`. SHA-256 do instalador `5f19cdcc28f3738e69a7f85f1094a64434163e6a8c413fc1431b8f77297c42f8`, igual ao arquivo e ao digest publicado; manifesto declara `0.2.24`, URL correta e assinatura idêntica ao `.sig`.
- Estado `WAITING_VALIDATION`: instalador não executado; atualização 0.2.23 → 0.2.24 e chamada real de 15 s com exportação de `screenRamp` continuam pendentes.

## 2026-11-07 — F04-12 remove scrollbar horizontal de Mais opções

- Branch: `task/F04-12-overflow-horizontal-opcoes`; commit `3729971`. A captura do usuário no Windows mostrou que nomes longos de dispositivos, selects e botões ampliavam o conteúdo e criavam rolagem horizontal.
- `apps/desktop/src/App.css`: o painel mantém somente rolagem vertical; filhos diretos, `Field`, `Select`, seletor nativo e a seção Rádio podem encolher e ficam limitados a 100% da largura; dicas longas usam `overflow-wrap: anywhere`.
- `apps/desktop/test/scaffold.test.mjs`: o teste do painel protege `overflow-x: hidden`, contenção dos controles e quebra dos textos.
- Windows 11, 2026-11-07: teste estrutural 9/9 e desktop 50/50 PASS; typecheck, ESLint, Prettier e build do desktop PASS. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- Estado: `WAITING_VALIDATION`. Falta abrir “Mais opções” no `.exe`, com os mesmos nomes longos, e confirmar ausência da barra horizontal e acesso aos botões.

## 2026-11-07 — F07-18 preparação da release 0.2.25

- Pedido explícito do usuário para integrar na `main`, commitar, enviar e gerar nova release do `.exe`. Escopo: F04-12 (contenção horizontal de “Mais opções”), registros e versão `0.2.25` nos quatro manifests.
- Windows 11, 2026-11-07: `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` PASS. Testes: workspace 27/27, shared 79/79, mídia 87/87, servidor 128/128 e desktop 50/50. Scripts de checksum/manifesto 6/6 PASS. O build mantém o aviso preexistente de chunk principal acima de 500 kB.
- `C:\Users\Administrador\.cargo\bin\cargo.exe check --manifest-path apps/desktop/src-tauri/Cargo.toml` PASS com Rust 1.98.1.
- Branch `task/F04-12-overflow-horizontal-opcoes`, commit `3729971`, integrada por fast-forward na `main`; `main` e tag anotada `v0.2.25` enviadas atomicamente.
- GitHub Actions: workflow de release `42430073901` PASS (`windows-installer` 10m23s e `publish` 9s). CI da tag `42430073884` e CI redundante da `main` `42430074126` ainda estavam em execução no momento deste registro.
- Assets baixados em diretório temporário exclusivo: `OpenMeet_0.2.25_x64-setup.exe` (8.403.171 bytes), `.sig`, `latest.json` e `SHA256SUMS`. SHA-256 do instalador `e4033df6485bed4570774ce2641790c692c713d93884a63cb062514e9e301f1b`, igual ao arquivo publicado; manifesto declara `0.2.25`, aponta para a URL correta e contém a mesma assinatura do `.sig`.
- Estado `WAITING_VALIDATION`: instalador não executado; falta abrir “Mais opções” no `.exe` com nomes longos e confirmar ausência da barra horizontal e acesso aos controles.


## 2026-11-27 — F17 auditoria da qualidade do compartilhamento de tela

- Branch `audit/F17-screen-quality` em worktree isolada (`../openmeet-F17`), base `main` `b111b88`; sem commit, push, merge, release ou deploy. PR #2 (F16 mobile) segue aberto e não integrado; nenhum arquivo da F16 foi tocado. Rebasear após o merge do PR #2 preservando os blocos F16 em `PLAN.md`, `HISTORY.md` e `QUALITY_GATES.md`.
- Achado confirmado no `livekit-client` 2.23.0 (`dist/livekit-client.esm.mjs:33150-33168`): ao publicar VP9 a tela vira L1T3 e o SDK força `contentHint = "motion"`, descartando o `detail` do perfil "Texto nítido". Demais achados (C2–C7) e hipóteses H1–H6 em `docs/reviews/F17-codex-audit.md`.
- Implementado sem mudar padrões de produção: telemetria por track de tela (envio e recepção, layout e DPR, limitada a 240 amostras/60 visões, só no diagnóstico consentido) em `packages/media/src/screen-trace.ts`; experimentos de uma variável em `screen-experiment.ts` (chave local `openmeet.screenExperiment`); analisador e `scripts/screen-trace-report.mjs` para comparar exportações offline; `noteScreenView` em `MeetingApp.tsx`.
- Windows 11, 2026-11-27: `pnpm format:check`, `pnpm lint`, `pnpm typecheck` e `pnpm build` PASS. `pnpm test`: workspace 27/27, shared 79/79, mídia 96/96 (+9), servidor 128/128 PASS; desktop falhou uma vez em `test/update.test.mjs:79` (teste de temporização de 10 ms, sem relação com mídia, sob carga do run paralelo) e passou 50/50 em duas reexecuções isoladas de `pnpm --filter @openmeet/desktop test`.
- Estados: F17-01 a F17-05 IMPLEMENTED (experimentos NOT_RUN), F17-06 PENDING, F17-07 READY, F17-08 WAITING_VALIDATION. Bancada com `livekit-server` local não automatizada. Nenhuma prova de qualidade no WebView2.
- Próximo passo humano: roteiro da seção 9 do relatório (`.exe` × navegador na mesma máquina, linha de base + `contentHint=detail`, `codec=vp8`, `codec=h264`).

## 2026-11-27 — F17-07 revisão Codex e correções

- Revisão independente com `codex exec -s read-only` (codex-cli 0.172.0) sobre `git diff main...HEAD` (`0652d23`): 7 achados médios e 2 baixos, transcritos em `docs/reviews/F17-codex-review.md`. Confirmados como corretos: C1, C4, equivalência com o ADR 0029 e privacidade no fluxo normal.
- Correções: rodada única com geração por chamada no coletor; deltas presos ao fluxo RTP com `intervalMs` real; banda só do par indicado; exportação reconstruída campo a campo (`projectTraceSample`/`projectTraceView`, `traceLabel`); `contentHint` reaplicado em toda republicação de tela; pedido registrado só após publicação confirmada; `dynacast=off` sobrescrito pelo SDK sai rotulado `(overridden)`; troca entre telas em foco com índice local. Relatório: C2, C3, C5, C6 e H3 corrigidos; seção 11 lista a resolução de cada achado.
- Windows 11, 2026-11-27: `pnpm format:check`, `lint`, `typecheck`, `test` e `build` PASS. Testes: workspace 27/27, shared 79/79, mídia 99/99, servidor 128/128, desktop 50/50.
- Estado: F17-07 com correções aplicadas, falta uma segunda leitura do Codex sobre o novo diff. F17-08 continua WAITING_VALIDATION.

## 2026-11-27 — F17-07 segunda leitura Codex e correções

- Segunda leitura (`codex exec -s read-only`) sobre `0f33b09`: 3 achados resolvidos, 6 parciais e 2 regressões médias novas (redação de `screenExperiment` enfraquecida e `NaN` ao analisar traços antigos), mais 1 baixa (número de foco ≠ número do track). Veredito: G17 ainda não aprovado. Transcrita em `docs/reviews/F17-codex-review.md`.
- Corrigido: segredos redigidos antes da limpeza de rótulos; trechos com formato de IPv4 removidos dos rótulos; `layout` só aceita minúsculas; analisador ignora `intervalMs` ausente; banda segue `transport.selectedCandidatePairId`; `dynacast=off` verificado também em toda publicação de tela.
- Em aberto (parciais aceitas como limitação documentada): pedido de resolução guardado na sessão, não por publicação; `stopScreenTrace` pode deixar um `getStats` antigo em voo, sem gravar; contador de envio sem `rtpId` trata IDs ausentes como iguais; foco e track usam numerações distintas; reserva VP8 não medida pelo sender principal.
- Windows 11, 2026-11-27: `pnpm format:check`, `lint`, `typecheck`, `test` e `build` PASS. Testes: workspace 27/27, shared 79/79, mídia 100/100, servidor 128/128, desktop 50/50.
- Estado: F17-07 aguardando terceira leitura ou aceite humano das limitações; F17-08 WAITING_VALIDATION.

## 2026-11-27 — F17-07 terceira leitura Codex e aprovação técnica do G17

- Terceira leitura (`codex exec -s read-only`, codex-cli 0.172.0) sobre `519aea8`: regressões da segunda leitura resolvidas; veredito Não por rótulos livres exportados (`implementation`, `screenExperiment`, `layout`), mais uma média nova (banda de outro transporte) e duas baixas. Transcrita em `docs/reviews/F17-codex-review.md`.
- Corrigido: exportação só com vocabulários fechados (codec, hints, limitação, layout; `implementation` reduzido a nomes de biblioteca conhecidos; `screenExperiment` reconstruído pelo parser, inválido → `invalid`); banda só com vínculo comprovado ao RTP via `transportId`/`selectedCandidatePairId`; aviso de `dynacast` sobrescrito registrado uma vez. Testes novos com identificadores sintéticos e múltiplos transportes.
- Três confirmações curtas do Codex sobre a working tree; na última, todos os itens RESOLVIDOS, sem regressão nova. **Veredito: Sim** (exceto F17-08).
- Windows 11, 2026-11-27: `pnpm format:check`, `lint`, `typecheck` e `build` PASS. Testes: workspace 27/27, shared 79/79, mídia 102/102, servidor 128/128, desktop 50/50. Observação: `pnpm test` completo travou uma vez no desktop com saída redirecionada para arquivo; rodado isolado (`pnpm --filter @openmeet/desktop test`) passou 50/50, e a rodada completa anterior com a mesma suíte também passou.
- Estado: F17-07 APPROVED; G17 aprovado tecnicamente, exceto F17-08 (WAITING_VALIDATION, depende de chamada real `.exe` × navegador). Limitações aceitas listadas na revisão.

## 2026-11-27 — F07-19 preparação da release 0.2.26

- Pedido explícito do usuário para subir a F17 e gerar nova release do `.exe` (release pública escolhida). Escopo: F17 (G17 aprovado tecnicamente, padrões do ADR 0029 inalterados) e versão `0.2.26` nos quatro manifests. A F16 (PR #2) não entra nesta release.
- Antes, teste local do usuário com `.exe` release da branch (`tauri build --no-bundle`), sozinho na sala: compartilhamento aparentemente nítido; não conta como F17-08 (sem receptor pelo SFU nem exportação).
- Windows 11, 2026-11-27: `pnpm format:check`, `lint`, `typecheck` e `build` PASS. Testes: workspace 27/27, shared 79/79, mídia 102/102, servidor 128/128, desktop 50/50. `cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml` PASS com Rust 1.98.1.
- Commit `270dfb9` (branch `audit/F17-screen-quality`) integrado por fast-forward na `main`; `main` e tag anotada `v0.2.26` enviadas atomicamente.
- GitHub Actions: workflow de release `46081595217` PASS (`windows-installer` 7m39s e `publish` 7s).
- Assets baixados em diretório temporário exclusivo: `OpenMeet_0.2.26_x64-setup.exe` (8.406.071 bytes), `.sig`, `latest.json` e `SHA256SUMS`. SHA-256 do instalador `1b5d6bbd5242e7b6b95d253b9181bccd31c5b85e0d1341b47829ec4707c15a28`, igual ao `SHA256SUMS`; manifesto declara `0.2.26`, aponta para a URL correta e contém a mesma assinatura do `.sig`.
- Estado `WAITING_VALIDATION`: instalador e atualização automática não executados aqui; F17-08 segue pendente de chamada real `.exe` × navegador com exportação.
