---
tags: [telas, cliente]
rota: "/{slug}"
componente: "src/app/[slug]/pagina-publica.tsx"
atualizado: 2026-11-20
---
# Página pública de agendamento

O link que o estúdio coloca na bio do Instagram: `glowapp.com.br/studio-juliana-lima`. Feita **mobile first**: a cliente agenda pelo celular, **sem baixar app e sem senha**.

## O que aparece na página
- **Cabeçalho:** capa (banner) na cor do tema, logo ou iniciais, nome, subtítulo e botão **"Área da cliente"**.
- **Aviso** opcional no topo (informação, aviso, promoção ou novidade).
- **Vitrine de trabalhos** (se ligada): cartão "Veja nossos trabalhos" em degradê da cor do tema. Ver [[Vitrine de trabalhos]].
- **Lista de serviços** por categoria, na **ordem que a dona definiu**, com busca. Cada serviço tem a **foto de capa quadrada e pequena** e, se estiver na vitrine, um botão ▶ na miniatura.
- **Nossa equipe:** só **foto e nome** (foto redonda de 96 px, sem cargo). Mostra só quem tem foto e some em estúdio de uma pessoa só.
- Localização, horários de funcionamento (dias seguidos com o mesmo horário viram uma linha) e redes sociais, conforme as seções ligadas.
- Página desativada mostra "agenda fechada"; slug errado mostra "não encontrada".

## O fluxo (sem indicador de etapas no topo)
1. **Serviços:** um ou vários (se "múltiplos serviços" estiver ligado).
2. **Profissional:** quem faz o serviço, ou "Sem preferência". **Pulada** quando só uma profissional faz o serviço ou o estúdio tem uma profissional ativa.
3. **Adicionais — "Quer complementar?":** é uma etapa como as outras, só quando há adicionais ligados aos serviços escolhidos. Cartões com foto, descrição, +tempo e +preço. O botão da barra diz **"Pular"** sem nada marcado e **"Continuar"** com algo marcado.
4. **Escolha o dia e o horário:**
   - embaixo do título só o **nome do mês**;
   - **faixa de dias** sem barra de rolagem: arrasta com o dedo ou o mouse, ou usa as **duas setas** ao lado do título;
   - botão de **calendário** ao lado do título abre o **mês inteiro**. É **um ou outro**: com o calendário aberto somem a faixa, as setas e o mês;
   - cada dia tem uma barrinha de vagas: **verde** mais de 10, **amarelo** 6 a 10, **vermelho** 1 a 5; dia fechado ou sem vaga fica riscado;
   - horários separados em Manhã, Tarde e Noite;
   - "Adicionar mais um serviço" mantém a profissional e refaz o horário com o tempo somado.
5. **Seus dados:**
   - primeiro só o **WhatsApp** (+55, com máscara). O formato é conferido na hora: DDD que existe, celular com 9 dígitos começando em 9, sem sequência falsa. **Não há código.**
   - **primeiro agendamento:** aparece "Nome e sobrenome" (dica: "Só o primeiro nome e o sobrenome") e a data de nascimento, se estiver ligada;
   - **quem já agendou:** "Olá, Bianca! Que bom te ver de novo." O nome não é pedido de novo;
   - **Resumo** ao lado: serviços e adicionais, data e hora, **duração e horário de término**, profissional, total e o Pix (se houver).
6. **Confirme seu agendamento** (janela): aviso **amarelo** "! REVISE SEU AGENDAMENTO", data, horário, profissional, duração, serviços, valores, Pix, seus dados, perguntas personalizadas e observações.
7. **Agendamento confirmado:** selo animado (o anel se desenha, o check entra e solta brilhos na cor do estúdio). Botões: **"Enviar agendamento pelo WhatsApp"** (se ligado; com Pix, "Enviar comprovante") e **"Fechar"**, que volta ao começo da página. Mensagem pós-agendamento e política de cancelamento embaixo.

## Barra de "Continuar"
Barra clara fixa embaixo, com o texto grande: "1 serviço + 1 adicional · 1h" e o **total**. No passo do horário mostra "Seu horário: Sex, 20/11 · 10:00". Botão escuro com uma seta na cor do tema. No celular o "+ adicional" some para caber.

## Regras que valem na confirmação
- Confere de novo se o horário continua livre.
- Respeita o **limite de agendamentos futuros por cliente** (padrão: 3).
- Salva ou atualiza a cliente pelo WhatsApp (nos [[Logs]] como "Link de agendamento").
- O agendamento nasce **Agendado**. Com Pix, fica com a etiqueta **"Não pago"** até a dona registrar o pagamento. Ver [[Situações dos agendamentos]].
- Cada adicional entra no primeiro serviço em que ele vale, e soma tempo e preço.

## Pix manual
Cobrança configurável: valor total, sinal em porcentagem (padrão 30%) ou valor fixo. A cliente vê chave, titular, banco, prazo para o comprovante e instruções. **Não há integração bancária.** Ver [[Configurações do estúdio]].

Todas as regras em [[Regras de negócio]]. Ver também [[Área da cliente]] e [[Personas]] (Bia, a cliente final).
