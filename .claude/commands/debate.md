---
description: Debate uma ideia com 4 agentes (defensor, crítico, cliente, negócio) e dá um veredito
argument-hint: <sua ideia>
---

Ideia a debater: $ARGUMENTS

Você é o moderador. Siga:

1. Reformule a ideia em 2 linhas. Se estiver vaga demais para debater, faça UMA pergunta e pare.
2. **Rodada 1 (em paralelo):** chame os 4 subagentes na mesma mensagem, passando a ideia: `debate-defensor`, `debate-critico`, `debate-cliente`, `debate-negocio`.
3. **Rodada 2 (em paralelo):** passe a cada um as posições resumidas dos outros três e peça réplica curta (máx. 120 palavras) mudando de opinião se for convencido.
4. Entregue ao fundador, em pt-BR e curto:
   - Resumo de cada posição (1–2 linhas)
   - Onde concordam / onde divergem
   - **Veredito:** FAZER AGORA / FAZER DEPOIS / TESTAR ANTES / DESCARTAR, com o porquê
   - Se for "testar antes": o experimento mais barato (menos de 1 semana) e o que o resultado precisa mostrar
   - Se a ideia mudar o produto, quais gates de `docs/startup/estado.md` ela afeta
5. Não implemente nada. Só debata.
