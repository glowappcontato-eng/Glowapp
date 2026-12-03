"use client";

import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Modal } from "./modal";
import { usePainel } from "./painel-context";

/** Cartão do Início com o link da página de agendamento: copiar, abrir, QR Code e configurar. */
export function LinkAgendamento() {
  const { config, pode, avisar } = usePainel();
  const [qr, setQr] = useState(false);
  // O endereço completo depende do domínio em que o painel está aberto. O Início só desenha
  // este cartão no navegador (depois de saber a hora), então `window` já existe aqui.
  const [origem] = useState(() => (typeof window === "undefined" ? "" : window.location.origin));
  const url = `${origem}/${config.slug}`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      avisar("Link copiado. É só colar na bio do Instagram ou no WhatsApp.");
    } catch {
      avisar("Não deu para copiar. Selecione o link e copie manualmente.", "alerta");
    }
  }

  return (
    <section className="card link-card">
      <div className="card-head">
        <span className="chip-ico"><Icon name="link" /></span>
        <div>
          <h2>Link de agendamento</h2>
          <p>Compartilhe este link para suas clientes agendarem online.</p>
        </div>
      </div>
      <div className="link-row">
        <div className="link-field">
          <Icon name="globe" />
          <input readOnly value={url} aria-label="Link da página de agendamento" onFocus={(e) => e.target.select()} />
          <button type="button" onClick={copiar} aria-label="Copiar link" title="Copiar link">
            <Icon name="copy" />
          </button>
        </div>
        <div className="link-acoes">
          <a className="icon-btn" href={`/${config.slug}`} target="_blank" rel="noopener noreferrer" aria-label="Abrir a página em outra aba" title="Abrir a página">
            <Icon name="external" />
          </a>
          <button type="button" className="icon-btn" onClick={() => setQr(true)} aria-label="Ver QR Code" title="QR Code">
            <Icon name="qr" />
          </button>
          {pode.administrar && (
            <Link className="btn btn-ghost" href="/configuracoes?aba=pagina">
              <Icon name="settings" /> Configurar
            </Link>
          )}
        </div>
      </div>
      {qr && <JanelaQr url={url} nome={config.slug} onFechar={() => setQr(false)} />}
    </section>
  );
}

function JanelaQr({ url, nome, onFechar }: { url: string; nome: string; onFechar: () => void }) {
  const [img, setImg] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    QRCode.toDataURL(url, { width: 720, margin: 2, color: { dark: "#3a2233", light: "#ffffff" } }).then((d) => vivo && setImg(d));
    return () => {
      vivo = false;
    };
  }, [url]);

  return (
    <Modal
      titulo="QR Code da sua página"
      icone="qr"
      onFechar={onFechar}
      largura={420}
      rodape={
        <>
          <button type="button" className="btn btn-ghost" onClick={onFechar}>Fechar</button>
          {img && (
            <a className="btn btn-primary" href={img} download={`qrcode-${nome}.png`}>
              <Icon name="download" /> Baixar QR Code
            </a>
          )}
        </>
      }
    >
      <div className="qr-box">
        {img ? <img src={img} alt={`QR Code que abre ${url}`} /> : <div className="qr-box-vazio" style={{ width: 240, height: 240 }} />}
        <code>{url}</code>
        <p>Imprima e deixe na recepção, no espelho ou no cartão de visita: a cliente aponta a câmera e já agenda.</p>
      </div>
    </Modal>
  );
}
