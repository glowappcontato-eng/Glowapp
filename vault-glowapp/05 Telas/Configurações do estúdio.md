---
tags: [telas, painel, configuracao]
rota: /configuracoes
tipo: "Config em src/lib/config.ts"
atualizado: 2026-11-20
---
# Configurações do estúdio

**Sete abas.** Tudo o que é salvo vale **na hora** para a página pública. Cada salvamento vira um registro nos [[Logs]]. Dá para abrir direto numa aba pelo endereço (ex.: `/configuracoes?aba=servicos`).

## 1. Geral (regras de agendamento)
| Opção | Padrão | Para que serve |
|---|---|---|
| Antecedência mínima | 1 hora | Tempo entre agora e o primeiro horário que a cliente pode marcar |
| Limite de dias | 90 dias | Até quando a agenda fica aberta |
| Agendamentos simultâneos por cliente | 3 | Quantos horários futuros cada cliente pode ter (0 = ilimitado) |
| Cancelamento | 24 horas antes | Até quando a cliente cancela pela área da cliente |
| Intervalo entre horários | 30 min | De quanto em quanto os horários são oferecidos |
| Status automático | Ligado | O que está agendado, em encaixe ou em atendimento e já passou do término vira "Concluído" |
| "Sem preferência" de profissional | Ligado | **Em estúdio de uma pessoa só** a opção some e aparece "Escolha de profissional: Automática" |
| Múltiplos serviços | Ligado | Vários serviços no mesmo agendamento |
| Pedir data de nascimento | Ligado | |
| Botão de WhatsApp | Ligado | |
| Comissão | Por profissional | Ou por serviço |
| Mensagem pós-agendamento | "Obrigada por agendar com a gente! ✨ …" | Aparece na confirmação |
| Política de cancelamento | "Até **24 horas antes**…" | Mostrada à cliente |

## 2. Empresa
Nome, telefone, ramo, endereço com CEP e redes sociais (Instagram, Facebook, TikTok, YouTube, X).

## 3. Dias e horários
Para cada dia da semana: aberto ou fechado e **faixas** de horário. Copiar para outros dias. **Datas bloqueadas** (feriados, férias) com motivo.

## 4. Serviços (nova)
- Interruptor **"Ativar vitrine de trabalhos"**.
- Comparação **Desligada** (só a foto de capa) × **Ligada** (capa + 2 fotos e 1 vídeo diferentes).
- Com a vitrine ligada, aviso de **quais serviços ativos estão sem mídia** e link "Colocar fotos nos serviços".
Ver [[Vitrine de trabalhos]].

## 5. Página de agendamento
- Status (ativada ou desativada) e **endereço** (`glowapp.com.br/{slug}`).
- **Logo** e **banner** (1500 × 500 px, 3:1, até 8 MB), com aviso se a imagem for pequena ou pouco horizontal.
- **Cor do tema** (8 sugestões ou qualquer `#RRGGBB`) e subtítulo.
- **Mensagem personalizada** (aviso no topo).
- **Seções da página:** Serviços, Equipe, Localização, Horários, Redes sociais.
  - **Equipe** fica desligada e travada em estúdio de uma pessoa só, com a nota "Você atende sozinha…".
  - Com a Equipe ligada, aviso de **quem está sem foto** ("não aparece na equipe; a foto é obrigatória") e link "Colocar fotos".
- Pré-visualização ao lado.

## 6. Campos personalizados
Perguntas extras no agendamento: texto curto, texto longo, lista de opções ou sim/não; com ajuda, obrigatório ou não, ativo ou não, e ordem. As respostas aparecem nos detalhes do agendamento.

## 7. Pagamentos (Pix manual)
Ativar Pix; cobrança (valor total, % de sinal ou valor fixo); tipo de chave, chave, titular, banco; prazo para o comprovante; instruções. **O agendamento fica "Não pago" até você registrar o pagamento** (não existe mais "Pendente").

Ver [[Página pública de agendamento]], [[Regras de negócio]] e [[Modelo de dados]].
