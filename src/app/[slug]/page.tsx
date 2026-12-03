import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaPublica } from "./pagina-publica";

export const metadata: Metadata = { title: "Agende seu horário" };

// Página pública do estúdio: glowapp.com.br/{link}. Os dados vêm do estado do painel (até o Supabase entrar).
export default function PaginaPublicaPage() {
  return (
    <Suspense fallback={null}>
      <PaginaPublica />
    </Suspense>
  );
}
