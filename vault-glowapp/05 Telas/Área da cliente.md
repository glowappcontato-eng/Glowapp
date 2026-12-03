---
tags: [telas, cliente]
rota: "/{slug}/cliente"
componente: "src/app/[slug]/cliente/area-cliente.tsx"
atualizado: 2026-11-20
---
# Área da cliente

Onde a cliente do estúdio acompanha os próprios horários. Criada com **personalidade própria** do GlowApp (não copiada de outro sistema).

## Entrar
- **Sem senha e sem código:** a cliente digita o WhatsApp que usou para agendar. O formato é conferido na hora (mesmo componente da página pública).
- **Primeiro acesso:** pede nome e data de nascimento e cria o acesso ("Criar meu acesso").
- Quem acabou de agendar já entra logada.

## Abas
| Aba | O que mostra |
|---|---|
| **Próximos** (com contador) | Cartões em forma de **ingresso**, com a data num "canhoto" na cor da situação. Botões "Ver detalhes" e "Cancelar". |
| **Histórico** (com contador) | Concluídos, faltas e cancelados, com "Agendar de novo". 10 por vez ("Ver mais"). |
| **Meus dados** | Nome, WhatsApp verificado e data de nascimento, editáveis. |
| **Sair** | Volta para a tela de entrada. |

## Cancelamento
- O botão **Cancelar** só aparece se faltar mais tempo do que a política do estúdio (padrão: **24 horas antes**). Dentro do prazo aparece "Cancelamento só pelo WhatsApp".
- **Janela de cancelar** (refeita para sair da "cara de IA"): pequena e centralizada, com o horário em forma de **ingresso** (canhoto rosa com dia e mês, serviço, horário e profissional). Título "Cancelar este horário?". Botões: **"Manter meu horário"** em destaque e "Cancelar horário" discreto, em vermelho.
- Depois de cancelar: check animado, **"Horário cancelado"**, a data cancelada escrita e o botão "Fechar".
- Cancelar libera o horário na agenda e fica nos [[Logs]] como "Cancelado pela cliente".

## No celular
Abas compactas, janelas viram "folha" que sobe de baixo, sem rolagem lateral (testado em 375 px).

Ver [[Página pública de agendamento]] e [[Regras de negócio]].
