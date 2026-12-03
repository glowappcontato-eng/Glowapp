"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { BarrasHorizontais, GraficoColunas, MapaCalor } from "@/components/painel/graficos";
import { usePainel } from "@/components/painel/painel-context";
import { Exportar, FaixaDatas, Metrica, Taxa, faixaAnterior, rotuloFaixa, tamanhoFaixa, type Faixa } from "@/components/painel/relatorio";
import { AvatarPro } from "@/app/(painel)/profissionais/profissionais";
import { indiceSemana } from "@/lib/config";
import { brl, inicioDoDia, ocupaHorario, paraMin, somarDias, type Agendamento } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

const DIAS_SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const HORAS = Array.from({ length: 11 }, (_, i) => 8 + i);
const vezes = (n: number) => `${n} ${n === 1 ? "atendimento" : "atendimentos"}`;
const pct = (v: number) => `${Math.round(v * 100)}%`;
const somar = <T,>(l: T[], f: (x: T) => number) => l.reduce((t, x) => t + f(x), 0);

export function RelatorioOperacional() {
  const agora = useAgora();
  const { agendamentos, profissionais, servicos, config, servicoDe, tomDe, duracaoDe, precoDe, profissionalDe } = usePainel();
  const [faixa, setFaixa] = useState<Faixa>({ de: -29, ate: 0 });
  const [pro, setPro] = useState("");
  const [svc, setSvc] = useState("");

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const equipe = profissionais.filter((p) => !p.excluido && (p.ativo || p.id === pro));
  const escopo = pro ? equipe.filter((p) => p.id === pro) : equipe.filter((p) => p.ativo);
  const filtrados = agendamentos.filter((a) => (!pro || a.pro === pro) && (!svc || a.svc === svc));

  // Minutos de expediente do estúdio num período (soma das faixas de cada dia aberto).
  const expediente = (f: Faixa) => {
    let m = 0;
    for (let d = f.de; d <= f.ate; d++) {
      const h = config.horarios[indiceSemana(somarDias(hoje, d))];
      if (h.aberto) for (const x of h.faixas) m += Math.max(0, paraMin(x.fim) - paraMin(x.ini));
    }
    return m;
  };
  const comissaoDe = (a: Agendamento) =>
    (precoDe(a) * (config.comissao === "servico" ? servicoDe(a.svc).comissao : (profissionais.find((p) => p.id === a.pro)?.comissao ?? 0))) / 100;

  // Todos os números de um período, para mostrar e para comparar com o anterior.
  function numeros(f: Faixa) {
    const lista = filtrados.filter((a) => a.d >= f.de && a.d <= f.ate);
    const concluidos = lista.filter((a) => a.st === "concluido");
    const cancelados = lista.filter((a) => a.st === "cancelado").length;
    const ausentes = lista.filter((a) => a.st === "faltou").length;
    const usado = somar(lista.filter(ocupaHorario), duracaoDe);
    const capacidade = expediente(f) * Math.max(1, escopo.length);
    // Retorno: das clientes atendidas no período, quantas já tinham sido atendidas antes.
    const atendidas = [...new Set(concluidos.map((a) => a.cli))];
    const voltaram = atendidas.filter((cli) => agendamentos.some((a) => a.cli === cli && a.st === "concluido" && a.d < f.de)).length;
    // Pagamentos que entraram no período (pela data do pagamento).
    const recebidos = somar(filtrados, (a) =>
      a.pagamentos ? somar(a.pagamentos.filter((p) => p.d >= f.de && p.d <= f.ate), (p) => p.valor) : a.pg && a.d >= f.de && a.d <= f.ate ? precoDe(a) : 0,
    );
    const valor = somar(concluidos, precoDe);
    return {
      lista,
      concluidos,
      total: lista.length,
      cancelados,
      ausentes,
      ocupacao: capacidade ? Math.min(1, usado / capacidade) : 0,
      cancelamento: lista.length ? cancelados / lista.length : 0,
      retorno: atendidas.length ? voltaram / atendidas.length : 0,
      atendidas: atendidas.length,
      voltaram,
      valor,
      recebidos,
      ticket: concluidos.length ? valor / concluidos.length : 0,
    };
  }
  const n = numeros(faixa);
  const a = numeros(faixaAnterior(faixa));
  const cmp = (k: "total" | "valor" | "recebidos" | "ticket" | "ocupacao" | "retorno", inverter = false) => ({ atual: n[k], anterior: a[k], inverter });
  const cmpN = (atual: number, anterior: number, inverter = false) => ({ atual, anterior, inverter });

  const dias = tamanhoFaixa(faixa);
  const porDia = Array.from({ length: dias }, (_, i) => {
    const d = faixa.de + i;
    return { rotulo: somarDias(hoje, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), valor: n.concluidos.filter((x) => x.d === d).length };
  });
  const porServico = new Map<string, number>();
  for (const x of n.concluidos) porServico.set(x.svc, (porServico.get(x.svc) ?? 0) + 1);
  const topServicos = [...porServico]
    .sort((x, y) => y[1] - x[1])
    .slice(0, 6)
    .map(([id, q]) => ({ id, rotulo: servicoDe(id).nome, valor: q, cor: tomDe(id).cor, extra: pct(q / n.concluidos.length) }));
  const calor = DIAS_SEMANA.map(() => HORAS.map(() => 0));
  for (const x of n.concluidos) {
    const coluna = Math.floor(paraMin(x.ini) / 60) - HORAS[0];
    if (coluna >= 0 && coluna < HORAS.length) calor[indiceSemana(somarDias(hoje, x.d))][coluna]++;
  }
  const linhasCalor = config.horarios[6].aberto ? DIAS_SEMANA : DIAS_SEMANA.slice(0, 6);

  // Uma linha por profissional, com o mesmo filtro de serviço.
  const porPro = escopo.map((p) => {
    const lista = n.lista.filter((x) => x.pro === p.id);
    const feitos = lista.filter((x) => x.st === "concluido");
    const usado = somar(lista.filter(ocupaHorario), duracaoDe);
    const cap = expediente(faixa);
    return { p, total: lista.length, feitos: feitos.length, receita: somar(feitos, precoDe), comissao: somar(feitos, comissaoDe), ocupacao: cap ? Math.min(1, usado / cap) : 0 };
  });
  const filtroTexto = [rotuloFaixa(hoje, faixa), pro && profissionalDe(pro).nome, svc && servicoDe(svc).nome].filter(Boolean).join(" · ");

  const exportar = () => ({
    arquivo: `relatorio-operacional-${new Date().toISOString().slice(0, 10)}`,
    titulo: "Relatório operacional",
    subtitulo: filtroTexto,
    resumo: [
      ["Agendamentos", String(n.total)],
      ["Concluídos", String(n.concluidos.length)],
      ["Cancelados", String(n.cancelados)],
      ["Faltas", String(n.ausentes)],
      ["Taxa de ocupação", pct(n.ocupacao)],
      ["Taxa de cancelamento", pct(n.cancelamento)],
      ["Taxa de retorno", pct(n.retorno)],
      ["Ticket médio", brl(n.ticket)],
      ["Concluídos (valor)", brl(n.valor)],
      ["Pagamentos recebidos", brl(n.recebidos)],
    ] as [string, string][],
    colunas: ["Profissional", "Agendamentos", "Concluídos", "Ocupação", "Receita total", "Comissão"],
    linhas: porPro.map((x) => [x.p.nome, x.total, x.feitos, pct(x.ocupacao), { moeda: x.receita }, { moeda: x.comissao }]),
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Relatório operacional</h1>
          <p>Como a agenda foi usada · {filtroTexto.toLowerCase()}</p>
        </div>
        <Exportar dados={exportar} />
      </div>

      <div className="filtros-barra solta">
        <FaixaDatas hoje={hoje} valor={faixa} onChange={(f) => f && setFaixa(f)} />
        <label className="sel-filtro">
          <Icon name="user" />
          <span className="sr-only">Profissional</span>
          <select value={pro} onChange={(e) => setPro(e.target.value)}>
            <option value="">Todas as profissionais</option>
            {profissionais.filter((p) => !p.excluido).map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </label>
        <label className="sel-filtro">
          <Icon name="bottle" />
          <span className="sr-only">Serviço</span>
          <select value={svc} onChange={(e) => setSvc(e.target.value)}>
            <option value="">Todos os serviços</option>
            {servicos.filter((s) => !s.excluido).map((s) => (
              <option key={s.id} value={s.id}>{s.nome}</option>
            ))}
          </select>
        </label>
      </div>

      <h2 className="rel-grupo"><Icon name="calendar" /> Agenda</h2>
      <section className="mts mts-4">
        <Metrica icone="calendar" tom="rosa" rotulo="Agendamentos" valor={n.total} comparar={cmp("total")} destaque />
        <Metrica icone="calCheck" tom="verde" rotulo="Concluídos" valor={n.concluidos.length} comparar={cmpN(n.concluidos.length, a.concluidos.length)} />
        <Metrica icone="calX" tom="vermelho" rotulo="Cancelados" valor={n.cancelados} comparar={cmpN(n.cancelados, a.cancelados, true)} />
        <Metrica icone="userX" tom="vermelho" rotulo="Faltas" valor={n.ausentes} comparar={cmpN(n.ausentes, a.ausentes, true)} ajuda="Clientes que não vieram e não avisaram." />
      </section>

      <h2 className="rel-grupo"><Icon name="pie" /> Taxas</h2>
      <section className="mts mts-3">
        <Taxa
          rotulo="Taxa de ocupação"
          valor={n.ocupacao}
          tom="lilas"
          detalhe="Tempo agendado ÷ horário de funcionamento"
          comparar={cmp("ocupacao")}
          ajuda="Quanto do horário de funcionamento ficou ocupado com atendimentos (sem contar cancelados e faltas)."
        />
        <Taxa
          rotulo="Taxa de cancelamento"
          valor={n.cancelamento}
          tom="vermelho"
          detalhe={`${n.cancelados} de ${n.total} agendamentos`}
          comparar={cmpN(n.cancelamento, a.cancelamento, true)}
        />
        <Taxa
          rotulo="Taxa de retorno"
          valor={n.retorno}
          tom="verde"
          detalhe={`${n.voltaram} de ${n.atendidas} clientes já tinham vindo antes`}
          comparar={cmp("retorno")}
          ajuda="Das clientes atendidas no período, quantas já tinham sido atendidas antes dele."
        />
      </section>

      <h2 className="rel-grupo"><Icon name="money" /> Valores</h2>
      <section className="mts mts-3">
        <Metrica icone="calCheck" tom="rosa" rotulo="Agendamentos concluídos" valor={brl(n.valor)} detalhe={`${n.concluidos.length} atendimentos`} comparar={cmp("valor")} destaque />
        <Metrica
          icone="wallet"
          tom="verde"
          rotulo="Pagamentos recebidos"
          valor={brl(n.recebidos)}
          comparar={cmp("recebidos")}
          ajuda="Valores que entraram no período, pela data em que foram recebidos (inclui sinais de agendamentos futuros)."
        />
        <Metrica icone="tag" tom="azul" rotulo="Ticket médio" valor={brl(n.ticket)} detalhe="Valor médio por atendimento" comparar={cmp("ticket")} />
      </section>

      <section className="card rel-card">
        <div className="card-head">
          <span className="chip-ico"><Icon name="chart" /></span>
          <h2>Atendimentos por dia</h2>
          <span className="right hint num">Média de {(n.concluidos.length / dias).toFixed(1).replace(".", ",")} por dia</span>
        </div>
        <div className="chart-body">
          <GraficoColunas dados={porDia} formatar={(v) => String(Math.round(v))} descricao="Atendimentos concluídos por dia no período" />
        </div>
      </section>

      <div className="chart-grid">
        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico"><Icon name="award" /></span>
            <h2>Serviços mais realizados</h2>
          </div>
          <div className="chart-body">
            <BarrasHorizontais itens={topServicos} formatar={(v) => String(v)} />
          </div>
        </section>
        <section className="card rel-card">
          <div className="card-head">
            <span className="chip-ico"><Icon name="clock" /></span>
            <h2>Horários de pico</h2>
          </div>
          <div className="chart-body overflow-x-auto">
            <div className="min-w-[420px]">
              <MapaCalor
                linhas={linhasCalor}
                colunas={HORAS.map((h) => String(h).padStart(2, "0"))}
                valores={calor.slice(0, linhasCalor.length)}
                formatar={vezes}
                descricao="Atendimentos por dia da semana e hora de início"
              />
            </div>
          </div>
        </section>
      </div>

      <section className="card rel-card overflow-hidden">
        <div className="card-head">
          <span className="chip-ico"><Icon name="users" /></span>
          <h2>Profissionais</h2>
          <span className="right hint">{svc ? `Só ${servicoDe(svc).nome}` : "Todos os serviços"}</span>
        </div>
        <div className="table-wrap">
          <table className="tab-pros">
            <thead>
              <tr>
                <th>Profissional</th>
                <th className="t-right">Agendamentos</th>
                <th className="t-right">Concluídos</th>
                <th>Ocupação</th>
                <th className="t-right">Receita total</th>
                <th className="t-right">Comissão</th>
                <th><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {porPro.map((x) => (
                <tr key={x.p.id}>
                  <td>
                    <span className="pro-cel">
                      <AvatarPro p={x.p} className="av-sm" />
                      <b>{x.p.nome}</b>
                    </span>
                  </td>
                  <td className="t-right num"><b>{x.total}</b></td>
                  <td className="t-right num">{x.feitos}</td>
                  <td>
                    <span className="ocup">
                      <span className="ocup-barra" aria-hidden="true"><i style={{ width: pct(x.ocupacao) }} /></span>
                      <span className="num">{pct(x.ocupacao)}</span>
                    </span>
                  </td>
                  <td className="t-right num money-in"><b>{brl(x.receita)}</b></td>
                  <td className="t-right num">{x.comissao ? brl(x.comissao) : <span className="muted">—</span>}</td>
                  <td className="t-right">
                    <Link
                      className="btn btn-soft btn-sm"
                      href={`/agendamentos?pro=${x.p.id}&de=${faixa.de}&ate=${faixa.ate}${svc ? `&svc=${svc}` : ""}`}
                    >
                      <Icon name="list" /> <span className="so-pc">Ver agendamentos</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
            {porPro.length > 1 && (
              <tfoot>
                <tr>
                  <td><b>Total</b></td>
                  <td className="t-right num"><b>{somar(porPro, (x) => x.total)}</b></td>
                  <td className="t-right num"><b>{somar(porPro, (x) => x.feitos)}</b></td>
                  <td />
                  <td className="t-right num money-in"><b>{brl(somar(porPro, (x) => x.receita))}</b></td>
                  <td className="t-right num"><b>{brl(somar(porPro, (x) => x.comissao))}</b></td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    </>
  );
}
