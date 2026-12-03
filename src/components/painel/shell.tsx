"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Logo } from "@/components/logo";
import { DetalheAgendamento } from "./detalhe-agendamento";
import { NovoAgendamento } from "./novo-agendamento";
import { iniciaisEstudio } from "@/lib/config";
import { iniciais } from "@/lib/dados";
import { DialogoPainel } from "./modal";
import { AVISO_MS, usePainel, type Permissoes } from "./painel-context";

type Regra = keyof Permissoes;
type SubItem = { label: string; href?: string; novo?: boolean; regra?: Regra };
type Item = { id: string; label: string; icon: IconName; href?: string; sub?: SubItem[]; regra?: Regra };

const MENU: { grupo: string | null; itens: Item[] }[] = [
  {
    grupo: null,
    itens: [
      { id: "inicio", label: "Início", icon: "home", href: "/inicio" },
      { id: "agenda", label: "Agenda", icon: "calendar", href: "/agenda" },
      {
        id: "agendamentos",
        label: "Agendamentos",
        icon: "calCheck",
        sub: [
          { label: "Novo agendamento", novo: true, regra: "criarAgendamento" },
          { label: "Ver todos", href: "/agendamentos" },
        ],
      },
    ],
  },
  {
    grupo: "Cadastros",
    itens: [
      { id: "clientes", label: "Clientes", icon: "users", href: "/clientes", regra: "clientes" },
      {
        id: "servicos",
        label: "Serviços",
        icon: "bottle",
        regra: "administrar",
        sub: [
          { label: "Serviços", href: "/servicos" },
          { label: "Categorias", href: "/servicos/categorias" },
          { label: "Adicionais", href: "/servicos/adicionais" },
        ],
      },
      { id: "profissionais", label: "Profissionais", icon: "user", href: "/profissionais", regra: "administrar" },
    ],
  },
  {
    grupo: "Gestão",
    itens: [
      { id: "financeiro", label: "Financeiro", icon: "wallet", href: "/financeiro", regra: "financeiro" },
      {
        id: "relatorios",
        label: "Relatórios",
        icon: "chart",
        sub: [
          { label: "Operacional", href: "/relatorios/operacional" },
          { label: "Financeiro", href: "/relatorios/financeiro", regra: "financeiro" },
        ],
      },
      { id: "logs", label: "Logs", icon: "logs", href: "/logs", regra: "administrar" },
      { id: "configuracoes", label: "Configurações", icon: "settings", href: "/configuracoes", regra: "administrar" },
    ],
  },
];

/** Regra que libera cada área do painel (as que não estão aqui são de todos). */
function regraDaRota(caminho: string): Regra | null {
  for (const g of MENU)
    for (const it of g.itens) {
      if (it.sub) {
        const s = it.sub.find((x) => x.href && caminho === x.href);
        if (s) return s.regra ?? it.regra ?? null;
        if (it.regra && it.sub.some((x) => x.href && caminho.startsWith(x.href))) return it.regra;
      } else if (it.href && caminho.startsWith(it.href)) return it.regra ?? null;
    }
  return null;
}

export function PainelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { abrirNovoAgendamento, aviso, fecharAviso, gaveta, fecharGaveta, config, usuario, pode, sair } = usePainel();
  const libera = (r?: Regra) => !r || pode[r];
  const regra = regraDaRota(pathname);
  const semAcesso = !!regra && !pode[regra];
  const [menuAberto, setMenuAberto] = useState(false);
  const [abertos, setAbertos] = useState<Record<string, boolean>>({
    agendamentos: true,
    servicos: pathname.startsWith("/servicos"),
    relatorios: pathname.startsWith("/relatorios"),
  });

  // Esc fecha a gaveta ou o menu do celular.
  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (gaveta.aberta) fecharGaveta();
      else setMenuAberto(false);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [gaveta.aberta, fecharGaveta]);

  const ativo = (href?: string) => !!href && pathname === href;
  const fecharMenu = () => setMenuAberto(false);

  return (
    <div className="app">
      <nav className={`side ${menuAberto ? "open" : ""}`} aria-label="Menu principal">
        <Link href="/inicio" onClick={fecharMenu}>
          <Logo />
        </Link>

        {MENU.map((g) => {
          const itens = g.itens.filter((it) => libera(it.regra));
          if (!itens.length) return null;
          return (
          <div className="nav-group" key={g.grupo ?? "principal"}>
            {g.grupo && <div className="nav-title">{g.grupo}</div>}
            {itens.map((it) => {
              if (!it.sub) {
                return (
                  <Link
                    key={it.id}
                    href={it.href!}
                    onClick={fecharMenu}
                    className={`nav-item ${ativo(it.href) ? "active" : ""}`}
                    aria-current={ativo(it.href) ? "page" : undefined}
                  >
                    <Icon name={it.icon} />
                    {it.label}
                  </Link>
                );
              }
              const aberto = abertos[it.id];
              const filhoAtivo = it.sub.some((s) => ativo(s.href));
              return (
                <div key={it.id}>
                  <button
                    className={`nav-item ${filhoAtivo && !aberto ? "active" : ""}`}
                    aria-expanded={aberto}
                    onClick={() => setAbertos((a) => ({ ...a, [it.id]: !a[it.id] }))}
                  >
                    <Icon name={it.icon} />
                    {it.label}
                    <Icon name="chevDown" className="chev" />
                  </button>
                  {aberto && (
                    <div className="nav-sub">
                      {it.sub.filter((s) => libera(s.regra)).map((s) =>
                        s.novo ? (
                          <button
                            key={s.label}
                            className="nav-item"
                            onClick={() => {
                              fecharMenu();
                              abrirNovoAgendamento();
                            }}
                          >
                            {s.label}
                            <Icon name="plus" className="plus" />
                          </button>
                        ) : (
                          <Link
                            key={s.label}
                            href={s.href!}
                            onClick={fecharMenu}
                            className={`nav-item ${ativo(s.href) ? "active" : ""}`}
                            aria-current={ativo(s.href) ? "page" : undefined}
                          >
                            {s.label}
                          </Link>
                        ),
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          );
        })}

        <div className="side-foot">
          <div className="studio">
            <span className="av">{iniciaisEstudio(config.nome)}</span>
            <span>
              <b>{config.nome}</b>
              <span>Teste grátis · 14 dias</span>
            </span>
          </div>
        </div>
      </nav>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuAberto(true)} aria-label="Abrir menu">
            <Icon name="menu" />
          </button>
          <span className="spacer" />
          <div className="search input-wrap">
            <Icon name="search" />
            <input className="input" type="search" placeholder="Buscar cliente, serviço…" aria-label="Buscar" />
          </div>
          <button className="icon-btn bell" aria-label="Notificações, 2 novas">
            <Icon name="bell" />
            <span className="badge" />
          </button>
          <Link className="user-btn" href="/login" title="Sair" onClick={sair}>
            <span className="av">{iniciais(usuario.nome)}</span>
            <span className="name">{usuario.nome.split(" ")[0]}</span>
            <Icon name="logout" />
          </Link>
        </header>
        <main className="content">
          {semAcesso ? (
            <div className="card no-access">
              <span className="dlg-ico"><Icon name="lock" /></span>
              <h1>Sem acesso a esta área</h1>
              <p>Seu nível de acesso não libera esta tela. Se precisar, peça para a dona do estúdio mudar seu acesso.</p>
              <Link className="btn btn-primary" href="/agenda">Ir para a agenda</Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {menuAberto && <div className="scrim show" style={{ zIndex: 44 }} onClick={fecharMenu} aria-hidden="true" />}
      <NovoAgendamento />
      <DetalheAgendamento />
      <DialogoPainel />
      <div className="toast-area" role="status" aria-live="polite">
        {aviso && (
          <div key={aviso.id} className={`toast ${aviso.tipo}`} style={{ "--toast-ms": `${AVISO_MS}ms` } as React.CSSProperties}>
            <span className="toast-ico"><Icon name={aviso.tipo === "ok" ? "check" : "info"} /></span>
            <span className="toast-msg">{aviso.msg}</span>
            <button type="button" className="toast-x" onClick={fecharAviso} aria-label="Fechar aviso">
              <Icon name="x" />
            </button>
            <span className="toast-tempo" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
