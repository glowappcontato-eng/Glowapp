"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Gaveta, GavetaCabeca, GavetaRodape, useGaveta } from "@/components/painel/gaveta";
import { usePainel } from "@/components/painel/painel-context";
import { TONS, brl, type Categoria, type Tom } from "@/lib/dados";

export function Categorias() {
  const { categorias, servicos, agendamentos, servicoDe } = usePainel();
  const gaveta = useGaveta<Categoria>();

  // Atendimentos concluídos nos últimos 30 dias, por categoria.
  const atendimentos = new Map<string, number>();
  for (const a of agendamentos) {
    if (a.st !== "concluido" || a.d < -30 || a.d > 0) continue;
    const cat = servicoDe(a.svc).cat;
    atendimentos.set(cat, (atendimentos.get(cat) ?? 0) + 1);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Categorias</h1>
          <p>Organizam seus serviços e dão a cor de cada atendimento na agenda.</p>
        </div>
        <button className="btn btn-primary" onClick={() => gaveta.abrir()}>
          <Icon name="plus" /> Nova categoria
        </button>
      </div>

      <div className="grid-cards">
        {categorias.map((c) => {
          const itens = servicos.filter((s) => s.cat === c.id && !s.excluido);
          const ativos = itens.filter((s) => s.ativo);
          const medio = ativos.length ? ativos.reduce((t, s) => t + s.preco, 0) / ativos.length : 0;
          return (
            <button key={c.id} className={`card tile cat ${TONS[c.tom].cls}`} onClick={() => gaveta.abrir(c)}>
              <span className="tile-head">
                <span className="cat-chip"><Icon name="tag" /></span>
                <span>
                  <b>{c.nome}</b>
                  <span>{itens.length} {itens.length === 1 ? "serviço" : "serviços"}</span>
                </span>
              </span>
              {c.descricao && <p>{c.descricao}</p>}
              <span className="tile-stats">
                <span>
                  <span>Preço médio</span>
                  <b className="num">{ativos.length ? brl(medio) : "—"}</b>
                </span>
                <span>
                  <span>Atendimentos (30d)</span>
                  <b className="num">{atendimentos.get(c.id) ?? 0}</b>
                </span>
              </span>
            </button>
          );
        })}
        <button className="card tile add" onClick={() => gaveta.abrir()}>
          <Icon name="plusCircle" />
          Nova categoria
        </button>
      </div>

      <Gaveta aberta={gaveta.aberta} onFechar={gaveta.fechar} rotulo={gaveta.item ? "Editar categoria" : "Nova categoria"}>
        {gaveta.versao > 0 && <FormCategoria key={gaveta.versao} categoria={gaveta.item} onFechar={gaveta.fechar} />}
      </Gaveta>
    </>
  );
}

function FormCategoria({ categoria, onFechar }: { categoria: Categoria | null; onFechar: () => void }) {
  const { categorias, servicos, salvarCategoria, removerCategoria, avisar } = usePainel();
  const usados = new Set(categorias.map((c) => c.tom));
  const livre = (Object.keys(TONS).map(Number) as Tom[]).find((t) => !usados.has(t)) ?? 1;
  const [nome, setNome] = useState(categoria?.nome ?? "");
  const [descricao, setDescricao] = useState(categoria?.descricao ?? "");
  const [tom, setTom] = useState<Tom>(categoria?.tom ?? livre);
  const [erro, setErro] = useState(false);
  const emUso = categoria ? servicos.filter((s) => s.cat === categoria.id && !s.excluido).length : 0;

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return setErro(true);
    salvarCategoria({ id: categoria?.id, nome: nome.trim(), descricao: descricao.trim(), tom });
    avisar(categoria ? "Categoria atualizada." : `Categoria ${nome.trim()} criada.`);
    onFechar();
  }

  function excluir() {
    if (!categoria) return;
    removerCategoria(categoria.id);
    avisar(`Categoria ${categoria.nome} excluída.`);
    onFechar();
  }

  return (
    <>
      <GavetaCabeca titulo={categoria ? "Editar categoria" : "Nova categoria"} icone="tag" onFechar={onFechar} />
      <form id="f-categoria" className="drawer-body" onSubmit={salvar} noValidate>
        <div className="field">
          <label htmlFor="cat-nome">Nome <span className="req">*</span></label>
          <input className="input" id="cat-nome" value={nome} onChange={(e) => setNome(e.target.value)} autoFocus={!categoria} autoComplete="off" placeholder="Ex.: Facial" />
          {erro && !nome.trim() && <span className="err">Informe o nome da categoria.</span>}
        </div>
        <div className="field">
          <label htmlFor="cat-desc">Descrição</label>
          <textarea className="input" id="cat-desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="O que entra nesta categoria." />
        </div>
        <fieldset className="field">
          <legend className="label mb-1.5">Cor na agenda</legend>
          <div className="swatches">
            {(Object.keys(TONS).map(Number) as Tom[]).map((t) => (
              <label key={t} className="swatch" style={{ background: TONS[t].cor }} title={TONS[t].nome}>
                <input type="radio" name="tom" checked={tom === t} onChange={() => setTom(t)} aria-label={TONS[t].nome} />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <span className="label">Prévia</span>
          <div className={`appt ${TONS[tom].cls}`} style={{ position: "static", height: 64 }}>
            <span className="meta num">10:00 – 11:00</span>
            <b>Nome da cliente</b>
            <span className="svc">{nome.trim() || "Nome da categoria"}</span>
          </div>
        </div>

        {categoria && (
          <div className="danger-zone">
            {emUso ? (
              <span>Para excluir, mova antes os {emUso} serviços desta categoria.</span>
            ) : (
              <>
                <span>Nenhum serviço usa esta categoria.</span>
                <button type="button" className="btn btn-danger btn-sm" onClick={excluir}>Excluir</button>
              </>
            )}
          </div>
        )}
      </form>
      <GavetaRodape form="f-categoria" onFechar={onFechar} rotulo={categoria ? "Salvar" : "Criar"} />
    </>
  );
}
