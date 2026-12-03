---
tags: [telas, painel]
componente: src/components/painel/novo-agendamento.tsx
atualizado: 2026-11-20
---
# Novo agendamento

Gaveta lateral aberta pelo menu "Agendamentos › Novo agendamento", pela agenda (clicando num horário vazio) ou pela ficha da cliente.

## Campos
1. **Serviço** (agrupado por categoria) e **adicionais**. Duração e preço somam sozinhos.
2. **Profissional**: só as que fazem aquele serviço.
3. **Data** e **horário**: só aparecem horários livres, pela mesma regra da página pública (no painel sem a antecedência mínima). Ver [[Regras de horário]].
   - **"É um encaixe"**: deixa digitar **qualquer horário**, mesmo que já tenha atendimento. O agendamento nasce como **Encaixe** (rosa claro, borda tracejada na agenda).
4. **Cliente**: busca por nome; se não existir, cadastra na hora (nome e WhatsApp com máscara).
5. **Observações**.
6. **Pagamento**:
   - preço total **editável** (desconto ou valor combinado);
   - **"Inserir um pagamento"**: valor, forma, data e observação;
   - resumo Preço · Recebido · A receber, com a etiqueta **Não pago / Pago em parte / Pago**.

Ao salvar, o agendamento nasce **Agendado** (ou **Encaixe**), entra na agenda, ganha "criado por/em" e vira um registro nos [[Logs]]. Ver [[Situações dos agendamentos]].

Ver [[Agendamentos e detalhes]] e [[Financeiro]].
