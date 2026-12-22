# Auditoria de evolução — 2026-12-22

Base: `main` em `a8ff29e` (0.2.27). Auditor: Claude. Nenhum código da aplicação foi alterado.
Complementa, sem repetir, [`F17-codex-audit.md`](F17-codex-audit.md) e [`security-audit-2026-10-19.md`](security-audit-2026-10-19.md).

Rótulos: **Confirmado** (lido no código ou reproduzido), **Risco** (o código permite, o efeito não foi observado), **Hipótese** (falta medir).

## 1. Estado atual

Monorepo pnpm. `apps/desktop` (React/Vite) gera o `.exe` Tauri 2 e o cliente web. `apps/server` é Fastify com Postgres. `packages/media` encapsula o LiveKit e `packages/shared` guarda contratos e o `MeetingModel`. A stack é de um nó: Caddy, API, LiveKit 1.13.10 e Postgres.

| Verificação (Windows 11, Node 24.18, 2026-12-22) | Resultado |
|---|---|
| typecheck, lint, format:check | PASS |
| shared / media / server / desktop / scripts | 79 / 103 / 128 / 52 / 27, total 389, 0 falhas |
| Testes Rust (`cargo test --lib`) | 37/37 PASS (ver seção 8) |
| `pnpm audit --prod` | 9 avisos (4 baixos, 5 moderados), todos em `fast-uri` e `semver`, transitivos do Fastify |
| Prova real em dois PCs | quase tudo NOT_RUN em `docs/TEST_MATRIX.md` (só M05 e M06 PASS) |

## 2. Pontos fortes

- Mídia isolada da UI, com telemetria de tela limitada e consentida, e experimentos de uma variável por vez.
- Sessão fora do JavaScript: cofre e chamadas nativas no `.exe`, cookie `HttpOnly` na web.
- Token de sala restrito às fontes permitidas, sem canal de dados, com TTL de 10 min.
- 31 ADRs, gates explícitos e testes de abuso e permissão no servidor.

## 3. Problemas confirmados

| ID | Achado | Evidência | Impacto | Risco da correção | Esforço | Prioridade |
|---|---|---|---|---|---|---|
| E1 | Um erro do banco durante o keepalive do chat **encerra o processo da API**. O timer chama `void this.tick()` sem `catch`, e não há tratador global. Basta um cliente com o chat aberto. | `apps/server/src/rooms/events.ts:157`, `:166-181`. Reproduzido com a classe real e um banco simulado que falha: exit 1. | Alto: derruba a API para todos; o Docker reinicia | Baixo | P | **P0** |
| E2 | Os 37 testes Rust (cofre, sessão, permissões, updater) não rodam em nenhum workflow. | `.github/workflows/ci.yml`, `release.yml`: sem `cargo test` | Alto: regressão de segurança passa sem aviso | Baixo | P | **P1** |
| E3 | Queda definitiva da chamada não tem retorno automático. O SDK tenta reconectar; depois disso a fase vira `fatal` e a pessoa precisa sair e entrar. | `packages/media/src/session.ts:270-290`, `phase.ts`; nenhum reingresso em `MeetingApp.tsx` | Alto em rede instável | Médio | M | **P1** |
| E4 | Em 1440p30, a tela é codificada **por software** nesta máquina (i5-1155G7), tanto no WebView2 quanto no Chrome, e fica longe dos 30 fps. | Seção 4 | Alto para nitidez e CPU | Médio | M | **P1** |
| E5 | O `.exe` abre sempre em 800×600 e não guarda tamanho nem posição. | `apps/desktop/src-tauri/src/lib.rs:50`; sem plugin de estado de janela | Médio: quem recebe vê a tela reduzida até maximizar | Baixo | P | **P1** |
| E6 | O bundle web sai sem compressão: 1,58 MB de JS, contra 0,43 MB com gzip. | `apps/server/src/web-client.ts:97`; `Caddyfile` sem `encode` | Médio: primeira entrada lenta, pior no celular | Baixo (não comprimir o SSE) | P | P2 |
| E7 | Cada cliente consulta a presença a cada 5 s, e cada consulta gera uma chamada ao SFU por sala aberta, sem cache. Com 20 clientes e 10 salas são cerca de 40 chamadas/s. | `MeetingApp.tsx:237`, `:581`; `apps/server/src/rooms/service.ts:578` | Médio, cresce com clientes × salas | Baixo | P | P2 |
| E8 | `MeetingApp.tsx` tem 2.911 linhas, 56 `useState` e 32 `useEffect`. O relógio da chamada muda estado na raiz a cada 1 s, e as estatísticas a cada 5 s. | `MeetingApp.tsx:713`, `:724` | Médio: manutenção; custo de CPU não medido | Médio | G | P2 |
| E9 | Não há teste automatizado de chamada real (SFU + navegador). | `packages/media/test` usa objetos simulados | Médio | Baixo | M | P2 |
| E10 | `HANDOFF.md` ainda descreve a F14 (outubro), e `docs/ARCHITECTURE.md` diz que `GET /api/v1/admin/users` não existe (existe em `rooms/routes.ts:236`) e trata o login Google só como proposta. | os próprios arquivos | Baixo: confunde agentes | Baixo | P | P2 |

## 4. Tela: desktop × navegador

### O que foi medido

Bancada local, sem LiveKit: uma página de texto tipo código em 2560×1440 passa por duas conexões WebRTC na mesma máquina. Os parâmetros imitam a produção (4 Mbps, 30 fps, `maintain-resolution`, buffer zero). Foram três rodadas em cada motor, com três trocas de página por rodada. "Nítido" significa PSNR de pelo menos 35 dB dentro da janela de cerca de 2,6 s.

| Configuração | WebView2 159 | Chrome 159 | fps obtido (faixa) |
|---|---|---|---|
| VP9 com hint `motion` (produção) | nítido 8/9 | nítido 4/9 | 4,7 a 16,8 |
| VP9 com hint `detail` | 0/9 | 1/9 | 6,4 a 8,9 |
| VP8 com hint `detail`, uma camada | 5/9 | 6/9 | 2,6 a 18,3 |

Encoder relatado nos dois motores: `libvpx` (software) para VP9 e VP8; `D3D12VideoEncodeAccelerator` (hardware) para H.264. O H.264 teve só uma rodada por motor e ficou com nitidez baixa (PSNR perto de 25) sem causa identificada: **inconclusivo**.

### O que isso muda

- **Não apareceu desvantagem própria do WebView2 na codificação.** Ele usou os mesmos encoders e não foi pior que o Chrome.
- **Forçar `contentHint=detail` com VP9 não ajudou.** Era a correção mais provável segundo a F17. Aqui a página quase nunca ficou nítida a tempo. Não deve virar padrão sem prova contrária.
- **A capacidade do encoder é um limite real nesta máquina** (reforça H2 da F17), mas vale para os dois clientes e não explica sozinha a diferença.
- Correção a um detalhe da F17: o `wry` passa, sim, argumentos ao WebView2 (`--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection`). Nenhum é de vídeo.

**A causa da diferença relatada continua não determinada.** A bancada não cobre a captura real, o SFU, a rede nem a recepção. A variação entre rodadas foi grande e a máquina tinha outros programas abertos.

### Hipóteses restantes, da mais barata à mais cara de testar

| # | Hipótese | Como separar |
|---|---|---|
| T1 | Perfis diferentes: `openmeet.screenMode` fica salvo por cliente; um pode estar em "Movimento fluido" (1080p) e o outro em "Texto nítido" (1440p). | Conferir o seletor nos dois |
| T2 | Versões diferentes: o site pode servir um bundle anterior ao ADR 0029, com os padrões do LiveKit. A API não informa a versão. | Exportar o diagnóstico nos dois e comparar `appVersion` e codec |
| T3 | Janela pequena em quem recebe pelo `.exe` (E5). | Repetir com a janela maximizada |
| T4 | Escala do Windows, rede ou SFU (H4 a H6 da F17). | Roteiro da seção 7 |

## 5. Riscos e hipóteses fora da tela

- **Risco:** a identidade no LiveKit é o id do usuário (`service.ts:976`). Entrar na mesma sala por um segundo aparelho deve derrubar o primeiro. Um reingresso automático (E3) precisa tratar isso, ou os dois aparelhos se expulsam em ciclo.
- **Risco:** o SSE ignora o retorno de `raw.write` (`routes.ts:984`). Um cliente lento pode acumular memória na API.
- **Risco:** chat, presença da plataforma e limites de tentativa vivem em memória. É coerente com um nó, mas impede uma segunda réplica da API.
- **Hipótese:** o blur e o RNNoise podem disputar CPU com a tela em 1440p. Falta medir juntos.
- **Hipótese:** vazamento de memória em chamadas longas. Os timers e contadores lidos têm limpeza; falta a chamada de 60 min (M11).

## 6. Funcionalidades: o que já existe

| Item | Situação |
|---|---|
| Volume por participante e silêncio local | Existe, lembrado por conta (F04-14) |
| Compartilhamentos simultâneos | Existe: cada tela é um card com destaque e fixação |
| Modo para código-fonte | Parcial: perfil "Texto nítido" |
| Diagnóstico e estatísticas | Parcial: exportação e métricas nas configurações; falta aviso simples na chamada |
| Recuperação automática | Parcial: só a do SDK (E3) |
| Consumo inteligente | Parcial: `adaptiveStream` e `dynacast`; sem reação à CPU |
| Janela destacável | Não existe |
| Qualidade por participante | Não existe; em VP9 só há uma camada espacial, então o ganho seria pequeno na tela |

## 7. Roadmap

### Iniciativas

| Ordem | Iniciativa | Benefício | Dependências e riscos | Aceite |
|---|---|---|---|---|
| **Correções críticas** | | | | |
| 1 | Tratar a falha do keepalive (E1) | API não cai com o banco fora | Nenhuma. Decidir: manter o stream e tentar no próximo ciclo | Teste com banco falhando: processo vivo, stream retomado e sessão revogada ainda cortada |
| 2 | `cargo test` no CI (E2) | Segurança nativa protegida | CI mais lento; usar cache | Job obrigatório verde, e vermelho com um teste quebrado de propósito |
| **Estabilidade e desempenho** | | | | |
| 3 | Reingresso automático (E3) | Chamada volta sozinha | Não reingressar após expulsão, sala encerrada ou identidade duplicada | Testes por motivo de queda; M07 com rede cortada por 60 s |
| 4 | Compressão web (E6) e cache curto de presença (E7) | Entrada mais rápida, menos carga no SFU | Não comprimir nem segurar o SSE | JS transferido abaixo de 500 KB; N clientes geram uma consulta por sala a cada intervalo |
| **Qualidade de áudio, vídeo e tela** | | | | |
| 5 | Descartar T1 a T3 e rodar a F17-08 | Causa determinada com dados | Precisa de você e de dois PCs | Causa atribuída com exportações |
| 6 | Bancada versionada com LiveKit local (E9) | Comparação repetível | Baixar a imagem do LiveKit; medição ruidosa, exige repetições | Mesmo relatório nos dois motores, com mediana de pelo menos 5 rodadas |
| 7 | Perfil adaptado à CPU (E4), por exemplo 1080p ou 15 fps quando o encoder não acompanha | Texto nítido mais cedo em PC fraco | Depende de 5 e 6; ADR complementar ao 0029 | Tempo até ficar nítido menor, sem piora na web |
| **Experiência do usuário** | | | | |
| 8 | Lembrar a janela, com tamanho inicial maior (E5) | Tela recebida legível desde o início | Monitor removido: voltar para área visível | Reabre igual; nunca fora da tela |
| 9 | Aviso de conexão na chamada: boa, instável ou PC sobrecarregado | A pessoa entende o que está ruim | Usa métricas que já existem | Estados testados com amostras; texto acessível |
| **Novas funcionalidades** | | | | |
| 10 | Janela destacável da tela compartilhada | Assistir enquanto trabalha | ADR: segunda janela muda o S-08; avaliar Picture-in-Picture antes | Abre, fecha e volta sem interromper o vídeo |
| **Estrutura de longo prazo** | | | | |
| 11 | Dividir `MeetingApp.tsx` aos poucos (E8), começando pelo relógio e pela chamada | Manutenção e menos renderizações | Uma extração por vez, medindo antes | Sem mudança visual; menos renderizações por minuto |
| 12 | Atualizar `HANDOFF.md` e `ARCHITECTURE.md` (E10); atualizar Fastify | Continuidade entre agentes; avisos zerados | Nenhuma | Docs batem com o código; `pnpm audit` limpo |

### Primeira iniciativa recomendada

**A 1.** É a única falha reproduzida que derruba o serviço para todos, cabe em uma mudança pequena e não depende de teste manual. A 2 vem junto. A 5 pode correr em paralelo, porque depende só de você.

### Recomendações de arquitetura

Manter Tauri, LiveKit e o monorepo. Não há evidência que justifique captura nativa: ela só deve ser reconsiderada se a F17-08 mostrar que a captura do WebView2 é a causa. Permanecer em um nó até haver demanda.

### Testes e prevenção de regressões

- Cada correção entra com um teste que falha antes dela.
- A web é a referência: mudança de tela só é aceita se as medições da web não piorarem.
- `screenPublish(mode, null)` e `roomOptions(null)` continuam travados por teste até um ADR mudar o padrão.

### Teste manual necessário (iniciativa 5)

1. PC A: abrir o `.exe` e o site na mesma conta de teste. Anotar a versão e o seletor "Texto nítido" ou "Movimento fluido" de cada um, e igualar.
2. PC B: entrar na sala com outra conta, pelo navegador, janela maximizada.
3. PC A compartilha o mesmo editor de código pelo `.exe` por 2 min, rolando a cada 20 s. A e B exportam o diagnóstico.
4. Repetir o passo 3 com A no navegador, mesma rede e mesmo monitor.
5. Repetir o passo 3 com B recebendo pelo `.exe`: primeiro na janela inicial, depois maximizada.
6. Comparar: `node scripts/screen-trace-report.mjs <arquivos>`.

## 8. Limitações

- Não houve chamada real, SFU, TURN, rede limitada, segundo PC nem Windows com escala acima de 100 %.
- A bancada usou um host WebView2 mínimo com o mesmo motor, não o `.exe` instalado. A imagem veio de um canvas, não de captura de tela.
- A pouca folga de disco e memória da máquina também pode ter afetado a bancada de vídeo.
- O E1 foi reproduzido com banco simulado, não derrubando um Postgres real.
- O PR 2 (F16, mobile nativo) segue aberto e ficou fora desta auditoria.
- Testes Rust: as primeiras tentativas pararam por falta de memória virtual e espaço em disco. Refeitos no mesmo dia, durante a F06-02: 37/37 PASS.
