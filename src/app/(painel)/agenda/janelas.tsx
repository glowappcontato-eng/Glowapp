"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Interruptor } from "@/components/painel/gaveta";
import { Modal } from "@/components/painel/modal";
import { usePainel } from "@/components/painel/painel-context";
import { paraIso } from "@/lib/config";
import { STATUS, diaDoIso, inicioDoDia, paraMin, type Profissional } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

/** O que cada cor e ícone da agenda quer dizer. */
export function Legenda({ onFechar }: { onFechar: () => void }) {
  return (
    <Modal titulo="Legenda da agenda" icone="info" onFechar={onFechar} largura={720}>
      <div className="legenda">
        <section>
          <h3>Cores dos atendimentos</h3>
          <ul>
            {(["agendado", "encaixe", "atendimento", "concluido", "faltou", "cancelado"] as const).map((s) => (
              <li key={s}>
                <i className={`leg-cor stc-${s}`} />
                <span>
                  {STATUS[s].rotulo}
                  {s === "encaixe" && <span className="muted"> (borda tracejada)</span>}
                  {(s === "faltou" || s === "cancelado") && <span className="muted"> (nome riscado)</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Na grade</h3>
          <ul>
            <li><i className="leg-cor bloq" />Bloqueado ou fechado</li>
            <li><i className="leg-cor" style={{ background: "var(--surface-2)", borderLeftColor: "var(--line-strong)" }} />Fora do expediente</li>
            <li><i className="leg-cor livre" />Horário livre: clique para agendar</li>
          </ul>
        </section>
        <section>
          <h3>Ícones</h3>
          <ul>
            <li><i className="ai-i nova"><Icon name="star" /></i>Cliente nova (primeiro agendamento)</li>
            <li><i className="ai-i link" style={{ color: "var(--primary-ink)" }}><Icon name="link" /></i>Agendou pelo link</li>
            <li><i className="ai-i pago">R$</i>Pago totalmente</li>
            <li><i className="ai-i parte">R$</i>Pago parcialmente</li>
            <li><i className="ai-i naopago">R$</i>Não pago</li>
          </ul>
        </section>
        <section>
          <h3>Situação</h3>
          <ul>
            {(["agendado", "encaixe", "atendimento", "concluido", "faltou", "cancelado"] as const).map((s) => (
              <li key={s}><span className={`pill ${STATUS[s].tom}`}>{STATUS[s].rotulo}</span></li>
            ))}
          </ul>
        </section>
        <p className="nota">
          A cor de cada atendimento mostra a situação dele: rosa agendado, rosa claro encaixe, azul em atendimento, verde concluído e vermelho faltou ou cancelado.
        </p>
      </div>
    </Modal>
  );
}

/** Bloqueia um horário (ou o dia inteiro) de uma profissional ou de todas. */
export function BloquearHorario({
  inicial,
  equipe,
  onFechar,
}: {
  inicial: { dia: number; pro?: string };
  equipe: Profissional[];
  onFechar: () => void;
}) {
  const agora = useAgora();
  const { agendamentos, duracaoDe, pode, adicionarBloqueios, avisar } = usePainel();
  const hoje = inicioDoDia(agora ?? new Date());
  const [pro, setPro] = useState(inicial.pro ?? (pode.verTodos ? "todas" : (equipe[0]?.id ?? "")));
  const [iso, setIso] = useState(paraIso(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + inicial.dia)));
  const [diaTodo, setDiaTodo] = useState(false);
  const [ini, setIni] = useState("12:00");
  const [fim, setFim] = useState("13:00");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");

  const quem = pro === "todas" ? equipe : equipe.filter((p) => p.id === pro);
  const dia = iso ? diaDoIso(hoje, iso) : inicial.dia;
  const [mIni, mFim] = diaTodo ? [0, 24 * 60 - 1] : [paraMin(ini || "00:00"), paraMin(fim || "00:00")];
  const conflitos = agendamentos.filter(
    (a) =>
      a.d === dia && quem.some((p) => p.id === a.pro) && a.st !== "cancelado" && a.st !== "faltou" &&
      paraMin(a.ini) < mFim && paraMin(a.ini) + duracaoDe(a) > mIni,
  ).length;

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!iso) return setErro("Escolha a data.");
    if (!quem.length) return setErro("Escolha a profissional.");
    if (!diaTodo && mFim <= mIni) return setErro("O fim precisa ser depois do início.");
    const texto = motivo.trim() || (diaTodo ? "Dia bloqueado" : "Horário bloqueado");
    adicionarBloqueios(
      quem.map((p) => ({ d: dia, pro: p.id, ini: diaTodo ? "00:00" : ini, fim: diaTodo ? "23:59" : fim, motivo: texto })),
    );
    avisar(diaTodo ? "Dia bloqueado na agenda." : `Horário das ${ini} às ${fim} bloqueado.`);
    onFechar();
  }

  return (
    <Modal
      titulo="Bloquear horário"
      icone="lock"
      onFechar={onFechar}
      largura={520}
      rodape={
        <>
          <button type="button" className="btn btn-ghost" onClick={onFechar}>Cancelar</button>
          <button type="submit" form="f-bloqueio" className="btn btn-primary">
            <Icon name="lock" /> Bloquear
          </button>
        </>
      }
    >
      <form id="f-bloqueio" className="grid gap-4" onSubmit={salvar} noValidate>
        <p className="hint">
          Nesse horário ninguém consegue agendar, nem pelo link. Para feriados e férias do estúdio todo, use Configurações › Dias e horários.
        </p>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="b-pro">Profissional</label>
            <select className="input" id="b-pro" value={pro} onChange={(e) => setPro(e.target.value)}>
              {pode.verTodos && equipe.length > 1 && <option value="todas">Todas as profissionais</option>}
              {equipe.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="b-data">Data</label>
            <input className="input" id="b-data" type="date" value={iso} onChange={(e) => { setIso(e.target.value); setErro(""); }} />
          </div>
        </div>
        <Interruptor checked={diaTodo} onChange={setDiaTodo}>Bloquear o dia inteiro</Interruptor>
        {!diaTodo && (
          <div className="grid-2">
            <div className="field">
              <label htmlFor="b-ini">Das</label>
              <input className="input" id="b-ini" type="time" value={ini} onChange={(e) => { setIni(e.target.value); setErro(""); }} />
            </div>
            <div className="field">
              <label htmlFor="b-fim">Até</label>
              <input className="input" id="b-fim" type="time" value={fim} onChange={(e) => { setFim(e.target.value); setErro(""); }} />
            </div>
          </div>
        )}
        <div className="field">
          <label htmlFor="b-motivo">Motivo</label>
          <input className="input" id="b-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: Almoço, consulta médica, curso" />
        </div>
        {conflitos > 0 && (
          <span className="trial-note">
            <Icon name="info" />
            <span>
              Já {conflitos === 1 ? "existe 1 agendamento" : `existem ${conflitos} agendamentos`} nesse horário. Eles continuam na agenda: remarque ou cancele se precisar.
            </span>
          </span>
        )}
        {erro && <span className="err">{erro}</span>}
      </form>
    </Modal>
  );
}
