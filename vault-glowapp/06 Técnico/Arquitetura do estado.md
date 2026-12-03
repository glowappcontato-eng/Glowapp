---
tags: [tecnico, arquitetura]
arquivo: src/components/painel/painel-context.tsx
---
# Arquitetura do estado

## Como os dados circulam
```
RootLayout (src/app/layout.tsx)
  └─ PainelProvider  ← guarda TODOS os dados em memória
        └─ usePainel()  ← único acesso, usado por 18 arquivos / 35 funções
              ├─ telas do painel (25 funções)
              └─ página pública e área da cliente (10 funções)
```

- O `PainelProvider` é montado **na raiz do app**, não só no painel. Por isso a página pública enxerga o mesmo estado: quando a cliente agenda, o horário aparece na agenda da dona na hora.
- Ele guarda num objeto só:
  - **dados:** categorias, serviços, adicionais, profissionais, clientes, agendamentos, **bloqueios**, lançamentos, logs, configurações;
  - **ações:** adicionar/atualizar agendamento, salvar cliente, serviço, categoria, adicional, profissional, lançamento, configurações;
  - **controle de tela:** gaveta aberta, detalhe aberto, aviso (toast);
  - **sessão da cliente** (área da cliente).
- Toda ação de salvar também **registra um log**.
- `usePainel()` só lê esse objeto (e dá erro se usado fora do provider).

## Consequências
1. ✅ **"Minha página" funciona sem recarregar**: mesma memória.
2. ⚠️ **Recarregar perde tudo**: volta aos dados de exemplo.
3. ⚠️ **A página pública tem acesso a tudo**, inclusive à lista inteira de clientes (a tela `Entrar` busca a cliente pelo WhatsApp na lista). Em memória não há risco; **com banco, seria vazamento de dados**.
4. ✅ **É a costura natural para o Supabase**: como as telas só falam com `usePainel()`, dá para trocar o "miolo" (memória → banco) sem reescrever as telas.
5. ⚠️ Um contexto único faz todas as telas abertas renderizarem de novo a cada mudança. Com muitos dados reais, vale dividir.

## Decisão para a migração
Separar em dois:
- **contexto do painel:** login da dona, acesso completo;
- **contexto público:** só serviços, horários livres e os agendamentos da cliente logada, com regras de acesso por linha no Supabase.

Ver [[Migração para o Supabase]], [[Modelo de dados]] e [[Mapa do código (Graphify)]].
