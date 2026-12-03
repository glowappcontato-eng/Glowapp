"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { usePainel } from "@/components/painel/painel-context";
import { rotuloDuracao } from "@/components/painel/gaveta";
import { TextoFormatado } from "@/components/texto-formatado";
import { TIPOS_CHAVE, bloqueioDoDia, horariosLivres, indiceSemana, valorPix, type CampoPersonalizado, type Config } from "@/lib/config";
import { brl, emAberto, expedienteDe, capitalizar, digitos, iniciais, inicioDoDia, normalizar, paraHora, paraMin, somarDias } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";
import { Dados, PubModal } from "./modal";
import { Cabecalho, Equipe, Informacoes, Rodape } from "./secoes";
import { SeletorDia } from "./datas";
import { Vitrine } from "./vitrine";
import { VerificarWhatsapp } from "./whatsapp";

/** 1 serviços · 2 profissional · "adds" adicionais · 3 dia e horário · 4 seus dados. */
type Etapa = 1 | 2 | "adds" | 3 | 4 | "fim";
const SEM_PREFERENCIA = "auto";
const dataLonga = (hoje: Date, d: number) =>
  capitalizar(somarDias(hoje, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));

interface Resultado {
  cliente: string;
  pro: string;
  dia: number;
  hora: string;
  servicos: string[];
  adds: string[];
  total: number;
}

export function PaginaPublica() {
  const { slug } = useParams<{ slug: string }>();
  const agora = useAgora();
  const { config } = usePainel();

  if (slug !== config.slug) return <NaoEncontrada />;
  return (
    <div className="pub" style={{ "--tema": /^#[0-9a-f]{6}$/i.test(config.corTema) ? config.corTema : "#E5007D" } as React.CSSProperties}>
      <div className="pub-wrap">
        <Cabecalho config={config} />
        {agora && (config.paginaAtiva ? <Agendamento config={config} agora={agora} /> : <Fechada config={config} />)}
      </div>
      <Rodape />
    </div>
  );
}

function NaoEncontrada() {
  return (
    <main className="pub-404">
      <span className="bubble"><Icon name="search" /></span>
      <h1>Página não encontrada</h1>
      <p>Confira o link que você recebeu. Ele pode ter mudado.</p>
      <Link className="btn btn-soft" href="/">Ir para o GlowApp</Link>
    </main>
  );
}

function Fechada({ config }: { config: Config }) {
  return (
    <div className="pub-body">
      <div className="pub-closed">
        <Icon name="calX" />
        <h2>Agenda online fechada no momento</h2>
        <p>Para marcar um horário, fale com a gente pelo WhatsApp.</p>
        <a className="pub-btn" href={`https://wa.me/55${digitos(config.tel)}`} target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" /> {config.tel}
        </a>
      </div>
    </div>
  );
}

function Agendamento({ config, agora }: { config: Config; agora: Date }) {
  const painel = usePainel();
  const { servicos, categorias, profissionais, agendamentos, bloqueios, clientes, adicionais, duracaoDe, servicoDe, profissionalDe, adicionalDe } = painel;
  const { adicionarAgendamento, salvarCliente, sessaoCliente, entrarCliente, clienteDe } = painel;
  const logada = sessaoCliente ? clienteDe(sessaoCliente) : null;
  const hoje = inicioDoDia(agora);

  const [iniciou, setIniciou] = useState(config.secoes.servicos);
  const [etapa, setEtapa] = useState<Etapa>(1);
  const [sel, setSel] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [pro, setPro] = useState<string | null>(null);
  const [dia, setDia] = useState<number | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  // WhatsApp validado (já vem preenchido quando a cliente entrou pela área da cliente).
  const [tel, setTel] = useState<string | null>(logada?.tel ?? null);
  const [dados, setDados] = useState({ nome: logada?.nome ?? "", nasc: logada?.nasc ?? "" });
  const [obs, setObs] = useState("");
  const [revisando, setRevisando] = useState(false);
  const [respostas, setRespostas] = useState<Record<string, string>>({});
  const [erros, setErros] = useState<Record<string, string>>({});
  const [resultado, setResultado] = useState<Resultado | null>(null);
  /** Posição do serviço aberto na vitrine (null = fechada). */
  const [vitrine, setVitrine] = useState<number | null>(null);
  /** A cliente voltou ao passo 1 para somar outro serviço: mantemos a profissional e só refazemos o horário. */
  const [adicionando, setAdicionando] = useState(false);
  /** Adicionais escolhidos na etapa de adicionais (depois da profissional). */
  const [adds, setAdds] = useState<string[]>([]);

  const ativos = servicos.filter((s) => s.ativo && profissionais.some((p) => p.ativo && p.servicos.includes(s.id)));
  // A vitrine só mostra serviços com foto, na mesma ordem das categorias da lista.
  const emVitrine = config.vitrine ? categorias.flatMap((c) => ativos.filter((s) => s.cat === c.id && s.midias?.length)) : [];
  // O mais agendado dos últimos 60 dias ganha o selo "Mais pedido" na vitrine.
  const destaque = (() => {
    const n = new Map<string, number>();
    for (const a of agendamentos) if (a.d >= -60 && a.d <= 0 && a.st === "concluido") n.set(a.svc, (n.get(a.svc) ?? 0) + 1);
    return emVitrine.reduce<{ id?: string; n: number }>((m, s) => ((n.get(s.id) ?? 0) > m.n ? { id: s.id, n: n.get(s.id)! } : m), { n: 0 }).id;
  })();
  // Adicionais que valem para uma lista de serviços.
  const adicionaisDe = (lista: string[]) => adicionais.filter((a) => a.ativo && !a.excluido && a.servicos.some((id) => lista.includes(id)));
  const escolhidos = sel.map(servicoDe);
  const extras = adds.filter((id) => adicionaisDe(sel).some((a) => a.id === id)).map(adicionalDe);
  const dur = escolhidos.reduce((t, s) => t + s.dur, 0) + extras.reduce((t, a) => t + a.dur, 0);
  const total = escolhidos.reduce((t, s) => t + s.preco, 0) + extras.reduce((t, a) => t + a.preco, 0);
  const equipe = profissionais.filter((p) => p.ativo);
  // Estúdio de uma pessoa só: nunca mostra a etapa de profissional nem a seção de equipe.
  const solo = equipe.length === 1;
  const candidatas = equipe.filter((p) => sel.every((id) => p.servicos.includes(id)));
  const campos = config.campos.filter((c) => c.ativo);
  const pix = config.pix.ativo && config.pix.chave.trim() ? config.pix : null;

  // Horários livres de uma profissional (ou de qualquer uma, em "sem preferência").
  const livresDe = (d: number, quem: string) =>
    horariosLivres({ agendamentos, bloqueios, duracaoDe, config, pro: quem, dia: d, dur, hoje, agora, publico: true, expedientePro: expedienteDe(profissionalDe(quem)) });
  const livresNoDia = (d: number) => {
    if (pro && pro !== SEM_PREFERENCIA) return livresDe(d, pro);
    const todos = new Set(candidatas.flatMap((p) => livresDe(d, p.id)));
    return [...todos].sort((a, b) => paraMin(a) - paraMin(b));
  };

  function alternar(id: string) {
    setSel((l) => (l.includes(id) ? l.filter((x) => x !== id) : config.multiplosServicos ? [...l, id] : [id]));
    if (!adicionando) setPro(null);
    setHora(null);
  }

  function irPara(e: Etapa) {
    setEtapa(e);
    requestAnimationFrame(() => document.querySelector(".pub-step")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  // Vai para o dia e horário de `id` (ou de qualquer uma, em "sem preferência") para a lista de serviços dada.
  function abrirHorarios(id: string, lista: string[], extrasIds = adds) {
    const validos = adicionaisDe(lista).filter((a) => extrasIds.includes(a.id));
    const duracao = lista.reduce((t, x) => t + servicoDe(x).dur, 0) + validos.reduce((t, a) => t + a.dur, 0);
    const quem = equipe.filter((p) => lista.every((x) => p.servicos.includes(x)));
    setPro(id);
    setHora(null);
    setAdicionando(false);
    // Primeiro dia com horário livre dentro do limite da agenda.
    const proximos = Array.from({ length: config.limiteDias }, (_, i) => i);
    const livre = proximos.find((d) =>
      id === SEM_PREFERENCIA
        ? quem.some((p) => horariosLivres({ agendamentos, bloqueios, duracaoDe, config, pro: p.id, dia: d, dur: duracao, hoje, agora, publico: true, expedientePro: expedienteDe(p) }).length)
        : horariosLivres({ agendamentos, bloqueios, duracaoDe, config, pro: id, dia: d, dur: duracao, hoje, agora, publico: true, expedientePro: expedienteDe(profissionalDe(id)) }).length,
    );
    setDia(livre ?? 0);
    irPara(3);
  }

  // Com a profissional definida: se há adicionais para esses serviços, a etapa de adicionais vem antes do horário.
  function irParaHorarios(id: string, lista: string[]) {
    setPro(id);
    setHora(null);
    if (adicionaisDe(lista).length) {
      setAdicionando(false);
      irPara("adds");
    } else abrirHorarios(id, lista, []);
  }
  const escolherPro = (id: string) => irParaHorarios(id, sel);
  // Só uma profissional faz o que foi escolhido (e sem "sem preferência"): pula a escolha.
  const proUnica = (lista: string[]) => {
    const quem = equipe.filter((p) => lista.every((x) => p.servicos.includes(x)));
    return quem.length === 1 ? quem[0].id : null;
  };
  const pulaPro = !!proUnica(sel);
  const temAdds = adicionaisDe(sel).length > 0;

  // Segue com a lista de serviços: se a profissional escolhida antes ainda faz tudo, volta direto ao horário.
  function seguirCom(lista: string[]) {
    const quem = equipe.filter((p) => lista.every((x) => p.servicos.includes(x)));
    const mantem = adicionando && pro && (pro === SEM_PREFERENCIA ? config.semPreferencia && quem.length > 1 : quem.some((p) => p.id === pro));
    if (mantem) return irParaHorarios(pro!, lista);
    const unica = proUnica(lista);
    if (unica) return irParaHorarios(unica, lista);
    setAdicionando(false);
    setPro(null);
    setHora(null);
    irPara(2);
  }

  // Botão "Agendar este serviço" da vitrine: soma o serviço (ou troca, se a página só aceita um) e segue.
  function agendarDaVitrine(id: string) {
    setVitrine(null);
    const lista = config.multiplosServicos ? (sel.includes(id) ? sel : [...sel, id]) : [id];
    setSel(lista);
    seguirCom(lista);
  }

  const cadastroDe = (t: string) => clientes.find((c) => digitos(c.tel) === digitos(t));
  /** Cliente que já agendou antes com esse número: o nome vem do cadastro. */
  const conhecida = tel ? cadastroDe(tel) : undefined;

  // Depois de validar o WhatsApp: se já tem cadastro, puxa nome e nascimento.
  function aoVerificar(numero: string) {
    setTel(numero);
    const c = cadastroDe(numero);
    if (c) {
      entrarCliente(c.id);
      setDados({ nome: c.nome, nasc: c.nasc });
    }
    setErros({});
  }

  function revisar() {
    const e: Record<string, string> = {};
    if (dados.nome.trim().split(/\s+/).length < 2) e.nome = "Informe nome e sobrenome.";
    if (config.campoNascimento && !dados.nasc) e.nasc = "Informe sua data de nascimento.";
    setErros(e);
    if (!Object.keys(e).length) setRevisando(true);
  }

  function confirmar() {
    if (!tel) return;
    const e: Record<string, string> = {};
    for (const c of campos) if (c.obrigatorio && !respostas[c.id]?.trim()) e[c.id] = "Resposta obrigatória.";

    const existente = cadastroDe(tel);
    if (existente && config.limiteSimultaneos) {
      const futuros = new Set(
        agendamentos
          .filter((a) => a.cli === existente.id && a.d >= 0 && emAberto(a))
          .map((a) => `${a.d}-${a.pro}`),
      ).size;
      if (futuros >= config.limiteSimultaneos)
        e.geral = `Você já tem ${futuros} ${futuros === 1 ? "agendamento" : "agendamentos"} marcados. O limite é ${config.limiteSimultaneos}. Fale com o estúdio para marcar mais.`;
    }
    setErros(e);
    if (Object.keys(e).length || dia === null || !hora) return;

    // Em "sem preferência", fica com quem tem menos atendimentos no dia entre as que estão livres no horário.
    let quem = pro!;
    if (pro === SEM_PREFERENCIA) {
      const livres = candidatas.filter((p) => livresDe(dia, p.id).includes(hora));
      const carga = (id: string) => agendamentos.filter((a) => a.d === dia && a.pro === id).length;
      quem = livres.sort((a, b) => carga(a.id) - carga(b.id))[0]?.id ?? "";
      if (!quem) return setErros({ geral: "Esse horário acabou de ser ocupado. Escolha outro." });
    } else if (!livresDe(dia, quem).includes(hora)) {
      return setErros({ geral: "Esse horário acabou de ser ocupado. Escolha outro." });
    }

    const nome = dados.nome.trim();
    let cli: string;
    if (existente) {
      cli = existente.id;
      if (existente.nome !== nome || existente.nasc !== dados.nasc)
        salvarCliente({ ...existente, nome, nasc: dados.nasc }, "Link de agendamento");
    } else {
      cli = salvarCliente({ nome, tel, email: "", nasc: dados.nasc, obs: "", desde: 0 }, "Link de agendamento");
    }
    entrarCliente(cli);
    let inicio = paraMin(hora);
    const usados = new Set<string>();
    for (const s of escolhidos) {
      // Cada adicional entra no primeiro serviço em que ele vale.
      const doServico = extras.filter((a) => a.servicos.includes(s.id) && !usados.has(a.id));
      doServico.forEach((a) => usados.add(a.id));
      adicionarAgendamento({
        d: dia, pro: quem, ini: paraHora(inicio), svc: s.id, adds: doServico.map((a) => a.id), cli,
        st: "agendado", origem: "link",
        obs: obs.trim() || undefined,
        respostas: Object.keys(respostas).length ? respostas : undefined,
      });
      inicio += s.dur + doServico.reduce((t, a) => t + a.dur, 0);
    }
    setResultado({ cliente: nome, pro: quem, dia, hora, servicos: sel, adds: extras.map((a) => a.id), total });
    setRevisando(false);
    setEtapa("fim");
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  function recomecar() {
    setSel([]);
    setPro(null);
    setDia(null);
    setHora(null);
    setObs("");
    setRespostas({});
    setErros({});
    setResultado(null);
    setAdicionando(false);
    setVitrine(null);
    setAdds([]);
    setEtapa(1);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  if (etapa === "fim" && resultado) return <Concluido config={config} r={resultado} hoje={hoje} onFechar={recomecar} />;

  const q = normalizar(busca);
  const visiveis = ativos.filter((s) => !q || normalizar(s.nome).includes(q) || normalizar(s.descricao).includes(q));
  const horarios = dia !== null && pro ? livresNoDia(dia) : [];
  // Horários livres de cada dia do limite da agenda (null = estúdio fechado), para as cores do calendário.
  const vagas =
    etapa === 3 && pro
      ? Array.from({ length: config.limiteDias }, (_, d) => {
          const data = somarDias(hoje, d);
          if (!config.horarios[indiceSemana(data)].aberto || bloqueioDoDia(config, data)) return null;
          return livresNoDia(d).length;
        })
      : [];
  const periodos = [
    { rotulo: "Manhã", lista: horarios.filter((h) => paraMin(h) < 12 * 60) },
    { rotulo: "Tarde", lista: horarios.filter((h) => paraMin(h) >= 12 * 60 && paraMin(h) < 18 * 60) },
    { rotulo: "Noite", lista: horarios.filter((h) => paraMin(h) >= 18 * 60) },
  ].filter((p) => p.lista.length);

  return (
    <div className="pub-body">
      {config.aviso.ativo && (config.aviso.titulo || config.aviso.texto) && etapa === 1 && (
        <div className={`pub-aviso ${config.aviso.tipo}`}>
          <Icon name={config.aviso.tipo === "aviso" ? "info" : config.aviso.tipo === "promocao" ? "tag" : "bell"} />
          <span>
            {config.aviso.titulo && <b>{config.aviso.titulo}</b>}
            {config.aviso.texto}
          </span>
        </div>
      )}

      {!iniciou ? (
        <div className="pub-cta-start">
          <button type="button" className="pub-btn lg" onClick={() => setIniciou(true)}>
            <Icon name="calendar" /> Agendar agora
          </button>
        </div>
      ) : (
        <>
          {etapa === 1 && (
            <section className="pub-step">
              <div className="pub-step-head">
                <h2>Escolha {config.multiplosServicos ? "os serviços" : "o serviço"}</h2>
                <p>{config.multiplosServicos ? "Você pode selecionar mais de um." : "Selecione um serviço para continuar."}</p>
              </div>
              {adicionando && (
                <p className="pub-note">
                  <Icon name="info" /> Escolha o serviço que quer somar. Mantemos {pro === SEM_PREFERENCIA ? "a escolha por quem estiver livre" : profissionalDe(pro ?? "")?.nome ?? "a profissional"} e você escolhe o horário de novo.
                </p>
              )}
              {emVitrine.length > 0 && (
                <button type="button" className="pub-reels-btn" onClick={() => setVitrine(0)}>
                  <span className="pub-reels-cards" aria-hidden="true">
                    {emVitrine.slice(0, 3).map((s) => {
                      const capa = s.midias!.find((m) => m.tipo === "foto")?.url ?? s.foto;
                      return <span key={s.id}>{capa ? <img src={capa} alt="" /> : <Icon name="play" />}</span>;
                    })}
                  </span>
                  <span className="pub-reels-txt">
                    <small>Vitrine</small>
                    <b>Veja nossos trabalhos</b>
                    <span>{emVitrine.length} {emVitrine.length === 1 ? "serviço" : "serviços"} em fotos e vídeos. É só deslizar.</span>
                  </span>
                  <span className="pub-reels-play"><Icon name="play" /></span>
                </button>
              )}
              <div className="pub-search">
                <Icon name="search" />
                <input type="search" placeholder="Buscar serviço…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar serviço" />
              </div>
              {categorias.map((c) => {
                const lista = visiveis.filter((s) => s.cat === c.id);
                if (!lista.length) return null;
                return (
                  <div key={c.id} className="pub-cat">
                    <h3 className="pub-sec-title">{c.nome}</h3>
                    <ul className="pub-svcs">
                      {lista.map((s) => {
                        const marcado = sel.includes(s.id);
                        const naVitrine = emVitrine.some((x) => x.id === s.id);
                        const capa = s.foto ?? (naVitrine ? s.midias!.find((m) => m.tipo === "foto")?.url : undefined);
                        return (
                          <li key={s.id} className="pub-svc-li">
                            <button type="button" className={`pub-svc ${marcado ? "on" : ""} ${capa || naVitrine ? "com-foto" : ""}`} aria-pressed={marcado} onClick={() => alternar(s.id)}>
                              {(capa || naVitrine) && <span className="pub-thumb">{capa ? <img src={capa} alt="" /> : <Icon name="play" />}</span>}
                              <span className="pub-svc-txt">
                                <b>{s.nome}</b>
                                {s.descricao && <span>{s.descricao}</span>}
                                <small><Icon name="clock" /> {rotuloDuracao(s.dur)}</small>
                              </span>
                              <b className="pub-price num">{brl(s.preco)}</b>
                              <span className="pub-check" aria-hidden="true">{marcado && <Icon name="check" />}</span>
                            </button>
                            {naVitrine && (
                              <button type="button" className="pub-thumb-play" onClick={() => setVitrine(emVitrine.findIndex((x) => x.id === s.id))} aria-label={`Ver trabalhos de ${s.nome}`}>
                                <Icon name="play" />
                              </button>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              {!visiveis.length && <p className="pub-muted center">Nenhum serviço encontrado.</p>}
            </section>
          )}

          {etapa === 2 && (
            <section className="pub-step">
              <div className="pub-step-head">
                <Voltar onClick={() => irPara(1)} />
                <h2>Escolha a profissional</h2>
                <p>Quem vai cuidar de você.</p>
              </div>
              {candidatas.length ? (
                <div className="pub-pros">
                  {config.semPreferencia && candidatas.length > 1 && (
                    <button type="button" className={`pub-pro ${pro === SEM_PREFERENCIA ? "on" : ""}`} onClick={() => escolherPro(SEM_PREFERENCIA)}>
                      <span className="pub-av any"><Icon name="users" /></span>
                      <b>Sem preferência</b>
                      <span>Escolhemos quem estiver livre</span>
                    </button>
                  )}
                  {candidatas.map((p) => (
                    <button key={p.id} type="button" className={`pub-pro ${pro === p.id ? "on" : ""}`} onClick={() => escolherPro(p.id)}>
                      <span className={`pub-av ${p.foto ? "com-foto" : ""}`}>{p.foto ? <img src={p.foto} alt="" /> : iniciais(p.nome)}</span>
                      <b>{p.nome}</b>
                      <span>{p.cargo}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="pub-empty">
                  Nenhuma profissional faz todos esses serviços no mesmo horário. Volte e agende um de cada vez.
                </div>
              )}
            </section>
          )}

          {etapa === "adds" && (
            <section className="pub-step">
              <div className="pub-step-head">
                <Voltar onClick={() => irPara(pulaPro ? 1 : 2)} />
                <h2>Quer complementar?</h2>
                <p>Adicionais para o seu atendimento. É opcional: escolha quantos quiser ou pule.</p>
              </div>
              <ul className="pub-adds">
                {adicionaisDe(sel).map((a) => {
                  const on = adds.includes(a.id);
                  return (
                    <li key={a.id}>
                      <button type="button" className={`pub-add ${on ? "on" : ""}`} aria-pressed={on} onClick={() => setAdds((l) => (on ? l.filter((x) => x !== a.id) : [...l, a.id]))}>
                        <span className="pub-add-foto">{a.foto ? <img src={a.foto} alt="" /> : <Icon name="plusCircle" />}</span>
                        <span className="pub-add-txt">
                          <b>{a.nome}</b>
                          {a.descricao && <span>{a.descricao}</span>}
                          <small><Icon name="clock" /> +{rotuloDuracao(a.dur)}</small>
                        </span>
                        <b className="pub-price num">+{brl(a.preco)}</b>
                        <span className="pub-check" aria-hidden="true">{on && <Icon name="check" />}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {etapa === 3 && dia !== null && (
            <section className="pub-step">
              <SeletorDia
                hoje={hoje}
                dia={dia}
                vagas={vagas}
                onDia={(d) => {
                  setDia(d);
                  setHora(null);
                }}
                voltar={<Voltar onClick={() => irPara(temAdds ? "adds" : pulaPro ? 1 : 2)} />}
              />
              {(() => {
                const b = bloqueioDoDia(config, somarDias(hoje, dia));
                if (b) return <div className="pub-empty">Fechado neste dia: {b.motivo}.</div>;
                if (!periodos.length) return <div className="pub-empty">Sem horários livres neste dia. Tente outra data.</div>;
                return periodos.map((p) => (
                  <div key={p.rotulo} className="pub-period">
                    <span className="pub-period-t">{p.rotulo}</span>
                    <div className="pub-slots">
                      {p.lista.map((h) => (
                        <button key={h} type="button" className={`pub-slot num ${hora === h ? "on" : ""}`} aria-pressed={hora === h} onClick={() => setHora(h)}>
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                ));
              })()}
              {config.multiplosServicos && ativos.length > sel.length && (
                <div className="pub-more">
                  <button type="button" className="pub-btn ghost full" onClick={() => { setHora(null); setAdicionando(true); irPara(1); }}>
                    <Icon name="plus" /> Adicionar mais um serviço
                  </button>
                  <span>Você escolhe o horário de novo, já com o tempo somado.</span>
                </div>
              )}
            </section>
          )}

          {etapa === 4 && dia !== null && hora && (
            <section className="pub-step pub-dados">
              <div className="pub-step-head">
                <Voltar onClick={() => irPara(3)} />
                <h2>Seus dados</h2>
                <p>{!tel ? "Primeiro, informe seu WhatsApp." : conhecida ? "Confira e continue para revisar seu agendamento." : "É o seu primeiro agendamento com a gente. Só falta o seu nome."}</p>
              </div>
              <div className="pub-form">
                {!tel ? (
                  <VerificarWhatsapp onVerificado={aoVerificar} />
                ) : (
                  <>
                    {conhecida && (
                      <div className="pub-hello">
                        <span className="pub-hello-av">{iniciais(conhecida.nome)}</span>
                        <span>
                          <b>Olá, {conhecida.nome.split(" ")[0]}!</b>
                          Que bom te ver de novo. Seus dados já estão aqui.
                        </span>
                      </div>
                    )}
                    <div className="field">
                      <span className="label">WhatsApp</span>
                      <div className="pub-verified">
                        <Icon name="shield" />
                        <b className="num">{tel}</b>
                        <span className="pub-ok-tag">Número válido</span>
                        <button
                          type="button"
                          className="pub-link"
                          onClick={() => {
                            setTel(null);
                            setDados({ nome: "", nasc: "" });
                            setErros({});
                          }}
                        >
                          Trocar
                        </button>
                      </div>
                    </div>
                    {/* Nome (e nascimento) só no primeiro agendamento; depois o número já traz tudo. */}
                    {!conhecida && (
                      <div className="field">
                        <label htmlFor="pub-nome">Nome e sobrenome <span className="req">*</span></label>
                        <input
                          className="input"
                          id="pub-nome"
                          autoComplete="name"
                          placeholder="Ex.: Ana Souza"
                          value={dados.nome}
                          onChange={(e) => setDados({ ...dados, nome: e.target.value })}
                          aria-describedby="pub-nome-dica"
                        />
                        {erros.nome ? <span className="err">{erros.nome}</span> : <span className="hint" id="pub-nome-dica">Só o primeiro nome e o sobrenome.</span>}
                      </div>
                    )}
                    {config.campoNascimento && (!conhecida || !conhecida.nasc) && (
                      <div className="field">
                        <label htmlFor="pub-nasc">Data de nascimento <span className="req">*</span></label>
                        <input className="input" id="pub-nasc" type="date" value={dados.nasc} onChange={(e) => setDados({ ...dados, nasc: e.target.value })} />
                        {erros.nasc && <span className="err">{erros.nasc}</span>}
                      </div>
                    )}
                    <button type="button" className="pub-btn full" onClick={revisar}>
                      Revisar agendamento <Icon name="chevRight" />
                    </button>
                  </>
                )}
              </div>

              <aside className="pub-summary">
                <h3>Resumo</h3>
                <ul>
                  {escolhidos.map((s) => (
                    <li key={s.id}>
                      <span>{s.nome}</span>
                      <b className="num">{brl(s.preco)}</b>
                    </li>
                  ))}
                  {extras.map((a) => (
                    <li key={a.id} className="extra">
                      <span>+ {a.nome}</span>
                      <b className="num">{brl(a.preco)}</b>
                    </li>
                  ))}
                </ul>
                <p>
                  <Icon name="calendar" />
                  {dataLonga(hoje, dia)} às {hora}
                </p>
                <p>
                  <Icon name="clock" />
                  <span>
                    Duração de {rotuloDuracao(dur)} <span className="pub-muted">· termina às {paraHora(paraMin(hora) + dur)}</span>
                  </span>
                </p>
                <p>
                  <Icon name="user" />
                  {pro === SEM_PREFERENCIA ? "Sem preferência de profissional" : profissionalDe(pro!).nome}
                </p>
                <div className="pub-total">
                  <span>Total</span>
                  <b className="num">{brl(total)}</b>
                </div>
                {pix && (
                  <div className="pub-pix-note">
                    <Icon name="card" />
                    <span>
                      Para garantir o horário, você paga <b>{brl(valorPix(config, total))}</b> por Pix ao concluir.
                    </span>
                  </div>
                )}
              </aside>
            </section>
          )}

          {revisando && dia !== null && hora && tel && (
            <PubModal
              titulo="Confirme seu agendamento"
              onFechar={() => setRevisando(false)}
              topo={
                <div className="pub-atencao" role="note">
                  <p>
                    <span className="pub-atencao-ico" aria-hidden="true">!</span>
                    Revise seu agendamento
                  </p>
                  <span>Confira data, horário e valores antes de confirmar.</span>
                </div>
              }
              rodape={
                <>
                  <button type="button" className="pub-btn ghost" onClick={() => setRevisando(false)}>
                    <Icon name="arrowLeft" /> Voltar
                  </button>
                  <button type="button" className="pub-btn" onClick={confirmar}>
                    Confirmar agendamento <Icon name="check" />
                  </button>
                </>
              }
            >
              <div className="pub-review-sec">
                <h3><Icon name="calendar" /> Agendamento</h3>
                <Dados
                  itens={[
                    ["Data", dataLonga(hoje, dia)],
                    ["Horário", `${hora} às ${paraHora(paraMin(hora) + dur)}`],
                    ["Profissional", pro === SEM_PREFERENCIA ? "A primeira disponível" : profissionalDe(pro!).nome],
                    ["Duração", rotuloDuracao(dur)],
                  ]}
                />
                <ul className="pub-review-svcs">
                  {escolhidos.map((s) => (
                    <li key={s.id}>
                      <span>{s.nome}</span>
                      <b className="num">{brl(s.preco)}</b>
                    </li>
                  ))}
                  {extras.map((a) => (
                    <li key={a.id} className="extra">
                      <span>+ {a.nome}</span>
                      <b className="num">{brl(a.preco)}</b>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pub-review-sec">
                <h3><Icon name="wallet" /> Pagamento</h3>
                <Dados
                  itens={[
                    ["Valor total", <b key="t" className="num">{brl(total)}</b>],
                    pix && ["Pix para garantir o horário", <b key="p" className="num">{brl(valorPix(config, total))}</b>],
                    pix && config.pix.cobranca !== "total" && ["Restante no dia", <span key="r" className="num">{brl(total - valorPix(config, total))}</span>],
                  ]}
                />
              </div>

              <div className="pub-review-sec">
                <h3><Icon name="user" /> Seus dados</h3>
                <Dados
                  itens={[
                    ["Nome", dados.nome.trim()],
                    ["WhatsApp", <span key="w" className="num">{tel}</span>],
                    config.campoNascimento && !!dados.nasc && ["Nascimento", new Date(`${dados.nasc}T12:00`).toLocaleDateString("pt-BR")],
                  ]}
                />
              </div>

              {campos.length > 0 && (
                <div className="pub-review-sec">
                  <h3><Icon name="form" /> Algumas perguntas</h3>
                  {campos.map((c) => (
                    <CampoResposta
                      key={c.id}
                      campo={c}
                      valor={respostas[c.id] ?? ""}
                      onChange={(v) => setRespostas({ ...respostas, [c.id]: v })}
                      erro={erros[c.id]}
                    />
                  ))}
                </div>
              )}

              <div className="pub-review-sec">
                <div className="field">
                  <label htmlFor="pub-obs">Observações</label>
                  <textarea
                    className="input"
                    id="pub-obs"
                    value={obs}
                    onChange={(e) => setObs(e.target.value)}
                    placeholder="Se precisar, deixe um recado para o estúdio."
                  />
                </div>
              </div>
              {erros.geral && <p className="err pub-review-err" role="alert">{erros.geral}</p>}
            </PubModal>
          )}

          {etapa !== 4 && etapa !== 2 && (
            <div className={`pub-bar ${(etapa === 1 && sel.length) || etapa === "adds" || (etapa === 3 && hora) ? "show" : ""}`}>
              <span className="pub-bar-info">
                {etapa === 3 && dia !== null && hora ? (
                  <>
                    <small>Seu horário</small>
                    <b>
                      {capitalizar(somarDias(hoje, dia).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""))}, {somarDias(hoje, dia).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} · {hora}
                    </b>
                  </>
                ) : (
                  <>
                    <small>
                      {sel.length} {sel.length === 1 ? "serviço" : "serviços"}
                      {extras.length > 0 && <span className="pub-bar-extra"> + {extras.length} {extras.length === 1 ? "adicional" : "adicionais"}</span>} · {rotuloDuracao(dur)}
                    </small>
                    <b className="num">{brl(total)}</b>
                  </>
                )}
              </span>
              <button
                type="button"
                className="pub-bar-btn"
                onClick={() => (etapa === 1 ? seguirCom(sel) : etapa === "adds" ? abrirHorarios(pro!, sel) : irPara(4))}
              >
                {etapa === "adds" && !extras.length ? "Pular" : "Continuar"}
                <span className="pub-bar-seta"><Icon name="chevRight" /></span>
              </button>
            </div>
          )}
        </>
      )}

      {vitrine !== null && emVitrine.length > 0 && (
        <Vitrine
          servicos={emVitrine}
          inicio={vitrine}
          selecionados={sel}
          destaque={destaque}
          categoriaDe={(s) => categorias.find((c) => c.id === s.cat)?.nome ?? ""}
          onAgendar={agendarDaVitrine}
          onFechar={() => setVitrine(null)}
        />
      )}


      {etapa === 1 && (
        <>
          {config.secoes.equipe && !solo && <Equipe equipe={equipe.filter((p) => p.foto)} />}
          <Informacoes config={config} />
        </>
      )}
    </div>
  );
}

function Concluido({ config, r, hoje, onFechar }: { config: Config; r: Resultado; hoje: Date; onFechar: () => void }) {
  const { servicoDe, profissionalDe, adicionalDe } = usePainel();
  const [copiado, setCopiado] = useState(false);
  const pix = config.pix.ativo && config.pix.chave.trim() ? config.pix : null;
  const data = dataLonga(hoje, r.dia);
  const nomes = [...r.servicos.map((id) => servicoDe(id).nome), ...r.adds.map((id) => `+ ${adicionalDe(id).nome}`)].join(", ");
  const valor = valorPix(config, r.total);
  const prazo = pix ? (pix.prazo < 60 ? `${pix.prazo} minutos` : `${pix.prazo / 60} ${pix.prazo === 60 ? "hora" : "horas"}`) : "";
  const mensagem = [
    `Olá! Acabei de agendar pelo link:`,
    `*${nomes}*`,
    `${data} às ${r.hora}`,
    `Profissional: ${profissionalDe(r.pro).nome}`,
    `Nome: ${r.cliente}`,
    pix ? `Segue o comprovante do Pix de ${brl(valor)}.` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const whatsapp = `https://wa.me/55${digitos(config.tel)}?text=${encodeURIComponent(mensagem)}`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(pix!.chave);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="pub-body">
      <section className="pub-done">
        {/* Selo animado: o anel se desenha, o check entra e solta brilhos na cor do estúdio. */}
        <span className={`pub-selo ${pix ? "wait" : ""}`} aria-hidden="true">
          <span className="pub-selo-brilhos">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} style={{ "--a": `${i * 30}deg`, "--d": `${(i % 3) * 60}ms` } as React.CSSProperties} />
            ))}
          </span>
          <svg viewBox="0 0 80 80">
            <circle className="pub-selo-anel" cx="40" cy="40" r="36" />
            <path className="pub-selo-marca" d={pix ? "M40 22v19l12 7" : "M24 41.5l10.5 10.5L56 30"} />
          </svg>
        </span>
        <h2>{pix ? "Falta só o pagamento!" : "Agendamento confirmado!"}</h2>
        <p>
          {r.cliente.split(" ")[0]}, {pix ? "seu horário fica reservado até a gente conferir o Pix." : "te esperamos no dia e horário abaixo."}
        </p>

        <div className="pub-ticket">
          <div><span>Serviço</span><b>{nomes}</b></div>
          <div><span>Quando</span><b>{data} às {r.hora}</b></div>
          <div><span>Profissional</span><b>{profissionalDe(r.pro).nome}</b></div>
          <div><span>Total</span><b className="num">{brl(r.total)}</b></div>
        </div>

        {pix && (
          <div className="pub-pix">
            <h3><Icon name="card" /> Pague {brl(valor)} por Pix</h3>
            <p className="pub-muted">
              {config.pix.cobranca === "total" ? "Valor total do atendimento." : `Sinal para garantir o horário. O restante (${brl(r.total - valor)}) é pago no dia.`}{" "}
              Prazo: {prazo}.
            </p>
            <span className="pub-pix-label">Chave Pix ({TIPOS_CHAVE[pix.tipoChave]})</span>
            <div className="pub-pix-key">
              <code>{pix.chave}</code>
              <button type="button" className="pub-btn sm" onClick={copiar}>
                <Icon name={copiado ? "check" : "copy"} /> {copiado ? "Copiada" : "Copiar"}
              </button>
            </div>
            {(pix.titular || pix.banco) && (
              <p className="pub-muted">
                {pix.titular}
                {pix.titular && pix.banco && " · "}
                {pix.banco}
              </p>
            )}
            {pix.instrucoes && <p>{pix.instrucoes}</p>}
          </div>
        )}

        {config.msgPosAgendamento.trim() && <TextoFormatado className="pub-msg" texto={config.msgPosAgendamento} />}
        {config.politicaCancelamento.trim() && (
          <div className="pub-policy">
            <h3>Política de cancelamento</h3>
            <TextoFormatado texto={config.politicaCancelamento} />
          </div>
        )}

        <div className="pub-done-actions">
          {(config.botaoWhatsapp || pix) && (
            <a className="pub-btn wa" href={whatsapp} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" /> {pix ? "Enviar comprovante pelo WhatsApp" : "Enviar agendamento pelo WhatsApp"}
            </a>
          )}
          <button type="button" className="pub-btn ghost" onClick={onFechar}>
            Fechar
          </button>
        </div>
      </section>
    </div>
  );
}

function Voltar({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="pub-back" onClick={onClick}>
      <Icon name="arrowLeft" /> Voltar
    </button>
  );
}

/** Pergunta personalizada do estúdio, mostrada na revisão do agendamento. */
function CampoResposta({
  campo: c,
  valor,
  onChange,
  erro,
}: {
  campo: CampoPersonalizado;
  valor: string;
  onChange: (v: string) => void;
  erro?: string;
}) {
  const id = `pub-${c.id}`;
  return (
    <div className="field">
      <label htmlFor={id}>
        {c.rotulo} {c.obrigatorio && <span className="req">*</span>}
      </label>
      {c.tipo === "texto" && <input className="input" id={id} value={valor} onChange={(e) => onChange(e.target.value)} />}
      {c.tipo === "paragrafo" && <textarea className="input" id={id} value={valor} onChange={(e) => onChange(e.target.value)} />}
      {c.tipo === "opcoes" && (
        <select className="input" id={id} value={valor} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecione</option>
          {c.opcoes.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      )}
      {c.tipo === "simnao" && (
        <div className="pub-yn" role="radiogroup" aria-labelledby={id} id={id}>
          {["Sim", "Não"].map((o) => (
            <button key={o} type="button" role="radio" aria-checked={valor === o} className={valor === o ? "on" : ""} onClick={() => onChange(o)}>
              {o}
            </button>
          ))}
        </div>
      )}
      {c.ajuda && <span className="hint">{c.ajuda}</span>}
      {erro && <span className="err">{erro}</span>}
    </div>
  );
}
