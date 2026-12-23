# Fase 05 — desktop

Objetivo: Integração Windows em background.

## Execução
F05-01 ficou `IMPLEMENTED` em 2026-10-18, com a F04-04 ainda em `WAITING_VALIDATION`. Fechar a janela esconde o aplicativo; sair é pelo menu da bandeja. Os atalhos `Ctrl+Shift+Alt+M`, `+C` e `+O` só registram depois do consentimento, e um atalho já em uso fica de fora. O refresh da sessão vai para o cofre do Windows. A notificação avisa mute ou câmera quando a janela está oculta.

## Critério de saída
Tray/atalhos sem interrupções, build empacotado testado. A bandeja não foi clicada. O instalador continua na F07.

## Observação
Não concluir fase por implementação superficial ou mocks. Dependências externas e validações reais precisam de evidência ou status WAITING_VALIDATION.

## F05-02 — janela lembrada

READY em 2026-12-22, por aprovação do usuário (iniciativa 8, achado E5). WAITING_VALIDATION no mesmo dia.

`window_state.rs` guarda em `window.json`, na pasta de dados do app, os limites da janela fora da maximização e se ela estava maximizada. Grava ao perder o foco, ao fechar e antes de instalar atualização. Ao abrir, a janela nasce escondida, vai para o lugar e só então aparece; no início pela bandeja continua escondida e maximiza só quando for mostrada. Se 90% da janela e da barra de título estão em alguma tela, nada muda; senão ela vai inteira para a tela mais próxima. Primeira abertura: 1280x800, centralizada e limitada à tela. S-07 e S-08 não mudam: mesma janela única, nenhum comando novo para a página e nenhuma permissão nova.

Por que não o `tauri-plugin-window-state`: é uma dependência a mais, aceita qualquer interseção com um monitor (a barra de título pode ficar fora de alcance) e, por padrão, também restaura a visibilidade, o que briga com o início na bandeja.

Limites: desligar o Windows com a janela em foco perde a última mudança desde a perda de foco anterior.

Falta conferir no `.exe` instalado: fechar e reabrir; maximizar e reabrir; desconectar um monitor com a janela nele; dois monitores com escalas diferentes; iniciar com o Windows; atualizar pelo app.
