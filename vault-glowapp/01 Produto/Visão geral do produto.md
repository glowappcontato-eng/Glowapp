---
tags: [produto]
---
# Visão geral do produto

**GlowApp** é um SaaS (software por assinatura) de **agendamento online para esteticistas e estúdios de beleza** no Brasil. Interface em português, tom próximo e sem jargão.

## O problema
A esteticista típica agenda pelo **WhatsApp e caderno/planilha**:
- passa horas respondendo "tem horário?", inclusive à noite;
- perde dinheiro com **faltas** (no-show) e esquecimentos;
- não sabe quanto entrou no mês sem somar prints de Pix;
- não tem controle da cliente (quem sumiu, quem tem alergia, quando chamar de volta).

Ver [[Dores da esteticista]].

## A solução (o que existe hoje, em protótipo funcional)
Cada estúdio ganha três coisas:
1. **Painel da dona**: agenda por profissional, agendamentos, clientes, serviços, profissionais, financeiro, relatórios, logs e configurações. Ver [[Mapa das telas]].
2. **Página pública de agendamento** em `glowapp.com.br/{link-do-estudio}`: a cliente vê os trabalhos na **vitrine em formato Reels**, escolhe serviço, profissional (se houver mais de uma), adicionais e horário, informa o WhatsApp (nome só na primeira vez), revisa e confirma. Pode pagar **sinal no Pix**. Ver [[Página pública de agendamento]] e [[Vitrine de trabalhos]].
3. **Área da cliente**: a cliente vê os próximos horários e o histórico, edita seus dados e cancela dentro da política. Ver [[Área da cliente]].

## Para quem
- **Quem paga (B2B):** esteticista autônoma ou dona de estúdio pequeno (1 a 5 profissionais).
- **Quem usa a página (B2C):** a cliente do estúdio, pelo celular, sem baixar app.

Ver [[Público-alvo]] e [[Personas]].

## O que ainda NÃO existe
- Backend, banco de dados, login real e multi-estúdio. Tudo é **dado de exemplo em memória**: recarregar a página volta ao início.
- Envio real de WhatsApp. Hoje o número só tem o formato conferido (DDD e 9 dígitos); confirmar se a linha existe fica para o backend.
- Armazenamento real de fotos e vídeos (hoje ficam na memória).
- Pix automático. O sinal é "Pix manual": a cliente vê a chave e envia o comprovante.
- Lembretes automáticos, cobrança da assinatura, termos de uso e LGPD.

Ver [[Roadmap e pendências]] e [[Gates da startup]].

## Diferencial pretendido
"App de agendamento" sozinho é commodity. A aposta é ser **feito só para estética** e virar "**o app que faz sua cliente voltar**" (retenção, pacotes, anamnese, antes e depois). Isso ainda é hipótese. Ver [[Proposta de valor e posicionamento]].

## Estúdio de exemplo
O protótipo usa o **Studio Juliana Lima** (slug `studio-juliana-lima`), com as profissionais Juliana Lima (proprietária), Camila Duarte e Rafaela Torres (inativa), 22 clientes, 9 serviços em 4 categorias e 60 dias de histórico. Ver [[Modelo de dados]].
