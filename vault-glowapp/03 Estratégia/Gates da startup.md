---
tags: [estrategia, gates]
fonte: docs/startup/estado.md
atualizado: 2026-11-12
---
# Gates da startup

Os **gates** são portões: o marketing e as vendas só andam quando o portão anterior abre. A fonte da verdade é `docs/startup/estado.md` no repositório; atualize lá e aqui.

| Gate | Condição para abrir | Status |
|---|---|---|
| **G0 Validação** | 10 entrevistas com esteticistas + 3 aceitam testar | ⬜ |
| **G1 Frontend completo** | Todas as telas prontas e revisadas | 🟨 telas prontas em 20/11; falta revisão geral e commits |
| **G2 Backend MVP** | Login, banco, agendamento real, WhatsApp, vários estúdios isolados | ⬜ |
| **G3 Segurança** | Revisão + QA + pentest sem falha crítica ou alta aberta | ⬜ |
| **G4 Beta fechado** | 5 a 10 estúdios usando de verdade | ⬜ |
| **G5 Cobrança** | Plano pago + termos + LGPD | ⬜ |
| **G6 Lançamento público** | G3 + G4 + G5 ok | ⬜ |

## O que cada gate libera no marketing
| Antes de | Pode | Não pode |
|---|---|---|
| **G4** | Bastidores, construção em público, dor da esteticista, lista de espera, convite para entrevista | Mostrar tela como produto pronto, prometer data ou preço, depoimentos |
| **G4 aberto** | Casos reais de beta testers (com autorização), demos reais, vagas limitadas | Campanha de lançamento, preços públicos |
| **G6 aberto** | Campanha de lançamento, prova social, planos e preços | — |

**Hoje (nov/2026):** marketing liberado = só **bastidores / construção em público / lista de espera**. Ver [[Regras de marketing (o que pode postar)]].

## O que falta para cada gate (visão prática)
- **G0:** marcar e fazer as entrevistas ([[Roteiro de entrevista]]); registrar respostas; achar 3 estúdios para o teste.
- **G1:** visões Semana e Mês da agenda, bloquear horário, revisão geral das telas. Ver [[Roadmap e pendências]].
- **G2:** Supabase (login, banco), regras de acesso, WhatsApp real, datas absolutas. Ver [[Migração para o Supabase]].
- **G3:** revisão de segurança, testes, LGPD técnica.
- **G4:** 5 a 10 estúdios usando, começando pela [[Embaixadora (a irmã esteticista)|embaixadora]].
- **G5:** preço definido ([[Modelo de negócio e preço]]), termos de uso, política de privacidade.
