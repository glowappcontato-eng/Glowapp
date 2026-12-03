---
tags: [ferramentas]
---
# Graphify

Ferramenta que transforma o código e os documentos num **grafo de conhecimento**: quais funções chamam quais, que arquivos dependem de quais, e quais áreas formam "comunidades". Instalada em 09/11/2026 (sem conta e sem Graphify Cloud).

## Instalação neste computador
- Python 3.12 e uv (pelo winget).
- `uv tool install graphifyy` + `graphify install` (skill do Claude Code em `~/.claude/skills/graphify`).

## Como usar (no Claude Code)
| Comando | O que faz |
|---|---|
| `/graphify .` | Monta o grafo do projeto inteiro (recomendado) |
| `/graphify . --update` | Só os arquivos alterados. ⚠️ Neste projeto perdeu ligações entre arquivos; prefira o `/graphify .` |
| `graphify explain "Icon()"` | Explica um nó e suas ligações |
| `graphify path "A" "B"` | Caminho mais curto entre duas peças |
| `graphify query "pergunta"` | Busca no grafo |

## Saídas (`graphify-out/`)
- `graph.html`: mapa interativo (abre no navegador, sem servidor).
- `GRAPH_REPORT.md`: relatório com peças centrais, conexões surpreendentes e perguntas sugeridas.
- `graph.json`: dados brutos.

## Custo
O código é lido localmente (grátis). Documentos e imagens passam por subagentes: a primeira montagem gastou **242.685 tokens**; as seguintes usaram o cache (0 tokens).

## Exportar para o Obsidian
O Graphify também gera um cofre automático com uma nota por nó (`graphify export obsidian`). São ~530 notas técnicas; este cofre é a versão escrita à mão e explicada.

Resultados em [[Mapa do código (Graphify)]].
