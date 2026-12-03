---
tags: [tecnico, dados]
arquivo: src/lib/dados.ts
---
# Modelo de dados

Tipos em `src/lib/dados.ts` (e `Config` em `src/lib/config.ts`). Hoje são **dados de exemplo em memória**; viram tabelas no Supabase.

## Entidades
| Entidade | Campos principais | Observações |
|---|---|---|
| **Categoria** | id, nome, descrição, tom (1 a 6) | O tom colore o ícone da categoria e os gráficos |
| **Serviço** | id, nome, cat, dur (min), preço, descrição, comissão %, ativo, foto, fotoEdicao, midias[], criado, excluido | A ordem da lista é a ordem dos serviços |
| **Adicional** | id, nome, descrição, dur, preço, ativo, foto, fotoEdicao, obs, servicos[], criado, excluido | `servicos` = onde o adicional aparece |
| **Profissional** | id, nome, cargo, tel, e-mail, comissão %, cor (automática), foto, fotoEdicao, serviços[], expediente, acesso, ativo | |
| **Cliente** | id, nome, tel, e-mail, nasc (AAAA-MM-DD), obs, desde | Identificada pelo WhatsApp |
| **Agendamento** | id, d, pro, ini ("HH:MM"), svc, adds[], cli, st, pg, origem, obs, respostas, preço, pagamentos[], criado | Ver abaixo |
| **Pagamento** | id, valor, forma, d, obs | Dentro do agendamento (sinal, parcela, total) |
| **Bloqueio** | d, pro, ini, fim, motivo | Ex.: almoço |
| **Lançamento** | id, d, tipo (entrada/saída), desc, cat, valor, forma | Financeiro |
| **RegistroLog** | id, d, hora, quem, tipo, ação, detalhe | Logs |
| **Config** | ~40 campos em 6 grupos | Ver [[Configurações do estúdio]] |

## Mídias e fotos
- **Midia:** `{ tipo: "foto" | "video", url, edicao?, inteira? }`. Até 2 fotos + 1 vídeo (`VITRINE`), na ordem do array.
- **Edicao:** `{ original, ajuste }` — a foto original e o enquadramento usado. **Ajuste:** `{ zoom, x, y }` (centro da foto em relação ao centro do quadro, em fração do quadro).
- `inteira`: foto da vitrine que não cobre a tela toda (fundo desfocado); nunca é cortada na vitrine.
- Ver [[Enquadramento de fotos]].

## Agendamento em detalhe
- `st` (situação): **agendado, encaixe, atendimento, concluido, faltou, cancelado**. `STATUS` traz rótulo, classe e cor de cada uma. `emAberto` = agendado, encaixe ou atendimento. **Faltou e cancelado não ocupam horário** (`ocupaHorario`). Ver [[Situações dos agendamentos]].
- `origem`: "painel" ou "link" (página pública).
- `respostas`: respostas dos campos personalizados, por id do campo.
- `preco`: só existe se a dona ajustou o valor; senão vale serviço + adicionais (`precoTabela`).
- `pagamentos`: lista; `recebidoDe` soma; `situacaoPagamento` diz Não pago / Pago em parte / Pago.
- `criado`: quando e por quem ("Juliana Lima" ou "Link de agendamento").

## Formas de pagamento
Pix, Dinheiro, Cartão de crédito, Cartão de débito, Transferência, Outro.

## Funções úteis (dados.ts)
`paraMin`, `paraHora`, `somarDias`, `inicioDoDia`, `diferencaDias`, `rotuloDia`, `isoDoDia`, `diaDoIso`, `brl` (moeda), `mascaraTel`, `mascaraValor`, `digitos`, `iniciais`, `criarConsultas` (servicoDe, clienteDe, duracaoDe, precoDe…).

## Dados de exemplo
Studio Juliana Lima, São Paulo: 4 categorias, 9 serviços (1 inativo), 3 adicionais, 3 profissionais (1 inativa), 22 clientes, agendamentos de hoje e próximos dias, **60 dias de histórico** gerados com semente fixa, lançamentos e logs. O expediente da agenda vai das 8h às 20h.

## ⚠️ Datas relativas
Todo campo `d` (e `desde` da cliente) é **deslocamento em dias a partir de hoje**. Ver [[Modelo de datas]].
