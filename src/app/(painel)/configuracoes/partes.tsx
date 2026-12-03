"use client";

import { useRef } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Interruptor } from "@/components/painel/gaveta";
import { TextoFormatado } from "@/components/texto-formatado";
import type { Config } from "@/lib/config";

/** Props comuns das abas: o rascunho das configurações e como alterá-lo. */
export interface AbaProps {
  r: Config;
  set: (parcial: Partial<Config>) => void;
}

export function Secao({
  titulo,
  icone,
  descricao,
  children,
  acao,
}: {
  titulo: string;
  icone: IconName;
  descricao?: string;
  children: React.ReactNode;
  acao?: React.ReactNode;
}) {
  return (
    <section className="card cfg-card">
      <div className="cfg-head">
        <span className="chip-ico"><Icon name={icone} /></span>
        <h2>{titulo}</h2>
        {acao && <span className="right">{acao}</span>}
      </div>
      {descricao && <p className="cfg-desc">{descricao}</p>}
      {children}
    </section>
  );
}

/** Linha com título e explicação à esquerda e o controle à direita. */
export function Linha({ titulo, children, controle, id }: { titulo: string; children?: React.ReactNode; controle: React.ReactNode; id?: string }) {
  return (
    <div className="opt-row">
      <span>
        {id ? <label htmlFor={id}><b>{titulo}</b></label> : <b>{titulo}</b>}
        {children && <span>{children}</span>}
      </span>
      {controle}
    </div>
  );
}

export function SelectOpcoes<T extends number | string>({
  id,
  valor,
  opcoes,
  onChange,
}: {
  id: string;
  valor: T;
  opcoes: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <select
      id={id}
      className="input"
      value={String(valor)}
      onChange={(e) => {
        const escolhida = opcoes.find(([v]) => String(v) === e.target.value);
        if (escolhida) onChange(escolhida[0]);
      }}
    >
      {opcoes.map(([v, rotulo]) => (
        <option key={String(v)} value={String(v)}>{rotulo}</option>
      ))}
    </select>
  );
}

export function LinhaInterruptor({ titulo, children, checked, onChange }: { titulo: string; children?: React.ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <Linha
      titulo={titulo}
      controle={
        <Interruptor checked={checked} onChange={onChange}>
          <span className="sr-only">{titulo}</span>
        </Interruptor>
      }
    >
      {children}
    </Linha>
  );
}

const FERRAMENTAS: { rotulo: string; icone: string; antes: string; depois: string; linha?: boolean }[] = [
  { rotulo: "Negrito", icone: "B", antes: "**", depois: "**" },
  { rotulo: "Itálico", icone: "I", antes: "_", depois: "_" },
  { rotulo: "Link", icone: "🔗", antes: "[", depois: "](https://)" },
  { rotulo: "Lista", icone: "•", antes: "- ", depois: "", linha: true },
  { rotulo: "Lista numerada", icone: "1.", antes: "1. ", depois: "", linha: true },
];

/** Caixa de texto com barra de formatação simples e prévia. */
export function EditorTexto({ id, valor, onChange, placeholder }: { id: string; valor: string; onChange: (v: string) => void; placeholder?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function aplicar(f: (typeof FERRAMENTAS)[number]) {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: ini, selectionEnd: fim } = el;
    let novo: string;
    let cursor: number;
    if (f.linha) {
      const inicioLinha = valor.lastIndexOf("\n", ini - 1) + 1;
      novo = valor.slice(0, inicioLinha) + f.antes + valor.slice(inicioLinha);
      cursor = fim + f.antes.length;
    } else {
      const sel = valor.slice(ini, fim) || (f.rotulo === "Link" ? "texto do link" : "texto");
      novo = valor.slice(0, ini) + f.antes + sel + f.depois + valor.slice(fim);
      cursor = ini + f.antes.length + sel.length;
    }
    onChange(novo);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  }

  return (
    <div className="editor">
      <div className="editor-bar" role="toolbar" aria-label="Formatação">
        {FERRAMENTAS.map((f) => (
          <button key={f.rotulo} type="button" title={f.rotulo} aria-label={f.rotulo} onClick={() => aplicar(f)} className={f.icone === "I" ? "italic" : ""}>
            {f.icone}
          </button>
        ))}
      </div>
      <textarea ref={ref} id={id} className="editor-area" rows={4} value={valor} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      {valor.trim() && (
        <div className="editor-preview">
          <span className="hint">Como a cliente vê</span>
          <TextoFormatado texto={valor} />
        </div>
      )}
    </div>
  );
}

/** Lê uma imagem escolhida pela usuária como data URL, com limite de tamanho. */
export function lerImagem(arquivo: File, aoLer: (url: string) => void, aoErrar: (msg: string) => void) {
  if (!/^image\/(png|jpe?g|webp)$/.test(arquivo.type)) return aoErrar("Use uma imagem PNG, JPG ou WEBP.");
  if (arquivo.size > 8 * 1024 * 1024) return aoErrar("A imagem precisa ter até 8 MB.");
  const leitor = new FileReader();
  leitor.onload = () => aoLer(String(leitor.result));
  leitor.readAsDataURL(arquivo);
}
