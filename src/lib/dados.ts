// Dados de exemplo enquanto o banco (Supabase) não está conectado.
// `d` é sempre o deslocamento em dias a partir de hoje (0 = hoje, -1 = ontem).

/**
 * Situação do agendamento. Cada uma tem a sua cor na agenda e nas listas:
 * agendado rosa, encaixe rosa claro, em atendimento azul, concluído verde, faltou e cancelado vermelho.
 * Pagamento não é situação: quem não pagou aparece com a etiqueta "Não pago".
 */
export type Status = "agendado" | "encaixe" | "atendimento" | "concluido" | "faltou" | "cancelado";
export type FormaPagamento = "pix" | "dinheiro" | "credito" | "debito" | "transferencia" | "outro";
export type Tom = 1 | 2 | 3 | 4 | 5 | 6;

export interface Categoria {
  id: string;
  nome: string;
  descricao: string;
  tom: Tom;
}
export interface Servico {
  id: string;
  nome: string;
  cat: string;
  dur: number;
  preco: number;
  descricao: string;
  /** Comissão em %, usada quando o cálculo de comissão é por serviço. */
  comissao: number;
  ativo: boolean;
  /** Foto de capa: a miniatura quadrada do serviço na página pública. */
  foto?: string;
  /** Foto original e o enquadramento usado na capa, para poder ajustar de novo. */
  fotoEdicao?: Edicao;
  /** Fotos e vídeo de trabalhos já feitos, mostrados na vitrine (só com a vitrine ligada). */
  midias?: Midia[];
  /** Dia em que foi cadastrado (deslocamento a partir de hoje). */
  criado?: number;
  /** Excluído: some das listas, mas continua no histórico de atendimentos. */
  excluido?: boolean;
}
export interface Midia {
  tipo: "foto" | "video";
  url: string;
  /** Fotos: a original e o enquadramento usado na vitrine. */
  edicao?: Edicao;
  /** Foto enquadrada inteira (com fundo desfocado): na vitrine ela nunca é cortada, mesmo em celular mais comprido. */
  inteira?: boolean;
}
/** Enquadramento de uma foto: zoom e o centro da foto em relação ao centro do quadro (fração do quadro). */
export interface Ajuste {
  zoom: number;
  x: number;
  y: number;
}
export interface Edicao {
  original: string;
  ajuste: Ajuste;
}
/** Vitrine: até 3 mídias por serviço, sendo no máximo 2 fotos e 1 vídeo. */
export const VITRINE = { fotos: 2, videos: 1 } as const;
export interface Adicional {
  id: string;
  nome: string;
  /** Aparece para a cliente na página de agendamento. */
  descricao: string;
  dur: number;
  preco: number;
  ativo: boolean;
  foto?: string;
  fotoEdicao?: Edicao;
  /** Observação interna: só a equipe vê. */
  obs: string;
  /** Serviços em que a cliente pode somar este adicional. */
  servicos: string[];
  criado?: number;
  excluido?: boolean;
}
/** Nível de acesso ao painel. */
export type NivelAcesso = "propria" | "criar" | "recepcao" | "total";
/** Expediente de um dia da semana (segunda = 0). */
export interface Expediente {
  aberto: boolean;
  ini: string;
  fim: string;
}
export interface Profissional {
  id: string;
  nome: string;
  cargo: string;
  tel: string;
  /** E-mail de acesso ao painel. */
  email: string;
  /** Senha de acesso (só demonstração: no Supabase ela nunca fica guardada assim). */
  senha: string;
  acesso: NivelAcesso;
  /** Data de nascimento AAAA-MM-DD, ou vazio. */
  nasc: string;
  cpf: string;
  rg: string;
  /** Foto de perfil em data URL, ou null. */
  foto: string | null;
  /** Foto original e o enquadramento em círculo, para ajustar de novo. */
  fotoEdicao?: Edicao;
  obs: string;
  /** Comissão sobre os atendimentos, em %. */
  comissao: number;
  cor: string;
  servicos: string[];
  /** Horário de trabalho de segunda (0) a domingo (6). */
  expediente: Expediente[];
  /** Trabalha no mesmo horário de funcionamento do estúdio (ignora `expediente`). */
  segueEstudio?: boolean;
  ativo: boolean;
  /** Excluída: some das listas, mas o histórico de atendimentos continua. */
  excluido?: boolean;
}
export interface Cliente {
  id: string;
  nome: string;
  tel: string;
  email: string;
  /** Data de nascimento no formato AAAA-MM-DD, ou vazio. */
  nasc: string;
  obs: string;
  /** Dia (deslocamento) do cadastro. */
  desde: number;
}
/** Valor recebido de um agendamento (sinal, parcela ou pagamento total). */
export interface Pagamento {
  id: string;
  valor: number;
  forma: FormaPagamento;
  /** Dia (deslocamento) em que o valor entrou. */
  d: number;
  obs: string;
}
export interface Agendamento {
  id: number;
  d: number;
  pro: string;
  ini: string;
  svc: string;
  adds: string[];
  cli: string;
  st: Status;
  pg?: FormaPagamento;
  /** "link" quando a cliente agendou pela página pública. */
  origem?: "painel" | "link";
  obs?: string;
  /** Respostas dos campos personalizados, por id do campo. */
  respostas?: Record<string, string>;
  /** Preço combinado, quando a dona ajusta o valor; sem ele vale a soma do serviço e adicionais. */
  preco?: number;
  pagamentos?: Pagamento[];
  /** Quando e por quem o agendamento foi criado. */
  criado?: { d: number; hora: string; por: string };
}
export interface Bloqueio {
  id: string;
  d: number;
  pro: string;
  ini: string;
  fim: string;
  motivo: string;
}
export interface Lancamento {
  id: string;
  d: number;
  tipo: "entrada" | "saida";
  desc: string;
  cat: string;
  valor: number;
  forma: FormaPagamento;
}
export type TipoLog = "agendamento" | "cadastro" | "financeiro" | "configuracao" | "acesso";
export interface RegistroLog {
  id: number;
  d: number;
  hora: string;
  quem: string;
  tipo: TipoLog;
  acao: string;
  detalhe: string;
}
/* ---------- Funções auxiliares ---------- */
export const paraMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const paraHora = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
/** Lê um valor digitado em reais: aceita "1.800,50", "1800,5" e "1800.5". */
export const lerValor = (s: string) => {
  const limpo = s.replace(/[R$\s]/g, "");
  return Number(limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo);
};
export const capitalizar =(s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const iniciais = (nome: string) => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  return ((partes[0][0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
};
export const normalizar = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

export const inicioDoDia = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
export const somarDias = (base: Date, dias: number) => {
  const x = new Date(base);
  x.setDate(x.getDate() + dias);
  return x;
};
export const diferencaDias = (a: Date, base: Date) => Math.round((inicioDoDia(a).getTime() - base.getTime()) / 86400000);
/** "Hoje", "Ontem", "Amanhã" ou a data curta (dd/mm). */
export const rotuloDia = (d: number, hoje: Date) =>
  d === 0 ? "Hoje" : d === -1 ? "Ontem" : d === 1 ? "Amanhã" : somarDias(hoje, d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

/** Horário de funcionamento usado pela agenda. */
export const HORA_INICIO = 8;
export const HORA_FIM = 20;
/** Quantos dias de histórico os dados de exemplo cobrem. */
export const DIAS_HISTORICO = 60;

/* ---------- Tabelas fixas ---------- */
export const TONS: Record<Tom, { cls: string; cor: string; nome: string }> = {
  1: { cls: "c1", cor: "var(--c1-bd)", nome: "Rosa" },
  2: { cls: "c2", cor: "var(--c2-bd)", nome: "Lilás" },
  3: { cls: "c3", cor: "var(--c3-bd)", nome: "Âmbar" },
  4: { cls: "c4", cor: "var(--c4-bd)", nome: "Turquesa" },
  5: { cls: "c5", cor: "var(--c5-bd)", nome: "Azul" },
  6: { cls: "c6", cor: "var(--c6-bd)", nome: "Coral" },
};

export const CORES_PROFISSIONAL = [
  "linear-gradient(135deg,#FF0A85,#B44BFF)",
  "linear-gradient(135deg,#38B2A0,#3F7BE0)",
  "linear-gradient(135deg,#F0A13C,#F0617A)",
  "linear-gradient(135deg,#9B7BF0,#4F86E8)",
  "linear-gradient(135deg,#F07A5A,#FF0A85)",
  "linear-gradient(135deg,#5BBF7A,#2E9C8C)",
];

export const STATUS: Record<Status, { tom: string; rotulo: string; cor: string }> = {
  agendado: { tom: "s-agendado", rotulo: "Agendado", cor: "#ff2e93" },
  encaixe: { tom: "s-encaixe", rotulo: "Encaixe", cor: "#ff8cc8" },
  atendimento: { tom: "s-atendimento", rotulo: "Em atendimento", cor: "#2f6fe0" },
  concluido: { tom: "s-concluido", rotulo: "Concluído", cor: "#16a34a" },
  faltou: { tom: "s-faltou", rotulo: "Faltou", cor: "#e11d48" },
  cancelado: { tom: "s-cancelado", rotulo: "Cancelado", cor: "#e11d48" },
};

/** Ainda vai acontecer (ou está acontecendo): agendado, encaixe ou em atendimento. */
export const emAberto = (a: Pick<Agendamento, "st">) => a.st === "agendado" || a.st === "encaixe" || a.st === "atendimento";

/** Agendamentos cancelados ou com falta não ocupam a agenda. */
export const ocupaHorario = (a: Pick<Agendamento, "st">) => a.st !== "cancelado" && a.st !== "faltou";

export const FORMAS: Record<FormaPagamento, string> = {
  pix: "Pix",
  dinheiro: "Dinheiro",
  credito: "Cartão de crédito",
  debito: "Cartão de débito",
  transferencia: "Transferência",
  outro: "Outro",
};

export const CATEGORIAS_LANCAMENTO = {
  entrada: ["Venda de produtos", "Vale-presente", "Outras entradas"],
  saida: ["Aluguel", "Produtos e materiais", "Contas", "Marketing", "Comissões", "Equipamentos", "Outras saídas"],
} as const;

/* ---------- Cadastros de exemplo ---------- */
export const CATEGORIAS_INICIAIS: Categoria[] = [
  { id: "facial", nome: "Facial", descricao: "Limpezas, peelings e tratamentos de pele do rosto.", tom: 1 },
  { id: "corporal", nome: "Corporal", descricao: "Drenagens, massagens e tratamentos corporais.", tom: 2 },
  { id: "depilacao", nome: "Depilação", descricao: "Cera quente, fria e linha.", tom: 3 },
  { id: "sobrancelhas", nome: "Sobrancelhas & cílios", descricao: "Design, henna, lash lifting e brow lamination.", tom: 4 },
];

export const SERVICOS_INICIAIS: Servico[] = [
  { id: "limpeza", nome: "Limpeza de pele profunda", cat: "facial", dur: 60, preco: 180, descricao: "Higienização, esfoliação, extração e máscara calmante.", comissao: 40, ativo: true, criado: -210 },
  { id: "peeling", nome: "Peeling de diamante", cat: "facial", dur: 45, preco: 150, descricao: "Microdermoabrasão para renovar a textura da pele.", comissao: 40, ativo: true, criado: -210 },
  { id: "micro", nome: "Microagulhamento", cat: "facial", dur: 60, preco: 320, descricao: "Estímulo de colágeno com dermaroller ou caneta.", comissao: 40, ativo: true, criado: -150 },
  { id: "drenagem", nome: "Drenagem linfática", cat: "corporal", dur: 60, preco: 150, descricao: "Técnica manual para reduzir retenção de líquidos.", comissao: 40, ativo: true, criado: -200 },
  { id: "modeladora", nome: "Massagem modeladora", cat: "corporal", dur: 90, preco: 170, descricao: "Movimentos firmes para contorno corporal.", comissao: 40, ativo: true, criado: -180 },
  { id: "cera", nome: "Depilação a cera · pernas", cat: "depilacao", dur: 40, preco: 90, descricao: "Pernas inteiras com cera quente.", comissao: 40, ativo: true, criado: -120 },
  { id: "sobrancelha", nome: "Design de sobrancelhas com henna", cat: "sobrancelhas", dur: 30, preco: 70, descricao: "Mapeamento, design e aplicação de henna.", comissao: 40, ativo: true, criado: -95 },
  { id: "lash", nome: "Lash lifting", cat: "sobrancelhas", dur: 45, preco: 140, descricao: "Curvatura e tintura dos cílios naturais.", comissao: 40, ativo: true, criado: -60 },
  { id: "buco", nome: "Depilação a linha · buço", cat: "depilacao", dur: 15, preco: 30, descricao: "", comissao: 40, ativo: false, criado: -30 },
];

export const ADICIONAIS_INICIAIS: Adicional[] = [
  { id: "led", nome: "Máscara de LED", descricao: "Luz que acalma a pele e ajuda na recuperação depois do procedimento.", dur: 15, preco: 40, ativo: true, obs: "", servicos: ["limpeza", "peeling", "micro"], criado: -140 },
  { id: "af", nome: "Alta frequência", descricao: "Ação bactericida que ajuda a secar espinhas.", dur: 10, preco: 25, ativo: true, obs: "Não fazer em gestantes.", servicos: ["limpeza", "peeling"], criado: -140 },
  { id: "labial", nome: "Hidratação labial", descricao: "Esfoliação suave e hidratação dos lábios.", dur: 5, preco: 20, ativo: true, obs: "", servicos: ["limpeza", "peeling", "micro", "sobrancelha"], criado: -90 },
];

/** Expediente padrão: segunda a sexta 08:00–18:00, sábado 08:00–14:00, domingo de folga. */
export const EXPEDIENTE_PADRAO: Expediente[] = [
  ...Array.from({ length: 5 }, () => ({ aberto: true, ini: "08:00", fim: "18:00" })),
  { aberto: true, ini: "08:00", fim: "14:00" },
  { aberto: false, ini: "08:00", fim: "12:00" },
];
const expediente = (fimSemana: string): Expediente[] => [
  ...Array.from({ length: 5 }, () => ({ aberto: true, ini: "08:00", fim: fimSemana })),
  { aberto: true, ini: "08:00", fim: "14:00" },
  { aberto: false, ini: "08:00", fim: "12:00" },
];

/** Expediente que vale para a agenda: o próprio ou, se ela segue o estúdio, nenhum (só o do estúdio). */
export const expedienteDe = (p: Pick<Profissional, "expediente" | "segueEstudio">) => (p.segueEstudio ? undefined : p.expediente);

export const PROFISSIONAIS_INICIAIS: Profissional[] = [
  {
    id: "juliana", nome: "Juliana Lima", cargo: "Esteticista · proprietária", tel: "(11) 99876-5432",
    email: "juliana@studiojulianalima.com.br", senha: "", acesso: "total", nasc: "1990-04-12", cpf: "", rg: "", foto: null, obs: "",
    comissao: 0, cor: CORES_PROFISSIONAL[0],
    servicos: ["limpeza", "peeling", "micro", "drenagem", "sobrancelha"], expediente: expediente("20:00"), segueEstudio: true, ativo: true,
  },
  {
    id: "camila", nome: "Camila Duarte", cargo: "Designer de sobrancelhas", tel: "(11) 98234-1170",
    email: "camila.duarte@gmail.com", senha: "camila123", acesso: "criar", nasc: "1996-09-03", cpf: "", rg: "", foto: null, obs: "",
    comissao: 40, cor: CORES_PROFISSIONAL[1],
    servicos: ["cera", "modeladora", "micro", "lash", "sobrancelha", "drenagem"], expediente: expediente("20:00"), segueEstudio: true, ativo: true,
  },
  {
    id: "rafaela", nome: "Rafaela Torres", cargo: "Massoterapeuta", tel: "(11) 97610-4482",
    email: "rafaela.torres@gmail.com", senha: "rafaela123", acesso: "propria", nasc: "", cpf: "", rg: "", foto: null, obs: "",
    comissao: 35, cor: CORES_PROFISSIONAL[2],
    servicos: ["drenagem", "modeladora"], expediente: EXPEDIENTE_PADRAO, ativo: false,
  },
];

/** O que cada nível de acesso pode fazer no painel. */
export const NIVEIS: Record<NivelAcesso, { rotulo: string; resumo: string; pode: string[]; naoPode?: string }> = {
  propria: {
    rotulo: "Ver a própria agenda",
    resumo: "vê apenas os próprios agendamentos",
    pode: ["Visualizar a própria agenda", "Bloquear os próprios horários", "Visualizar os próprios relatórios"],
  },
  criar: {
    rotulo: "Ver e criar agendamentos",
    resumo: "gerencia os próprios agendamentos",
    pode: [
      "Visualizar a própria agenda",
      "Bloquear os próprios horários",
      "Visualizar os próprios relatórios",
      "Criar agendamentos para a própria agenda",
      "Editar, concluir e cancelar os próprios agendamentos",
    ],
    naoPode: "Não poderá excluir agendamentos nem cadastrar valores recebidos.",
  },
  recepcao: {
    rotulo: "Recepção",
    resumo: "agenda de todos, clientes, financeiro e relatórios",
    pode: [
      "Visualizar a agenda de todos profissionais",
      "Bloquear os horários de todos profissionais",
      "Criar, editar, cancelar e concluir agendamentos de todos profissionais",
      "Cadastrar valores recebidos",
      "Cadastrar e editar clientes",
      "Acessar o financeiro e todos relatórios",
    ],
    naoPode: "Não poderá excluir agendamentos, clientes ou lançamentos. Não acessa serviços, profissionais, configurações, logs e plano.",
  },
  total: {
    rotulo: "Acesso total",
    resumo: "acesso completo à plataforma como administradora",
    pode: [
      "Visualizar a agenda de todos profissionais",
      "Bloquear os horários de todos profissionais",
      "Visualizar todos relatórios",
      "Criar, editar e excluir agendamentos, clientes, serviços, profissionais",
      "Alterar as configurações da empresa",
    ],
    naoPode: "Atenção: acesso administrativo, possui todas as permissões liberadas.",
  },
};

const cli = (id: string, nome: string, tel: string, desde: number, nasc = "", email = "", obs = ""): Cliente => ({
  id, nome, tel, email, nasc, obs, desde,
});

export const CLIENTES_INICIAIS: Cliente[] = [
  cli("c01", "Mariana Alves", "(11) 98712-4410", -420, "1991-11-18", "mariana.alves@gmail.com", "Pele oleosa, sensível a ácido glicólico."),
  cli("c02", "Patrícia Souza", "(11) 99654-2201", -380, "1987-03-02", "patisouza@hotmail.com"),
  cli("c03", "Beatriz Rocha", "(11) 97441-0098", -300, "1996-11-27", "", "Prefere horários depois das 13h."),
  cli("c04", "Carolina Mendes", "(11) 98820-3317", -260, "1990-07-14", "carol.mendes@gmail.com"),
  cli("c05", "Fernanda Lima", "(11) 99102-7785", -240, "1985-01-30"),
  cli("c06", "Larissa Pinto", "(11) 98003-5521", -210, "1998-05-09", "larissap@gmail.com"),
  cli("c07", "Renata Dias", "(11) 97718-6640", -190, "1982-09-21", "", "Alergia a lidocaína."),
  cli("c08", "Aline Ferreira", "(11) 99230-1184", -170, "1994-12-05", "aline.ferreira@outlook.com"),
  cli("c09", "Gabriela Nunes", "(11) 98450-2290", -4, "2000-04-16", "gabi.nunes@gmail.com"),
  cli("c10", "Isabela Castro", "(11) 99871-3306", -150, "1993-11-08"),
  cli("c11", "Vanessa Ribeiro", "(11) 97335-8812", -2, "1989-02-11", "", "Primeira visita: indicação da Mariana."),
  cli("c12", "Tatiane Moraes", "(11) 98114-6672", -130, "1979-06-25", "tati.moraes@gmail.com"),
  cli("c13", "Letícia Barros", "(11) 99541-2087", -120, "1997-08-03"),
  cli("c14", "Amanda Costa", "(11) 98376-9054", -110, "1992-10-19", "amandacosta@gmail.com"),
  cli("c15", "Bruna Cardoso", "(11) 97205-6631", -95, "1995-03-28"),
  cli("c16", "Débora Martins", "(11) 99018-4476", -88, "1984-12-12", "", "Gestante — evitar drenagem intensa."),
  cli("c17", "Eduarda Freitas", "(11) 98662-0193", -75, "2001-01-07", "duda.freitas@gmail.com"),
  cli("c18", "Natália Gomes", "(11) 97891-3348", -64, "1990-05-22"),
  cli("c19", "Priscila Andrade", "(11) 99327-7710", -58, "1988-09-14", "pri.andrade@gmail.com"),
  cli("c20", "Sabrina Lopes", "(11) 98145-2269", -46, "1999-07-31"),
  cli("c21", "Thaís Monteiro", "(11) 97560-8823", -33, "1993-02-17", "thais.monteiro@gmail.com"),
  cli("c22", "Yasmin Duarte", "(11) 99784-5502", -21, "2002-11-23"),
];

const RECENTES: Agendamento[] = [
  { id: 1, d: 0, pro: "juliana", ini: "08:30", svc: "limpeza", adds: ["led"], cli: "c01", st: "concluido", pg: "pix" },
  { id: 2, d: 0, pro: "juliana", ini: "10:00", svc: "drenagem", adds: [], cli: "c02", st: "agendado" },
  { id: 3, d: 0, pro: "juliana", ini: "13:30", svc: "sobrancelha", adds: [], cli: "c03", st: "agendado" },
  {
    id: 4, d: 0, pro: "juliana", ini: "15:00", svc: "peeling", adds: ["led", "af"], cli: "c04", st: "agendado",
    origem: "link", pagamentos: [{ id: "pg-4a", valor: 60, forma: "pix", d: -1, obs: "Sinal pelo link" }],
    criado: { d: -1, hora: "20:14", por: "Link de agendamento" },
  },
  { id: 5, d: 0, pro: "camila", ini: "09:00", svc: "cera", adds: [], cli: "c05", st: "concluido", pg: "credito" },
  { id: 6, d: 0, pro: "camila", ini: "11:00", svc: "modeladora", adds: [], cli: "c06", st: "agendado" },
  { id: 7, d: 0, pro: "camila", ini: "14:00", svc: "micro", adds: [], cli: "c07", st: "encaixe" },
  { id: 8, d: 0, pro: "camila", ini: "16:30", svc: "lash", adds: [], cli: "c08", st: "agendado" },
  { id: 9, d: 1, pro: "juliana", ini: "09:00", svc: "micro", adds: [], cli: "c09", st: "agendado" },
  { id: 10, d: 1, pro: "camila", ini: "10:30", svc: "sobrancelha", adds: [], cli: "c10", st: "agendado" },
  { id: 11, d: 2, pro: "juliana", ini: "14:00", svc: "limpeza", adds: ["af"], cli: "c11", st: "agendado" },
  { id: 12, d: -1, pro: "camila", ini: "15:00", svc: "drenagem", adds: [], cli: "c12", st: "concluido", pg: "debito" },
];

export const BLOQUEIOS_INICIAIS: Bloqueio[] = [
  { id: "blk-1", d: 0, pro: "juliana", ini: "12:00", fim: "13:00", motivo: "Almoço" },
  { id: "blk-2", d: 0, pro: "camila", ini: "12:30", fim: "13:30", motivo: "Almoço" },
];

/** Gerador pseudoaleatório com semente fixa: o histórico sai igual no servidor e no navegador. */
function aleatorio(semente: number) {
  let a = semente;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Histórico de atendimentos dos últimos dias, para os relatórios terem o que mostrar. */
function gerarHistorico(primeiroId: number): Agendamento[] {
  const rnd = aleatorio(20261103);
  const pegar = <T,>(l: readonly T[]) => l[Math.floor(rnd() * l.length)];
  const formas: FormaPagamento[] = ["pix", "pix", "pix", "credito", "credito", "debito", "dinheiro"];
  const lista: Agendamento[] = [];
  let id = primeiroId;

  for (let d = -DIAS_HISTORICO; d <= -2; d++) {
    for (const p of PROFISSIONAIS_INICIAIS.filter((x) => x.ativo)) {
      if (rnd() < 0.15) continue; // folga
      const clientes = CLIENTES_INICIAIS.filter((c) => c.desde <= d);
      let m = 8 * 60 + Math.floor(rnd() * 4) * 30;
      for (;;) {
        const sorteado = pegar(p.servicos);
        const s = SERVICOS_INICIAIS.find((x) => x.id === sorteado)!;
        const adds = s.cat === "facial" && rnd() < 0.35 ? [pegar(ADICIONAIS_INICIAIS).id] : [];
        const dur = s.dur + adds.reduce((t, a) => t + ADICIONAIS_INICIAIS.find((x) => x.id === a)!.dur, 0);
        if (m < 13 * 60 && m + dur > 12 * 60) {
          m = 13 * 60; // almoço
          continue;
        }
        if (m + dur > 19 * 60) break;
        const faltou = rnd() < 0.07;
        lista.push({
          id: id++, d, pro: p.id, ini: paraHora(m), svc: s.id, adds, cli: pegar(clientes).id,
          st: faltou ? "faltou" : "concluido", pg: faltou ? undefined : pegar(formas),
        });
        m += Math.ceil(dur / 30) * 30 + Math.floor(rnd() * 6) * 30;
      }
    }
  }
  return lista;
}

export const AGENDAMENTOS_INICIAIS: Agendamento[] = [...gerarHistorico(RECENTES.length + 1), ...RECENTES];

export const LANCAMENTOS_INICIAIS: Lancamento[] = [
  { id: "l01", d: -55, tipo: "saida", desc: "Reposição de ácidos e máscaras", cat: "Produtos e materiais", valor: 590, forma: "credito" },
  { id: "l02", d: -50, tipo: "saida", desc: "Conta de energia", cat: "Contas", valor: 195, forma: "pix" },
  { id: "l03", d: -48, tipo: "saida", desc: "Internet do estúdio", cat: "Contas", valor: 120, forma: "pix" },
  { id: "l04", d: -40, tipo: "saida", desc: "Impulsionamento no Instagram", cat: "Marketing", valor: 150, forma: "credito" },
  { id: "l05", d: -32, tipo: "saida", desc: "Aluguel da sala", cat: "Aluguel", valor: 1800, forma: "pix" },
  { id: "l06", d: -25, tipo: "saida", desc: "Reposição de produtos faciais", cat: "Produtos e materiais", valor: 640, forma: "credito" },
  { id: "l07", d: -20, tipo: "saida", desc: "Conta de energia", cat: "Contas", valor: 210, forma: "pix" },
  { id: "l08", d: -18, tipo: "saida", desc: "Internet do estúdio", cat: "Contas", valor: 120, forma: "pix" },
  { id: "l09", d: -15, tipo: "entrada", desc: "Kit home care · Amanda Costa", cat: "Venda de produtos", valor: 159, forma: "credito" },
  { id: "l10", d: -12, tipo: "saida", desc: "Impulsionamento no Instagram", cat: "Marketing", valor: 150, forma: "credito" },
  { id: "l11", d: -9, tipo: "saida", desc: "Cera, lenços e descartáveis", cat: "Produtos e materiais", valor: 280, forma: "debito" },
  { id: "l12", d: -6, tipo: "entrada", desc: "Sérum vitamina C · Mariana Alves", cat: "Venda de produtos", valor: 89, forma: "pix" },
  { id: "l13", d: -2, tipo: "saida", desc: "Aluguel da sala", cat: "Aluguel", valor: 1800, forma: "pix" },
];

export const LOGS_INICIAIS: RegistroLog[] = [
  { id: 1, d: -3, hora: "18:42", quem: "Juliana Lima", tipo: "financeiro", acao: "Lançamento criado", detalhe: "Aluguel da sala · R$ 1.800,00" },
  { id: 2, d: -2, hora: "09:12", quem: "Juliana Lima", tipo: "acesso", acao: "Entrou no painel", detalhe: "Chrome · Windows" },
  { id: 3, d: -2, hora: "09:20", quem: "Link de agendamento", tipo: "agendamento", acao: "Agendamento criado", detalhe: "Vanessa Ribeiro · Limpeza de pele profunda" },
  { id: 4, d: -2, hora: "09:20", quem: "Link de agendamento", tipo: "cadastro", acao: "Cliente cadastrada", detalhe: "Vanessa Ribeiro" },
  { id: 5, d: -2, hora: "16:05", quem: "Juliana Lima", tipo: "cadastro", acao: "Serviço desativado", detalhe: "Depilação a linha · buço" },
  { id: 6, d: -1, hora: "08:31", quem: "Camila Duarte", tipo: "acesso", acao: "Entrou no painel", detalhe: "Safari · iPhone" },
  { id: 7, d: -1, hora: "15:58", quem: "Camila Duarte", tipo: "agendamento", acao: "Atendimento concluído", detalhe: "Tatiane Moraes · Drenagem linfática" },
  { id: 8, d: -1, hora: "19:10", quem: "Juliana Lima", tipo: "configuracao", acao: "Horário alterado", detalhe: "Sábado: 08:00 às 14:00" },
  { id: 9, d: 0, hora: "07:58", quem: "Juliana Lima", tipo: "acesso", acao: "Entrou no painel", detalhe: "Chrome · Windows" },
  { id: 10, d: 0, hora: "08:00", quem: "GlowApp", tipo: "agendamento", acao: "Lembretes enviados", detalhe: "8 lembretes por WhatsApp para hoje" },
  { id: 11, d: 0, hora: "09:31", quem: "Juliana Lima", tipo: "agendamento", acao: "Atendimento concluído", detalhe: "Mariana Alves · Limpeza de pele profunda" },
  { id: 12, d: 0, hora: "09:42", quem: "Camila Duarte", tipo: "agendamento", acao: "Atendimento concluído", detalhe: "Fernanda Lima · Depilação a cera · pernas" },
];

/* ---------- Consultas sobre os cadastros ---------- */
export interface Catalogo {
  categorias: Categoria[];
  servicos: Servico[];
  adicionais: Adicional[];
  profissionais: Profissional[];
  clientes: Cliente[];
}

export function criarConsultas(c: Catalogo) {
  const porId = <T extends { id: string }>(l: T[]) => new Map(l.map((x) => [x.id, x]));
  const cats = porId(c.categorias);
  const svcs = porId(c.servicos);
  const adds = porId(c.adicionais);
  const pros = porId(c.profissionais);
  const clis = porId(c.clientes);

  const servicoDe = (id: string) => svcs.get(id)!;
  const adicionalDe = (id: string) => adds.get(id)!;
  const categoriaDe = (id: string) => cats.get(id)!;
  const duracaoDe = (a: Pick<Agendamento, "svc" | "adds">) =>
    servicoDe(a.svc).dur + a.adds.reduce((s, id) => s + adicionalDe(id).dur, 0);
  /** Preço de tabela (serviço + adicionais). */
  const precoTabela = (a: Pick<Agendamento, "svc" | "adds">) =>
    servicoDe(a.svc).preco + a.adds.reduce((s, id) => s + adicionalDe(id).preco, 0);
  /** Preço do agendamento: o combinado, se houver, senão o de tabela. */
  const precoDe = (a: Pick<Agendamento, "svc" | "adds"> & { preco?: number }) => a.preco ?? precoTabela(a);
  /** Quanto já entrou. Atendimentos antigos marcados só com a forma de pagamento contam como pagos. */
  const recebidoDe = (a: Agendamento) =>
    a.pagamentos ? a.pagamentos.reduce((t, p) => t + p.valor, 0) : a.pg ? precoDe(a) : 0;

  return {
    servicoDe,
    adicionalDe,
    categoriaDe,
    profissionalDe: (id: string) => pros.get(id)!,
    clienteDe: (id: string) => clis.get(id)!,
    /** Cor (classe e tom) do serviço, vinda da categoria. */
    tomDe: (svc: string) => TONS[categoriaDe(servicoDe(svc).cat).tom],
    duracaoDe,
    precoTabela,
    precoDe,
    recebidoDe,
  };
}
export type Consultas = ReturnType<typeof criarConsultas>;

/** Situação do pagamento a partir do preço e do que já entrou. */
export function situacaoPagamento(preco: number, recebido: number) {
  if (recebido <= 0) return { rotulo: "Não pago", tom: "none" } as const;
  if (recebido + 0.005 < preco) return { rotulo: "Pago em parte", tom: "part" } as const;
  return { rotulo: "Pago", tom: "paid" } as const;
}

/** Data AAAA-MM-DD ⇄ deslocamento em dias a partir de hoje. */
export const isoDoDia = (hoje: Date, d: number) => {
  const x = somarDias(hoje, d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
export const diaDoIso = (hoje: Date, iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return diferencaDias(new Date(a, m - 1, d), hoje);
};

/** Máscara de telefone brasileiro: (11) 90000-0000. */
export const digitos = (s: string) => s.replace(/\D/g, "");
export const mascaraTel = (v: string) => {
  const d = digitos(v).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

/** Valor em reais digitado com máscara: "27000" → "270,00". */
export const mascaraValor = (v: string) => {
  const n = Number(digitos(v) || "0") / 100;
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
export const valorParaCampo = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** DDDs em uso no Brasil (Anatel). */
const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92,
  93, 94, 95, 96, 97, 98, 99,
]);

/**
 * Confere se o celular brasileiro é possível: DDD que existe, 9 dígitos começando com 9
 * e sem sequência falsa (99999-9999, 91234-5678). Devolve o motivo do erro, ou null se estiver certo.
 * Saber se a linha está ativa no WhatsApp só dá com o backend ligado.
 */
export function validarCelular(tel: string): string | null {
  const d = digitos(tel);
  if (d.length < 10) return "Digite o número completo, com DDD.";
  if (!DDDS.has(Number(d.slice(0, 2)))) return `O DDD ${d.slice(0, 2)} não existe. Confira o número.`;
  if (d.length === 10) return "Celular tem 9 dígitos depois do DDD. Faltou o 9 na frente?";
  const resto = d.slice(3);
  if (d[2] !== "9") return "Número de celular começa com 9 depois do DDD.";
  if (/^(\d)\1+$/.test(resto) || "0123456789".includes(resto) || "9876543210".includes(resto))
    return "Esse número não parece real. Confira os dígitos.";
  return null;
}

/** Máscara de CPF: 000.000.000-00. */
export const mascaraCpf = (v: string) => {
  const d = digitos(v).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
};

/** CPF válido pelos dígitos verificadores. */
export function cpfValido(v: string) {
  const d = digitos(v);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n: number) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
}
