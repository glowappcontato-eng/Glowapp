---
tags: [roadmap]
atualizado: 2026-11-20
---
# Roadmap e pendências

Organizado pelos [[Gates da startup]]. A ordem importa: **validar antes de construir o backend**.

## Agora: G0 Validação (negócio)
- [ ] Entrevistar a [[Embaixadora (a irmã esteticista)|embaixadora]] com o [[Roteiro de entrevista]].
- [ ] 15 conversas (10 estúdios com 2+ profissionais, 5 autônomas).
- [ ] Criar o perfil e a lista de espera ([[Pré-requisitos para postar]]).
- [ ] Rodar o [[Calendário semana 1]].
- [ ] Teste concierge com 3 a 5 estúdios por 4 semanas.
- [ ] Oferecer o plano fundadora; decidir na semana 4.

## Em paralelo: G1 Frontend completo
O frontend do MVP está praticamente pronto (19 e 20/11). Falta fechar:
- [ ] **Fazer os commits**: nada foi commitado desde `9aad7cd` (correção da meia-noite, vitrine, enquadramento, relatórios, situações…).
- [x] Agenda: visões **Semana** e **Mês**.
- [x] **Bloquear horário** de verdade.
- [x] Tirar o texto "Lembrete enviado às 8h" do Início (saiu com o cartão "Aguardando confirmação").
- [ ] Assistente de configuração alimentar as configurações de verdade.
- [ ] Revisão geral das telas (acessibilidade, estados vazios, celular).
- [ ] Decidir se Faltou e Cancelado continuam separadas ou viram uma só. Ver [[Situações dos agendamentos]].
- [ ] Decidir se `graphify-out/` e `vault-glowapp/` entram no git ou no `.gitignore`.
- [ ] Atualizar `docs/startup/estado.md` (G1) e o [[Gates da startup]].

## Depois do G0: G2 Backend MVP
Ver [[Migração para o Supabase]]: login, banco, vários estúdios, datas absolutas, trava de horário, contexto público separado, WhatsApp real.
- **Armazenamento de fotos e vídeos** (capa, vitrine, perfil). Hoje ficam na memória e somem ao recarregar; o vídeo usa endereço temporário do navegador.
- **Situações no banco**: `agendado | encaixe | atendimento | concluido | faltou | cancelado`. O "não pago" vem dos pagamentos, não é situação.
- Confirmar se o WhatsApp existe de verdade (hoje só o formato é conferido).

## G3 a G6
Segurança e testes → beta fechado com 5 a 10 estúdios → cobrança, termos e LGPD → lançamento público.

## Ideias de diferencial (só se a validação apontar)
- Pacotes e sessões.
- Ficha de anamnese com termo.
- Fotos de antes e depois por cliente.
- Lembrete de retorno ("faz 30 dias da sua limpeza").
- Lembrete de horário e confirmação por WhatsApp.

> Antes de começar qualquer ideia nova, rode `/debate <ideia>`. Ver [[Agentes e comandos do Claude]].
