import type { Metadata } from "next";
import { Categorias } from "./categorias";

export const metadata: Metadata = { title: "Categorias" };

export default function CategoriasPage() {
  return <Categorias />;
}
