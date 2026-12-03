---
tags: [telas, painel]
rota: /agenda
atualizado: 2026-11-20
---
# Agenda

## Visões
- **Dia:** uma coluna por profissional.
- **Semana:** uma coluna por dia (clicar no dia abre a visão Dia).
- **Mês:** grade do mês com os atendimentos em chips.
- A grade vai do primeiro ao último horário de funcionamento dos dias na tela e estica se houver atendimento fora dele. O último horário fica dentro do quadro, com espaço embaixo.

## O que tem
- **Cabeçalho:** data por extenso, Dia / Semana / Mês, navegação, **legenda** (ícone ⓘ), **"Bloquear horário"** e "Novo agendamento".
- **Filtro de profissional:** pílulas "Todas / Juliana / Camila".
- **Blocos coloridos pela situação** (não mais pela categoria do serviço): rosa agendado, rosa claro com borda tracejada encaixe, azul em atendimento, verde concluído, vermelho faltou ou cancelado (nome riscado). Ver [[Situações dos agendamentos]].
- **Ícones no bloco:** ⭐ cliente nova, 🔗 agendou pelo link, R$ verde **pago**, R$ laranja **pago em parte**, R$ riscado vermelho **não pago**.
- Clicar no bloco abre os [[Agendamentos e detalhes|detalhes]]. Clicar num horário vazio abre o [[Novo agendamento]] naquele horário.
- **Bloqueios** (ex.: almoço) listrados, com cadeado. **Linha do "agora"** no dia atual.

## Legenda
Janela que explica as cores das situações, a grade (bloqueado, fora do expediente, horário livre), os ícones e as etiquetas de situação.

## Bloquear horário
Janela com profissional (uma ou todas), data, **dia todo** ou faixa de horário e motivo. Avisa quantos atendimentos já existem no período antes de bloquear.

## Regras por trás
- Posição e altura dos blocos usam minutos desde a meia-noite (`paraMin`). Ver [[Regras de horário]].
- Datas como deslocamento a partir de hoje (`d`). Ver [[Modelo de datas]].

Ver [[Mapa das telas]].
