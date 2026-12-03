---
tags: [ferramentas, claude]
pasta: .claude/
---
# Agentes e comandos do Claude

O repositório tem agentes próprios em `.claude/agents/` e um comando em `.claude/commands/`. Todos leem `docs/startup/contexto.md` antes de responder.

## Agentes
| Agente | Papel | Regras principais |
|---|---|---|
| **frontend** | Dev de telas em Next.js 16 + Tailwind 4 | Ler o guia do Next antes de codar; seguir o protótipo e os tokens; reusar `Icon`, `usePainel`, `brl`; mobile first na página pública; acessibilidade; manter dados atrás de hooks; verificar no navegador e rodar lint e tsc |
| **marketing** | Head de marketing | Decide "posso postar?" pelos gates; define objetivo, público, canal, formato, gancho, legenda, CTA, horário e métrica; calendário semanal de 3 a 4 posts; CONAR, LGPD e imagem; salva em `docs/startup/marketing/` |
| **debate-defensor** | Melhor caso honesto da ideia | Específico, sem inventar números |
| **debate-critico** | Advogado do diabo | Pré-mortem; probabilidade, gravidade e mitigação de cada risco |
| **debate-cliente** | Voz da esteticista | Primeira pessoa: usaria? pagaria quanto? o que faria desistir? Avisa que é simulação |
| **debate-negocio** | Viabilidade em números | Esforço, custo, receita, mercado, prioridade; nota de 0 a 10 de "vale fazer agora" |

## Comando `/debate <ideia>`
O Claude vira moderador:
1. Reformula a ideia (ou faz uma pergunta, se estiver vaga).
2. **Rodada 1:** os 4 debatedores em paralelo.
3. **Rodada 2:** cada um responde aos outros (até 120 palavras).
4. Entrega: resumo de cada posição, onde concordam e divergem, **veredito** (FAZER AGORA / FAZER DEPOIS / TESTAR ANTES / DESCARTAR), o experimento mais barato se for "testar antes", e quais gates a ideia afeta.
5. **Não implementa nada**, só debate.

## Quando usar
- Ideia nova de funcionalidade → `/debate`.
- Post, campanha, posicionamento → agente `marketing`.
- Tela nova ou ajuste visual → agente `frontend`.

Ver [[Graphify]] e [[Roadmap e pendências]].
