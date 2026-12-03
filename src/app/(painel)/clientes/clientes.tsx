"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Busca, Gaveta, GavetaCabeca, GavetaRodape, useGaveta } from "@/components/painel/gaveta";
import { usePainel } from "@/components/painel/painel-context";
import {
  STATUS,
  brl,
  iniciais,
  inicioDoDia,
  normalizar,
  paraMin,
  rotuloDia,
  somarDias,
  type Agendamento,
  type Cliente,
} from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

type Filtro = "todas" | "aniversario" | "novas" | "sumidas";

const FILTROS: { id: Filtro; rotulo: string }[] = [
  { id: "todas", rotulo: "Todas" },
  { id: "aniversario", rotulo: "Aniversariantes do mês" },
  { id: "novas", rotulo: "Novas (30 dias)" },
  { id: "sumidas", rotulo: "Sem visita há 30+ dias" },
];

/** Dias sem vir (e sem horário marcado) para a cliente entrar em "sem visita". */
const SEM_VISITA = 30;

/** Link do WhatsApp com uma mensagem pronta (de volta para quem sumiu, ou só um oi). */
function linkWhatsapp(c: Cliente, estudio: string, sumida: boolean) {
  const nome = c.nome.split(" ")[0];
  const texto = sumida
    ? `Oi, ${nome}! Tudo bem? Aqui é do ${estudio}. Faz um tempinho que você não vem, que tal marcar um horário? 💕`
    : `Oi, ${nome}! Tudo bem? Aqui é do ${estudio}.`;
  return `https://wa.me/55${c.tel.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
}

interface Resumo {
  visitas: number;
  faltas: number;
  gasto: number;
  ultima: number | null;
  proximo: Agendamento | null;
}

const mesDe = (nasc: string) => (nasc ? Number(nasc.slice(5, 7)) - 1 : -1);

export function Clientes() {
  const agora = useAgora();
  const { clientes, agendamentos, precoDe, config } = usePainel();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [busca, setBusca] = useState("");
  const gaveta = useGaveta<Cliente>();

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const mes = agora.getMonth();

  const resumos = new Map<string, Resumo>();
  for (const c of clientes) resumos.set(c.id, { visitas: 0, faltas: 0, gasto: 0, ultima: null, proximo: null });
  for (const a of agendamentos) {
    const r = resumos.get(a.cli);
    if (!r) continue;
    if (a.st === "concluido") {
      r.visitas++;
      r.gasto += precoDe(a);
      if (r.ultima === null || a.d > r.ultima) r.ultima = a.d;
    } else if (a.st === "faltou") {
      r.faltas++;
    } else if (a.st !== "cancelado" && a.d >= 0 && (!r.proximo || a.d < r.proximo.d || (a.d === r.proximo.d && paraMin(a.ini) < paraMin(r.proximo.ini)))) {
      r.proximo = a;
    }
  }

  const sumida = (c: Cliente) => {
    const r = resumos.get(c.id)!;
    return !r.proximo && (r.ultima ?? c.desde) <= -SEM_VISITA;
  };
  const teste: Record<Filtro, (c: Cliente) => boolean> = {
    todas: () => true,
    aniversario: (c) => mesDe(c.nasc) === mes,
    novas: (c) => c.desde >= -30,
    sumidas: sumida,
  };

  const q = normalizar(busca);
  const digitos = busca.replace(/\D/g, "");
  const linhas = clientes
    .filter(teste[filtro])
    .filter((c) => !q || normalizar(c.nome).includes(q) || (digitos.length > 2 && c.tel.replace(/\D/g, "").includes(digitos)))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Clientes</h1>
          <p>{clientes.length} clientes cadastradas</p>
        </div>
        <button className="btn btn-primary" onClick={() => gaveta.abrir()}>
          <Icon name="userPlus" /> Nova cliente
        </button>
      </div>

      <section className="kpis" aria-label="Resumo das clientes">
        <div className="card kpi hero">
          <span className="k"><Icon name="users" /> Clientes</span>
          <span className="v num">{clientes.length}</span>
          <span className="d">no total</span>
        </div>
        <div className="card kpi">
          <span className="k"><Icon name="userPlus" /> Novas</span>
          <span className="v num">{clientes.filter(teste.novas).length}</span>
          <span className="d">nos últimos 30 dias</span>
        </div>
        <div className="card kpi">
          <span className="k"><Icon name="cake" /> Aniversariantes</span>
          <span className="v num">{clientes.filter(teste.aniversario).length}</span>
          <span className="d">em {agora.toLocaleDateString("pt-BR", { month: "long" })}</span>
        </div>
        <div className="card kpi">
          <span className="k"><Icon name="clock" /> Sem visita</span>
          <span className="v num">{clientes.filter(sumida).length}</span>
          <span className="d">há {SEM_VISITA} dias ou mais</span>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="filters">
          {FILTROS.map((f) => (
            <button key={f.id} className="chipf" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
              {f.rotulo}
            </button>
          ))}
          <Busca valor={busca} onChange={setBusca} placeholder="Buscar por nome ou telefone" />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Última visita</th>
                <th className="t-right">Atendimentos</th>
                <th className="t-right">Total gasto</th>
                <th>Próximo horário</th>
                <th className="t-right"><span className="sr-only">WhatsApp</span></th>
              </tr>
            </thead>
            <tbody>
              {linhas.length ? (
                linhas.map((c) => {
                  const r = resumos.get(c.id)!;
                  return (
                    <tr key={c.id} className="clickable" onClick={() => gaveta.abrir(c)}>
                      <td>
                        <button className="row-link person" onClick={(e) => { e.stopPropagation(); gaveta.abrir(c); }}>
                          <span className="av-sm">{iniciais(c.nome)}</span>
                          <span>
                            <b>{c.nome}</b>
                            <span className="num">{c.tel}</span>
                          </span>
                        </button>
                      </td>
                      <td className="num">{r.ultima === null ? <span className="muted">—</span> : rotuloDia(r.ultima, hoje)}</td>
                      <td className="t-right num">{r.visitas}</td>
                      <td className="t-right num"><b>{brl(r.gasto)}</b></td>
                      <td className="num">
                        {r.proximo ? (
                          <span className="tag brand">{rotuloDia(r.proximo.d, hoje)} · {r.proximo.ini}</span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="t-right">
                        <a
                          className="btn-wa"
                          href={linkWhatsapp(c, config.nome, sumida(c))}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Conversar com ${c.nome} no WhatsApp`}
                          title="Abrir conversa no WhatsApp"
                        >
                          <Icon name="whatsapp" /> <span>WhatsApp</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6}>
                    <div className="empty">
                      <Icon name="users" />
                      <span>Nenhuma cliente encontrada.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Gaveta aberta={gaveta.aberta} onFechar={gaveta.fechar} rotulo={gaveta.item ? "Ficha da cliente" : "Nova cliente"}>
        {gaveta.versao > 0 && (
          <FichaCliente key={gaveta.versao} cliente={gaveta.item} resumo={gaveta.item ? resumos.get(gaveta.item.id) : undefined} hoje={hoje} onFechar={gaveta.fechar} />
        )}
      </Gaveta>
    </>
  );
}

function FichaCliente({
  cliente,
  resumo,
  hoje,
  onFechar,
}: {
  cliente: Cliente | null;
  resumo?: Resumo;
  hoje: Date;
  onFechar: () => void;
}) {
  const { agendamentos, salvarCliente, abrirNovoAgendamento, avisar, servicoDe, precoDe } = usePainel();
  const [nome, setNome] = useState(cliente?.nome ?? "");
  const [tel, setTel] = useState(cliente?.tel ?? "");
  const [email, setEmail] = useState(cliente?.email ?? "");
  const [nasc, setNasc] = useState(cliente?.nasc ?? "");
  const [obs, setObs] = useState(cliente?.obs ?? "");
  const [erro, setErro] = useState(false);

  const historico = cliente
    ? agendamentos
        .filter((a) => a.cli === cliente.id)
        .sort((a, b) => b.d - a.d || paraMin(b.ini) - paraMin(a.ini))
        .slice(0, 6)
    : [];

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return setErro(true);
    salvarCliente({ id: cliente?.id, nome: nome.trim(), tel: tel.trim(), email: email.trim(), nasc, obs: obs.trim(), desde: cliente?.desde ?? 0 });
    avisar(cliente ? "Ficha da cliente atualizada." : `${nome.trim()} cadastrada.`);
    onFechar();
  }

  return (
    <>
      <GavetaCabeca titulo={cliente ? "Ficha da cliente" : "Nova cliente"} icone={cliente ? "user" : "userPlus"} onFechar={onFechar} />
      <form id="f-cliente" className="drawer-body" onSubmit={salvar} noValidate>
        {cliente && resumo && (
          <>
            <div className="profile">
              <span className="av-lg">{iniciais(cliente.nome)}</span>
              <span>
                <b>{cliente.nome}</b>
                <span>Cliente desde {somarDias(hoje, cliente.desde).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</span>
              </span>
            </div>
            <div className="stats">
              <div className="stat"><span>Atendimentos</span><b className="num">{resumo.visitas}</b></div>
              <div className="stat"><span>Total gasto</span><b className="num">{brl(resumo.gasto)}</b></div>
              <div className="stat"><span>Faltas</span><b className="num">{resumo.faltas}</b></div>
            </div>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => {
                onFechar();
                abrirNovoAgendamento(0, cliente.id);
              }}
            >
              <Icon name="calCheck" /> Agendar para {cliente.nome.split(" ")[0]}
            </button>
          </>
        )}

        <div className="drawer-sec"><span className="chip-ico"><Icon name="user" /></span>Dados</div>
        <div className="field">
          <label htmlFor="c-nome">Nome <span className="req">*</span></label>
          <input className="input" id="c-nome" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus={!cliente} autoComplete="off" />
          {erro && !nome.trim() && <span className="err">Informe o nome da cliente.</span>}
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="c-tel">WhatsApp</label>
            <input className="input" id="c-tel" type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder="(11) 90000-0000" />
          </div>
          <div className="field">
            <label htmlFor="c-nasc">Nascimento</label>
            <input className="input" id="c-nasc" type="date" value={nasc} onChange={(e) => setNasc(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="c-email">E-mail</label>
          <input className="input" id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@email.com" />
        </div>
        <div className="field">
          <label htmlFor="c-obs">Observações</label>
          <textarea className="input" id="c-obs" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Alergias, tipo de pele, preferências…" />
        </div>

        {cliente && (
          <>
            <div className="drawer-sec"><span className="chip-ico"><Icon name="clock" /></span>Histórico</div>
            {historico.length ? (
              <ul className="hist">
                {historico.map((a) => (
                  <li key={a.id}>
                    <span className="when num">{rotuloDia(a.d, hoje)} · {a.ini}</span>
                    <span className="what">{servicoDe(a.svc).nome}</span>
                    <span className="num">{brl(precoDe(a))}</span>
                    <span className={`pill ${STATUS[a.st].tom}`}>{STATUS[a.st].rotulo}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="hint">Nenhum atendimento ainda.</span>
            )}
          </>
        )}
      </form>
      <GavetaRodape form="f-cliente" onFechar={onFechar} rotulo={cliente ? "Salvar" : "Cadastrar"} />
    </>
  );
}
