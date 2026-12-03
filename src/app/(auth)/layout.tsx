import { Icon, Sparkle } from "@/components/icon";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth">
      <section className="auth-brand" aria-label="GlowApp">
        <Logo />
        <span className="spark s1" style={{ top: "16%", right: "14%" }}>
          <Sparkle size={34} />
        </span>
        <span className="spark s2" style={{ top: "40%", right: "8%" }}>
          <Sparkle size={16} />
        </span>
        <span className="spark s3" style={{ bottom: "22%", left: "46%" }}>
          <Sparkle size={22} />
        </span>

        <div className="auth-pitch">
          <h1>
            Sua agenda <em>brilhando</em>, suas clientes voltando.
          </h1>
          <p>Agendamentos online, lembretes e controle do estúdio em um só lugar, feito para quem trabalha com estética.</p>
        </div>

        <div className="preview-stack float" aria-hidden="true">
          <div className="preview-card">
            <div className="k">Hoje no estúdio</div>
            <div className="preview-row">
              <span className="t">10:00</span>
              <span className="s"><b>Patrícia Souza</b><span>Drenagem linfática</span></span>
              <span className="preview-chip">Agendado</span>
            </div>
            <div className="preview-row">
              <span className="t">13:30</span>
              <span className="s"><b>Beatriz Rocha</b><span>Sobrancelhas com henna</span></span>
              <span className="preview-chip p">Encaixe</span>
            </div>
            <div className="preview-row">
              <span className="t">15:00</span>
              <span className="s"><b>Carolina Mendes</b><span>Peeling + máscara de LED</span></span>
              <span className="preview-chip">Agendado</span>
            </div>
          </div>
          <div className="preview-wa">
            <span className="wa-dot"><Icon name="chat" /></span>
            <span>Lembrete enviado para Carolina: <b>amanhã, 15h</b></span>
          </div>
        </div>

        <div className="auth-foot">© 2026 GlowApp</div>
      </section>

      <section className="auth-form-side">{children}</section>
    </main>
  );
}
