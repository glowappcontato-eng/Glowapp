import type { Metadata } from "next";
import { Suspense } from "react";
import { Agenda } from "./agenda";

export const metadata: Metadata = { title: "Agenda" };

type Params = Promise<{ dia?: string }>;

export default function AgendaPage({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={null}>
      <AgendaDoDia searchParams={searchParams} />
    </Suspense>
  );
}

// ?dia=N abre a agenda N dias à frente de hoje (usado depois de criar um agendamento).
async function AgendaDoDia({ searchParams }: { searchParams: Params }) {
  const { dia } = await searchParams;
  const offset = Number.parseInt(dia ?? "0", 10);
  const diaInicial = Number.isFinite(offset) ? offset : 0;
  return <Agenda key={diaInicial} diaInicial={diaInicial} />;
}
