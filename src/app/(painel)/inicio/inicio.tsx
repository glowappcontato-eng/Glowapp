"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { LinkAgendamento } from "@/components/painel/link-agendamento";
import { usePainel } from "@/components/painel/painel-context";
import { STATUS, TONS, brl, capitalizar, emAberto, paraMin, type Tom } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

const TAREFAS = [
  { texto: "Dados do estúdio", feito: true, href: "/configuracoes" },
  { texto: "Adicionar uma profissional", feito: true, href: "/profissionais" },
  { texto: "Cadastrar um serviço", feito: true, href: "/servicos" },
  { texto: "Definir horário de funcionamento", feito: true, href: "/configuracoes" },
  { texto: "Conectar seu WhatsApp", feito: false, href: "/configuracoes" },
  { texto: "Divulgar seu link na bio do Instagram", feito: false, href: "/configuracoes" },
] as const;

export function Inicio() {
  const agora = useAgora();
  const { agendamentos, clientes, abrirNovoAgendamento, abrirDetalhe, usuario, pode } = usePainel();
  const { servicoDe, categoriaDe, profissionalDe, clienteDe, duracaoDe, precoDe, recebidoDe } = usePainel();
  if (!agora) return null;

  const hoje = agendamentos.filter((a) => a.d === 0 && a.st !== "cancelado").sort((a, b) => paraMin(a.ini) - paraMin(b.ini));
  const confirmados = hoje.filter((a) => emAberto(a) || a.st === "concluido").length;
  const concluidos = hoje.filter((a) => a.st === "concluido").length;
  // Quem já veio (ou ainda vai vir hoje) e ainda não pagou tudo.
  const naoPagos = hoje.filter((a) => a.st !== "cancelado" && a.st !== "faltou" && recebidoDe(a) + 0.005 < precoDe(a)).length;
  const previsto = hoje.reduce((s, a) => s + precoDe(a), 0);
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();
  const futuros = hoje.filter((a) => paraMin(a.ini) + duracaoDe(a) > agoraMin);
  const proximos = (futuros.length ? futuros : hoje).slice(0, 5);

  const porCategoria = new Map<string, { nome: string; tom: Tom; min: number }>();
  hoje.forEach((a) => {
    const c = categoriaDe(servicoDe(a.svc).cat);
    const atual = porCategoria.get(c.id) ?? { nome: c.nome, tom: c.tom, min: 0 };
    porCategoria.set(c.id, { ...atual, min: atual.min + duracaoDe(a) });
  });
  const novas = clientes.filter((c) => c.desde >= -6).length;
  const totalMin = [...porCategoria.values()].reduce((s, v) => s + v.min, 0) || 1;

  const feitas = TAREFAS.filter((t) => t.feito).length;
  const pct = Math.round((feitas / TAREFAS.length) * 100);
  const h = agora.getHours();
  const saudacao = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";

  return (
    <>
      <div className="page-head">
        <div>
          <h1>
            {saudacao}, <span className="serif-accent">{usuario.nome.split(" ")[0]}</span>
          </h1>
          <p className="num">
            {capitalizar(agora.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }))} ·{" "}
            {hoje.length} atendimentos na agenda
          </p>
        </div>
        {pode.criarAgendamento && (
          <button className="btn btn-primary" onClick={() => abrirNovoAgendamento()}>
            <Icon name="plus" /> Novo agendamento
          </button>
        )}
      </div>

      <section className="kpis" aria-label="Resumo de hoje">
        <div className="card kpi hero">
          <span className="k"><Icon name="money" /> Previsto hoje</span>
          <span className="v num">{brl(previsto)}</span>
          <span className="d">Soma dos atendimentos do dia</span>
        </div>
        <div className="card kpi">
          <span className="k"><Icon name="calCheck" /> Atendimentos</span>
          <span className="v num">{hoje.length}</span>
          <span className="d">{concluidos} concluídos · {confirmados - concluidos} a realizar</span>
        </div>
        <div className="card kpi">
          <span className="k"><Icon name="wallet" /> Não pagos</span>
          <span className="v num">{naoPagos}</span>
          <span className="d">Atendimentos de hoje sem pagamento completo</span>
        </div>
        <div className="card kpi">
          <span className="k"><Icon name="userPlus" /> Clientes novas</span>
          <span className="v num">{novas}</span>
          <span className="d">nos últimos 7 dias</span>
        </div>
      </section>

      <div className="dash-grid">
        <div className="grid min-w-0 gap-[22px]">
          <section className="card">
            <div className="card-head">
              <span className="chip-ico"><Icon name="clock" /></span>
              <h2>Próximos atendimentos</h2>
              <Link className="btn btn-ghost btn-sm right" href="/agenda">Abrir agenda</Link>
            </div>
            {proximos.length ? (
              <ul className="next-list">
                {proximos.map((a) => {
                  const s = servicoDe(a.svc);
                  const st = STATUS[a.st];
                  return (
                    <li key={a.id}>
                      <button type="button" className="next-item" onClick={() => abrirDetalhe(a.id)}>
                      <span className="time num">
                        {a.ini}
                        <small>{duracaoDe(a)} min</small>
                      </span>
                      <span className="who">
                        <b>{clienteDe(a.cli).nome}</b>
                        <span>
                          <i className="dot" style={{ background: STATUS[a.st].cor }} />
                          {s.nome} · {profissionalDe(a.pro).nome.split(" ")[0]}
                        </span>
                      </span>
                      <span className={`pill ${st.tom}`}>{st.rotulo}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="empty">
                <Icon name="calendar" />
                <span>Nenhum atendimento futuro hoje.</span>
              </div>
            )}
          </section>

          <LinkAgendamento />

          <section className="card">
            <div className="card-head">
              <span className="chip-ico"><Icon name="zap" /></span>
              <h2>Acesso rápido</h2>
            </div>
            <div className="quick">
              {pode.criarAgendamento && (
                <button onClick={() => abrirNovoAgendamento()}>
                  <span className="qi"><Icon name="plus" /></span>Novo agendamento<Icon name="chevRight" className="go" />
                </button>
              )}
              <Link href="/agenda">
                <span className="qi"><Icon name="calendar" /></span>Agenda<Icon name="chevRight" className="go" />
              </Link>
              <Link href="/agendamentos">
                <span className="qi"><Icon name="list" /></span>Todos os agendamentos<Icon name="chevRight" className="go" />
              </Link>
            </div>
          </section>
        </div>

        <div className="grid min-w-0 gap-[22px]">
          {pode.administrar && (
          <section className="card">
            <div className="card-head">
              <span className="chip-ico"><Icon name="rocket" /></span>
              <h2>Configure sua conta</h2>
              <span className="pct right num">{pct}%</span>
            </div>
            <div className="progress">
              <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Configuração da conta">
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>
            <ul className="checklist">
              {TAREFAS.map((t) => (
                <li key={t.texto} className={t.feito ? "done" : ""}>
                  <Link href={t.href}>
                    <span className="cbox">{t.feito && <Icon name="check" />}</span>
                    <span className="txt">{t.texto}</span>
                    {!t.feito && <Icon name="chevRight" className="go" />}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          )}

          <section className="card">
            <div className="card-head">
              <span className="chip-ico"><Icon name="pie" /></span>
              <h2>Seu dia por categoria</h2>
            </div>
            <div className="day-ribbon">
              <div className="ribbon" role="img" aria-label="Tempo de agenda por categoria">
                {[...porCategoria].map(([id, c]) => (
                  <i key={id} style={{ width: `${(c.min / totalMin) * 100}%`, background: TONS[c.tom].cor }} />
                ))}
              </div>
              <div className="legend">
                {[...porCategoria].map(([id, c]) => (
                  <span key={id}>
                    <i className="dot" style={{ background: TONS[c.tom].cor }} />
                    {c.nome} · {Math.round((c.min / 60) * 10) / 10}h
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
