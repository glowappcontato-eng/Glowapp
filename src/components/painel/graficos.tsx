"use client";

import { useState } from "react";

// Gráficos leves em HTML/CSS: uma série por gráfico, rótulos visíveis e dica ao passar o mouse.

export const PERIODOS = [
  { dias: 7, rotulo: "7 dias" },
  { dias: 30, rotulo: "30 dias" },
  { dias: 60, rotulo: "60 dias" },
] as const;

export function SeletorPeriodo({ dias, onChange }: { dias: number; onChange: (d: number) => void }) {
  return (
    <div className="seg" role="group" aria-label="Período">
      {PERIODOS.map((p) => (
        <button key={p.dias} aria-pressed={dias === p.dias} onClick={() => onChange(p.dias)}>
          Últimos {p.rotulo}
        </button>
      ))}
    </div>
  );
}

/** Variação em relação ao período anterior. */
export function Variacao({ atual, anterior, inverter = false }: { atual: number; anterior: number; inverter?: boolean }) {
  if (!anterior) return <span className="d">sem período anterior para comparar</span>;
  const pct = Math.round(((atual - anterior) / anterior) * 100);
  const bom = inverter ? pct <= 0 : pct >= 0;
  return (
    <span className="d">
      <b className={bom ? "" : "down"}>
        {pct >= 0 ? "▲" : "▼"} {Math.abs(pct)}%
      </b>{" "}
      vs. período anterior
    </span>
  );
}

/** Escala "redonda" para o eixo: 1, 2, 2,5 ou 5 × 10ⁿ. */
function teto(max: number) {
  if (max <= 0) return 1;
  const pot = 10 ** Math.floor(Math.log10(max));
  const passo = [1, 2, 2.5, 5, 10].find((m) => m * pot >= max)!;
  return passo * pot;
}

export interface Coluna {
  rotulo: string;
  valor: number;
}

export function GraficoColunas({
  dados,
  formatar,
  descricao,
  altura = 180,
  cor,
}: {
  dados: Coluna[];
  formatar: (v: number) => string;
  descricao: string;
  altura?: number;
  /** Cor das colunas (padrão: rosa da marca). */
  cor?: string;
}) {
  const [foco, setFoco] = useState<number | null>(null);
  const max = teto(Math.max(0, ...dados.map((d) => d.valor)));
  const linhas = [0, 0.5, 1];
  const meio = Math.floor((dados.length - 1) / 2);

  return (
    <div className="cols" role="img" aria-label={descricao}>
      <div className="cols-axis" style={{ height: altura }} aria-hidden="true">
        {linhas.map((l) => (
          <span key={l} className="num" style={{ bottom: `${l * 100}%` }}>
            {formatar(max * l).replace(/,00$/, "")}
          </span>
        ))}
      </div>
      <div className="cols-plot" style={{ height: altura }} onMouseLeave={() => setFoco(null)}>
        {linhas.slice(1).map((l) => (
          <span key={l} className="cols-grid" style={{ bottom: `${l * 100}%` }} aria-hidden="true" />
        ))}
        {dados.map((d, i) => (
          <button
            key={i}
            type="button"
            className={`col-hit ${d.valor ? "" : "zero"}`}
            onMouseEnter={() => setFoco(i)}
            onFocus={() => setFoco(i)}
            onBlur={() => setFoco(null)}
            aria-label={`${d.rotulo}: ${formatar(d.valor)}`}
          >
            <i style={{ height: `${(d.valor / max) * 100}%`, background: cor }} />
          </button>
        ))}
        {foco !== null && (
          <span
            className="tip"
            style={{ left: `${((foco + 0.5) / dados.length) * 100}%`, top: `${(1 - dados[foco].valor / max) * 100}%` }}
          >
            <b className="num">{formatar(dados[foco].valor)}</b>
            {dados[foco].rotulo}
          </span>
        )}
      </div>
      <div className="cols-x num" aria-hidden="true">
        <span>{dados[0]?.rotulo}</span>
        {dados.length > 2 && <span>{dados[meio].rotulo}</span>}
        <span>{dados[dados.length - 1]?.rotulo}</span>
      </div>
    </div>
  );
}

export interface Barra {
  id: string;
  rotulo: string;
  valor: number;
  cor?: string;
  extra?: string;
}

export function BarrasHorizontais({
  itens,
  formatar,
  vazio = "Sem dados no período.",
}: {
  itens: Barra[];
  formatar: (v: number) => string;
  vazio?: string;
}) {
  const max = Math.max(0, ...itens.map((i) => i.valor));
  if (!itens.length || !max) return <p className="hint">{vazio}</p>;
  return (
    <ul className="hbars">
      {itens.map((i) => (
        <li key={i.id} className="hbar">
          <span className="lbl">
            {i.cor && <i className="dot" style={{ background: i.cor }} />}
            <span>{i.rotulo}</span>
          </span>
          <span className="val num">
            {formatar(i.valor)}
            {i.extra && <small>{i.extra}</small>}
          </span>
          <span className="track" aria-hidden="true">
            <i style={{ width: `${(i.valor / max) * 100}%`, background: i.cor }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const NIVEIS = [0, 0.25, 0.5, 0.75, 1];
const corCalor = (t: number) =>
  t <= 0 ? "var(--surface-2)" : `color-mix(in srgb, var(--primary) ${Math.round(14 + t * 76)}%, var(--surface))`;

export function MapaCalor({
  linhas,
  colunas,
  valores,
  formatar,
  descricao,
}: {
  linhas: string[];
  colunas: string[];
  valores: number[][];
  formatar: (v: number) => string;
  descricao: string;
}) {
  const [foco, setFoco] = useState<[number, number] | null>(null);
  const max = Math.max(1, ...valores.flat());
  return (
    <div>
      <div className="heat relative" style={{ "--n": colunas.length } as React.CSSProperties} role="img" aria-label={descricao} onMouseLeave={() => setFoco(null)}>
        <span />
        {colunas.map((c) => (
          <span key={c} className="hx num">{c}</span>
        ))}
        {linhas.map((l, r) => (
          <div key={l} className="contents">
            <span>{l}</span>
            {colunas.map((c, k) => (
              <button
                key={c}
                type="button"
                className="cell"
                style={{ background: corCalor(valores[r][k] / max) }}
                onMouseEnter={() => setFoco([r, k])}
                onFocus={() => setFoco([r, k])}
                onBlur={() => setFoco(null)}
                aria-label={`${l} às ${c}h: ${formatar(valores[r][k])}`}
              />
            ))}
          </div>
        ))}
        {foco && (
          <span
            className="tip"
            style={{
              left: `calc(34px + (100% - 34px) * ${(foco[1] + 0.5) / colunas.length})`,
              top: 20 + foco[0] * 29, // cabeçalho + (célula de 26px + 3px de espaço) por linha
            }}
          >
            <b className="num">{formatar(valores[foco[0]][foco[1]])}</b>
            {linhas[foco[0]]} · {colunas[foco[1]]}h
          </span>
        )}
      </div>
      <div className="heat-legend" aria-hidden="true">
        Menos
        {NIVEIS.map((n) => (
          <i key={n} style={{ background: corCalor(n) }} />
        ))}
        Mais
      </div>
    </div>
  );
}
