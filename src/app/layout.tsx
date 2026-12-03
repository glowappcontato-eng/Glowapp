import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { PainelProvider } from "@/components/painel/painel-context";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "GlowApp",
    template: "%s · GlowApp",
  },
  description: "Agendamento online e gestão para esteticistas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} ${instrument.variable} h-full`}>
      <body className="min-h-full">
        {/* Estado em memória compartilhado pelo painel e pela página pública (até o Supabase entrar). */}
        <PainelProvider>{children}</PainelProvider>
      </body>
    </html>
  );
}
