---
tags: [diario]
---
# Histórico de decisões

Linha do tempo do projeto, do mais antigo ao mais novo.

## 03/11/2026: o app nasce
- `2bd28d6` Projeto inicial Next.js 16 (create-next-app).
- `be1a094` Telas: login, cadastro, configuração inicial, painel, agenda e novo agendamento.
- `85c9cf5` Cadastros e gestão: clientes, serviços, profissionais, financeiro, relatórios, logs e configurações.
- `2e5a671` Configurações refeitas em **abas** e primeira **página pública de agendamento**.
- **Decisões:** visual só rosa-claro, sem modo escuro; dados de exemplo em memória até o Supabase; tudo ligado pelo `usePainel()`.

## 08/11/2026: referência visual
- `cc1fc1f` Protótipo HTML aprovado entra no repositório como referência. Ver [[Protótipo HTML]].
- `89ef10d` Servidor estático do `site-sabrina` no `launch.json` (outro projeto).

## 09/11/2026: o lado da cliente
`9aad7cd` Área da cliente, validação por WhatsApp, revisão do agendamento e detalhes com pagamentos. Pedidos do fundador nessa rodada:
- **Área da cliente** com Próximos, Histórico, Meus dados e Sair, "com personalidade própria, sem copiar a tela" de outro sistema. Ver [[Área da cliente]].
- **Botão Voltar** nas etapas a partir de Profissional.
- **Seus dados** só com nome, WhatsApp e nascimento; cadastro salvo **pelo número**; **validação do contato** por código.
- Tela **"Revise seu agendamento"** antes da confirmação, com observações.
- **Nossa equipe** sempre centralizada.
- **Horários agrupados** ("Segunda a quarta…").
- **Banner** com imagem e formato indicado (1500 × 500, 3:1).
- **Inserir pagamento** no novo agendamento.
- **Detalhes do agendamento** ao clicar, no estilo do GlowApp.
- **Filtro de profissional** na agenda.
- Status **Cancelado** criado: libera o horário e sai da agenda e dos relatórios.

## 09/11/2026: ferramentas
- Instalados Python 3.12, uv e **Graphify**; gerado o mapa do código. Ver [[Graphify]] e [[Mapa do código (Graphify)]].
- Exploração das pontes: `Icon()`, `usePainel()`, `paraMin()`, `somarDias()`.

## 12 e 13/11/2026: a startup ganha estratégia
- `docs/startup/`: contexto, **gates G0 a G6**, estratégia e validação, calendário de marketing da semana 1.
- Análise de mercado **Raio-X da Beleza**: veredito "não comprovado"; foco em estúdios de 2 a 5 profissionais; validar antes do backend.
- Agentes do Claude: `marketing`, `frontend` e o comando `/debate` com 4 debatedores. Ver [[Agentes e comandos do Claude]].
- **Decisão:** não investir dinheiro; 30 dias para validar; marketing só de bastidores até o beta.

## 18/11/2026: correção e documentação
- **Correção da virada da meia-noite** (ainda sem commit): os dados acompanham o novo dia e os bloqueios passam para o estado. Ver [[Modelo de datas]].
- Mapa do código atualizado (refeito por inteiro: o `--update` perdia ligações).
- Criação deste cofre do Obsidian.

## 19/11/2026: vitrine em Reels e página de agendamento refeita
Tudo **sem commit** (o último commit continua sendo `9aad7cd`).
- **Vitrine de trabalhos** passou de "stories" para **Reels**, com a identidade do GlowApp. Depois, no mesmo dia: som ligado, barrinhas de 7 s por foto (vídeo até o fim), segurar para pausar, "ameaça" de subir só no primeiro serviço, loop, volta ao início depois do último; saíram setas para cima e para baixo, lista lateral, contador e barra rosa. Ver [[Vitrine de trabalhos]].
- **Capa do serviço quadrada e pequena**. Nova aba **Configurações › Serviços** para ligar a vitrine; ligada, cada serviço ganha **2 fotos + 1 vídeo** (ordem ajustável).
- **Serviços e adicionais em tela inteira**, com data de criação, Excluir/Salvar e "Selecionar todas".
- **Adicionais na página**: primeiro como janela, depois virou **etapa** ("Quer complementar?").
- **Barra de Continuar** clara com texto grande e botão escuro.
- **Escolha do dia:** sem barra de rolagem (arrastar ou setas), calendário do mês, só o nome do mês, **cores de vagas** (verde > 10, amarelo 6–10, vermelho 1–5). Depois: **faixa ou calendário, um de cada vez**.
- **Sem indicador de etapas** no topo.
- **Seus dados:** telefone primeiro; nome e sobrenome **só no primeiro agendamento**; duração no resumo.
- **Revisão** com aviso amarelo; **confirmado** com selo animado e só "WhatsApp" e "Fechar".
- **Estúdio de uma pessoa só**: sem etapa de profissional, mesmo que a dona tente ligar.
- **Profissional:** saiu a escolha de cor; foto obrigatória com a equipe ligada; contorno colorido em volta da foto corrigido.
- **Cancelar na área da cliente** com visual próprio (ingresso), sem "cara de IA".
- **Descoberta:** o computador do fundador está com "reduzir animações" ligado; o CSS desligava tudo e a vitrine não passava as fotos. O tempo das fotos passou a ser contado em JavaScript; selo e "ameaça" continuam animados.

## 20/11/2026: fotos, relatórios e situações
- **Enquadramento de fotos** com prévia (capa, vitrine, perfil). Foto quadrada (post do Instagram) fica **inteira** na vitrine, com fundo desfocado e sem bordas, nem em celular comprido. Ver [[Enquadramento de fotos]].
- **Ordem dos serviços** na categoria (setas ou arrastar), valendo para a página.
- **Conversa de rumo:** frontend do MVP pronto; recomendação de fazer o **G0 (validação)** antes do backend, porque o diferencial (pacotes, anamnese, retorno) ainda não está construído e ainda não sabemos qual dor puxa a compra. Ver [[Roadmap e pendências]].
- **Ver todos:** filtros de período (calendário), situação, profissional e serviço; colunas de preço, recebido e pagamento; botão Editar; **Exportar** em PDF, Excel (.xlsx de verdade), CSV e Imprimir. Ver [[Exportação e filtros de período]].
- **Clientes:** botão de WhatsApp com mensagem pronta; "sem visita" passou de 45 para **30 dias**.
- **Financeiro:** receitas verde, despesas vermelho, lucro azul.
- **Relatórios operacional e financeiro refeitos** com os números pedidos, filtros, exportar e tabela de profissionais ("Ver agendamentos"). Taxas comparadas em pontos percentuais. Ver [[Relatórios]].
- **Equipe na página**: só foto e nome, foto maior; foto da profissional ganhou enquadramento em círculo (resolve a foto "oval" vinda já recortada).
- **Botão da vitrine** em degradê da cor do tema (o fundo preto não combinava com cara de SaaS).
- **Novas situações** dos agendamentos, com a cor da agenda sendo a cor da situação: Agendado (rosa), Encaixe (rosa claro), Em atendimento (azul), Concluído (verde), Faltou e Cancelado (vermelho). **Pendente, Confirmado e Ausente deixaram de existir**; quem não pagou fica com a etiqueta "Não pago". Ver [[Situações dos agendamentos]].
- Ajustes: sem "meia-lua" nos cards, caixas de seleção dos filtros sem borda do navegador, último horário da agenda dentro do quadro, barra lateral sem rolagem própria, Entrada verde e Saída vermelha no novo lançamento, legenda da agenda com as cores das situações.
- Todas as regras reunidas em [[Regras de negócio]].
