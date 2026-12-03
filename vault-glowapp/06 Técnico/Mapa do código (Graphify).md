---
tags: [tecnico, arquitetura]
fonte: graphify-out/GRAPH_REPORT.md
atualizado: 2026-11-09
---
# Mapa do código (Graphify)

O código foi transformado num grafo de conhecimento com o [[Graphify]]: **533 nós, 1.649 ligações, 14 comunidades**. Abra `graphify-out/graph.html` no navegador para navegar.

## Comunidades (áreas do código)
| Comunidade | O que agrupa | Coesão |
|---|---|---|
| Agenda, Agendamentos e Clientes | agenda, lista, clientes, início, detalhes, pagamentos | 0,07 |
| Abas de Configurações | configuracoes, abas, `config.ts` | 0,06 |
| Página Pública e Área da Cliente | `[slug]`, área da cliente, modal, WhatsApp | 0,07 |
| Cadastros e Financeiro | serviços, categorias, adicionais, profissionais, financeiro, gaveta | 0,10 |
| Login, Cadastro e Assistente | auth, assistente, shell | 0,07 |
| Protótipo HTML | `glowapp.html` | 0,07 |
| Estado do Painel e Dados | `painel-context`, `dados.ts`, layout | 0,09 |
| Relatórios e Gráficos | relatórios, `graficos.tsx` | 0,12 |
| Dependências, TypeScript, Documentação, ícones do Next | arquivos de configuração e docs | — |

## As peças mais conectadas ("god nodes")
| Peça | Ligações | O que é |
|---|---|---|
| `Icon()` | 86 | Ícones de todo o app: 33 arquivos importam, 52 funções chamam |
| `usePainel()` | 54 | Acesso único ao estado. Ver [[Arquitetura do estado]] |
| `brl()` | 37 | Formata reais |
| `Agendamento()` | 34 | Fluxo da página pública |
| `paraMin()` | 33 | Régua de minutos. Ver [[Regras de horário]] |
| `somarDias()` | 32 | Dias relativos. Ver [[Modelo de datas]] |
| `useAgora()` | 30 | Relógio compartilhado |
| `inicioDoDia()` | 26 | "Hoje" à meia-noite |

## O que o mapa revelou
- **`Icon()`** liga todas as áreas porque é a única fonte de ícones (~66 desenhos num objeto `PATHS`). Ponto sensível: renomear um ícone quebra telas em 3 áreas (o TypeScript avisa). O mapa inteiro vai também para a página pública; separar se crescer muito.
- **`usePainel()`** é a costura para o Supabase, mas hoje dá à página pública acesso a todos os dados.
- **`horariosLivres()`** é a única regra de conflito: boa para consistência; precisa de trava no banco.
- **`somarDias()`** expôs o defeito da meia-noite (corrigido).
- Sem ciclos de importação.
- Perguntas sugeridas: as comunidades de agenda (0,067), configurações (0,063) e página pública (0,074) têm coesão baixa; avaliar dividir em módulos menores.

## Aviso de integridade do grafo
38 pares de nós com duas ligações (ex.: `contains` e `calls`) viram uma só no grafo simples, e 1 ligação aponta para um nó inexistente. O grafo continua utilizável.
