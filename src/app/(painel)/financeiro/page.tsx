import type { Metadata } from "next";
import { Financeiro } from "./financeiro";

export const metadata: Metadata = { title: "Financeiro" };

export default function FinanceiroPage() {
  return <Financeiro />;
}
