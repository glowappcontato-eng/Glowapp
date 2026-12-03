import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaAgendamentos } from "./lista-agendamentos";

export const metadata: Metadata = { title: "Agendamentos" };

export default function AgendamentosPage() {
  return (
    <Suspense fallback={null}>
      <ListaAgendamentos />
    </Suspense>
  );
}
