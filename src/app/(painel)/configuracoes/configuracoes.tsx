"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { usePainel } from "@/components/painel/painel-context";
import { paraMin } from "@/lib/dados";
import type { Config } from "@/lib/config";
import { AbaCampos } from "./aba-campos";
import { AbaEmpresa } from "./aba-empresa";
import { AbaGeral } from "./aba-geral";
import { AbaHorarios } from "./aba-horarios";
import { AbaPagamentos } from "./aba-pagamentos";
import { AbaPagina } from "./aba-pagina";
import { AbaServicos } from "./aba-servicos";

type Aba = "geral" | "empresa" | "horarios" | "servicos" | "pagina" | "campos" | "pagamentos";

const ABAS: { id: Aba; rotulo: string; icone: IconName }[] = [
  { id: "geral", rotulo: "Geral", icone: "settings" },
  { id: "empresa", rotulo: "Empresa", icone: "store" },
  { id: "horarios", rotulo: "Dias e horários", icone: "clock" },
  { id: "servicos", rotulo: "Serviços", icone: "bottle" },
  { id: "pagina", rotulo: "Página de agendamento", icone: "globe" },
  { id: "campos", rotulo: "Campos personalizados", icone: "form" },
  { id: "pagamentos", rotulo: "Pagamentos", icone: "card" },
];

/** Problemas que impedem salvar, com a aba onde estão. */
function validar(c: Config): { aba: Aba; msg: string } | null {
  if (!c.nome.trim()) return { aba: "empresa", msg: "Informe o nome da empresa." };
  if (!c.tel.trim()) return { aba: "empresa", msg: "Informe o telefone da empresa." };
  for (const d of c.horarios)
    if (d.aberto && (!d.faixas.length || d.faixas.some((f) => paraMin(f.fim) <= paraMin(f.ini))))
      return { aba: "horarios", msg: `Confira os horários de ${d.dia.toLowerCase()}.` };
  if (c.slug.replace(/-/g, "").length < 3) return { aba: "pagina", msg: "O endereço da página precisa ter pelo menos 3 letras." };
  if (!/^#[0-9a-f]{6}$/i.test(c.corTema)) return { aba: "pagina", msg: "A cor do tema precisa estar no formato #RRGGBB." };
  if (c.pix.ativo && !c.pix.chave.trim()) return { aba: "pagamentos", msg: "Preencha a chave Pix ou desative o pagamento." };
  return null;
}

export function Configuracoes() {
  const { config, salvarConfig, avisar } = usePainel();
  // ?aba=pagina abre direto numa aba (ex.: "Configurar" do link de agendamento no Início).
  const pedida = useSearchParams().get("aba");
  const [aba, setAba] = useState<Aba>(ABAS.some((a) => a.id === pedida) ? (pedida as Aba) : "geral");
  const [r, setR] = useState<Config>(config);
  const alterado = JSON.stringify(r) !== JSON.stringify(config);
  const set = (parcial: Partial<Config>) => setR((x) => ({ ...x, ...parcial }));

  function salvar() {
    const problema = validar(r);
    if (problema) {
      setAba(problema.aba);
      avisar(problema.msg, "alerta");
      return;
    }
    salvarConfig({ ...r, nome: r.nome.trim(), slug: r.slug.replace(/^-+|-+$/g, "") }, ABAS.find((a) => a.id === aba)!.rotulo);
    avisar("Configurações salvas.");
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Configurações</h1>
          <p>Regras de agendamento, dados da empresa, horários e sua página pública.</p>
        </div>
      </div>

      <nav className="tabs" aria-label="Seções das configurações">
        {ABAS.map((a) => (
          <button key={a.id} type="button" aria-current={aba === a.id ? "page" : undefined} onClick={() => setAba(a.id)}>
            <Icon name={a.icone} />
            {a.rotulo}
          </button>
        ))}
      </nav>

      <div className="grid min-w-0 gap-[22px]">
        {aba === "geral" && <AbaGeral r={r} set={set} />}
        {aba === "empresa" && <AbaEmpresa r={r} set={set} />}
        {aba === "horarios" && <AbaHorarios r={r} set={set} avisar={avisar} />}
        {aba === "servicos" && <AbaServicos r={r} set={set} />}
        {aba === "pagina" && <AbaPagina r={r} set={set} avisar={avisar} salvo={config} />}
        {aba === "campos" && <AbaCampos r={r} set={set} />}
        {aba === "pagamentos" && <AbaPagamentos r={r} set={set} />}
      </div>

      <div className="save-bar">
        {alterado && (
          <>
            <span className="unsaved"><i /> Alterações não salvas</span>
            <button type="button" className="btn btn-ghost" onClick={() => setR(config)}>Descartar</button>
          </>
        )}
        <button type="button" className="btn btn-primary" onClick={salvar} disabled={!alterado}>
          <Icon name="check" /> Salvar configurações
        </button>
      </div>
    </>
  );
}
