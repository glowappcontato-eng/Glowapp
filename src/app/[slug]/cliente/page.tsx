import type { Metadata } from "next";
import { Suspense } from "react";
import { AreaCliente } from "./area-cliente";

export const metadata: Metadata = { title: "Área da cliente" };

// Área da cliente: glowapp.com.br/{link}/cliente. Entrada sem senha, validando o WhatsApp.
export default function AreaClientePage() {
  return (
    <Suspense fallback={null}>
      <AreaCliente />
    </Suspense>
  );
}
