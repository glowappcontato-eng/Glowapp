import type { Metadata } from "next";
import { Adicionais } from "./adicionais";

export const metadata: Metadata = { title: "Adicionais" };

export default function AdicionaisPage() {
  return <Adicionais />;
}
