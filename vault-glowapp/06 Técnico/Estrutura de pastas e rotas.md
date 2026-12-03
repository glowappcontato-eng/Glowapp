---
tags: [tecnico]
atualizado: 2026-11-20
---
# Estrutura de pastas e rotas

```
glowapp/
├─ AGENTS.md                 regras para agentes (Next.js 16 diferente)
├─ README.md                 resumo e estado atual
├─ docs/startup/             contexto, estado (gates), estratégia, marketing
├─ glowapp-prototipo/        protótipo HTML aprovado (referência visual)
├─ graphify-out/             mapa do código gerado pelo Graphify (fora do git)
├─ vault-glowapp/            este cofre do Obsidian
├─ .claude/                  agentes, comando /debate, launch.json
└─ src/
   ├─ app/
   │  ├─ (auth)/             login e cadastro (painel rosa à esquerda)
   │  ├─ configuracao-inicial/  assistente de 4 etapas
   │  ├─ (painel)/           área logada: inicio, agenda, agendamentos, clientes,
   │  │                      servicos (+categorias, adicionais), profissionais,
   │  │                      financeiro, relatorios (operacional, financeiro),
   │  │                      logs, configuracoes (7 abas, inclui aba-servicos)
   │  │                      agenda/janelas.tsx = legenda e bloquear horário
   │  ├─ [slug]/             página pública + cliente/ (área da cliente),
   │  │                      modal.tsx, whatsapp.tsx, secoes.tsx,
   │  │                      vitrine.tsx (Reels), datas.tsx (dia e calendário)
   │  ├─ layout.tsx          monta o PainelProvider na raiz
   │  └─ globals.css         tokens de cor e estilos
   ├─ components/
   │  ├─ icon.tsx, logo.tsx, campo-senha.tsx, texto-formatado.tsx
   │  └─ painel/             shell (menu e topo), gaveta, graficos,
   │                         novo-agendamento, detalhe-agendamento,
   │                         pagamentos, painel-context (estado),
   │                         midias (capa e vitrine), enquadrar (fotos),
   │                         relatorio (período, exportar, métricas),
   │                         modal (janelas e diálogos), link-agendamento
   └─ lib/
      ├─ dados.ts            tipos, dados de exemplo e funções de horário/preço
      ├─ config.ts           configurações do estúdio, opções e horários livres
      └─ use-agora.ts        relógio compartilhado (atualiza a cada minuto)
```

## Convenções
- Pastas entre parênteses (`(auth)`, `(painel)`) agrupam rotas sem aparecer na URL.
- Cada rota tem um `page.tsx` (servidor, com `metadata`) que renderiza um componente cliente com o mesmo nome da tela (ex.: `agenda.tsx`).
- Textos e nomes de funções em **português** (`paraMin`, `somarDias`, `horariosLivres`).

Ver [[Mapa das telas]] e [[Arquitetura do estado]].
