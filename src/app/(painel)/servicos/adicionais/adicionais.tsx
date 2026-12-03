"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { DURACOES, Interruptor, rotuloDuracao, useGaveta } from "@/components/painel/gaveta";
import { FotoQuadrada } from "@/components/painel/midias";
import { usePainel } from "@/components/painel/painel-context";
import { brl, lerValor, type Adicional, type Edicao } from "@/lib/dados";
import { useDataCadastro } from "../servicos";

export function Adicionais() {
  const { adicionais, servicos, salvarAdicional, avisar } = usePainel();
  const gaveta = useGaveta<Adicional>();
  const dataDe = useDataCadastro();

  if (gaveta.aberta) return <FormAdicional key={gaveta.versao} adicional={gaveta.item} onFechar={gaveta.fechar} />;

  const lista = adicionais.filter((a) => !a.excluido);
  const nomeSvc = (id: string) => servicos.find((s) => s.id === id)?.nome ?? "";

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Adicionais</h1>
          <p>Extras que a cliente pode somar ao serviço, como uma máscara de LED. Aparecem depois de escolher a profissional.</p>
        </div>
        <button className="btn btn-primary" onClick={() => gaveta.abrir()}>
          <Icon name="plus" /> Novo adicional
        </button>
      </div>

      <section className="card overflow-hidden">
        {lista.length > 0 && (
          <div className="cad-cab" aria-hidden="true">
            <span>Adicional</span>
            <span>Status</span>
            <span>Duração</span>
            <span>Valor</span>
            <span />
          </div>
        )}
        {lista.map((a) => {
          const svcs = a.servicos.map(nomeSvc).filter(Boolean);
          return (
            <div key={a.id} className={`cad-row ${a.ativo ? "" : "off"}`}>
              <span className="cad-nome">
                <span className="cad-thumb">{a.foto ? <img src={a.foto} alt="" /> : <Icon name="plusCircle" />}</span>
                <span className="min-w-0">
                  <b>{a.nome}</b>
                  <span>{svcs.length ? `Em ${svcs.length === 1 ? svcs[0] : `${svcs.length} serviços`}` : "Nenhum serviço associado"}</span>
                  <small>Criado em {dataDe(a.criado)}</small>
                </span>
              </span>
              <Interruptor
                checked={a.ativo}
                onChange={(v) => {
                  salvarAdicional({ ...a, ativo: v });
                  avisar(`${a.nome} ${v ? "ativado" : "desativado"}.`);
                }}
              >
                <span className="sr-only">{a.nome}: </span>
                <span className="cad-st">{a.ativo ? "Ativo" : "Inativo"}</span>
              </Interruptor>
              <span className="num cad-dur"><Icon name="clock" /> +{rotuloDuracao(a.dur)}</span>
              <b className="num cad-preco">{brl(a.preco)}</b>
              <button type="button" className="btn btn-ghost btn-sm cad-edit" onClick={() => gaveta.abrir(a)}>
                <Icon name="edit" /> <span>Editar</span>
              </button>
            </div>
          );
        })}
        {!lista.length && (
          <div className="empty">
            <Icon name="plusCircle" />
            <span>Nenhum adicional cadastrado.</span>
            <button className="btn btn-soft btn-sm" onClick={() => gaveta.abrir()}>Cadastrar o primeiro</button>
          </div>
        )}
      </section>
    </>
  );
}

function FormAdicional({ adicional, onFechar }: { adicional: Adicional | null; onFechar: () => void }) {
  const { servicos, categorias, salvarAdicional, removerAdicional, avisar, abrirDialogo } = usePainel();
  const dataDe = useDataCadastro();
  const disponiveis = servicos.filter((s) => !s.excluido);
  const [ativo, setAtivo] = useState(adicional?.ativo ?? true);
  const [nome, setNome] = useState(adicional?.nome ?? "");
  const [descricao, setDescricao] = useState(adicional?.descricao ?? "");
  const [dur, setDur] = useState(adicional?.dur ?? 15);
  const [preco, setPreco] = useState(adicional ? String(adicional.preco) : "");
  const [foto, setFoto] = useState<string | undefined>(adicional?.foto);
  const [fotoEdicao, setFotoEdicao] = useState<Edicao | undefined>(adicional?.fotoEdicao);
  const [obs, setObs] = useState(adicional?.obs ?? "");
  const [svcs, setSvcs] = useState<string[]>(adicional?.servicos ?? disponiveis.map((s) => s.id));
  const [erro, setErro] = useState(false);
  const valor = lerValor(preco);
  const todos = disponiveis.length > 0 && disponiveis.every((s) => svcs.includes(s.id));

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim() || preco === "" || !(valor >= 0)) {
      setErro(true);
      avisar("Confira os campos marcados.", "alerta");
      return;
    }
    salvarAdicional({
      id: adicional?.id,
      nome: nome.trim(),
      descricao: descricao.trim(),
      dur,
      preco: valor,
      ativo,
      foto,
      fotoEdicao: foto ? fotoEdicao : undefined,
      obs: obs.trim(),
      servicos: svcs,
      criado: adicional?.criado,
    });
    avisar(adicional ? "Adicional salvo." : `${nome.trim()} cadastrado.`);
    onFechar();
  }

  function excluir() {
    if (!adicional) return;
    abrirDialogo({
      tipo: "perigo",
      titulo: "Excluir adicional?",
      texto: (
        <>
          <b>{adicional.nome}</b> deixa de aparecer para as clientes. Os atendimentos em que ele entrou continuam nos relatórios.
        </>
      ),
      ok: "Sim, excluir",
      onOk: () => {
        removerAdicional(adicional.id);
        onFechar();
        avisar(`${adicional.nome} excluído.`);
      },
    });
  }

  return (
    <>
      <div className="pro-ed-top">
        <button type="button" className="icon-btn" onClick={onFechar} aria-label="Voltar para adicionais">
          <Icon name="arrowLeft" />
        </button>
        <div className="pro-ed-tit">
          <span className="hint">Adicionais</span>
          <h1>{adicional ? "Editar adicional" : "Novo adicional"}</h1>
        </div>
        <div className="pro-ed-acoes">
          {adicional && (
            <button type="button" className="btn btn-danger" onClick={excluir}>
              <Icon name="trash" /> <span className="so-pc">Excluir</span>
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onFechar}>Cancelar</button>
          <button type="submit" form="f-adicional" className="btn btn-primary">
            <Icon name="check" /> {adicional ? "Salvar" : "Cadastrar"}
          </button>
        </div>
      </div>

      <form id="f-adicional" className="pro-ed" onSubmit={salvar} noValidate>
        <aside className="card pro-ed-perfil cad-perfil">
          <span className="cad-capa">{foto ? <img src={foto} alt="" /> : <Icon name="plusCircle" />}</span>
          <b className="pro-ed-nome">{nome.trim() || "Nome do adicional"}</b>
          <span className={`pill ${ativo ? "ok" : "done"}`}>{ativo ? "Ativo" : "Inativo"}</span>
          <dl className="cad-resumo">
            <div><dt>Valor</dt><dd className="num">{preco === "" || !(valor >= 0) ? "—" : `+ ${brl(valor)}`}</dd></div>
            <div><dt>Tempo extra</dt><dd className="num">+{rotuloDuracao(dur)}</dd></div>
            <div><dt>Serviços</dt><dd className="num">{svcs.length} de {disponiveis.length}</dd></div>
            <div><dt>Criado em</dt><dd className="num">{adicional ? dataDe(adicional.criado) : "Hoje"}</dd></div>
          </dl>
        </aside>

        <div className="pro-ed-main">
          <section className="card pro-ed-sec">
            <h2><span className="chip-ico"><Icon name="plusCircle" /></span>Dados básicos</h2>
            <div className="field">
              <label htmlFor="a-status">Status</label>
              <select className="input" id="a-status" value={ativo ? "1" : "0"} onChange={(e) => setAtivo(e.target.value === "1")}>
                <option value="1">Ativo (a cliente pode somar ao agendar)</option>
                <option value="0">Inativo (não aparece para a cliente)</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="a-nome">Nome do adicional <span className="req">*</span></label>
              <input className="input" id="a-nome" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus={!adicional} autoComplete="off" placeholder="Ex.: Máscara de LED" />
              {erro && !nome.trim() && <span className="err">Informe o nome do adicional.</span>}
            </div>
            <div className="field">
              <label htmlFor="a-desc">Descrição</label>
              <textarea className="input" id="a-desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Opcional. Aparece para a cliente: o ideal é uma frase curta dizendo o benefício." />
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="a-dur">Duração <span className="req">*</span></label>
                <select className="input" id="a-dur" value={dur} onChange={(e) => setDur(Number(e.target.value))}>
                  {DURACOES.filter((d) => d <= 60).map((d) => (
                    <option key={d} value={d}>+{rotuloDuracao(d)}</option>
                  ))}
                </select>
                <span className="hint">Somada ao serviço na hora de achar horários livres.</span>
              </div>
              <div className="field">
                <label htmlFor="a-preco">Valor (R$) <span className="req">*</span></label>
                <input className="input num" id="a-preco" inputMode="decimal" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0,00" />
                {erro && (preco === "" || !(valor >= 0)) && <span className="err">Informe um valor válido.</span>}
              </div>
            </div>
            <div className="field">
              <span className="label">Foto do adicional</span>
              <FotoQuadrada
                foto={foto}
                edicao={fotoEdicao}
                onChange={(f, e) => {
                  setFoto(f);
                  setFotoEdicao(e);
                }}
                avisar={avisar}
                nome={nome.trim()}
                preco={valor > 0 ? brl(valor) : undefined} vazio="plusCircle" />
            </div>
            <div className="field">
              <label htmlFor="a-obs">Observações internas</label>
              <textarea className="input" id="a-obs" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Opcional. Só a equipe vê, por exemplo: não fazer em gestantes." />
            </div>
          </section>

          <section className="card pro-ed-sec">
            <h2><span className="chip-ico"><Icon name="layers" /></span>Em quais serviços aparece</h2>
            <p className="hint pro-ed-desc">A cliente só vê o adicional quando escolhe um dos serviços marcados.</p>
            <label className="addon cad-todas">
              <input type="checkbox" checked={todos} onChange={(e) => setSvcs(e.target.checked ? disponiveis.map((s) => s.id) : [])} />
              <b>Selecionar todos os serviços</b>
              <span className="price">{svcs.length} de {disponiveis.length}</span>
            </label>
            {categorias.map((c) => {
              const lista = disponiveis.filter((s) => s.cat === c.id);
              if (!lista.length) return null;
              return (
                <div key={c.id} className="cad-grupo">
                  <span className="label">{c.nome}</span>
                  <div className="addons">
                    {lista.map((s) => (
                      <label key={s.id} className="addon">
                        <input type="checkbox" checked={svcs.includes(s.id)} onChange={(e) => setSvcs((l) => (e.target.checked ? [...l, s.id] : l.filter((x) => x !== s.id)))} />
                        {s.nome}
                        {!s.ativo && <span className="price">inativo</span>}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
            {!svcs.length && <span className="err">Sem nenhum serviço marcado, o adicional não aparece para a cliente.</span>}
          </section>
        </div>
      </form>
    </>
  );
}
