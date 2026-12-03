---
tags: [tecnico]
---
# Stack e como rodar

## Stack
| Peça | Versão | Observação |
|---|---|---|
| Next.js | 16.4.4 | App Router, Turbopack, Partial Prerender |
| React | 19.3 | |
| TypeScript | 5 | modo estrito |
| Tailwind CSS | 4 | tokens da marca em `globals.css` |
| ESLint | 9 | `eslint-config-next` |
| Fontes | Plus Jakarta Sans + Instrument Serif | via `next/font` |
| Gráficos | próprios (`graficos.tsx`) | sem biblioteca |
| Ícones | próprios (`icon.tsx`) | estilo Lucide, desenhados inline |
| Backend | **nenhum** | planejado: Supabase. Ver [[Migração para o Supabase]] |

> ⚠️ **Este Next.js tem mudanças de API.** Antes de codar, leia o guia em `node_modules/next/dist/docs/` (regra do `AGENTS.md`).

## Rodar no computador
```bash
npm install
npm run dev
```
Abra http://localhost:3000. A raiz leva para o login. A página pública de exemplo fica em http://localhost:3000/studio-juliana-lima.

## Verificar antes de dizer que está pronto
```bash
npx tsc --noEmit
npm run lint
npx next build
```

## Ambiente do fundador
- Windows; Node em `C:\Program Files\nodejs`.
- `.claude/launch.json` tem o servidor `glowapp` (porta 3000) e um servidor estático `site-sabrina` (porta 3100, outro projeto ao lado).
- Python 3.12 + uv instalados para o Graphify. Ver [[Graphify]].

Ver [[Estrutura de pastas e rotas]].
