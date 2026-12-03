---
tags: [telas, painel, cadastros]
rotas: [/servicos, /servicos/categorias, /servicos/adicionais]
atualizado: 2026-11-20
---
# Serviços, categorias e adicionais

## Serviços — lista
- Agrupada por categoria, com filtro por categoria e busca.
- Cada linha: capa quadrada, nome, quem faz, selo **"Na vitrine"**, **data de criação**, interruptor **Ativo/Inativo**, duração, valor e botão **Editar**.
- **Ordem:** setas ↑ ↓ (e alça para arrastar no computador) em cada serviço. A ordem vale para a página de agendamento. Some enquanto a busca está preenchida.

## Serviços — editar (tela inteira, não gaveta)
- **Dados:** status, nome, categoria, duração, valor, comissão (quando a comissão é por serviço) e descrição.
- **Foto de capa:** quadrada, pequena na página. Ao enviar, abre o enquadramento com a prévia. Botão "Ajustar". Ver [[Enquadramento de fotos]].
- **Vitrine de trabalhos** (só com a vitrine ligada nas configurações): 3 espaços, **até 2 fotos e 1 vídeo**, diferentes da capa.
  - cada mídia tem um número (1, 2, 3) e muda de ordem pelas setas ou arrastando (ex.: foto, vídeo, foto);
  - fotos têm o botão **"Ajustar"**; ao enviar, o sistema já enquadra sozinho e abre a prévia em formato de celular;
  - com a vitrine desligada aparece um cadeado com o link para ligar.
- **Quem realiza:** lista de profissionais com **"Selecionar todas"**.
- **Excluir** (pede confirmação; bloqueado se houver agendamentos futuros) e **Salvar** no topo.

## Categorias
Agrupam os serviços na lista e na página: Facial, Corporal, Depilação, Sobrancelhas & cílios. Têm um tom (6 opções) que colore o ícone da categoria e os gráficos. **Não definem mais a cor na agenda** (agora é a cor da situação, ver [[Situações dos agendamentos]]).

## Adicionais
- **Lista:** foto, nome, data de criação, ativo/inativo, duração (+), valor e Editar.
- **Editar (tela inteira):** status, nome, descrição, duração, preço, **foto** (quadrada, com enquadramento), **observações internas** e **"Em quais serviços aparece"** (agrupado por categoria, com "Selecionar todos os serviços").
- Na página pública, o adicional aparece na etapa **"Quer complementar?"**, depois da profissional, só para os serviços ligados a ele.
- Exemplos: Máscara de LED (15 min, R$ 40), Alta frequência (10 min, R$ 25), Hidratação labial (5 min, R$ 20).

## Serviços de exemplo
| Serviço | Categoria | Duração | Preço |
|---|---|---|---|
| Limpeza de pele profunda | Facial | 60 min | R$ 180 |
| Peeling de diamante | Facial | 45 min | R$ 150 |
| Microagulhamento | Facial | 60 min | R$ 320 |
| Drenagem linfática | Corporal | 60 min | R$ 150 |
| Massagem modeladora | Corporal | 90 min | R$ 170 |
| Depilação a cera · pernas | Depilação | 40 min | R$ 90 |
| Design de sobrancelhas com henna | Sobrancelhas & cílios | 30 min | R$ 70 |
| Lash lifting | Sobrancelhas & cílios | 45 min | R$ 140 |
| Depilação a linha · buço (inativo) | Depilação | 15 min | R$ 30 |

> Tudo o que muda aqui aparece na hora no novo agendamento e na página pública: tudo usa os mesmos dados. Ver [[Arquitetura do estado]].

Ver [[Vitrine de trabalhos]] e [[Regras de negócio]].
