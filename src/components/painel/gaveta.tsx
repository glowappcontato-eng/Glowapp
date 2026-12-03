"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/icon";

/** Controla uma gaveta lateral de formulário. `versao` muda a cada abertura para o formulário começar limpo. */
export function useGaveta<T>() {
  const [estado, setEstado] = useState<{ aberta: boolean; item: T | null; versao: number }>({
    aberta: false,
    item: null,
    versao: 0,
  });
  const abrir = useCallback((item: T | null = null) => setEstado((e) => ({ aberta: true, item, versao: e.versao + 1 })), []);
  const fechar = useCallback(() => setEstado((e) => ({ ...e, aberta: false })), []);
  return { ...estado, abrir, fechar };
}

/** Moldura da gaveta: fundo escurecido, painel lateral e Esc para fechar. */
export function Gaveta({
  aberta,
  onFechar,
  rotulo,
  children,
  larga = false,
}: {
  aberta: boolean;
  onFechar: () => void;
  rotulo: string;
  children: React.ReactNode;
  /** Gaveta mais larga, para formulários grandes. */
  larga?: boolean;
}) {
  useEffect(() => {
    if (!aberta) return;
    // Se houver uma janela aberta por cima (confirmação), o Esc fecha só ela.
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector(".modal-wrap") && onFechar();
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberta, onFechar]);

  return (
    <>
      <div className={`scrim ${aberta ? "show" : ""}`} onClick={onFechar} aria-hidden="true" />
      <aside
        className={`drawer ${larga ? "wide" : ""} ${aberta ? "show" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={rotulo}
        aria-hidden={!aberta}
        inert={!aberta}
      >
        {children}
      </aside>
    </>
  );
}

export function GavetaCabeca({ titulo, icone, onFechar }: { titulo: string; icone: IconName; onFechar: () => void }) {
  return (
    <div className="drawer-head">
      <span className="chip-ico"><Icon name={icone} /></span>
      <h2>{titulo}</h2>
      <button type="button" className="icon-btn" onClick={onFechar} aria-label="Fechar">
        <Icon name="x" />
      </button>
    </div>
  );
}

export function GavetaRodape({ form, onFechar, rotulo = "Salvar", extra }: { form: string; onFechar: () => void; rotulo?: string; extra?: React.ReactNode }) {
  return (
    <div className="drawer-foot">
      {extra}
      <button type="button" className="btn btn-ghost" onClick={onFechar}>Cancelar</button>
      <button type="submit" form={form} className="btn btn-primary">
        <Icon name="check" /> {rotulo}
      </button>
    </div>
  );
}

/** Interruptor liga/desliga com rótulo. */
export function Interruptor({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

/** Campo de busca usado nas barras de filtro. */
export function Busca({ valor, onChange, placeholder }: { valor: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="input-wrap">
      <Icon name="search" />
      <input className="input" type="search" placeholder={placeholder} value={valor} onChange={(e) => onChange(e.target.value)} aria-label={placeholder} />
    </div>
  );
}

/** Opções de duração em minutos para serviços e adicionais. */
export const DURACOES = [5, 10, 15, 20, 30, 40, 45, 60, 75, 90, 105, 120, 150, 180];

export const rotuloDuracao = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`);
