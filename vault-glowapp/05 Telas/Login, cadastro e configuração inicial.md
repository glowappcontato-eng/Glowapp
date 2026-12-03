---
tags: [telas]
rotas: [/login, /cadastro, /configuracao-inicial]
---
# Login, cadastro e configuração inicial

## Login (`/login`) e cadastro (`/cadastro`)
- Layout dividido: painel rosa-claro à esquerda com a marca, formulário à direita.
- Campo de senha com botão de mostrar/ocultar (`CampoSenha`).
- Botão "Entrar com Google" (visual).
- **Não há autenticação real**: qualquer entrada leva ao painel. Vem com o backend (G2). Ver [[Migração para o Supabase]].

## Configuração inicial (`/configuracao-inicial`)
A barra de progresso tem **4 etapas**. A primeira (a conta) já foi feita no cadastro, então o assistente começa na segunda:
1. **Conta**: criada em `/cadastro`.
2. **Sobre o seu estúdio**: nome, especialidade (Estética facial e corporal, Depilação, Sobrancelhas e cílios, Massoterapia, Harmonização e procedimentos avançados, Espaço com várias especialidades), logo.
3. **Quando você atende?**: dias e horários (padrão: segunda a sexta, 9h às 19h; quinta até 20h).
4. **Tudo pronto!**: mostra o link da página (`glowapp.com.br/{nome-do-estudio}`) com botão para copiar.

> Hoje o assistente é visual: o que é preenchido ali ainda não alimenta as [[Configurações do estúdio]].

Ver [[Mapa das telas]].
