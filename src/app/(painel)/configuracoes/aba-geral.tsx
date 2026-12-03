"use client";

import { usePainel } from "@/components/painel/painel-context";
import { OPCOES } from "@/lib/config";
import { EditorTexto, Linha, LinhaInterruptor, Secao, SelectOpcoes, type AbaProps } from "./partes";

export function AbaGeral({ r, set }: AbaProps) {
  // Uma profissional ativa só: não existe etapa de escolher profissional.
  const solo = usePainel().profissionais.filter((p) => p.ativo && !p.excluido).length === 1;
  return (
    <>
      <Secao titulo="Regras de agendamento" icone="settings">
        <div>
          <Linha
            id="g-antecedencia"
            titulo="Antecedência mínima para agendar"
            controle={<SelectOpcoes id="g-antecedencia" valor={r.antecedencia} opcoes={OPCOES.antecedencia} onChange={(v) => set({ antecedencia: v })} />}
          >
            Impede a cliente de marcar em cima da hora. Exemplo: com 10 minutos, ela só vê horários que começam pelo menos 10
            minutos depois do horário atual.
          </Linha>
          <Linha
            id="g-limite"
            titulo="Limite de tempo da agenda"
            controle={<SelectOpcoes id="g-limite" valor={r.limiteDias} opcoes={OPCOES.limiteDias} onChange={(v) => set({ limiteDias: v })} />}
          >
            Até quanto tempo no futuro a cliente consegue agendar um serviço.
          </Linha>
          <Linha
            id="g-simultaneos"
            titulo="Limite de agendamentos simultâneos por cliente"
            controle={<SelectOpcoes id="g-simultaneos" valor={r.limiteSimultaneos} opcoes={OPCOES.limiteSimultaneos} onChange={(v) => set({ limiteSimultaneos: v })} />}
          >
            Quantos agendamentos futuros uma mesma cliente pode ter ao mesmo tempo.
          </Linha>
          <Linha
            id="g-cancelamento"
            titulo="Tempo limite para cancelamento/remarcação"
            controle={<SelectOpcoes id="g-cancelamento" valor={r.cancelamentoHoras} opcoes={OPCOES.cancelamentoHoras} onChange={(v) => set({ cancelamentoHoras: v })} />}
          >
            Com quanta antecedência a cliente ainda pode cancelar ou remarcar. Exemplo: com 2 horas, ela só consegue cancelar até 2
            horas antes do horário marcado.
          </Linha>
          <Linha
            id="g-intervalo"
            titulo="Intervalo de horários"
            controle={<SelectOpcoes id="g-intervalo" valor={r.intervalo} opcoes={OPCOES.intervalo} onChange={(v) => set({ intervalo: v })} />}
          >
            Define os horários de início mostrados na página de agendamento. <b>Não altera a duração dos atendimentos</b>, que
            continua sendo a cadastrada em cada serviço. Exemplo: com 30 minutos, a cliente vê 08:00, 08:30, 09:00…
          </Linha>
          <LinhaInterruptor titulo="Atualizações automáticas de status" checked={r.statusAutomatico} onChange={(v) => set({ statusAutomatico: v })}>
            Quando um agendamento (agendado, encaixe ou em atendimento) passa do horário de término, ele vira &quot;Concluído&quot; sozinho.
          </LinhaInterruptor>
        </div>
      </Secao>

      <Secao titulo="Opções para o cliente" icone="user">
        <div>
          {solo ? (
            <Linha titulo="Escolha de profissional" controle={<span className="pill done">Automática</span>}>
              Você atende sozinha, então a página não pergunta quem vai atender: a cliente escolhe o serviço e vai direto para o horário.
              Ao cadastrar outra profissional ativa, a etapa volta sozinha.
            </Linha>
          ) : (
            <LinhaInterruptor titulo={'Opção "Sem preferência" de profissional'} checked={r.semPreferencia} onChange={(v) => set({ semPreferencia: v })}>
              A cliente pode deixar o sistema escolher a profissional. Escolhemos quem tem menos atendimentos no dia.
            </LinhaInterruptor>
          )}
          <LinhaInterruptor titulo="Seleção de múltiplos serviços" checked={r.multiplosServicos} onChange={(v) => set({ multiplosServicos: v })}>
            A cliente pode marcar vários serviços no mesmo agendamento, um em seguida do outro.
          </LinhaInterruptor>
          <LinhaInterruptor titulo={'Campo "Data de nascimento"'} checked={r.campoNascimento} onChange={(v) => set({ campoNascimento: v })}>
            A cliente informa a data de nascimento junto com os dados dela, ao agendar.
          </LinhaInterruptor>
          <LinhaInterruptor titulo={'Botão "Enviar agendamento pelo WhatsApp"'} checked={r.botaoWhatsapp} onChange={(v) => set({ botaoWhatsapp: v })}>
            Ao terminar, a cliente pode mandar os detalhes do agendamento para o WhatsApp do estúdio.
          </LinhaInterruptor>
        </div>
      </Secao>

      <Secao titulo="Comissão" icone="money">
        <div>
          <Linha
            id="g-comissao"
            titulo="Cálculo de comissão"
            controle={
              <SelectOpcoes
                id="g-comissao"
                valor={r.comissao}
                opcoes={[["profissional", "Por profissional"], ["servico", "Por serviço"]] as const}
                onChange={(v) => set({ comissao: v })}
              />
            }
          >
            <b>Por profissional:</b> cada profissional tem um percentual sobre os atendimentos concluídos. <b>Por serviço:</b> cada
            serviço tem o seu percentual. Se você não paga comissão, esta opção não muda nada.
          </Linha>
        </div>
      </Secao>

      <Secao titulo="Mensagens para o cliente" icone="chat">
        <div className="field">
          <label htmlFor="g-msg" className="label">Mensagem exibida após o agendamento</label>
          <span className="hint">Aparece na tela final do agendamento. Deixe em branco para não mostrar nada.</span>
          <EditorTexto id="g-msg" valor={r.msgPosAgendamento} onChange={(v) => set({ msgPosAgendamento: v })} />
        </div>
        <div className="field">
          <label htmlFor="g-politica" className="label">Política de cancelamento</label>
          <span className="hint">Também aparece na tela final do agendamento. Deixe em branco para não mostrar nada.</span>
          <EditorTexto id="g-politica" valor={r.politicaCancelamento} onChange={(v) => set({ politicaCancelamento: v })} />
        </div>
      </Secao>
    </>
  );
}
