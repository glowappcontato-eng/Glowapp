"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { usePainel } from "@/components/painel/painel-context";
import { LinhaInterruptor, Secao, type AbaProps } from "./partes";

export function AbaServicos({ r, set }: AbaProps) {
  const { servicos, config } = usePainel();
  const ativos = servicos.filter((s) => s.ativo && !s.excluido);
  const sem = ativos.filter((s) => !s.midias?.length);
  const com = ativos.length - sem.length;

  return (
    <Secao titulo="Vitrine de trabalhos" icone="play" descricao="Fotos e vídeos dos seus trabalhos na página de agendamento, em tela cheia, como nos Reels.">
      <div>
        <LinhaInterruptor titulo="Ativar vitrine de trabalhos" checked={r.vitrine} onChange={(v) => set({ vitrine: v })}>
          A cliente desliza de um serviço para o outro, vê o preço e já agenda. Ligada, cada serviço ganha espaço para{" "}
          <b>até 2 fotos e 1 vídeo</b>, além da foto de capa. Desligada, cada serviço tem só a foto de capa.
        </LinhaInterruptor>
      </div>

      <div className="vit-modos">
        <div className={r.vitrine ? "" : "on"}>
          <span className="vit-modo-t"><Icon name="image" /> Desligada</span>
          <span className="vit-modo-slots"><i className="q" /></span>
          <span>Só a foto de capa, pequena e quadrada ao lado do serviço.</span>
        </div>
        <div className={r.vitrine ? "on" : ""}>
          <span className="vit-modo-t"><Icon name="play" /> Ligada</span>
          <span className="vit-modo-slots"><i className="q" /><i /><i /><i className="v"><Icon name="play" /></i></span>
          <span>Capa + 2 fotos e 1 vídeo diferentes, mostrados na vitrine.</span>
        </div>
      </div>

      {r.vitrine && (
        <div className={`vit-aviso ${sem.length ? "alerta" : "ok"}`} role="status">
          <Icon name={sem.length ? "info" : "check"} />
          <div>
            {!com ? (
              <>
                <b>Nenhum serviço tem foto ou vídeo na vitrine ainda.</b> A vitrine só aparece na página quando pelo menos um serviço tiver.
              </>
            ) : sem.length ? (
              <>
                <b>
                  {sem.length} de {ativos.length} {ativos.length === 1 ? "serviço ativo" : "serviços ativos"} sem fotos na vitrine.
                </b>{" "}
                Recomendamos pelo menos 1 foto em cada um: o serviço sem foto não aparece na vitrine (continua na lista normal).
              </>
            ) : (
              <>
                <b>Todos os serviços ativos estão na vitrine.</b> São {com} serviços para a cliente deslizar.
              </>
            )}
            {sem.length > 0 && (
              <ul>
                {sem.slice(0, 4).map((s) => (
                  <li key={s.id}>{s.nome}</li>
                ))}
                {sem.length > 4 && <li>e mais {sem.length - 4}</li>}
              </ul>
            )}
            <Link className="link" href="/servicos">Colocar fotos nos serviços</Link>
            {!config.vitrine && <span className="hint"> · salve as configurações antes, para os campos aparecerem.</span>}
          </div>
        </div>
      )}
    </Secao>
  );
}
