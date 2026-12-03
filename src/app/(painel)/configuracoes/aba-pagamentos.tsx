"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { COBRANCAS, TIPOS_CHAVE, type Cobranca, type TipoChave } from "@/lib/config";
import { brl, lerValor } from "@/lib/dados";
import { LinhaInterruptor, Secao, type AbaProps } from "./partes";

const PRAZOS = [
  [30, "30 minutos"],
  [60, "1 hora"],
  [120, "2 horas"],
  [360, "6 horas"],
  [720, "12 horas"],
  [1440, "24 horas"],
] as const;

const DICA_CHAVE: Record<TipoChave, string> = {
  cpf: "000.000.000-00",
  cnpj: "00.000.000/0000-00",
  email: "financeiro@seuestudio.com.br",
  telefone: "(11) 90000-0000",
  aleatoria: "Cole aqui a chave aleatória",
};

export function AbaPagamentos({ r, set }: AbaProps) {
  const pix = r.pix;
  const mudar = (p: Partial<typeof pix>) => set({ pix: { ...pix, ...p } });
  // Texto digitado do sinal, para aceitar vírgula enquanto a pessoa escreve.
  const [valorTxt, setValorTxt] = useState(String(pix.valor).replace(".", ","));
  const exemplo = 180;
  const cobrado = pix.cobranca === "total" ? exemplo : pix.cobranca === "percentual" ? (exemplo * pix.valor) / 100 : Math.min(exemplo, pix.valor);

  return (
    <Secao titulo="Pagamentos" icone="card">
      <div>
        <LinhaInterruptor titulo="Pagamento via Pix" checked={pix.ativo} onChange={(v) => mudar({ ativo: v })}>
          Pede à cliente um pagamento antecipado por Pix ao agendar. O agendamento aparece como &quot;Não pago&quot; até você registrar o pagamento.
        </LinhaInterruptor>
      </div>

      {pix.ativo && (
        <>
          <div className="pix-modo">
            <span className="radio-dot" aria-hidden="true" />
            <span>
              <b><Icon name="check" /> Pix manual</b>
              <span>A cliente paga direto na sua chave e você confere e registra o pagamento. Sem taxas do GlowApp.</span>
            </span>
          </div>

          <div className="info-box">
            <b><Icon name="info" /> Como funciona</b>
            <ul>
              <li>Ao terminar o agendamento, a cliente vê sua chave Pix, o valor e o prazo para pagar.</li>
              <li>Ela envia o comprovante pelo WhatsApp do estúdio.</li>
              <li>Você confere e registra o pagamento no agendamento: a etiqueta muda de &quot;Não pago&quot; para &quot;Pago&quot;.</li>
            </ul>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="px-cobranca">Tipo de pagamento</label>
              <select className="input" id="px-cobranca" value={pix.cobranca} onChange={(e) => mudar({ cobranca: e.target.value as Cobranca })}>
                {(Object.keys(COBRANCAS) as Cobranca[]).map((c) => (
                  <option key={c} value={c}>{COBRANCAS[c]}</option>
                ))}
              </select>
            </div>
            {pix.cobranca !== "total" && (
              <div className="field">
                <label htmlFor="px-valor">{pix.cobranca === "percentual" ? "Porcentagem do sinal (%)" : "Valor do sinal (R$)"}</label>
                <input
                  className="input num"
                  id="px-valor"
                  inputMode="decimal"
                  value={valorTxt}
                  onChange={(e) => {
                    setValorTxt(e.target.value);
                    const v = lerValor(e.target.value);
                    if (Number.isFinite(v)) mudar({ valor: pix.cobranca === "percentual" ? Math.min(100, Math.max(0, v)) : Math.max(0, v) });
                  }}
                />
              </div>
            )}
          </div>
          <span className="hint">
            Exemplo: num serviço de {brl(exemplo)}, a cliente paga <b>{brl(cobrado)}</b> no Pix
            {cobrado < exemplo && ` e ${brl(exemplo - cobrado)} no dia do atendimento`}.
          </span>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="px-tipo">Tipo da chave</label>
              <select className="input" id="px-tipo" value={pix.tipoChave} onChange={(e) => mudar({ tipoChave: e.target.value as TipoChave })}>
                {(Object.keys(TIPOS_CHAVE) as TipoChave[]).map((t) => (
                  <option key={t} value={t}>{TIPOS_CHAVE[t]}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="px-chave">Chave Pix <span className="req">*</span></label>
              <input className="input" id="px-chave" value={pix.chave} onChange={(e) => mudar({ chave: e.target.value })} placeholder={DICA_CHAVE[pix.tipoChave]} />
              {!pix.chave.trim() && <span className="err">Sem a chave, o Pix não aparece para a cliente.</span>}
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="px-titular">Nome do titular</label>
              <input className="input" id="px-titular" value={pix.titular} onChange={(e) => mudar({ titular: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="px-banco">Banco</label>
              <input className="input" id="px-banco" value={pix.banco} onChange={(e) => mudar({ banco: e.target.value })} placeholder="Ex.: Nubank" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="px-prazo">Prazo para pagar</label>
            <select className="input" id="px-prazo" value={pix.prazo} onChange={(e) => mudar({ prazo: Number(e.target.value) })}>
              {PRAZOS.map(([v, t]) => (
                <option key={v} value={v}>{t}</option>
              ))}
            </select>
            <span className="hint">Mostrado para a cliente. Passado o prazo, você decide se mantém ou cancela o horário.</span>
          </div>
          <div className="field">
            <label htmlFor="px-instr">Instruções para a cliente</label>
            <textarea className="input" id="px-instr" value={pix.instrucoes} onChange={(e) => mudar({ instrucoes: e.target.value })} />
          </div>
        </>
      )}
    </Secao>
  );
}
