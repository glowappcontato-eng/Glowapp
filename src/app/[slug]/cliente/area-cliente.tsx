"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { usePainel } from "@/components/painel/painel-context";
import { rotuloDuracao } from "@/components/painel/gaveta";
import { TextoFormatado } from "@/components/texto-formatado";
import type { Config } from "@/lib/config";
import {
  STATUS,
  brl,
  capitalizar,
  digitos,
  iniciais,
  inicioDoDia,
  paraHora,
  paraMin,
  somarDias,
  type Agendamento,
  type Cliente,
  emAberto,
} from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";
import { Dados, PubModal } from "../modal";
import { Cabecalho, Rodape } from "../secoes";
import { VerificarWhatsapp } from "../whatsapp";

type Aba = "proximos" | "historico" | "dados";
const POR_PAGINA = 10;

export function AreaCliente() {
  const { slug } = useParams<{ slug: string }>();
  const agora = useAgora();
  const { config, sessaoCliente, clienteDe } = usePainel();

  if (slug !== config.slug) {
    return (
      <main className="pub-404">
        <span className="bubble"><Icon name="search" /></span>
        <h1>Página não encontrada</h1>
        <p>Confira o link que você recebeu. Ele pode ter mudado.</p>
        <Link className="btn btn-soft" href="/">Ir para o GlowApp</Link>
      </main>
    );
  }
  const cliente = sessaoCliente ? clienteDe(sessaoCliente) : null;

  return (
    <div className="pub" style={{ "--tema": /^#[0-9a-f]{6}$/i.test(config.corTema) ? config.corTema : "#E5007D" } as React.CSSProperties}>
      <div className="pub-wrap">
        <Cabecalho config={config} area />
        <div className="pub-body cli-body">
          {agora && (cliente ? <Painel config={config} cliente={cliente} agora={agora} /> : <Entrar />)}
        </div>
      </div>
      <Rodape />
    </div>
  );
}

/* ---------- Entrada: WhatsApp; no primeiro acesso, nome e nascimento ---------- */
function Entrar() {
  const { clientes, entrarCliente, salvarCliente, config } = usePainel();
  const [novo, setNovo] = useState<string | null>(null);
  const [dados, setDados] = useState({ nome: "", nasc: "" });
  const [erros, setErros] = useState<Record<string, string>>({});

  function aoVerificar(tel: string) {
    const c = clientes.find((x) => digitos(x.tel) === digitos(tel));
    if (c) entrarCliente(c.id);
    else setNovo(tel);
  }

  function criar() {
    const e: Record<string, string> = {};
    if (dados.nome.trim().split(/\s+/).length < 2) e.nome = "Informe nome e sobrenome.";
    if (config.campoNascimento && !dados.nasc) e.nasc = "Informe sua data de nascimento.";
    setErros(e);
    if (Object.keys(e).length || !novo) return;
    const id = salvarCliente({ nome: dados.nome.trim(), tel: novo, email: "", nasc: dados.nasc, obs: "", desde: 0 }, dados.nome.trim());
    entrarCliente(id);
  }

  return (
    <div className="cli-login">
      <div className="cli-login-intro">
        <h2>{novo ? "Prazer em te conhecer!" : "Seus horários, num só lugar"}</h2>
        <p>
          {novo
            ? "É seu primeiro acesso. Complete seu cadastro: da próxima vez, é só confirmar o WhatsApp."
            : "Acompanhe os próximos agendamentos, veja o histórico e atualize seus dados."}
        </p>
      </div>
      {!novo ? (
        <VerificarWhatsapp
          titulo="Entre com seu WhatsApp"
          descricao="Sem senha: é só digitar o número que você usou para agendar."
          botao="Entrar"
          onVerificado={aoVerificar}
        />
      ) : (
        <form className="cli-card cli-form" onSubmit={(e) => { e.preventDefault(); criar(); }} noValidate>
          <div className="pub-verified">
            <Icon name="shield" />
            <b className="num">{novo}</b>
            <span className="pub-ok-tag">Número válido</span>
            <button type="button" className="pub-link" onClick={() => setNovo(null)}>Trocar</button>
          </div>
          <div className="field">
            <label htmlFor="c-nome">Nome completo <span className="req">*</span></label>
            <input className="input" id="c-nome" autoComplete="name" value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} />
            {erros.nome && <span className="err">{erros.nome}</span>}
          </div>
          {config.campoNascimento && (
            <div className="field">
              <label htmlFor="c-nasc">Data de nascimento <span className="req">*</span></label>
              <input className="input" id="c-nasc" type="date" value={dados.nasc} onChange={(e) => setDados({ ...dados, nasc: e.target.value })} />
              {erros.nasc && <span className="err">{erros.nasc}</span>}
            </div>
          )}
          <button type="submit" className="pub-btn full">
            Criar meu acesso <Icon name="chevRight" />
          </button>
        </form>
      )}
      <ul className="cli-perks">
        <li><Icon name="calendar" /> Próximos horários</li>
        <li><Icon name="history" /> Histórico de atendimentos</li>
        <li><Icon name="ban" /> Cancelamento online</li>
      </ul>
    </div>
  );
}

/* ---------- Área logada ---------- */
function Painel({ config, cliente, agora }: { config: Config; cliente: Cliente; agora: Date }) {
  const { agendamentos, duracaoDe, sairCliente } = usePainel();
  const [aba, setAba] = useState<Aba>("proximos");
  const [aberto, setAberto] = useState<Agendamento | null>(null);
  const [cancelar, setCancelar] = useState<Agendamento | null>(null);
  const [limite, setLimite] = useState(POR_PAGINA);
  const hoje = inicioDoDia(agora);
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();

  const minutosAte = (a: Agendamento) => a.d * 1440 + paraMin(a.ini) - agoraMin;
  const futuro = (a: Agendamento) =>
    emAberto(a) && minutosAte(a) + duracaoDe(a) > 0;
  const meus = agendamentos.filter((a) => a.cli === cliente.id);
  const proximos = meus.filter(futuro).sort((a, b) => minutosAte(a) - minutosAte(b));
  const historico = meus.filter((a) => !futuro(a)).sort((a, b) => minutosAte(b) - minutosAte(a));
  const podeCancelar = (a: Agendamento) => minutosAte(a) >= config.cancelamentoHoras * 60;

  const ABAS: { id: Aba | "sair"; rotulo: string; icone: IconName; n?: number }[] = [
    { id: "proximos", rotulo: "Próximos", icone: "calendar", n: proximos.length },
    { id: "historico", rotulo: "Histórico", icone: "history", n: historico.length },
    { id: "dados", rotulo: "Meus dados", icone: "user" },
    { id: "sair", rotulo: "Sair", icone: "logout" },
  ];

  return (
    <>
      <div className="cli-hello">
        <span className="cli-av">{iniciais(cliente.nome)}</span>
        <span>
          <b>Olá, {cliente.nome.split(" ")[0]}!</b>
          <span className="num">{cliente.tel}</span>
        </span>
        <Link className="pub-btn sm" href={`/${config.slug}`}>
          <Icon name="plus" /> Agendar
        </Link>
      </div>

      <nav className="cli-tabs" aria-label="Seções da área da cliente">
        {ABAS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={t.id === "sair" ? "sair" : ""}
            aria-current={aba === t.id ? "page" : undefined}
            onClick={() => (t.id === "sair" ? sairCliente() : (setAba(t.id), setLimite(POR_PAGINA)))}
          >
            <Icon name={t.icone} />
            <span>{t.rotulo}</span>
            {!!t.n && <i className="num">{t.n}</i>}
          </button>
        ))}
      </nav>

      {aba === "proximos" &&
        (proximos.length ? (
          <ul className="cli-list">
            {proximos.map((a) => (
              <Cartao key={a.id} a={a} hoje={hoje} onVer={() => setAberto(a)}>
                {podeCancelar(a) ? (
                  <button type="button" className="pub-link danger" onClick={() => setCancelar(a)}>
                    Cancelar
                  </button>
                ) : (
                  <span className="cli-note">Cancelamento só pelo WhatsApp</span>
                )}
              </Cartao>
            ))}
          </ul>
        ) : (
          <Vazio icone="calendar" titulo="Nenhum horário marcado" texto="Que tal reservar um momento para você?">
            <Link className="pub-btn" href={`/${config.slug}`}>
              <Icon name="calendar" /> Agendar agora
            </Link>
          </Vazio>
        ))}

      {aba === "historico" &&
        (historico.length ? (
          <>
            <ul className="cli-list">
              {historico.slice(0, limite).map((a) => (
                <Cartao key={a.id} a={a} hoje={hoje} onVer={() => setAberto(a)}>
                  {a.st === "concluido" && (
                    <Link className="pub-link" href={`/${config.slug}`}>
                      Agendar de novo
                    </Link>
                  )}
                </Cartao>
              ))}
            </ul>
            {historico.length > limite && (
              <button type="button" className="pub-btn ghost full" onClick={() => setLimite((l) => l + POR_PAGINA)}>
                Ver mais ({historico.length - limite})
              </button>
            )}
          </>
        ) : (
          <Vazio icone="history" titulo="Sem histórico ainda" texto="Seus atendimentos aparecem aqui depois de concluídos." />
        ))}

      {aba === "dados" && <MeusDados key={cliente.id} cliente={cliente} config={config} />}

      {aberto && (
        <Detalhes
          a={aberto}
          hoje={hoje}
          config={config}
          futuro={futuro(aberto)}
          podeCancelar={futuro(aberto) && podeCancelar(aberto)}
          onFechar={() => setAberto(null)}
          onCancelar={() => { setCancelar(aberto); setAberto(null); }}
        />
      )}
      {cancelar && <Cancelar a={cancelar} hoje={hoje} cliente={cliente} onFechar={() => setCancelar(null)} />}
    </>
  );
}

function Vazio({ icone, titulo, texto, children }: { icone: IconName; titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <div className="cli-empty">
      <span><Icon name={icone} /></span>
      <b>{titulo}</b>
      <p>{texto}</p>
      {children}
    </div>
  );
}

/** Cartão em forma de ingresso: canhoto com a data e o resumo ao lado. */
function Cartao({ a, hoje, onVer, children }: { a: Agendamento; hoje: Date; onVer: () => void; children?: React.ReactNode }) {
  const { servicoDe, profissionalDe, duracaoDe, precoDe } = usePainel();
  const data = somarDias(hoje, a.d);
  const st = STATUS[a.st];
  const p = profissionalDe(a.pro);
  return (
    <li className={`cli-ticket st-${a.st}`}>
      <div className="cli-stub">
        <small>{capitalizar(data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""))}</small>
        <b className="num">{String(data.getDate()).padStart(2, "0")}</b>
        <small>{data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</small>
      </div>
      <div className="cli-info">
        <span className={`pill ${st.tom}`}>{st.rotulo}</span>
        <b>{servicoDe(a.svc).nome}</b>
        <span className="cli-meta">
          <span className="num"><Icon name="clock" /> {a.ini} – {paraHora(paraMin(a.ini) + duracaoDe(a))}</span>
          <span><i className="cli-pav">{p.foto ? <img src={p.foto} alt="" /> : iniciais(p.nome)}</i>{p.nome.split(" ")[0]}</span>
          <span className="num">{brl(precoDe(a))}</span>
        </span>
        <div className="cli-actions">
          <button type="button" className="pub-link" onClick={onVer}>
            Ver detalhes <Icon name="chevRight" />
          </button>
          {children}
        </div>
      </div>
    </li>
  );
}

function Detalhes({
  a,
  hoje,
  config,
  futuro,
  podeCancelar,
  onFechar,
  onCancelar,
}: {
  a: Agendamento;
  hoje: Date;
  config: Config;
  futuro: boolean;
  podeCancelar: boolean;
  onFechar: () => void;
  onCancelar: () => void;
}) {
  const { servicoDe, adicionalDe, profissionalDe, duracaoDe, precoDe, recebidoDe } = usePainel();
  const s = servicoDe(a.svc);
  const preco = precoDe(a);
  const recebido = recebidoDe(a);
  const tel = digitos(config.tel);
  return (
    <PubModal
      titulo="Dados do agendamento"
      onFechar={onFechar}
      rodape={
        <>
          {podeCancelar && (
            <button type="button" className="pub-btn ghost danger" onClick={onCancelar}>
              <Icon name="ban" /> Cancelar
            </button>
          )}
          {futuro && tel && (
            <a className="pub-btn wa" href={`https://wa.me/55${tel}`} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" /> Falar com o estúdio
            </a>
          )}
          {!futuro && (
            <button type="button" className="pub-btn" onClick={onFechar}>Fechar</button>
          )}
        </>
      }
    >
      <div className="pub-review-sec">
        <h3><Icon name="calendar" /> Agendamento</h3>
        <Dados
          itens={[
            ["Status", <span key="s" className={`pill ${STATUS[a.st].tom}`}>{STATUS[a.st].rotulo}</span>],
            ["Data", capitalizar(somarDias(hoje, a.d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }))],
            ["Horário", <span key="h" className="num">{a.ini} às {paraHora(paraMin(a.ini) + duracaoDe(a))}</span>],
            ["Profissional", profissionalDe(a.pro).nome],
          ]}
        />
      </div>
      <div className="pub-review-sec">
        <h3><Icon name="bottle" /> Serviços</h3>
        <ul className="pub-review-svcs">
          <li><span>{s.nome} <small>{rotuloDuracao(s.dur)}</small></span><b className="num">{brl(s.preco)}</b></li>
          {a.adds.map((id) => (
            <li key={id}><span>+ {adicionalDe(id).nome}</span><b className="num">{brl(adicionalDe(id).preco)}</b></li>
          ))}
        </ul>
        <Dados
          itens={[
            ["Valor total", <b key="t" className="num">{brl(preco)}</b>],
            recebido > 0 && ["Já pago", <span key="p" className="num money-in">{brl(recebido)}</span>],
            ["Observações", a.obs || "—"],
          ]}
        />
      </div>
      {futuro && config.politicaCancelamento.trim() && (
        <div className="pub-policy">
          <h3>Política de cancelamento</h3>
          <TextoFormatado texto={config.politicaCancelamento} />
        </div>
      )}
    </PubModal>
  );
}

function Cancelar({ a, hoje, cliente, onFechar }: { a: Agendamento; hoje: Date; cliente: Cliente; onFechar: () => void }) {
  const { servicoDe, profissionalDe, duracaoDe, atualizarAgendamento } = usePainel();
  const [feito, setFeito] = useState(false);
  const data = somarDias(hoje, a.d);
  const quando = `${capitalizar(data.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }))} às ${a.ini}`;
  const p = profissionalDe(a.pro);

  function confirmar() {
    atualizarAgendamento(
      a.id,
      { st: "cancelado" },
      { acao: "Cancelado pela cliente", detalhe: `${cliente.nome} · ${servicoDe(a.svc).nome} · ${quando}`, quem: cliente.nome },
    );
    setFeito(true);
  }

  return (
    <PubModal
      compacto
      titulo={feito ? "Horário cancelado" : "Cancelar este horário?"}
      onFechar={onFechar}
      rodape={
        feito ? (
          <button type="button" className="pub-btn" onClick={onFechar}>Fechar</button>
        ) : (
          <>
            <button type="button" className="pub-btn ghost cancel-sim" onClick={confirmar}>Cancelar horário</button>
            <button type="button" className="pub-btn" onClick={onFechar}>Manter horário</button>
          </>
        )
      }
    >
      {feito ? (
        <div className="cancel feito">
          <span className="pub-selo sm" aria-hidden="true">
            <svg viewBox="0 0 80 80">
              <circle className="pub-selo-anel" cx="40" cy="40" r="36" />
              <path className="pub-selo-marca" d="M24 41.5l10.5 10.5L56 30" />
            </svg>
          </span>
          <h2 id="pub-modal-titulo">Horário cancelado</h2>
          <p>
            Pronto, {cliente.nome.split(" ")[0]}. Avisamos o estúdio e o horário de <b>{quando.toLowerCase()}</b> ficou livre. Quando quiser,
            é só agendar de novo.
          </p>
        </div>
      ) : (
        <div className="cancel">
          <div className="cancel-bilhete">
            <span className="cancel-data">
              <small>{capitalizar(data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""))}</small>
              <b className="num">{String(data.getDate()).padStart(2, "0")}</b>
              <small>{data.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}</small>
            </span>
            <span className="cancel-txt">
              <b>{servicoDe(a.svc).nome}</b>
              <span className="num"><Icon name="clock" /> {a.ini} às {paraHora(paraMin(a.ini) + duracaoDe(a))}</span>
              <span><Icon name="user" /> {p.nome}</span>
            </span>
          </div>
          <h2 id="pub-modal-titulo">Cancelar este horário?</h2>
          <p>Ele volta a ficar livre na agenda do estúdio. Se mudar de ideia depois, é só agendar de novo.</p>
        </div>
      )}
    </PubModal>
  );
}

function MeusDados({ cliente, config }: { cliente: Cliente; config: Config }) {
  const { salvarCliente } = usePainel();
  const [nome, setNome] = useState(cliente.nome);
  const [nasc, setNasc] = useState(cliente.nasc);
  const [erro, setErro] = useState("");
  const [salvo, setSalvo] = useState(false);
  const mudou = nome.trim() !== cliente.nome || nasc !== cliente.nasc;

  function salvar() {
    if (nome.trim().split(/\s+/).length < 2) return setErro("Informe nome e sobrenome.");
    setErro("");
    salvarCliente({ ...cliente, nome: nome.trim(), nasc }, nome.trim());
    setSalvo(true);
  }

  return (
    <form className="cli-card cli-form" onSubmit={(e) => { e.preventDefault(); salvar(); }} noValidate>
      <div className="field">
        <label htmlFor="m-nome">Nome completo <span className="req">*</span></label>
        <input className="input" id="m-nome" value={nome} onChange={(e) => { setNome(e.target.value); setSalvo(false); }} />
        {erro && <span className="err">{erro}</span>}
      </div>
      <div className="field">
        <span className="label">WhatsApp</span>
        <div className="pub-verified">
          <Icon name="shield" />
          <b className="num">{cliente.tel}</b>
          <span className="pub-ok-tag">Número válido</span>
        </div>
        <span className="hint">É o seu acesso. Para trocar de número, fale com o estúdio.</span>
      </div>
      {config.campoNascimento && (
        <div className="field">
          <label htmlFor="m-nasc">Data de nascimento</label>
          <input className="input" id="m-nasc" type="date" value={nasc} onChange={(e) => { setNasc(e.target.value); setSalvo(false); }} />
        </div>
      )}
      <button type="submit" className="pub-btn full" disabled={!mudou}>
        {salvo && !mudou ? <><Icon name="check" /> Dados salvos</> : "Salvar alterações"}
      </button>
    </form>
  );
}
