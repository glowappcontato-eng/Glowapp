"use client";

import { useSyncExternalStore } from "react";

// Relógio compartilhado que atualiza a cada minuto.
// No servidor devolve null, então telas que dependem da hora só calculam no navegador
// (evita diferença de conteúdo entre servidor e cliente).
let atual: number | null = null;
const ouvintes = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function assinar(cb: () => void) {
  ouvintes.add(cb);
  if (!timer) {
    timer = setInterval(() => {
      atual = Date.now();
      ouvintes.forEach((o) => o());
    }, 60_000);
  }
  return () => {
    ouvintes.delete(cb);
    if (ouvintes.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function lerCliente() {
  if (atual === null) atual = Date.now();
  return atual;
}

function lerServidor() {
  return null;
}

export function useAgora(): Date | null {
  const t = useSyncExternalStore(assinar, lerCliente, lerServidor);
  return t === null ? null : new Date(t);
}
