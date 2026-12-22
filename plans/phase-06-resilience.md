# Fase 06 — resilience

Objetivo: Observabilidade e reconexão.

## Execução
F06-01 ficou `IMPLEMENTED` em 2026-10-18. A sessão guarda cada reconexão aberta e o tempo até recuperar ou falhar. Sair no meio não conta como falha. A exportação sai em JSON só depois do consentimento e remove token, JWT, Bearer e e-mail. A queda real de 5 s não rodou.

F06-02 (2026-12-22): o timer do SSE (`rooms/events.ts`) não rejeita mais quando o banco falha. Os streams ficam abertos, a falha é registrada só pelo código e a sessão volta a ser conferida no ciclo seguinte. O job `native` do CI roda `cargo test --locked --lib`.

## Critério de saída
Diagnóstico sanitizado e medições de reconexão. A08 segue `NOT_RUN`.

## Observação
Não concluir fase por implementação superficial ou mocks. Dependências externas e validações reais precisam de evidência ou status WAITING_VALIDATION.
