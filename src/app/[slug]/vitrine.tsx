"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { rotuloDuracao } from "@/components/painel/gaveta";
import { brl, type Servico } from "@/lib/dados";

/** Quanto tempo cada foto fica na tela antes de passar para a próxima mídia. */
const SEGUNDOS_FOTO = 7;
/** Imagem que representa o serviço no fundo desfocado. */
const capaDe = (s: Servico) => s.foto ?? s.midias?.find((m) => m.tipo === "foto")?.url;

/**
 * Vitrine de trabalhos em tela cheia, no formato Reels.
 * Deslizar para cima/baixo troca de serviço; as fotos e o vídeo de cada serviço passam sozinhos,
 * como nos stories do Instagram (foto 7 s, vídeo até o fim), e segurar pausa.
 * Depois do último serviço, mais um deslize volta para o primeiro.
 */
export function Vitrine({
  servicos,
  inicio,
  selecionados,
  destaque,
  categoriaDe,
  onAgendar,
  onFechar,
}: {
  servicos: Servico[];
  inicio: number;
  selecionados: string[];
  /** Serviço mais agendado, ganha o selo "Mais pedido". */
  destaque?: string;
  categoriaDe: (s: Servico) => string;
  onAgendar: (id: string) => void;
  onFechar: () => void;
}) {
  const [atual, setAtual] = useState(Math.min(inicio, servicos.length - 1));
  // Com som: a vitrine abre num toque, e o navegador deixa tocar. Se recusar, cai para o mudo.
  const [mudo, setMudo] = useState(false);
  /** A cliente já deslizou sozinha: não precisa mais da "ameaça" de subir. */
  const [rolou, setRolou] = useState(false);
  const [ameaca, setAmeaca] = useState(false);
  const [voltando, setVoltando] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  const carrosseis = useRef<(HTMLDivElement | null)[]>([]);
  const fechar = useRef(onFechar);
  const atualRef = useRef(atual);
  useEffect(() => {
    fechar.current = onFechar;
    atualRef.current = atual;
  });

  const passarMidia = (dir: 1 | -1) => {
    const c = carrosseis.current[atualRef.current];
    c?.scrollBy({ left: dir * c.clientWidth, behavior: "smooth" });
  };

  // Abre já no serviço tocado, trava a página de trás e devolve o foco ao fechar.
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const el = feed.current;
    if (el) {
      el.scrollTop = atualRef.current * el.clientHeight;
      el.focus({ preventScroll: true });
    }
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const aoTeclar = (e: KeyboardEvent) => {
      const f = feed.current;
      if (e.key === "Escape") {
        e.stopPropagation();
        fechar.current();
      } else if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        f?.scrollTo({ top: (atualRef.current + 1) * f.clientHeight, behavior: "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        f?.scrollTo({ top: (atualRef.current - 1) * f.clientHeight, behavior: "smooth" });
      } else if (e.key === "ArrowRight") passarMidia(1);
      else if (e.key === "ArrowLeft") passarMidia(-1);
      else if (e.key.toLowerCase() === "m") setMudo((v) => !v);
    };
    window.addEventListener("keydown", aoTeclar, true);
    return () => {
      window.removeEventListener("keydown", aoTeclar, true);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, []);

  function aoRolar() {
    const el = feed.current;
    if (!el) return;
    const i = Math.round(el.scrollTop / el.clientHeight);
    // Passou do último: mostra "voltando ao início" e recomeça do primeiro serviço.
    if (i >= servicos.length) {
      if (voltando) return;
      setVoltando(true);
      setTimeout(() => {
        feed.current?.scrollTo({ top: 0, behavior: "instant" });
        setAtual(0);
        setVoltando(false);
      }, 900);
      return;
    }
    if (i !== atual && i >= 0) {
      setAtual(i);
      setRolou(true);
    }
  }

  // Terminou as mídias do primeiro serviço e a cliente ainda não deslizou: a tela "ameaça" subir.
  function aoFimDoServico() {
    if (rolou || servicos.length < 2 || ameaca) return;
    setAmeaca(true);
    setTimeout(() => setAmeaca(false), 1100);
  }

  const fundo = capaDe(servicos[atual]);
  const temVideo = servicos[atual].midias?.some((m) => m.tipo === "video");

  return (
    <div className="reels" role="dialog" aria-modal="true" aria-label="Vitrine de trabalhos">
      <div className="reels-fundo" aria-hidden="true">
        {fundo && <img key={fundo} src={fundo} alt="" />}
      </div>

      <div className="reels-palco">
        <div ref={feed} className={`reels-feed ${ameaca ? "ameaca" : ""}`} tabIndex={-1} onScroll={aoRolar}>
          {servicos.map((s, i) => (
            <Reel
              key={s.id}
              servico={s}
              ativo={i === atual && !voltando}
              perto={Math.abs(i - atual) <= 1 || (atual === servicos.length - 1 && i === 0)}
              mudo={mudo}
              onSemSom={() => setMudo(true)}
              selecionado={selecionados.includes(s.id)}
              destaque={s.id === destaque}
              categoria={categoriaDe(s)}
              registrar={(el) => {
                carrosseis.current[i] = el;
              }}
              onFimDoServico={aoFimDoServico}
              onAgendar={() => onAgendar(s.id)}
            />
          ))}
          {servicos.length > 1 && (
            <div className="reel reel-fim" aria-hidden="true">
              <span className={`reel-fim-giro ${voltando ? "on" : ""}`} />
              <b>Voltando ao início</b>
            </div>
          )}
        </div>

        <div className="reels-topo">
          <span className="reels-marca">
            <span className="reels-logo"><Icon name="play" /></span>
            Nossos trabalhos
          </span>
          {temVideo && (
            <button type="button" className="reels-ico" onClick={() => setMudo((v) => !v)} aria-pressed={!mudo} aria-label={mudo ? "Ativar som" : "Tirar som"}>
              <Icon name={mudo ? "volumeOff" : "volume"} />
            </button>
          )}
          <button type="button" className="reels-ico" onClick={onFechar} aria-label="Fechar vitrine">
            <Icon name="x" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Reel({
  servico: s,
  ativo,
  perto,
  mudo,
  onSemSom,
  selecionado,
  destaque,
  categoria,
  registrar,
  onFimDoServico,
  onAgendar,
}: {
  servico: Servico;
  ativo: boolean;
  perto: boolean;
  mudo: boolean;
  onSemSom: () => void;
  selecionado: boolean;
  destaque: boolean;
  categoria: string;
  registrar: (el: HTMLDivElement | null) => void;
  onFimDoServico: () => void;
  onAgendar: () => void;
}) {
  // Na ordem que o estúdio escolheu no cadastro do serviço.
  const midias = s.midias ?? [];
  const [m, setM] = useState(0);
  /** Dedo (ou mouse) segurando a mídia: pausa a foto e o vídeo. */
  const [segurando, setSegurando] = useState(false);
  /** Muda a cada volta completa, para a barrinha recomeçar mesmo quando só há uma mídia. */
  const [volta, setVolta] = useState(0);
  const [aberto, setAberto] = useState(false);
  const carrossel = useRef<HTMLDivElement | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  /** Barrinha da mídia que está na tela. */
  const barra = useRef<HTMLElement>(null);
  const iVideo = midias.findIndex((x) => x.tipo === "video");
  const fotos = midias.filter((x) => x.tipo === "foto").length;
  const semSom = useRef(onSemSom);
  useEffect(() => {
    semSom.current = onSemSom;
  });

  // O vídeo só toca quando este serviço está na tela e o vídeo é a mídia visível.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = mudo;
    if (ativo && m === iVideo) {
      if (segurando) return v.pause();
      v.play().catch(() => {
        // Navegador não deixou tocar com som: toca mudo e mostra o botão de som desligado.
        v.muted = true;
        semSom.current();
        v.play().catch(() => {});
      });
    } else {
      v.pause();
      v.currentTime = 0;
    }
  }, [ativo, m, iVideo, segurando, mudo]);

  // Relógio da barrinha. É JavaScript (e não animação de CSS) para funcionar também com
  // "reduzir animações" ligado no sistema. Foto: 7 s, pausando enquanto segura. Vídeo: acompanha o tempo dele.
  const segurandoRef = useRef(segurando);
  const avancarRef = useRef<() => void>(() => {});
  useEffect(() => {
    segurandoRef.current = segurando;
    avancarRef.current = avancar;
  });
  const tipoAtual = midias[m]?.tipo;
  useEffect(() => {
    if (!ativo || !tipoAtual) return;
    let gasto = 0;
    let antes = performance.now();
    barra.current?.style.setProperty("--p", "0");
    const id = setInterval(() => {
      const agora = performance.now();
      if (!segurandoRef.current) gasto += agora - antes;
      antes = agora;
      if (tipoAtual === "video") {
        const v = video.current;
        if (v?.duration) barra.current?.style.setProperty("--p", String(v.currentTime / v.duration));
        return;
      }
      const p = Math.min(1, gasto / (SEGUNDOS_FOTO * 1000));
      barra.current?.style.setProperty("--p", String(p));
      if (p >= 1) {
        clearInterval(id);
        avancarRef.current();
      }
    }, 50);
    return () => clearInterval(id);
  }, [ativo, m, volta, tipoAtual]);

  /** Mídia para onde o código mandou rolar: enquanto a rolagem não chega lá, as posições do meio são ignoradas. */
  const alvo = useRef<number | null>(null);
  function aoRolar() {
    const c = carrossel.current;
    if (!c) return;
    const i = Math.round(c.scrollLeft / c.clientWidth);
    if (alvo.current !== null) {
      if (i === alvo.current) alvo.current = null;
      return;
    }
    if (i !== m) setM(i);
  }
  const irMidia = (i: number, comAnimacao = true) => {
    const c = carrossel.current;
    if (!c || i < 0 || i >= midias.length) return;
    alvo.current = i;
    setM(i);
    c.scrollTo({ left: i * c.clientWidth, behavior: comAnimacao ? "smooth" : "instant" });
  };

  // Fim da foto (7 s) ou do vídeo: próxima mídia; no fim de todas, recomeça (e avisa a vitrine).
  function avancar() {
    if (!ativo) return;
    if (m < midias.length - 1) return irMidia(m + 1);
    onFimDoServico();
    setVolta((v) => v + 1);
    if (midias.length > 1) return irMidia(0, false);
    const v = video.current;
    if (v && iVideo === 0) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  }

  const soltar = () => setSegurando(false);

  return (
    <article className={`reel ${ativo ? "ativo" : ""} ${segurando ? "segurando" : ""}`} aria-label={s.nome}>
      <div
        className="reel-midias"
        ref={(el) => {
          carrossel.current = el;
          registrar(el);
        }}
        onScroll={aoRolar}
        onPointerDown={() => {
          // A cliente pôs o dedo: daqui em diante vale a rolagem dela.
          alvo.current = null;
          setSegurando(true);
        }}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onPointerLeave={soltar}
        onContextMenu={(e) => e.preventDefault()}
      >
        {midias.map((x, i) => (
          <div key={i} className="reel-m">
            {perto &&
              (x.tipo === "video" ? (
                <video
                  ref={video}
                  src={x.url}
                  muted={mudo}
                  playsInline
                  preload="metadata"
                  onEnded={avancar}
                />
              ) : (
                <>
                  {/* Foto enquadrada inteira: sem corte em nenhuma tela; a sobra é a própria foto desfocada. */}
                  {x.inteira && <img className="reel-borrao" src={x.url} alt="" draggable={false} />}
                  <img className={x.inteira ? "inteira" : ""} src={x.url} alt={`${s.nome}: trabalho realizado`} draggable={false} />
                </>
              ))}
          </div>
        ))}
      </div>

      <div className="reel-sombra" aria-hidden="true" />

      {/* Uma barrinha por mídia, que enche com o tempo, como nos stories. */}
      <div className="reel-segs" aria-hidden="true">
        {midias.map((_, i) => (
          <i key={i} className={i < m ? "cheia" : ""}>
            {ativo && i === m && <b ref={barra} />}
          </i>
        ))}
      </div>

      {/* Atalho entre vídeo e fotos, como o "Ver foto" dos Reels de cardápio. */}
      {iVideo >= 0 && fotos > 0 && (
        <button type="button" className="reel-troca" onClick={() => irMidia(m === iVideo ? midias.findIndex((x) => x.tipo === "foto") : iVideo)}>
          <Icon name={m === iVideo ? "image" : "play"} />
          {m === iVideo ? `Ver ${fotos === 1 ? "foto" : "fotos"}` : "Ver vídeo"}
        </button>
      )}

      {midias.length > 1 && (
        <>
          <button type="button" className="reel-lado esq" onClick={() => irMidia(m - 1)} disabled={m === 0} aria-label="Mídia anterior">
            <Icon name="chevLeft" />
          </button>
          <button type="button" className="reel-lado dir" onClick={() => irMidia(m + 1)} disabled={m === midias.length - 1} aria-label="Próxima mídia">
            <Icon name="chevRight" />
          </button>
        </>
      )}

      <div className="reel-info">
        <div className="reel-tags">
          <span className="reel-tag cat">{categoria}</span>
          {destaque && (
            <span className="reel-tag top">
              <Icon name="star" /> Mais pedido
            </span>
          )}
        </div>
        <h2>{s.nome}</h2>
        <p className="reel-preco">
          <b className="num">{brl(s.preco)}</b>
          <span><Icon name="clock" /> {rotuloDuracao(s.dur)}</span>
        </p>
        {s.descricao && (
          <p className={`reel-desc ${aberto ? "aberto" : ""}`}>
            {s.descricao}{" "}
            {s.descricao.length > 70 && (
              <button type="button" onClick={() => setAberto((v) => !v)}>{aberto ? "menos" : "mais"}</button>
            )}
          </p>
        )}
        <button type="button" className={`reel-cta ${selecionado ? "ok" : ""}`} onClick={onAgendar}>
          <Icon name={selecionado ? "check" : "calendar"} />
          {selecionado ? "Já escolhido · continuar" : "Agendar este serviço"}
        </button>
      </div>
    </article>
  );
}
