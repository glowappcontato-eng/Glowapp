import { redirect } from "next/navigation";

// Sem autenticação real ainda: a raiz leva direto para o login.
export default function Home() {
  redirect("/login");
}
