import type { Metadata } from "next";
import { Profissionais } from "./profissionais";

export const metadata: Metadata = { title: "Profissionais" };

export default function ProfissionaisPage() {
  return <Profissionais />;
}
