"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { VITRINE, type Ajuste, type Edicao, type Midia } from "@/lib/dados";
import { Enquadrar, ajusteAutomatico, carregarImagem, gerarImagem, zoomCobrir } from "./enquadrar";

type Aviso = (msg: string, tipo?: "ok" | "alerta") => void;

const MAX_FOTO = 8 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;
const MAX_SEGUNDOS = 60;

/** Lê uma imagem do computador como URL de dados (sem backend, ela vive na memória). */
export function lerImagem(arquivo: File): Promise<{ url: string; largura: number } | string> {
  return new Promise((ok) => {
    if (!/^image\/(png|jpe?g|webp)$/.test(arquivo.type)) return ok("Use uma imagem PNG, JPG ou WEBP.");
    if (arquivo.size > MAX_FOTO) return ok("Cada foto pode ter até 8 MB.");
    const leitor = new FileReader();
    leitor.onerror = () => ok("Não deu para abrir essa imagem.");
    leitor.onload = () => {
      const url = String(leitor.result);
      const img = new Image();
      img.onload = () => ok({ url, largura: img.naturalWidth });
      img.onerror = () => ok("Não deu para abrir essa imagem.");
      img.src = url;
    };
    leitor.readAsDataURL(arquivo);
  });
}

/** Lê um vídeo curto. Fica como endereço temporário do navegador até existir o armazenamento de verdade. */
function lerVideo(arquivo: File): Promise<string | { url: string }> {
  return new Promise((ok) => {
    if (!/^video\/(mp4|webm|quicktime)$/.test(arquivo.type)) return ok("Use um vídeo MP4, MOV ou WEBM.");
    if (arquivo.size > MAX_VIDEO) return ok("O vídeo pode ter até 50 MB.");
    const url = URL.createObjectURL(arquivo);
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => {
      if (v.duration > MAX_SEGUNDOS + 0.5) {
        URL.revokeObjectURL(url);
        return ok(`O vídeo pode ter até ${MAX_SEGUNDOS} segundos.`);
      }
      ok({ url });
    };
    v.onerror = () => {
      URL.revokeObjectURL(url);
      ok("Não deu para abrir esse vídeo.");
    };
    v.src = url;
  });
}

/** Foto única e quadrada (capa do serviço, foto do adicional). Ao enviar, abre o enquadramento. */
export function FotoQuadrada({
  foto,
  edicao,
  onChange,
  avisar,
  vazio = "image",
  nome,
  preco,
}: {
  foto?: string;
  edicao?: Edicao;
  onChange: (f: string | undefined, edicao?: Edicao) => void;
  avisar: Aviso;
  vazio?: "image" | "plusCircle";
  /** Para a prévia do enquadramento. */
  nome?: string;
  preco?: string;
}) {
  const campo = useRef<HTMLInputElement>(null);
  const [editando, setEditando] = useState<{ original: string; ajuste?: Ajuste } | null>(null);

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    const r = await lerImagem(arquivo);
    if (typeof r === "string") return avisar(r, "alerta");
    if (r.largura < 300) avisar(`A foto é pequena (${r.largura} px) e pode ficar borrada.`, "alerta");
    setEditando({ original: r.url });
  }
  const ajustar = () => foto && setEditando({ original: edicao?.original ?? foto, ajuste: edicao?.ajuste });

  return (
    <div className="foto-q">
      <button
        type="button"
        className="foto-q-img"
        onClick={() => (foto ? ajustar() : campo.current?.click())}
        aria-label={foto ? "Ajustar enquadramento da foto" : "Enviar foto"}
      >
        {foto ? <img src={foto} alt="" /> : <Icon name={vazio} />}
        {foto && <span className="foto-q-ajuste" aria-hidden="true"><Icon name="crop" /></span>}
      </button>
      <div className="foto-q-acoes">
        <span className="foto-q-botoes">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => campo.current?.click()}>
            <Icon name="upload" /> {foto ? "Trocar" : "Enviar foto"}
          </button>
          {foto && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={ajustar}>
              <Icon name="crop" /> Ajustar
            </button>
          )}
          {foto && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(undefined)} aria-label="Remover foto">
              <Icon name="trash" />
            </button>
          )}
        </span>
        <span className="hint">PNG, JPG ou WEBP, até 8 MB. Você escolhe o corte quadrado.</span>
      </div>
      <input ref={campo} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={escolher} />
      {editando && (
        <Enquadrar
          formato="capa"
          original={editando.original}
          ajuste={editando.ajuste}
          nome={nome}
          preco={preco}
          onCancelar={() => setEditando(null)}
          onSalvar={(url, ed) => {
            onChange(url, ed);
            setEditando(null);
          }}
        />
      )}
    </div>
  );
}

/**
 * As 3 vagas da vitrine: até 2 fotos e 1 vídeo, na ordem em que a cliente vai ver.
 * Dá para arrastar (computador) ou usar as setas para trocar a ordem.
 */
export function MidiasVitrine({
  midias,
  onChange,
  avisar,
  nome,
  preco,
}: {
  midias: Midia[];
  onChange: (m: Midia[]) => void;
  avisar: Aviso;
  nome?: string;
  preco?: string;
}) {
  const fotos = midias.filter((m) => m.tipo === "foto");
  const video = midias.find((m) => m.tipo === "video");
  const arrastando = useRef<number | null>(null);
  const [sobre, setSobre] = useState<number | null>(null);
  /** Posição da foto aberta no enquadramento. */
  const [editando, setEditando] = useState<number | null>(null);

  async function addFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(e.target.files ?? []);
    e.target.value = "";
    const cabem = VITRINE.fotos - fotos.length;
    if (arquivos.length > cabem) avisar(`Cabem só ${VITRINE.fotos} fotos na vitrine. Usamos as primeiras.`, "alerta");
    const novas: Midia[] = [];
    for (const a of arquivos.slice(0, cabem)) {
      const r = await lerImagem(a);
      if (typeof r === "string") {
        avisar(r, "alerta");
        continue;
      }
      if (r.largura < 600) avisar(`Uma foto é pequena (${r.largura} px) e pode ficar borrada na tela cheia.`, "alerta");
      // O sistema já enquadra sozinho (foto quadrada fica inteira, com fundo desfocado) e abre a prévia.
      const img = await carregarImagem(r.url);
      const ajuste = ajusteAutomatico("vitrine", { w: img.naturalWidth, h: img.naturalHeight });
      const inteira = ajuste.zoom < zoomCobrir("vitrine", { w: img.naturalWidth, h: img.naturalHeight }) - 0.001;
      novas.push({ tipo: "foto", url: gerarImagem(img, "vitrine", ajuste), edicao: { original: r.url, ajuste }, inteira });
    }
    if (!novas.length) return;
    onChange([...midias, ...novas]);
    setEditando(midias.length);
  }

  async function addVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;
    const r = await lerVideo(arquivo);
    if (typeof r === "string") return avisar(r, "alerta");
    onChange([...midias.filter((m) => m.tipo !== "video"), { tipo: "video", url: r.url }]);
  }

  const remover = (m: Midia) => onChange(midias.filter((x) => x !== m));
  function mover(de: number, para: number) {
    if (de === para || para < 0 || para >= midias.length) return;
    const l = [...midias];
    const [item] = l.splice(de, 1);
    l.splice(para, 0, item);
    onChange(l);
  }
  const rotulo = (m: Midia, i: number) => (m.tipo === "video" ? "Vídeo" : `Foto ${midias.slice(0, i + 1).filter((x) => x.tipo === "foto").length}`);

  return (
    <div className="midias-wrap">
      <div className="midias">
        {midias.map((m, i) => (
          <div
            key={m.url}
            className={`midia ${sobre === i ? "sobre" : ""}`}
            draggable
            onDragStart={(e) => {
              arrastando.current = i;
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (sobre !== i) setSobre(i);
            }}
            onDragLeave={() => setSobre((v) => (v === i ? null : v))}
            onDrop={(e) => {
              e.preventDefault();
              if (arrastando.current !== null) mover(arrastando.current, i);
              arrastando.current = null;
              setSobre(null);
            }}
            onDragEnd={() => {
              arrastando.current = null;
              setSobre(null);
            }}
          >
            {m.tipo === "video" ? <video src={m.url} muted loop playsInline autoPlay /> : <img src={m.url} alt={`${rotulo(m, i)} da vitrine`} draggable={false} />}
            <span className="midia-pos num" aria-hidden="true">{i + 1}</span>
            <span className="midia-tag"><Icon name={m.tipo === "video" ? "play" : "image"} /> {rotulo(m, i)}</span>
            {m.tipo === "foto" && (
              <button type="button" className="midia-ajustar" onClick={() => setEditando(i)} aria-label={`Ajustar ${rotulo(m, i).toLowerCase()}`}>
                <Icon name="crop" /> <span>Ajustar</span>
              </button>
            )}
            <button type="button" className="midia-x" onClick={() => remover(m)} aria-label={`Remover ${rotulo(m, i).toLowerCase()}`}>
              <Icon name="x" />
            </button>
            {midias.length > 1 && (
              <span className="midia-ordem">
                <button type="button" onClick={() => mover(i, i - 1)} disabled={i === 0} aria-label={`Mostrar ${rotulo(m, i).toLowerCase()} antes`}>
                  <Icon name="chevLeft" />
                </button>
                <button type="button" onClick={() => mover(i, i + 1)} disabled={i === midias.length - 1} aria-label={`Mostrar ${rotulo(m, i).toLowerCase()} depois`}>
                  <Icon name="chevRight" />
                </button>
              </span>
            )}
          </div>
        ))}
        {Array.from({ length: VITRINE.fotos - fotos.length }, (_, k) => (
          <label key={`f${k}`} className="midia add">
            <Icon name="image" />
            <b>Foto</b>
            <span>Vertical, até 8 MB</span>
            <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" multiple={k === 0 && VITRINE.fotos - fotos.length > 1} onChange={addFoto} />
          </label>
        ))}
        {!video && (
          <label className="midia add video">
            <Icon name="play" />
            <b>Vídeo</b>
            <span>Até {MAX_SEGUNDOS} s e 50 MB</span>
            <input className="sr-only" type="file" accept="video/mp4,video/webm,video/quicktime" onChange={addVideo} />
          </label>
        )}
      </div>
      {editando !== null && midias[editando]?.tipo === "foto" && (
        <Enquadrar
          formato="vitrine"
          original={midias[editando].edicao?.original ?? midias[editando].url}
          ajuste={midias[editando].edicao?.ajuste}
          nome={nome}
          preco={preco}
          onCancelar={() => setEditando(null)}
          onSalvar={(url, edicao, inteira) => {
            onChange(midias.map((x, k) => (k === editando ? { ...x, url, edicao, inteira } : x)));
            setEditando(null);
          }}
        />
      )}
      {midias.length > 1 && (
        <p className="hint midias-dica">
          <Icon name="info" /> A vitrine mostra nessa ordem. Arraste ou use as setas para trocar.
        </p>
      )}
    </div>
  );
}
