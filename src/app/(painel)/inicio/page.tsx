import type { Metadata } from "next";
import { Inicio } from "./inicio";

export const metadata: Metadata = { title: "Início" };

export default function InicioPage() {
  return <Inicio />;
}
