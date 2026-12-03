---
tags: [referencia]
---
# Glossário

| Termo | Significado |
|---|---|
| **Estúdio** | O negócio cliente do GlowApp (esteticista autônoma ou espaço com equipe). |
| **Dona** | Quem administra o estúdio e usa o painel. No exemplo: Juliana Lima. |
| **Cliente** | A cliente final do estúdio, que agenda pela página. |
| **Profissional** | Quem atende. A dona também pode ser profissional. |
| **Slug** | O "link do estúdio": `glowapp.com.br/studio-juliana-lima`. |
| **Página pública** | A página de agendamento em `/{slug}`. |
| **Área da cliente** | `/{slug}/cliente`, onde a cliente vê e cancela seus horários. |
| **Painel** | A área logada da dona (`/inicio`, `/agenda`…). |
| **Gaveta** | Painel lateral que desliza (novo agendamento, detalhes, formulários). |
| **Adicional** | Item extra somado a um serviço (ex.: Máscara de LED). |
| **Categoria** | Agrupa serviços (Facial, Corporal…). Não define mais a cor na agenda. |
| **Sinal** | Valor pago antecipado no Pix para garantir o horário. Enquanto não é registrado, o agendamento fica "Não pago". |
| **Pix manual** | A cliente vê a chave e manda o comprovante; não há integração bancária. |
| **No-show / falta** | Cliente que não aparece. Situação "Faltou" (vermelho). Não existe "Ausente". |
| **Situação** | Estado do agendamento: Agendado, Encaixe, Em atendimento, Concluído, Faltou, Cancelado. Dá a cor na agenda. Ver [[Situações dos agendamentos]]. |
| **Encaixe** | Agendamento marcado num horário que não estava livre. Rosa claro, borda tracejada. |
| **Em aberto** | Agendado, encaixe ou em atendimento (ainda vai acontecer). |
| **Não pago** | Etiqueta (não situação) de quem ainda não pagou; R$ riscado em vermelho. |
| **Vitrine** | Fotos e vídeos de trabalhos em tela cheia, formato Reels. Ver [[Vitrine de trabalhos]]. |
| **Capa** | Foto quadrada do serviço, mostrada pequena na lista da página. |
| **Mídias** | As até 2 fotos + 1 vídeo de um serviço na vitrine. |
| **Enquadramento** | Ajuste de posição e corte de uma foto, com prévia. Ver [[Enquadramento de fotos]]. |
| **Estúdio de uma pessoa só** | Uma profissional ativa: sem etapa de profissional e sem equipe na página. |
| **Sem visita** | Cliente sem atendimento há 30+ dias e sem horário marcado. |
| **Taxa de retorno** | Clientes atendidas no período que já tinham vindo antes. |
| **p.p. (pontos percentuais)** | Diferença entre duas porcentagens (de 20% para 30% = +10 p.p.). |
| **Ameaça (vitrine)** | A tela sobe um pouco e volta, para ensinar a deslizar. |
| **Bloqueio** | Período em que a profissional não atende (almoço, folga). |
| **Data bloqueada** | Dia inteiro fechado (feriado, férias), definido nas configurações. |
| **Antecedência** | Tempo mínimo entre agora e o primeiro horário que a cliente pode marcar. |
| **Intervalo** | De quantos em quantos minutos os horários são oferecidos. |
| **Campos personalizados** | Perguntas extras no agendamento (ex.: "Tem alergia?"). |
| **Status automático** | Opção que marca como "Concluído" o que já terminou. |
| **Gates (G0 a G6)** | Portões de evolução da startup. Ver [[Gates da startup]]. |
| **`d`** | No código, o dia como deslocamento a partir de hoje (0 = hoje, -1 = ontem). Ver [[Modelo de datas]]. |
| **`usePainel()`** | O ponto único por onde todas as telas leem e alteram os dados. Ver [[Arquitetura do estado]]. |
| **Seed / dados de exemplo** | Dados fictícios (Studio Juliana Lima) usados enquanto não há banco. |
| **MVP** | Versão mínima que prova valor com clientes reais. |
| **B2B / B2C** | Quem paga (o estúdio) / quem usa a página (a cliente final). |
| **Concierge** | Teste em que o fundador faz "na mão" o que o sistema faria depois. |
| **Plano fundadora** | Oferta para as primeiras clientes: preço baixo travado para sempre, pago antes. |
| **Supabase** | Serviço de banco de dados e login escolhido para o backend. |
