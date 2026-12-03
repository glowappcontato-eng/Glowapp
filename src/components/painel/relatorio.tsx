"use client";

import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { usePainel } from "@/components/painel/painel-context";
import { capitalizar, somarDias } from "@/lib/dados";

/* ============================================================================
 * Peças comuns de listas e relatórios: período com calendário, exportação e
 * cartões de métrica no visual do GlowApp.
 * ========================================================================== */

/** Período em dias a partir de hoje (0 = hoje, -1 = ontem), com as duas pontas incluídas. */
export interface Faixa {
  de: number;
  ate: number;
}

const DIA = 86400000;
const diasEntre = (a: Date, b: Date) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime() - new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()) / DIA);
const dataCurta = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

export const naFaixa = (d: number, f: Faixa | null) => !f || (d >= f.de && d <= f.ate);
/** Período anterior do mesmo tamanho, para comparar. */
export const faixaAnterior = (f: Faixa): Faixa => ({ de: f.de - (f.ate - f.de + 1), ate: f.de - 1 });
export const tamanhoFaixa = (f: Faixa) => f.ate - f.de + 1;

/** Atalhos de período. Com `futuro`, entram também os próximos dias. */
function atalhos(hoje: Date, futuro: boolean): { id: string; rotulo: string; faixa: Faixa | null }[] {
  const iniMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const iniPassado = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
  const fimPassado = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
  const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
  const lista = [
    { id: "hoje", rotulo: "Hoje", faixa: { de: 0, ate: 0 } },
    { id: "7", rotulo: "Últimos 7 dias", faixa: { de: -6, ate: 0 } },
    { id: "30", rotulo: "Últimos 30 dias", faixa: { de: -29, ate: 0 } },
    { id: "mes", rotulo: "Este mês", faixa: { de: diasEntre(iniMes, hoje), ate: futuro ? diasEntre(fimMes, hoje) : 0 } },
    { id: "passado", rotulo: "Mês passado", faixa: { de: diasEntre(iniPassado, hoje), ate: diasEntre(fimPassado, hoje) } },
    { id: "90", rotulo: "Últimos 90 dias", faixa: { de: -89, ate: 0 } },
  ];
  if (!futuro) return lista;
  return [
    { id: "prox7", rotulo: "Próximos 7 dias", faixa: { de: 0, ate: 6 } },
    { id: "prox30", rotulo: "Próximos 30 dias", faixa: { de: 0, ate: 29 } },
    ...lista,
    { id: "tudo", rotulo: "Todo o período", faixa: null },
  ];
}

export function rotuloFaixa(hoje: Date, f: Faixa | null, futuro = false) {
  if (!f) return "Todo o período";
  const a = atalhos(hoje, futuro).find((x) => x.faixa && x.faixa.de === f.de && x.faixa.ate === f.ate);
  if (a) return a.rotulo;
  return f.de === f.ate ? dataCurta(somarDias(hoje, f.de)) : `${dataCurta(somarDias(hoje, f.de))} – ${dataCurta(somarDias(hoje, f.ate))}`;
}

const SEMANA = ["S", "T", "Q", "Q", "S", "S", "D"];

/** Botão de período: atalhos à esquerda e um calendário para escolher "de tal dia até tal dia". */
export function FaixaDatas({ hoje, valor, onChange, futuro = false }: { hoje: Date; valor: Faixa | null; onChange: (f: Faixa | null) => void; futuro?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const [mes, setMes] = useState(() => {
    const ref = somarDias(hoje, valor ? valor.ate : 0);
    return new Date(ref.getFullYear(), ref.getMonth(), 1);
  });
  /** Primeiro clique do período personalizado (falta o segundo). */
  const [inicio, setInicio] = useState<number | null>(null);
  const [passando, setPassando] = useState<number | null>(null);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  function escolher(f: Faixa | null) {
    onChange(f);
    setInicio(null);
    setAberto(false);
  }
  function clicarDia(d: number) {
    if (inicio === null) return setInicio(d);
    escolher({ de: Math.min(inicio, d), ate: Math.max(inicio, d) });
  }

  // Faixa desenhada no calendário: a escolhida, ou a que está sendo escolhida.
  const marcada: Faixa | null =
    inicio !== null ? { de: Math.min(inicio, passando ?? inicio), ate: Math.max(inicio, passando ?? inicio) } : valor;
  const deslocamento = (mes.getDay() + 6) % 7;
  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const lista = atalhos(hoje, futuro);

  return (
    <div className="fx" ref={caixa}>
      <button type="button" className={`fx-btn ${aberto ? "on" : ""}`} onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-haspopup="dialog">
        <Icon name="calendar" />
        <span>{rotuloFaixa(hoje, valor, futuro)}</span>
        <Icon name="chevDown" className="fx-seta" />
      </button>
      {aberto && (
        <div className="fx-pop" role="dialog" aria-label="Escolher período">
          <ul className="fx-atalhos">
            {lista.map((a) => {
              const on = a.faixa === valor || (!!a.faixa && !!valor && a.faixa.de === valor.de && a.faixa.ate === valor.ate);
              return (
                <li key={a.id}>
                  <button type="button" className={on ? "on" : ""} onClick={() => escolher(a.faixa)}>
                    {a.rotulo}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="fx-cal">
            <div className="fx-cal-top">
              <button type="button" className="fx-nav" onClick={() => setMes((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))} aria-label="Mês anterior">
                <Icon name="chevLeft" />
              </button>
              <b>{capitalizar(mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }))}</b>
              <button type="button" className="fx-nav" onClick={() => setMes((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))} aria-label="Próximo mês">
                <Icon name="chevRight" />
              </button>
            </div>
            <div className="fx-grade" onMouseLeave={() => setPassando(null)}>
              {SEMANA.map((s, i) => (
                <span key={i} className="fx-sem">{s}</span>
              ))}
              {Array.from({ length: deslocamento }, (_, i) => (
                <span key={`v${i}`} />
              ))}
              {Array.from({ length: diasNoMes }, (_, i) => {
                const data = new Date(mes.getFullYear(), mes.getMonth(), i + 1);
                const d = diasEntre(data, hoje);
                const dentro = !!marcada && d >= marcada.de && d <= marcada.ate;
                const ponta = !!marcada && (d === marcada.de || d === marcada.ate);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`fx-dia num ${dentro ? "dentro" : ""} ${ponta ? "ponta" : ""} ${marcada && d === marcada.de ? "ini" : ""} ${marcada && d === marcada.ate ? "fim" : ""} ${d === 0 ? "hoje" : ""}`}
                    onClick={() => clicarDia(d)}
                    onMouseEnter={() => setPassando(d)}
                    aria-label={data.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    aria-pressed={ponta}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <p className="fx-dica">
              {inicio === null ? "Toque no primeiro dia e depois no último." : (
                <>
                  De <b>{dataCurta(somarDias(hoje, inicio))}</b> até… escolha o último dia.
                </>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------- Métricas ------------------------------- */

export type Tom = "rosa" | "verde" | "vermelho" | "azul" | "ambar" | "lilas" | "cinza";

/** Variação contra o período anterior, em formato de etiqueta. */
export function Variacao({ atual, anterior, inverter = false, pontos = false }: { atual: number; anterior: number; inverter?: boolean; pontos?: boolean }) {
  // Taxas (de 0 a 1) comparam em pontos percentuais: de 20% para 30% são +10 p.p., e não +50%.
  if (pontos) {
    const pp = Math.round((atual - anterior) * 100);
    if (pp === 0) return <span className="mt-var neutro">= igual ao período anterior</span>;
    const bom = inverter ? pp < 0 : pp > 0;
    return (
      <span className={`mt-var ${bom ? "bom" : "ruim"}`} title="Diferença em pontos percentuais para o período anterior do mesmo tamanho">
        {pp > 0 ? "▲" : "▼"} {Math.abs(pp)} p.p. <small>vs. anterior</small>
      </span>
    );
  }
  if (!anterior) return <span className="mt-var neutro">sem comparação</span>;
  const pct = Math.round(((atual - anterior) / anterior) * 100);
  if (pct === 0) return <span className="mt-var neutro">= igual ao período anterior</span>;
  const bom = inverter ? pct < 0 : pct > 0;
  return (
    <span className={`mt-var ${bom ? "bom" : "ruim"}`} title="Comparado com o período anterior do mesmo tamanho">
      {pct > 0 ? "▲" : "▼"} {Math.abs(pct)}% <small>vs. anterior</small>
    </span>
  );
}

/** Cartão de número: ícone colorido, rótulo, valor grande e a comparação. */
export function Metrica({
  icone,
  tom = "rosa",
  rotulo,
  valor,
  detalhe,
  comparar,
  ajuda,
  destaque = false,
}: {
  icone: IconName;
  tom?: Tom;
  rotulo: string;
  valor: React.ReactNode;
  detalhe?: React.ReactNode;
  comparar?: { atual: number; anterior: number; inverter?: boolean };
  ajuda?: string;
  destaque?: boolean;
}) {
  return (
    <div className={`mt tom-${tom} ${destaque ? "destaque" : ""}`}>
      <span className="mt-topo">
        <span className="mt-ico"><Icon name={icone} /></span>
        <span className="mt-rot">{rotulo}</span>
        {ajuda && (
          <span className="mt-ajuda" title={ajuda} aria-label={ajuda} role="img">
            <Icon name="info" />
          </span>
        )}
      </span>
      <b className="mt-valor num">{valor}</b>
      <span className="mt-rodape">
        {comparar && <Variacao {...comparar} />}
        {detalhe && <span className="mt-det">{detalhe}</span>}
      </span>
    </div>
  );
}

/** Taxa em anel: a porcentagem desenhada em volta, com a explicação ao lado. */
export function Taxa({
  rotulo,
  valor,
  tom = "rosa",
  detalhe,
  comparar,
  ajuda,
}: {
  rotulo: string;
  /** De 0 a 1. */
  valor: number;
  tom?: Tom;
  detalhe?: React.ReactNode;
  comparar?: { atual: number; anterior: number; inverter?: boolean };
  ajuda?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, valor)) * 100);
  return (
    <div className={`mt taxa tom-${tom}`}>
      <span className="mt-anel" style={{ "--p": `${pct}%` } as React.CSSProperties} role="img" aria-label={`${rotulo}: ${pct}%`}>
        <b className="num">{pct}%</b>
      </span>
      <span className="mt-taxa-txt">
        <span className="mt-rot">
          {rotulo}
          {ajuda && (
            <span className="mt-ajuda" title={ajuda} aria-label={ajuda} role="img">
              <Icon name="info" />
            </span>
          )}
        </span>
        {detalhe && <span className="mt-det">{detalhe}</span>}
        {comparar && <Variacao {...comparar} pontos />}
      </span>
    </div>
  );
}

/* ------------------------------- Exportar ------------------------------- */

/** Célula da exportação: texto, número, ou valor em reais. */
export type Celula = string | number | { moeda: number };
export interface Tabela {
  /** Nome do arquivo, sem extensão. */
  arquivo: string;
  titulo: string;
  /** Ex.: o período e os filtros usados. */
  subtitulo?: string;
  resumo?: [string, string][];
  colunas: string[];
  linhas: Celula[][];
}

const moedaBr = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const textoDe = (c: Celula) => (typeof c === "object" ? `R$ ${moedaBr(c.moeda)}` : typeof c === "number" ? String(c).replace(".", ",") : c);
const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function baixar(conteudo: BlobPart, tipo: string, nome: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/** CSV com ";" (o Excel em português abre certinho) e marca de UTF-8 para os acentos. */
function gerarCsv(t: Tabela) {
  const campo = (c: Celula) => {
    const s = typeof c === "object" ? moedaBr(c.moeda) : typeof c === "number" ? String(c).replace(".", ",") : c;
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [t.colunas, ...t.linhas].map((l) => l.map(campo).join(";")).join("\r\n");
}

/* Planilha .xlsx de verdade, montada aqui (um zip simples, sem compressão). */
const TABELA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = TABELA_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function zip(arquivos: { nome: string; texto: string }[]) {
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let pos = 0;
  for (const f of arquivos) {
    const nome = enc.encode(f.nome);
    const dados = enc.encode(f.texto);
    const crc = crc32(dados);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(8, 0, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, dados.length, true);
    local.setUint32(22, dados.length, true);
    local.setUint16(26, nome.length, true);
    partes.push(new Uint8Array(local.buffer), nome, dados);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true);
    cd.setUint16(6, 20, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, dados.length, true);
    cd.setUint32(24, dados.length, true);
    cd.setUint16(28, nome.length, true);
    cd.setUint32(42, pos, true);
    central.push(new Uint8Array(cd.buffer), nome);
    pos += 30 + nome.length + dados.length;
  }
  const tamCentral = central.reduce((t, b) => t + b.length, 0);
  const fim = new DataView(new ArrayBuffer(22));
  fim.setUint32(0, 0x06054b50, true);
  fim.setUint16(8, arquivos.length, true);
  fim.setUint16(10, arquivos.length, true);
  fim.setUint32(12, tamCentral, true);
  fim.setUint32(16, pos, true);
  return new Blob([...partes, ...central, new Uint8Array(fim.buffer)] as BlobPart[], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
const colunaLetra = (i: number): string => (i < 26 ? String.fromCharCode(65 + i) : colunaLetra(Math.floor(i / 26) - 1) + colunaLetra(i % 26));
function gerarXlsx(t: Tabela) {
  const xml = (s: string) => escHtml(s);
  const celula = (c: Celula, r: number, k: number, cabecalho: boolean) => {
    const ref = `${colunaLetra(k)}${r}`;
    if (cabecalho) return `<c r="${ref}" t="inlineStr" s="1"><is><t>${xml(String(c))}</t></is></c>`;
    if (typeof c === "object") return `<c r="${ref}" s="2"><v>${c.moeda}</v></c>`;
    if (typeof c === "number") return `<c r="${ref}"><v>${c}</v></c>`;
    return `<c r="${ref}" t="inlineStr"><is><t>${xml(c)}</t></is></c>`;
  };
  const larguras = t.colunas.map((nome, k) => Math.min(48, Math.max(nome.length, ...t.linhas.map((l) => textoDe(l[k] ?? "").length)) + 3));
  const linhas = [t.colunas, ...t.linhas]
    .map((l, i) => `<row r="${i + 1}">${l.map((c, k) => celula(c, i + 1, k, i === 0)).join("")}</row>`)
    .join("");
  const planilha = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${larguras.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${linhas}</sheetData></worksheet>`;
  const estilos = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE5007D"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const aba = t.titulo.replace(/[\\/?*[\]:]/g, "").slice(0, 31) || "Planilha";
  return zip([
    { nome: "[Content_Types].xml", texto: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>` },
    { nome: "_rels/.rels", texto: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { nome: "xl/workbook.xml", texto: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xml(aba)}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { nome: "xl/_rels/workbook.xml.rels", texto: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { nome: "xl/worksheets/sheet1.xml", texto: planilha },
    { nome: "xl/styles.xml", texto: estilos },
  ]);
}

/** Página do relatório para imprimir (ou salvar em PDF pela janela de impressão). */
function gerarHtml(t: Tabela, estudio: string) {
  const agora = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  const numerica = t.colunas.map((_, k) => t.linhas.length > 0 && t.linhas.every((l) => typeof l[k] !== "string"));
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escHtml(t.titulo)} · ${escHtml(estudio)}</title><style>
  @page { size: A4; margin: 14mm 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 11px/1.45 "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif; color: #3a2233; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 12px; border-bottom: 3px solid #E5007D; margin-bottom: 14px; }
  .marca { font-size: 10px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: #E5007D; }
  h1 { margin: 2px 0 0; font-size: 20px; }
  .sub { color: #85707c; margin-top: 2px; }
  .gerado { text-align: right; color: #85707c; font-size: 10px; }
  .resumo { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
  .resumo div { padding: 8px 10px; border-radius: 8px; background: #fff3f8; border: 1px solid #f8e3ed; }
  .resumo span { display: block; color: #85707c; font-size: 9.5px; text-transform: uppercase; letter-spacing: .06em; font-weight: 700; }
  .resumo b { font-size: 14px; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #E5007D; color: #fff; text-align: left; font-size: 9.5px; text-transform: uppercase; letter-spacing: .05em; padding: 6px 8px; }
  td { padding: 6px 8px; border-bottom: 1px solid #f8e3ed; }
  tr:nth-child(even) td { background: #fff8fb; }
  .n { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  footer { margin-top: 14px; color: #b49fab; font-size: 9.5px; text-align: center; }
  </style></head><body>
  <header><div><div class="marca">${escHtml(estudio)}</div><h1>${escHtml(t.titulo)}</h1>${t.subtitulo ? `<div class="sub">${escHtml(t.subtitulo)}</div>` : ""}</div><div class="gerado">Gerado em ${agora}<br>${t.linhas.length} ${t.linhas.length === 1 ? "linha" : "linhas"}</div></header>
  ${t.resumo?.length ? `<section class="resumo">${t.resumo.map(([k, v]) => `<div><span>${escHtml(k)}</span><b>${escHtml(v)}</b></div>`).join("")}</section>` : ""}
  <table><thead><tr>${t.colunas.map((c, k) => `<th class="${numerica[k] ? "n" : ""}">${escHtml(c)}</th>`).join("")}</tr></thead><tbody>
  ${t.linhas.map((l) => `<tr>${l.map((c, k) => `<td class="${numerica[k] ? "n" : ""}">${escHtml(textoDe(c))}</td>`).join("")}</tr>`).join("")}
  </tbody></table><footer>Relatório gerado pelo GlowApp</footer></body></html>`;
}

function imprimir(html: string) {
  const quadro = document.createElement("iframe");
  quadro.setAttribute("aria-hidden", "true");
  quadro.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
  document.body.appendChild(quadro);
  const doc = quadro.contentDocument!;
  doc.open();
  doc.write(html);
  doc.close();
  const janela = quadro.contentWindow!;
  const fim = () => setTimeout(() => quadro.remove(), 500);
  janela.addEventListener("afterprint", fim);
  setTimeout(() => {
    janela.focus();
    janela.print();
    // Se o navegador não avisar o fim da impressão, limpa depois de um tempo.
    setTimeout(fim, 60000);
  }, 250);
}

const OPCOES: { id: "pdf" | "excel" | "csv" | "imprimir"; rotulo: string; detalhe: string; icone: IconName }[] = [
  { id: "pdf", rotulo: "PDF", detalhe: "Para enviar ou guardar", icone: "form" },
  { id: "excel", rotulo: "Excel", detalhe: "Planilha .xlsx", icone: "layout" },
  { id: "csv", rotulo: "CSV", detalhe: "Para outros sistemas", icone: "list" },
  { id: "imprimir", rotulo: "Imprimir", detalhe: "Direto na impressora", icone: "copy" },
];

/** Botão "Exportar" com PDF, Excel, CSV e impressão. `dados` só é montado na hora de exportar. */
export function Exportar({ dados, rotulo = "Exportar" }: { dados: () => Tabela; rotulo?: string }) {
  const { config, avisar } = usePainel();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => !caixa.current?.contains(e.target as Node) && setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  function exportar(tipo: (typeof OPCOES)[number]["id"]) {
    setAberto(false);
    const t = dados();
    if (!t.linhas.length) return avisar("Não há dados para exportar com esses filtros.", "alerta");
    if (tipo === "csv") {
      baixar(gerarCsv(t), "text/csv;charset=utf-8", `${t.arquivo}.csv`);
      avisar("CSV baixado.");
    } else if (tipo === "excel") {
      baixar(gerarXlsx(t), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `${t.arquivo}.xlsx`);
      avisar("Planilha do Excel baixada.");
    } else {
      imprimir(gerarHtml(t, config.nome));
      if (tipo === "pdf") avisar('Na janela que abriu, escolha "Salvar como PDF" no destino.');
    }
  }

  return (
    <div className="exp" ref={caixa}>
      <button type="button" className={`btn btn-ghost exp-btn ${aberto ? "on" : ""}`} onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-haspopup="menu">
        <Icon name="download" /> {rotulo} <Icon name="chevDown" className="exp-seta" />
      </button>
      {aberto && (
        <div className="exp-menu" role="menu">
          {OPCOES.map((o) => (
            <button key={o.id} type="button" role="menuitem" onClick={() => exportar(o.id)}>
              <span className={`exp-ico ${o.id}`}><Icon name={o.icone} /></span>
              <span>
                <b>{o.rotulo}</b>
                <small>{o.detalhe}</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
