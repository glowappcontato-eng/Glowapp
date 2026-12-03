"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Gaveta, GavetaCabeca, GavetaRodape, Interruptor, useGaveta } from "@/components/painel/gaveta";
import { TIPOS_CAMPO, type CampoPersonalizado, type TipoCampo } from "@/lib/config";
import { Secao, type AbaProps } from "./partes";

export function AbaCampos({ r, set }: AbaProps) {
  const gaveta = useGaveta<CampoPersonalizado>();

  function salvar(c: CampoPersonalizado) {
    const existe = r.campos.some((x) => x.id === c.id);
    set({ campos: existe ? r.campos.map((x) => (x.id === c.id ? c : x)) : [...r.campos, c] });
  }

  function mover(i: number, delta: number) {
    const lista = [...r.campos];
    const [item] = lista.splice(i, 1);
    lista.splice(i + delta, 0, item);
    set({ campos: lista });
  }

  return (
    <>
      <Secao
        titulo="Campos personalizados"
        icone="form"
        descricao="Perguntas extras que a cliente responde ao agendar, como alergias ou tipo de pele. As respostas ficam no agendamento."
        acao={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => gaveta.abrir()}>
            <Icon name="plus" /> Novo campo
          </button>
        }
      >
        {r.campos.length ? (
          <ul className="campos">
            {r.campos.map((c, i) => (
              <li key={c.id} className={c.ativo ? "" : "off"}>
                <span className="ordem">
                  <button type="button" className="icon-btn sm" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir">
                    <Icon name="chevDown" className="rotate-180" />
                  </button>
                  <button type="button" className="icon-btn sm" disabled={i === r.campos.length - 1} onClick={() => mover(i, 1)} aria-label="Descer">
                    <Icon name="chevDown" />
                  </button>
                </span>
                <button type="button" className="row-link min-w-0 flex-1" onClick={() => gaveta.abrir(c)}>
                  <span className="min-w-0">
                    <b>{c.rotulo}</b>
                    <span className="tags mt-1">
                      <span className="tag">{TIPOS_CAMPO[c.tipo]}</span>
                      {c.obrigatorio && <span className="tag brand">Obrigatório</span>}
                      {c.tipo === "opcoes" && <span className="tag">{c.opcoes.length} opções</span>}
                    </span>
                  </span>
                </button>
                <Interruptor checked={c.ativo} onChange={(v) => salvar({ ...c, ativo: v })}>
                  <span className="sr-only">{c.rotulo}: </span>
                  <span className="hide-sm">{c.ativo ? "Ativo" : "Inativo"}</span>
                </Interruptor>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <Icon name="form" />
            <span>Nenhum campo criado. Os dados padrão (nome e WhatsApp) já são pedidos sempre.</span>
          </div>
        )}
      </Secao>

      <Gaveta aberta={gaveta.aberta} onFechar={gaveta.fechar} rotulo={gaveta.item ? "Editar campo" : "Novo campo"}>
        {gaveta.versao > 0 && (
          <FormCampo
            key={gaveta.versao}
            campo={gaveta.item}
            onFechar={gaveta.fechar}
            onSalvar={salvar}
            onExcluir={(id) => set({ campos: r.campos.filter((x) => x.id !== id) })}
          />
        )}
      </Gaveta>
    </>
  );
}

function FormCampo({
  campo,
  onFechar,
  onSalvar,
  onExcluir,
}: {
  campo: CampoPersonalizado | null;
  onFechar: () => void;
  onSalvar: (c: CampoPersonalizado) => void;
  onExcluir: (id: string) => void;
}) {
  const [rotulo, setRotulo] = useState(campo?.rotulo ?? "");
  const [tipo, setTipo] = useState<TipoCampo>(campo?.tipo ?? "texto");
  const [opcoes, setOpcoes] = useState((campo?.opcoes ?? []).join("\n"));
  const [ajuda, setAjuda] = useState(campo?.ajuda ?? "");
  const [obrigatorio, setObrigatorio] = useState(campo?.obrigatorio ?? false);
  const [ativo, setAtivo] = useState(campo?.ativo ?? true);
  const [erro, setErro] = useState(false);
  const lista = opcoes.split("\n").map((o) => o.trim()).filter(Boolean);

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!rotulo.trim() || (tipo === "opcoes" && lista.length < 2)) return setErro(true);
    onSalvar({
      id: campo?.id ?? `campo-${Date.now().toString(36)}`,
      rotulo: rotulo.trim(), tipo, opcoes: tipo === "opcoes" ? lista : [], ajuda: ajuda.trim(), obrigatorio, ativo,
    });
    onFechar();
  }

  return (
    <>
      <GavetaCabeca titulo={campo ? "Editar campo" : "Novo campo"} icone="form" onFechar={onFechar} />
      <form id="f-campo" className="drawer-body" onSubmit={salvar} noValidate>
        <div className="field">
          <label htmlFor="cp-rotulo">Pergunta <span className="req">*</span></label>
          <input className="input" id="cp-rotulo" value={rotulo} onChange={(e) => setRotulo(e.target.value)} autoFocus={!campo} placeholder="Ex.: Qual o seu tipo de pele?" />
          {erro && !rotulo.trim() && <span className="err">Escreva a pergunta.</span>}
        </div>
        <div className="field">
          <label htmlFor="cp-tipo">Tipo de resposta</label>
          <select className="input" id="cp-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoCampo)}>
            {(Object.keys(TIPOS_CAMPO) as TipoCampo[]).map((t) => (
              <option key={t} value={t}>{TIPOS_CAMPO[t]}</option>
            ))}
          </select>
        </div>
        {tipo === "opcoes" && (
          <div className="field">
            <label htmlFor="cp-opcoes">Opções <span className="req">*</span></label>
            <textarea className="input" id="cp-opcoes" value={opcoes} onChange={(e) => setOpcoes(e.target.value)} placeholder={"Uma opção por linha\nOleosa\nSeca\nMista"} />
            {erro && lista.length < 2 && <span className="err">Coloque pelo menos 2 opções, uma por linha.</span>}
          </div>
        )}
        <div className="field">
          <label htmlFor="cp-ajuda">Texto de ajuda</label>
          <input className="input" id="cp-ajuda" value={ajuda} onChange={(e) => setAjuda(e.target.value)} placeholder="Aparece embaixo da pergunta (opcional)" />
        </div>
        <Interruptor checked={obrigatorio} onChange={setObrigatorio}>Resposta obrigatória</Interruptor>
        <Interruptor checked={ativo} onChange={setAtivo}>Mostrar na página de agendamento</Interruptor>
        {campo && (
          <div className="danger-zone">
            <span>As respostas já dadas continuam nos agendamentos.</span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                onExcluir(campo.id);
                onFechar();
              }}
            >
              Excluir campo
            </button>
          </div>
        )}
      </form>
      <GavetaRodape form="f-campo" onFechar={onFechar} rotulo={campo ? "Aplicar" : "Adicionar"} />
    </>
  );
}
