"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CONFIG_INICIAL, type Config } from "@/lib/config";
import {
  ADICIONAIS_INICIAIS,
  AGENDAMENTOS_INICIAIS,
  BLOQUEIOS_INICIAIS,
  CATEGORIAS_INICIAIS,
  CLIENTES_INICIAIS,
  LANCAMENTOS_INICIAIS,
  LOGS_INICIAIS,
  PROFISSIONAIS_INICIAIS,
  SERVICOS_INICIAIS,
  brl,
  criarConsultas,
  diferencaDias,
  inicioDoDia,
  paraHora,
  paraMin,
  type Adicional,
  type Agendamento,
  type Bloqueio,
  type Categoria,
  type Cliente,
  type Consultas,
  type Lancamento,
  type NivelAcesso,
  type Profissional,
  type RegistroLog,
  type Servico,
  type TipoLog,
  emAberto,
} from "@/lib/dados";
import { useAgora } from "@/lib/use-agora";

/** Item novo (sem id) ou existente (com id). */
export type Rascunho<T extends { id: string }> = Omit<T, "id"> & { id?: string };

/** Quem está usando o painel. `pro` é a profissional ligada ao login (null = dona da conta). */
export interface Usuario {
  nome: string;
  pro: string | null;
  nivel: NivelAcesso;
}

/** O que o nível de acesso libera no painel. */
export function permissoesDe(nivel: NivelAcesso) {
  const equipe = nivel === "recepcao" || nivel === "total";
  return {
    /** Vê e mexe na agenda de todas as profissionais (senão, só na própria). */
    verTodos: equipe,
    criarAgendamento: nivel !== "propria",
    editarAgendamento: nivel !== "propria",
    registrarPagamento: equipe,
    clientes: equipe,
    financeiro: equipe,
    /** Serviços, profissionais, configurações e logs. */
    administrar: nivel === "total",
  };
}
export type Permissoes = ReturnType<typeof permissoesDe>;

/** Janela de confirmação ou de sucesso no meio da tela. */
/** Mensagem rápida depois de uma ação (some sozinha em AVISO_MS). */
export type Aviso = { msg: string; tipo: "ok" | "alerta"; id: number };
export const AVISO_MS = 3600;

export interface Dialogo {
  tipo: "confirmar" | "perigo" | "sucesso" | "aviso";
  titulo: string;
  texto?: React.ReactNode;
  /** Rótulo do botão principal. */
  ok?: string;
  /** Rótulo do botão de voltar (só em confirmações). */
  voltar?: string;
  onOk?: () => void;
}

/** Valores que já vêm escolhidos ao abrir o novo agendamento (clique num horário da agenda). */
export interface PreAgendamento {
  pro?: string;
  hora?: string;
}

interface PainelCtx extends Consultas {
  categorias: Categoria[];
  servicos: Servico[];
  adicionais: Adicional[];
  profissionais: Profissional[];
  clientes: Cliente[];
  agendamentos: Agendamento[];
  bloqueios: Bloqueio[];
  lancamentos: Lancamento[];
  logs: RegistroLog[];
  config: Config;

  /** Devolve o id do agendamento criado. */
  adicionarAgendamento: (a: Omit<Agendamento, "id">) => number;
  /** Altera um agendamento e, se vier `log`, registra a ação. */
  atualizarAgendamento: (id: number, mudanca: Partial<Agendamento>, log?: { acao: string; detalhe?: string; quem?: string }) => void;
  /** Devolve o id da cliente salva. */
  salvarCliente: (c: Rascunho<Cliente>, quem?: string) => string;
  salvarServico: (s: Rascunho<Servico>, profissionais: string[]) => void;
  /** Nova ordem dos serviços de uma categoria (a lista vale para o painel e para a página de agendamento). */
  ordenarServicos: (ids: string[]) => void;
  /** Exclui o serviço (o histórico de atendimentos dele continua nos relatórios). */
  removerServico: (id: string) => void;
  salvarCategoria: (c: Rascunho<Categoria>) => void;
  removerCategoria: (id: string) => void;
  salvarAdicional: (a: Rascunho<Adicional>) => void;
  removerAdicional: (id: string) => void;
  salvarProfissional: (p: Rascunho<Profissional>) => void;
  /** Exclui a profissional (o histórico de atendimentos dela continua nos relatórios). */
  removerProfissional: (id: string) => void;
  adicionarBloqueios: (b: Omit<Bloqueio, "id">[]) => void;
  removerBloqueio: (id: string) => void;
  salvarLancamento: (l: Rascunho<Lancamento>) => void;
  salvarConfig: (c: Config, secao: string) => void;

  /** `versao` muda a cada abertura para o formulário começar limpo. */
  gaveta: { aberta: boolean; dia: number; cli: string | null; pre: PreAgendamento; versao: number };
  /** Agendamento aberto na gaveta de detalhes. */
  detalhe: number | null;
  abrirDetalhe: (id: number) => void;
  fecharDetalhe: () => void;
  /** Cliente que validou o WhatsApp na página pública (área da cliente). */
  sessaoCliente: string | null;
  entrarCliente: (id: string) => void;
  sairCliente: () => void;
  abrirNovoAgendamento: (dia?: number, cli?: string, pre?: PreAgendamento) => void;
  /** Usuário logado e o que ele pode fazer. */
  usuario: Usuario;
  pode: Permissoes;
  /** Login de demonstração: devolve a mensagem de erro, ou null se entrou. */
  entrar: (email: string, senha: string) => string | null;
  sair: () => void;
  dialogo: Dialogo | null;
  abrirDialogo: (d: Dialogo) => void;
  fecharDialogo: () => void;
  fecharGaveta: () => void;
  aviso: Aviso | null;
  avisar: (msg: string, tipo?: Aviso["tipo"]) => void;
  fecharAviso: () => void;
}

const Ctx = createContext<PainelCtx | null>(null);

const novoId = (prefixo: string) => `${prefixo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function upsert<T extends { id: string }>(lista: T[], item: T) {
  return lista.some((x) => x.id === item.id) ? lista.map((x) => (x.id === item.id ? item : x)) : [...lista, item];
}

// Estado do painel em memória. Quando o Supabase entrar, tudo isso passa a vir do banco.
export function PainelProvider({ children }: { children: React.ReactNode }) {
  const [categorias, setCategorias] = useState(CATEGORIAS_INICIAIS);
  const [servicos, setServicos] = useState(SERVICOS_INICIAIS);
  const [adicionais, setAdicionais] = useState(ADICIONAIS_INICIAIS);
  const [profissionais, setProfissionais] = useState(PROFISSIONAIS_INICIAIS);
  const [clientes, setClientes] = useState(CLIENTES_INICIAIS);
  const [todosAgendamentos, setAgendamentos] = useState(AGENDAMENTOS_INICIAIS);
  const [todosBloqueios, setBloqueios] = useState(BLOQUEIOS_INICIAIS);
  const [lancamentos, setLancamentos] = useState(LANCAMENTOS_INICIAIS);
  const [logs, setLogs] = useState(LOGS_INICIAIS);
  const [config, setConfig] = useState(CONFIG_INICIAL);
  const [gaveta, setGaveta] = useState({ aberta: false, dia: 0, cli: null as string | null, pre: {} as PreAgendamento, versao: 0 });
  const [usuario, setUsuario] = useState<Usuario>({ nome: CONFIG_INICIAL.responsavel, pro: null, nivel: "total" });
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [detalhe, setDetalhe] = useState<number | null>(null);
  const [sessaoCliente, setSessaoCliente] = useState<string | null>(null);
  const proximoId = useRef(Math.max(0, ...AGENDAMENTOS_INICIAIS.map((a) => a.id)) + 1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // As datas são guardadas como deslocamento a partir de hoje (0 = hoje, -1 = ontem). Se o app
  // fica aberto na virada da meia-noite, "hoje" anda um dia: tudo é deslocado junto, no mesmo
  // render em que as telas recebem o novo dia, para cada registro continuar na sua data.
  const agora = useAgora();
  const hojeMs = agora ? inicioDoDia(agora).getTime() : null;
  const [diaBase, setDiaBase] = useState<number | null>(null);
  if (hojeMs !== null && hojeMs !== diaBase) {
    setDiaBase(hojeMs);
    const n = diaBase === null ? 0 : diferencaDias(new Date(hojeMs), new Date(diaBase));
    if (n !== 0) {
      setAgendamentos((l) =>
        l.map((a) => ({
          ...a,
          d: a.d - n,
          criado: a.criado && { ...a.criado, d: a.criado.d - n },
          pagamentos: a.pagamentos?.map((p) => ({ ...p, d: p.d - n })),
        })),
      );
      setBloqueios((l) => l.map((b) => ({ ...b, d: b.d - n })));
      setLancamentos((l) => l.map((x) => ({ ...x, d: x.d - n })));
      setLogs((l) => l.map((x) => ({ ...x, d: x.d - n })));
      setClientes((l) => l.map((c) => ({ ...c, desde: c.desde - n })));
      setServicos((l) => l.map((x) => (x.criado === undefined ? x : { ...x, criado: x.criado - n })));
      setAdicionais((l) => l.map((x) => (x.criado === undefined ? x : { ...x, criado: x.criado - n })));
    }
  }

  const avisar = useCallback((msg: string, tipo: Aviso["tipo"] = "ok") => {
    setAviso({ msg, tipo, id: Date.now() });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(null), AVISO_MS);
  }, []);
  const fecharAviso = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setAviso(null);
  }, []);

  const quemUsa = useRef(usuario.nome);
  useEffect(() => {
    quemUsa.current = usuario.nome;
  }, [usuario.nome]);

  const registrar = useCallback((tipo: TipoLog, acao: string, detalhe: string, quem?: string) => {
    const agora = new Date();
    setLogs((l) => [
      ...l,
      {
        id: Math.max(0, ...l.map((x) => x.id)) + 1,
        d: 0,
        hora: paraHora(agora.getHours() * 60 + agora.getMinutes()),
        quem: quem ?? quemUsa.current,
        tipo,
        acao,
        detalhe,
      },
    ]);
  }, []);

  const consultas = useMemo(
    () => criarConsultas({ categorias, servicos, adicionais, profissionais, clientes }),
    [categorias, servicos, adicionais, profissionais, clientes],
  );

  const adicionarAgendamento = useCallback(
    (a: Omit<Agendamento, "id">) => {
      const id = proximoId.current++;
      const agora = new Date();
      const por = a.origem === "link" ? "Link de agendamento" : quemUsa.current;
      const criado = { d: 0, hora: paraHora(agora.getHours() * 60 + agora.getMinutes()), por };
      setAgendamentos((lista) => [...lista, { ...a, id, criado }]);
      registrar(
        "agendamento",
        "Agendamento criado",
        `${consultas.clienteDe(a.cli)?.nome ?? "Cliente"} · ${consultas.servicoDe(a.svc).nome}`,
        por,
      );
      return id;
    },
    [consultas, registrar],
  );

  const atualizarAgendamento = useCallback(
    (id: number, mudanca: Partial<Agendamento>, log?: { acao: string; detalhe?: string; quem?: string }) => {
      setAgendamentos((lista) => lista.map((a) => (a.id === id ? { ...a, ...mudanca } : a)));
      if (log) registrar("agendamento", log.acao, log.detalhe ?? `Agendamento #${id}`, log.quem);
    },
    [registrar],
  );

  const salvarCliente = useCallback(
    (c: Rascunho<Cliente>, quem?: string) => {
      const id = c.id ?? novoId("cli");
      setClientes((l) => upsert(l, { ...c, id }));
      registrar("cadastro", c.id ? "Cliente atualizada" : "Cliente cadastrada", c.nome, quem);
      return id;
    },
    [registrar],
  );

  const salvarServico = useCallback(
    (s: Rascunho<Servico>, pros: string[]) => {
      const id = s.id ?? novoId("svc");
      setServicos((l) => upsert(l, { ...s, id, criado: s.criado ?? 0 }));
      setProfissionais((l) =>
        l.map((p) => {
          const faz = p.servicos.includes(id);
          if (pros.includes(p.id) === faz) return p;
          return { ...p, servicos: faz ? p.servicos.filter((x) => x !== id) : [...p.servicos, id] };
        }),
      );
      registrar("cadastro", s.id ? "Serviço atualizado" : "Serviço criado", `${s.nome} · ${brl(s.preco)}`);
    },
    [registrar],
  );

  const ordenarServicos = useCallback(
    (ids: string[]) => {
      setServicos((l) => {
        // Os serviços da categoria trocam de lugar entre si; o resto da lista fica onde está.
        const lugares = l.flatMap((x, i) => (ids.includes(x.id) ? [i] : []));
        const porId = new Map(l.map((x) => [x.id, x]));
        const nova = [...l];
        lugares.forEach((lugar, k) => {
          nova[lugar] = porId.get(ids[k])!;
        });
        return nova;
      });
      registrar("cadastro", "Ordem dos serviços alterada", ids.map((id) => servicos.find((x) => x.id === id)?.nome).join(" → "));
    },
    [servicos, registrar],
  );

  const removerServico = useCallback(
    (id: string) => {
      const nome = servicos.find((s) => s.id === id)?.nome ?? "";
      setServicos((l) => l.map((s) => (s.id === id ? { ...s, ativo: false, excluido: true } : s)));
      setProfissionais((l) => l.map((p) => (p.servicos.includes(id) ? { ...p, servicos: p.servicos.filter((x) => x !== id) } : p)));
      setAdicionais((l) => l.map((a) => (a.servicos.includes(id) ? { ...a, servicos: a.servicos.filter((x) => x !== id) } : a)));
      registrar("cadastro", "Serviço excluído", nome);
    },
    [servicos, registrar],
  );

  const salvarCategoria = useCallback(
    (c: Rascunho<Categoria>) => {
      setCategorias((l) => upsert(l, { ...c, id: c.id ?? novoId("cat") }));
      registrar("cadastro", c.id ? "Categoria atualizada" : "Categoria criada", c.nome);
    },
    [registrar],
  );

  const removerCategoria = useCallback(
    (id: string) => {
      const nome = categorias.find((c) => c.id === id)?.nome ?? "";
      setCategorias((l) => l.filter((c) => c.id !== id));
      registrar("cadastro", "Categoria excluída", nome);
    },
    [categorias, registrar],
  );

  const salvarAdicional = useCallback(
    (a: Rascunho<Adicional>) => {
      setAdicionais((l) => upsert(l, { ...a, id: a.id ?? novoId("add"), criado: a.criado ?? 0 }));
      registrar("cadastro", a.id ? "Adicional atualizado" : "Adicional criado", `${a.nome} · ${brl(a.preco)}`);
    },
    [registrar],
  );

  const removerAdicional = useCallback(
    (id: string) => {
      const nome = adicionais.find((a) => a.id === id)?.nome ?? "";
      setAdicionais((l) => l.map((a) => (a.id === id ? { ...a, ativo: false, excluido: true } : a)));
      registrar("cadastro", "Adicional excluído", nome);
    },
    [adicionais, registrar],
  );

  const salvarProfissional = useCallback(
    (p: Rascunho<Profissional>) => {
      setProfissionais((l) => upsert(l, { ...p, id: p.id ?? novoId("pro") }));
      registrar("cadastro", p.id ? "Profissional atualizada" : "Profissional cadastrada", p.nome);
    },
    [registrar],
  );

  const removerProfissional = useCallback(
    (id: string) => {
      const nome = profissionais.find((p) => p.id === id)?.nome ?? "";
      setProfissionais((l) => l.map((p) => (p.id === id ? { ...p, ativo: false, excluido: true } : p)));
      setBloqueios((l) => l.filter((b) => b.pro !== id || b.d < 0));
      registrar("cadastro", "Profissional excluída", nome);
    },
    [profissionais, registrar],
  );

  const adicionarBloqueios = useCallback(
    (novos: Omit<Bloqueio, "id">[]) => {
      setBloqueios((l) => [...l, ...novos.map((b) => ({ ...b, id: novoId("blk") }))]);
      const b = novos[0];
      if (b) registrar("agendamento", "Horário bloqueado", `${b.motivo} · ${b.ini}–${b.fim}${novos.length > 1 ? ` · ${novos.length} profissionais` : ""}`);
    },
    [registrar],
  );

  const removerBloqueio = useCallback(
    (id: string) => {
      const b = todosBloqueios.find((x) => x.id === id);
      setBloqueios((l) => l.filter((x) => x.id !== id));
      if (b) registrar("agendamento", "Bloqueio removido", `${b.motivo} · ${b.ini}–${b.fim}`);
    },
    [todosBloqueios, registrar],
  );

  const salvarLancamento = useCallback(
    (x: Rascunho<Lancamento>) => {
      setLancamentos((l) => upsert(l, { ...x, id: x.id ?? novoId("lan") }));
      registrar("financeiro", x.id ? "Lançamento atualizado" : "Lançamento criado", `${x.desc} · ${brl(x.valor)}`);
    },
    [registrar],
  );

  const salvarConfig = useCallback(
    (c: Config, secao: string) => {
      setConfig(c);
      registrar("configuracao", "Configurações salvas", secao);
    },
    [registrar],
  );

  // Atualização automática de status: o que já terminou vira "Concluído".
  const duracaoDe = consultas.duracaoDe;
  useEffect(() => {
    if (!config.statusAutomatico) return;
    const concluirPassados = () => {
      const agora = new Date();
      const agoraMin = agora.getHours() * 60 + agora.getMinutes();
      setAgendamentos((lista) => {
        let mudou = false;
        const nova = lista.map((a) => {
          const aberto = emAberto(a);
          const terminou = a.d < 0 || (a.d === 0 && paraMin(a.ini) + duracaoDe(a) <= agoraMin);
          if (!aberto || !terminou) return a;
          mudou = true;
          return { ...a, st: "concluido" as const };
        });
        return mudou ? nova : lista;
      });
    };
    const primeiro = setTimeout(concluirPassados, 0);
    const timer = setInterval(concluirPassados, 60_000);
    return () => {
      clearTimeout(primeiro);
      clearInterval(timer);
    };
  }, [config.statusAutomatico, duracaoDe]);

  const abrirNovoAgendamento = useCallback(
    (dia = 0, cli?: string, pre: PreAgendamento = {}) =>
      setGaveta((g) => ({ aberta: true, dia, cli: cli ?? null, pre, versao: g.versao + 1 })),
    [],
  );

  const entrar = useCallback(
    (email: string, senha: string) => {
      const e = email.trim().toLowerCase();
      const pro = profissionais.find((p) => !p.excluido && p.senha && p.email.toLowerCase() === e);
      if (pro) {
        if (pro.senha !== senha) return "E-mail ou senha incorretos.";
        if (!pro.ativo) return "Seu acesso está desativado. Fale com a dona do estúdio.";
        setUsuario({ nome: pro.nome, pro: pro.id, nivel: pro.acesso });
        registrar("acesso", "Entrou no painel", "Login da equipe", pro.nome);
        return null;
      }
      // Demonstração: qualquer outro e-mail entra como a dona da conta.
      setUsuario({ nome: config.responsavel, pro: null, nivel: "total" });
      registrar("acesso", "Entrou no painel", "Login da dona", config.responsavel);
      return null;
    },
    [profissionais, config.responsavel, registrar],
  );
  const sair = useCallback(() => setUsuario({ nome: config.responsavel, pro: null, nivel: "total" }), [config.responsavel]);
  const abrirDialogo = useCallback((d: Dialogo) => setDialogo(d), []);
  const fecharDialogo = useCallback(() => setDialogo(null), []);

  const pode = useMemo(() => permissoesDe(usuario.nivel), [usuario.nivel]);
  // Quem só vê a própria agenda recebe só os próprios agendamentos e bloqueios: agenda,
  // listas e relatórios já saem filtrados.
  const agendamentos = useMemo(
    () => (pode.verTodos || !usuario.pro ? todosAgendamentos : todosAgendamentos.filter((a) => a.pro === usuario.pro)),
    [pode.verTodos, usuario.pro, todosAgendamentos],
  );
  const bloqueios = useMemo(
    () => (pode.verTodos || !usuario.pro ? todosBloqueios : todosBloqueios.filter((b) => b.pro === usuario.pro)),
    [pode.verTodos, usuario.pro, todosBloqueios],
  );
  const fecharGaveta = useCallback(() => setGaveta((g) => ({ ...g, aberta: false })), []);
  const abrirDetalhe = useCallback((id: number) => setDetalhe(id), []);
  const fecharDetalhe = useCallback(() => setDetalhe(null), []);
  const entrarCliente = useCallback((id: string) => setSessaoCliente(id), []);
  const sairCliente = useCallback(() => setSessaoCliente(null), []);

  const valor = useMemo<PainelCtx>(
    () => ({
      ...consultas,
      categorias,
      servicos,
      adicionais,
      profissionais,
      clientes,
      agendamentos,
      bloqueios,
      lancamentos,
      logs,
      config,
      adicionarAgendamento,
      atualizarAgendamento,
      salvarCliente,
      salvarServico,
      ordenarServicos,
      removerServico,
      salvarCategoria,
      removerCategoria,
      salvarAdicional,
      removerAdicional,
      salvarProfissional,
      removerProfissional,
      adicionarBloqueios,
      removerBloqueio,
      salvarLancamento,
      salvarConfig,
      usuario,
      pode,
      entrar,
      sair,
      dialogo,
      abrirDialogo,
      fecharDialogo,
      gaveta,
      abrirNovoAgendamento,
      fecharGaveta,
      detalhe,
      abrirDetalhe,
      fecharDetalhe,
      sessaoCliente,
      entrarCliente,
      sairCliente,
      aviso,
      fecharAviso,
      avisar,
    }),
    [
      consultas, categorias, servicos, adicionais, profissionais, clientes, agendamentos, bloqueios, lancamentos, logs, config,
      adicionarAgendamento, atualizarAgendamento, salvarCliente, salvarServico, ordenarServicos, salvarCategoria, removerCategoria, salvarAdicional, removerServico, removerAdicional,
      salvarProfissional, salvarLancamento, salvarConfig, gaveta, abrirNovoAgendamento, fecharGaveta, aviso, avisar, fecharAviso,
      detalhe, abrirDetalhe, fecharDetalhe, sessaoCliente, entrarCliente, sairCliente,
      removerProfissional, adicionarBloqueios, removerBloqueio, usuario, pode, entrar, sair, dialogo, abrirDialogo, fecharDialogo,
    ],
  );

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function usePainel() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePainel precisa estar dentro de <PainelProvider>");
  return ctx;
}
