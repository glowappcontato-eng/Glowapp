"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { horariosLivres } from "@/lib/config";
import { brl, diaDoIso, expedienteDe, inicioDoDia, isoDoDia, mascaraTel, normalizar, somarDias, type Pagamento } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";
import { Pagamentos } from "./pagamentos";
import { usePainel, type PreAgendamento } from "./painel-context";

export function NovoAgendamento() {
  const { gaveta, fecharGaveta } = usePainel();
  return (
    <>
      <div className={`scrim ${gaveta.aberta ? "show" : ""}`} onClick={fecharGaveta} aria-hidden="true" />
      <aside
        className={`drawer ${gaveta.aberta ? "show" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gaveta-titulo"
        aria-hidden={!gaveta.aberta}
        inert={!gaveta.aberta}
      >
        <Formulario key={gaveta.versao} diaInicial={gaveta.dia} clienteInicial={gaveta.cli} pre={gaveta.pre} />
      </aside>
    </>
  );
}

function Formulario({ diaInicial, clienteInicial, pre }: { diaInicial: number; clienteInicial: string | null; pre: PreAgendamento }) {
  const router = useRouter();
  const agora = useAgora();
  const painel = usePainel();
  const { agendamentos, bloqueios, categorias, servicos, adicionais, profissionais, clientes, config, duracaoDe, precoDe } = painel;
  const { adicionarAgendamento, salvarCliente, clienteDe, fecharGaveta, abrirDialogo, gaveta, pode, usuario, profissionalDe } = painel;
  const ativos = servicos.filter((s) => s.ativo);
  // Quem só gerencia a própria agenda agenda só para si.
  const equipe = profissionais.filter((p) => p.ativo && (pode.verTodos || p.id === usuario.pro));
  const proInicial = pre.pro ?? (pode.verTodos ? undefined : (usuario.pro ?? undefined));
  // Vindo de um clique na agenda, o serviço começa num que a profissional faz.
  const [svc, setSvc] = useState(
    (proInicial && ativos.find((s) => profissionalDe(proInicial)?.servicos.includes(s.id))?.id) || (ativos[0]?.id ?? ""),
  );
  const [adds, setAdds] = useState<string[]>([]);
  const [pro, setPro] = useState(proInicial ?? equipe[0]?.id ?? "");
  const [dia, setDia] = useState(Math.max(0, diaInicial));
  const [hora, setHora] = useState<string | null>(pre.hora ?? null);
  /** Encaixe: horário livre digitado, mesmo fora dos horários vagos (fica rosa claro na agenda). */
  const [encaixe, setEncaixe] = useState(false);
  const [horaEncaixe, setHoraEncaixe] = useState(pre.hora ?? "");
  const inicial = clienteInicial ? clienteDe(clienteInicial) : null;
  const [cliente, setCliente] = useState(inicial?.nome ?? "");
  const [tel, setTel] = useState(inicial?.tel ?? "");
  const [obs, setObs] = useState("");
  const [precoEditado, setPrecoEditado] = useState<number | null>(null);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [erros, setErros] = useState({ hora: false, cliente: false });
  const primeiroCampo = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    if (gaveta.aberta) primeiroCampo.current?.focus({ preventScroll: true });
  }, [gaveta.aberta]);

  if (!agora) return null;
  if (!ativos.length) {
    return (
      <div className="empty">
        <Icon name="bottle" />
        <span>Cadastre um serviço ativo antes de agendar.</span>
      </div>
    );
  }
  const hoje = inicioDoDia(agora);
  const dur = duracaoDe({ svc, adds });
  const total = precoDe({ svc, adds });
  const preco = precoEditado ?? total;
  // Só aparecem as profissionais ativas que fazem o serviço escolhido.
  const quemFaz = equipe.filter((p) => p.servicos.includes(svc));
  const proValida = quemFaz.some((p) => p.id === pro) ? pro : (quemFaz[0]?.id ?? "");
  const livres = proValida
    ? horariosLivres({ agendamentos, bloqueios, duracaoDe, config, pro: proValida, dia, dur, hoje, agora, publico: false, expedientePro: expedienteDe(profissionalDe(proValida)) })
    : [];
  const horaValida = encaixe ? (/^\d{2}:\d{2}$/.test(horaEncaixe) ? horaEncaixe : null) : hora && livres.includes(hora) ? hora : null;
  const existente = clientes.find((c) => normalizar(c.nome) === normalizar(cliente));

  function escolherCliente(nome: string) {
    setCliente(nome);
    const c = clientes.find((x) => normalizar(x.nome) === normalizar(nome));
    if (c && !tel) setTel(c.tel);
  }

  function salvar() {
    const faltaHora = !horaValida;
    const faltaCliente = !cliente.trim();
    setErros({ hora: faltaHora, cliente: faltaCliente });
    if (faltaHora || faltaCliente) return;
    const cli =
      existente?.id ??
      salvarCliente({ nome: cliente.trim(), tel: tel || "—", email: "", nasc: "", obs: obs.trim(), desde: 0 });
    const id = adicionarAgendamento({
      d: dia, pro: proValida, ini: horaValida!, svc, adds, cli, st: encaixe ? "encaixe" : "agendado", origem: "painel", obs: obs.trim() || undefined,
      preco: preco !== total ? preco : undefined,
      pagamentos: pagamentos.length ? pagamentos : undefined,
    });
    fecharGaveta();
    router.push(`/agenda?dia=${dia}`);
    abrirDialogo({
      tipo: "sucesso",
      titulo: "Agendamento criado com sucesso!",
      texto: (
        <>
          <b>{cliente.trim()}</b> · {somarDias(hoje, dia).toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} às <b className="num">{horaValida}</b>
          <span className="dlg-id num">#{id}</span>
        </>
      ),
    });
  }

  return (
    <>
      <div className="drawer-head">
        <span className="chip-ico"><Icon name="calCheck" /></span>
        <h2 id="gaveta-titulo">Novo agendamento</h2>
        <button className="icon-btn" onClick={fecharGaveta} aria-label="Fechar">
          <Icon name="x" />
        </button>
      </div>

      <form className="drawer-body" onSubmit={(e) => { e.preventDefault(); salvar(); }} noValidate>
        <div className="drawer-sec"><span className="chip-ico"><Icon name="bottle" /></span>Atendimento</div>

        <div className="field">
          <label htmlFor="n-servico">Serviço <span className="req">*</span></label>
          <select ref={primeiroCampo} className="input" id="n-servico" value={svc} onChange={(e) => { setSvc(e.target.value); setPrecoEditado(null); }}>
            {categorias.map((c) => (
              <optgroup key={c.id} label={c.nome}>
                {ativos.filter((s) => s.cat === c.id).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome} · {s.dur} min · {brl(s.preco)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="field">
          <span className="label">Adicionais</span>
          <div className="addons">
            {adicionais.filter((a) => a.ativo).map((a) => (
              <label key={a.id} className="addon">
                <input
                  type="checkbox"
                  checked={adds.includes(a.id)}
                  onChange={(e) => {
                    setAdds((l) => (e.target.checked ? [...l, a.id] : l.filter((x) => x !== a.id)));
                    setPrecoEditado(null);
                  }}
                />
                {a.nome}
                <span className="price num">+{brl(a.preco)} · {a.dur} min</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="n-pro">Profissional</label>
            <select className="input" id="n-pro" value={proValida} onChange={(e) => setPro(e.target.value)} disabled={!quemFaz.length}>
              {!quemFaz.length && <option value="">Ninguém faz este serviço</option>}
              {quemFaz.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="n-dia">
              Data{" "}
              <span className="hint">
                · {dia === 0 ? "hoje" : dia === 1 ? "amanhã" : somarDias(hoje, dia).toLocaleDateString("pt-BR", { weekday: "long" })}
              </span>
            </label>
            <input
              className="input"
              id="n-dia"
              type="date"
              min={isoDoDia(hoje, 0)}
              value={isoDoDia(hoje, dia)}
              onChange={(e) => e.target.value && setDia(Math.max(0, diaDoIso(hoje, e.target.value)))}
            />
          </div>
        </div>

        <div className="field">
          <span className="label">
            Horário <span className="req">*</span> <span className="hint">· {dur} min de duração</span>
          </span>
          <label className="encaixe-op">
            <input type="checkbox" checked={encaixe} onChange={(e) => setEncaixe(e.target.checked)} />
            <span>
              <b>É um encaixe</b>
              <small>Escolha qualquer horário, mesmo que já tenha atendimento. Fica rosa claro na agenda.</small>
            </span>
          </label>
          {encaixe ? (
            <input className="input num encaixe-hora" type="time" step={300} value={horaEncaixe} onChange={(e) => setHoraEncaixe(e.target.value)} aria-label="Horário do encaixe" />
          ) : livres.length ? (
            <div className="slots" role="group" aria-label="Horários livres">
              {livres.map((t) => (
                <button type="button" key={t} className="slot num" aria-pressed={horaValida === t} onClick={() => setHora(t)}>
                  {t}
                </button>
              ))}
            </div>
          ) : (
            <span className="hint">Sem horários livres nesse dia para essa profissional.</span>
          )}
          {erros.hora && !horaValida && <span className="err">Escolha um horário.</span>}
        </div>

        <div className="drawer-sec"><span className="chip-ico"><Icon name="user" /></span>Cliente</div>
        <div className="field">
          <label htmlFor="n-cliente">Nome <span className="req">*</span></label>
          <input
            className="input"
            id="n-cliente"
            list="n-clientes"
            value={cliente}
            onChange={(e) => escolherCliente(e.target.value)}
            placeholder="Busque ou digite um nome novo"
            autoComplete="off"
          />
          <datalist id="n-clientes">
            {clientes.map((c) => (
              <option key={c.id} value={c.nome} />
            ))}
          </datalist>
          {erros.cliente && !cliente.trim() ? (
            <span className="err">Informe o nome da cliente.</span>
          ) : (
            cliente.trim() && (
              <span className="hint">{existente ? "Cliente já cadastrada." : "Nova cliente: o cadastro é criado ao agendar."}</span>
            )
          )}
        </div>
        <div className="field">
          <label htmlFor="n-tel">WhatsApp</label>
          <input className="input" id="n-tel" type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(mascaraTel(e.target.value))} placeholder="(11) 90000-0000" />
          <span className="hint">A confirmação e o lembrete vão para este número.</span>
        </div>
        <div className="field">
          <label htmlFor="n-obs">Observações</label>
          <textarea className="input" id="n-obs" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Alergias, preferências, área a tratar…" />
        </div>

        {pode.registrarPagamento && (
          <>
            <div className="drawer-sec"><span className="chip-ico"><Icon name="wallet" /></span>Pagamento</div>
            <Pagamentos
              modo="campo"
              idBase="n-pg"
              preco={preco}
              precoTabela={total}
              onPreco={(v) => setPrecoEditado(v === total ? null : v)}
              pagamentos={pagamentos}
              onPagamentos={setPagamentos}
              hoje={hoje}
            />
          </>
        )}
      </form>

      <div className="drawer-foot">
        <button className="btn btn-ghost" onClick={fecharGaveta}>Cancelar</button>
        <button className="btn btn-primary" onClick={salvar}>
          <Icon name="check" /> Agendar
        </button>
      </div>
    </>
  );
}
