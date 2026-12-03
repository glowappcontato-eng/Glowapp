"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { horariosLivres } from "@/lib/config";
import { expedienteDe,
  STATUS,
  brl,
  capitalizar,
  diaDoIso,
  digitos,
  iniciais,
  inicioDoDia,
  isoDoDia,
  paraHora,
  paraMin,
  rotuloDia,
  somarDias,
  type Agendamento,
  type Pagamento,
  type Status,
  emAberto,
} from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";
import { Gaveta } from "./gaveta";
import { Pagamentos } from "./pagamentos";
import { usePainel } from "./painel-context";

/** Gaveta "Ver agendamento": dados, serviços, cliente, pagamento e ações. */
export function DetalheAgendamento() {
  const { detalhe, fecharDetalhe, agendamentos } = usePainel();
  // Mantém o último agendamento na tela enquanto a gaveta desliza para fora.
  const [mostrado, setMostrado] = useState<number | null>(null);
  if (detalhe !== null && detalhe !== mostrado) setMostrado(detalhe);
  const a = agendamentos.find((x) => x.id === (detalhe ?? mostrado));

  return (
    <Gaveta aberta={detalhe !== null} onFechar={fecharDetalhe} rotulo="Detalhes do agendamento">
      {/* A chave muda ao fechar: menu, edição e confirmação voltam ao normal na próxima abertura. */}
      {a && <Conteudo key={`${a.id}-${detalhe === null ? "fechado" : "aberto"}`} a={a} />}
    </Gaveta>
  );
}

function Conteudo({ a }: { a: Agendamento }) {
  const agora = useAgora();
  const painel = usePainel();
  const { servicoDe, adicionalDe, profissionalDe, clienteDe, duracaoDe, precoDe, precoTabela, tomDe, config } = painel;
  const { atualizarAgendamento, fecharDetalhe, avisar, detalhe, abrirDialogo, pode } = painel;
  const [menu, setMenu] = useState(false);
  const [editando, setEditando] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fecha o menu "Mais ações" ao clicar fora.
  useEffect(() => {
    if (!menu) return;
    const fora = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [menu]);

  if (!agora) return null;
  const hoje = inicioDoDia(agora);
  const s = servicoDe(a.svc);
  const p = profissionalDe(a.pro);
  const c = clienteDe(a.cli);
  const st = STATUS[a.st];
  const fim = paraHora(paraMin(a.ini) + duracaoDe(a));
  const data = capitalizar(somarDias(hoje, a.d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));
  const preco = precoDe(a);
  const pagamentos = a.pagamentos ?? (a.pg ? [{ id: "pg-antigo", valor: preco, forma: a.pg, d: a.d, obs: "" }] : []);
  const respostas = config.campos.filter((f) => a.respostas?.[f.id]?.trim());
  const tel = digitos(c.tel);
  const whatsapp = tel.length >= 10 ? `https://wa.me/55${tel}` : null;
  const resumo = `${c.nome} · ${s.nome}`;

  function mudarStatus(novo: Status, acao: string, msg: string) {
    const extra: Partial<Agendamento> = {};
    if (novo === "concluido" && pagamentos.length) {
      extra.pg = [...pagamentos].sort((x, y) => y.valor - x.valor)[0].forma;
    }
    atualizarAgendamento(a.id, { st: novo, ...extra }, { acao, detalhe: resumo });
    setMenu(false);
    avisar(msg);
  }

  /** Pergunta antes de mudar a situação ("Você tem certeza?"). */
  function confirmar(novo: Status, acao: string, msg: string, texto: string, ok: string, perigo = false) {
    setMenu(false);
    abrirDialogo({
      tipo: perigo ? "perigo" : "confirmar",
      titulo: "Você tem certeza?",
      texto,
      ok,
      onOk: () => {
        mudarStatus(novo, acao, msg);
        if (novo === "cancelado")
          abrirDialogo({ tipo: "sucesso", titulo: "Agendamento cancelado!", texto: "O horário ficou livre na agenda." });
      },
    });
  }
  const concluir = () =>
    confirmar("concluido", "Atendimento concluído", "Atendimento concluído.", "O agendamento será marcado como concluído.", "Sim, marcar como concluído");

  function salvarPagamentos(l: Pagamento[]) {
    const somou = l.length > pagamentos.length;
    const valor = somou ? l[l.length - 1].valor : pagamentos.find((x) => !l.includes(x))?.valor ?? 0;
    atualizarAgendamento(
      a.id,
      { pagamentos: l, pg: a.st === "concluido" && l.length ? [...l].sort((x, y) => y.valor - x.valor)[0].forma : undefined },
      { acao: somou ? "Pagamento registrado" : "Pagamento removido", detalhe: `${c.nome} · ${brl(valor)}` },
    );
    avisar(somou ? `Pagamento de ${brl(valor)} registrado.` : "Pagamento removido.");
  }

  const aberto = emAberto(a) && pode.editarAgendamento;
  // No dia do atendimento, o primeiro passo é iniciar (fica azul na agenda); depois, concluir.
  const podeIniciar = aberto && a.d === 0 && a.st !== "atendimento";
  const principal =
    podeIniciar ? (
      <button className="btn btn-info" onClick={() => mudarStatus("atendimento", "Atendimento iniciado", "Atendimento iniciado.")}>
        <Icon name="clock" /> Iniciar atendimento
      </button>
    ) : aberto ? (
      <button className="btn btn-ok" onClick={concluir}>
        <Icon name="check" /> Marcar como concluído
      </button>
    ) : whatsapp ? (
      <a className="btn btn-primary" href={whatsapp} target="_blank" rel="noopener noreferrer">
        <Icon name="whatsapp" /> Falar com a cliente
      </a>
    ) : (
      <button className="btn btn-primary" onClick={fecharDetalhe}>Fechar</button>
    );

  return (
    <>
      <div className="drawer-head">
        <span className="chip-ico"><Icon name="calCheck" /></span>
        <h2>
          Agendamento <span className="muted num">#{a.id}</span>
        </h2>
        <button type="button" className="icon-btn" onClick={fecharDetalhe} aria-label="Fechar">
          <Icon name="x" />
        </button>
      </div>

      <div className="drawer-body">
        <div className={`det-hero stc-${a.st}`}>
          <div className="det-hero-top">
            <span className={`pill ${st.tom}`}>{st.rotulo}</span>
            <span className="det-origem">
              <Icon name={a.origem === "link" ? "link" : "store"} /> {a.origem === "link" ? "Pelo link" : "Pelo painel"}
            </span>
          </div>
          <b className="det-hora num">{a.ini} – {fim}</b>
          <span>{data}</span>
          <span className="det-quem">
            <i className="det-av" style={{ background: p.cor }}>{iniciais(p.nome)}</i>
            {s.nome} com {p.nome.split(" ")[0]}
          </span>
        </div>

        {editando ? (
          <Editar a={a} hoje={hoje} agora={agora} onFim={() => setEditando(false)} />
        ) : (
          <section className="det-sec">
            <h3><span className="chip-ico"><Icon name="calendar" /></span>Dados do agendamento</h3>
            <dl className="kv">
              <div><dt>Data</dt><dd>{somarDias(hoje, a.d).toLocaleDateString("pt-BR")}</dd></div>
              <div><dt>Status</dt><dd>{st.rotulo}</dd></div>
              <div><dt>Início</dt><dd className="num">{a.ini}</dd></div>
              <div><dt>Fim</dt><dd className="num">{fim}</dd></div>
              <div className="full"><dt>Profissional</dt><dd><Link className="link" href="/profissionais" onClick={fecharDetalhe}>{p.nome}</Link></dd></div>
              <div className="full"><dt>Observações</dt><dd className={a.obs ? "" : "muted"}>{a.obs || "Nenhuma observação."}</dd></div>
              {respostas.map((f) => (
                <div key={f.id} className="full"><dt>{f.rotulo}</dt><dd>{a.respostas![f.id]}</dd></div>
              ))}
            </dl>
          </section>
        )}

        <section className="det-sec">
          <h3><span className="chip-ico"><Icon name="bottle" /></span>Serviços</h3>
          <ul className="det-itens">
            <li><span><i className="dot" style={{ background: tomDe(a.svc).cor }} />{s.nome} <small>{s.dur} min</small></span><b className="num">{brl(s.preco)}</b></li>
            {a.adds.map((id) => {
              const ad = adicionalDe(id);
              return (
                <li key={id}><span><Icon name="plus" />{ad.nome} <small>{ad.dur} min</small></span><b className="num">{brl(ad.preco)}</b></li>
              );
            })}
            {!a.adds.length && <li className="muted"><span>Sem adicionais</span></li>}
          </ul>
        </section>

        <section className="det-sec">
          <h3><span className="chip-ico"><Icon name="user" /></span>Cliente</h3>
          <div className="det-cli">
            <span className="av-sm">{iniciais(c.nome)}</span>
            <span>
              <Link className="link" href="/clientes" onClick={fecharDetalhe}>{c.nome}</Link>
              <span className="num">{c.tel}</span>
            </span>
            {whatsapp && (
              <a className="btn btn-soft btn-sm" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp de ${c.nome}`}>
                <Icon name="whatsapp" /> WhatsApp
              </a>
            )}
          </div>
        </section>

        <section className="det-sec">
          <h3><span className="chip-ico"><Icon name="wallet" /></span>Pagamento</h3>
          <Pagamentos
            key={`${detalhe}-${preco}`}
            modo="texto"
            idBase={`d-${a.id}`}
            preco={preco}
            precoTabela={precoTabela(a)}
            onPreco={(v) => {
              atualizarAgendamento(a.id, { preco: v === precoTabela(a) ? undefined : v }, { acao: "Valor alterado", detalhe: `${resumo} · ${brl(v)}` });
              avisar(`Preço alterado para ${brl(v)}.`);
            }}
            pagamentos={pagamentos}
            onPagamentos={salvarPagamentos}
            hoje={hoje}
            leitura={!pode.registrarPagamento}
          />
        </section>

        <section className="det-sec">
          <h3><span className="chip-ico"><Icon name="info" /></span>Informações</h3>
          <dl className="kv">
            <div><dt>Criado por</dt><dd>{a.criado?.por ?? (a.origem === "link" ? "Link de agendamento" : "Empresa")}</dd></div>
            <div><dt>Criado em</dt><dd className="num">{a.criado ? `${rotuloDia(a.criado.d, hoje)} às ${a.criado.hora}` : "—"}</dd></div>
          </dl>
        </section>
      </div>

      <div className="drawer-foot det-foot">
        {principal}
        {pode.editarAgendamento && (
            <div className="more-wrap" ref={menuRef}>
              <button className="btn btn-ghost" aria-expanded={menu} aria-haspopup="menu" onClick={() => setMenu((m) => !m)}>
                Mais ações <Icon name="chevDown" className={menu ? "rot" : ""} />
              </button>
              {menu && (
                <div className="more-menu" role="menu">
                  {aberto && (
                    <button role="menuitem" onClick={() => { setEditando(true); setMenu(false); }}>
                      <Icon name="edit" /> Editar agendamento
                    </button>
                  )}
                  {podeIniciar && (
                    <button role="menuitem" onClick={concluir}>
                      <Icon name="check" /> Marcar como concluído
                    </button>
                  )}
                  {aberto && a.st === "agendado" && (
                    <button role="menuitem" onClick={() => mudarStatus("encaixe", "Marcado como encaixe", "Marcado como encaixe.")}>
                      <Icon name="plusCircle" /> Marcar como encaixe
                    </button>
                  )}
                  {aberto && a.st === "encaixe" && (
                    <button role="menuitem" onClick={() => mudarStatus("agendado", "Marcado como agendado", "Marcado como agendado.")}>
                      <Icon name="calendar" /> Marcar como agendado
                    </button>
                  )}
                  {aberto && (
                    <button role="menuitem" onClick={() => confirmar("faltou", "Cliente faltou", "Marcado como faltou.", "A cliente será marcada como falta e o horário fica livre.", "Sim, marcar falta")}>
                      <Icon name="userX" /> Marcar como faltou
                    </button>
                  )}
                  {!aberto && pode.editarAgendamento && (
                    <button role="menuitem" onClick={() => mudarStatus("agendado", "Agendamento reaberto", "Agendamento reaberto como agendado.")}>
                      <Icon name="refresh" /> Reabrir agendamento
                    </button>
                  )}
                  {aberto && (
                    <>
                      <hr />
                      <button role="menuitem" className="danger" onClick={() => confirmar("cancelado", "Agendamento cancelado", "Agendamento cancelado.", "O agendamento será cancelado e o horário fica livre na agenda.", "Sim, cancelar", true)}>
                        <Icon name="ban" /> Cancelar agendamento
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
        )}
      </div>
    </>
  );
}

/** Remarcar: data, profissional, horário e observações. */
function Editar({ a, hoje, agora, onFim }: { a: Agendamento; hoje: Date; agora: Date; onFim: () => void }) {
  const { profissionais, agendamentos, bloqueios, config, duracaoDe, servicoDe, clienteDe, atualizarAgendamento, avisar, pode, usuario } = usePainel();
  const [iso, setIso] = useState(isoDoDia(hoje, a.d));
  const [pro, setPro] = useState(a.pro);
  const [hora, setHora] = useState<string | null>(a.ini);
  const [obs, setObs] = useState(a.obs ?? "");
  const [erro, setErro] = useState("");

  const dia = iso ? diaDoIso(hoje, iso) : a.d;
  const quemFaz = profissionais.filter((p) => ((p.ativo && p.servicos.includes(a.svc)) || p.id === a.pro) && (pode.verTodos || p.id === usuario.pro));
  const livres = horariosLivres({
    agendamentos, bloqueios, duracaoDe, config, pro, dia, dur: duracaoDe(a), hoje, agora, publico: false, ignorar: a.id,
    expedientePro: ((x) => x && expedienteDe(x))(profissionais.find((x) => x.id === pro)),
  });
  // O horário atual continua disponível mesmo que já tenha passado.
  if (dia === a.d && pro === a.pro && !livres.includes(a.ini)) livres.push(a.ini);
  livres.sort((x, y) => paraMin(x) - paraMin(y));

  function salvar() {
    if (!hora || !livres.includes(hora)) return setErro("Escolha um horário livre.");
    const remarcou = dia !== a.d || hora !== a.ini || pro !== a.pro;
    atualizarAgendamento(
      a.id,
      { d: dia, ini: hora, pro, obs: obs.trim() || undefined },
      {
        acao: remarcou ? "Agendamento remarcado" : "Agendamento editado",
        detalhe: `${clienteDe(a.cli).nome} · ${servicoDe(a.svc).nome}${remarcou ? ` · ${somarDias(hoje, dia).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${hora}` : ""}`,
      },
    );
    avisar(remarcou ? "Agendamento remarcado." : "Alterações salvas.");
    onFim();
  }

  return (
    <section className="det-sec det-edit">
      <h3><span className="chip-ico"><Icon name="edit" /></span>Editar agendamento</h3>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="e-data">Data</label>
          <input className="input" type="date" id="e-data" value={iso} onChange={(e) => { setIso(e.target.value); setHora(null); setErro(""); }} />
        </div>
        <div className="field">
          <label htmlFor="e-pro">Profissional</label>
          <select className="input" id="e-pro" value={pro} onChange={(e) => { setPro(e.target.value); setHora(null); setErro(""); }}>
            {quemFaz.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <span className="label">Horário</span>
        {livres.length ? (
          <div className="slots" role="group" aria-label="Horários livres">
            {livres.map((t) => (
              <button type="button" key={t} className="slot num" aria-pressed={hora === t} onClick={() => { setHora(t); setErro(""); }}>
                {t}
              </button>
            ))}
          </div>
        ) : (
          <span className="hint">Sem horários livres nesse dia para essa profissional.</span>
        )}
        {erro && <span className="err">{erro}</span>}
      </div>
      <div className="field">
        <label htmlFor="e-obs">Observações</label>
        <textarea className="input" id="e-obs" value={obs} onChange={(e) => setObs(e.target.value)} />
      </div>
      <div className="pay-form-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onFim}>Cancelar</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={salvar}>
          <Icon name="check" /> Salvar alterações
        </button>
      </div>
    </section>
  );
}
