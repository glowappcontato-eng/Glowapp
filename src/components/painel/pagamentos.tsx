"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import {
  FORMAS,
  brl,
  diaDoIso,
  isoDoDia,
  lerValor,
  mascaraValor,
  rotuloDia,
  situacaoPagamento,
  valorParaCampo,
  type FormaPagamento,
  type Pagamento,
} from "@/lib/dados";

const novoId = () => `pg-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/**
 * Preço do agendamento, valores recebidos e quanto falta.
 * No "Novo agendamento" o preço é um campo; nos detalhes, um valor com "Editar valor".
 */
export function Pagamentos({
  preco,
  precoTabela,
  onPreco,
  pagamentos,
  onPagamentos,
  hoje,
  modo,
  idBase,
  leitura = false,
}: {
  preco: number;
  precoTabela: number;
  onPreco: (v: number) => void;
  pagamentos: Pagamento[];
  onPagamentos: (l: Pagamento[]) => void;
  hoje: Date;
  modo: "campo" | "texto";
  idBase: string;
  /** Só mostra os valores, sem editar (quem não pode cadastrar valores recebidos). */
  leitura?: boolean;
}) {
  const [editandoPreco, setEditandoPreco] = useState(false);
  const [textoPreco, setTextoPreco] = useState(valorParaCampo(preco));
  const [form, setForm] = useState<{ valor: string; forma: FormaPagamento; data: string; obs: string } | null>(null);
  const [erro, setErro] = useState("");

  const recebido = pagamentos.reduce((t, p) => t + p.valor, 0);
  const falta = Math.max(0, preco - recebido);
  const sit = situacaoPagamento(preco, recebido);

  function abrirForm() {
    setErro("");
    setForm({ valor: valorParaCampo(falta), forma: "pix", data: isoDoDia(hoje, 0), obs: "" });
  }

  function confirmar() {
    if (!form) return;
    const valor = lerValor(form.valor);
    if (!(valor > 0)) return setErro("Informe um valor maior que zero.");
    if (!form.data) return setErro("Informe a data do pagamento.");
    onPagamentos([...pagamentos, { id: novoId(), valor, forma: form.forma, d: diaDoIso(hoje, form.data), obs: form.obs.trim() }]);
    setForm(null);
  }

  function salvarPreco() {
    const v = lerValor(textoPreco);
    if (v >= 0 && Number.isFinite(v)) onPreco(v);
    setEditandoPreco(false);
  }

  return (
    <div className="pay">
      {modo === "campo" ? (
        <div className="field">
          <label htmlFor={`${idBase}-preco`}>Preço total <span className="req">*</span></label>
          <div className="money-input">
            <span>R$</span>
            <input
              id={`${idBase}-preco`}
              inputMode="numeric"
              value={valorParaCampo(preco)}
              onChange={(e) => onPreco(lerValor(mascaraValor(e.target.value)))}
            />
          </div>
          <span className="hint">
            {preco === precoTabela ? "Soma do serviço e dos adicionais. Ajuste se combinou outro valor." : (
              <>Valor de tabela: {brl(precoTabela)} · <button type="button" className="link" onClick={() => onPreco(precoTabela)}>voltar ao de tabela</button></>
            )}
          </span>
        </div>
      ) : (
        <div className="pay-price">
          <span className="label">Preço total</span>
          {editandoPreco ? (
            <div className="pay-price-edit">
              <div className="money-input">
                <span>R$</span>
                <input
                  autoFocus
                  inputMode="numeric"
                  value={textoPreco}
                  onChange={(e) => setTextoPreco(mascaraValor(e.target.value))}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), salvarPreco())}
                  aria-label="Novo preço total"
                />
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={salvarPreco}>Salvar</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditandoPreco(false)}>Cancelar</button>
            </div>
          ) : (
            <div className="pay-price-view">
              <b className="num">{brl(preco)}</b>
              {!leitura && (
                <button type="button" className="chip-btn" onClick={() => { setTextoPreco(valorParaCampo(preco)); setEditandoPreco(true); }}>
                  <Icon name="edit" /> Editar valor
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div className="field">
        <span className="label">Valores recebidos</span>
        {pagamentos.length > 0 && (
          <ul className="pay-list">
            {pagamentos.map((p) => (
              <li key={p.id}>
                <span className="pay-ico"><Icon name={p.forma === "pix" ? "zap" : p.forma === "dinheiro" ? "money" : "card"} /></span>
                <span className="pay-txt">
                  <b>{FORMAS[p.forma]}</b>
                  <span>
                    {rotuloDia(p.d, hoje)}
                    {p.obs && ` · ${p.obs}`}
                  </span>
                </span>
                <b className="num money-in">{brl(p.valor)}</b>
                {!leitura && (
                  <button
                    type="button"
                    className="icon-btn sm"
                    aria-label={`Remover pagamento de ${brl(p.valor)}`}
                    onClick={() => onPagamentos(pagamentos.filter((x) => x.id !== p.id))}
                  >
                    <Icon name="trash" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        {form ? (
          <div className="pay-form">
            <b>Novo pagamento</b>
            <div className="grid-2">
              <div className="field">
                <label htmlFor={`${idBase}-valor`}>Valor recebido <span className="req">*</span></label>
                <div className="money-input">
                  <span>R$</span>
                  <input
                    id={`${idBase}-valor`}
                    inputMode="numeric"
                    value={form.valor}
                    onChange={(e) => setForm({ ...form, valor: mascaraValor(e.target.value) })}
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`${idBase}-forma`}>Forma de pagamento <span className="req">*</span></label>
                <select className="input" id={`${idBase}-forma`} value={form.forma} onChange={(e) => setForm({ ...form, forma: e.target.value as FormaPagamento })}>
                  {(Object.keys(FORMAS) as FormaPagamento[]).map((f) => (
                    <option key={f} value={f}>{FORMAS[f]}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor={`${idBase}-data`}>Data <span className="req">*</span></label>
              <input className="input" type="date" id={`${idBase}-data`} value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor={`${idBase}-pobs`}>Observações</label>
              <input className="input" id={`${idBase}-pobs`} value={form.obs} onChange={(e) => setForm({ ...form, obs: e.target.value })} placeholder="Ex.: sinal, parcela 1 de 2…" />
            </div>
            {erro && <span className="err">{erro}</span>}
            <div className="pay-form-actions">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(null)}>Cancelar</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={confirmar}>
                <Icon name="check" /> Confirmar
              </button>
            </div>
          </div>
        ) : (
          !leitura && (
            <button type="button" className="pay-add" onClick={abrirForm}>
              <Icon name="plus" /> Inserir um pagamento
            </button>
          )
        )}
      </div>

      <div className="pay-sum">
        <span><small>Preço</small><b className="num">{brl(preco)}</b></span>
        <span><small>Recebido</small><b className="num">{brl(recebido)}</b></span>
        <span><small>A receber</small><b className="num">{brl(falta)}</b></span>
        <span className={`pay-badge ${sit.tom}`}>{sit.rotulo}</span>
      </div>
    </div>
  );
}
