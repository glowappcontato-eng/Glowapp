"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { digitos, mascaraTel, validarCelular } from "@/lib/dados";

/**
 * Identifica a cliente pelo WhatsApp, sem código: ela digita o número e o formulário confere na hora
 * se ele é possível (DDD que existe, celular com 9 dígitos começando em 9, sem sequência falsa).
 * Confirmar se a linha está ativa no WhatsApp entra quando o backend for ligado.
 */
export function VerificarWhatsapp({
  onVerificado,
  titulo = "Qual é o seu WhatsApp?",
  descricao = "É por ele que a gente te identifica e manda a confirmação. Nas próximas vezes seus dados já vêm preenchidos.",
  botao = "Continuar",
}: {
  onVerificado: (tel: string) => void;
  titulo?: string;
  descricao?: string;
  botao?: string;
}) {
  const [tel, setTel] = useState("");
  const [tentou, setTentou] = useState(false);
  const problema = validarCelular(tel);
  const completo = digitos(tel).length >= 11;
  // Só mostra erro depois que o número foi digitado inteiro (ou ao tentar continuar).
  const mostrarErro = !!problema && (tentou || completo);
  const ok = !problema;

  function continuar() {
    setTentou(true);
    if (!problema) onVerificado(tel);
  }

  return (
    <div className="pub-verify">
      <span className="pub-verify-ico"><Icon name="whatsapp" /></span>
      <div className="pub-verify-txt">
        <h3>{titulo}</h3>
        <p>{descricao}</p>
      </div>

      <form className="pub-verify-form" onSubmit={(e) => { e.preventDefault(); continuar(); }} noValidate>
        <label className="sr-only" htmlFor="v-tel">WhatsApp com DDD</label>
        <div className={`pub-tel ${ok ? "ok" : mostrarErro ? "bad" : ""}`}>
          <span>+55</span>
          <input
            id="v-tel"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(11) 90000-0000"
            value={tel}
            aria-invalid={mostrarErro}
            aria-describedby="v-tel-st"
            onChange={(e) => setTel(mascaraTel(e.target.value))}
          />
        </div>
        <p id="v-tel-st" className={`pub-tel-st ${ok ? "ok" : mostrarErro ? "bad" : ""}`} role="status" aria-live="polite">
          {ok ? (
            <><Icon name="check" /> Número válido</>
          ) : mostrarErro ? (
            <><Icon name="info" /> {problema}</>
          ) : (
            "Digite o número com DDD."
          )}
        </p>
        <button type="submit" className="pub-btn" disabled={!ok && tentou}>
          {botao} <Icon name="chevRight" />
        </button>
      </form>
    </div>
  );
}
