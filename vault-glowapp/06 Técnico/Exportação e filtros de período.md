---
tags: [tecnico, relatorios]
arquivo: src/components/painel/relatorio.tsx
atualizado: 2026-11-20
---
# Exportação e filtros de período

Peças comuns da lista de agendamentos, do financeiro e dos relatórios, todas em `relatorio.tsx`.

## Período (`FaixaDatas`)
- Botão com o período escrito ("Últimos 30 dias" ou "01/11/2026 – 10/11/2026").
- **Atalhos:** Hoje, Últimos 7 dias, Últimos 30 dias, Este mês, Mês passado, Últimos 90 dias. Na lista de agendamentos também: Próximos 7 dias, Próximos 30 dias e Todo o período.
- **Calendário:** toque no primeiro dia e depois no último ("de tal dia até tal dia"). O caminho fica rosa e o dia de hoje fica sublinhado.
- No celular abre como uma folha que sobe de baixo, com os atalhos em pílulas.
- Por dentro, o período é `{ de, ate }` em dias a partir de hoje (ver [[Modelo de datas]]). `faixaAnterior` dá o período anterior do mesmo tamanho, para comparar.

## Exportar (`Exportar`)
| Formato | Como sai |
|---|---|
| **PDF** | Abre a janela de impressão com o relatório pronto; a dona escolhe "Salvar como PDF" (o app avisa isso) |
| **Excel** | Arquivo **.xlsx de verdade**, montado no próprio navegador: cabeçalho rosa, primeira linha fixa, colunas na largura certa e valores em reais como número |
| **CSV** | Separado por ";" e com acentos certos, para o Excel em português abrir direto |
| **Imprimir** | A mesma página do PDF, direto na impressora |

A página de impressão tem o nome do estúdio, o título, os filtros usados, a data de geração, um resumo em cartões e a tabela.

### O que cada tela exporta
| Tela | Resumo | Linhas |
|---|---|---|
| Agendamentos | Quantidade, valor, recebido, a receber | Um agendamento por linha (data, horário, cliente, WhatsApp, serviço + adicionais, profissional, preço, recebido, pagamento, situação) |
| Relatório operacional | Todos os 10 números | Uma profissional por linha (agendamentos, concluídos, ocupação, receita, comissão) |
| Relatório financeiro | Receitas, despesas, comissões, lucro, margem, ticket, atendimentos | Um dia por linha (receitas, despesas, lucro) |

Sem dados nos filtros, o app avisa e não gera arquivo.

## Cartões de número (`Metrica` e `Taxa`)
- **Metrica:** ícone colorido, rótulo, valor grande e comparação ("▲ 3% vs. anterior", verde quando é bom e vermelho quando é ruim; em despesas e cancelamentos a lógica inverte). Os cartões em destaque têm fundo com degradê suave da cor.
- **Taxa:** anel com a porcentagem e comparação em **pontos percentuais**.
- Tons: rosa, verde, vermelho, azul, âmbar, lilás e cinza. Sem a "meia-lua" decorativa (tirada a pedido).

Ver [[Relatórios]] e [[Agendamentos e detalhes]].
