# PLAN — roadmap executável (fonte de verdade)

Evolução — auditoria e roadmap de 12 iniciativas em `docs/reviews/evolution-audit-2026-12-22.md`. O usuário aprovou em 2026-12-22 as iniciativas 1 e 2 (F06-02), a 3 (F06-03), a 4 (F06-04), a 8 (F05-02) e a 9 (F04-16). As demais aguardam aprovação.

F05-02 — Janela lembrada (achado E5): WAITING_VALIDATION em 2026-12-22. O `.exe` reabre com o tamanho, a posição e a maximização de antes, sempre em área visível, e abre pela primeira vez em 1280x800. Conferido com um `.exe` de desenvolvimento em um monitor; faltam o instalado, a remoção real de um monitor e telas com escalas diferentes.

F04-15 — Chat da sala sem vazar sobre os membros: WAITING_VALIDATION em 2026-12-22. O chat fica ao lado dos cards quando há espaço (ADR 0031) e ocupa a área da chamada quando não há. Conferido no navegador em 375, 800, 960 e 1280 px; falta o `.exe` instalado.

F04-16 — Aviso de conexão na chamada: WAITING_VALIDATION em 2026-12-22. Boa, instável ou PC sobrecarregado, com as métricas que já existiam. Testado com amostras e com perda simulada no navegador; falta chamada real com rede ruim e com PC no limite.

F06-04 — Compressão do cliente web e cache curto da presença (achados E6 e E7, `docs/reviews/evolution-audit-2026-12-22.md`): WAITING_VALIDATION em 2026-12-22. A API comprime os arquivos do cliente uma vez na carga e negocia por `Accept-Encoding`; o JS do build cai de 1.604.155 para 437.561 bytes. A presença faz uma consulta ao SFU por sala a cada 1,5 s, com o acesso conferido em todo pedido. Testes automáticos passam; falta conferir em produção, depois do deploy, o roteiro de `plans/phase-06-resilience.md`, e revisão independente. Branch `claude/f06-04-compressao-e-presenca-b2d3a3`.

F06-03 — Reingresso automático na chamada (achado E3, `docs/reviews/evolution-audit-2026-12-22.md`): WAITING_VALIDATION em 2026-12-22. Depois que o SDK desiste, o cliente pede outro `join` e reconecta, em até 8 tentativas com espera de 1 a 30 s. Só para queda de rede ou do servidor. Testes automáticos passam; falta o M07 com rede real (`docs/TEST_MATRIX.md`), no `.exe` e na web, e revisão independente. Branch `task/F06-03-reingresso-automatico`.

F07-23 — Release 0.2.30: IN_PROGRESS em 2026-12-23, por pedido explícito do usuário. Escopo: janela lembrada (F05-02), chat sem cobrir a chamada (F04-15) e aviso de conexão (F04-16), versão `0.2.30` nos quatro manifests, `main` e tag anotada `v0.2.30`.

F07-22 — Release 0.2.29: WAITING_VALIDATION em 2026-12-22. Escopo: tela compartilhada em um fluxo só (F17-06). Commit `c934be2`; `main` e tag anotada `v0.2.29` enviadas atomicamente. CI da tag 51234424829 e da `main` 51234423981 PASS; release 51234424892 PASS (Windows 10m10s, publicação 10s). Release pública em https://github.com/dennerstorres/openmeet/releases/tag/v0.2.29. Quatro assets baixados e conferidos: instalador de 8.407.454 bytes, SHA-256 `3c84138d8bc9a597163f42b1d6c119aa3900e4269bf490f8bbc2f46b96ace7cb` igual ao SHA256SUMS e ao digest do GitHub; `latest.json` declara 0.2.29, URL correta e assinatura igual à do `.sig`. Versão 0.2.29 instalada no PC do usuário.

F07-21 — Release 0.2.28: WAITING_VALIDATION em 2026-12-22. Commit `291d6c0` integrado por fast-forward; `main` e tag anotada `v0.2.28` enviadas atomicamente. CI da tag 51187108274 e da `main` 51187109029 PASS; release 51187108063 PASS (Windows 11m01s, publicação 9s). Release pública em https://github.com/dennerstorres/openmeet/releases/tag/v0.2.28. Quatro assets baixados e conferidos: instalador de 8.407.407 bytes, SHA-256 `a0d1163d25b8dbcda81892c180403ec5cda24631d99279290c31d99db1c71403` igual ao SHA256SUMS e ao digest do GitHub; `latest.json` declara 0.2.28, URL correta e assinatura igual à do `.sig`. Instalação, atualização da 0.2.27, M07 e deploy do servidor (F06-02 e cliente web) pendentes.

F07-20 — Release 0.2.27: WAITING_VALIDATION em 2026-12-21. Commit `f4c704f` integrado por fast-forward, main e tag anotada `v0.2.27` enviadas atomicamente. CI da tag 50840145044 PASS; workflow 50840144978 PASS (Windows 6m43s, publicação 10s). Release pública em https://github.com/dennerstorres/openmeet/releases/tag/v0.2.27. Quatro assets baixados e conferidos, instalador de 8.405.340 bytes, SHA-256 `285882985b2a478e7d5f79fea12f94e2ab03dbc498c74874ea145c83acdaced3` compatível com SHA256SUMS e digest do GitHub; latest.json declara a versão e URL corretas, assinatura igual à do .sig. Testes de release 6/6 PASS no Windows. Instalação e chamada real pendentes, WAITING_VALIDATION.

F04-14 — Preferências da reunião: WAITING_VALIDATION em 2026-12-21. Ícone de silêncio local nos cards e ocupantes; mute e volume lembrados por conta, instância e participante; ativação do desfoque salva neste aparelho. Desktop 52/52 e mídia 103/103, typecheck, ESLint e builds Vite desktop/web nos testes PASS. Falta confirmar a aparência, o áudio e o efeito com câmera real no .exe/web e revisão independente. Branch `codex/F04-14-preferencias-reuniao`.

F07-19 — Release 0.2.26: WAITING_VALIDATION em 2026-11-27, por pedido explícito do usuário. Commit `270dfb9`, fast-forward, `main` e tag `v0.2.26` enviados; release 46081595217 PASS e assets conferidos. Escopo: integrar a F17 (telemetria de tela consentida e interruptores de experimento, sem mudar padrões de mídia do ADR 0029; G17 aprovado tecnicamente pelo Codex), versão `0.2.26` nos quatro manifests, gates locais, fast-forward na `main`, tag `v0.2.26`, push atômico, publicação e conferência dos assets. Instalação e F17-08 permanecem `WAITING_VALIDATION`.

F07-18 — Release 0.2.25: WAITING_VALIDATION em 2026-11-07. Commit `3729971`, integração fast-forward, `main` e tag `v0.2.25` enviados; workflow de release 42430073901 PASS. Instalador, assinatura, `latest.json` e `SHA256SUMS` publicados e conferidos; SHA-256 `e4033df6485bed4570774ce2641790c692c713d93884a63cb062514e9e301f1b`. Instalação e validação visual do painel permanecem pendentes.

F07-17 — Release 0.2.24: WAITING_VALIDATION em 2026-11-07. Commit `a11e8ad`, `main` e tag `v0.2.24` enviados; CI da tag 42427235195 e release 42427235208 PASS. Release publicada com instalador, assinatura, `latest.json` e `SHA256SUMS`; SHA-256 conferido: `5f19cdcc28f3738e69a7f85f1094a64434163e6a8c413fc1431b8f77297c42f8`. O CI redundante da `main` 42427235269 seguia nos testes no último acompanhamento. Instalação, atualização e chamada real permanecem pendentes.

F07-16 — Release 0.2.22: IN_PROGRESS em 2026-11-06. Inclui correções de tela cheia, destaque automático de compartilhamento, contenção de modais, consistência do botão Sons, menus rápidos de dispositivo e volume geral de saída. Gates locais completos PASS; falta commit, tag, push, CI/publicação e validação real no `.exe`.

F07-15 — Release 0.2.21: WAITING_VALIDATION em 2026-11-04, por pedido explícito do usuário. Commit `9806a63`, `main` e tag `v0.2.21` enviados. Gates locais PASS: desktop 45/45, release 6/6, typecheck, lint, formatação e build. Workflow 41954982856 PASS; release publicada com instalador, assinatura, `latest.json` e `SHA256SUMS`. Download conferido: SHA-256 `421168734f39504b77ae887df2ea82b956bab8f7c640ce632870b54a2a2d65b4`, versão/URL/assinatura do manifesto consistentes. Instalação e atualização reais permanecem pendentes.

F07-14 — Release 0.2.20: WAITING_VALIDATION em 2026-11-04, por pedido explícito do usuário. Commit `1794bb4`, `main` e tag `v0.2.20` enviados. Gates locais PASS: desktop 45/45, release 6/6, typecheck, lint, formatação e build. Workflow 41945056162 PASS; release publicada com instalador, assinatura, `latest.json` e `SHA256SUMS`. Download conferido: SHA-256 `f448ddb9d3392640e426d212b3b9f2273b116d3fba677a595755d3e9351ca9ca`, versão/URL/assinatura do manifesto consistentes. Instalação e atualização reais permanecem pendentes.

F07-13 — Release 0.2.19: WAITING_VALIDATION em 2026-11-04, por pedido explícito do usuário. Commit `ed7038a`, `main` e tag `v0.2.19` enviados. Gates locais PASS: desktop 45/45, release 6/6, typecheck, lint, formatação e build. Workflow 41911229682 PASS; release publicada com instalador, assinatura, `latest.json` e `SHA256SUMS`. Download conferido: SHA-256 `f09ef7cd4526c2b6d3464b62e0f68ae1366723aa7952a8586aeb1c7b54053abd`, versão/URL/assinatura do manifesto consistentes. Instalação e atualização reais permanecem pendentes.

F07-12 — Release 0.2.18: WAITING_VALIDATION em 2026-11-04, retomada explicitamente solicitada pelo usuário após interrupção. Merge 093699b preservado; expectativa antiga de anexo em sala de voz corrigida conforme ADR 0031. CI completo 41898690823 e CI da tag 41899548742 PASS; testes locais 20/20 e release 6/6. Main e tag v0.2.18 enviadas no commit 6734f70; publicação 41899548934 PASS. Instalador, assinatura, latest.json e SHA256SUMS publicados e baixados para conferir hash e referências. Gate G7: instalação e atualização reais permanecem pendentes.

Status: `PENDING`, `READY`, `IN_PROGRESS`, `IMPLEMENTED`, `WAITING_VALIDATION`, `VERIFIED`, `DONE`, `BLOCKED`.


F17 — Qualidade do compartilhamento de tela: aberta em 2026-11-27 na branch `audit/F17-screen-quality` (sem push). F17-01 a F17-05 IMPLEMENTED: auditoria, telemetria por track, bancada offline e interruptores de experimento (`openmeet.screenExperiment`, uma variável por vez), sem mudar padrão de produção. F17-06 WAITING_VALIDATION (2026-12-22: tela VP9 em um fluxo só, `simulcast: false`; chamada real repetida com texto nítido; falta revisão independente), F17-07 APPROVED (três leituras Codex, veredito final Sim; G17 aprovado tecnicamente, exceto F17-08), F17-08 WAITING_VALIDATION. A F16 (PR #2) ainda não está na `main`: rebasear após o merge e preservar o bloco F16. Ver `plans/phase-17-screen-quality.md`, `docs/reviews/F17-codex-audit.md` e G17.

F15 — Qualidade da mídia: ADR 0029 aceito em 2026-11-04. F15-01 IMPLEMENTED na branch `task/F15-01-qualidade-tela`: perfis de tela detail/motion, VP9 com reserva, prioridade alta. F15-02 WAITING_VALIDATION (seletor na UI). F15-03 IMPLEMENTED (adaptiveStream + dynacast). F15-04 IMPLEMENTED (buffer baixo no vídeo da tela). F15-05 IMPLEMENTED (RNNoise, ADR 0030 aceito). Falta chamada real e revisão. Ver plans/phase-15-qualidade-midia.md.
F15-06 — Telemetria da rampa inicial da tela: WAITING_VALIDATION em 2026-11-07. Os primeiros 15 s da publicação local de tela são amostrados em memória a cada segundo; o diagnóstico consentido leva bitrate por delta, resolução/FPS, codec, limitação de qualidade, bitrate alvo e banda disponível, sem conteýo de mídia ou identificador pessoal. Mídia 87/87, typecheck/build/lint e integração de tipos do desktop PASS. Falta chamada real no `.exe` e navegador para atribuir a causa; não está `DONE`.
F09-03 — Correção de tela cheia em 2026-11-06: IMPLEMENTED. A grade externa agora usa somente a área da chamada em tela cheia, inclusive no web estreito; teste estrutural adicionado. Falta conferir visualmente numa chamada real no `.exe` e no navegador, portanto a tarefa não está `DONE`.
F09-03 — Auditoria de modais em 2026-11-06: IMPLEMENTED. Modais e controles de formulário agora respeitam o viewport e nomes longos não ampliam o diálogo. Falta inspeção visual nos modais reais em larguras desktop e móvel; não marcar `DONE`.
F09-03 — Destaque automático em 2026-11-06: IMPLEMENTED. Nova tela compartilhada fica fixada e muda Grade para Destaque; escolhas manuais posteriores não são sobrescritas. Falta provar numa chamada real com dois compartilhamentos; não marcar `DONE`.
F04-10 — Consistência visual em 2026-11-06: IMPLEMENTED. O botão Sons do painel de voz agora usa o mesmo contorno, fundo, raio e tamanho dos controles vizinhos; preenchimento indica somente painel aberto. Falta conferir no `.exe`; não marcar `DONE`.
F04-10 — Acesso único aos sons em 2026-11-06: IMPLEMENTED. O dock da chamada não repete mais o botão Sons; a biblioteca permanece no painel lateral de voz junto de microfone e fone. Preparação da v0.2.23; falta conferir no `.exe`.
F04-12 — Controles rápidos de áudio em 2026-11-06: IMPLEMENTED. Menus de microfone, fone e câmera mostram somente o seletor do dispositivo; a saída também pode ser trocada no dock quando suportada. Ajustes da chamada ganham volume geral de saída sem apagar volumes individuais. Falta ouvir e trocar saída no `.exe`; não marcar `DONE`.
F04-12 — Contenção do painel em 2026-11-06: IMPLEMENTED após validação visual do usuário. “Mais opções” passa a respeitar a altura da viewport e rolar internamente em qualquer largura, não apenas abaixo de 900 px. Falta nova conferência visual e release posterior à v0.2.22.
F04-12 — Rodapé do painel em 2026-11-06: IMPLEMENTED. Os itens do painel não encolhem quando a altura é limitada; a rolagem preserva a altura do botão “Saída, câmera e diagnóstico”. Falta nova conferência visual e release posterior à v0.2.22.
F04-12 — Overflow horizontal do painel em 2026-11-07: WAITING_VALIDATION, após captura do usuário no Windows. “Mais opções” agora bloqueia overflow horizontal; filhos, campos, selects e rádio podem encolher até a largura útil, e textos longos quebram. Estrutural 9/9, desktop 50/50, typecheck, lint, formatação e build PASS. Falta conferir no `.exe`; sem alteração de controles ou mídia.
F14 — PWA e push no cliente web: ADR 0027 aceito em 2026-10-29, SPEC item 24. Na `main`: F14-02 e F14-03 WAITING_VALIDATION (falta instalar no Chrome real, teste com chamada aberta, deploy real e revisão); F14-04 IMPLEMENTED (migração 0013 e rotas); F14-05 IMPLEMENTED (envio com `web-push` 3.6.7); F14-06 WAITING_VALIDATION (opção na UI e handlers no `sw.js`, falta push real no navegador). F14-07 READY (humano).

F13 — Salas de texto, DM e emoji próprio: ADR 0024 aceito em 2026-10-27, SPEC item 23. F13-02 a F13-13 na `main`; F13-14 (docs e revisão da fase) na `task/F13-14-docs`, sem merge. F13-02 a F13-05 e F13-11 IMPLEMENTED; F13-06 a F13-10 e F13-12 a F13-14 WAITING_VALIDATION. Falta o teste do usuário no `.exe`, na web e atrás do proxy real; roteiro em `HANDOFF.md`. Escopo em `plans/phase-13-salas-de-texto.md`.

F04-13 — Remover salas e servidores: WAITING_VALIDATION. Pedida pelo usuário em 2026-10-27, branch `task/F04-13-remover-salas-servidores`. Remoção lógica (ADR 0023, proposto): dono ou moderador remove sala, só o dono remove servidor; a chamada fecha no SFU, os convites são revogados e o identificador da sala fica livre. Typecheck, lint, testes (TS e Rust) passaram; fluxo visto na web local com SFU falso; falta LiveKit real com gente na sala, o `.exe` e o aceite do ADR.

F04-12 — Configurações globais de áudio e vídeo: WAITING_VALIDATION. Pedida pelo usuário em 2026-10-27, branch `task/F04-12-ajustes-globais`. Saída, câmera, blur e diagnóstico saem dos ajustes da chamada para Configurações (agora também na web); a escolha de dispositivo fica salva no aparelho e é aplicada ao entrar na sala. Typecheck, lint, testes e builds passaram; tela de Configurações vista no navegador fora da chamada; falta ver numa chamada real e no `.exe`. Escopo em `plans/phase-04-meeting-ui.md`.

F07-09 — Release 0.2.5 pelo GitHub Actions: WAITING_VALIDATION. Pedida em 2026-10-26 com F04-11. Tag `v0.2.5`; falta conferir a run, instalar e validar a atualização 0.2.4 → 0.2.5.

F04-11 — Rádio da sala: WAITING_VALIDATION. ADR 0022 aceito em 2026-10-26; implementado na branch `task/F04-11-radio`. Entrada escolhida publicada como `screen_share_audio` com nome `openmeet-radio`, sem filtros de voz e com preset de música; card próprio com volume e mute locais; exclusão com o áudio do PC e republicação depois que o SDK derruba o rádio ao parar a tela. Testes, typecheck, lint e builds passaram; falta o LiveKit real, cabo virtual em dois PCs e revisão independente. Escopo em `plans/phase-04-meeting-ui.md`.

F07-08 — Release 0.2.4 pelo GitHub Actions: WAITING_VALIDATION. Pedida em 2026-10-26 com F04-09 e F04-10. Run 40443440366 publicou instalador, assinatura, `latest.json` e `SHA256SUMS`. Falta instalar e validar a atualização 0.2.3 → 0.2.4.

F04-10 — Biblioteca de sons do servidor: WAITING_VALIDATION. ADR 0021 aceito em 2026-10-26; implementada na branch `task/F04-10-biblioteca-de-sons`. Migration 0009, rotas com testes de permissão e de WAV falso, comando Rust `instance_sound`, mixer depois do portão de voz e painel "Sons" na chamada. Testes, typecheck, lint, `cargo test` e builds passaram; falta migration em implantação real, ouvir com dois clientes (mic aberto e mutado) e revisão independente. Escopo em `plans/phase-04-meeting-ui.md`.

F04-09 — Efeitos de voz no microfone: WAITING_VALIDATION. ADR 0020 aceito em 2026-10-26; implementada na branch `task/F04-09-efeitos-de-voz`. Oito efeitos no mesmo processor do ganho, pitch por worklet do bundle, "Ouvir minha voz" local. Testes, typecheck, lint e builds passaram; falta ouvir os efeitos com microfone real em dois PCs e revisão independente. Escopo e testes em `plans/phase-04-meeting-ui.md`.

F09-10 — Ícone do servidor, avatar e perfil por servidor: WAITING_VALIDATION. ADR 0019 aceito em 2026-10-25; implementada na branch `task/F09-10-imagens-perfil`. Migration 0008, rotas com testes de permissão e de tipo falso, comando Rust `instance_image`, UI na barra, membros, cards e modal de perfil. Testes, typecheck, lint, format:check e build passaram; web vista localmente com PGlite. Falta o `.exe` contra a instância real, migration 0008 em implantação real e revisão independente. Escopo em `plans/phase-09-servidores.md`.

F09-09 — Navegação de servidor e UTF-8: WAITING_VALIDATION. Implementada em 2026-10-23, depende de F09-08. Salas ficam na coluna esquerda com criação no topo; membros passam a painel direito recolhível; convite e política vão para modais de servidor; entrada por convite acompanha Adicionar servidor. A ponte nativa lê JSON diretamente como UTF-8. Testes, builds e inspeção web responsiva passaram; falta validar no `.exe` contra a instância real e confirmar um nome acentuado já salvo.

F07-07 — Release 0.2.3 pelo GitHub Actions: WAITING_VALIDATION. Repo tornado público em 2026-10-26 após auditoria do histórico (gitleaks, sem achados). A tag `v0.2.2` falhou porque o `dtolnay/rust-toolchain` fixado por SHA exige `toolchain`; o workflow agora passa `1.98.1`. Primeira build com endpoint do updater; quem tem 0.2.2 local precisa instalar a 0.2.3 uma vez. Falta validar N → N+1.

F07-06 — Entrega 0.2.2: WAITING_VALIDATION. Versão e instalador NSIS local gerados em 2026-10-26 com intensidade do blur (F04-08) e imagens/perfil por servidor (F09-10). Testes automatizados e checksum passaram; falta instalar o `.exe` e validar câmera e imagens com dois clientes. Sem tag, GitHub Release ou deploy.

F07-04 — Entrega 0.2.1: WAITING_VALIDATION. Versão e instalador NSIS gerados em 2026-10-23 com atalhos/configurações, blur local e presença global do servidor. Testes automatizados e checksum passaram; falta instalar o `.exe`, validar câmera/presença com dois clientes e aplicar a migration 0007 em implantação real. Sem tag, GitHub Release ou deploy nesta tarefa.

F07-03 — Entrega 0.2.0: WAITING_VALIDATION. GitHub Release `v0.2.0`, instalador NSIS e checksum publicados; `openmeet-api` implantado pelo Coolify no commit `96d206e` e produção respondeu 200 em `/` e `/health/ready`. A execução automática da release não iniciou por limite de Actions, então os artefatos locais foram publicados manualmente e baixados novamente com hash idêntico. Faltam instalar a 0.2.0 e executar as provas físicas de mídia/mobile; sem declarar esses gates concluídos.

F12-08 — Responsividade mínima da web: WAITING_VALIDATION. Selecionada READY em 2026-10-23 por solicitação explícita; depende de F12-03/F12-06 implementadas. Branch `codex/F12-08-web-mobile`. Layout verificado em Edge emulado, falta aparelho físico e revisão independente. Escopo/testes em plans/phase-12-web.md. Alterações locais anteriores de F04-05 preservadas, sem escrita concorrente.

F04-05 — Ajustes, kick da sala e volume de entrada: WAITING_VALIDATION. Selecionada READY em 2026-10-23 pelo pedido do usuário, dependências F04-02/F09-01 implementadas. Branch `codex/F04-05-controles-sala`; gates G3/G4/G9. Falta revisão independente, inspeção visual e prova real de áudio/kick. Escopo e validação em `plans/phase-04-meeting-ui.md`.
Correção visual de 2026-11-04 na `main`: o rodapé lateral reserva uma linha inteira para avatar/nome e uma segunda para mic, saída e configurações; no dock, ícone e seta formam controles segmentados, com divisor e alvo de clique coerentes. Typecheck, lint, 45/45 testes e builds desktop/web passaram. A fixture Playwright não carregou pelo Vite de desenvolvimento; inspeção na sala real continua pendente e o estado permanece `WAITING_VALIDATION`.
Ajuste adicional solicitado após a 0.2.19: removido o `min-width` dos botões Fluent no painel lateral para impedir sobreposição; popovers de dispositivo e selects ficam contidos na largura disponível; “Incluir áudio do PC” usa `Switch` em vez de checkbox nativo. Typecheck, lint, 45/45 testes e builds desktop/web PASS. Alterações ainda sem commit/release; validação visual dirigida continua pendente.
Ajuste posterior à 0.2.20: câmera e compartilhamento no painel compacto “Voz conectada” ficam somente com ícones, como no Discord; texto permanece em tooltip e `aria-label`, e o dock central não muda. Typecheck, lint, Prettier e desktop 45/45 PASS. Alteração ainda sem commit/release.
Correção do rodapé posterior à 0.2.20: configurações ganhou classe e coluna explícitas; o alinhamento não depende mais de `:last-child`, que deixava de corresponder quando o tooltip do Fluent aparecia e fazia o ícone saltar para junto do fone. Typecheck, lint, Prettier e desktop 45/45 PASS. Alteração ainda sem commit/release.

F04-06 — Blur de fundo da câmera: WAITING_VALIDATION. Selecionada READY em 2026-10-23 por pedido explícito, depende de F04-02. Pipeline local com `@livekit/track-processors`, assets MediaPipe no bundle, fallback visível e CSP limitada a `wasm-unsafe-eval`, autorizada pelo usuário. Faltam câmera real no WebView2/web, qualidade do recorte e desempenho em celular. Escopo e validação em `plans/phase-04-meeting-ui.md` e ADR 0016.

F04-08 — Intensidade do blur de fundo: WAITING_VALIDATION. Selecionada READY em 2026-10-25 por pedido explícito, depende de F04-06. Branch `task/F04-08-intensidade-blur`. Slider de raio 2–30 px (padrão 10) nos ajustes, salvo neste aparelho; a troca vale na hora pelo mesmo processor, sem republicar a câmera. Falta ver o efeito com câmera real. Escopo em `plans/phase-04-meeting-ui.md` e adendo do ADR 0016.

F09-08 — Presença dos membros do servidor: WAITING_VALIDATION. Implementada em 2026-10-23 na branch `codex/F09-08-server-presence`. Lista todos os membros, heartbeat efêmero online/ausente/desconectado e invisibilidade governada pelo dono. Migration 0007 guarda apenas política e preferência. Testes automatizados, typecheck, lint e bundles desktop/web passaram; falta inspeção visual e prova com dois clientes, incluindo minimizar e fechar. ADR 0017.

> A evidência de dois PCs e o GO/NO-GO ficam no fim. Não bloqueiam a implementação de F03–F07, F09 nem F10. Bloqueiam o aceite final e o F08.

| ID | Fase | Tarefa | Depende de | Estado | Dono inicial | Gate |
|---|---|---|---|---|---|---|
| F01-01 | Fundação | Bootstrap monorepo pnpm e diretórios apps/packages | — | IMPLEMENTED | Grok | G1 |
| F01-02 | Fundação | Scaffolds mínimos Tauri/React e Fastify | F01-01 | IMPLEMENTED | Grok | G1 |
| F01-03 | Fundação | Typecheck/lint/test/build e CI | F01-02 | IMPLEMENTED | Grok | G1 |
| F01-04 | Fundação | ADRs e documentação ambiente | F01-02 | IMPLEMENTED | Claude review | G1 |
| F02-01 | POC | LiveKit local e credenciais dev sem commit | F01-02 | IMPLEMENTED | Grok | G2 |
| F03-01 | Identidade | Schema e migrations Postgres | F02-01 | IMPLEMENTED | Grok | G3 |
| F03-02 | Identidade | Bootstrap/admin, login e sessões seguras | F03-01 | IMPLEMENTED | Grok | G3 |
| F03-03 | Identidade | Rooms, convites, RBAC e token LiveKit | F03-02 | IMPLEMENTED | Grok | G3 |
| F03-04 | Identidade | Testes de abuso e auth | F03-03 | IMPLEMENTED | Codex review | G3 |
| F04-01 | Reuniões | UI de instância, salas, reunião | F03-03 | IMPLEMENTED | Grok | G4 |
| F04-02 | Reuniões | Controles de volume/mute/câmera | F04-01 | IMPLEMENTED | Grok | G4 |
| F04-03 | Reuniões | Compartilhamento e layouts | F04-01 | IMPLEMENTED | Grok | G4 |
| F04-04 | Reuniões | E2E 5 participantes e persistência | F04-02,F04-03 | WAITING_VALIDATION | Codex review | G4 |
| F04-06 | Reuniões | Blur local opcional do fundo da câmera | F04-02 | WAITING_VALIDATION | Codex | G4,G10,G12 |
| F04-08 | Reuniões | Intensidade ajustável do blur de fundo | F04-06 | WAITING_VALIDATION | Claude | G4,G10 |
| F04-09 | Reuniões | Efeitos de voz no microfone (ADR 0020) | F04-05 | WAITING_VALIDATION | Claude | G4,G10,G12 |
| F04-10 | Reuniões | Biblioteca de sons do servidor (ADR 0021) | F04-09 | WAITING_VALIDATION | Claude | G4,G10,G12 |
| F04-11 | Reuniões | Rádio: entrada de áudio do PC na sala (ADR 0022) | F04-09 | WAITING_VALIDATION | Claude | G4,G10,G12 |
| F04-12 | Reuniões | Configurações globais de áudio, vídeo e diagnóstico | F04-11 | WAITING_VALIDATION | Claude | G4 |
| F04-13 | Reuniões | Remover salas e servidores (ADR 0023) | F04-12 | WAITING_VALIDATION | Claude | G4,G10 |
| F04-14 | Reuniões | Preferências de áudio individual e blur | F04-02 | WAITING_VALIDATION | Codex | G4,G9,G12 |
| F04-15 | Reuniões | Chat da sala dentro da própria caixa (ADR 0031) | F04-14 | WAITING_VALIDATION | Claude | G4,G12 |
| F04-16 | Reuniões | Aviso de conexão: boa, instável ou PC sobrecarregado | F06-01 | WAITING_VALIDATION | Claude | G4,G6 |
| F05-01 | Desktop | Bandeja, atalhos, notificações, sessão | F04-04 | IMPLEMENTED | Grok | G5 |
| F05-02 | Desktop | Lembrar tamanho, posição e maximização da janela | F05-01 | WAITING_VALIDATION | Claude | G5,G10 |
| F06-01 | Resiliência | Stats WebRTC/logs/reconexão/export | F05-01 | IMPLEMENTED | Grok | G6 |
| F06-02 | Resiliência | Keepalive do chat não derruba a API; testes Rust no CI | F13-04 | WAITING_VALIDATION | Claude | G6,G10 |
| F06-03 | Resiliência | Reingresso automático após queda definitiva | F06-01 | WAITING_VALIDATION | Claude | G6 |
| F06-04 | Resiliência | Compressão do cliente web e cache curto da presença | F06-01 | WAITING_VALIDATION | Claude | G6 |
| F07-01 | Infra | Compose/TLS/TURN/backup/restauração | F06-01 | IMPLEMENTED | Grok | G7 |
| F07-02 | Distribuição | Instalador Windows + CI release | F07-01 | IMPLEMENTED | Grok | G7 |
| F07-05 | Distribuição | Atualização automática assinada (ADR 0018) | F07-02 | WAITING_VALIDATION | Claude | G7,G10 |
| F07-06 | Distribuição | Entrega 0.2.2 | F04-08,F09-10 | WAITING_VALIDATION | Claude | G7 |
| F07-07 | Distribuição | Release 0.2.3 com updater | F07-06 | WAITING_VALIDATION | Claude | G7 |
| F07-08 | Distribuição | Release 0.2.4 com efeitos de voz e sons | F04-09,F04-10 | WAITING_VALIDATION | Claude | G7 |
| F07-09 | Distribuição | Release 0.2.5 com o rádio da sala | F04-11 | WAITING_VALIDATION | Claude | G7 |
| F07-10 | Distribuição | Atualização baixada sem perguntar (ADR 0025) | F07-05 | WAITING_VALIDATION | Claude | G7,G10 |
| F07-11 | Distribuição | Release 0.2.6 com chat e atualização silenciosa | F07-10,F13-14 | WAITING_VALIDATION | Claude | G7 |
| F02-02 | POC | Conectar dois clientes Windows ao mesmo room | F02-01 | WAITING_VALIDATION | Grok | G2 |
| F02-03 | POC | Áudio bidirecional, mic/câmera e devices | F02-02 | WAITING_VALIDATION | Grok | G2 |
| F02-04 | POC | Captura de monitor e janela | F02-02 | WAITING_VALIDATION | Grok | G2 |
| F02-05 | POC | Redes distintas, TURN, reconexão, métricas | F02-03,F02-04 | WAITING_VALIDATION | Grok | G2 |
| F02-06 | POC | Decisão GO/NO-GO de Tauri/WebView2 | F02-05 | DONE | Claude | G2 |
| F08-01 | OSS | Segurança/licença/docs/release candidate | F07-02, F02-06 GO | WAITING_VALIDATION | Claude+Codex review | G8 |
| F09-01 | Servidores | Schema, API, migração Geral e token LiveKit pelo id da sala | F03-03 | IMPLEMENTED | Claude | G9 |
| F09-02 | Servidores | Convite do servidor por link openmeet:// | F09-01 | WAITING_VALIDATION | Claude | G9 |
| F09-03 | Sala | Três colunas, cards, destaque, grade, fixar e tela cheia | F09-01 | IMPLEMENTED | Claude | G9 |
| F09-04 | Sala | Presença na sidebar e anel de quem fala | F09-03 | WAITING_VALIDATION | Claude | G9 |
| F09-05 | Sala | Ensurdecer o áudio remoto só neste PC | F04-02 | IMPLEMENTED | Claude | G9 |
| F09-06 | Sala | Áudio do PC opcional no compartilhamento | F04-03 | WAITING_VALIDATION | Claude | G9 |
| F09-07 | Identidade | Login Google pelo navegador, chaves só no servidor | F03-02 | WAITING_VALIDATION | Claude | G9 |
| F09-08 | Servidores | Lista de membros e presença com invisibilidade governada | F09-01 | WAITING_VALIDATION | Codex | G9,G10,G12 |
| F09-09 | Servidores | Separar salas, membros e configurações; preservar nomes UTF-8 | F09-08 | WAITING_VALIDATION | Codex | G9,G10,G12 |
| F09-10 | Servidores | Ícone do servidor, avatar e perfil por servidor (ADR 0019) | F09-08 | WAITING_VALIDATION | Claude | G9,G10,G12 |
| F10-01 | Segurança | Recusar controle e bidi nos nomes (S-21) | F03-03 | IMPLEMENTED | Claude | G10 |
| F10-02 | Segurança | Sala só para membro, sem username (S-01, S-10) | F03-03 | IMPLEMENTED | Claude | G10 |
| F10-03 | Segurança | Reuso de refresh revoga a família (S-03) | F03-02 | IMPLEMENTED | Claude | G10 |
| F10-04 | Segurança | Corte no SFU repetível e join na mesma trava (S-04) | F10-02 | WAITING_VALIDATION | Claude | G10 |
| F10-05 | Segurança | Desativar conta, senha, recuperação e corte no logout (S-02, S-18) | F10-03,F10-04 | WAITING_VALIDATION | Claude | G10 |
| F10-06 | Segurança | Grant só com as fontes autorizadas (S-09) | F10-04 | IMPLEMENTED | Claude | G10 |
| F10-07 | Segurança | Limite só atrás do segredo do proxy (S-11) | F07-01 | WAITING_VALIDATION | Claude | G10 |
| F10-08 | Segurança | Bootstrap sem oráculo e sem stdout (S-12) | F07-01 | WAITING_VALIDATION | Claude | G10 |
| F10-09 | Segurança | Contexto de build sem o .env da stack (S-19) | F07-01 | IMPLEMENTED | Claude | G10 |
| F10-10 | Segurança | TURN sem TLS externo e sem 5349 solto (S-20) | F07-01 | IMPLEMENTED | Claude | G10 |
| F10-11 | Segurança | Backup cifrado e contrato de firewall (S-17) | F07-01 | IMPLEMENTED | Claude | G10 |
| F10-12 | Segurança | Mídia e navegação só na origem do bundle (S-07, S-08) | F05-01 | WAITING_VALIDATION | Claude | G10 |
| F10-13 | Segurança | Capability mínima e CSP de base (S-14, S-15) | F05-01 | WAITING_VALIDATION | Claude | G10 |
| F10-14 | Segurança | Prova de mídia fora do instalador (S-13) | F05-01 | IMPLEMENTED | Claude | G10 |
| F10-15 | Segurança | Cofre de um slot, recusa outra origem (S-05) | F05-01 | WAITING_VALIDATION | Claude | G10 |
| F10-16 | Segurança | Contrato visível da bandeja (S-16) | F05-01 | WAITING_VALIDATION | Claude | G10 |
| F10-17 | Segurança | Login, refresh e logout no processo nativo (S-05, S-18) | F10-05,F10-07,F10-15 | WAITING_VALIDATION | Claude | G10 |
| F10-18 | Segurança | Salas e join no processo nativo (S-06) | F10-17 | WAITING_VALIDATION | Claude | G10 |
| F11-01 | Marca | Novo ícone do app e variantes | F07-02 | WAITING_VALIDATION | Claude | G7 |
| F12-01 | Web | Aceitar ADR 0014 e atualizar a SPEC | — | DONE | Humano | G12 |
| F12-02 | Web | Sessão por cookie HttpOnly na API | F12-01 | IMPLEMENTED | Grok | G12 |
| F12-03 | Web | Alvo web do frontend, instância na origem | F12-01 | IMPLEMENTED | Grok | G12 |
| F12-04 | Web | API serve o bundle web com CSP própria | F12-03 | IMPLEMENTED | Grok | G12 |
| F12-05 | Web | Convite e Google no navegador | F12-02,F12-03 | IMPLEMENTED | Grok | G12 |
| F12-06 | Web | Mídia conforme o navegador | F12-03 | IMPLEMENTED | Grok | G12 |
| F12-07 | Web | Prova em Chrome, Edge e Firefox em dois PCs | F12-04,F12-05,F12-06 | WAITING_VALIDATION | Humano | G12 |
| F13-01 | Chat | Aceite do ADR 0024 e SPEC | — | DONE | Humano | — |
| F13-02 | Chat | Migração 0011 e schema de mensagens | F13-01 | IMPLEMENTED | Claude | G10 |
| F13-03 | Chat | API de mensagens das salas | F13-02 | IMPLEMENTED | Claude | G4,G10 |
| F13-04 | Chat | API SSE por usuário | F13-03 | IMPLEMENTED | Claude | G4,G10 |
| F13-05 | Chat | Ponte Rust do SSE | F13-04 | IMPLEMENTED | Claude | G4,G10 |
| F13-06 | Chat | UI base das salas de texto | F13-04,F13-05 | WAITING_VALIDATION | Claude | G4 |
| F13-07 | Chat | Markdown, resposta, edição, reações, fixar, busca | F13-06 | WAITING_VALIDATION | Claude | G4,G10 |
| F13-08 | Chat | Menções | F13-06 | WAITING_VALIDATION | Claude | G4,G10 |
| F13-09 | Chat | Anexos | F13-06 | WAITING_VALIDATION | Claude | G4,G10 |
| F13-10 | Chat | Emoji próprio do servidor | F13-07 | WAITING_VALIDATION | Claude | G4,G10 |
| F13-11 | Chat | DM na API | F13-03 | IMPLEMENTED | Claude | G4,G10 |
| F13-12 | Chat | DM na UI | F13-06,F13-11 | WAITING_VALIDATION | Claude | G4 |
| F13-13 | Chat | Não lidas e notificação | F13-08,F13-12 | WAITING_VALIDATION | Claude | G4,G12 |
| F13-14 | Chat | Docs e revisão independente | F13-09,F13-10,F13-13 | WAITING_VALIDATION | Claude | G10,G12 |
| F14-01 | PWA | Aceite do ADR 0027 e SPEC | — | DONE | Humano | — |
| F14-02 | PWA | Manifest, ícones e CSP (worker/manifest) | F14-01,F12-04 | WAITING_VALIDATION | Grok | G12 |
| F14-03 | PWA | Service worker com cache seguro e aviso de nova versão | F14-02 | WAITING_VALIDATION | Grok | G12 |
| F14-04 | PWA | Migração e rotas de inscrição push | F14-01 | IMPLEMENTED | Grok | G4,G10 |
| F14-05 | PWA | Envio de push em menção, DM e resposta | F14-04,F13-13 | IMPLEMENTED | Grok | G4,G10 |
| F14-06 | PWA | Ativar push na UI e clique abre a conversa | F14-03,F14-05 | WAITING_VALIDATION | Grok | G12 |
| F14-07 | PWA | Prova: atualização com app aberto e push em Chrome, Firefox e Android | F14-06 | PENDING | Humano | G12 |

## Estado em 2026-10-19

O `.exe` passou a renovar o access token de 15 min durante o uso (complemento da F10-18): um 401 faz um refresh só e repete a chamada. Em 2026-10-22 uma chamada de quase 1 hora entre duas cidades passou dos 15 min sem cair (ver `HISTORY.md`).

F12-02 ficou `IMPLEMENTED` na branch `task/F12-02-cookie`: login, bootstrap, Google, refresh e senha gravam `om_access` e `om_refresh` quando o pedido traz `X-OpenMeet-Web: 1` e a origem da página; o corpo não leva token. O `.exe` segue com `Bearer`. Falta o navegador real (F12-07).

F12-01 está `DONE`: o ADR 0014 foi aceito em 2026-10-19 e a SPEC tem o item 17, o RF-19 e o RF-02 com cookie na web. F12-02 e F12-03 passaram a `READY`.

F12 entrou com o desenho do cliente web (ADR 0014, `plans/phase-12-web.md`): a instância serve o mesmo frontend em `https://{API_DOMAIN}/`, com sessão em cookie `HttpOnly`. Bandeja, atalhos e cofre não existem na web; áudio do PC depende do navegador. F12-01 espera o aceite do ADR. Nada implementado.

F10-18 ficou `WAITING_VALIDATION` na branch `task/F10-18-salas-nativas`: o access token sai da página; salas, servidores, convites, presença e join passam pelo Rust com lista fechada de rotas. Falta o instalador contra uma instância real. Com isso as 18 tarefas da F10 têm código; nenhuma está `DONE`.

F10-17 ficou `WAITING_VALIDATION` na branch `task/F10-17-auth-nativa`: login, bootstrap, Google, refresh e logout no Rust; o refresh não entra na página. Falta o instalador contra uma instância real. F10-18 passou a `READY` com essa espera.

F10-16 ficou `WAITING_VALIDATION` na branch `task/F10-16-bandeja`: "Fechar o OpenMeet" e "Sair da conta" separados na bandeja, aviso único ao fechar. Falta ver no instalador.

F10-15 ficou `WAITING_VALIDATION` na branch `task/F10-15-cofre`: um slot só no cofre, outra origem recusada. Falta o Gerenciador de Credenciais real no instalador.

F10-14 ficou `IMPLEMENTED` na branch `task/F10-14-prova`: a prova de mídia e o link só existem no `tauri dev`; o bundle de produção não tem nenhum dos dois.

F10-13 ficou `WAITING_VALIDATION` na branch `task/F10-13-capability`: sem `core:default`, devtools negado, CSP com `base-uri none` e sem estilo inline. Falta abrir o instalador.

F10-12 ficou `WAITING_VALIDATION` na branch `task/F10-12-origem`: release não dá mídia à porta 1420 e a janela recusa navegar ou abrir outra janela. Falta ver no WebView2 do instalador.

F10-11 ficou `IMPLEMENTED` na branch `task/F10-11-backup`: backup cifrado com `BACKUP_KEY`, ACL no Windows e lista de portas do firewall. Ida e volta provada com Postgres descartável.

F10-10 ficou `IMPLEMENTED` na branch `task/F10-10-turn`: TLS externo de TURN recusado e `5349` só com certificado.

F10-09 ficou `IMPLEMENTED` na branch `task/F10-09-dockerignore`: o `.env` da stack fica fora do contexto de build, provado com `docker build` local.

F10-08 ficou `WAITING_VALIDATION` na branch `task/F10-08-bootstrap`: bootstrap fechado responde 404 único e o token sai do stdout e do processo. Falta rodar o entrypoint e o `--clear-bootstrap` na stack real.

F10-07 ficou `WAITING_VALIDATION` na branch `task/F10-07-proxy`: limite só com o segredo do Caddy, teto de chaves e limite de refresh. Falta subir a stack real e ver o Caddy entregando o cabeçalho.

F10-06 ficou `IMPLEMENTED` na branch `task/F10-06-grant`: o token da sala só publica microfone, câmera, tela e áudio da tela, sem canal de dados nem admin.

F10-05 ficou `WAITING_VALIDATION` na branch `task/F10-05-desativar`: desativar, reativar, troca e recuperação de senha, e logout que corta a chamada. Falta rodar a recuperação no container e ver o corte no LiveKit real.

F10-04 ficou `WAITING_VALIDATION` na branch `task/F10-04-corte`: o código e os testes com SFU falso estão prontos; falta ver o LiveKit real recusar o token antigo depois do corte. F10-05 e F10-06 passaram a `READY` com essa espera, como a F05-01 foi liberada antes.

F10-03 ficou `IMPLEMENTED` na branch `task/F10-03-refresh`: refresh já substituído revoga a família inteira, as outras famílias seguem. Migration `0005_session_family.sql`.

F10-02 ficou `IMPLEMENTED` na branch `task/F10-02-membro`, sobre a F10-01: membro da sala não vê o login dos outros, e sem membership nem convite o join é 403 antes de dizer se a sala acabou. O ramo de admin já tinha saído na F09-01. F10-04 passou a `READY`.

F10-01 ficou `IMPLEMENTED` na branch `task/F10-01-nomes`: uma função em `packages/shared` recusa controle e bidi no nome da pessoa, da sala, do servidor e da instância. Migration `0004_display_name.sql` troca os CHECKs. Falta a revisão do G10.

F11-01 ficou `WAITING_VALIDATION`: símbolo C (anel com ponto central e ponto de ao vivo) em verde #16a34a com branco. Fontes em `apps/desktop/brand/`: verde, branco no preto, preto no branco, verde no escuro e só o símbolo. Ícones do Tauri regenerados por `tauri icon`. Falta ver o ícone instalado no Windows (atalho, barra de tarefas e bandeja).

F09-07 ficou `WAITING_VALIDATION` na branch `task/F09-07-google`, sobre a F09-06: login Google pelo navegador do sistema, chaves só no servidor. Falta um cliente OAuth real e o clique no instalador. Com isso as sete tarefas F09 têm código; nenhuma está `DONE`.

F09-06 ficou `WAITING_VALIDATION` na branch `task/F09-06-audio-pc`, sobre a F09-05: marca "Incluir áudio do PC" e aviso quando a origem não traz o som. Falta a prova do ADR 0008 em dois PCs. A F10-06 precisa liberar `screen_share_audio` no grant.

F09-05 ficou `IMPLEMENTED` na branch `task/F09-05-ensurdecer`, sobre a F09-04: botão Ensurdecer na barra, só neste PC. Não foi ouvido em chamada real.

F09-04 ficou `WAITING_VALIDATION` na branch `task/F09-04-presenca`, sobre a F09-02: nomes debaixo de cada sala e anel verde de quem fala. Falta ver o anel com áudio real em dois PCs.

F09-02 ficou `WAITING_VALIDATION` na branch `task/F09-02-convite`, sobre a F09-03: link `openmeet://`, página `/convite/:code`, código colado e aceite depois do login. Falta o clique no link com o instalador novo no Windows.

F09-03 ficou `IMPLEMENTED` na branch `task/F09-03-layout`, sobre a F09-01: três colunas, card por pessoa e por compartilhamento, destaque, grade, fixar e tela cheia. Visto no navegador com dois participantes sem câmera. Câmera e tela reais no WebView2 ainda não foram vistas. F09-04 passou a `READY`.

F09-01 ficou `IMPLEMENTED` na branch `task/F09-01-servidores`: migration `0002_servers.sql`, rotas de servidor e token LiveKit pelo id da sala. F09-02 e F09-03 passaram a `READY`. A F10 precisa renumerar as migrations do desenho a partir de `0004`. O admin já não entra em servidor de que não é membro, o que adianta parte do S-01.

F10 entrou com os 18 PRs do desenho de segurança (`plans/phase-10-seguranca.md`). Treze estão `READY`. F10-04, F10-05, F10-06, F10-17 e F10-18 esperam outra F10. Nada implementado.

Nenhuma tarefa está `DONE`. F09-01, F09-05, F09-06 e F09-07 estão `READY`. F09-02, F09-03 e F09-04 estão `PENDING`. Nenhuma tarefa F09 foi implementada. Em 2026-10-19 os dois PCs com o instalador entraram na mesma sala. Microfone, câmera e compartilhamento de tela funcionaram. M01–M12 seguem `NOT_RUN`: faltam duração, resolução, rede distinta, parar e republicar, janela, queda de 5 s, TURN, troca de dispositivo, minimizar e diagnóstico. F02-02–F02-05 seguem `WAITING_VALIDATION`. F02-06 segue `BLOCKED`, sem GO e sem NO-GO.

## Estado em 2026-10-18

Nenhuma tarefa está `DONE`. F01-01–F01-04, F02-01, F03-01–F03-04 e F04-01–F04-03 estão `IMPLEMENTED`. O ADR 0005 abre `https:` e `wss:` na CSP e tira o domínio de teste. O ADR 0006 prende o access token à sessão. F03-04 saiu de `BLOCKED`: as correções do parecer estão no código e o G3 ainda não foi reaprovado. F04-04 está `WAITING_VALIDATION`: a reunião mostra relógio, métricas e troca de dispositivo, e a sala persistente continua na lista, mas os 60 min com cinco pessoas não rodaram. F05-01 foi autorizada com essa espera e ficou `IMPLEMENTED`: bandeja, atalhos só com consentimento, notificação e refresh no cofre do Windows. A janela não foi aberta. F06-01 ficou `IMPLEMENTED`: a reunião mede a reconexão e exporta o diagnóstico só com consentimento, sem token. A queda de rede de 5 s não rodou. F07-01 ficou `IMPLEMENTED`: Compose de um nó, LiveKit sem `--dev`, proxy TLS, TURN opcional e backup. O restore local devolveu a linha e a API ficou ready. A VPS não foi usada. F07-02 ficou `IMPLEMENTED`: o NSIS local saiu e o workflow de release só publica numa tag. O CI não rodou no GitHub e o instalador não foi aberto numa máquina sem toolchain. F08 segue `PENDING`. F02-02–F02-05 seguem `WAITING_VALIDATION`. M01–M12 continuam `NOT_RUN`. F02-06 segue `BLOCKED`, sem GO e sem NO-GO. O aceite final e o F08 continuam dependendo da evidência de dois PCs. Se esse teste falhar, para e registra alternativa. Não marcar GO.

### Revisões — correções em 2026-10-18

F03-04: o boot usa `DATABASE_URL` e o readiness deixa de mentir; encerrar sala e remover membro chamam o SFU e um 502 não desfaz a revogação; logout e rotação matam o access token daquela sessão; convite anterior não readmite; CORS libera PATCH e DELETE; login e bootstrap têm limite por usuário e por IP, com `TRUST_PROXY=1` para o primeiro hop. PostgreSQL externo e um SFU ao vivo não foram provados. O parecer original continua em `docs/reviews/F03-04-parecer.md`.

F01-04: R1 fechado pelo ADR 0005. R2: `pnpm format:check` entrou no CI. `cargo check` fica fora do CI e continua como passo local, porque o runner não tem o Rust fixado. R3: a lista de endpoints e `GET /api/v1/instance` batem com o servidor. R4: o workflow declara `permissions: contents: read`. O pin das actions por SHA fica para o G7. R5 segue aberto nos ADRs 0001–0003.

F02-06: A2, A3, A4, M1–M3, M5, M6 e B1–B4 já estavam no histórico. O handler de permissão do desktop libera microfone, câmera, tela e autoplay só na origem do app. A1, a topologia remota, continua sem autorização de deploy. M01–M12 seguem `NOT_RUN`. Sem GO.

## Regras de promoção
- `READY`: dependências `IMPLEMENTED` ou `DONE`. O GO de F02-06 só é exigido no F08.
- `IMPLEMENTED`: alteração existe; ainda não implica testes ou review.
- `WAITING_VALIDATION`: teste manual exige humano/equipamento.
- `VERIFIED`: testes executados com evidências, revisões requeridas concluídas.
- `DONE`: verificado e aceito pelo gate correspondente.
- Falha crítica no teste de dois PCs, quando ele rodar → F02-06 `NO-GO`, parar F08 e registrar ADR de alternativa. Até lá a implementação de F03–F07 e F09 segue. Não marcar essas tarefas `DONE` nem escrever GO.

Leia o plano detalhado correspondente em `plans/phase-XX-*.md`.
