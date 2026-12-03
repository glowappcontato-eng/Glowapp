---
tags: [tecnico, fotos]
arquivo: src/components/painel/enquadrar.tsx
atualizado: 2026-11-20
---
# Enquadramento de fotos

Editor próprio (sem biblioteca) que abre sempre que a dona envia uma foto. Arrastar posiciona, zoom corta. Ao lado fica a **prévia de como a cliente vai ver**.

## Os 3 formatos
| Formato | Onde | Quadro | Resultado | Prévia |
|---|---|---|---|---|
| **capa** | Foto de capa do serviço e foto do adicional | Quadrado | JPG 800 × 800 | Miniatura como na página de agendamento |
| **vitrine** | Fotos da vitrine | Em pé, 9:16 (tela de celular) | JPG 1080 × 1920 | Celular com a vitrine montada (barrinhas, nome, preço e botão) |
| **perfil** | Foto da profissional | Círculo | JPG 600 × 600 | Avatar como na equipe da página |

## Controles
- **Arrastar** (mouse ou dedo), **dois dedos** para pinça, **roda do mouse**, barra de zoom e botões − / +.
- **Centralizar**. Na vitrine: **Foto inteira** (sem cortar, com fundo desfocado) ou **Tela cheia** (ocupa tudo, corta as laterais).
- Teclado: setas movem, Shift + setas move mais, + e − dão zoom, Esc fecha sem salvar.
- A foto nunca deixa vão: no eixo em que é maior que o quadro ela sempre cobre; no eixo em que é menor, não é cortada.

## Enquadramento automático
- **Capa e perfil:** a foto cobre o quadro, centralizada.
- **Vitrine, foto em pé:** tela cheia.
- **Vitrine, foto quadrada ou deitada** (o formato de post do Instagram): **inteira**, ocupando a largura, um pouco acima do centro (a parte de baixo da tela tem o nome e o botão). Em cima e embaixo entra a **própria foto bem desfocada**, e as bordas viram degradê. **Nenhuma borda aparece.**

## Como a imagem final é feita
- Desenhada num canvas e gravada como **JPG** (qualidade 0,88).
- Fundo desfocado: filtro de desfoque do canvas quando o navegador tem; senão, reduz muito e amplia de volta em vários passos (fica liso, sem quadriculado).
- PNG com fundo transparente vira **fundo branco** (capa e perfil).
- A **original e o ajuste** ficam guardados (`fotoEdicao` / `edicao`), então "Ajustar" reabre a original, sem perder qualidade.
- Fotos da vitrine enquadradas **inteiras** ganham a marca `inteira`. Na vitrine elas nunca são cortadas, mesmo em celular mais comprido que 9:16 (a sobra é preenchida com a foto desfocada).

## Foto de perfil "oval"
Se a foto da profissional já vier **recortada** (fundo transparente em formato irregular), o círculo mostra esse formato. A correção é dar um pouco de zoom no editor até as bordas sumirem. O editor tem essa dica escrita.

## Ordem das mídias da vitrine
No cadastro do serviço cada mídia tem um número (1, 2, 3) e pode mudar de lugar **pelas setas ou arrastando**. A vitrine mostra nessa ordem. Ver [[Vitrine de trabalhos]].

Ver [[Modelo de dados]].
