---
tags: [tecnico, backend, roadmap]
status: planejado
gate: G2
---
# Migração para o Supabase

> Só começar **depois do G0** (validação). Ver [[Estratégia e plano de validação]].

O Supabase dá **banco Postgres, login e regras de acesso por linha**. É o próximo passo técnico do README.

## O que precisa existir (G2)
- [ ] **Login real** da dona (e da equipe, com permissões).
- [ ] **Vários estúdios isolados**: cada tabela com `estudio_id`; regras por linha para um estúdio nunca ver o outro.
- [ ] **Tabelas** a partir do [[Modelo de dados]]: categorias, servicos, adicionais, profissionais (+ servicos_da_profissional), clientes, agendamentos (+ adicionais, pagamentos, respostas), bloqueios, datas_bloqueadas, lancamentos, logs, config do estúdio, campos personalizados.
- [ ] **Datas absolutas** no lugar do `d` relativo, com o **fuso do estúdio**. Ver [[Modelo de datas]].
- [ ] **Trava contra horário duplicado** no banco (restrição de exclusão por profissional e intervalo). Ver [[Regras de horário]].
- [ ] **WhatsApp real**: confirmar se o número existe (hoje só o formato é conferido) e, depois, lembretes. Calcular o custo por conversa antes. Ver [[Modelo de negócio e preço]].
- [ ] Upload de logo e banner (armazenamento).

## Como trocar sem reescrever as telas
As telas só falam com `usePainel()`. A migração troca o "miolo" do `PainelProvider` por chamadas ao banco. Ver [[Arquitetura do estado]].

**Separar em dois contextos:**
| Contexto | Quem usa | Acesso |
|---|---|---|
| Painel | Dona e equipe logadas | Tudo do próprio estúdio |
| Público | Página `/{slug}` e área da cliente | Só serviços, profissionais ativas, horários livres e os agendamentos **da cliente validada** |

Hoje a página pública pega a lista inteira de clientes e de agendamentos para filtrar no navegador. Com banco, isso **vazaria dados de todas as clientes**. A busca da cliente pelo WhatsApp e a lista dos agendamentos dela devem ser feitas no servidor.

## Cuidados de segurança (G3)
- Nenhum segredo no navegador.
- Dados sensíveis (alergias, gestação, anamnese) com acesso restrito. Ver [[Conformidade (CONAR, LGPD, imagem)]].
- Validar no servidor tudo o que hoje só é checado na tela (horário livre, limite por cliente, política de cancelamento).

## Novidades de 19 e 20/11 que o banco precisa guardar
- [ ] **Fotos e vídeos** num armazenamento (Supabase Storage): capa e mídias dos serviços, foto dos adicionais e das profissionais, com a original e o enquadramento (`edicao`). Ver [[Enquadramento de fotos]].
- [ ] Ordem dos serviços na categoria (um campo `ordem`) e ordem das mídias.
- [ ] Situações novas: `agendado | encaixe | atendimento | concluido | faltou | cancelado`. Ver [[Situações dos agendamentos]].
- [ ] Exportações grandes (PDF/Excel) podem precisar sair do navegador quando houver muitos dados.
