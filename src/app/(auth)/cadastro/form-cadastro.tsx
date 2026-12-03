"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CampoSenha } from "@/components/campo-senha";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";

export function FormCadastro() {
  const router = useRouter();
  const [erro, setErro] = useState<string | null>(null);

  function criar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    if (String(dados.get("senha") ?? "").length < 8) {
      setErro("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    // Cadastro de demonstração: o Supabase vai criar a conta de verdade.
    router.push("/configuracao-inicial");
  }

  return (
    <form className="auth-form" onSubmit={criar}>
      <div className="mobile-logo"><Logo /></div>
      <div>
        <h2>
          Crie sua conta <span className="serif-accent">grátis</span>
        </h2>
        <p className="sub">Em poucos minutos sua página de agendamento está no ar.</p>
      </div>

      <div className="field">
        <label htmlFor="nome">
          Seu nome <span className="req">*</span>
        </label>
        <div className="input-wrap">
          <Icon name="user" />
          <input className="input" id="nome" name="nome" autoComplete="name" placeholder="Como você quer ser chamada" required />
        </div>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="email">
            E-mail <span className="req">*</span>
          </label>
          <div className="input-wrap">
            <Icon name="mail" />
            <input className="input" id="email" name="email" type="email" autoComplete="email" placeholder="voce@email.com" required />
          </div>
        </div>
        <div className="field">
          <label htmlFor="whatsapp">
            WhatsApp <span className="req">*</span>
          </label>
          <div className="input-wrap">
            <Icon name="chat" />
            <input className="input" id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 90000-0000" required />
          </div>
        </div>
      </div>

      <div className="field">
        <label htmlFor="senha">
          Senha <span className="req">*</span>
        </label>
        <CampoSenha id="senha" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" minLength={8} />
        {erro && <span className="err" role="alert">{erro}</span>}
      </div>

      <div className="trial-note">
        <Icon name="gift" />
        <span>14 dias com todos os recursos. Sem cartão de crédito.</span>
      </div>

      <button className="btn btn-primary btn-block" type="submit">
        Criar minha conta
      </button>
      <p className="switch-line">
        Já tem conta?{" "}
        <Link className="link" href="/login">
          Entrar
        </Link>
      </p>
    </form>
  );
}
