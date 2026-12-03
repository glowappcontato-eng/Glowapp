---
tags: [telas, moc]
---
# Mapa das telas

O GlowApp tem **19 rotas** em três mundos. Todas funcionam com dados de exemplo.

## 🔐 Entrada
| Rota | Tela | Nota |
|---|---|---|
| `/` | Redireciona para o login | — |
| `/login` | Login | [[Login, cadastro e configuração inicial]] |
| `/cadastro` | Criar conta | [[Login, cadastro e configuração inicial]] |
| `/configuracao-inicial` | Assistente de 4 etapas | [[Login, cadastro e configuração inicial]] |

## 💼 Painel da dona (menu lateral)
| Menu | Rota | Nota |
|---|---|---|
| Início | `/inicio` | [[Início (painel)]] |
| Agenda | `/agenda` | [[Agenda]] |
| Agendamentos › Novo agendamento | (gaveta) | [[Novo agendamento]] |
| Agendamentos › Ver todos | `/agendamentos` | [[Agendamentos e detalhes]] |
| **Cadastros** › Clientes | `/clientes` | [[Clientes]] |
| Cadastros › Serviços / Categorias / Adicionais | `/servicos`, `/servicos/categorias`, `/servicos/adicionais` | [[Serviços, categorias e adicionais]] |
| Cadastros › Profissionais | `/profissionais` | [[Profissionais]] |
| **Gestão** › Financeiro | `/financeiro` | [[Financeiro]] |
| Gestão › Relatórios › Operacional / Financeiro | `/relatorios/operacional`, `/relatorios/financeiro` | [[Relatórios]] |
| Gestão › Logs | `/logs` | [[Logs]] |
| Gestão › Configurações | `/configuracoes` | [[Configurações do estúdio]] |

Na barra superior: nome do estúdio, selo "Teste grátis · 14 dias" e o botão **"Minha página"**, que abre a página pública **sem recarregar** (para as mudanças do painel aparecerem lá). Ver [[Arquitetura do estado]].

## 🌐 Lado da cliente
| Rota | Tela | Nota |
|---|---|---|
| `/{slug}` (ex.: `/studio-juliana-lima`) | Página pública de agendamento | [[Página pública de agendamento]] |
| `/{slug}` (janela em tela cheia) | Vitrine de trabalhos (Reels) | [[Vitrine de trabalhos]] |
| `/{slug}/cliente` | Área da cliente | [[Área da cliente]] |

## Componentes que aparecem em várias telas
- **Gaveta** (`Gaveta`): painel lateral para formulários, novo agendamento, detalhes e novo lançamento.
- **Tela inteira de edição**: serviços, adicionais e profissionais abrem no lugar da lista, com Excluir e Salvar no topo.
- **Detalhes do agendamento**: abre ao clicar em qualquer agendamento (agenda, início, lista).
- **Pagamentos** (`Pagamentos`): bloco reaproveitado no novo agendamento e nos detalhes.
- **Enquadramento de fotos** (`Enquadrar`): capa, vitrine e perfil, com prévia. Ver [[Enquadramento de fotos]].
- **Período, Exportar e cartões de número** (`relatorio.tsx`): lista de agendamentos, financeiro e relatórios. Ver [[Exportação e filtros de período]].
- **Janelas de diálogo** (`Modal`, `DialogoPainel`): confirmações ("Você tem certeza?") e avisos de sucesso.
- **Ícones** (`Icon`): conjunto único de ícones em traço (inclui `crop`, `grip`, `zoomIn`, `zoomOut`, `volume`). Ver [[Mapa do código (Graphify)]].
- **Aviso (toast)**: confirmação curta depois de salvar.

## Barra lateral
Sem barra de rolagem própria: só a página rola. Em telas muito baixas o menu ainda rola com a roda do mouse por cima dele.
