---
tags: [estrategia, riscos]
---
# Riscos

Pré-mortem: "daqui a 1 ano o GlowApp falhou. Por quê?"

| Risco | Probabilidade | Gravidade | Mitigação |
|---|---|---|---|
| **A dor de agenda é fraca**: elas querem clientes, não sistema | Alta | Alta | Validar no G0; posicionar como "faz a cliente voltar"; seguir a dor que aparecer |
| **Ninguém paga** (ou paga menos de R$ 30) | Média | Alta | Plano fundadora pago antes; teste concierge; preço que se paga com 1 falta evitada |
| **WhatsApp + caderno é bom o suficiente** | Alta | Média | Focar em estúdios com volume (2 a 5 profissionais) |
| **Construir backend antes de validar** | Média | Alta | Regra: backend só depois do G0 |
| **Validação enviesada pela irmã** | Média | Média | Opinião dela vale 1 de 15; exigir uso real |
| **Custo do WhatsApp** maior que o previsto | Média | Média | Calcular custo por conversa antes de prometer lembretes |
| **Conflito de horário** quando houver banco (duas clientes no mesmo horário) | Certa sem trava | Alta | Restrição de exclusão no Postgres. Ver [[Regras de horário]] |
| **Vazamento de dados** (a página pública hoje enxerga tudo) | Certa se migrar sem separar | Alta | Separar contexto público e privado; regras por linha no Supabase. Ver [[Arquitetura do estado]] |
| **LGPD** (dados de clientes, fotos, saúde na anamnese) | Média | Alta | Consentimento, termos, política de privacidade antes do G5 |
| **Publicidade irregular** (comparar concorrente, prometer resultado) | Baixa | Média | Regras em [[Conformidade (CONAR, LGPD, imagem)]] |
| **Fuso horário** errado na página pública | Média | Baixa | Usar o fuso do estúdio no servidor. Ver [[Regras de horário]] |
| **Fundador sozinho** (tempo, foco, distração com features) | Alta | Média | Gates; `/debate` antes de cada ideia nova |
| **Concorrente de nicho** (ex.: Agendiva) já ocupa o espaço | Média | Média | Estudar e diferenciar por simplicidade e foco |

Ver também [[Perguntas em aberto]].
