---
tags: [telas, painel]
rota: /agendamentos
componente: src/components/painel/detalhe-agendamento.tsx
atualizado: 2026-11-20
---
# Agendamentos e detalhes

## Lista — "Ver todos" (`/agendamentos`)
### Filtros
- **Período** com atalhos e calendário "de tal dia até tal dia" (padrão: próximos 30 dias). Ver [[Exportação e filtros de período]].
- **Profissional** e **serviço** (caixas de seleção com estilo próprio, sem a borda do navegador).
- **Busca** por cliente ou serviço.
- **Situação** em pílulas com bolinha colorida e a quantidade: Todos, Agendados, Encaixes, Em atendimento, Concluídos, Faltas, Cancelados. "Limpar filtros" quando algum está ativo.
- Os filtros podem chegar pelo endereço (ex.: o botão "Ver agendamentos" do relatório operacional abre a lista já filtrada pela profissional e pelo período).

### Colunas
Data e hora · Cliente (com telefone) · Serviço (com bolinha da cor da situação e "+N" adicionais) · Profissional · **Preço** · **Recebido** · **Pagamento** (Pago ✓, Pago em parte, Não pago com R$ riscado) · **Situação** (etiqueta forte, cor viva) · botão **Editar**.

- Período no futuro: do mais próximo ao mais distante. Com passado: do mais recente ao mais antigo.
- 25 por vez ("Mostrar mais").
- **Exportar:** PDF, Excel, CSV e Imprimir.
- O resumo "Valor / Recebido / A receber" foi **tirado** da tela (continua no arquivo exportado).

## Situações
Agendado, Encaixe, Em atendimento, Concluído, Faltou, Cancelado. Faltou e Cancelado não ocupam horário. Ver [[Situações dos agendamentos]].

## Detalhes do agendamento (gaveta)
Abre ao clicar num agendamento na agenda, no início ou na lista.
- **Topo** na cor da situação: situação, origem (painel ou link), horário, data e serviço com a profissional.
- **Dados do agendamento**, inclusive as respostas das perguntas personalizadas.
- **Serviços** com adicionais.
- **Cliente**, com botão para o WhatsApp dela.
- **Pagamento:** pagamentos recebidos, "Editar valor", inserir pagamento.
- **Informações:** criado por e quando.

### Ações
- **Botão principal:**
  - no dia do atendimento: **"Iniciar atendimento"** (azul);
  - em aberto: **"Marcar como concluído"**;
  - senão: "Falar com a cliente" (WhatsApp).
- **Mais ações:** Editar agendamento (remarcar data, profissional, horário e observações) · Marcar como concluído · **Marcar como encaixe / como agendado** · **Marcar como faltou** · Reabrir agendamento · Cancelar agendamento. Faltou e cancelar pedem confirmação.
- Cada ação vira um registro nos [[Logs]].

Ver [[Mapa das telas]].
