"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { BarrasHorizontais, GraficoColunas } from "@/components/painel/graficos";
import { usePainel } from "@/components/painel/painel-context";
import { Exportar, FaixaDatas, Metrica, Taxa, faixaAnterior, rotuloFaixa, tamanhoFaixa, type Faixa } from "@/components/painel/relatorio";
import { FORMAS, TONS, brl, inicioDoDia, somarDias, type Agendamento, type FormaPagamento } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

const somar = <T,>(lista: T[], valor: (x: T) => number) => lista.reduce((t, x) => t + valor(x), 0);
/** Cores fixas do dinheiro: receita verde, despesa vermelho, lucro azul. */
const COR = { receita: "#1f9d57", despesa: "#e0314f", lucro: "#2f6fe0", comissao: "#e29a1c" };

export function RelatorioFinanceiro() {
  const agora = useAgora();
  const { agendamentos, lancamentos, profissionais, categorias, config, servicoDe, precoDe } = usePainel();
  const [faixa, setFaixa] = useState<Faixa>({ de: -29, ate: 0 });
  const [pro, setPro] = useState("");

  if (!agora) return null;
  const hoje = inicioDoDia(agora);

  // Comissão de um atendimento: % da profissional ou % do serviço, conforme as configurações.
  const comissaoDe = (a: Agendamento) =>
    (precoDe(a) * (config.comissao === "servico" ? servicoDe(a.svc).comissao : (profissionais.find((p) => p.id === a.pro)?.comissao ?? 0))) / 100;

  function periodo(f: Faixa) {
    const atend = agendamentos.filter((a) => a.st === "concluido" && a.d >= f.de && a.d <= f.ate && (!pro || a.pro === pro));
    // Lançamentos avulsos são do estúdio, não de uma profissional: só entram sem filtro de profissional.
    const lanc = pro ? [] : lancamentos.filter((l) => l.d >= f.de && l.d <= f.ate);
    const servicos = somar(atend, precoDe);
    const outras = somar(lanc.filter((l) => l.tipo === "entrada"), (l) => l.valor);
    const despesas = somar(lanc.filter((l) => l.tipo === "saida"), (l) => l.valor);
    const comissoes = somar(atend, comissaoDe);
    const receitas = servicos + outras;
    return { atend, lanc, servicos, outras, receitas, despesas, comissoes, lucro: receitas - despesas - comissoes, ticket: atend.length ? servicos / atend.length : 0 };
  }
  const atual = periodo(faixa);
  const antes = periodo(faixaAnterior(faixa));
  const margem = atual.receitas > 0 ? Math.max(0, atual.lucro / atual.receitas) : 0;
  const margemAntes = antes.receitas > 0 ? Math.max(0, antes.lucro / antes.receitas) : 0;
  const dias = tamanhoFaixa(faixa);

  const porDia = Array.from({ length: dias }, (_, i) => {
    const d = faixa.de + i;
    const receita = somar(atual.atend.filter((a) => a.d === d), precoDe) + somar(atual.lanc.filter((l) => l.d === d && l.tipo === "entrada"), (l) => l.valor);
    const despesa = somar(atual.lanc.filter((l) => l.d === d && l.tipo === "saida"), (l) => l.valor) + somar(atual.atend.filter((a) => a.d === d), comissaoDe);
    return { d, rotulo: somarDias(hoje, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), receita, despesa };
  });

  const agrupar = (chave: (a: Agendamento) => string) => {
    const m = new Map<string, number>();
    for (const a of atual.atend) m.set(chave(a), (m.get(chave(a)) ?? 0) + precoDe(a));
    return m;
  };
  const porCategoria = agrupar((a) => servicoDe(a.svc).cat);
  const porForma = agrupar((a) => a.pg ?? "pix");
  const porPro = agrupar((a) => a.pro);
  const despesasCat = new Map<string, number>();
  for (const l of atual.lanc) if (l.tipo === "saida") despesasCat.set(l.cat, (despesasCat.get(l.cat) ?? 0) + l.valor);
  if (atual.comissoes) despesasCat.set("Comissões da equipe", atual.comissoes);
  const parte = (v: number, total: number) => (total ? `${Math.round((v / total) * 100)}%` : "");
  const filtroTexto = [rotuloFaixa(hoje, faixa), pro && profissionais.find((p) => p.id === pro)?.nome].filter(Boolean).join(" · ");

  const exportar = () => ({
    arquivo: `relatorio-financeiro-${new Date().toISOString().slice(0, 10)}`,
    titulo: "Relatório financeiro",
    subtitulo: filtroTexto,
    resumo: [
      ["Receitas", brl(atual.receitas)],
      ["Despesas", brl(atual.despesas)],
      ["Comissões", brl(atual.comissoes)],
      ["Lucro", brl(atual.lucro)],
      ["Margem de lucro", `${Math.round(margem * 100)}%`],
      ["Ticket médio", brl(atual.ticket)],
      ["Atendimentos", String(atual.atend.length)],
    ] as [string, string][],
    colunas: ["Data", "Receitas", "Despesas e comissões", "Lucro"],
    linhas: porDia
      .filter((x) => x.receita || x.despesa)
      .map((x) => [somarDias(hoje, x.d).toLocaleDateString("pt-BR"), { moeda: x.receita }, { moeda: x.despesa }, { moeda: x.receita - x.despesa }]),
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Relatório financeiro</h1>
          <p>Receitas, despesas e lucro · {filtroTexto.toLowerCase()}</p>
        </div>
        <Exportar dados={exportar} />
      </div>

      <div className="filtros-barra solta">
        <FaixaDatas hoje={hoje} valor={faixa} onChange={(f) => f && setFaixa(f)} />
        <label className="sel-filtro">
          <Icon name="user" />
          <span className="sr-only">Profissional</span>
          <select value={pro} onChange={(e) => setPro(e.target.value)}>
            <option value="">Estúdio inteiro</option>
            {profissionais.filter((p) => !p.excluido).map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </label>
        {pro && <span className="hint filtro-nota"><Icon name="info" /> Só atendimentos da profissional; despesas do estúdio ficam de fora.</span>}
      </div>

      <section className="mts mts-3">
        <Metrica
          icone="trend"
          tom="verde"
          rotulo="Receitas"
          valor={brl(atual.receitas)}
          detalhe={atual.outras ? `${brl(atual.servicos)} em atendimentos + ${brl(atual.outras)} em vendas` : `${atual.atend.length} atendimentos`}
          comparar={{ atual: atual.receitas, anterior: antes.receitas }}
          destaque
        />
        <Metrica
          icone="money"
          tom="vermelho"
          rotulo="Despesas"
          valor={brl(atual.despesas + atual.comissoes)}
          detalhe={`${brl(atual.despesas)} em contas + ${brl(atual.comissoes)} em comissões`}
          comparar={{ atual: atual.despesas + atual.comissoes, anterior: antes.despesas + antes.comissoes, inverter: true }}
          destaque
        />
        <Metrica icone="wallet" tom="azul" rotulo="Lucro" valor={brl(atual.lucro)} detalhe="Receitas menos despesas e comissões" comparar={{ atual: atual.lucro, anterior: antes.lucro }} destaque />
      </section>

      <section className="mts mts-3">
        <Taxa rotulo="Margem de lucro" valor={margem} tom="azul" detalhe="Quanto de cada R$ 100 de receita sobra" comparar={{ atual: margem, anterior: margemAntes }} />
        <Metrica icone="tag" tom="rosa" rotulo="Ticket médio" valor={brl(atual.ticket)} detalhe="Valor médio por atendimento" comparar={{ atual: atual.ticket, anterior: antes.ticket }} />
        <Metrica icone="users" tom="ambar" rotulo="Comissões" valor={brl(atual.comissoes)} detalhe={config.comissao === "servico" ? "Pelo % de cada serviço" : "Pelo % de cada profissional"} comparar={{ atual: atual.comissoes, anterior: antes.comissoes, inverter: true }} />
      </section>

      <div className="chart-grid">
        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico verde"><Icon name="trend" /></span>
            <h2>Receitas por dia</h2>
            <span className="right hint num">Média de {brl(atual.receitas / dias)}</span>
          </div>
          <div className="chart-body">
            <GraficoColunas dados={porDia.map((x) => ({ rotulo: x.rotulo, valor: x.receita }))} formatar={brl} cor={COR.receita} descricao="Receitas por dia no período" />
          </div>
        </section>
        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico vermelho"><Icon name="money" /></span>
            <h2>Despesas por dia</h2>
            <span className="right hint num">Média de {brl((atual.despesas + atual.comissoes) / dias)}</span>
          </div>
          <div className="chart-body">
            <GraficoColunas dados={porDia.map((x) => ({ rotulo: x.rotulo, valor: x.despesa }))} formatar={brl} cor={COR.despesa} descricao="Despesas e comissões por dia no período" />
          </div>
        </section>
      </div>

      <div className="chart-grid">
        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico"><Icon name="pie" /></span>
            <h2>Receitas por categoria</h2>
          </div>
          <div className="chart-body">
            <BarrasHorizontais
              formatar={brl}
              itens={categorias
                .map((c) => ({ id: c.id, rotulo: c.nome, valor: porCategoria.get(c.id) ?? 0, cor: TONS[c.tom].cor }))
                .filter((x) => x.valor)
                .sort((a, b) => b.valor - a.valor)
                .map((x) => ({ ...x, extra: parte(x.valor, atual.servicos) }))}
            />
          </div>
        </section>

        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico vermelho"><Icon name="money" /></span>
            <h2>Despesas por categoria</h2>
          </div>
          <div className="chart-body">
            <BarrasHorizontais
              formatar={brl}
              vazio={pro ? "Despesas do estúdio não entram no filtro por profissional." : "Nenhuma despesa lançada no período."}
              itens={[...despesasCat]
                .sort((a, b) => b[1] - a[1])
                .map(([cat, v]) => ({ id: cat, rotulo: cat, valor: v, cor: COR.despesa, extra: parte(v, atual.despesas + atual.comissoes) }))}
            />
          </div>
        </section>

        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico"><Icon name="wallet" /></span>
            <h2>Por forma de pagamento</h2>
          </div>
          <div className="chart-body">
            <BarrasHorizontais
              formatar={brl}
              itens={(Object.keys(FORMAS) as FormaPagamento[])
                .map((f) => ({ id: f, rotulo: FORMAS[f], valor: porForma.get(f) ?? 0, cor: COR.receita }))
                .filter((x) => x.valor)
                .sort((a, b) => b.valor - a.valor)
                .map((x) => ({ ...x, extra: parte(x.valor, atual.servicos) }))}
            />
          </div>
        </section>

        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico"><Icon name="user" /></span>
            <h2>Por profissional</h2>
          </div>
          <div className="chart-body">
            <BarrasHorizontais
              formatar={brl}
              itens={profissionais
                .map((p) => {
                  const v = porPro.get(p.id) ?? 0;
                  const c = somar(atual.atend.filter((a) => a.pro === p.id), comissaoDe);
                  return { id: p.id, rotulo: p.nome, valor: v, extra: c ? `comissão ${brl(c)}` : "sem comissão" };
                })
                .filter((x) => x.valor)}
            />
          </div>
        </section>
      </div>
    </>
  );
}
