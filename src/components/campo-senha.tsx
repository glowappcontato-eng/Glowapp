"use client";

import { useState } from "react";
import { Icon } from "./icon";

export function CampoSenha({
  id,
  autoComplete,
  placeholder,
  defaultValue,
  minLength,
}: {
  id: string;
  autoComplete: "current-password" | "new-password";
  placeholder: string;
  defaultValue?: string;
  minLength?: number;
}) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div className="input-wrap">
      <Icon name="lock" />
      <input
        className="input"
        id={id}
        name={id}
        type={visivel ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        minLength={minLength}
        required
      />
      <button
        type="button"
        className="pw-toggle"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
      >
        <Icon name={visivel ? "eyeOff" : "eye"} />
      </button>
    </div>
  );
}
