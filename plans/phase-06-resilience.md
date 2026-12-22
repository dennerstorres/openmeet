# Fase 06 — resilience

Objetivo: Observabilidade e reconexão.

## Execução
F06-01 ficou `IMPLEMENTED` em 2026-10-18. A sessão guarda cada reconexão aberta e o tempo até recuperar ou falhar. Sair no meio não conta como falha. A exportação sai em JSON só depois do consentimento e remove token, JWT, Bearer e e-mail. A queda real de 5 s não rodou.

F06-02 (2026-12-22): o timer do SSE (`rooms/events.ts`) não rejeita mais quando o banco falha. Os streams ficam abertos, a falha é registrada só pelo código e a sessão volta a ser conferida no ciclo seguinte. O job `native` do CI roda `cargo test --locked --lib`.

F06-03 (2026-12-22): quando o SDK desiste de reconectar, o `MeetingModel` tenta voltar sozinho.
- **Volta:** queda sem motivo (o SDK desistiu), `UNKNOWN_REASON`, `SERVER_SHUTDOWN`, `STATE_MISMATCH`, `JOIN_FAILURE`, `MIGRATION`, `SIGNAL_CLOSE`, `CONNECTION_TIMEOUT` e `MEDIA_FAILURE`. É uma lista fechada: motivo novo do SDK não reingressa.
- **Não volta:** saída pedida, `PARTICIPANT_REMOVED` (expulsão, sala encerrada ou sessão revogada), `ROOM_DELETED`, `ROOM_CLOSED`, `DUPLICATE_IDENTITY` e os demais.
- **Tentativas:** esperas de 1, 2, 5, 10, 15, 20, 30 e 30 s, cada uma com token novo. Falha de rede, 408, 429 e 5xx tentam de novo; outra recusa da API encerra. O contador só zera depois de 60 s de chamada estável. No fim aparece "Tentar de novo".
- **Cancela:** sair, trocar de sala, sair da conta ou trocar de instância.
- **Microfone:** volta como estava; mudo nem chega a abrir. Durante a espera, o botão decide como ele volta. Câmera, tela, rádio e efeito de voz voltam desligados.
- **Limite conhecido:** se a conta entrar por outro aparelho enquanto este está sem rede, este não fica sabendo; ao voltar, derruba o outro uma vez. O outro recebe `DUPLICATE_IDENTITY` e para, então não há ciclo. Uma expulsão feita enquanto a pessoa está sem rede também pode não chegar a ela.

F06-04 (2026-12-22): menos bytes na primeira entrada e menos chamadas ao SFU.
- **Compressão:** `web-client.ts` comprime HTML, JS, CSS, SVG, JSON, manifesto, texto e Wasm com gzip na carga (cerca de 1 s a mais na partida) e guarda as duas versões em memória. Imagens, fontes e o modelo do desfoque saem como estão. Respostas da API, página de convite e SSE não passam por esse código.
- **Presença:** `rooms/occupant-cache.ts` guarda a resposta por sala por 1,5 s e divide a consulta em andamento. Falha não fica guardada e segue como 503 `presence_unavailable`. Corte, expulsão e encerramento não usam `occupants`: falam direto com o LiveKit.
- **Limite conhecido:** quem entra ou sai pode aparecer na lista até 1,5 s mais tarde, além dos 5 s da consulta do cliente. O cache é por processo, como o resto da presença (ADR 0017).
- **Falta provar em produção:** (1) `content-encoding: gzip`, `vary` com `Accept-Encoding` e menos de 500 KB no JS, medidos no domínio público, atrás do proxy real; (2) chat chegando na hora pelo SSE, na web e no `.exe`; (3) desfoque de fundo abrindo com o Wasm comprimido; (4) presença correta com duas pessoas ou mais, e uma chamada ao LiveKit por sala a cada intervalo.

## Critério de saída
Diagnóstico sanitizado e medições de reconexão. A08 segue `NOT_RUN`.

## Observação
Não concluir fase por implementação superficial ou mocks. Dependências externas e validações reais precisam de evidência ou status WAITING_VALIDATION.
