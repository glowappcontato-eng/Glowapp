---
tags: [tecnico, regras]
arquivos: [src/lib/dados.ts, src/lib/use-agora.ts, src/components/painel/painel-context.tsx]
---
# Modelo de datas

## Dias relativos a hoje
O GlowApp **não guarda datas**: guarda quantos dias faltam ou passaram em relação a hoje.
- `d = 0` hoje, `1` amanhã, `-3` três dias atrás.
- Para mostrar: `somarDias(hoje, d)`. Para salvar uma data digitada: `diferencaDias()`.
- `isoDoDia()` e `diaDoIso()` convertem `d` de e para `"AAAA-MM-DD"` (campos de data).
- **Por quê:** os dados de exemplo sempre parecem atuais, porque "hoje" é o dia em que o app abre.
- `somarDias` usa `setDate()` (dias de calendário), então não erra em horário de verão.

## O relógio: `useAgora()`
`src/lib/use-agora.ts`: um relógio só, compartilhado por todas as telas, que bate **a cada minuto**. No servidor devolve `null`, para o HTML do servidor não divergir do navegador. Cada tela calcula `hoje = inicioDoDia(agora)`.

## O defeito da meia-noite (corrigido em 18/11/2026, sem commit)
**Problema:** com o app aberto na virada do dia, `hoje` andava, mas os `d` guardados não. Tudo pulava um dia: os agendamentos de hoje viravam de amanhã e a página pública oferecia como livres horários já ocupados.

**Correção:** o `PainelProvider` passou a usar o mesmo relógio. Quando o dia muda, ele subtrai os dias passados de **todos** os campos relativos, no mesmo render em que as telas recebem o novo dia:
- `d`, `criado.d` e `pagamentos[].d` dos agendamentos;
- bloqueios, lançamentos e logs;
- `desde` das clientes.

Para isso, os **bloqueios** saíram de uma constante fixa (`BLOQUEIOS`) e foram para o estado (`BLOQUEIOS_INICIAIS` → `bloqueios`).

**Teste:** relógio do app adiantado para 00:05 de terça; "Hoje" passou a mostrar os 2 agendamentos de terça e segunda manteve os 8 agendamentos e os 2 almoços.

**Limite que continua:** uma gaveta de novo agendamento aberta na virada com "Hoje" escolhido passa a valer para o novo dia.

## No backend
Guardar **datas de verdade** (`"2026-11-09"` ou data e hora com fuso) e aposentar o `d`. É a maior troca da migração: 12 arquivos usam `somarDias` e todos os `d` mudam de formato. Ver [[Migração para o Supabase]].
