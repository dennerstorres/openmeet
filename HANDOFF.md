# HANDOFF — evolução do OpenMeet

Data: 2026-12-22. Relatório e roadmap: `docs/reviews/evolution-audit-2026-12-22.md`. Detalhes de cada entrega: `HISTORY.md`.

## Feito, na `main`

- **F06-02**: keepalive do SSE e testes Rust no CI. **F06-03**: reingresso automático. **F06-04**: gzip do cliente web e cache da presença.
- **F17-06**: tela VP9 em um fluxo só. Antes, com pouca banda, só a versão de metade do tamanho chegava ao espectador.
- Todas em `WAITING_VALIDATION`. Release publicada mais recente: 0.2.28, que ainda **não** tem a F17-06.

## Decisões

- Tarefa concluída e verde vai direto para a `main`, sem PR, e a branch é apagada. Push na `main` publica API e web em produção. Release do `.exe` só com pedido explícito.
- `contentHint=detail` com VP9 não vira padrão: na bancada local não melhorou a nitidez.

## Em aberto

- Repetir a chamada real com a F17-06, pelo site ou por um `.exe` novo, e exportar o diagnóstico.
- Banda estimada em cerca de 1 Mbps sem perda de pacotes. O servidor fica na Europa (RTT de cerca de 250 ms); a relação entre as duas coisas não está provada.
- M07: falta cortar a rede do PC por 60 s, no `.exe` e na web. No iPhone, voltou em cerca de 10 s.
- Travamento do seletor de janelas do WebView2, visto uma vez, sem causa determinada.
- Com a janela em cerca de 800 px, abrir o chat da sala deixa um bloco escuro sobre a lista de membros.
- Revisão independente de F06-02, F06-03, F06-04 e F17-06. Iniciativas 5 a 12 do relatório não foram aprovadas.
- O usuário pretende subir outra instância no servidor da empresa (VM Debian no Hyper-V).

## Ambiente

Disco C: com pouco espaço. Compilar Rust localmente pede `-j 2` ou `-j 3`. Antes de testar o desktop isolado, compilar `shared` e `media`: com o `dist` antigo os testes falham.
