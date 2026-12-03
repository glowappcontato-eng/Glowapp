"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CampoSenha } from "@/components/campo-senha";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { usePainel } from "@/components/painel/painel-context";

export function FormLogin() {
  const router = useRouter();
  const painel = usePainel();
  const [erro, setErro] = useState("");

  // Login de demonstração: a equipe entra com o e-mail e a senha que a dona cadastrou em
  // Profissionais; qualquer outro e-mail entra como a dona. A autenticação real entra com o Supabase.
  function entrar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const problema = painel.entrar(String(dados.get("email") ?? ""), String(dados.get("senha") ?? ""));
    if (problema) return setErro(problema);
    router.push(painel.profissionais.some((p) => p.email.toLowerCase() === String(dados.get("email")).trim().toLowerCase() && p.senha) ? "/agenda" : "/inicio");
  }

  return (
    <form className="auth-form" onSubmit={entrar}>
      <div className="mobile-logo"><Logo /></div>
      <div>
        <h2>
          Que bom te ver <span className="serif-accent">de novo</span>
        </h2>
        <p className="sub">Entre para ver a agenda de hoje.</p>
      </div>

      <div className="field">
        <label htmlFor="email">E-mail</label>
        <div className="input-wrap">
          <Icon name="mail" />
          <input
            className="input"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="voce@seuestudio.com"
            required
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="senha">Senha</label>
        <CampoSenha id="senha" autoComplete="current-password" placeholder="Sua senha" />
      </div>

      {erro && <p className="err" role="alert">{erro}</p>}

      <div className="row-between">
        <label className="check">
          <input type="checkbox" name="manter" defaultChecked /> Manter conectada
        </label>
        <Link className="link" href="/login">
          Esqueci minha senha
        </Link>
      </div>

      <button className="btn btn-primary btn-block" type="submit">
        Entrar
      </button>
      <div className="divider">ou</div>
      <button className="btn btn-ghost btn-block" type="button" onClick={() => { painel.sair(); router.push("/inicio"); }}>
        <Icon name="google" /> Entrar com Google
      </button>

      <p className="switch-line">
        Ainda não usa o GlowApp?{" "}
        <Link className="link" href="/cadastro">
          Teste grátis por 14 dias
        </Link>
      </p>
    </form>
  );
}
