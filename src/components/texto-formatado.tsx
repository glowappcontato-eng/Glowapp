import { Fragment } from "react";

// Formatação simples usada nas mensagens do estúdio:
// **negrito**, _itálico_, [texto](https://link), linhas com "- " (lista) ou "1. " (lista numerada).

const INLINE = /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;

function trechos(linha: string) {
  return linha.split(INLINE).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <b key={i}>{p.slice(2, -2)}</b>;
    if (p.startsWith("_") && p.endsWith("_") && p.length > 2) return <i key={i}>{p.slice(1, -1)}</i>;
    const link = p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link)
      return (
        <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">
          {link[1]}
        </a>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

type Bloco = { tipo: "p" | "ul" | "ol"; linhas: string[] };

export function TextoFormatado({ texto, className = "" }: { texto: string; className?: string }) {
  const blocos: Bloco[] = [];
  for (const bruta of texto.split("\n")) {
    const linha = bruta.trim();
    if (!linha) continue;
    const tipo = /^[-•]\s+/.test(linha) ? "ul" : /^\d+[.)]\s+/.test(linha) ? "ol" : "p";
    const conteudo = linha.replace(/^([-•]|\d+[.)])\s+/, "");
    const ultimo = blocos[blocos.length - 1];
    if (tipo !== "p" && ultimo?.tipo === tipo) ultimo.linhas.push(conteudo);
    else blocos.push({ tipo, linhas: [conteudo] });
  }

  return (
    <div className={`rich ${className}`}>
      {blocos.map((b, i) => {
        if (b.tipo === "p") return <p key={i}>{trechos(b.linhas[0])}</p>;
        const Lista = b.tipo;
        return (
          <Lista key={i}>
            {b.linhas.map((l, k) => (
              <li key={k}>{trechos(l)}</li>
            ))}
          </Lista>
        );
      })}
    </div>
  );
}
