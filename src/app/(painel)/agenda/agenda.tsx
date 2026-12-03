"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { usePainel } from "@/components/painel/painel-context";
import { bloqueioDoDia, faixasDoDia, type Faixa } from "@/lib/config";
import {
  STATUS,
  capitalizar,
  diferencaDias,
  expedienteDe,
  iniciais,
  inicioDoDia,
  paraHora,
  paraMin,
  situacaoPagamento,
  somarDias,
  type Agendamento,
  type Bloqueio,
  type Profissional,
} from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";
import { BloquearHorario, Legenda } from "./janelas";

const ALTURA_HORA = 64;
const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

type Visao = "dia" | "semana" | "mes";

/** Uma coluna da grade de horários: uma profissional (visão Dia) ou um dia (visão Semana). */
interface Coluna {
  chave: string;
  dia: number;
  pros: Profissional[];
  /** Profissional que já vem escolhida ao clicar num horário vazio. */
  proClique?: string;
  /** Horário de trabalho; vazio = fechado. */
  faixas: Faixa[];
  fechado: string | null;
}

/** Itens que se sobrepõem no tempo dividem a largura da coluna, lado a lado. */
function distribuir<T extends { ini: number; fim: number }>(itens: T[]) {
  const ordem = [...itens].sort((a, b) => a.ini - b.ini || b.fim - a.fim);
  const saida: (T & { faixa: number; faixas: number })[] = [];
  let grupo: (T & { faixa: number; faixas: number })[] = [];
  let fimGrupo = -1;
  let fins: number[] = [];
  const fechar = () => {
    grupo.forEach((x) => (x.faixas = fins.length));
    saida.push(...grupo);
    grupo = [];
    fins = [];
  };
  for (const it of ordem) {
    if (it.ini >= fimGrupo) fechar();
    let f = fins.findIndex((fim) => fim <= it.ini);
    if (f === -1) f = fins.push(it.fim) - 1;
    else fins[f] = it.fim;
    grupo.push({ ...it, faixa: f, faixas: 1 });
    fimGrupo = Math.max(fimGrupo, it.fim);
  }
  fechar();
  return saida;
}

export function Agenda({ diaInicial }: { diaInicial: number }) {
  const agora = useAgora();
  const painel = usePainel();
  const { profissionais, bloqueios, config, usuario, pode, abrirNovoAgendamento } = painel;
  const todos = painel.agendamentos;
  const agendamentos = todos.filter((a) => a.st !== "cancelado");
  // Quem só vê a própria agenda enxerga só a própria coluna.
  const ativas = profissionais.filter((p) => p.ativo && (pode.verTodos || p.id === usuario.pro));
  const [filtroPro, setFiltroPro] = useState("todas");
  const equipe = filtroPro === "todas" ? ativas : ativas.filter((p) => p.id === filtroPro);
  const [visao, setVisao] = useState<Visao>("dia");
  const [dia, setDia] = useState(diaInicial); // deslocamento em dias a partir de hoje
  const [legenda, setLegenda] = useState(false);
  const [bloquear, setBloquear] = useState<{ dia: number; pro?: string } | null>(null);

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const dataSel = somarDias(hoje, dia);
  const dataDe = (off: number) => somarDias(hoje, off);

  /* ---------- Navegação ---------- */
  function irParaMes(delta: number) {
    const primeiro = new Date(dataSel.getFullYear(), dataSel.getMonth() + delta, 1);
    const mesmoMesDeHoje = primeiro.getFullYear() === hoje.getFullYear() && primeiro.getMonth() === hoje.getMonth();
    setDia(mesmoMesDeHoje ? 0 : diferencaDias(primeiro, hoje));
  }
  const anterior = () => (visao === "semana" ? setDia(dia - 7) : irParaMes(-1));
  const proximo = () => (visao === "semana" ? setDia(dia + 7) : irParaMes(1));
  const inicioSemana = dia - dataSel.getDay();
  const nomeMes = capitalizar(dataSel.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }));
  const periodo =
    visao === "semana"
      ? `${dataDe(inicioSemana).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} – ${dataDe(inicioSemana + 6).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}`
      : nomeMes;

  /* ---------- Regras do dia ---------- */
  const motivoFechado = (off: number, faixas: Faixa[]) => {
    if (faixas.length) return null;
    const data = dataDe(off);
    return bloqueioDoDia(config, data)?.motivo ?? "Fechado neste dia";
  };
  /** O primeiro agendamento de cada cliente leva a estrela de "cliente nova". */
  const primeiro = new Map<string, Agendamento>();
  for (const a of agendamentos) {
    const atual = primeiro.get(a.cli);
    if (!atual || a.d < atual.d || (a.d === atual.d && paraMin(a.ini) < paraMin(atual.ini))) primeiro.set(a.cli, a);
  }

  /* ---------- Colunas da grade (dia e semana) ---------- */
  const colunas: Coluna[] =
    visao === "dia"
      ? equipe.map((p) => {
          const faixas = faixasDoDia(config, dataSel, expedienteDe(p));
          return { chave: p.id, dia, pros: [p], proClique: p.id, faixas, fechado: motivoFechado(dia, faixas) };
        })
      : Array.from({ length: 7 }, (_, i) => {
          const off = inicioSemana + i;
          const um = equipe.length === 1 ? equipe[0] : undefined;
          const faixas = faixasDoDia(config, dataDe(off), um && expedienteDe(um));
          return { chave: String(off), dia: off, pros: equipe, proClique: um?.id, faixas, fechado: motivoFechado(off, faixas) };
        });

  // Faixa de horas da grade: do primeiro ao último horário de funcionamento, esticando se houver
  // atendimento fora dele.
  // Usa o horário do estúdio nos dias que estão na tela (Configurações › Dias e horários).
  const minutos = [...new Set(colunas.map((c) => c.dia))].flatMap((off) => faixasDoDia(config, dataDe(off)).flatMap((f) => [paraMin(f.ini), paraMin(f.fim)]));
  if (!minutos.length) minutos.push(...config.horarios.flatMap((d) => (d.aberto ? d.faixas.flatMap((f) => [paraMin(f.ini), paraMin(f.fim)]) : [])));
  for (const c of colunas)
    for (const a of agendamentos)
      if (a.d === c.dia && c.pros.some((p) => p.id === a.pro)) minutos.push(paraMin(a.ini), paraMin(a.ini) + painel.duracaoDe(a));
  const horaIni = Math.max(0, Math.floor((minutos.length ? Math.min(...minutos) : 480) / 60));
  const horaFim = Math.min(24, Math.ceil((minutos.length ? Math.max(...minutos) : 1200) / 60));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Agenda</h1>
          <p className="num">
            {capitalizar(dataSel.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}
          </p>
        </div>
        <div className="agenda-views">
          <div className="seg" role="group" aria-label="Visualização">
            {(["dia", "semana", "mes"] as const).map((v) => (
              <button key={v} aria-pressed={visao === v} onClick={() => setVisao(v)}>
                {v === "dia" ? "Dia" : v === "semana" ? "Semana" : "Mês"}
              </button>
            ))}
          </div>
          <button className="icon-btn" onClick={() => setLegenda(true)} aria-label="O que cada cor e ícone significa" title="Legenda">
            <Icon name="info" />
          </button>
        </div>
      </div>

      <section className="card">
        <div className="agenda-toolbar">
          {pode.criarAgendamento && (
            <button className="btn btn-primary btn-sm" onClick={() => abrirNovoAgendamento(Math.max(0, dia), undefined, { pro: equipe.length === 1 ? equipe[0].id : undefined })}>
              <Icon name="plus" /> Novo agendamento
            </button>
          )}
          <button className="btn btn-ghost btn-sm" onClick={() => setBloquear({ dia: Math.max(0, dia), pro: equipe.length === 1 ? equipe[0].id : undefined })}>
            <Icon name="lock" /> Bloquear horário
          </button>
          <span className="grow" />
          {ativas.length > 1 && (
            <div className="pro-filter" role="group" aria-label="Agenda de qual profissional">
              <button aria-pressed={filtroPro === "todas"} onClick={() => setFiltroPro("todas")}>
                <span className="pf-av all"><Icon name="users" /></span>
                Todas
              </button>
              {ativas.map((p) => (
                <button key={p.id} aria-pressed={filtroPro === p.id} onClick={() => setFiltroPro(p.id)} title={p.nome}>
                  <span className="pf-av" style={{ background: p.cor }}>{iniciais(p.nome)}</span>
                  {p.nome.split(" ")[0]}
                </button>
              ))}
            </div>
          )}
          <button className="btn btn-soft btn-sm" onClick={() => setDia(0)}>
            Hoje
          </button>
        </div>

        <div className="month-row">
          <h3 className="periodo">
            <Icon name="calendar" />
            {periodo}
          </h3>
          <span className="nav">
            <button className="icon-btn" onClick={anterior} aria-label={visao === "semana" ? "Semana anterior" : "Mês anterior"}>
              <Icon name="chevLeft" />
            </button>
            <button className="icon-btn" onClick={proximo} aria-label={visao === "semana" ? "Próxima semana" : "Próximo mês"}>
              <Icon name="chevRight" />
            </button>
          </span>
        </div>

        {visao === "dia" && <FaixaDoMes dataSel={dataSel} hoje={hoje} dia={dia} onDia={setDia} equipe={equipe} agendamentos={agendamentos} />}

        {!equipe.length ? (
          <div className="empty">
            <Icon name="users" />
            <span>Nenhuma profissional ativa na agenda.</span>
          </div>
        ) : visao === "mes" ? (
          <Mes
            dataSel={dataSel}
            hoje={hoje}
            equipe={equipe}
            agendamentos={agendamentos}
            onDia={(off) => {
              setDia(off);
              setVisao("dia");
            }}
          />
        ) : (
          <Grade
            visao={visao}
            colunas={colunas}
            horaIni={horaIni}
            horaFim={horaFim}
            agora={agora}
            hoje={hoje}
            agendamentos={agendamentos}
            bloqueios={bloqueios}
            primeiro={primeiro}
            unica={visao === "dia" || equipe.length === 1}
            onDia={(off) => {
              setDia(off);
              setVisao("dia");
            }}
          />
        )}
      </section>

      {legenda && <Legenda onFechar={() => setLegenda(false)} />}
      {bloquear && <BloquearHorario inicial={bloquear} equipe={ativas} onFechar={() => setBloquear(null)} />}
    </>
  );
}

/* ---------- Fileira com todos os dias do mês (visão Dia) ---------- */
function FaixaDoMes({
  dataSel, hoje, dia, onDia, equipe, agendamentos,
}: {
  dataSel: Date;
  hoje: Date;
  dia: number;
  onDia: (off: number) => void;
  equipe: Profissional[];
  agendamentos: Agendamento[];
}) {
  const { config } = usePainel();
  const ultimo = new Date(dataSel.getFullYear(), dataSel.getMonth() + 1, 0).getDate();
  return (
    <div className="days" style={{ "--n": ultimo } as React.CSSProperties}>
      {Array.from({ length: ultimo }, (_, i) => {
        const d = new Date(dataSel.getFullYear(), dataSel.getMonth(), i + 1);
        const off = diferencaDias(d, hoje);
        const tem = agendamentos.some((a) => a.d === off && equipe.some((p) => p.id === a.pro));
        const fechado = !faixasDoDia(config, d).length;
        const sel = off === dia;
        return (
          <button
            key={i}
            className={`day ${off === 0 ? "today" : ""} ${sel ? "sel" : ""} ${fechado ? "closed" : ""}`}
            onClick={() => onDia(off)}
            aria-pressed={sel}
            aria-label={d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }) + (fechado ? ", fechado" : "")}
          >
            <small>{DIAS_SEMANA[d.getDay()]}</small>
            <b className="num">{i + 1}</b>
            <i className={`has ${tem ? "" : "none"}`} />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Grade de horários (visões Dia e Semana) ---------- */
function Grade({
  visao, colunas, horaIni, horaFim, agora, hoje, agendamentos, bloqueios, primeiro, unica, onDia,
}: {
  visao: "dia" | "semana";
  colunas: Coluna[];
  horaIni: number;
  horaFim: number;
  agora: Date;
  hoje: Date;
  agendamentos: Agendamento[];
  bloqueios: Bloqueio[];
  primeiro: Map<string, Agendamento>;
  unica: boolean;
  onDia: (off: number) => void;
}) {
  const painel = usePainel();
  const { config, pode, abrirNovoAgendamento, abrirDetalhe, abrirDialogo, removerBloqueio, avisar } = painel;
  const { servicoDe, adicionalDe, clienteDe, duracaoDe, precoDe, recebidoDe, profissionalDe } = painel;
  const [mira, setMira] = useState<{ col: string; min: number } | null>(null);
  const topo = (min: number) => ((min - horaIni * 60) / 60) * ALTURA_HORA;
  const alturaGrade = (horaFim - horaIni) * ALTURA_HORA;
  const passo = Math.min(config.intervalo, 30);
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();

  function confirmarRemover(b: Bloqueio) {
    abrirDialogo({
      tipo: "perigo",
      titulo: "Remover bloqueio?",
      texto: (
        <>
          <b>{b.motivo}</b> · {b.ini} às {b.fim}. O horário volta a ficar livre.
        </>
      ),
      ok: "Sim, remover",
      onOk: () => {
        removerBloqueio(b.id);
        avisar("Bloqueio removido.");
      },
    });
  }

  return (
    <div className="cal-scroll">
      <div className="cal" style={{ "--cols": colunas.length, "--half": `${ALTURA_HORA / 2}px` } as React.CSSProperties}>
        <div className="cal-corner" />
        {colunas.map((c) => {
          if (visao === "dia") {
            const p = c.pros[0];
            const n = agendamentos.filter((a) => a.d === c.dia && a.pro === p.id).length;
            return (
              <div key={c.chave} className="cal-head">
                <span className="av" style={{ background: p.cor }}>{p.foto ? <img src={p.foto} alt="" /> : iniciais(p.nome)}</span>
                <span>
                  {p.nome}
                  <small>{n} {n === 1 ? "atendimento" : "atendimentos"}</small>
                </span>
              </div>
            );
          }
          const data = somarDias(hoje, c.dia);
          const n = agendamentos.filter((a) => a.d === c.dia && c.pros.some((p) => p.id === a.pro)).length;
          return (
            <button key={c.chave} className={`wk-head ${c.dia === 0 ? "today" : ""}`} onClick={() => onDia(c.dia)} title="Ver o dia">
              {data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}
              <b className="num">{data.getDate()}</b>
              <small>{c.fechado ? "Fechado" : `${n} ${n === 1 ? "atend." : "atend."}`}</small>
            </button>
          );
        })}

        <div className="times-col" style={{ height: alturaGrade }}>
          {Array.from({ length: horaFim - horaIni + 1 }, (_, i) => (
            <span key={i} className="num" style={{ top: i * ALTURA_HORA }}>
              {String(horaIni + i).padStart(2, "0")}:00
            </span>
          ))}
        </div>

        {colunas.map((c) => {
          // Atendimentos e bloqueios da coluna, lado a lado quando coincidem.
          const itens = distribuir([
            ...agendamentos
              .filter((a) => a.d === c.dia && c.pros.some((p) => p.id === a.pro))
              .map((a) => ({ tipo: "a" as const, a, ini: paraMin(a.ini), fim: paraMin(a.ini) + duracaoDe(a) })),
            ...bloqueios
              .filter((b) => b.d === c.dia && c.pros.some((p) => p.id === b.pro))
              .map((b) => ({ tipo: "b" as const, b, ini: Math.max(paraMin(b.ini), horaIni * 60), fim: Math.min(paraMin(b.fim), horaFim * 60) })),
          ]);
          const ocupado = (min: number) =>
            itens.some((x) => (x.tipo === "b" || x.a.st !== "faltou") && (!c.proClique || (x.tipo === "a" ? x.a.pro : x.b.pro) === c.proClique) && min < x.fim && min + passo > x.ini);
          const noExpediente = (min: number) => c.faixas.some((f) => min >= paraMin(f.ini) && min + passo <= paraMin(f.fim));
          const podeClicar = pode.criarAgendamento && !c.fechado;
          // Sombra nos horários fora do expediente.
          const fora: [number, number][] = [];
          let cursor = horaIni * 60;
          for (const f of c.faixas) {
            if (paraMin(f.ini) > cursor) fora.push([cursor, paraMin(f.ini)]);
            cursor = Math.max(cursor, paraMin(f.fim));
          }
          if (!c.fechado && cursor < horaFim * 60) fora.push([cursor, horaFim * 60]);
          const alvo = mira?.col === c.chave ? mira.min : null;

          return (
            <div
              key={c.chave}
              className={`col ${alvo !== null ? "livre" : ""}`}
              style={{ height: alturaGrade }}
              onMouseMove={(e) => {
                if (!podeClicar || (e.target as HTMLElement).closest(".appt, .block")) return setMira(null);
                const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
                const min = horaIni * 60 + Math.floor(((y / ALTURA_HORA) * 60) / passo) * passo;
                const livre = noExpediente(min) && !ocupado(min) && (c.dia > 0 || (c.dia === 0 && min + passo > agoraMin));
                setMira(livre ? { col: c.chave, min } : null);
              }}
              onMouseLeave={() => setMira(null)}
              onClick={(e) => {
                if (alvo === null || (e.target as HTMLElement).closest(".appt, .block")) return;
                setMira(null);
                abrirNovoAgendamento(c.dia, undefined, { pro: c.proClique, hora: paraHora(alvo) });
              }}
            >
              {fora.map(([i, f]) => (
                <div key={i} className="off-hours" style={{ top: topo(i), height: topo(f) - topo(i) }} />
              ))}
              {c.fechado && (
                <div className="fechado">
                  {c.fechado}
                </div>
              )}

              {itens.map((x) => {
                const lado = { left: `calc(${(x.faixa * 100) / x.faixas}% + 4px)`, width: `calc(${100 / x.faixas}% - 8px)`, right: "auto" };
                if (x.tipo === "b") {
                  const b = x.b;
                  const diaTodo = paraMin(b.ini) <= horaIni * 60 && paraMin(b.fim) >= horaFim * 60;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className="block"
                      style={{ top: topo(x.ini) + 1, height: Math.max(22, topo(x.fim) - topo(x.ini) - 3), ...lado }}
                      onClick={() => confirmarRemover(b)}
                      title="Clique para remover o bloqueio"
                    >
                      <Icon name="lock" />
                      {diaTodo ? `Dia inteiro · ${b.motivo}` : b.motivo}
                      {!unica && ` · ${profissionalDe(b.pro).nome.split(" ")[0]}`}
                    </button>
                  );
                }
                const a = x.a;
                const s = servicoDe(a.svc);
                const st = STATUS[a.st];
                const nome = clienteDe(a.cli).nome;
                const altura = topo(x.fim) - topo(x.ini) - 3;
                const pg = situacaoPagamento(precoDe(a), recebidoDe(a));
                const nova = primeiro.get(a.cli)?.id === a.id;
                const p = profissionalDe(a.pro);
                return (
                  <button
                    key={a.id}
                    className={`appt stc-${a.st}`}
                    style={{ top: topo(x.ini) + 1, height: altura, ...lado }}
                    onClick={() => abrirDetalhe(a.id)}
                    aria-label={`${a.ini}, ${nome}, ${s.nome}, ${st.rotulo}${nova ? ", cliente nova" : ""}, ${pg.rotulo}`}
                  >
                    <span className="meta num">
                      {!unica && <i className="pro-tag" style={{ background: p.cor }}>{iniciais(p.nome)}</i>}
                      {a.ini}{x.faixas === 1 && ` – ${paraHora(x.fim)}`}
                      <span className="ai">
                        {nova && <i className="ai-i nova" title="Cliente nova"><Icon name="star" /></i>}
                        {a.origem === "link" && <i className="ai-i link" title="Agendou pelo link"><Icon name="link" /></i>}
                        {pg.tom === "paid" && <i className="ai-i pago" title="Pago">R$</i>}
                        {pg.tom === "part" && <i className="ai-i parte" title="Pago em parte">R$</i>}
                        {pg.tom === "none" && a.st !== "cancelado" && a.st !== "faltou" && <i className="ai-i naopago" title="Não pago">R$</i>}
                      </span>
                      {x.faixas === 1 && visao === "dia" && <span className="st">{st.rotulo}</span>}
                    </span>
                    <b>{nome}</b>
                    {altura > 48 && (
                      <span className="svc">
                        {s.nome}
                        {a.adds.length > 0 && ` + ${a.adds.map((id) => adicionalDe(id).nome).join(", ")}`}
                      </span>
                    )}
                  </button>
                );
              })}

              {alvo !== null && (
                <div className="hover-slot num" style={{ top: topo(alvo) + 1, height: (passo / 60) * ALTURA_HORA - 2 }}>
                  <Icon name="plus" /> {paraHora(alvo)}
                </div>
              )}
              {c.dia === 0 && agoraMin >= horaIni * 60 && agoraMin <= horaFim * 60 && (
                <div className="now" style={{ top: topo(agoraMin) }} aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Visão Mês ---------- */
function Mes({
  dataSel, hoje, equipe, agendamentos, onDia,
}: {
  dataSel: Date;
  hoje: Date;
  equipe: Profissional[];
  agendamentos: Agendamento[];
  onDia: (off: number) => void;
}) {
  const { config, clienteDe, abrirDetalhe } = usePainel();
  const primeiroDia = new Date(dataSel.getFullYear(), dataSel.getMonth(), 1);
  const ultimoDia = new Date(dataSel.getFullYear(), dataSel.getMonth() + 1, 0);
  const inicio = diferencaDias(primeiroDia, hoje) - primeiroDia.getDay();
  const semanas = Math.ceil((primeiroDia.getDay() + ultimoDia.getDate()) / 7);
  const MAX = 3;

  return (
    <div className="mes">
      <div className="mes-sem" aria-hidden="true">
        {DIAS_SEMANA.map((d) => <span key={d}>{d}</span>)}
      </div>
      <div className="mes-grid">
        {Array.from({ length: semanas * 7 }, (_, i) => {
          const off = inicio + i;
          const data = somarDias(hoje, off);
          const fora = data.getMonth() !== dataSel.getMonth();
          const fechado = !faixasDoDia(config, data).length;
          const motivo = bloqueioDoDia(config, data)?.motivo ?? "Fechado";
          const doDia = agendamentos
            .filter((a) => a.d === off && equipe.some((p) => p.id === a.pro))
            .sort((a, b) => paraMin(a.ini) - paraMin(b.ini));
          return (
            <div key={off} className={`mes-cel ${fora ? "fora" : ""} ${off === 0 ? "today" : ""}`} onClick={() => onDia(off)}>
              <button type="button" className="mes-n num" onClick={(e) => { e.stopPropagation(); onDia(off); }} aria-label={`Ver ${data.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}`}>
                {data.getDate()}
              </button>
              {fechado && <span className="mes-chip off" title={motivo}><span>{motivo}</span></span>}
              {doDia.slice(0, MAX).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`mes-chip stc-${a.st}`}
                  onClick={(e) => { e.stopPropagation(); abrirDetalhe(a.id); }}
                  title={`${a.ini} · ${clienteDe(a.cli).nome}`}
                >
                  <b className="num">{a.ini}</b> <span>{clienteDe(a.cli).nome}</span>
                </button>
              ))}
              {doDia.length > MAX && <span className="mes-mais">+{doDia.length - MAX} mais</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
