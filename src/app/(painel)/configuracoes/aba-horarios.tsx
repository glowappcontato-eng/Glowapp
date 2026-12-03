"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Interruptor } from "@/components/painel/gaveta";
import { resumoDia, type DiaSemana } from "@/lib/config";
import { paraMin } from "@/lib/dados";
import { Secao, type AbaProps } from "./partes";

const dataCurta = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "—");

export function AbaHorarios({ r, set, avisar }: AbaProps & { avisar: (m: string) => void }) {
  const [editando, setEditando] = useState<number | null>(0);
  const [nova, setNova] = useState({ ini: "", fim: "", motivo: "" });
  const [erroData, setErroData] = useState("");

  const mudarDia = (i: number, parcial: Partial<DiaSemana>) =>
    set({ horarios: r.horarios.map((d, k) => (k === i ? { ...d, ...parcial } : d)) });

  function mudarFaixa(i: number, f: number, campo: "ini" | "fim", valor: string) {
    mudarDia(i, { faixas: r.horarios[i].faixas.map((x, k) => (k === f ? { ...x, [campo]: valor } : x)) });
  }

  function adicionarFaixa(i: number) {
    const faixas = r.horarios[i].faixas;
    const ultimo = faixas[faixas.length - 1];
    const ini = ultimo ? Math.min(paraMin(ultimo.fim) + 60, 22 * 60) : 8 * 60;
    const hora = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    mudarDia(i, { faixas: [...faixas, { ini: hora(ini), fim: hora(Math.min(ini + 120, 23 * 60 + 30)) }] });
  }

  function copiarParaOutros(i: number) {
    const origem = r.horarios[i];
    set({ horarios: r.horarios.map((d, k) => (k === i || !d.aberto ? d : { ...d, faixas: origem.faixas.map((f) => ({ ...f })) })) });
    avisar(`Horários de ${origem.dia.toLowerCase()} copiados para os outros dias abertos.`);
  }

  function adicionarData(e: React.FormEvent) {
    e.preventDefault();
    if (!nova.ini) return setErroData("Escolha a data de início.");
    if (nova.fim && nova.fim < nova.ini) return setErroData("A data de término vem depois do início.");
    set({
      datasBloqueadas: [
        ...r.datasBloqueadas,
        { id: `blq-${Date.now().toString(36)}`, ini: nova.ini, fim: nova.fim || nova.ini, motivo: nova.motivo.trim() || "Fechado" },
      ].sort((a, b) => a.ini.localeCompare(b.ini)),
    });
    setNova({ ini: "", fim: "", motivo: "" });
    setErroData("");
  }

  return (
    <>
      <Secao
        titulo="Horários de funcionamento"
        icone="clock"
        descricao="Os horários livres da página de agendamento seguem estes dias. Use mais de uma faixa para deixar o almoço de fora."
      >
        <ul className="days-list">
          {r.horarios.map((d, i) => {
            const invalida = d.faixas.some((f) => paraMin(f.fim) <= paraMin(f.ini));
            return (
              <li key={d.dia} className={`day-row ${d.aberto ? "" : "off"}`}>
                <div className="day-top">
                  <Interruptor checked={d.aberto} onChange={(v) => mudarDia(i, { aberto: v, faixas: d.faixas.length ? d.faixas : [{ ini: "08:00", fim: "18:00" }] })}>
                    {d.dia}
                  </Interruptor>
                  <span className="num muted">{resumoDia(d)}</span>
                  {d.aberto && (
                    <button type="button" className="icon-btn sm" aria-label={`Editar ${d.dia}`} aria-expanded={editando === i} onClick={() => setEditando(editando === i ? null : i)}>
                      <Icon name="edit" />
                    </button>
                  )}
                </div>
                {d.aberto && editando === i && (
                  <div className="day-edit">
                    {d.faixas.map((f, k) => (
                      <div key={k} className="faixa">
                        <input type="time" value={f.ini} onChange={(e) => mudarFaixa(i, k, "ini", e.target.value)} aria-label={`${d.dia}, faixa ${k + 1}: início`} />
                        <span className="muted">às</span>
                        <input type="time" value={f.fim} onChange={(e) => mudarFaixa(i, k, "fim", e.target.value)} aria-label={`${d.dia}, faixa ${k + 1}: fim`} />
                        {d.faixas.length > 1 && (
                          <button type="button" className="icon-btn sm" aria-label="Remover faixa" onClick={() => mudarDia(i, { faixas: d.faixas.filter((_, x) => x !== k) })}>
                            <Icon name="trash" />
                          </button>
                        )}
                      </div>
                    ))}
                    {invalida && <span className="err">O fim de cada faixa precisa ser depois do início.</span>}
                    <div className="day-actions">
                      <button type="button" className="link" onClick={() => adicionarFaixa(i)}>
                        <Icon name="plus" /> Adicionar faixa
                      </button>
                      <button type="button" className="link muted-link" onClick={() => copiarParaOutros(i)}>
                        <Icon name="copy" /> Copiar para outros dias
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Secao>

      <Secao
        titulo="Datas bloqueadas"
        icone="calX"
        descricao="Feriados, férias ou cursos: nesses dias a página de agendamento não oferece horários."
      >
        <form className="block-form" onSubmit={adicionarData} noValidate>
          <div className="field">
            <label htmlFor="b-ini">Data de início</label>
            <input className="input" id="b-ini" type="date" value={nova.ini} onChange={(e) => setNova({ ...nova, ini: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="b-fim">Data de término</label>
            <input className="input" id="b-fim" type="date" value={nova.fim} min={nova.ini || undefined} onChange={(e) => setNova({ ...nova, fim: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="b-motivo">Motivo</label>
            <input className="input" id="b-motivo" value={nova.motivo} onChange={(e) => setNova({ ...nova, motivo: e.target.value })} placeholder="Ex.: Feriado de Natal" />
          </div>
          <button type="submit" className="btn btn-soft">
            <Icon name="plus" /> Adicionar data
          </button>
        </form>
        {erroData && <span className="err">{erroData}</span>}

        <div className="table-wrap bordered">
          <table>
            <thead>
              <tr>
                <th>Início</th>
                <th>Término</th>
                <th>Motivo</th>
                <th className="t-right">Opções</th>
              </tr>
            </thead>
            <tbody>
              {r.datasBloqueadas.length ? (
                r.datasBloqueadas.map((b) => (
                  <tr key={b.id}>
                    <td className="num">{dataCurta(b.ini)}</td>
                    <td className="num">{dataCurta(b.fim)}</td>
                    <td>{b.motivo}</td>
                    <td className="t-right">
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => set({ datasBloqueadas: r.datasBloqueadas.filter((x) => x.id !== b.id) })}
                      >
                        <Icon name="trash" /> Remover
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>
                    <div className="empty">
                      <Icon name="calX" />
                      <span>Nenhuma data bloqueada.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Secao>
    </>
  );
}
