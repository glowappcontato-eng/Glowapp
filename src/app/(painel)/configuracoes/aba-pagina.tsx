"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { Interruptor } from "@/components/painel/gaveta";
import { usePainel } from "@/components/painel/painel-context";
import { CORES_TEMA, TIPOS_AVISO, iniciaisEstudio, type Config, type TipoAviso } from "@/lib/config";
import { Secao, lerImagem, type AbaProps } from "./partes";

const SECOES: { id: keyof Config["secoes"]; rotulo: string }[] = [
  { id: "servicos", rotulo: "Serviços" },
  { id: "equipe", rotulo: "Equipe" },
  { id: "localizacao", rotulo: "Localização" },
  { id: "horarios", rotulo: "Horários de funcionamento" },
  { id: "redes", rotulo: "Redes sociais" },
];

/** Só letras minúsculas sem acento, números e hífen. */
const limparSlug = (texto: string) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const corValida = (c: string) => /^#[0-9a-f]{6}$/i.test(c);

export function AbaPagina({ r, set, avisar, salvo }: AbaProps & { avisar: (m: string, tipo?: "ok" | "alerta") => void; salvo: Config }) {
  const { profissionais } = usePainel();
  const ativas = profissionais.filter((p) => p.ativo && !p.excluido);
  const solo = ativas.length === 1;
  const semFoto = ativas.filter((p) => !p.foto);
  const escolher = (campo: "logo" | "capa") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (arquivo) lerImagem(arquivo, (url) => set({ [campo]: url }), avisar);
  };

  // Banner: aceita qualquer foto, mas avisa quando é pequena ou pouco horizontal.
  const escolherBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    lerImagem(
      arquivo,
      (url) => {
        const img = new Image();
        img.onload = () => {
          set({ capa: url });
          const proporcao = img.naturalWidth / img.naturalHeight;
          if (img.naturalWidth < 1200) avisar(`Imagem pequena (${img.naturalWidth} px de largura): pode ficar borrada. O ideal é 1500 × 500 px.`, "alerta");
          else if (proporcao < 2.2) avisar("Imagem pouco horizontal: parte de cima e de baixo será cortada. O ideal é 3:1 (1500 × 500 px).", "alerta");
          else avisar("Banner atualizado. Salve para publicar.");
        };
        img.src = url;
      },
      avisar,
    );
  };

  return (
    <div className="page-cfg">
      <div className="grid min-w-0 gap-[22px]">
        <Secao titulo="Página" icone="globe">
          <div className="field">
            <label htmlFor="p-status">Status da página de agendamento</label>
            <span className="hint">Desativada, as clientes não conseguem marcar horários pelo link.</span>
            <select className="input" id="p-status" value={r.paginaAtiva ? "on" : "off"} onChange={(e) => set({ paginaAtiva: e.target.value === "on" })}>
              <option value="on">Ativada</option>
              <option value="off">Desativada</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="p-slug">Endereço da página</label>
            <span className="hint">O link que você divulga para as clientes agendarem.</span>
            <div className="prefix-input">
              <span><Icon name="link" /> glowapp.com.br/</span>
              <input id="p-slug" value={r.slug} onChange={(e) => set({ slug: limparSlug(e.target.value) })} />
            </div>
            <Link className="link inline-flex items-center gap-1.5 text-sm" href={`/${salvo.slug}`}>
              <Icon name="external" /> Abrir minha página {r.slug !== salvo.slug && "(salve para usar o novo endereço)"}
            </Link>
          </div>
        </Secao>

        <Secao titulo="Aparência" icone="palette">
          <div className="field">
            <span className="label">Logo</span>
            <span className="hint">PNG ou JPG, até 8 MB. Sem logo, mostramos as iniciais do estúdio.</span>
            <div className="upload-row">
              <span className="logo-prev" style={{ background: r.corTema }}>
                {r.logo ? <img src={r.logo} alt="Logo do estúdio" /> : iniciaisEstudio(r.nome)}
              </span>
              <label className="link cursor-pointer">
                {r.logo ? "Alterar" : "Enviar logo"}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={escolher("logo")} />
              </label>
              {r.logo && <button type="button" className="link muted-link" onClick={() => set({ logo: null })}>Remover</button>}
            </div>
          </div>
          <div className="field">
            <span className="label">Banner (imagem de capa)</span>
            <div className="banner-spec">
              <span><b className="num">1500 × 500 px</b> proporção 3:1</span>
              <span>JPG, PNG ou WEBP</span>
              <span>até 8 MB</span>
            </div>
            <label
              className={`banner-drop ${r.capa ? "has" : ""}`}
              style={{ background: r.capa ? undefined : `linear-gradient(135deg, ${r.corTema}, #ffb3d6)` }}
            >
              {r.capa && <img src={r.capa} alt="Banner da página" />}
              <span className="banner-safe" aria-hidden="true"><em>Visível no celular</em></span>
              {!r.capa && (
                <span className="banner-cta">
                  <Icon name="upload" /> Enviar banner
                </span>
              )}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={escolherBanner} />
            </label>
            <span className="hint">
              Deixe o principal (rosto, logo, texto) dentro da área tracejada: no celular as laterais são cortadas. Sem banner,
              usamos um degradê com a cor do tema.
            </span>
            {r.capa && (
              <div className="upload-row">
                <label className="link cursor-pointer">
                  Trocar imagem
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={escolherBanner} />
                </label>
                <button type="button" className="link muted-link" onClick={() => set({ capa: null })}>Remover</button>
              </div>
            )}
          </div>
          <div className="field">
            <label htmlFor="p-cor">Cor do tema</label>
            <div className="swatches">
              {CORES_TEMA.map((c) => (
                <label key={c} className="swatch" style={{ background: c }} title={c}>
                  <input type="radio" name="cor-tema" checked={r.corTema.toLowerCase() === c.toLowerCase()} onChange={() => set({ corTema: c })} aria-label={c} />
                </label>
              ))}
            </div>
            <div className="color-field">
              <input
                className="input num"
                id="p-cor"
                value={r.corTema}
                onChange={(e) => set({ corTema: e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}` })}
                maxLength={7}
              />
              <input type="color" value={corValida(r.corTema) ? r.corTema : "#e5007d"} onChange={(e) => set({ corTema: e.target.value })} aria-label="Escolher outra cor" />
            </div>
            {!corValida(r.corTema) && <span className="err">Use o formato #RRGGBB.</span>}
          </div>
          <div className="field">
            <label htmlFor="p-sub">Texto abaixo do nome da empresa</label>
            <input className="input" id="p-sub" value={r.subtitulo} onChange={(e) => set({ subtitulo: e.target.value })} maxLength={80} placeholder="Agende seu horário" />
          </div>
        </Secao>

        <Secao titulo="Conteúdo" icone="layout">
          <div className="opt-row">
            <span>
              <b>Mensagem personalizada</b>
              <span>Um aviso no topo da página para todas as visitantes.</span>
            </span>
            <Interruptor checked={r.aviso.ativo} onChange={(v) => set({ aviso: { ...r.aviso, ativo: v } })}>
              <span className="sr-only">Mensagem personalizada</span>
            </Interruptor>
          </div>
          {r.aviso.ativo && (
            <>
              <div className="field">
                <label htmlFor="p-tipo">Tipo</label>
                <select className="input" id="p-tipo" value={r.aviso.tipo} onChange={(e) => set({ aviso: { ...r.aviso, tipo: e.target.value as TipoAviso } })}>
                  {(Object.keys(TIPOS_AVISO) as TipoAviso[]).map((t) => (
                    <option key={t} value={t}>{TIPOS_AVISO[t]}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="p-titulo">Título</label>
                <input className="input" id="p-titulo" value={r.aviso.titulo} onChange={(e) => set({ aviso: { ...r.aviso, titulo: e.target.value } })} />
              </div>
              <div className="field">
                <label htmlFor="p-texto">Texto</label>
                <textarea className="input" id="p-texto" value={r.aviso.texto} onChange={(e) => set({ aviso: { ...r.aviso, texto: e.target.value } })} />
              </div>
            </>
          )}
          <div className="field">
            <span className="label">Seções da página</span>
            <span className="hint">Escolha o que aparece na sua página de agendamento.</span>
            <div className="toggle-list">
              <Interruptor checked onChange={() => {}}>
                Botão agendar agora <span className="hint">(sempre ativo)</span>
              </Interruptor>
              {SECOES.map((s) =>
                s.id === "equipe" && solo ? (
                  <Interruptor key={s.id} checked={false} onChange={() => {}}>
                    Equipe <span className="hint">(só com 2 ou mais profissionais)</span>
                  </Interruptor>
                ) : (
                  <Interruptor key={s.id} checked={r.secoes[s.id]} onChange={(v) => set({ secoes: { ...r.secoes, [s.id]: v } })}>
                    {s.rotulo}
                  </Interruptor>
                ),
              )}
            </div>
            {solo && (
              <p className="cfg-nota">
                <Icon name="user" /> Você atende sozinha: a página não mostra a equipe nem a etapa de escolher profissional. A cliente escolhe o
                serviço e vai direto para o horário.
              </p>
            )}
            {!solo && r.secoes.equipe && semFoto.length > 0 && (
              <p className="cfg-nota alerta">
                <Icon name="info" />
                <span>
                  <b>{semFoto.map((x) => x.nome.split(" ")[0]).join(", ")}</b> {semFoto.length === 1 ? "está" : "estão"} sem foto e não{" "}
                  {semFoto.length === 1 ? "aparece" : "aparecem"} na equipe. A foto é obrigatória para a equipe.{" "}
                  <Link className="link" href="/profissionais">Colocar fotos</Link>
                </span>
              </p>
            )}
          </div>
        </Secao>
      </div>

      <div className="preview-col">
        <Secao titulo="Pré-visualização" icone="eye">
          <Previa r={r} />
        </Secao>
      </div>
    </div>
  );
}

/** Miniatura da página com as seções ligadas. */
function Previa({ r }: { r: Config }) {
  const cor = corValida(r.corTema) ? r.corTema : "#E5007D";
  const solo = usePainel().profissionais.filter((p) => p.ativo && !p.excluido).length === 1;
  return (
    <div className="mini-page" style={{ "--tema": cor } as React.CSSProperties}>
      <div className="mini-capa" style={{ background: r.capa ? `center / cover url(${r.capa})` : `linear-gradient(135deg, ${cor}, #ffb3d6)` }} />
      <div className="mini-card">
        <span className="mini-logo">{r.logo ? <img src={r.logo} alt="" /> : iniciaisEstudio(r.nome)}</span>
        <b>{r.nome || "Nome da empresa"}</b>
        <span>{r.subtitulo || "Agende seu horário"}</span>
        <span className="mini-btn"><Icon name="calendar" /> Agendar agora</span>
      </div>
      {!r.paginaAtiva && <p className="mini-off">Página desativada: as clientes veem um aviso de agenda fechada.</p>}
      {r.aviso.ativo && r.aviso.titulo && (
        <div className="mini-aviso">
          <b>{r.aviso.titulo}</b>
          {r.aviso.texto}
        </div>
      )}
      {r.secoes.servicos && (
        <div className="mini-sec">
          <b>Serviços</b>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="mini-linha">
              <i />
              <em>Agendar</em>
            </span>
          ))}
        </div>
      )}
      <div className="mini-tags">
        {r.secoes.equipe && !solo && <span>Equipe</span>}
        {r.secoes.localizacao && <span>Localização</span>}
        {r.secoes.horarios && <span>Horários</span>}
        {r.secoes.redes && <span>Redes sociais</span>}
      </div>
    </div>
  );
}
