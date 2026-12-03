import type { Metadata } from "next";
import { Servicos } from "./servicos";

export const metadata: Metadata = { title: "Serviços" };

export default function ServicosPage() {
  return <Servicos />;
}
