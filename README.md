# GlowApp

SaaS de agendamento para esteticistas. Next.js 16 (App Router, Turbopack) + Tailwind CSS 4.

## Rodar no computador

```bash
npm install
npm run dev
```

Abra http://localhost:3000 — a raiz leva para o login.

## Estrutura

| Caminho | O que é |
|---|---|
| `src/app/(auth)/` | Login e cadastro (painel rosa-claro à esquerda) |
| `src/app/configuracao-inicial/` | Assistente de 4 etapas depois do cadastro |
| `src/app/(painel)/` | Área logada: Início, Agenda, Agendamentos e as seções do menu |
| `src/components/painel/` | Menu lateral, barra superior, gavetas de formulário, gráficos e estado do painel |
| `src/app/[slug]/` | Página pública de agendamento do estúdio (`/studio-juliana-lima`) |
| `src/lib/dados.ts` | Dados de exemplo (cadastros, 60 dias de histórico, lançamentos, logs) e funções de horário/preço |
| `src/lib/config.ts` | Configurações do estúdio, opções dos campos e cálculo de horários livres |
| `src/app/globals.css` | Tokens de cor da marca e estilos dos componentes |

## Identidade visual

- Rosa da marca `#FF0A85` só no logo, botões (`#E5007D`) e destaques.
- Fundos brancos com leve rosa; sem modo escuro.
- Fontes: Plus Jakarta Sans (interface) e Instrument Serif itálico (destaques).

## Estado atual

- Todas as telas do menu funcionam: Clientes, Serviços (com Categorias e Adicionais), Profissionais,
  Financeiro, Relatórios (Operacional e Financeiro), Logs e Configurações.
- Os cadastros são ligados entre si: um serviço novo já aparece no agendamento, cada ação vira um log, etc.
- Configurações em abas: Geral, Empresa, Dias e horários, Página de agendamento, Campos personalizados
  e Pagamentos (Pix manual). Tudo vale na hora para a página pública.
- Página pública em `/{link-do-estudio}`: serviços → profissional → horário → dados (WhatsApp validado por código)
  → revisão → confirmado, com Pix opcional. Abra pelo botão "Minha página" no topo do painel.
- Área da cliente em `/{link-do-estudio}/cliente`: entrada sem senha pelo WhatsApp; próximos agendamentos
  (com cancelamento dentro da política), histórico, meus dados e sair. O código de validação aparece na tela
  enquanto o envio real pelo WhatsApp não está conectado.
- Painel: clicar num agendamento (agenda, início ou lista) abre os detalhes, com pagamentos recebidos,
  confirmar, concluir, marcar falta, remarcar e cancelar. O novo agendamento já aceita pagamento.
  A agenda filtra por profissional.
- Login, cadastro e dados ainda são de demonstração (sem banco): tudo fica na memória do navegador
  e volta ao exemplo ao recarregar a página. Por isso a página pública só mostra o que foi alterado
  no painel quando aberta pelo botão "Minha página" (sem recarregar).
- Ainda faltam: visões Semana e Mês da agenda, bloquear horário e o envio real de mensagens pelo WhatsApp.

Próximo passo: conectar o Supabase (login real e banco de dados).
