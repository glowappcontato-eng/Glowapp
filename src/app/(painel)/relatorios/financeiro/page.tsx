import type { Metadata } from "next";
import { RelatorioFinanceiro } from "./relatorio-financeiro";

export const metadata: Metadata = { title: "Relatório financeiro" };

export default function RelatorioFinanceiroPage() {
  return <RelatorioFinanceiro />;
}
