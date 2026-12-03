---
tags: [telas, cliente, vitrine]
rota: "/{slug} (janela em tela cheia)"
componente: "src/app/[slug]/vitrine.tsx"
atualizado: 2026-11-20
---
# Vitrine de trabalhos (formato Reels)

Fotos e vídeos de trabalhos já feitos, em tela cheia, como os Reels do Instagram. A cliente desliza de um serviço para o outro, vê o preço e **agenda direto dali**. Só aparece se a dona ligar a vitrine em [[Configurações do estúdio]] › Serviços e algum serviço tiver mídia.

## Como a cliente chega nela
- **Cartão "Veja nossos trabalhos"** no topo da lista de serviços: degradê na cor do tema, 3 mini fotos inclinadas e um botão de play branco que pulsa.
- **Botão ▶ na miniatura** de cada serviço que está na vitrine: abre já naquele serviço.

## O que tem na tela
- **Topo:** "Nossos trabalhos", botão de **som** (só quando o serviço tem vídeo) e **fechar**.
- **Barrinhas brancas** no alto, uma por mídia, que **enchem com o tempo** (como os stories).
- **"Ver fotos" / "Ver vídeo"**: atalho entre o vídeo e as fotos do mesmo serviço.
- **Setas laterais** para passar a mídia (só no computador; no celular é deslizando).
- **Embaixo:** etiqueta da categoria, selo **"Mais pedido"**, nome em letra itálica, preço, duração, descrição (com "mais") e o botão **"Agendar este serviço"** (ou "Já escolhido · continuar").
- **Fundo desfocado** com a foto do serviço atual (no computador a tela fica centralizada em formato de celular).

## Como funciona (regras)
| Regra | Detalhe |
|---|---|
| Ordem das mídias | A que a dona escolheu no cadastro do serviço (ex.: foto, vídeo, foto) |
| Tempo da foto | **7 segundos**, depois passa sozinha |
| Tempo do vídeo | Até o fim do vídeo; a barrinha acompanha |
| Som | **Começa com som.** Se o navegador bloquear, toca mudo e o botão mostra o som desligado |
| Segurar | Segurar a foto ou o vídeo **pausa** e esconde os textos; soltar continua de onde parou. Sem mensagem na tela |
| Fim das mídias | Volta para a primeira mídia (loop) |
| "Ameaça" de subir | No **primeiro serviço que a cliente vê**, ao fim das mídias a tela sobe um pouco e volta, mostrando a ponta do próximo. Para de fazer isso assim que ela desliza sozinha |
| Depois do último | Mais um deslize mostra "Voltando ao início" e volta ao primeiro serviço |
| Mais pedido | O serviço com mais atendimentos **concluídos nos últimos 60 dias** |
| Foto quadrada | Aparece **inteira**, sem cortar as laterais, com o resto da tela preenchido pela própria foto desfocada. Ver [[Enquadramento de fotos]] |
| Teclado (computador) | ↑ ↓ trocam de serviço, ← → trocam de mídia, M liga/desliga o som, Esc fecha |

**Agendar este serviço** soma o serviço à seleção (ou troca, se o estúdio aceita um só) e segue o fluxo normal: profissional (se precisar), adicionais (se houver) e horário.

## O que foi tirado de propósito
Setas para cima e para baixo, a lista lateral de serviços do computador, o contador "1 de 3" e a barrinha rosa de tempo embaixo.

## Funciona com "reduzir animações"
O tempo das fotos é contado em JavaScript, não com animação de CSS. Assim a vitrine passa sozinha mesmo com "reduzir animações" ligado no Windows ou no celular. A "ameaça" de subir também continua, porque é ela que ensina a deslizar.

## Limites
- Até **2 fotos e 1 vídeo** por serviço, além da foto de capa.
- Vídeo: MP4, MOV ou WEBM, até **60 s e 50 MB**. Foto: PNG, JPG ou WEBP, até 8 MB.
- Serviço sem nenhuma mídia fica fora da vitrine (continua na lista normal).

## ⚠️ Enquanto não há backend
Fotos e vídeos ficam só na memória do navegador e somem ao recarregar. O vídeo usa um endereço temporário do navegador. Armazenamento real entra no G2. Ver [[Roadmap e pendências]].

Ver [[Página pública de agendamento]] e [[Serviços, categorias e adicionais]].
