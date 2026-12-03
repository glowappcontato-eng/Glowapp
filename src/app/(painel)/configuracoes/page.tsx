import type { Metadata } from "next";
import { Suspense } from "react";
import { Configuracoes } from "./configuracoes";

export const metadata: Metadata = { title: "Configurações" };

export default function ConfiguracoesPage() {
  return (
    <Suspense fallback={null}>
      <Configuracoes />
    </Suspense>
  );
}
