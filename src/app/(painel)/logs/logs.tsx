"use client";

import { Fragment, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Busca } from "@/components/painel/gaveta";
import { usePainel } from "@/components/painel/painel-context";
import { capitalizar, inicioDoDia, normalizar, paraMin, somarDias, type TipoLog } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

const TIPOS: Record<TipoLog, { rotulo: string; icone: IconName; cls: string }> = {
  agendamento: { rotulo: "Agendamentos", icone: "calCheck", cls: "c1" },
  cadastro: { rotulo: "Cadastros", icone: "users", cls: "c2" },
  financeiro: { rotulo: "Financeiro", icone: "wallet", cls: "c4" },
  configuracao: { rotulo: "Configurações", icone: "settings", cls: "c5" },
  acesso: { rotulo: "Acessos", icone: "lock", cls: "c3" },
};

export function Logs() {
  const agora = useAgora();
  const { logs } = usePainel();
  const [tipo, setTipo] = useState<TipoLog | "todos">("todos");
  const [busca, setBusca] = useState("");

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const q = normalizar(busca);
  const lista = logs
    .filter((l) => tipo === "todos" || l.tipo === tipo)
    .filter((l) => !q || normalizar(`${l.acao} ${l.detalhe} ${l.quem}`).includes(q))
    .sort((a, b) => b.d - a.d || paraMin(b.hora) - paraMin(a.hora) || b.id - a.id);

  const rotuloDoDia = (d: number) =>
    d === 0 ? "Hoje" : d === -1 ? "Ontem" : capitalizar(somarDias(hoje, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Logs</h1>
          <p>Tudo o que aconteceu no painel: quem fez, o quê e quando.</p>
        </div>
      </div>

      <section className="card overflow-hidden">
        <div className="filters">
          <button className="chipf" aria-pressed={tipo === "todos"} onClick={() => setTipo("todos")}>Todos</button>
          {(Object.keys(TIPOS) as TipoLog[]).map((t) => (
            <button key={t} className="chipf" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
              {TIPOS[t].rotulo}
            </button>
          ))}
          <Busca valor={busca} onChange={setBusca} placeholder="Buscar nos registros" />
        </div>

        {lista.length ? (
          <ol>
            {lista.map((l, i) => {
              const novoDia = i === 0 || lista[i - 1].d !== l.d;
              const t = TIPOS[l.tipo];
              return (
                <Fragment key={l.id}>
                  {novoDia && <li className="log-day">{rotuloDoDia(l.d)}</li>}
                  <li className="log-item">
                    <span className="t num">{l.hora}</span>
                    <span className={`log-ico ${t.cls}`} title={t.rotulo}><Icon name={t.icone} /></span>
                    <span className="txt min-w-0">
                      <b>{l.acao}</b>
                      <span>{l.detalhe}</span>
                    </span>
                    <span className="quem">{l.quem}</span>
                  </li>
                </Fragment>
              );
            })}
          </ol>
        ) : (
          <div className="empty">
            <Icon name="logs" />
            <span>Nenhum registro encontrado.</span>
          </div>
        )}
      </section>
    </>
  );
}
