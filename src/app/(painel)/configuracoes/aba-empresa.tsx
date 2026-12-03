"use client";

import { RAMOS, UFS } from "@/lib/config";
import { Secao, type AbaProps } from "./partes";

const REDES = [
  { id: "instagram", rotulo: "Instagram", exemplo: "https://instagram.com/seuperfil" },
  { id: "facebook", rotulo: "Facebook", exemplo: "https://facebook.com/seuperfil" },
  { id: "tiktok", rotulo: "TikTok", exemplo: "https://tiktok.com/@seuperfil" },
  { id: "youtube", rotulo: "YouTube", exemplo: "https://youtube.com/@seuperfil" },
  { id: "x", rotulo: "X (Twitter)", exemplo: "https://x.com/seuperfil" },
] as const;

const mascaraCep = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
};

export function AbaEmpresa({ r, set }: AbaProps) {
  return (
    <>
      <Secao titulo="Dados básicos" icone="store">
        <div className="field">
          <label htmlFor="e-nome">Nome da empresa <span className="req">*</span></label>
          <input className="input" id="e-nome" value={r.nome} onChange={(e) => set({ nome: e.target.value })} />
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="e-tel">Telefone / WhatsApp <span className="req">*</span></label>
            <input className="input" id="e-tel" type="tel" inputMode="tel" value={r.tel} onChange={(e) => set({ tel: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="e-ramo">Ramo</label>
            <select className="input" id="e-ramo" value={r.ramo} onChange={(e) => set({ ramo: e.target.value })}>
              {RAMOS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid-cep">
          <div className="field">
            <label htmlFor="e-cep">CEP</label>
            <input className="input num" id="e-cep" inputMode="numeric" value={r.cep} onChange={(e) => set({ cep: mascaraCep(e.target.value) })} placeholder="00000-000" />
          </div>
        </div>
        <div className="grid-end">
          <div className="field">
            <label htmlFor="e-log">Logradouro</label>
            <input className="input" id="e-log" value={r.logradouro} onChange={(e) => set({ logradouro: e.target.value })} placeholder="Rua, avenida…" />
          </div>
          <div className="field">
            <label htmlFor="e-num">Número</label>
            <input className="input" id="e-num" value={r.numero} onChange={(e) => set({ numero: e.target.value })} />
          </div>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="e-comp">Complemento</label>
            <input className="input" id="e-comp" value={r.complemento} onChange={(e) => set({ complemento: e.target.value })} placeholder="Sala, andar…" />
          </div>
          <div className="field">
            <label htmlFor="e-bairro">Bairro</label>
            <input className="input" id="e-bairro" value={r.bairro} onChange={(e) => set({ bairro: e.target.value })} />
          </div>
        </div>
        <div className="grid-end">
          <div className="field">
            <label htmlFor="e-cidade">Cidade</label>
            <input className="input" id="e-cidade" value={r.cidade} onChange={(e) => set({ cidade: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="e-uf">Estado</label>
            <select className="input" id="e-uf" value={r.uf} onChange={(e) => set({ uf: e.target.value })}>
              <option value="">Selecione</option>
              {UFS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>
      </Secao>

      <Secao titulo="Redes sociais" icone="share" descricao="Os ícones aparecem na sua página de agendamento. Deixe em branco o que não usa.">
        {REDES.map((rede) => (
          <div key={rede.id} className="field">
            <label htmlFor={`e-${rede.id}`}>URL do {rede.rotulo}</label>
            <input
              className="input"
              id={`e-${rede.id}`}
              type="url"
              value={r.redes[rede.id]}
              onChange={(e) => set({ redes: { ...r.redes, [rede.id]: e.target.value } })}
              placeholder={rede.exemplo}
            />
          </div>
        ))}
      </Secao>
    </>
  );
}
