"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icon";

/** Janela sobre a página pública: no celular sobe de baixo, no computador fica centralizada. */
export function PubModal({
  titulo,
  onFechar,
  children,
  rodape,
  topo,
  compacto = false,
}: {
  titulo: string;
  onFechar: () => void;
  children: React.ReactNode;
  rodape?: React.ReactNode;
  /** Faixa de destaque acima do conteúdo (ícone + chamada). */
  topo?: React.ReactNode;
  /** Janela pequena e centralizada, sem barra de título: o título vem dentro do conteúdo (com id "pub-modal-titulo"). */
  compacto?: boolean;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef(onFechar);
  useEffect(() => {
    fechar.current = onFechar;
  });

  // Só ao abrir: foco na janela, Esc fecha e a página atrás não rola.
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    caixa.current?.focus();
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && fechar.current();
    window.addEventListener("keydown", aoTeclar);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, []);

  return (
    <div className="pub-modal-wrap">
      <div className="pub-modal-scrim" onClick={onFechar} aria-hidden="true" />
      <div className={`pub-modal ${compacto ? "compacto" : ""}`} role="dialog" aria-modal="true" aria-labelledby="pub-modal-titulo" tabIndex={-1} ref={caixa}>
        {compacto ? (
          <button type="button" className="pub-x pub-x-solto" onClick={onFechar} aria-label="Fechar">
            <Icon name="x" />
          </button>
        ) : (
          <div className="pub-modal-head">
            <h2 id="pub-modal-titulo">{titulo}</h2>
            <button type="button" className="pub-x" onClick={onFechar} aria-label="Fechar">
              <Icon name="x" />
            </button>
          </div>
        )}
        <div className="pub-modal-body">
          {topo}
          {children}
        </div>
        {rodape && <div className="pub-modal-foot">{rodape}</div>}
      </div>
    </div>
  );
}

/** Lista de pares rótulo/valor usada nos resumos. */
export function Dados({ itens }: { itens: (readonly [string, React.ReactNode] | false | null | undefined)[] }) {
  return (
    <dl className="pub-kv">
      {itens.filter(Boolean).map((it) => {
        const [k, v] = it as readonly [string, React.ReactNode];
        return (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        );
      })}
    </dl>
  );
}
