"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Logo } from "@/components/logo";

const ETAPAS: IconName[] = ["user", "store", "clock", "flag"];

const DIAS_PADRAO = [
  { dia: "Segunda", ativo: true, ini: "09:00", fim: "19:00" },
  { dia: "Terça", ativo: true, ini: "09:00", fim: "19:00" },
  { dia: "Quarta", ativo: true, ini: "09:00", fim: "19:00" },
  { dia: "Quinta", ativo: true, ini: "09:00", fim: "20:00" },
  { dia: "Sexta", ativo: true, ini: "09:00", fim: "20:00" },
  { dia: "Sábado", ativo: true, ini: "08:00", fim: "14:00" },
  { dia: "Domingo", ativo: false, ini: "09:00", fim: "13:00" },
];

const ESPECIALIDADES = [
  "Estética facial e corporal",
  "Depilação",
  "Sobrancelhas e cílios",
  "Massoterapia",
  "Harmonização e procedimentos avançados",
  "Espaço com várias especialidades",
];

function paraSlug(nome: string) {
  return (
    nome
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "meu-estudio"
  );
}

export function Assistente() {
  // A etapa 1 (conta) já foi concluída no cadastro.
  const [etapa, setEtapa] = useState(2);
  const [estudio, setEstudio] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [dias, setDias] = useState(DIAS_PADRAO);
  const [copiado, setCopiado] = useState(false);

  const link = `glowapp.com.br/${paraSlug(estudio)}`;

  function carregarLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = () => setLogo(String(leitor.result));
    leitor.readAsDataURL(arquivo);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão de área de transferência: o link continua visível para copiar à mão */
    }
  }

  return (
    <main className="onb">
      <div style={{ marginBottom: 22 }}>
        <Logo />
      </div>

      <div className="stepper" aria-label="Etapas da configuração">
        {ETAPAS.map((icone, i) => {
          const n = i + 1;
          const estado = n < etapa ? "done" : n === etapa ? "current" : "";
          return (
            <Fragment key={n}>
              {i > 0 && <span className={`step-bar ${n <= etapa ? "done" : ""}`} aria-hidden="true" />}
              <span className={`step-dot ${estado}`} aria-current={n === etapa ? "step" : undefined}>
                <Icon name={n < etapa ? "check" : icone} />
                <span className="sr-only">
                  Etapa {n}
                  {n < etapa ? " concluída" : ""}
                </span>
              </span>
            </Fragment>
          );
        })}
      </div>

      <section className="onb-card">
        {etapa === 2 && (
          <form
            className="contents"
            onSubmit={(e) => {
              e.preventDefault();
              setEtapa(3);
            }}
          >
            <div className="onb-head">
              <span className="step-label">Etapa 2 de 4</span>
              <span className="onb-icon"><Icon name="store" /></span>
              <h1>Sobre o seu estúdio</h1>
              <p>Essas informações aparecem na página onde suas clientes agendam.</p>
            </div>
            <div className="field">
              <label htmlFor="estudio">
                Nome do estúdio <span className="req">*</span>
              </label>
              <input
                className="input"
                id="estudio"
                value={estudio}
                onChange={(e) => setEstudio(e.target.value)}
                placeholder="Ex.: Studio Bella Pele"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="especialidade">
                Especialidade principal <span className="req">*</span>
              </label>
              <select className="input" id="especialidade" defaultValue={ESPECIALIDADES[0]}>
                {ESPECIALIDADES.map((e) => (
                  <option key={e}>{e}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <span className="label">
                Logo do estúdio <span className="hint">(opcional)</span>
              </span>
              <label className="drop" htmlFor="logo">
                <span className="thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element -- prévia local do arquivo escolhido */}
                  {logo ? <img src={logo} alt="" /> : <Icon name="upload" />}
                </span>
                <span>
                  <b>{logo ? "Logo carregado" : "Enviar imagem"}</b>
                  <span>PNG ou JPG de até 8 MB</span>
                </span>
              </label>
              <input className="sr-only" id="logo" type="file" accept="image/png,image/jpeg" onChange={carregarLogo} />
            </div>
            <div className="field" style={{ maxWidth: 220 }}>
              <label htmlFor="cep">
                CEP <span className="hint">(opcional)</span>
              </label>
              <input className="input" id="cep" inputMode="numeric" placeholder="00000-000" />
            </div>
            <button className="btn btn-primary btn-block" type="submit">
              Continuar <Icon name="chevRight" />
            </button>
          </form>
        )}

        {etapa === 3 && (
          <>
            <div className="onb-head">
              <span className="step-label">Etapa 3 de 4</span>
              <span className="onb-icon"><Icon name="clock" /></span>
              <h1>Quando você atende?</h1>
              <p>Suas clientes só conseguem marcar dentro desses horários. Dá para ajustar depois.</p>
            </div>
            <div className="hours">
              {dias.map((d, i) => (
                <div key={d.dia} className={`hour-row ${d.ativo ? "" : "off"}`}>
                  <label className="toggle">
                    <input
                      type="checkbox"
                      checked={d.ativo}
                      onChange={(e) =>
                        setDias((ds) => ds.map((x, j) => (j === i ? { ...x, ativo: e.target.checked } : x)))
                      }
                    />
                    {d.dia}
                  </label>
                  <span className="times">
                    <input
                      type="time"
                      aria-label={`${d.dia}, início`}
                      value={d.ini}
                      onChange={(e) => setDias((ds) => ds.map((x, j) => (j === i ? { ...x, ini: e.target.value } : x)))}
                    />
                    até
                    <input
                      type="time"
                      aria-label={`${d.dia}, fim`}
                      value={d.fim}
                      onChange={(e) => setDias((ds) => ds.map((x, j) => (j === i ? { ...x, fim: e.target.value } : x)))}
                    />
                  </span>
                </div>
              ))}
            </div>
            <div className="onb-actions">
              <button className="btn btn-ghost" onClick={() => setEtapa(2)}>
                Voltar
              </button>
              <button className="btn btn-primary" onClick={() => setEtapa(4)}>
                Continuar <Icon name="chevRight" />
              </button>
            </div>
          </>
        )}

        {etapa === 4 && (
          <>
            <div className="onb-head">
              <span className="onb-icon ok"><Icon name="check" /></span>
              <h1>Tudo pronto!</h1>
              <p>Sua página de agendamento já está no ar. Coloque o link na bio do Instagram.</p>
            </div>
            <div className="field">
              <span className="label">Seu link de agendamento</span>
              <div className="copy-field">
                <code>{link}</code>
                <button className="btn btn-soft btn-sm" onClick={copiar}>
                  <Icon name={copiado ? "check" : "copy"} /> {copiado ? "Copiado" : "Copiar"}
                </button>
              </div>
            </div>
            <Link className="btn btn-primary btn-block" href="/inicio">
              Ir para o painel <Icon name="chevRight" />
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
