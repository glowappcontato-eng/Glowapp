"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { Interruptor, useGaveta } from "@/components/painel/gaveta";
import { Enquadrar } from "@/components/painel/enquadrar";
import { Modal } from "@/components/painel/modal";
import { usePainel } from "@/components/painel/painel-context";
import {
  CORES_PROFISSIONAL,
  NIVEIS,
  brl,
  cpfValido,
  digitos,
  emAberto,
  iniciais,
  mascaraCpf,
  mascaraTel,
  paraMin,
  type Ajuste,
  type Edicao,
  type Expediente,
  type NivelAcesso,
  type Profissional,
} from "@/lib/dados";

const SEMANA = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];
const MAX_FOTO = 8 * 1024 * 1024;

/** Avatar da profissional: só a foto. Sem foto, as iniciais num fundo neutro da marca. */
export function AvatarPro({ p, className = "av-lg" }: { p: Pick<Profissional, "nome" | "foto">; className?: string }) {
  return (
    <span className={`${className} av-pro ${p.foto ? "com-foto" : ""}`}>
      {p.foto ? <img src={p.foto} alt="" /> : iniciais(p.nome || "?")}
    </span>
  );
}

export function Profissionais() {
  const { profissionais, agendamentos, servicoDe, precoDe } = usePainel();
  const gaveta = useGaveta<Profissional>();
  const lista = profissionais.filter((p) => !p.excluido);

  // Criar ou editar abre o perfil em tela inteira, no lugar da lista.
  if (gaveta.aberta) return <FormProfissional key={gaveta.versao} profissional={gaveta.item} onFechar={gaveta.fechar} />;

  const resumo = new Map<string, { atend: number; fat: number }>();
  for (const a of agendamentos) {
    if (a.st !== "concluido" || a.d < -30 || a.d > 0) continue;
    const r = resumo.get(a.pro) ?? { atend: 0, fat: 0 };
    resumo.set(a.pro, { atend: r.atend + 1, fat: r.fat + precoDe(a) });
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Profissionais</h1>
          <p>{lista.filter((p) => p.ativo).length} profissionais ativas na agenda</p>
        </div>
        <button className="btn btn-primary" onClick={() => gaveta.abrir()}>
          <Icon name="userPlus" /> Nova profissional
        </button>
      </div>

      <div className="grid-cards">
        {lista.map((p) => {
          const r = resumo.get(p.id) ?? { atend: 0, fat: 0 };
          const extras = p.servicos.length - 3;
          return (
            <button key={p.id} className={`card tile ${p.ativo ? "" : "off"}`} onClick={() => gaveta.abrir(p)}>
              <span className="tile-head">
                <AvatarPro p={p} />
                <span className="min-w-0">
                  <b>{p.nome}</b>
                  <span>{p.cargo}</span>
                </span>
                <span className={`pill ${p.ativo ? "ok" : "done"}`}>{p.ativo ? "Ativa" : "Inativa"}</span>
              </span>
              <span className="tile-stats">
                <span>
                  <span>Atendimentos (30d)</span>
                  <b className="num">{r.atend}</b>
                </span>
                <span>
                  <span>Faturamento (30d)</span>
                  <b className="num">{brl(r.fat)}</b>
                </span>
              </span>
              <span className="tags">
                {p.servicos.slice(0, 3).map((id) => (
                  <span key={id} className="tag">{servicoDe(id).nome}</span>
                ))}
                {extras > 0 && <span className="tag brand">+{extras}</span>}
                {!p.servicos.length && <span className="tag">Nenhum serviço</span>}
              </span>
              <span className="hint pro-acesso">
                <Icon name="shield" /> {NIVEIS[p.acesso].rotulo}
                {p.comissao > 0 && ` · comissão de ${p.comissao}%`}
              </span>
            </button>
          );
        })}
        <button className="card tile add" onClick={() => gaveta.abrir()}>
          <Icon name="userPlus" />
          Nova profissional
        </button>
      </div>

    </>
  );
}

function FormProfissional({ profissional: p, onFechar }: { profissional: Profissional | null; onFechar: () => void }) {
  const { servicos, categorias, agendamentos, profissionais, config, salvarProfissional, removerProfissional, avisar, abrirDialogo } = usePainel();
  // A dona da conta entra com o login principal: não tem senha de equipe nem pode ser excluída.
  const dona = !!p && p.email.toLowerCase() === config.emailConta.toLowerCase();
  const [ativo, setAtivo] = useState(p?.ativo ?? true);
  const [nome, setNome] = useState(p?.nome ?? "");
  const [cargo, setCargo] = useState(p?.cargo ?? "");
  const [tel, setTel] = useState(p?.tel ?? "");
  const [nasc, setNasc] = useState(p?.nasc ?? "");
  const [cpf, setCpf] = useState(p?.cpf ?? "");
  const [rg, setRg] = useState(p?.rg ?? "");
  const [comissao, setComissao] = useState(p ? String(p.comissao) : "");
  const [foto, setFoto] = useState<string | null>(p?.foto ?? null);
  const [fotoEdicao, setFotoEdicao] = useState<Edicao | undefined>(p?.fotoEdicao);
  /** Foto aberta no enquadramento em círculo. */
  const [editandoFoto, setEditandoFoto] = useState<{ original: string; ajuste?: Ajuste } | null>(null);
  // A cor só identifica a profissional nas etiquetas da agenda: é escolhida sozinha.
  const cor = p?.cor ?? CORES_PROFISSIONAL[profissionais.length % CORES_PROFISSIONAL.length];
  const [obs, setObs] = useState(p?.obs ?? "");
  const [email, setEmail] = useState(p?.email ?? "");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [acesso, setAcesso] = useState<NivelAcesso>(p?.acesso ?? "propria");
  const [niveis, setNiveis] = useState(false);
  const [expediente, setExpediente] = useState<Expediente[]>(
    p?.expediente ?? config.horarios.map((d) => ({ aberto: d.aberto, ini: d.faixas[0]?.ini ?? "08:00", fim: d.faixas[d.faixas.length - 1]?.fim ?? "18:00" })),
  );
  const [segue, setSegue] = useState(p?.segueEstudio ?? true);
  const [feitos, setFeitos] = useState<string[]>(p?.servicos ?? []);
  const [erro, setErro] = useState(false);
  const [erroFoto, setErroFoto] = useState("");
  const arquivo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const pct = comissao.trim() === "" ? 0 : Number(comissao.replace(",", "."));
  // Com a seção "Equipe" ligada na página (e mais de uma pessoa), a foto aparece para as clientes: é obrigatória.
  const fotoObrigatoria = config.secoes.equipe && ativo && profissionais.filter((x) => x.ativo && !x.excluido && x.id !== p?.id).length >= 1;
  const semFoto = fotoObrigatoria && !foto;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const emailRepetido = profissionais.some((x) => !x.excluido && x.id !== p?.id && x.email.toLowerCase() === email.trim().toLowerCase());
  const precisaSenha = !dona && !p?.senha;
  const senhaOk = dona || (senha ? senha.length >= 6 : !precisaSenha);
  const telOk = digitos(tel).length >= 10;
  const cpfOk = !digitos(cpf).length || cpfValido(cpf);
  const expOk = segue || expediente.every((d) => !d.aberto || paraMin(d.fim) > paraMin(d.ini));
  const futuros = p ? agendamentos.filter((a) => a.pro === p.id && a.d >= 0 && emAberto(a)).length : 0;
  const ativos = servicos.filter((s) => s.ativo);
  const todos = ativos.length > 0 && ativos.every((s) => feitos.includes(s.id));

  function escolherFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!/^image\/(png|jpe?g)$/.test(f.type)) return setErroFoto("Use uma imagem PNG ou JPG.");
    if (f.size > MAX_FOTO) return setErroFoto("A foto pode ter até 8 MB.");
    setErroFoto("");
    const leitor = new FileReader();
    leitor.onload = () => setEditandoFoto({ original: String(leitor.result) });
    leitor.readAsDataURL(f);
  }

  const mudarDia = (i: number, parcial: Partial<Expediente>) => setExpediente((l) => l.map((d, k) => (k === i ? { ...d, ...parcial } : d)));

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    const valido = !semFoto && nome.trim() && telOk && cpfOk && pct >= 0 && pct <= 100 && expOk && (dona || (emailOk && !emailRepetido && senhaOk));
    if (!valido) {
      setErro(true);
      requestAnimationFrame(() => document.querySelector(".pro-ed .err")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    salvarProfissional({
      id: p?.id,
      nome: nome.trim(),
      cargo: cargo.trim() || "Profissional",
      tel: tel.trim(),
      email: email.trim(),
      senha: dona ? "" : senha || p?.senha || "",
      acesso: dona ? "total" : acesso,
      nasc,
      cpf,
      rg: rg.trim(),
      foto,
      fotoEdicao: foto ? fotoEdicao : undefined,
      obs: obs.trim(),
      comissao: pct,
      cor,
      servicos: feitos,
      expediente,
      segueEstudio: segue,
      ativo,
    });
    avisar(p ? "Profissional atualizada." : `${nome.trim()} cadastrada. Ela já pode entrar com o e-mail e a senha.`);
    onFechar();
  }

  function excluir() {
    if (!p) return;
    if (futuros > 0) {
      abrirDialogo({
        tipo: "aviso",
        titulo: "Ainda tem agendamentos",
        texto: (
          <>
            <b>{p.nome}</b> tem {futuros} {futuros === 1 ? "agendamento futuro" : "agendamentos futuros"}. Remarque ou cancele antes de excluir.
          </>
        ),
        ok: "Entendi",
      });
      return;
    }
    abrirDialogo({
      tipo: "perigo",
      titulo: "Excluir profissional?",
      texto: (
        <>
          <b>{p.nome}</b> sai da agenda e perde o acesso. O histórico continua nos relatórios.
        </>
      ),
      ok: "Sim, excluir",
      onOk: () => {
        removerProfissional(p.id);
        onFechar();
        abrirDialogo({ tipo: "sucesso", titulo: "Profissional excluída", texto: `${p.nome} não aparece mais na agenda.` });
      },
    });
  }

  return (
    <>
      <div className="pro-ed-top">
        <button type="button" className="icon-btn" onClick={onFechar} aria-label="Voltar para profissionais">
          <Icon name="arrowLeft" />
        </button>
        <div className="pro-ed-tit">
          <span className="hint">Profissionais</span>
          <h1>{p ? "Editar profissional" : "Nova profissional"}</h1>
        </div>
        <div className="pro-ed-acoes">
          {p && !dona && (
            <button type="button" className="btn btn-danger" onClick={excluir}>
              <Icon name="trash" /> <span className="so-pc">Excluir</span>
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onFechar}>Cancelar</button>
          <button type="submit" form="f-profissional" className="btn btn-primary">
            <Icon name="check" /> {p ? "Salvar" : "Cadastrar"}
          </button>
        </div>
      </div>

      <form id="f-profissional" className="pro-ed" onSubmit={salvar} noValidate>
        <aside className="card pro-ed-perfil">
          <AvatarPro p={{ nome, foto }} className="av-xl" />
          <b className="pro-ed-nome">{nome.trim() || "Nome da profissional"}</b>
          <span className="hint">{cargo.trim() || "Função"}</span>
          <span className={`pill ${ativo ? "ok" : "done"}`}>{ativo ? "Disponível" : "Indisponível"}</span>
          <div className="pro-ed-foto">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => arquivo.current?.click()}>
              <Icon name="upload" /> {foto ? "Trocar foto" : "Enviar foto"}
            </button>
            {foto && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditandoFoto({ original: fotoEdicao?.original ?? foto, ajuste: fotoEdicao?.ajuste })}>
                <Icon name="crop" /> Ajustar
              </button>
            )}
            {foto && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFoto(null)} aria-label="Remover foto">
                <Icon name="trash" />
              </button>
            )}
          </div>
          <span className="hint">
            PNG ou JPG, até 8 MB.{fotoObrigatoria && " Obrigatória: a equipe aparece na página de agendamento."}
          </span>
          {erroFoto ? <span className="err">{erroFoto}</span> : erro && semFoto && <span className="err">Envie uma foto da profissional.</span>}
          <input ref={arquivo} type="file" accept="image/png,image/jpeg" hidden onChange={escolherFoto} />
          {editandoFoto && (
            <Enquadrar
              formato="perfil"
              original={editandoFoto.original}
              ajuste={editandoFoto.ajuste}
              nome={nome.trim()}
              onCancelar={() => setEditandoFoto(null)}
              onSalvar={(url, ed) => {
                setFoto(url);
                setFotoEdicao(ed);
                setEditandoFoto(null);
              }}
            />
          )}
          {!dona && (
            <span className="pro-ed-nivel">
              <Icon name="shield" /> {NIVEIS[acesso].rotulo}
            </span>
          )}
        </aside>

        <div className="pro-ed-main">
        <section className="card pro-ed-sec">
        <h2><span className="chip-ico"><Icon name="user" /></span>Dados básicos</h2>

        <div className="field">
          <label htmlFor="p-status">Status</label>
          <select className="input" id="p-status" value={ativo ? "1" : "0"} onChange={(e) => setAtivo(e.target.value === "1")}>
            <option value="1">Disponível para agendamentos</option>
            <option value="0">Indisponível (não aparece na agenda nem no link)</option>
          </select>
          {!ativo && futuros > 0 && (
            <span className="trial-note">
              <Icon name="clock" />
              <span>Ela tem {futuros} {futuros === 1 ? "agendamento futuro" : "agendamentos futuros"}. Remarque antes de deixar indisponível.</span>
            </span>
          )}
        </div>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="p-nome">Nome <span className="req">*</span></label>
            <input className="input" id="p-nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome da profissional" autoFocus={!p} autoComplete="off" />
            {erro && !nome.trim() && <span className="err">Informe o nome.</span>}
          </div>
          <div className="field">
            <label htmlFor="p-cargo">Função</label>
            <input className="input" id="p-cargo" value={cargo} onChange={(e) => setCargo(e.target.value)} placeholder="Ex.: Esteticista" />
          </div>
          <div className="field">
            <label htmlFor="p-tel">Telefone <span className="req">*</span></label>
            <input className="input num" id="p-tel" type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(mascaraTel(e.target.value))} placeholder="(11) 90000-0000" />
            {erro && !telOk && <span className="err">Informe o telefone com DDD.</span>}
          </div>
          <div className="field">
            <label htmlFor="p-nasc">Data de nascimento</label>
            <input className="input" id="p-nasc" type="date" value={nasc} onChange={(e) => setNasc(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="p-cpf">CPF</label>
            <input className="input num" id="p-cpf" inputMode="numeric" value={cpf} onChange={(e) => setCpf(mascaraCpf(e.target.value))} placeholder="000.000.000-00" />
            {erro && !cpfOk && <span className="err">CPF inválido. Confira os números.</span>}
          </div>
          <div className="field">
            <label htmlFor="p-rg">RG</label>
            <input className="input num" id="p-rg" value={rg} onChange={(e) => setRg(e.target.value)} placeholder="00.000.000-0" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="p-com">Comissão percentual</label>
          <input className="input num" id="p-com" inputMode="decimal" value={comissao} onChange={(e) => setComissao(e.target.value.replace(/[^\d,.]/g, ""))} placeholder="Ex.: 40" />
          {erro && !(pct >= 0 && pct <= 100) && <span className="err">Use um valor de 0 a 100.</span>}
          <span className="hint">
            {config.comissao === "servico"
              ? "Sem efeito agora: a comissão está sendo calculada por serviço (Configurações › Geral)."
              : "Percentual pago à profissional sobre os agendamentos concluídos."}
          </span>
        </div>

        <div className="field">
          <label htmlFor="p-obs">Observações</label>
          <textarea className="input" id="p-obs" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Opcional. Só a equipe do estúdio vê." />
        </div>

        </section>

        <section className="card pro-ed-sec">
        <h2><span className="chip-ico"><Icon name="lock" /></span>Dados de acesso</h2>
        <p className="hint pro-ed-desc">Com este e-mail e senha ela entra no app e vê só o que o nível de acesso libera.</p>
        {dona ? (
          <span className="trial-note">
            <Icon name="shield" />
            <span>Esta é a dona da conta: entra com o login principal (<b>{config.emailConta}</b>) e tem acesso total.</span>
          </span>
        ) : (
          <>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="p-email">E-mail de acesso <span className="req">*</span></label>
                <input className="input" id="p-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@email.com" autoComplete="off" />
                {erro && !emailOk && <span className="err">Informe um e-mail válido.</span>}
                {erro && emailOk && emailRepetido && <span className="err">Outra profissional já usa este e-mail.</span>}
              </div>
              <div className="field">
                <label htmlFor="p-senha">Senha de acesso {precisaSenha && <span className="req">*</span>}</label>
                <div className="input-wrap">
                  <Icon name="lock" />
                  <input
                    className="input"
                    id="p-senha"
                    type={verSenha ? "text" : "password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder={p?.senha ? "Deixe em branco para manter" : "Mínimo de 6 caracteres"}
                    autoComplete="new-password"
                  />
                  <button type="button" className="pw-toggle" onClick={() => setVerSenha((v) => !v)} aria-label={verSenha ? "Esconder senha" : "Mostrar senha"}>
                    <Icon name={verSenha ? "eyeOff" : "eye"} />
                  </button>
                </div>
                {erro && !senhaOk && <span className="err">{senha ? "A senha precisa ter pelo menos 6 caracteres." : "Crie uma senha para ela entrar."}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="p-acesso">Nível de acesso</label>
              <select className="input" id="p-acesso" value={acesso} onChange={(e) => setAcesso(e.target.value as NivelAcesso)}>
                {(Object.keys(NIVEIS) as NivelAcesso[]).map((n) => (
                  <option key={n} value={n}>{NIVEIS[n].rotulo} ({NIVEIS[n].resumo})</option>
                ))}
              </select>
              <button type="button" className="link acesso-ajuda" onClick={() => setNiveis(true)}>
                <Icon name="info" /> Entenda os níveis de acesso
              </button>
            </div>
          </>
        )}

        </section>

        <section className="card pro-ed-sec">
        <h2><span className="chip-ico"><Icon name="clock" /></span>Horário de expediente</h2>
        <label className="addon pro-ed-segue">
          <input type="checkbox" checked={segue} onChange={(e) => setSegue(e.target.checked)} />
          <span>
            <b>Mesmo horário do estúdio</b>
            <span className="hint">Acompanha Configurações › Dias e horários. Se o estúdio mudar o horário, a agenda dela muda junto.</span>
          </span>
        </label>
        {segue ? (
          <ul className="pro-ed-estudio">
            {config.horarios.map((d, i) => (
              <li key={SEMANA[i]} className={d.aberto ? "" : "off"}>
                <span>{SEMANA[i]}</span>
                <b className="num">{d.aberto && d.faixas.length ? d.faixas.map((f) => `${f.ini} às ${f.fim}`).join(" · ") : "Fechado"}</b>
              </li>
            ))}
          </ul>
        ) : (
        <div className="field">
          <div className="exp-list">
            {expediente.map((d, i) => (
              <div key={SEMANA[i]} className={`exp-row ${d.aberto ? "" : "off"}`}>
                <Interruptor checked={d.aberto} onChange={(v) => mudarDia(i, { aberto: v })}>{SEMANA[i]}</Interruptor>
                {d.aberto ? (
                  <span className="faixa">
                    <input type="time" value={d.ini} onChange={(e) => mudarDia(i, { ini: e.target.value })} aria-label={`${SEMANA[i]}: início`} />
                    <span className="muted">às</span>
                    <input type="time" value={d.fim} onChange={(e) => mudarDia(i, { fim: e.target.value })} aria-label={`${SEMANA[i]}: fim`} />
                  </span>
                ) : (
                  <span className="folga">Folga</span>
                )}
              </div>
            ))}
          </div>
          {erro && !expOk && <span className="err">O fim do expediente precisa ser depois do início.</span>}
          <span className="hint">Ela só recebe agendamentos dentro deste horário e do horário de funcionamento do estúdio.</span>
        </div>
        )}

        </section>

        <section className="card pro-ed-sec">
        <h2><span className="chip-ico"><Icon name="bottle" /></span>Serviços prestados</h2>
        <div className="field">
          <div className="svc-box">
            <label className="todos">
              <input type="checkbox" checked={todos} onChange={(e) => setFeitos(e.target.checked ? ativos.map((s) => s.id) : [])} />
              Selecionar todos os serviços
            </label>
            {categorias.map((c) => {
              const lista = servicos.filter((s) => s.cat === c.id && !s.excluido);
              if (!lista.length) return null;
              return (
                <div key={c.id} className="grid gap-2">
                  <span className="grupo">{c.nome}</span>
                  <div className="itens">
                    {lista.map((s) => (
                      <label key={s.id}>
                        <input
                          type="checkbox"
                          checked={feitos.includes(s.id)}
                          onChange={(e) => setFeitos((l) => (e.target.checked ? [...l, s.id] : l.filter((x) => x !== s.id)))}
                        />
                        {s.nome}
                        {!s.ativo && <span className="muted">(inativo)</span>}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </section>
        </div>
      </form>

      {niveis && (
        <Modal titulo="Permissões de cada nível de acesso" icone="shield" onFechar={() => setNiveis(false)} largura={640}>
          <div className="niveis">
            {(Object.keys(NIVEIS) as NivelAcesso[]).map((n, i) => (
              <section key={n} className={`nivel ${acesso === n ? "sel" : ""}`}>
                <h3>{i + 1}. {NIVEIS[n].rotulo}</h3>
                <ul>
                  {NIVEIS[n].pode.map((t) => (
                    <li key={t}><Icon name="check" />{t}</li>
                  ))}
                </ul>
                {NIVEIS[n].naoPode && <p className="nao">{NIVEIS[n].naoPode}</p>}
              </section>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
