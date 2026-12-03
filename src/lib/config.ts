// Configurações do estúdio: regras de agendamento, empresa, horários, página pública e pagamento.
import {
  iniciais,
  ocupaHorario,
  paraHora,
  paraMin,
  somarDias,
  type Agendamento,
  type Bloqueio,
  type Consultas,
  type Expediente,
} from "./dados";

export interface Faixa {
  ini: string;
  fim: string;
}
export interface DiaSemana {
  dia: string;
  aberto: boolean;
  faixas: Faixa[];
}
export interface DataBloqueada {
  id: string;
  /** AAAA-MM-DD */
  ini: string;
  fim: string;
  motivo: string;
}
export type TipoCampo = "texto" | "paragrafo" | "opcoes" | "simnao";
export interface CampoPersonalizado {
  id: string;
  rotulo: string;
  tipo: TipoCampo;
  opcoes: string[];
  ajuda: string;
  obrigatorio: boolean;
  ativo: boolean;
}
export type TipoAviso = "info" | "aviso" | "promocao" | "novidade";
export type TipoChave = "cpf" | "cnpj" | "email" | "telefone" | "aleatoria";
export type Cobranca = "total" | "percentual" | "fixo";

export interface Config {
  /* Geral */
  /** Minutos entre agora e o primeiro horário que a cliente pode marcar. */
  antecedencia: number;
  /** Até quantos dias à frente a agenda fica aberta. */
  limiteDias: number;
  /** Agendamentos futuros por cliente; 0 = ilimitado. */
  limiteSimultaneos: number;
  /** Horas antes do horário em que a cliente ainda pode cancelar ou remarcar. */
  cancelamentoHoras: number;
  /** Passo, em minutos, entre os horários de início oferecidos. */
  intervalo: number;
  statusAutomatico: boolean;
  semPreferencia: boolean;
  multiplosServicos: boolean;
  campoNascimento: boolean;
  botaoWhatsapp: boolean;
  comissao: "profissional" | "servico";
  msgPosAgendamento: string;
  politicaCancelamento: string;

  /* Empresa */
  nome: string;
  tel: string;
  ramo: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  redes: { instagram: string; facebook: string; tiktok: string; youtube: string; x: string };

  /* Dias e horários */
  horarios: DiaSemana[];
  datasBloqueadas: DataBloqueada[];

  /* Página de agendamento */
  paginaAtiva: boolean;
  slug: string;
  logo: string | null;
  capa: string | null;
  corTema: string;
  subtitulo: string;
  aviso: { ativo: boolean; tipo: TipoAviso; titulo: string; texto: string };
  secoes: { servicos: boolean; equipe: boolean; localizacao: boolean; horarios: boolean; redes: boolean };
  /** Vitrine de trabalhos em tela cheia: só mostra serviços que têm foto. */
  vitrine: boolean;

  /* Campos personalizados */
  campos: CampoPersonalizado[];

  /* Pagamento (Pix manual) */
  pix: {
    ativo: boolean;
    cobranca: Cobranca;
    /** % do total (percentual) ou valor em reais (fixo). */
    valor: number;
    tipoChave: TipoChave;
    chave: string;
    titular: string;
    banco: string;
    /** Minutos que a cliente tem para enviar o comprovante. */
    prazo: number;
    instrucoes: string;
  };

  /* Conta */
  responsavel: string;
  emailConta: string;
}

/* ---------- Opções dos campos ---------- */
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const rotuloMinutos = (m: number) => {
  if (m < 60) return plural(m, "minuto", "minutos");
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${plural(h, "hora", "horas")} e ${plural(r, "minuto", "minutos")}` : plural(h, "hora", "horas");
};

export const OPCOES = {
  antecedencia: [
    [0, "Desligado (sem antecedência mínima)"],
    ...[5, 10, 20, 30, 40, 50, 60, 120, 180, 240, 300, 360, 720, 1440].map((m) => [m, rotuloMinutos(m)] as const),
  ] as const,
  limiteDias: [
    [7, "7 dias"],
    [15, "15 dias"],
    ...Array.from({ length: 12 }, (_, i) => [(i + 1) * 30, plural(i + 1, "mês", "meses")] as const),
  ] as const,
  limiteSimultaneos: [
    ...[1, 2, 3, 4, 5, 10, 15, 20, 50, 100].map((n) => [n, plural(n, "agendamento", "agendamentos")] as const),
    [0, "Ilimitado"],
  ] as const,
  cancelamentoHoras: [
    ...Array.from({ length: 12 }, (_, i) => [i + 1, `${plural(i + 1, "hora", "horas")} antes`] as const),
    [24, "1 dia antes"],
    [48, "2 dias antes"],
    [72, "3 dias antes"],
  ] as const,
  intervalo: [
    ...Array.from({ length: 11 }, (_, i) => (i + 1) * 5),
    60, 90, 120, 150, 180, 240, 300, 360, 420,
  ].map((m) => [m, rotuloMinutos(m)] as const),
};

export const RAMOS = [
  "Estética / Depilação",
  "Estética facial e corporal",
  "Clínica de estética",
  "Sobrancelhas e cílios",
  "Massoterapia",
  "Spa",
  "Salão de beleza",
  "Manicure e pedicure",
  "Outro",
];

export const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export const TIPOS_AVISO: Record<TipoAviso, string> = {
  info: "Informação",
  aviso: "Aviso importante",
  promocao: "Promoção",
  novidade: "Novidade",
};

export const TIPOS_CAMPO: Record<TipoCampo, string> = {
  texto: "Texto curto",
  paragrafo: "Texto longo",
  opcoes: "Lista de opções",
  simnao: "Sim ou não",
};

export const TIPOS_CHAVE: Record<TipoChave, string> = {
  cpf: "CPF",
  cnpj: "CNPJ",
  email: "E-mail",
  telefone: "Telefone",
  aleatoria: "Chave aleatória",
};

export const COBRANCAS: Record<Cobranca, string> = {
  total: "Valor total do agendamento",
  percentual: "Sinal em porcentagem",
  fixo: "Sinal com valor fixo",
};

export const CORES_TEMA = ["#E5007D", "#D6336C", "#B44BFF", "#7C5CE0", "#2E9C8C", "#E7A13C", "#F07A5A", "#3A2233"];

const SEMANA = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];
const dia = (i: number, faixas: Faixa[]): DiaSemana => ({ dia: SEMANA[i], aberto: faixas.length > 0, faixas });

export const CONFIG_INICIAL: Config = {
  antecedencia: 60,
  limiteDias: 90,
  limiteSimultaneos: 3,
  cancelamentoHoras: 24,
  intervalo: 30,
  statusAutomatico: true,
  semPreferencia: true,
  multiplosServicos: true,
  campoNascimento: true,
  botaoWhatsapp: true,
  comissao: "profissional",
  msgPosAgendamento:
    "Obrigada por agendar com a gente!\nChegue com **10 minutos de antecedência** e, se puder, venha sem maquiagem no rosto.",
  politicaCancelamento:
    "Você pode cancelar ou remarcar até **24 horas antes** do horário agendado.\n- Faltas sem aviso podem exigir sinal no próximo agendamento.",

  nome: "Studio Juliana Lima",
  tel: "(11) 99876-5432",
  ramo: "Estética facial e corporal",
  cep: "01426-001",
  logradouro: "Rua Oscar Freire",
  numero: "1200",
  complemento: "Sala 34",
  bairro: "Jardins",
  cidade: "São Paulo",
  uf: "SP",
  redes: {
    instagram: "https://instagram.com/studiojulianalima",
    facebook: "",
    tiktok: "https://tiktok.com/@studiojulianalima",
    youtube: "",
    x: "",
  },

  horarios: [
    dia(0, [{ ini: "08:00", fim: "12:00" }, { ini: "13:00", fim: "19:00" }]),
    dia(1, [{ ini: "08:00", fim: "12:00" }, { ini: "13:00", fim: "19:00" }]),
    dia(2, [{ ini: "08:00", fim: "12:00" }, { ini: "13:00", fim: "19:00" }]),
    dia(3, [{ ini: "08:00", fim: "12:00" }, { ini: "13:00", fim: "20:00" }]),
    dia(4, [{ ini: "08:00", fim: "12:00" }, { ini: "13:00", fim: "20:00" }]),
    dia(5, [{ ini: "08:00", fim: "14:00" }]),
    { dia: SEMANA[6], aberto: false, faixas: [{ ini: "09:00", fim: "13:00" }] },
  ],
  datasBloqueadas: [],

  paginaAtiva: true,
  slug: "studio-juliana-lima",
  logo: null,
  capa: null,
  corTema: "#E5007D",
  subtitulo: "Estética facial e corporal com carinho e técnica",
  aviso: {
    ativo: true,
    tipo: "promocao",
    titulo: "Novembro da pele",
    texto: "Limpeza de pele + máscara de LED com 15% de desconto até o fim do mês.",
  },
  secoes: { servicos: true, equipe: true, localizacao: true, horarios: true, redes: true },
  vitrine: false,

  campos: [
    {
      id: "campo-alergia", rotulo: "Tem alguma alergia ou sensibilidade?", tipo: "paragrafo", opcoes: [],
      ajuda: "Produtos, cosméticos, medicamentos…", obrigatorio: false, ativo: true,
    },
    {
      id: "campo-origem", rotulo: "Como conheceu o estúdio?", tipo: "opcoes",
      opcoes: ["Instagram", "Indicação de amiga", "Google", "Passei na frente"], ajuda: "", obrigatorio: false, ativo: true,
    },
  ],

  pix: {
    ativo: false,
    cobranca: "percentual",
    valor: 30,
    tipoChave: "cnpj",
    chave: "",
    titular: "Studio Juliana Lima",
    banco: "",
    prazo: 60,
    instrucoes: "Envie o comprovante pelo WhatsApp. Seu horário é confirmado assim que conferirmos o pagamento.",
  },

  responsavel: "Juliana Lima",
  emailConta: "juliana@studiojulianalima.com.br",
};

/* ---------- Regras de horário ---------- */
export const paraIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** getDay() começa no domingo; os horários do estúdio começam na segunda. */
export const indiceSemana = (data: Date) => (data.getDay() + 6) % 7;

export const resumoDia = (d: DiaSemana) =>
  d.aberto && d.faixas.length ? d.faixas.map((f) => `${f.ini}–${f.fim}`).join(" · ") : "Fechado";

const CURTOS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

/**
 * Junta dias seguidos com o mesmo horário: "Segunda a quarta · 08:00–12:00 · 13:00–19:00".
 * Devolve o rótulo do grupo e as faixas (vazio = fechado).
 */
export function agruparHorarios(horarios: DiaSemana[]) {
  const grupos: { de: number; ate: number; faixas: Faixa[] }[] = [];
  horarios.forEach((d, i) => {
    const faixas = d.aberto ? d.faixas : [];
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.ate === i - 1 && JSON.stringify(ultimo.faixas) === JSON.stringify(faixas)) ultimo.ate = i;
    else grupos.push({ de: i, ate: i, faixas });
  });
  return grupos.map((g) => ({
    rotulo:
      g.de === g.ate
        ? CURTOS[g.de]
        : `${CURTOS[g.de]} ${g.ate === g.de + 1 ? "e" : "a"} ${CURTOS[g.ate].toLowerCase()}`,
    faixas: g.faixas.map((f) => `${f.ini}–${f.fim}`),
  }));
}

/** Data bloqueada (feriado, férias) que cobre o dia, se houver. */
export const bloqueioDoDia = (config: Config, data: Date) => {
  const iso = paraIso(data);
  return config.datasBloqueadas.find((b) => b.ini <= iso && iso <= (b.fim || b.ini));
};

/** Iniciais do estúdio sem palavras genéricas ("Studio Juliana Lima" → "JL"). */
export const iniciaisEstudio = (nome: string) =>
  iniciais(nome.replace(/^(studio|estúdio|espaço|clínica|instituto)\s+(de\s+)?/i, "") || nome);

export const enderecoCompleto =(c: Config) =>
  [
    [c.logradouro, c.numero].filter(Boolean).join(", "),
    c.complemento,
    c.bairro,
    [c.cidade, c.uf].filter(Boolean).join("/"),
  ]
    .filter(Boolean)
    .join(" · ");

/** Valor que a cliente paga antecipado no Pix. */
export const valorPix = (c: Config, total: number) =>
  c.pix.cobranca === "total" ? total : c.pix.cobranca === "percentual" ? (total * c.pix.valor) / 100 : Math.min(total, c.pix.valor);

interface Entrada {
  agendamentos: Agendamento[];
  bloqueios: Bloqueio[];
  duracaoDe: Consultas["duracaoDe"];
  config: Config;
  pro: string;
  /** Deslocamento em dias a partir de hoje. */
  dia: number;
  dur: number;
  hoje: Date;
  agora: Date;
  /** Na página pública vale a antecedência mínima; no painel, a dona pode encaixar. */
  publico: boolean;
  /** Agendamento a desconsiderar (ao remarcar, o próprio horário conta como livre). */
  ignorar?: number;
  /** Horário de trabalho da profissional; sem ele vale só o do estúdio. */
  expedientePro?: Expediente[];
}

/** Faixas em que estúdio e profissional estão trabalhando no dia (interseção dos dois horários). */
export function faixasDoDia(config: Config, data: Date, expedientePro?: Expediente[]): Faixa[] {
  const estudio = config.horarios[indiceSemana(data)];
  if (!estudio.aberto || bloqueioDoDia(config, data)) return [];
  const dela = expedientePro?.[indiceSemana(data)];
  if (!dela) return estudio.faixas;
  if (!dela.aberto) return [];
  return estudio.faixas
    .map((f) => ({ ini: Math.max(paraMin(f.ini), paraMin(dela.ini)), fim: Math.min(paraMin(f.fim), paraMin(dela.fim)) }))
    .filter((f) => f.fim > f.ini)
    .map((f) => ({ ini: paraHora(f.ini), fim: paraHora(f.fim) }));
}

/** Horários de início livres para uma profissional num dia, respeitando expediente, bloqueios e agenda. */
export function horariosLivres({ agendamentos, bloqueios, duracaoDe, config, pro, dia, dur, hoje, agora, publico, ignorar, expedientePro }: Entrada) {
  const data = somarDias(hoje, dia);
  const faixas = faixasDoDia(config, data, expedientePro);
  if (!faixas.length) return [];

  const ocupados = agendamentos
    .filter((a) => a.d === dia && a.pro === pro && ocupaHorario(a) && a.id !== ignorar)
    .map((a) => [paraMin(a.ini), paraMin(a.ini) + duracaoDe(a)])
    .concat(bloqueios.filter((b) => b.d === dia && b.pro === pro).map((b) => [paraMin(b.ini), paraMin(b.fim)]));
  const agoraMin = agora.getHours() * 60 + agora.getMinutes();
  // Minuto mínimo, contado a partir da meia-noite de hoje.
  const minimo = agoraMin + (publico ? config.antecedencia : 0);
  const passo = publico ? config.intervalo : Math.min(config.intervalo, 30);

  const livres: string[] = [];
  for (const f of faixas) {
    for (let m = paraMin(f.ini); m + dur <= paraMin(f.fim); m += passo) {
      if (dia * 1440 + m < minimo) continue;
      if (ocupados.some(([s, e]) => m < e && m + dur > s)) continue;
      livres.push(paraHora(m));
    }
  }
  return [...new Set(livres)].sort((a, b) => paraMin(a) - paraMin(b));
}
