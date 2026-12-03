---
tags: [telas, painel, gestao]
rotas: [/relatorios/operacional, /relatorios/financeiro]
atualizado: 2026-11-20
---
# Relatórios

Os dois relatórios foram refeitos em 20/11/2026 com cartões no visual do GlowApp (ícone colorido, valor grande e comparação). Os gráficos são próprios (`graficos.tsx`), sem biblioteca externa. Todos os números comparam com o **período anterior do mesmo tamanho**. Período, exportar e cartões em [[Exportação e filtros de período]].

## Operacional (`/relatorios/operacional`)
**Filtros:** período (de tal dia até tal dia), profissional e serviço. **Exportar:** PDF, Excel, CSV e Imprimir.

### Agenda
| Número | Cor |
|---|---|
| Agendamentos (total) | rosa |
| Concluídos | verde |
| Cancelados | vermelho |
| Faltas | vermelho |

### Taxas (em anel, comparadas em pontos percentuais)
- **Taxa de ocupação**: tempo agendado ÷ horário de funcionamento.
- **Taxa de cancelamento**: cancelados ÷ total ("0 de 219 agendamentos").
- **Taxa de retorno**: clientes do período que já tinham vindo antes ("19 de 21 clientes").

### Valores
Agendamentos concluídos (R$) · Pagamentos recebidos (pela data em que entraram) · Ticket médio.

### Gráficos
Atendimentos por dia, serviços mais realizados e horários de pico (mapa de calor).

### Profissionais (tabela no fim)
Foto, nome, **agendamentos**, concluídos, **ocupação** (barrinha), **receita total**, **comissão** e o botão **"Ver agendamentos"**, que abre a lista já filtrada por ela e pelo período. Linha de total quando há mais de uma.

## Financeiro (`/relatorios/financeiro`)
**Filtros:** período e profissional ("Estúdio inteiro" por padrão; com uma profissional, as despesas do estúdio ficam de fora e a tela avisa). **Exportar** igual.

- **Receitas** 🟢, **Despesas** 🔴 (contas + comissões), **Lucro** 🔵, com a explicação de cada valor.
- **Margem de lucro** (anel azul), **Ticket médio**, **Comissões**.
- **Receitas por dia** (colunas verdes) e **Despesas por dia** (colunas vermelhas).
- Receitas por categoria, despesas por categoria (barras vermelhas), por forma de pagamento e por profissional (com comissão).

Os dados de exemplo cobrem **60 dias de histórico** gerados com semente fixa. Ver [[Modelo de dados]] e [[Regras de negócio]].
