---
tags: [glowapp, moc]
atualizado: 2026-11-20
---
# GlowApp — mapa do projeto

> **Agenda online feita para esteticistas.** A cliente marca sozinha pelo link da bio, sem baixar app, e a dona do estúdio vê tudo num painel simples.

Este cofre explica **tudo** sobre o GlowApp: o produto, para quem ele é, o mercado, a estratégia, o marketing, cada tela, o código e o que falta fazer. Comece por aqui e siga os links.

## Em uma frase por área
| Área | Resumo | Nota principal |
|---|---|---|
| Produto | SaaS de agendamento para estúdios de estética (Brasil, pt-BR) | [[Visão geral do produto]] |
| Público | Esteticista autônoma ou dona de estúdio com 1 a 5 profissionais | [[Público-alvo]] |
| Mercado | ~1,26 mi negócios de beleza, só ~11% usam sistema | [[Mercado (Raio-X da Beleza)]] |
| Estratégia | Validar com 15 conversas antes de construir o backend | [[Estratégia e plano de validação]] |
| Estado | Frontend do MVP pronto, sem backend, sem clientes | [[Gates da startup]] |
| Marketing | Só bastidores e lista de espera até o beta | [[Regras de marketing (o que pode postar)]] |
| Telas | 19 rotas: painel, página pública (com vitrine) e área da cliente | [[Mapa das telas]] |
| Regras | Todas as regras do produto num lugar só | [[Regras de negócio]] |
| Técnico | Next.js 16 + React 19 + Tailwind 4, dados em memória | [[Stack e como rodar]] |
| Próximos passos | Validação, backend (Supabase), WhatsApp real | [[Roadmap e pendências]] |

## Status em 20/11/2026
- ✅ Frontend do MVP pronto (com dados de exemplo): painel, página pública com **vitrine em Reels**, área da cliente, **relatórios com exportação** e **novas situações** dos agendamentos.
- 🟨 Gate G1 (frontend completo) praticamente fechado; falta revisão geral e os commits.
- ⬜ Validação com esteticistas (G0) ainda não feita: **é o próximo passo** antes do backend.
- ⬜ Sem backend, sem banco, sem login real, sem WhatsApp real, sem Pix automático, sem armazenamento de fotos.
- ⚠️ **Nada commitado desde `9aad7cd`** (meia-noite, vitrine, enquadramento, relatórios, situações). Ver [[Roadmap e pendências]].

## Pastas
- **01 Produto** — o que é, proposta de valor, funcionalidades, glossário.
- **02 Mercado e Público** — público-alvo, personas, dores, mercado, concorrentes.
- **03 Estratégia** — validação, gates, modelo de negócio, embaixadora, riscos.
- **04 Marketing** — o que pode postar, pilares, calendário, conformidade.
- **05 Telas** — uma nota por área do sistema.
- **06 Técnico** — stack, arquitetura, dados, regras, identidade visual, migração.
- **07 Diário e Roadmap** — histórico de decisões, o que falta, perguntas em aberto.
- **08 Ferramentas** — agentes do Claude, `/debate`, Graphify.
- **Templates** — roteiro de entrevista e revisão semanal de marketing.

## Atalhos
- [[Funcionalidades]] — tudo o que existe, o que é parcial e o que falta.
- [[Regras de negócio]] — todas as regras do produto.
- [[Situações dos agendamentos]] — Agendado, Encaixe, Em atendimento, Concluído, Faltou, Cancelado e as cores.
- [[Vitrine de trabalhos]] — as fotos e vídeos em formato Reels.
- [[Glossário]] — termos do projeto (gaveta, slug, `d`, sinal, gates…).
- [[Perguntas em aberto]] — o que ainda não sabemos.
- [[Histórico de decisões]] — como chegamos até aqui.
- [[Riscos]] — o que pode dar errado.

## De onde vem cada informação
- Produto e telas: código em `src/` e `README.md`.
- Público, estratégia e gates: `docs/startup/` (contexto, estado, estratégia e validação).
- Mercado: análise "Raio-X da Beleza" (nov/2026), baseada em pesquisas do Sebrae.
- Marketing: `docs/startup/marketing/` e o agente `marketing`.
- Arquitetura: análise do código com o Graphify (`graphify-out/`).
