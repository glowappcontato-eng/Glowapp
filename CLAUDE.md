# GlowApp

SaaS de agendamento para estúdios de estética (Brasil, pt-BR). Next.js 16 + React 19 + Tailwind 4. Hoje só frontend com dados de exemplo em memória; sem backend.

## Segundo cérebro (vault do Obsidian)
Antes de mexer em telas, regras ou decisões, leia o vault em `vault-glowapp/`. Comece por `vault-glowapp/00 Início.md`.

Notas úteis:
- `vault-glowapp/01 Produto/Regras de negócio.md`: todas as regras do produto.
- `vault-glowapp/01 Produto/Situações dos agendamentos.md`: situações e cores.
- `vault-glowapp/05 Telas/Mapa das telas.md`: rotas e telas.
- `vault-glowapp/06 Técnico/Modelo de dados.md`: tipos e campos.
- `vault-glowapp/07 Diário e Roadmap/Roadmap e pendências.md`: o que falta.

Quando mudar uma tela, regra ou decisão, atualize a nota correspondente no vault.

## Antes de codar
- Leia `AGENTS.md`: este Next.js tem mudanças de API. Consulte `node_modules/next/dist/docs/`.
- Identidade visual em `vault-glowapp/06 Técnico/Identidade visual.md`. Rosa da marca, sem modo escuro.

## Convenções
- Textos e nomes de funções em português.
- Antes de terminar uma mudança: `npx tsc --noEmit -p .` e `npx eslint src`.
- Não commitar sem pedido explícito.
