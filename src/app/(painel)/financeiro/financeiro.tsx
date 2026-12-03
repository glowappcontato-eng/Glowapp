"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Busca, Gaveta, GavetaCabeca, GavetaRodape, useGaveta } from "@/components/painel/gaveta";
import { FaixaDatas, Metrica, faixaAnterior, rotuloFaixa, type Faixa } from "@/components/painel/relatorio";
import { usePainel } from "@/components/painel/painel-context";
import {
  CATEGORIAS_LANCAMENTO,
  FORMAS,
  brl,
  emAberto,
  diferencaDias,
  inicioDoDia,
  lerValor,
  normalizar,
  rotuloDia,
  somarDias,
  type FormaPagamento,
  type Lancamento,
} from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

type Tipo = Lancamento["tipo"];

interface Linha {
  chave: string;
  d: number;
  tipo: Tipo;
  desc: string;
  cat: string;
  forma: string;
  valor: number;
  lancamento?: Lancamento;
}

const POR_PAGINA = 20;

export function Financeiro() {
  const agora = useAgora();
  const { agendamentos, lancamentos, precoDe } = usePainel();
  const [faixa, setFaixa] = useState<Faixa>({ de: -29, ate: 0 });
  const [tipo, setTipo] = useState<Tipo | "todos">("todos");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_PAGINA);
  const gaveta = useGaveta<Lancamento>();

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const { de, ate } = faixa;

  // Totais de um período (para comparar com o anterior).
  const totais = (f: Faixa) => {
    const atend = agendamentos.filter((a) => a.st === "concluido" && a.d >= f.de && a.d <= f.ate).reduce((t, a) => t + precoDe(a), 0);
    const lanc = lancamentos.filter((l) => l.d >= f.de && l.d <= f.ate);
    const receitas = atend + lanc.filter((l) => l.tipo === "entrada").reduce((t, l) => t + l.valor, 0);
    const despesas = lanc.filter((l) => l.tipo === "saida").reduce((t, l) => t + l.valor, 0);
    return { receitas, despesas, lucro: receitas - despesas };
  };
  const antes = totais(faixaAnterior(faixa));

  // Atendimentos concluídos viram uma entrada por dia no livro-caixa.
  const porDia = new Map<number, { total: number; n: number; formas: Set<string> }>();
  for (const a of agendamentos) {
    if (a.st !== "concluido" || a.d < de || a.d > ate) continue;
    const r = porDia.get(a.d) ?? { total: 0, n: 0, formas: new Set<string>() };
    r.total += precoDe(a);
    r.n++;
    for (const f of a.pagamentos?.map((x) => x.forma) ?? (a.pg ? [a.pg] : [])) r.formas.add(FORMAS[f]);
    porDia.set(a.d, r);
  }
  const linhas: Linha[] = [
    ...[...porDia].map(([d, r]) => ({
      chave: `atd-${d}`,
      d,
      tipo: "entrada" as const,
      desc: `Atendimentos do dia (${r.n})`,
      cat: "Atendimentos",
      forma: r.formas.size === 1 ? [...r.formas][0] : "Várias",
      valor: r.total,
    })),
    ...lancamentos
      .filter((l) => l.d >= de && l.d <= ate)
      .map((l) => ({ chave: l.id, d: l.d, tipo: l.tipo, desc: l.desc, cat: l.cat, forma: FORMAS[l.forma], valor: l.valor, lancamento: l })),
  ].sort((a, b) => b.d - a.d || (a.tipo === b.tipo ? b.valor - a.valor : a.tipo === "entrada" ? -1 : 1));

  const entradas = linhas.filter((l) => l.tipo === "entrada").reduce((t, l) => t + l.valor, 0);
  const saidas = linhas.filter((l) => l.tipo === "saida").reduce((t, l) => t + l.valor, 0);
  const aReceber = agendamentos
    .filter((a) => a.d >= 0 && emAberto(a))
    .reduce((t, a) => t + precoDe(a), 0);

  const q = normalizar(busca);
  const filtradas = linhas
    .filter((l) => tipo === "todos" || l.tipo === tipo)
    .filter((l) => !q || normalizar(l.desc).includes(q) || normalizar(l.cat).includes(q));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Financeiro</h1>
          <p>Receitas e despesas do estúdio · {rotuloFaixa(hoje, faixa).toLowerCase()}</p>
        </div>
        <button className="btn btn-primary" onClick={() => gaveta.abrir()}>
          <Icon name="plus" /> Novo lançamento
        </button>
      </div>

      <div className="filtros-topo">
        <FaixaDatas hoje={hoje} valor={faixa} onChange={(f) => { if (f) setFaixa(f); setLimite(POR_PAGINA); }} />
      </div>

      <section className="mts mts-4" aria-label="Resumo financeiro">
        <Metrica icone="trend" tom="verde" rotulo="Receitas" valor={brl(entradas)} detalhe="Atendimentos e vendas" comparar={{ atual: entradas, anterior: antes.receitas }} destaque />
        <Metrica icone="money" tom="vermelho" rotulo="Despesas" valor={brl(saidas)} detalhe="Aluguel, produtos e contas" comparar={{ atual: saidas, anterior: antes.despesas, inverter: true }} destaque />
        <Metrica
          icone="wallet"
          tom="azul"
          rotulo="Lucro"
          valor={brl(entradas - saidas)}
          detalhe="Receitas menos despesas"
          comparar={{ atual: entradas - saidas, anterior: antes.lucro }}
          destaque
        />
        <Metrica icone="calCheck" tom="cinza" rotulo="A receber" valor={brl(aReceber)} detalhe="Agendamentos de hoje em diante" />
      </section>

      <section className="card overflow-hidden">
        <div className="card-head">
          <span className="chip-ico"><Icon name="list" /></span>
          <h2>Lançamentos</h2>
        </div>
        <div className="filters">
          {(["todos", "entrada", "saida"] as const).map((t) => (
            <button key={t} className="chipf" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
              {t === "todos" ? "Todos" : t === "entrada" ? "Receitas" : "Despesas"}
            </button>
          ))}
          <Busca valor={busca} onChange={setBusca} placeholder="Buscar lançamento" />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Categoria</th>
                <th>Forma</th>
                <th className="t-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.length ? (
                filtradas.slice(0, limite).map((l) => (
                  <tr key={l.chave} className={l.lancamento ? "clickable" : ""} onClick={() => l.lancamento && gaveta.abrir(l.lancamento)}>
                    <td className="num">{rotuloDia(l.d, hoje)}</td>
                    <td>
                      {l.lancamento ? (
                        <button className="row-link" onClick={(e) => { e.stopPropagation(); gaveta.abrir(l.lancamento!); }}>
                          <b>{l.desc}</b>
                        </button>
                      ) : (
                        <b>{l.desc}</b>
                      )}
                    </td>
                    <td><span className={`tag ${l.cat === "Atendimentos" ? "brand" : ""}`}>{l.cat}</span></td>
                    <td className="muted">{l.forma}</td>
                    <td className={`t-right num ${l.tipo === "entrada" ? "money-in" : "money-out"}`}>
                      <b>{l.tipo === "entrada" ? "+" : "−"} {brl(l.valor)}</b>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>
                    <div className="empty">
                      <Icon name="wallet" />
                      <span>Nenhum lançamento no período.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filtradas.length > limite && (
          <div className="more">
            <button className="btn btn-ghost btn-sm" onClick={() => setLimite((x) => x + POR_PAGINA)}>
              Mostrar mais ({filtradas.length - limite} restantes)
            </button>
          </div>
        )}
      </section>

      <Gaveta aberta={gaveta.aberta} onFechar={gaveta.fechar} rotulo={gaveta.item ? "Editar lançamento" : "Novo lançamento"}>
        {gaveta.versao > 0 && <FormLancamento key={gaveta.versao} lancamento={gaveta.item} hoje={hoje} onFechar={gaveta.fechar} />}
      </Gaveta>
    </>
  );
}

const paraIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function FormLancamento({ lancamento: l, hoje, onFechar }: { lancamento: Lancamento | null; hoje: Date; onFechar: () => void }) {
  const { salvarLancamento, avisar } = usePainel();
  const [tipo, setTipo] = useState<Tipo>(l?.tipo ?? "saida");
  const [desc, setDesc] = useState(l?.desc ?? "");
  const [cat, setCat] = useState(l?.cat ?? CATEGORIAS_LANCAMENTO.saida[0]);
  const [valor, setValor] = useState(l ? String(l.valor) : "");
  const [data, setData] = useState(paraIso(somarDias(hoje, l?.d ?? 0)));
  const [forma, setForma] = useState<FormaPagamento>(l?.forma ?? "pix");
  const [erro, setErro] = useState(false);
  const numero = lerValor(valor);
  const categorias: readonly string[] = CATEGORIAS_LANCAMENTO[tipo];

  function trocarTipo(t: Tipo) {
    setTipo(t);
    setCat(CATEGORIAS_LANCAMENTO[t][0]);
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!desc.trim() || !(numero > 0) || !data) return setErro(true);
    const [a, m, dd] = data.split("-").map(Number);
    salvarLancamento({ id: l?.id, d: diferencaDias(new Date(a, m - 1, dd), hoje), tipo, desc: desc.trim(), cat, valor: numero, forma });
    avisar(l ? "Lançamento atualizado." : "Lançamento registrado.");
    onFechar();
  }

  return (
    <>
      <GavetaCabeca titulo={l ? "Editar lançamento" : "Novo lançamento"} icone="wallet" onFechar={onFechar} />
      <form id="f-lancamento" className="drawer-body" onSubmit={salvar} noValidate>
        <div className="seg tipo-lanc" role="group" aria-label="Tipo de lançamento">
          <button type="button" className="entrada" aria-pressed={tipo === "entrada"} onClick={() => trocarTipo("entrada")}>
            <Icon name="trend" /> Entrada
          </button>
          <button type="button" className="saida" aria-pressed={tipo === "saida"} onClick={() => trocarTipo("saida")}>
            <Icon name="money" /> Saída
          </button>
        </div>
        <div className="field">
          <label htmlFor="l-desc">Descrição <span className="req">*</span></label>
          <input className="input" id="l-desc" value={desc} onChange={(e) => setDesc(e.target.value)} autoFocus={!l} autoComplete="off" placeholder={tipo === "saida" ? "Ex.: Reposição de produtos" : "Ex.: Venda de sérum"} />
          {erro && !desc.trim() && <span className="err">Descreva o lançamento.</span>}
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="l-valor">Valor (R$) <span className="req">*</span></label>
            <input className="input num" id="l-valor" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
            {erro && !(numero > 0) && <span className="err">Informe um valor maior que zero.</span>}
          </div>
          <div className="field">
            <label htmlFor="l-data">Data</label>
            <input className="input" id="l-data" type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="l-cat">Categoria</label>
            <select className="input" id="l-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
              {categorias.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="l-forma">Forma de pagamento</label>
            <select className="input" id="l-forma" value={forma} onChange={(e) => setForma(e.target.value as FormaPagamento)}>
              {(Object.keys(FORMAS) as FormaPagamento[]).map((f) => (
                <option key={f} value={f}>{FORMAS[f]}</option>
              ))}
            </select>
          </div>
        </div>
      </form>
      <GavetaRodape form="f-lancamento" onFechar={onFechar} rotulo={l ? "Salvar" : "Registrar"} />
    </>
  );
}
