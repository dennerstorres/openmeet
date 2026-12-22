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

## Critério de saída
Diagnóstico sanitizado e medições de reconexão. A08 segue `NOT_RUN`.

## Observação
Não concluir fase por implementação superficial ou mocks. Dependências externas e validações reais precisam de evidência ou status WAITING_VALIDATION.
