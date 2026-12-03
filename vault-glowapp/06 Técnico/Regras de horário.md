---
tags: [tecnico, regras]
arquivos: [src/lib/dados.ts, src/lib/config.ts]
---
# Regras de horário

## A régua: minutos desde a meia-noite
Horários são guardados como texto `"HH:MM"`. Toda conta converte para minutos:
- `paraMin("14:30")` → `870`; `paraHora(870)` → `"14:30"`.
- Comparar, somar duração e ver sobreposição vira conta com números inteiros.
- `paraMin` tem **33 ligações** no código (13 arquivos importam, 19 funções chamam).

## A regra única de conflito: `horariosLivres()`
Em `src/lib/config.ts`. Usada pela **página pública**, pelo **novo agendamento** e pelo **editar agendamento** (que passa `ignorar` para não bater com o próprio horário). A cliente e a dona nunca veem disponibilidades diferentes.

Passo a passo:
1. Descarta o dia se estiver **fechado** ou for **data bloqueada**.
2. Converte agendamentos (que ocupam horário) e **bloqueios** daquela profissional em intervalos `[início, fim]`.
3. Percorre as faixas do expediente de `intervalo` em `intervalo` minutos (no painel, no máximo 30 min).
4. Descarta o que **sobrepõe** (`m < fim && m + dur > início`).
5. Na página pública, descarta o que fica antes da **antecedência mínima**.

Na página pública com "Sem preferência", junta os horários livres de todas as profissionais que fazem o serviço. Com vários serviços, cria agendamentos em sequência.

## Cuidados para o backend
1. **Conflito só é checado no navegador.** Com banco, duas clientes podem confirmar o mesmo horário ao mesmo tempo. Precisa de **trava no banco** (no Postgres: restrição de exclusão por profissional e intervalo de tempo).
2. **O "agora" vem do celular de quem abre a página.** Cliente em outro fuso veria a antecedência errada. Com servidor, usar o **fuso do estúdio**.
3. **Bloqueios** já estão no estado do painel (desde a correção da meia-noite), prontos para a função "Bloquear horário" e para ir ao banco.

Ver [[Modelo de datas]] e [[Riscos]].
