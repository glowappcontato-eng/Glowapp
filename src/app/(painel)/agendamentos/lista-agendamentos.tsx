"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { Busca } from "@/components/painel/gaveta";
import { usePainel } from "@/components/painel/painel-context";
import { Exportar, FaixaDatas, naFaixa, rotuloFaixa, type Faixa } from "@/components/painel/relatorio";
import { STATUS, brl, inicioDoDia, normalizar, paraMin, situacaoPagamento, somarDias, type Status } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

const FILTROS: { id: Status | "todos"; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: "agendado", rotulo: "Agendados" },
  { id: "encaixe", rotulo: "Encaixes" },
  { id: "atendimento", rotulo: "Em atendimento" },
  { id: "concluido", rotulo: "Concluídos" },
  { id: "faltou", rotulo: "Faltas" },
  { id: "cancelado", rotulo: "Cancelados" },
];

const POR_PAGINA = 25;
const num = (v: string | null) => (v !== null && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : null);

export function ListaAgendamentos() {
  const agora = useAgora();
  const busca0 = useSearchParams();
  const { agendamentos, servicos, profissionais, abrirNovoAgendamento, abrirDetalhe, servicoDe, profissionalDe, clienteDe, adicionalDe, precoDe, recebidoDe } = usePainel();
  // Filtros podem chegar pela URL (ex.: "Ver agendamentos" de uma profissional no relatório).
  const [faixa, setFaixa] = useState<Faixa | null>(() => {
    const de = num(busca0.get("de"));
    const ate = num(busca0.get("ate"));
    return de !== null && ate !== null ? { de, ate } : { de: 0, ate: 29 };
  });
  const [status, setStatus] = useState<Status | "todos">(() => (busca0.get("st") as Status) || "todos");
  const [pro, setPro] = useState(() => busca0.get("pro") ?? "");
  const [svc, setSvc] = useState(() => busca0.get("svc") ?? "");
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(POR_PAGINA);

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const q = normalizar(busca);
  // Período só no futuro: do mais próximo para o mais distante. Com passado: do mais recente para o mais antigo.
  const crescente = !!faixa && faixa.de >= 0;

  const base = agendamentos
    .filter((a) => naFaixa(a.d, faixa))
    .filter((a) => !pro || a.pro === pro)
    .filter((a) => !svc || a.svc === svc)
    .filter((a) => !q || normalizar(clienteDe(a.cli).nome).includes(q) || normalizar(servicoDe(a.svc).nome).includes(q));
  const contagem = (s: Status | "todos") => (s === "todos" ? base.length : base.filter((a) => a.st === s).length);
  const linhas = base
    .filter((a) => status === "todos" || a.st === status)
    .sort((a, b) => (crescente ? 1 : -1) * (a.d - b.d || paraMin(a.ini) - paraMin(b.ini)));
  const visiveis = linhas.slice(0, limite);

  const valendo = linhas.filter((a) => a.st !== "cancelado" && a.st !== "faltou");
  const total = valendo.reduce((t, a) => t + precoDe(a), 0);
  const recebido = linhas.reduce((t, a) => t + recebidoDe(a), 0);
  const falta = Math.max(0, total - valendo.reduce((t, a) => t + recebidoDe(a), 0));
  const limpar = () => {
    setStatus("todos");
    setPro("");
    setSvc("");
    setBusca("");
  };
  const filtrando = status !== "todos" || pro || svc || busca;
  const resetarPagina = () => setLimite(POR_PAGINA);

  const exportar = () => ({
    arquivo: `agendamentos-${new Date().toISOString().slice(0, 10)}`,
    titulo: "Agendamentos",
    subtitulo: [
      rotuloFaixa(hoje, faixa, true),
      status !== "todos" && FILTROS.find((f) => f.id === status)?.rotulo,
      pro && profissionalDe(pro).nome,
      svc && servicoDe(svc).nome,
    ]
      .filter(Boolean)
      .join(" · "),
    resumo: [
      ["Agendamentos", String(linhas.length)],
      ["Valor", brl(total)],
      ["Recebido", brl(recebido)],
      ["A receber", brl(falta)],
    ] as [string, string][],
    colunas: ["Data", "Horário", "Cliente", "WhatsApp", "Serviço", "Profissional", "Preço", "Recebido", "Pagamento", "Status"],
    linhas: linhas.map((a) => [
      somarDias(hoje, a.d).toLocaleDateString("pt-BR"),
      a.ini,
      clienteDe(a.cli).nome,
      clienteDe(a.cli).tel,
      [servicoDe(a.svc).nome, ...a.adds.map((id) => `+ ${adicionalDe(id).nome}`)].join(" "),
      profissionalDe(a.pro).nome,
      { moeda: precoDe(a) },
      { moeda: recebidoDe(a) },
      a.st === "cancelado" ? "—" : situacaoPagamento(precoDe(a), recebidoDe(a)).rotulo,
      STATUS[a.st].rotulo,
    ]),
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Agendamentos</h1>
          <p>
            {linhas.length} {linhas.length === 1 ? "agendamento" : "agendamentos"} · {rotuloFaixa(hoje, faixa, true).toLowerCase()}
          </p>
        </div>
        <div className="page-acoes">
          <Exportar dados={exportar} />
          <button className="btn btn-primary" onClick={() => abrirNovoAgendamento()}>
            <Icon name="plus" /> Novo agendamento
          </button>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="filtros-barra">
          <FaixaDatas hoje={hoje} valor={faixa} futuro onChange={(f) => { setFaixa(f); resetarPagina(); }} />
          <label className="sel-filtro">
            <Icon name="user" />
            <span className="sr-only">Profissional</span>
            <select value={pro} onChange={(e) => { setPro(e.target.value); resetarPagina(); }}>
              <option value="">Todas as profissionais</option>
              {profissionais.filter((p) => !p.excluido).map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </label>
          <label className="sel-filtro">
            <Icon name="bottle" />
            <span className="sr-only">Serviço</span>
            <select value={svc} onChange={(e) => { setSvc(e.target.value); resetarPagina(); }}>
              <option value="">Todos os serviços</option>
              {servicos.filter((s) => !s.excluido).map((s) => (
                <option key={s.id} value={s.id}>{s.nome}</option>
              ))}
            </select>
          </label>
          <Busca valor={busca} onChange={setBusca} placeholder="Buscar cliente ou serviço" />
        </div>
        <div className="filters status-filtros">
          {FILTROS.map((f) => (
            <button key={f.id} className={`chipf st-${f.id}`} aria-pressed={status === f.id} onClick={() => { setStatus(f.id); resetarPagina(); }}>
              {f.id !== "todos" && <i className="st-dot" aria-hidden="true" />}
              {f.rotulo}
              <span className="chip-n num">{contagem(f.id)}</span>
            </button>
          ))}
          {filtrando && (
            <button type="button" className="link limpar-filtros" onClick={limpar}>
              Limpar filtros
            </button>
          )}
        </div>

        <div className="table-wrap">
          <table className="tab-agend">
            <thead>
              <tr>
                <th>Data</th>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Profissional</th>
                <th className="t-right">Preço</th>
                <th className="t-right">Recebido</th>
                <th>Pagamento</th>
                <th>Status</th>
                <th><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {visiveis.length ? (
                visiveis.map((a) => {
                  const st = STATUS[a.st];
                  const c = clienteDe(a.cli);
                  const data = somarDias(hoje, a.d);
                  const preco = precoDe(a);
                  const rec = recebidoDe(a);
                  const pg = situacaoPagamento(preco, rec);
                  return (
                    <tr key={a.id} className="clickable" onClick={() => abrirDetalhe(a.id)}>
                      <td className="num">
                        <span className="data-cel">
                          <b>{data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</b>
                          <span>{a.ini}</span>
                        </span>
                      </td>
                      <td>
                        <span className="who">
                          <b>{c.nome}</b>
                          <span className="num">{c.tel}</span>
                        </span>
                      </td>
                      <td>
                        <span className="svc-cell">
                          <i className="dot" style={{ background: STATUS[a.st].cor }} />
                          {servicoDe(a.svc).nome}
                          {a.adds.length > 0 && <small className="mais-adds">+{a.adds.length}</small>}
                        </span>
                      </td>
                      <td>{profissionalDe(a.pro).nome.split(" ")[0]}</td>
                      <td className="t-right num"><b>{brl(preco)}</b></td>
                      <td className={`t-right num ${rec > 0 ? "money-in" : "muted"}`}>{rec > 0 ? brl(rec) : "—"}</td>
                      <td>{a.st === "cancelado" ? <span className="muted">—</span> : <span className={`pg-pill ${pg.tom}`}>{pg.tom === "paid" ? <Icon name="check" /> : <span className="pg-rs" aria-hidden="true">R$</span>}{pg.rotulo}</span>}</td>
                      <td><span className={`pill forte ${st.tom}`}>{st.rotulo}</span></td>
                      <td className="t-right">
                        <button
                          type="button"
                          className="icon-btn btn-editar"
                          onClick={(e) => {
                            e.stopPropagation();
                            abrirDetalhe(a.id);
                          }}
                          aria-label={`Editar agendamento de ${c.nome}`}
                          title="Editar"
                        >
                          <Icon name="edit" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9}>
                    <div className="empty">
                      <Icon name="search" />
                      <span>Nenhum agendamento com esses filtros.</span>
                      {filtrando && (
                        <button type="button" className="btn btn-soft btn-sm" onClick={limpar}>
                          Limpar filtros
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {linhas.length > limite && (
          <div className="more">
            <button className="btn btn-ghost btn-sm" onClick={() => setLimite((l) => l + POR_PAGINA)}>
              Mostrar mais ({linhas.length - limite} restantes)
            </button>
          </div>
        )}
      </section>
    </>
  );
}
