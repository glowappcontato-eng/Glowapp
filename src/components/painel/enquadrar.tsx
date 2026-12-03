"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import type { Ajuste, Edicao } from "@/lib/dados";

/**
 * Enquadramento de fotos, feito aqui mesmo (sem biblioteca).
 * - "capa": quadro quadrado, a foto sempre cobre o quadro (é o corte da miniatura).
 * - "vitrine": quadro em pé (9:16), como a tela do celular. A foto pode ficar inteira:
 *   o resto do quadro é preenchido com a própria foto desfocada e as bordas somem num degradê.
 * O resultado é gravado como uma imagem nova; a original e o ajuste ficam guardados para ajustar de novo.
 */
export type Formato = "capa" | "vitrine" | "perfil";

const QUADRO: Record<Formato, { w: number; h: number }> = {
  capa: { w: 800, h: 800 },
  perfil: { w: 600, h: 600 },
  vitrine: { w: 1080, h: 1920 },
};
/** Parte da foto que vira degradê nas bordas que ficam dentro do quadro. */
const DEGRADE = 0.1;
const ZOOM_MAX = 4;
/** Quanto a foto inteira sobe na vitrine (fração da altura da tela). */
const SUBIDA = -0.08;

type Tam = { w: number; h: number };
type Caixa = { left: number; top: number; w: number; h: number };

/** Escala com zoom 1: capa cobre o quadro; vitrine mostra a foto inteira. */
const escalaBase = (f: Formato, img: Tam, q: Tam) =>
  f === "vitrine" ? Math.min(q.w / img.w, q.h / img.h) : Math.max(q.w / img.w, q.h / img.h);

/** Zoom que faz a foto cobrir o quadro inteiro (na vitrine, "preencher a tela"). */
export const zoomCobrir = (f: Formato, img: Tam) => {
  const q = QUADRO[f];
  return Math.max(q.w / img.w, q.h / img.h) / escalaBase(f, img, q);
};

function caixaDe(f: Formato, img: Tam, q: Tam, a: Ajuste): Caixa {
  const s = escalaBase(f, img, q) * a.zoom;
  const w = img.w * s;
  const h = img.h * s;
  return { w, h, left: q.w / 2 + a.x * q.w - w / 2, top: q.h / 2 + a.y * q.h - h / 2 };
}

/**
 * Mantém a foto num lugar que faz sentido: no eixo em que ela é maior que o quadro, não deixa sobrar
 * vão; no eixo em que é menor, não deixa cortar. As duas regras dão a mesma conta.
 */
function limitar(f: Formato, img: Tam, a: Ajuste): Ajuste {
  const q = QUADRO[f];
  const zoom = Math.min(ZOOM_MAX * (f === "vitrine" ? Math.max(1, zoomCobrir(f, img)) : 1), Math.max(1, a.zoom));
  const c = caixaDe(f, img, q, { ...a, zoom });
  const mx = Math.abs(c.w - q.w) / (2 * q.w);
  const my = Math.abs(c.h - q.h) / (2 * q.h);
  return { zoom, x: Math.max(-mx, Math.min(mx, a.x)), y: Math.max(-my, Math.min(my, a.y)) };
}

/**
 * Enquadramento automático. Na vitrine, foto em pé preenche a tela; foto quadrada ou deitada
 * (como post do Instagram) fica inteira, ocupando a largura, com o fundo desfocado em volta.
 */
export function ajusteAutomatico(f: Formato, img: Tam): Ajuste {
  if (f !== "vitrine") return { zoom: 1, x: 0, y: 0 };
  const emPe = img.w / img.h <= (9 / 16) * 1.2;
  // Inteira, a foto sobe um pouco: a parte de baixo da tela fica com o nome, o preço e o botão.
  return emPe ? { zoom: zoomCobrir(f, img), x: 0, y: 0 } : limitar(f, img, { zoom: 1, x: 0, y: SUBIDA });
}

/** Lados da foto que ficam dentro do quadro (ali entra o degradê). */
function ladosDentro(c: Caixa, q: Tam) {
  return { cima: c.top > 1, baixo: c.top + c.h < q.h - 1, esq: c.left > 1, dir: c.left + c.w < q.w - 1 };
}

export function carregarImagem(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, erro) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = erro;
    img.src = url;
  });
}

/** Desenha o resultado final num canvas e devolve como JPG. */
export function gerarImagem(img: HTMLImageElement, f: Formato, a: Ajuste): string {
  const q = QUADRO[f];
  const tam = { w: img.naturalWidth, h: img.naturalHeight };
  const tela = document.createElement("canvas");
  tela.width = q.w;
  tela.height = q.h;
  const g = tela.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  const c = caixaDe(f, tam, q, a);

  if (f === "vitrine") {
    // Fundo: a própria foto cobrindo o quadro, bem desfocada.
    const s = Math.max(q.w / tam.w, q.h / tam.h) * 1.15;
    const fundo = { x: (q.w - tam.w * s) / 2, y: (q.h - tam.h * s) / 2, w: tam.w * s, h: tam.h * s };
    // Safari antigo não tem filtro no canvas.
    if (typeof (g as { filter?: unknown }).filter === "string") {
      g.filter = "blur(56px) saturate(1.1)";
      g.drawImage(img, fundo.x, fundo.y, fundo.w, fundo.h);
      g.filter = "none";
    } else {
      // Sem filtro no canvas: reduz muito e amplia de volta dobrando aos poucos (fica liso, sem quadriculado).
      let atual = document.createElement("canvas");
      atual.width = Math.ceil(q.w / 64);
      atual.height = Math.ceil(q.h / 64);
      atual.getContext("2d")!.drawImage(img, fundo.x / 64, fundo.y / 64, fundo.w / 64, fundo.h / 64);
      while (atual.width * 2 < q.w) {
        const prox = document.createElement("canvas");
        prox.width = atual.width * 2;
        prox.height = atual.height * 2;
        const gp = prox.getContext("2d")!;
        gp.imageSmoothingQuality = "high";
        gp.drawImage(atual, 0, 0, prox.width, prox.height);
        atual = prox;
      }
      g.drawImage(atual, 0, 0, q.w, q.h);
    }
    g.fillStyle = "rgba(20, 8, 16, .22)";
    g.fillRect(0, 0, q.w, q.h);

    // Frente: a foto, com degradê nos lados que ficam dentro do quadro.
    const frente = document.createElement("canvas");
    frente.width = q.w;
    frente.height = q.h;
    const gf = frente.getContext("2d")!;
    gf.imageSmoothingQuality = "high";
    gf.drawImage(img, c.left, c.top, c.w, c.h);
    gf.globalCompositeOperation = "destination-out";
    const l = ladosDentro(c, q);
    const fv = c.h * DEGRADE;
    const fh = c.w * DEGRADE;
    const apagar = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
      const gr = gf.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, "rgba(0,0,0,1)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      gf.fillStyle = gr;
      gf.fillRect(rx, ry, rw, rh);
    };
    if (l.cima) apagar(0, c.top, 0, c.top + fv, c.left, c.top, c.w, fv);
    if (l.baixo) apagar(0, c.top + c.h, 0, c.top + c.h - fv, c.left, c.top + c.h - fv, c.w, fv);
    if (l.esq) apagar(c.left, 0, c.left + fh, 0, c.left, c.top, fh, c.h);
    if (l.dir) apagar(c.left + c.w, 0, c.left + c.w - fh, 0, c.left + c.w - fh, c.top, fh, c.h);
    g.drawImage(frente, 0, 0);
  } else {
    // Foto com fundo transparente (PNG recortado) vira fundo branco, e não preto, no JPG.
    g.fillStyle = "#fff";
    g.fillRect(0, 0, q.w, q.h);
    g.drawImage(img, c.left, c.top, c.w, c.h);
  }
  return tela.toDataURL("image/jpeg", 0.88);
}

/** Máscara CSS equivalente ao degradê do canvas, para a prévia ficar igual ao resultado. */
function mascara(c: Caixa, q: Tam) {
  const l = ladosDentro(c, q);
  const p = DEGRADE * 100;
  const v = `linear-gradient(to bottom, ${l.cima ? `transparent 0, #000 ${p}%` : "#000 0"}, ${l.baixo ? `#000 ${100 - p}%, transparent 100%` : "#000 100%"})`;
  const h = `linear-gradient(to right, ${l.esq ? `transparent 0, #000 ${p}%` : "#000 0"}, ${l.dir ? `#000 ${100 - p}%, transparent 100%` : "#000 100%"})`;
  return { maskImage: `${v}, ${h}`, WebkitMaskImage: `${v}, ${h}`, maskComposite: "intersect", WebkitMaskComposite: "source-in" } as React.CSSProperties;
}

/** Tela de ajuste: arrastar posiciona, zoom corta, e a prévia mostra como fica para a cliente. */
export function Enquadrar({
  formato,
  original,
  ajuste,
  nome,
  preco,
  onSalvar,
  onCancelar,
}: {
  formato: Formato;
  original: string;
  /** Ajuste anterior; sem ele, começa no automático. */
  ajuste?: Ajuste;
  /** Nome e preço do serviço, só para a prévia ficar realista. */
  nome?: string;
  preco?: string;
  /** `inteira`: a foto não cobre a tela toda (tem fundo desfocado em volta). */
  onSalvar: (url: string, edicao: Edicao, inteira: boolean) => void;
  onCancelar: () => void;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [a, setA] = useState<Ajuste>({ zoom: 1, x: 0, y: 0 });
  const [movendo, setMovendo] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const quadro = useRef<HTMLDivElement>(null);
  const toques = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef<{ a: Ajuste; x: number; y: number; dist: number } | null>(null);
  const cancelar = useRef(onCancelar);
  useEffect(() => {
    cancelar.current = onCancelar;
  });

  // Carrega a original e começa no ajuste salvo (ou no automático).
  useEffect(() => {
    let vivo = true;
    carregarImagem(original).then((i) => {
      if (!vivo) return;
      const tam = { w: i.naturalWidth, h: i.naturalHeight };
      setImg(i);
      setA(limitar(formato, tam, ajuste ?? ajusteAutomatico(formato, tam)));
    });
    return () => {
      vivo = false;
    };
  }, [original, formato, ajuste]);

  // Esc cancela; a página de trás não rola.
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && cancelar.current();
    window.addEventListener("keydown", aoTeclar);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
    };
  }, []);

  const tam = img ? { w: img.naturalWidth, h: img.naturalHeight } : null;
  const mudar = (novo: Ajuste) => tam && setA(limitar(formato, tam, novo));
  const cobrir = tam ? zoomCobrir(formato, tam) : 1;
  const zoomMax = formato === "vitrine" ? ZOOM_MAX * Math.max(1, cobrir) : ZOOM_MAX;

  // Roda do mouse dá zoom (precisa de listener não passivo para não rolar a página).
  useEffect(() => {
    const el = quadro.current;
    if (!el || !tam) return;
    const aoRodar = (e: WheelEvent) => {
      e.preventDefault();
      setA((v) => limitar(formato, tam, { ...v, zoom: v.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08) }));
    };
    el.addEventListener("wheel", aoRodar, { passive: false });
    return () => el.removeEventListener("wheel", aoRodar);
  }, [formato, tam?.w, tam?.h]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arrastar com um dedo/mouse move; dois dedos fazem pinça.
  function iniciarGesto() {
    const pts = [...toques.current.values()];
    const cx = pts.reduce((t, p) => t + p.x, 0) / pts.length;
    const cy = pts.reduce((t, p) => t + p.y, 0) / pts.length;
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesto.current = { a, x: cx, y: cy, dist };
  }
  function aoApertar(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    toques.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    iniciarGesto();
    setMovendo(true);
  }
  function aoMover(e: React.PointerEvent) {
    const largura = quadro.current?.clientWidth ?? 0;
    if (!toques.current.has(e.pointerId) || !gesto.current || !largura || !tam) return;
    toques.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...toques.current.values()];
    const cx = pts.reduce((t, p) => t + p.x, 0) / pts.length;
    const cy = pts.reduce((t, p) => t + p.y, 0) / pts.length;
    const altura = (largura * QUADRO[formato].h) / QUADRO[formato].w;
    const g = gesto.current;
    const zoom = pts.length > 1 && g.dist ? g.a.zoom * (Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) / g.dist) : g.a.zoom;
    mudar({ zoom, x: g.a.x + (cx - g.x) / largura, y: g.a.y + (cy - g.y) / altura });
  }
  function aoSoltar(e: React.PointerEvent) {
    toques.current.delete(e.pointerId);
    if (toques.current.size) iniciarGesto();
    else {
      gesto.current = null;
      setMovendo(false);
    }
  }
  function aoTeclar(e: React.KeyboardEvent) {
    const passo = e.shiftKey ? 0.05 : 0.01;
    const mapa: Record<string, Partial<Ajuste>> = {
      ArrowLeft: { x: a.x - passo },
      ArrowRight: { x: a.x + passo },
      ArrowUp: { y: a.y - passo },
      ArrowDown: { y: a.y + passo },
      "+": { zoom: a.zoom * 1.1 },
      "=": { zoom: a.zoom * 1.1 },
      "-": { zoom: a.zoom / 1.1 },
    };
    if (!mapa[e.key]) return;
    e.preventDefault();
    mudar({ ...a, ...mapa[e.key] });
  }

  async function salvar() {
    if (!img) return;
    setSalvando(true);
    // Deixa o botão mostrar "Salvando…" antes do trabalho pesado do canvas.
    await new Promise((r) => setTimeout(r, 30));
    onSalvar(gerarImagem(img, formato, a), { original, ajuste: a }, a.zoom < cobrir - 0.001);
  }

  // Posição da foto na prévia, em % do quadro (vale para qualquer tamanho de tela).
  const q = QUADRO[formato];
  const c = tam ? caixaDe(formato, tam, q, a) : null;
  const estilo = c
    ? ({
        left: `${(c.left / q.w) * 100}%`,
        top: `${(c.top / q.h) * 100}%`,
        width: `${(c.w / q.w) * 100}%`,
        height: `${(c.h / q.h) * 100}%`,
        ...(formato === "vitrine" ? mascara(c, QUADRO[formato]) : {}),
      } as React.CSSProperties)
    : undefined;
  const inteira = formato === "vitrine" && a.zoom <= 1.001;
  const cheia = formato === "vitrine" && a.zoom >= cobrir - 0.001;
  // Posição do controle de zoom em escala logarítmica (o zoom "anda" igual em todo o trilho).
  const pos = Math.log(a.zoom) / Math.log(zoomMax);

  return (
    <div className="enq" role="dialog" aria-modal="true" aria-labelledby="enq-titulo">
      <div className="enq-scrim" onClick={onCancelar} aria-hidden="true" />
      <div className={`enq-caixa ${formato}`}>
        <header className="enq-topo">
          <span className="enq-ico"><Icon name="crop" /></span>
          <div>
            <h2 id="enq-titulo">{formato === "capa" ? "Ajustar foto de capa" : formato === "perfil" ? "Ajustar foto de perfil" : "Ajustar foto da vitrine"}</h2>
            <p>Arraste para posicionar. Use o zoom (ou dois dedos) para cortar.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onCancelar} aria-label="Fechar sem salvar">
            <Icon name="x" />
          </button>
        </header>

        <div className="enq-corpo">
          <div className="enq-palco">
            <div className={formato === "vitrine" ? "enq-cel" : `enq-moldura ${formato}`}>
              <div
                ref={quadro}
                className={`enq-quadro ${movendo ? "movendo" : ""}`}
                tabIndex={0}
                role="application"
                aria-label="Área de enquadramento. Arraste ou use as setas para mover; + e - para zoom."
                onPointerDown={aoApertar}
                onPointerMove={aoMover}
                onPointerUp={aoSoltar}
                onPointerCancel={aoSoltar}
                onKeyDown={aoTeclar}
              >
                {formato === "vitrine" && img && <img className="enq-fundo" src={original} alt="" draggable={false} />}
                {img && <img className="enq-foto" src={original} alt="" draggable={false} style={estilo} />}
                {!img && <span className="enq-carregando" />}
                <span className="enq-grade" aria-hidden="true" />
                {formato === "vitrine" && (
                  <span className="enq-ui" aria-hidden="true">
                    <span className="enq-ui-segs"><i /><i /><i /></span>
                    <span className="enq-ui-info">
                      <b>{nome || "Nome do serviço"}</b>
                      {preco && <span>{preco}</span>}
                      <span className="enq-ui-cta">Agendar este serviço</span>
                    </span>
                  </span>
                )}
              </div>
            </div>
            {formato === "perfil" && (
              <div className="enq-amostra perfil" aria-hidden="true">
                <span className="enq-amostra-t">Na equipe da página</span>
                <span className="enq-amostra-pessoa">
                  <span className="enq-amostra-img redonda">{img && c && <img src={original} alt="" style={{ left: `${(c.left / q.w) * 100}%`, top: `${(c.top / q.h) * 100}%`, width: `${(c.w / q.w) * 100}%`, height: `${(c.h / q.h) * 100}%` }} />}</span>
                  <b>{nome || "Nome da profissional"}</b>
                </span>
              </div>
            )}
            {formato === "capa" && (
              <div className="enq-amostra" aria-hidden="true">
                <span className="enq-amostra-t">Na página de agendamento</span>
                <span className="enq-amostra-svc">
                  <span className="enq-amostra-img">{img && c && <img src={original} alt="" style={{ left: `${(c.left / q.w) * 100}%`, top: `${(c.top / q.h) * 100}%`, width: `${(c.w / q.w) * 100}%`, height: `${(c.h / q.h) * 100}%` }} />}</span>
                  <span>
                    <b>{nome || "Nome do serviço"}</b>
                    {preco && <small>{preco}</small>}
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="enq-controles">
            <div className="enq-zoom">
              <button type="button" className="icon-btn" onClick={() => mudar({ ...a, zoom: a.zoom / 1.15 })} aria-label="Diminuir zoom" disabled={a.zoom <= 1.001}>
                <Icon name="zoomOut" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.001}
                value={pos}
                onChange={(e) => mudar({ ...a, zoom: Math.pow(zoomMax, Number(e.target.value)) })}
                aria-label="Zoom"
                style={{ "--v": `${pos * 100}%` } as React.CSSProperties}
              />
              <button type="button" className="icon-btn" onClick={() => mudar({ ...a, zoom: a.zoom * 1.15 })} aria-label="Aumentar zoom" disabled={a.zoom >= zoomMax - 0.001}>
                <Icon name="zoomIn" />
              </button>
            </div>

            {formato === "vitrine" && (
              <div className="enq-modos" role="group" aria-label="Como a foto ocupa a tela">
                <button type="button" aria-pressed={inteira} onClick={() => mudar({ zoom: 1, x: 0, y: SUBIDA })}>
                  <span className="enq-modo-ico inteira" aria-hidden="true"><i /></span>
                  <b>Foto inteira</b>
                  <small>Sem cortar, com fundo desfocado</small>
                </button>
                <button type="button" aria-pressed={cheia} onClick={() => mudar({ zoom: cobrir, x: 0, y: 0 })}>
                  <span className="enq-modo-ico cheia" aria-hidden="true"><i /></span>
                  <b>Tela cheia</b>
                  <small>Ocupa tudo, corta as laterais</small>
                </button>
              </div>
            )}

            <button type="button" className="btn btn-ghost btn-sm enq-centro" onClick={() => mudar({ ...a, x: 0, y: 0 })}>
              <Icon name="refresh" /> Centralizar
            </button>

            <p className="enq-dica">
              <Icon name="info" />
              {formato === "vitrine"
                ? "Fotos quadradas, como post do Instagram, ficam inteiras: o fundo é preenchido com a própria foto desfocada, sem bordas aparecendo."
                : formato === "perfil"
                  ? "Deixe o rosto no centro do círculo. Se a foto já veio recortada (com fundo transparente), aumente o zoom até as bordas sumirem."
                  : "A capa aparece quadrada e pequena ao lado do serviço. Deixe o principal no centro."}
            </p>
          </div>
        </div>

        <footer className="enq-rodape">
          <button type="button" className="btn btn-ghost" onClick={onCancelar}>Cancelar</button>
          <button type="button" className="btn btn-primary" onClick={salvar} disabled={!img || salvando}>
            <Icon name="check" /> {salvando ? "Salvando…" : "Salvar ajuste"}
          </button>
        </footer>
      </div>
    </div>
  );
}
