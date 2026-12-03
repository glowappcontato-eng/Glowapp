# GlowApp — contexto compartilhado (todos os agentes leem isto primeiro)

## Produto
SaaS de agendamento online para **esteticistas e estúdios de beleza** (Brasil, pt-BR).
Cada estúdio tem: painel (agenda, agendamentos, clientes, serviços, profissionais, financeiro,
relatórios, logs, configurações), página pública de agendamento em `/{slug}` com validação da
cliente por WhatsApp, área da cliente, cobrança por Pix manual.

## Público
- **Cliente pagante (B2B):** esteticista autônoma / dona de estúdio pequeno (1–5 profissionais),
  hoje agenda pelo WhatsApp e caderno/planilha, perde horário por no-show e esquecimento.
- **Usuária final (B2C):** a cliente do estúdio, que agenda pelo celular, sem baixar app.
- Dor central: tempo perdido no WhatsApp, faltas, desorganização do financeiro.

## Stack e estado técnico
Next.js 16 (App Router) + React 19 + Tailwind 4. **Só frontend com dados de exemplo**
(`src/lib/dados.ts`, `src/lib/config.ts`). Sem backend, sem banco, sem auth real, sem pagamento real.
Protótipo HTML de referência visual em `glowapp-prototipo/`. Leia `AGENTS.md`: este Next.js tem
mudanças de API; consulte `node_modules/next/dist/docs/` antes de codar.

## Identidade
Rosa `#FF0A85` (logo/destaques), botões `#E5007D`, fundo branco com leve rosa, sem modo escuro.
Fontes: Plus Jakarta Sans + Instrument Serif itálico. Tom: próximo, feminino, profissional, sem jargão.

## Estado da startup (atualize ao avançar)
Veja `docs/startup/estado.md`.
