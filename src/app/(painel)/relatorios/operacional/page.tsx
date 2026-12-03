import type { Metadata } from "next";
import { RelatorioOperacional } from "./operacional";

export const metadata: Metadata = { title: "Relatório operacional" };

export default function OperacionalPage() {
  return <RelatorioOperacional />;
}
