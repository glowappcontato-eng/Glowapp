---
tags: [tecnico, design, marca]
arquivo: src/app/globals.css
---
# Identidade visual

## Princípios
- **Rosa só no logo, botões e destaques.** O resto é branco com leve rosa.
- **Tema único claro, sem modo escuro.**
- Tom: próximo, feminino, profissional, sem jargão.
- Referência visual oficial: `glowapp-prototipo/glowapp.html` (aprovado). Não inventar estilo novo.

## Cores
| Token | Valor | Uso |
|---|---|---|
| `--brand` | `#FF0A85` | Cor do logo |
| `--primary` | `#E5007D` | Botões (um tom acima para o texto branco ler bem) |
| `--primary-ink` | `#D1006F` | Links e texto em destaque |
| `--bg` | `#FFF8FB` | Fundo |
| `--blush` / `--blush-2` | `#FFF1F7` / `#FFE3F0` | Superfícies rosadas |
| `--ink` | `#3A2233` | Texto |
| `--muted` | `#85707C` | Texto secundário |
| `--line` | `#F8E3ED` | Bordas |

**Etiquetas gerais:** ok (verde), warn (âmbar), info (azul), done (cinza), bad (vermelho), off (cancelado).

**Situações dos agendamentos** (cor da agenda; ver [[Situações dos agendamentos]]):
| Situação | Cor viva | Bloco na agenda (fundo / borda / texto) |
|---|---|---|
| Agendado | `#FF2E93` | `#FFD9EC` / `#FF2E93` / `#8A0047` |
| Encaixe | `#FF8CC8` (texto escuro `#7A0A43`) | `#FFF0F7` / `#FF8CC8` tracejada / `#A3216A` |
| Em atendimento | `#2F6FE0` | `#DCE8FF` / `#2F6FE0` / `#173F8A` |
| Concluído | `#16A34A` | `#D7F5E2` / `#16A34A` / `#0F5F2E` |
| Faltou e Cancelado | `#E11D48` | `#FFDFE5` / `#E11D48` / `#9F1239`, nome riscado |

**Dinheiro:** receita verde `#1F9D57`, despesa vermelho `#E0314F`, lucro azul `#2F6FE0`. No novo lançamento: Entrada `#16A34A`, Saída `#E11D48`.

**Pagamento:** Pago (verde, com ✓), Pago em parte (âmbar), Não pago (R$ riscado em vermelho).

**Vagas no calendário da página:** verde mais de 10, amarelo 6 a 10, vermelho 1 a 5.

**Categorias:** c1 Rosa (Facial), c2 Lilás (Corporal), c3 Âmbar (Depilação), c4 Turquesa (Sobrancelhas & cílios), c5 Azul, c6 Coral. Usadas no ícone da categoria e nos gráficos, **não mais na agenda**.

**Cores do tema da página pública** (escolha da dona): `#E5007D`, `#D6336C`, `#B44BFF`, `#7C5CE0`, `#2E9C8C`, `#E7A13C`, `#F07A5A`, `#3A2233`.

## Tipografia
- **Plus Jakarta Sans**: interface.
- **Instrument Serif itálico**: palavras de destaque nos títulos.

## Formas
Raios 8 / 12 / 18 px; sombras suaves com tom vinho (`rgba(74, 20, 52, …)`). Ícones em traço, estilo Lucide. Marca com brilho de 4 pontas (`Sparkle`).

## Padrões visuais recentes
- **Cartões de número**: ícone em quadradinho colorido, rótulo, valor grande e etiqueta de comparação. Sem "meia-lua" decorativa.
- **Botão da vitrine**: degradê na cor do tema com brilhos suaves (nada de fundo preto).
- **Caixas de seleção dos filtros**: estilo próprio com setinha da marca, sem a borda do navegador.
- **Janelas compactas** (ex.: cancelar na área da cliente): centralizadas, sem barra de título, com o conteúdo em forma de ingresso.
- **Avisos de atenção**: amarelo, centralizado, em maiúsculas com "!" num círculo.
- **Animações** curtas (selo de confirmado, "ameaça" da vitrine) continuam mesmo com "reduzir animações" ligado no sistema, porque dão retorno ao usuário. O tempo das fotos da vitrine não depende de animação.

## Regras de acessibilidade
Foco visível, labels, contraste, navegação por teclado; mobile first na página pública e na área da cliente.
