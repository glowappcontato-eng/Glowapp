---
tags: [produto, regras, agenda]
arquivo: src/lib/dados.ts (Status, STATUS, emAberto)
atualizado: 2026-11-20
---
# Situações dos agendamentos

Desde 20/11/2026 a **cor de um atendimento é a cor da situação dele**, e não a cor da categoria do serviço. Visualmente fica mais fácil entender a agenda de longe.

## As 6 situações
| Situação | Cor | Quando | Ocupa horário? |
|---|---|---|---|
| **Agendado** | Rosa da marca | Marcado (pelo painel ou pela página) | Sim |
| **Encaixe** | Rosa claro, borda tracejada | Marcado num horário que não estava livre | Sim |
| **Em atendimento** | Azul | A dona clicou em "Iniciar atendimento" | Sim |
| **Concluído** | Verde | Atendimento terminou (manual ou automático) | Sim |
| **Faltou** | Vermelho, nome riscado | A cliente não veio | **Não** |
| **Cancelado** | Vermelho, nome riscado | Cancelado pela dona ou pela cliente | **Não** |

"Em aberto" (no código, `emAberto`) = agendado, encaixe ou em atendimento.

## O que deixou de existir
- **Pendente** e **Confirmado** viraram **Agendado**.
- **Ausente** não existe: quem não veio fica como **Faltou**.
- Faltou e Cancelado têm a mesma cor, mas continuam **separadas**, porque os relatórios contam faltas e cancelamentos separadamente (taxa de cancelamento × faltas).

## Pagamento não é situação
Quem ainda não pagou fica **Agendado** (ou na situação que for) com a etiqueta **"Não pago"** e um ícone de **R$ riscado em vermelho**, na agenda e na lista, até o pagamento ser registrado.

| Etiqueta | Regra |
|---|---|
| Não pago | Nada recebido |
| Pago em parte | Recebeu menos que o preço (ex.: só o sinal do Pix) |
| Pago | Recebeu o preço todo |

Cancelados não mostram etiqueta de pagamento.

## Como a situação muda
1. **Nasce Agendado** (novo agendamento no painel, ou pela página pública, com ou sem Pix).
2. **Nasce Encaixe** quando a dona marca "É um encaixe" no novo agendamento. Dá para trocar entre Agendado e Encaixe no detalhe.
3. **No dia**, o botão principal do detalhe é **"Iniciar atendimento"** → fica azul.
4. **"Marcar como concluído"** → verde. Com o **status automático** ligado, tudo o que está em aberto e já passou do horário de término vira Concluído sozinho.
5. **"Marcar como faltou"** ou **"Cancelar agendamento"** (pedem confirmação) → vermelho, libera o horário.
6. **"Reabrir agendamento"** volta para Agendado.

Cada mudança vira um registro nos [[Logs]].

## Onde as cores aparecem
Blocos da [[Agenda]] (dia, semana e mês), legenda da agenda, detalhe do agendamento, lista de [[Agendamentos e detalhes]] (etiquetas fortes e filtros com bolinhas coloridas), [[Início (painel)]] e o canhoto dos ingressos na [[Área da cliente]].

Cores exatas em [[Identidade visual]].
