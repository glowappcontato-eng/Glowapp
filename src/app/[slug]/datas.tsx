"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { capitalizar, somarDias } from "@/lib/dados";

const SEMANA = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/** Cor da disponibilidade: verde com mais de 10 vagas, amarelo de 6 a 10, vermelho de 1 a 5. */
export const nivelVagas = (n: number) => (n > 10 ? "alta" : n > 5 ? "media" : n > 0 ? "baixa" : "");
const rotuloVagas = (n: number) => (n ? `${n} ${n === 1 ? "horário livre" : "horários livres"}` : "sem horários");
const nomeMes = (d: Date) => capitalizar(d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }));

/**
 * Cabeçalho do passo "Escolha o dia e o horário": título com botão de calendário e setas,
 * o mês embaixo, e a faixa de dias (arrasta com o mouse ou o dedo, sem barra de rolagem).
 * `vagas[d]` é a quantidade de horários livres no dia d (null = fechado).
 */
export function SeletorDia({
  hoje,
  dia,
  vagas,
  onDia,
  voltar,
}: {
  hoje: Date;
  dia: number;
  vagas: (number | null)[];
  onDia: (d: number) => void;
  voltar: React.ReactNode;
}) {
  const faixa = useRef<HTMLDivElement>(null);
  const [calendario, setCalendario] = useState(false);
  const [primeiro, setPrimeiro] = useState(0);
  const [pontas, setPontas] = useState({ ini: true, fim: false });
  const arrasto = useRef<{ x: number; scroll: number; moveu: boolean } | null>(null);

  // Leva o dia escolhido para dentro da faixa (ex.: escolhido no calendário).
  useEffect(() => {
    if (calendario) return;
    const f = faixa.current;
    const el = f?.children[dia] as HTMLElement | undefined;
    if (!f || !el) return;
    if (el.offsetLeft < f.scrollLeft || el.offsetLeft + el.offsetWidth > f.scrollLeft + f.clientWidth)
      f.scrollTo({ left: el.offsetLeft - f.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [dia, calendario]);

  function aoRolar() {
    const f = faixa.current;
    if (!f) return;
    const cartoes = Array.from(f.children) as HTMLElement[];
    const i = cartoes.findIndex((c) => c.offsetLeft + c.offsetWidth * 0.6 >= f.scrollLeft);
    if (i >= 0 && i !== primeiro) setPrimeiro(i);
    const ini = f.scrollLeft <= 2;
    const fim = f.scrollLeft + f.clientWidth >= f.scrollWidth - 2;
    if (ini !== pontas.ini || fim !== pontas.fim) setPontas({ ini, fim });
  }
  const passar = (dir: 1 | -1) => {
    const f = faixa.current;
    f?.scrollBy({ left: dir * f.clientWidth * 0.8, behavior: "smooth" });
  };

  // Arrastar com o mouse (no celular o dedo já rola sozinho).
  function aoPressionar(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !faixa.current) return;
    arrasto.current = { x: e.clientX, scroll: faixa.current.scrollLeft, moveu: false };
  }
  function aoMover(e: React.PointerEvent) {
    const a = arrasto.current;
    const f = faixa.current;
    if (!a || !f) return;
    const dx = e.clientX - a.x;
    if (Math.abs(dx) > 5) {
      a.moveu = true;
      f.classList.add("arrastando");
    }
    if (a.moveu) f.scrollLeft = a.scroll - dx;
  }
  function aoSoltar() {
    faixa.current?.classList.remove("arrastando");
    // O clique que termina um arrasto não escolhe dia.
    setTimeout(() => (arrasto.current = null), 0);
  }

  return (
    <>
      <div className="pub-step-head dt-head">
        {voltar}
        <div className="dt-tit">
          <h2>Escolha o dia e o horário</h2>
          <button
            type="button"
            className={`dt-cal-btn ${calendario ? "on" : ""}`}
            onClick={() => {
              // A faixa volta do zero ao reaparecer; o efeito acima leva até o dia escolhido.
              setPrimeiro(0);
              setPontas({ ini: true, fim: false });
              setCalendario((v) => !v);
            }}
            aria-expanded={calendario}
            aria-label={calendario ? "Voltar para a faixa de dias" : "Ver o mês inteiro"}
          >
            <Icon name="calendar" />
            <Icon name="chevDown" className="dt-cal-seta" />
          </button>
          {!calendario && (
          <div className="dt-setas">
            <button type="button" onClick={() => passar(-1)} disabled={pontas.ini} aria-label="Dias anteriores">
              <Icon name="chevLeft" />
            </button>
            <button type="button" onClick={() => passar(1)} disabled={pontas.fim} aria-label="Próximos dias">
              <Icon name="chevRight" />
            </button>
          </div>
          )}
        </div>
        {!calendario && <p className="dt-mes">{nomeMes(somarDias(hoje, primeiro))}</p>}
      </div>

      {/* Um modo ou o outro: o mês inteiro no calendário, ou a faixa de dias que arrasta. */}
      {calendario ? (
        <Calendario hoje={hoje} dia={dia} vagas={vagas} onDia={onDia} />
      ) : (
      <div
        ref={faixa}
        className="dt-faixa"
        role="group"
        aria-label="Dias"
        onScroll={aoRolar}
        onPointerDown={aoPressionar}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerLeave={aoSoltar}
        onClickCapture={(e) => {
          if (arrasto.current?.moveu) e.stopPropagation();
        }}
      >
        {vagas.map((n, d) => {
          const data = somarDias(hoje, d);
          const fechado = n === null || n === 0;
          return (
            <button
              key={d}
              type="button"
              className={`dt-dia ${dia === d ? "on" : ""}`}
              disabled={fechado}
              aria-pressed={dia === d}
              onClick={() => onDia(d)}
              aria-label={`${data.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}: ${n === null ? "fechado" : rotuloVagas(n)}`}
            >
              <small>{d === 0 ? "Hoje" : capitalizar(data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""))}</small>
              <b className="num">{data.getDate()}</b>
              <small>{data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</small>
              <i className={`dt-vaga ${nivelVagas(n ?? 0)}`} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      )}
    </>
  );
}

/** O mês inteiro, com a mesma cor de vagas embaixo de cada dia. */
function Calendario({ hoje, dia, vagas, onDia }: { hoje: Date; dia: number; vagas: (number | null)[]; onDia: (d: number) => void }) {
  const ultimo = somarDias(hoje, vagas.length - 1);
  const inicioMes = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
  const [mes, setMes] = useState(() => inicioMes(somarDias(hoje, dia)));
  const primeiroMes = inicioMes(hoje);
  const ultimoMes = inicioMes(ultimo);
  const deslocamento = (mes.getDay() + 6) % 7; // segunda = 0
  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const dHoje = (data: Date) => Math.round((data.getTime() - hoje.getTime()) / 86400000);
  const mudarMes = (n: number) => setMes((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <div className="dt-cal" role="dialog" aria-label="Calendário">
      <div className="dt-cal-top">
        <b>{nomeMes(mes)}</b>
        <div className="dt-setas">
          <button type="button" onClick={() => mudarMes(-1)} disabled={mes <= primeiroMes} aria-label="Mês anterior">
            <Icon name="chevLeft" />
          </button>
          <button type="button" onClick={() => mudarMes(1)} disabled={mes >= ultimoMes} aria-label="Próximo mês">
            <Icon name="chevRight" />
          </button>
        </div>
      </div>
      <div className="dt-grade">
        {SEMANA.map((s) => (
          <span key={s} className="dt-sem">{s}</span>
        ))}
        {Array.from({ length: deslocamento }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: diasNoMes }, (_, i) => {
          const data = new Date(mes.getFullYear(), mes.getMonth(), i + 1);
          const d = dHoje(data);
          const n = d >= 0 && d < vagas.length ? vagas[d] : null;
          const livre = n !== null && n > 0;
          return (
            <button
              key={i}
              type="button"
              className={`dt-cel ${d === dia ? "on" : ""} ${d === 0 ? "hoje" : ""}`}
              disabled={!livre}
              onClick={() => onDia(d)}
              aria-label={`${data.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}: ${n === null ? "indisponível" : rotuloVagas(n)}`}
            >
              <span className="num">{i + 1}</span>
              {livre && <i className={`dt-vaga ${nivelVagas(n)}`} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <p className="dt-legenda">
        <span>Disponibilidade:</span>
        <span><i className="dt-vaga alta" /> mais de 10</span>
        <span><i className="dt-vaga media" /> 6 a 10</span>
        <span><i className="dt-vaga baixa" /> 1 a 5</span>
      </p>
    </div>
  );
}
