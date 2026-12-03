// Recriação vetorial do ícone GlowApp (G + brilho). Trocar pelo arquivo oficial da marca quando houver.
export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="var(--brand)" />
      <path
        d="M30.6 17.4A11.5 11.5 0 1 0 34 26H24.5"
        fill="none"
        stroke="#fff"
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path fill="#fff" d="M37.5 6.5c.5 3.4 1.9 4.8 5 5.4-3.1.6-4.5 2-5 5.4-.5-3.4-1.9-4.8-5-5.4 3.1-.6 4.5-2 5-5.4z" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-word">
        Glow<span>App</span>
      </span>
    </span>
  );
}
