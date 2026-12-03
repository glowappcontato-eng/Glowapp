---
tags: [produto]
atualizado: 2026-11-20
---
# Funcionalidades (inventário)

Legenda: ✅ pronto no protótipo (com dados de exemplo) · 🟨 parcial · ❌ não existe.

## Conta e entrada
- ✅ Login e cadastro (visual; sem autenticação real). Ver [[Login, cadastro e configuração inicial]].
- ✅ Assistente de configuração inicial em 4 etapas.
- ❌ Login real, recuperação de senha, vários estúdios isolados.

## Agenda e agendamentos
- ✅ Agenda em **Dia, Semana e Mês**, filtro por profissional, legenda e linha do "agora". Ver [[Agenda]].
- ✅ **Bloquear horário** (dia todo ou faixa, uma ou todas as profissionais, aviso de conflitos).
- ✅ **Cores pela situação** do agendamento, com ícones de pago, pago em parte e **não pago**. Ver [[Situações dos agendamentos]].
- ✅ Novo agendamento com serviço, adicionais, horário livre, **encaixe em qualquer horário**, cliente nova ou existente e pagamentos. Ver [[Novo agendamento]].
- ✅ "Ver todos": filtros de **período (calendário), situação, profissional e serviço**, colunas de preço, recebido e pagamento, **Exportar** (PDF, Excel, CSV, Imprimir). Ver [[Agendamentos e detalhes]].
- ✅ Detalhes: **iniciar atendimento**, concluir, encaixe/agendado, faltou, remarcar, reabrir, cancelar, pagamentos e quem criou.
- ✅ Status automático: o que está em aberto e já terminou vira "Concluído".

## Cadastros
- ✅ Clientes com ficha, **botão de WhatsApp com mensagem pronta** e filtro **sem visita há 30+ dias**. Ver [[Clientes]].
- ✅ Serviços em **tela inteira**, com **ordem ajustável**, data de criação, capa enquadrada e **mídias da vitrine** (2 fotos + 1 vídeo, ordem ajustável). Ver [[Serviços, categorias e adicionais]].
- ✅ Adicionais em tela inteira, com foto, observações e serviços em que aparecem.
- ✅ Profissionais com foto **enquadrada em círculo** (obrigatória com a equipe ligada), comissão, expediente e acesso. Ver [[Profissionais]].
- ✅ **Enquadramento de fotos** com prévia (capa, vitrine e perfil). Ver [[Enquadramento de fotos]].

## Gestão
- ✅ Financeiro com **receitas (verde), despesas (vermelho) e lucro (azul)**, período por calendário e lançamentos de entrada e saída. Ver [[Financeiro]].
- ✅ Relatório **operacional** refeito: 10 números (agenda, taxas e valores), filtros, exportar e tabela de profissionais com "Ver agendamentos". Ver [[Relatórios]].
- ✅ Relatório **financeiro** refeito: receitas, despesas, lucro, margem, ticket, comissões, gráficos por dia, filtros e exportar.
- ✅ **Exportação** de verdade: .xlsx, CSV e página de impressão/PDF. Ver [[Exportação e filtros de período]].
- ✅ Logs de tudo o que acontece. Ver [[Logs]].
- ✅ Configurações em **7 abas** (nova aba Serviços, com a vitrine). Ver [[Configurações do estúdio]].
- ✅ Link de agendamento no Início, com copiar, abrir e **QR Code**.

## Página pública e cliente
- ✅ Página `/{slug}` com capa, aviso, serviços com **capa quadrada**, **equipe só com foto e nome**, horários agrupados e redes. Ver [[Página pública de agendamento]].
- ✅ **Vitrine de trabalhos em formato Reels** (fotos 7 s, vídeo até o fim, com som, segurar para pausar, "ameaça" de subir, loop). Ver [[Vitrine de trabalhos]].
- ✅ Fluxo sem etapas no topo: serviços → profissional (pulada quando só uma faz) → **adicionais** → **dia (faixa ou calendário, com cores de vagas)** → dados → revisão → confirmado.
- ✅ **Estúdio de uma pessoa só** sem etapa de profissional nem equipe.
- ✅ **Seus dados:** telefone primeiro; nome e sobrenome só no primeiro agendamento; resumo com duração.
- ✅ Revisão com **aviso amarelo** e confirmação com **selo animado**.
- ✅ Sinal ou valor total no Pix manual ("Não pago" até registrar).
- ✅ Área da cliente: próximos, histórico, meus dados, sair e **cancelar com a janela nova**. Ver [[Área da cliente]].
- 🟨 WhatsApp: só confere o formato do número (DDD, 9 dígitos); confirmar se a linha existe fica para o backend.
- ❌ Envio real de mensagens, lembretes e confirmação automática.
- ❌ Armazenamento real de fotos e vídeos (hoje ficam na memória).

## Ideias de diferencial (ainda não existem)
Pacotes de sessões, anamnese com termo, fotos de antes e depois por cliente, lembrete de retorno. Ver [[Proposta de valor e posicionamento]].

Todas as regras em [[Regras de negócio]].
