# HANDOFF — evolução do OpenMeet

Data: 2026-12-22. Relatório e roadmap: `docs/reviews/evolution-audit-2026-12-22.md`. Detalhes de cada entrega: `HISTORY.md`.

## Feito, na `main`

- **F06-02**: keepalive do SSE e testes Rust no CI. **F06-03**: reingresso automático. **F06-04**: gzip do cliente web e cache da presença.
- **F17-06**: tela VP9 em um fluxo só. Antes, com pouca banda, só a versão de metade do tamanho chegava ao espectador.
- **F05-02**: o `.exe` reabre com o mesmo tamanho, posição e maximização. **F04-15**: chat da sala ao lado dos cards, sem vazar sobre os membros. **F04-16**: aviso de conexão boa, instável ou PC sobrecarregado. A web recebe F04-15 e F04-16 no deploy; o `.exe` só na 0.2.30, ainda não pedida.
- Todas em `WAITING_VALIDATION`. Release publicada mais recente: 0.2.29, com a F17-06.

## Decisões

- Tarefa concluída e verde vai direto para a `main`, sem PR, e a branch é apagada. Push na `main` publica API e web em produção. Release do `.exe` só com pedido explícito.
- `contentHint=detail` com VP9 não vira padrão: na bancada local não melhorou a nitidez.

## Em aberto

- F17-06 conferida em chamada real com a 0.2.29: texto nítido, banda disponível mediana de 5,2 Mbps (antes 1 Mbps), com RTT igual de cerca de 250 ms (servidor na Europa). Falta testar banda baixa sustentada e comparar com o navegador.
- M07: falta cortar a rede do PC por 60 s, no `.exe` e na web. No iPhone, voltou em cerca de 10 s.
- Travamento do seletor de janelas do WebView2, visto uma vez, sem causa determinada.
- F05-02, F04-15 e F04-16: conferir no `.exe` instalado e em chamada real, com os roteiros de `plans/phase-05-desktop.md` e `plans/phase-04-meeting-ui.md`.
- Revisão independente de F06-02, F06-03, F06-04, F17-06, F05-02, F04-15 e F04-16. Do relatório, as iniciativas 5 a 7 e 10 a 12 não foram aprovadas.
- O usuário pretende subir outra instância no servidor da empresa (VM Debian no Hyper-V).

## Ambiente

Disco C: com pouco espaço. Compilar Rust localmente pede `-j 2` ou `-j 3`. Antes de testar o desktop isolado, compilar `shared` e `media`: com o `dist` antigo os testes falham.
