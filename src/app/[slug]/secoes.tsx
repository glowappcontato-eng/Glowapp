"use client";

import Link from "next/link";
import { Icon, Sparkle, type IconName } from "@/components/icon";
import { Logo } from "@/components/logo";
import { agruparHorarios, enderecoCompleto, iniciaisEstudio, type Config } from "@/lib/config";
import { iniciais, type Profissional } from "@/lib/dados";

/** Capa, logo no recorte central, nome e descrição do estúdio. Na área da cliente, a capa é mais baixa. */
export function Cabecalho({ config, area = false }: { config: Config; area?: boolean }) {
  return (
    <header className={`pub-head ${area ? "area" : ""}`}>
      <div
        className={`pub-capa ${config.capa ? "foto" : ""}`}
        style={{ backgroundImage: config.capa ? `url(${config.capa})` : undefined }}
        aria-hidden="true"
      >
        {!config.capa && (
          <>
            <span className="pub-spark s1"><Sparkle size={34} /></span>
            <span className="pub-spark s2"><Sparkle size={18} /></span>
            <span className="pub-spark s3"><Sparkle size={24} /></span>
          </>
        )}
      </div>
      {area ? (
        <Link className="pub-area back" href={`/${config.slug}`}>
          <Icon name="arrowLeft" /> Agendar horário
        </Link>
      ) : (
        <Link className="pub-area" href={`/${config.slug}/cliente`}>
          <Icon name="user" /> Área da cliente
        </Link>
      )}
      <div className="pub-id">
        <span className="pub-logo">{config.logo ? <img src={config.logo} alt={`Logo ${config.nome}`} /> : iniciaisEstudio(config.nome)}</span>
        <h1>{config.nome}</h1>
        {area ? <p className="pub-area-tag"><Icon name="heart" /> Área da cliente</p> : config.subtitulo && <p>{config.subtitulo}</p>}
      </div>
    </header>
  );
}

function Titulo({ icone, children }: { icone: IconName; children: React.ReactNode }) {
  return (
    <h2 className="pub-sec-title">
      <Icon name={icone} />
      {children}
    </h2>
  );
}

export function Equipe({ equipe }: { equipe: Profissional[] }) {
  if (!equipe.length) return null;
  return (
    <section className="pub-sec">
      <Titulo icone="users">Nossa equipe</Titulo>
      <div className="pub-team">
        {equipe.map((p) => (
          <div key={p.id} className="pub-member">
            <span className={`pub-av ${p.foto ? "com-foto" : ""}`}>{p.foto ? <img src={p.foto} alt="" /> : iniciais(p.nome)}</span>
            <b>{p.nome}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

const REDES: { id: keyof Config["redes"]; rotulo: string; icone: IconName }[] = [
  { id: "instagram", rotulo: "Instagram", icone: "instagram" },
  { id: "tiktok", rotulo: "TikTok", icone: "tiktok" },
  { id: "facebook", rotulo: "Facebook", icone: "facebook" },
  { id: "youtube", rotulo: "YouTube", icone: "youtube" },
  { id: "x", rotulo: "X", icone: "xSocial" },
];

const urlSegura = (u: string) => (/^https?:\/\//i.test(u.trim()) ? u.trim() : null);

/** Localização, horários e redes sociais, conforme as seções ligadas nas configurações. */
export function Informacoes({ config }: { config: Config }) {
  const endereco = enderecoCompleto(config);
  const redes = REDES.filter((r) => urlSegura(config.redes[r.id]));
  const mostrar = {
    local: config.secoes.localizacao && endereco,
    horarios: config.secoes.horarios,
    redes: config.secoes.redes && redes.length > 0,
  };
  if (!mostrar.local && !mostrar.horarios && !mostrar.redes) return null;

  return (
    <div className="pub-info">
      {mostrar.local && (
        <section className="pub-box">
          <Titulo icone="pin">Localização</Titulo>
          <a
            className="pub-map"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir endereço no Google Maps"
          >
            <span className="pub-pin"><Icon name="pin" /></span>
          </a>
          <a className="pub-addr" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`} target="_blank" rel="noopener noreferrer">
            <Icon name="pin" />
            <span>
              <b>{[config.logradouro, config.numero].filter(Boolean).join(", ")}</b>
              {[config.bairro, [config.cidade, config.uf].filter(Boolean).join("/")].filter(Boolean).join(" · ")}
            </span>
            <Icon name="chevRight" />
          </a>
        </section>
      )}
      {mostrar.horarios && (
        <section className="pub-box">
          <Titulo icone="clock">Horários</Titulo>
          <ul className="pub-hours">
            {agruparHorarios(config.horarios).map((g) => (
              <li key={g.rotulo} className={g.faixas.length ? "" : "off"}>
                <span>{g.rotulo}</span>
                <b className="num">
                  {g.faixas.length ? g.faixas.map((f) => <span key={f}>{f}</span>) : "Fechado"}
                </b>
              </li>
            ))}
          </ul>
        </section>
      )}
      {mostrar.redes && (
        <section className="pub-box">
          <Titulo icone="share">Redes sociais</Titulo>
          <div className="pub-social">
            {redes.map((r) => (
              <a key={r.id} href={urlSegura(config.redes[r.id])!} target="_blank" rel="noopener noreferrer" aria-label={r.rotulo} title={r.rotulo}>
                <Icon name={r.icone} />
              </a>
            ))}
          </div>
          <p className="pub-muted">Acompanhe novidades, dicas e promoções.</p>
          <a className="pub-follow" href={urlSegura(config.redes[redes[0].id])!} target="_blank" rel="noopener noreferrer">
            <Icon name="chevRight" /> Siga a gente
          </a>
        </section>
      )}
    </div>
  );
}

export function Rodape() {
  return (
    <footer className="pub-foot">
      <span className="pub-glow">
        <Sparkle size={14} /> Agendamento online com <Logo />
      </span>
    </footer>
  );
}
