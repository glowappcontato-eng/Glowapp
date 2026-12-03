"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Busca, DURACOES, Interruptor, rotuloDuracao, useGaveta } from "@/components/painel/gaveta";
import { FotoQuadrada, MidiasVitrine } from "@/components/painel/midias";
import { usePainel } from "@/components/painel/painel-context";
import { TONS, brl, emAberto, iniciais, inicioDoDia, lerValor, normalizar, somarDias, type Edicao, type Midia, type Servico } from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

/** "12/04/2026" a partir do deslocamento em dias. */
export function useDataCadastro() {
  const agora = useAgora();
  return (d?: number) => (agora && d !== undefined ? somarDias(inicioDoDia(agora), d).toLocaleDateString("pt-BR") : "—");
}

export function Servicos() {
  const { servicos, categorias, profissionais, config, salvarServico, ordenarServicos, avisar } = usePainel();
  const [filtro, setFiltro] = useState<string>("todas");
  const [busca, setBusca] = useState("");
  const gaveta = useGaveta<Servico>();
  const dataDe = useDataCadastro();
  /** Ordenar: serviço sendo arrastado (só pela alça), linha sob ele e a linha que acabou de mudar de lugar. */
  const [pega, setPega] = useState<string | null>(null);
  const [arrastando, setArrastando] = useState<{ cat: string; id: string } | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const [movido, setMovido] = useState<string | null>(null);

  // Criar ou editar abre o serviço em tela inteira, no lugar da lista.
  if (gaveta.aberta)
    return <FormServico key={gaveta.versao} servico={gaveta.item} catInicial={filtro === "todas" ? undefined : filtro} onFechar={gaveta.fechar} />;

  const lista = servicos.filter((s) => !s.excluido);
  const quemFaz = (id: string) => profissionais.filter((p) => !p.excluido && p.servicos.includes(id));
  const q = normalizar(busca);
  const visiveis = lista.filter((s) => !q || normalizar(s.nome).includes(q));
  const grupos = categorias
    .filter((c) => filtro === "todas" || c.id === filtro)
    .map((c) => ({ cat: c, itens: visiveis.filter((s) => s.cat === c.id) }))
    .filter((g) => g.itens.length || (!q && filtro !== "todas"));

  // Busca ligada mostra só parte da categoria: aí não dá para ordenar.
  const podeOrdenar = !q;
  function mover(itens: Servico[], id: string, para: number) {
    const ids = itens.map((x) => x.id);
    const de = ids.indexOf(id);
    if (de < 0 || para < 0 || para >= ids.length || de === para) return;
    ids.splice(de, 1);
    ids.splice(para, 0, id);
    ordenarServicos(ids);
    setMovido(id);
    setTimeout(() => setMovido((v) => (v === id ? null : v)), 700);
  }
  const soltarArrasto = () => {
    setPega(null);
    setArrastando(null);
    setSobre(null);
  };

  function alternar(s: Servico, ativo: boolean) {
    salvarServico({ ...s, ativo }, quemFaz(s.id).map((p) => p.id));
    avisar(`${s.nome} ${ativo ? "ativado" : "desativado"}.`);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Serviços</h1>
          <p>
            {lista.filter((s) => s.ativo).length} serviços ativos em {categorias.length} categorias
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => gaveta.abrir()} disabled={!categorias.length}>
          <Icon name="plus" /> Novo serviço
        </button>
      </div>

      <section className="card overflow-hidden">
        <div className="filters">
          <button className="chipf" aria-pressed={filtro === "todas"} onClick={() => setFiltro("todas")}>Todas</button>
          {categorias.map((c) => (
            <button key={c.id} className="chipf" aria-pressed={filtro === c.id} onClick={() => setFiltro(c.id)}>
              {c.nome}
            </button>
          ))}
          <Busca valor={busca} onChange={setBusca} placeholder="Buscar serviço" />
        </div>
        {!grupos.length && (
          <div className="empty">
            <Icon name="search" />
            <span>
              {categorias.length ? "Nenhum serviço encontrado." : "Crie uma categoria antes de cadastrar serviços."}
            </span>
            {!categorias.length && <Link className="btn btn-soft btn-sm" href="/servicos/categorias">Criar categoria</Link>}
          </div>
        )}
      </section>

      {grupos.map(({ cat, itens }) => (
        <section key={cat.id} className="card overflow-hidden">
          <div className="card-head">
            <span className={`cat-chip ${TONS[cat.tom].cls}`}><Icon name="layers" /></span>
            <span>
              <h2>{cat.nome}</h2>
              <span className="hint">
                {itens.length} {itens.length === 1 ? "serviço" : "serviços"}
                {podeOrdenar && itens.length > 1 && " · arraste ou use as setas para mudar a ordem na página de agendamento"}
              </span>
            </span>
          </div>
          {itens.length > 0 && (
            <div className="cad-cab" aria-hidden="true">
              <span>Serviço</span>
              <span>Status</span>
              <span>Duração</span>
              <span>Valor</span>
              <span />
            </div>
          )}
          {itens.map((s, i) => {
            const pros = quemFaz(s.id);
            const naVitrine = config.vitrine && !!s.midias?.length;
            const ordenavel = podeOrdenar && itens.length > 1;
            return (
              <div
                key={s.id}
                className={`cad-row ${s.ativo ? "" : "off"} ${arrastando?.id === s.id ? "arrastando" : ""} ${sobre === s.id ? "sobre" : ""} ${movido === s.id ? "movido" : ""}`}
                draggable={ordenavel && pega === s.id}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  setArrastando({ cat: cat.id, id: s.id });
                }}
                onDragOver={(e) => {
                  if (arrastando?.cat !== cat.id) return;
                  e.preventDefault();
                  if (sobre !== s.id) setSobre(s.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (arrastando?.cat === cat.id) mover(itens, arrastando.id, i);
                  soltarArrasto();
                }}
                onDragEnd={soltarArrasto}
              >
                <span className="cad-nome">
                  {ordenavel && (
                    <span className="cad-ordem">
                      <span
                        className="cad-pega"
                        onPointerDown={() => setPega(s.id)}
                        onPointerUp={() => setPega(null)}
                        title="Arraste para mudar a ordem"
                        aria-hidden="true"
                      >
                        <Icon name="grip" />
                      </span>
                      <span className="cad-setas">
                        <button type="button" onClick={() => mover(itens, s.id, i - 1)} disabled={i === 0} aria-label={`Subir ${s.nome}`}>
                          <Icon name="chevUp" />
                        </button>
                        <button type="button" onClick={() => mover(itens, s.id, i + 1)} disabled={i === itens.length - 1} aria-label={`Descer ${s.nome}`}>
                          <Icon name="chevDown" />
                        </button>
                      </span>
                    </span>
                  )}
                  <span className="cad-thumb">{s.foto ? <img src={s.foto} alt="" /> : <Icon name="bottle" />}</span>
                  <span className="min-w-0">
                    <b>{s.nome}</b>
                    <span>
                      {pros.length ? pros.map((p) => p.nome.split(" ")[0]).join(", ") : "Nenhuma profissional"}
                      {naVitrine && <em className="cad-vit"><Icon name="play" /> Na vitrine</em>}
                    </span>
                    <small>Criado em {dataDe(s.criado)}</small>
                  </span>
                </span>
                <Interruptor checked={s.ativo} onChange={(v) => alternar(s, v)}>
                  <span className="sr-only">{s.nome}: </span>
                  <span className="cad-st">{s.ativo ? "Ativo" : "Inativo"}</span>
                </Interruptor>
                <span className="num cad-dur"><Icon name="clock" /> {rotuloDuracao(s.dur)}</span>
                <b className="num cad-preco">{brl(s.preco)}</b>
                <button type="button" className="btn btn-ghost btn-sm cad-edit" onClick={() => gaveta.abrir(s)}>
                  <Icon name="edit" /> <span>Editar</span>
                </button>
              </div>
            );
          })}
          {!itens.length && (
            <div className="empty">
              <span>Nenhum serviço nesta categoria ainda.</span>
            </div>
          )}
        </section>
      ))}
    </>
  );
}

function FormServico({ servico, catInicial, onFechar }: { servico: Servico | null; catInicial?: string; onFechar: () => void }) {
  const { categorias, profissionais, agendamentos, config, salvarServico, removerServico, avisar, abrirDialogo } = usePainel();
  const dataDe = useDataCadastro();
  const equipe = profissionais.filter((p) => !p.excluido);
  const [nome, setNome] = useState(servico?.nome ?? "");
  const [cat, setCat] = useState(servico?.cat ?? catInicial ?? categorias[0]?.id ?? "");
  const [dur, setDur] = useState(servico?.dur ?? 60);
  const [preco, setPreco] = useState(servico ? String(servico.preco) : "");
  const [descricao, setDescricao] = useState(servico?.descricao ?? "");
  const [ativo, setAtivo] = useState(servico?.ativo ?? true);
  const [foto, setFoto] = useState<string | undefined>(servico?.foto);
  const [fotoEdicao, setFotoEdicao] = useState<Edicao | undefined>(servico?.fotoEdicao);
  const [midias, setMidias] = useState<Midia[]>(servico?.midias ?? []);
  const [comissao, setComissao] = useState(String(servico?.comissao ?? 40));
  const pct = lerValor(comissao);
  const [pros, setPros] = useState<string[]>(
    servico ? equipe.filter((p) => p.servicos.includes(servico.id)).map((p) => p.id) : equipe.filter((p) => p.ativo).map((p) => p.id),
  );
  const [erro, setErro] = useState(false);
  const valor = lerValor(preco);
  const todas = equipe.length > 0 && equipe.every((p) => pros.includes(p.id));
  const futuros = servico ? agendamentos.filter((a) => a.svc === servico.id && a.d >= 0 && emAberto(a)).length : 0;
  const categoria = categorias.find((c) => c.id === cat);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || !(valor >= 0) || preco === "") {
      setErro(true);
      avisar("Confira os campos marcados.", "alerta");
      return;
    }
    salvarServico(
      {
        id: servico?.id,
        nome: nome.trim(),
        cat,
        dur,
        preco: valor,
        descricao: descricao.trim(),
        comissao: pct >= 0 && pct <= 100 ? pct : 0,
        ativo,
        foto,
      fotoEdicao: foto ? fotoEdicao : undefined,
        midias,
        criado: servico?.criado,
      },
      pros,
    );
    avisar(servico ? "Serviço salvo." : `${nome.trim()} cadastrado.`);
    onFechar();
  }

  function excluir() {
    if (!servico) return;
    if (futuros > 0) {
      abrirDialogo({
        tipo: "aviso",
        titulo: "Ainda tem agendamentos",
        texto: (
          <>
            <b>{servico.nome}</b> tem {futuros} {futuros === 1 ? "agendamento futuro" : "agendamentos futuros"}. Remarque ou cancele antes de excluir,
            ou só desative o serviço.
          </>
        ),
        ok: "Entendi",
      });
      return;
    }
    abrirDialogo({
      tipo: "perigo",
      titulo: "Excluir serviço?",
      texto: (
        <>
          <b>{servico.nome}</b> sai da lista e da página de agendamento. Os atendimentos já feitos continuam nos relatórios.
        </>
      ),
      ok: "Sim, excluir",
      onOk: () => {
        removerServico(servico.id);
        onFechar();
        avisar(`${servico.nome} excluído.`);
      },
    });
  }

  return (
    <>
      <div className="pro-ed-top">
        <button type="button" className="icon-btn" onClick={onFechar} aria-label="Voltar para serviços">
          <Icon name="arrowLeft" />
        </button>
        <div className="pro-ed-tit">
          <span className="hint">Serviços</span>
          <h1>{servico ? "Editar serviço" : "Novo serviço"}</h1>
        </div>
        <div className="pro-ed-acoes">
          {servico && (
            <button type="button" className="btn btn-danger" onClick={excluir}>
              <Icon name="trash" /> <span className="so-pc">Excluir</span>
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onFechar}>Cancelar</button>
          <button type="submit" form="f-servico" className="btn btn-primary">
            <Icon name="check" /> {servico ? "Salvar" : "Cadastrar"}
          </button>
        </div>
      </div>

      <form id="f-servico" className="pro-ed" onSubmit={salvar} noValidate>
        <aside className="card pro-ed-perfil cad-perfil">
          <span className="cad-capa">{foto ? <img src={foto} alt="" /> : <Icon name="bottle" />}</span>
          <b className="pro-ed-nome">{nome.trim() || "Nome do serviço"}</b>
          <span className="hint">{categoria?.nome ?? "Sem categoria"}</span>
          <span className={`pill ${ativo ? "ok" : "done"}`}>{ativo ? "Ativo" : "Inativo"}</span>
          <dl className="cad-resumo">
            <div><dt>Valor</dt><dd className="num">{preco === "" || !(valor >= 0) ? "—" : brl(valor)}</dd></div>
            <div><dt>Duração</dt><dd className="num">{rotuloDuracao(dur)}</dd></div>
            <div><dt>Criado em</dt><dd className="num">{servico ? dataDe(servico.criado) : "Hoje"}</dd></div>
            {config.vitrine && <div><dt>Vitrine</dt><dd>{midias.length ? `${midias.length} de 3` : "Fora"}</dd></div>}
          </dl>
        </aside>

        <div className="pro-ed-main">
          <section className="card pro-ed-sec">
            <h2><span className="chip-ico"><Icon name="bottle" /></span>Dados do serviço</h2>
            <div className="field">
              <label htmlFor="s-status">Status</label>
              <select className="input" id="s-status" value={ativo ? "1" : "0"} onChange={(e) => setAtivo(e.target.value === "1")}>
                <option value="1">Ativo (aparece para agendar)</option>
                <option value="0">Inativo (some da página de agendamento)</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="s-nome">Nome <span className="req">*</span></label>
              <input className="input" id="s-nome" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus={!servico} autoComplete="off" placeholder="Ex.: Limpeza de pele profunda" />
              {erro && !nome.trim() && <span className="err">Informe o nome do serviço.</span>}
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="s-cat">Categoria</label>
                <select className="input" id="s-cat" value={cat} onChange={(e) => setCat(e.target.value)}>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="s-dur">Duração</label>
                <select className="input" id="s-dur" value={dur} onChange={(e) => setDur(Number(e.target.value))}>
                  {DURACOES.filter((d) => d >= 15).map((d) => (
                    <option key={d} value={d}>{rotuloDuracao(d)}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="s-preco">Valor (R$) <span className="req">*</span></label>
                <input className="input num" id="s-preco" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0,00" />
                {erro && (preco === "" || !(valor >= 0)) && <span className="err">Informe um valor válido.</span>}
              </div>
              {config.comissao === "servico" && (
                <div className="field">
                  <label htmlFor="s-com">Comissão (%)</label>
                  <input className="input num" id="s-com" inputMode="decimal" value={comissao} onChange={(e) => setComissao(e.target.value)} />
                </div>
              )}
            </div>
            <div className="field">
              <label htmlFor="s-desc">Descrição</label>
              <textarea className="input" id="s-desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Aparece para a cliente no link de agendamento." />
            </div>
          </section>

          <section className="card pro-ed-sec">
            <h2><span className="chip-ico"><Icon name="image" /></span>Foto de capa</h2>
            <p className="hint pro-ed-desc">Aparece pequena e quadrada ao lado do serviço na página de agendamento.</p>
            <FotoQuadrada
                foto={foto}
                edicao={fotoEdicao}
                onChange={(f, e) => {
                  setFoto(f);
                  setFotoEdicao(e);
                }}
                avisar={avisar}
                nome={nome.trim()}
                preco={valor > 0 ? brl(valor) : undefined} />
          </section>

          <section className="card pro-ed-sec">
            <h2>
              <span className="chip-ico"><Icon name="play" /></span>Vitrine de trabalhos
              <span className={`pill ${config.vitrine ? "ok" : "done"} cad-pill`}>{config.vitrine ? "Ligada" : "Desligada"}</span>
            </h2>
            {config.vitrine ? (
              <>
                <p className="hint pro-ed-desc">
                  Até 2 fotos e 1 vídeo de trabalhos já feitos, diferentes da capa. A cliente vê em tela cheia, como nos Reels. Sem nenhuma, o serviço
                  fica fora da vitrine. Use fotos sem rosto ou com autorização da cliente.
                </p>
                <MidiasVitrine midias={midias} onChange={setMidias} avisar={avisar} nome={nome.trim()} preco={valor > 0 ? brl(valor) : undefined} />
              </>
            ) : (
              <div className="cad-trava">
                <Icon name="lock" />
                <span>
                  <b>A vitrine está desligada.</b> Ligue em Configurações › Serviços para colocar até 2 fotos e 1 vídeo neste serviço.
                </span>
                <Link className="btn btn-soft btn-sm" href="/configuracoes?aba=servicos">Ligar vitrine</Link>
              </div>
            )}
          </section>

          <section className="card pro-ed-sec">
            <h2><span className="chip-ico"><Icon name="users" /></span>Quem realiza</h2>
            <label className="addon cad-todas">
              <input type="checkbox" checked={todas} onChange={(e) => setPros(e.target.checked ? equipe.map((p) => p.id) : [])} />
              <b>Selecionar todas</b>
              <span className="price">{pros.length} de {equipe.length}</span>
            </label>
            <div className="addons">
              {equipe.map((p) => (
                <label key={p.id} className="addon">
                  <input
                    type="checkbox"
                    checked={pros.includes(p.id)}
                    onChange={(e) => setPros((l) => (e.target.checked ? [...l, p.id] : l.filter((x) => x !== p.id)))}
                  />
                  <span className="av-sm" style={{ background: p.cor, color: "#fff", width: 28, height: 28, fontSize: 11 }}>{iniciais(p.nome)}</span>
                  {p.nome}
                  {!p.ativo && <span className="price">inativa</span>}
                </label>
              ))}
            </div>
            {!pros.length && <span className="err">Sem ninguém marcado, o serviço não aparece na página de agendamento.</span>}
          </section>
        </div>
      </form>
    </>
  );
}
