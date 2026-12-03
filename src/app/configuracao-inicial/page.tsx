import type { Metadata } from "next";
import { Assistente } from "./assistente";

export const metadata: Metadata = { title: "Configuração inicial" };

export default function ConfiguracaoInicialPage() {
  return <Assistente />;
}
