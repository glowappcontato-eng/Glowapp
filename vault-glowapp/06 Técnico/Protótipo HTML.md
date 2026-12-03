---
tags: [tecnico, design]
arquivo: glowapp-prototipo/glowapp.html
---
# Protótipo HTML

Arquivo único (~1.000 linhas, ~80 KB) com o **visual aprovado** do GlowApp. É a referência visual de todas as telas reais.

## O que tem dentro
- **Telas:** login, cadastro, configuração inicial (4 etapas), início (indicadores, próximos atendimentos, checklist, dia por categoria), agenda do dia por profissional, tabela de agendamentos com filtros, telas "em breve".
- **Gaveta de novo agendamento** com cálculo de horários livres e checagem de conflito.
- **Dados de exemplo:** agendamentos, bloqueios, serviços, adicionais, profissionais, categorias, status.
- **Técnicas:** navegação por hash (`#login`, `#agenda`…), eventos por `data-action`, tokens de design (paleta rosa, cores de categoria), ícones SVG próprios.
- **Mensagens de produto:** teste grátis de 14 dias sem cartão, link público do estúdio (slug), confirmação e lembretes por WhatsApp (como intenção).

## Relação com o app
O app em Next.js reimplementa o protótipo e vai além (área da cliente, pagamentos, relatórios, configurações em abas). No [[Mapa do código (Graphify)]], o protótipo aparece como uma comunidade separada.

Commit: "Adiciona o protótipo HTML aprovado como referência visual". Ver [[Histórico de decisões]].
