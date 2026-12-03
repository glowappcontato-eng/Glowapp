---
tags: [produto, regras]
atualizado: 2026-11-20
---
# Regras de negócio

Todas as regras do produto num lugar só. Regras de horário (expediente, antecedência, intervalo) ficam em [[Regras de horário]]; situações e cores em [[Situações dos agendamentos]].

## Estúdio e equipe
- **Estúdio de uma pessoa só** = uma profissional ativa. Nesse caso a página **nunca mostra a etapa de escolher profissional** nem a seção Equipe, mesmo que a dona tente ligar. Nas configurações a opção "Sem preferência" e a seção Equipe aparecem desligadas, com explicação.
- Mesmo com várias profissionais, se **só uma faz** o serviço escolhido, a etapa de profissional é pulada.
- **"Sem preferência"** só aparece com 2 ou mais profissionais; o sistema escolhe quem tem menos atendimentos no dia.
- **Foto da profissional é obrigatória** quando a seção Equipe está ligada e há mais de uma profissional ativa. Sem foto, a profissional **não aparece** na equipe da página, e as configurações avisam quem está sem foto.
- A **cor da profissional** não é mais escolhida: o sistema define sozinho (só identifica a profissional nas etiquetas da agenda).

## Serviços, adicionais e vitrine
- A **ordem dos serviços** dentro de cada categoria é a que a dona define (setas ou arrastar). Vale para o painel e para a página.
- **Excluir serviço** é exclusão "suave": some das listas e da página, mas os atendimentos antigos ficam nos relatórios. Com agendamentos futuros, o sistema pede para remarcar antes.
- **Adicional** só aparece para a cliente se estiver ligado a algum dos serviços escolhidos. A etapa de adicionais vem **depois da profissional** (ou direto depois dos serviços, quando a profissional é pulada).
- Cada adicional escolhido soma **tempo e preço**, e entra no primeiro serviço em que ele vale.
- **Vitrine desligada:** cada serviço tem só a foto de capa. **Ligada:** além da capa, até **2 fotos e 1 vídeo**, na ordem escolhida. Ver [[Vitrine de trabalhos]].

## Página de agendamento
- **Sem etapas no topo**: o fluxo é Serviços → (Profissional) → (Adicionais) → Dia e horário → Seus dados → Revisão → Confirmado.
- **Dia e horário:** faixa de dias **ou** calendário do mês, um de cada vez. Cor das vagas por dia: **verde mais de 10**, **amarelo 6 a 10**, **vermelho 1 a 5**; dia sem vaga fica riscado.
- **WhatsApp:** checagem de formato na hora (DDD que existe, celular com 9 dígitos começando em 9, sem sequência falsa). **Não há código.** Confirmar se a linha existe de verdade fica para o backend.
- **Nome só no primeiro agendamento.** Campo "Nome e sobrenome" (pelo menos 2 palavras). Depois disso, o número já traz o nome. Nascimento só é pedido se estiver ligado e ainda não estiver no cadastro.
- **Limite de agendamentos futuros por cliente** (padrão 3). Na confirmação, o horário é conferido de novo.
- **Confirmado** só tem 2 botões: avisar pelo WhatsApp e **Fechar** (volta ao começo). Sem "Novo agendamento" e sem "Área da cliente".

## Pagamentos
- Pix manual: a cliente vê chave, valor e prazo. O agendamento fica **Agendado + "Não pago"** até a dona registrar o pagamento.
- Etiquetas: Não pago, Pago em parte, Pago. Ver [[Situações dos agendamentos]].

## Clientes
- A cliente é identificada **pelo número de WhatsApp**.
- **Sem visita:** sem atendimento há **30 dias ou mais** e sem horário marcado (antes eram 45).
- Botão de **WhatsApp** em cada cliente, com mensagem pronta. Para quem está "sem visita", a mensagem já convida a marcar.

## Área da cliente
- Entrada **sem senha**, só com o WhatsApp.
- **Cancelar** só aparece se faltar mais tempo do que a política do estúdio (padrão 24 h antes).

## Relatórios e números
- **Comparação:** todo número compara com o **período anterior do mesmo tamanho**. Taxas comparam em **pontos percentuais** ("▲ 6 p.p.").
- **Taxa de ocupação:** tempo agendado (sem faltas e cancelados) ÷ horário de funcionamento × profissionais.
- **Taxa de cancelamento:** cancelados ÷ total de agendamentos do período.
- **Taxa de retorno:** das clientes atendidas no período, quantas já tinham sido atendidas antes.
- **Pagamentos recebidos:** pela **data em que o dinheiro entrou** (inclui sinais de agendamentos futuros).
- **Lucro:** receitas − despesas − comissões. **Margem:** lucro ÷ receitas.
- **Comissão:** por profissional ou por serviço, conforme a aba Geral.
- No relatório financeiro filtrado por profissional, **despesas do estúdio ficam de fora**.
- Cores fixas do dinheiro: **receita verde, despesa vermelho, lucro azul**.

Ver [[Funcionalidades]] e [[Glossário]].
