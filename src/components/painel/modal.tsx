"use client";

import { useEffect, useRef } from "react";
import { Icon, type IconName } from "@/components/icon";
import { usePainel, type Dialogo } from "./painel-context";

/** Janela no meio da tela (no celular sobe de baixo). Só existe enquanto está aberta. */
export function Modal({
  titulo,
  icone,
  onFechar,
  children,
  rodape,
  largura = 520,
}: {
  titulo: string;
  icone?: IconName;
  onFechar: () => void;
  children: React.ReactNode;
  rodape?: React.ReactNode;
  largura?: number;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  useFoco(caixa, onFechar);

  return (
    <div className="modal-wrap" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div ref={caixa} className="modal" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} style={{ maxWidth: largura }}>
        <div className="modal-head">
          {icone && <span className="chip-ico"><Icon name={icone} /></span>}
          <h2>{titulo}</h2>
          <button type="button" className="icon-btn" onClick={onFechar} aria-label="Fechar">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {rodape && <div className="modal-foot">{rodape}</div>}
      </div>
    </div>
  );
}

/** Foco na janela ao abrir, Esc fecha e a página atrás não rola. */
function useFoco(caixa: React.RefObject<HTMLDivElement | null>, onFechar: () => void) {
  const fechar = useRef(onFechar);
  useEffect(() => {
    fechar.current = onFechar;
  });
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    caixa.current?.focus();
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      fechar.current();
    };
    window.addEventListener("keydown", aoTeclar, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", aoTeclar, true);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, [caixa]);
}

/** Símbolo do diálogo: o círculo e o desenho de dentro se traçam quando a janela abre. */
function SimboloAnimado({ tipo }: { tipo: Dialogo["tipo"] }) {
  return (
    <span className="dlg-ico" aria-hidden="true">
      <svg viewBox="0 0 52 52">
        <circle className="dlg-anel" cx="26" cy="26" r="23" />
        {tipo === "sucesso" && <path className="dlg-traco" d="M15 27l7.5 7.5L38 19" />}
        {tipo === "perigo" && <path className="dlg-traco" d="M18 18l16 16M34 18L18 34" />}
        {(tipo === "confirmar" || tipo === "aviso") && (
          <>
            <path className="dlg-traco" d="M26 14v15" />
            <circle className="dlg-ponto" cx="26" cy="37" r="2.2" />
          </>
        )}
      </svg>
    </span>
  );
}

/** Confirmações ("Você tem certeza?") e avisos de sucesso, abertos por `abrirDialogo`. */
export function DialogoPainel() {
  const { dialogo } = usePainel();
  if (!dialogo) return null;
  return <Caixa key={dialogo.titulo} />;
}

function Caixa() {
  const { dialogo, fecharDialogo } = usePainel();
  const caixa = useRef<HTMLDivElement>(null);
  useFoco(caixa, fecharDialogo);
  if (!dialogo) return null;
  const { tipo, titulo, texto, ok, voltar, onOk } = dialogo;
  // Sucesso e aviso só informam: um botão só.
  const sucesso = tipo === "sucesso" || tipo === "aviso";

  return (
    <div className="modal-wrap dlg-wrap" onMouseDown={(e) => e.target === e.currentTarget && fecharDialogo()}>
      <div ref={caixa} className={`modal dlg ${tipo}`} role="alertdialog" aria-modal="true" aria-labelledby="dlg-titulo" tabIndex={-1}>
        <SimboloAnimado tipo={tipo} />
        <h2 id="dlg-titulo">{titulo}</h2>
        {texto && <div className="dlg-txt">{texto}</div>}
        <div className="dlg-acoes">
          <button
            type="button"
            className={`btn ${tipo === "perigo" ? "btn-danger-solid" : "btn-primary"}`}
            onClick={() => {
              fecharDialogo();
              onOk?.();
            }}
          >
            {ok ?? (sucesso ? "OK" : "Sim, continuar")}
          </button>
          {!sucesso && (
            <button type="button" className="btn btn-ghost" onClick={fecharDialogo}>
              {voltar ?? "Não, voltar"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
