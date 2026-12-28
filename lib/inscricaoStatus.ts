// Estado de uma candidatura do ponto de vista do dono, e contagem do prazo
// para submeter/confirmar (as não confirmadas a tempo são eliminadas).

interface EstadoInput {
  publishedAt?: string | null
  submetida_em?: string | null
  confirmada_em?: string | null
  expira_em?: string | null
  correcao_pedida_em?: string | null
}

export type Estado = "preparacao" | "correcao" | "aguarda" | "confirmada" | "aceite"

export const ESTADO_LABEL: Record<Estado, string> = {
  preparacao: "Em preparação",
  correcao: "Correção pedida",
  aguarda: "Aguarda confirmação",
  confirmada: "Confirmada",
  aceite: "Aceite",
}

export function getEstado(i: EstadoInput): Estado {
  if (i.publishedAt) return "aceite"
  if (i.confirmada_em) return "confirmada"
  if (i.submetida_em) return "aguarda"
  if (i.correcao_pedida_em) return "correcao"
  return "preparacao"
}

// Estado do pagamento, tal como vem de /inscricoes/mine/pagamento.
export type EstadoPagamento = "pendente" | "em_verificacao" | "pago" | "isento"

const CONFIRMADA_LABEL: Record<EstadoPagamento, string> = {
  pendente: "Falta o pagamento",
  em_verificacao: "Pagamento em verificação",
  pago: "Pago",
  isento: ESTADO_LABEL.confirmada,
}

// A inscrição só é válida depois de o pagamento ser confirmado (regulamento),
// por isso uma candidatura confirmada mostra o estado do pagamento.
export function rotuloEstado(estado: Estado, pagamento?: EstadoPagamento): string {
  return estado === "confirmada" && pagamento ? CONFIRMADA_LABEL[pagamento] : ESTADO_LABEL[estado]
}

export const AVISO_VALIDADE =
  "A inscrição só é válida depois de a organização confirmar o pagamento da taxa. Talento Universitário e Talento Jovem são isentos."

const diaCV = (value: string | Date) =>
  new Date(value).toLocaleDateString("en-CA", { timeZone: "Atlantic/Cape_Verde" }).split("-").map(Number)

// Fim do dia (hora de Cabo Verde, UTC-1) de inscricoes_fim da edição — igual ao
// prazo calculado no Strapi, para "até dia X" incluir o dia X inteiro.
export function fimDoDia(dataFim: string | Date): Date {
  const [y, m, d] = diaCV(dataFim)
  return new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999) + 60 * 60 * 1000)
}

// Início do dia (hora de Cabo Verde) de inscricoes_inicio — igual à abertura no Strapi.
export function inicioDoDia(dataInicio: string | Date): Date {
  const [y, m, d] = diaCV(dataInicio)
  return new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0) + 60 * 60 * 1000)
}

// Dias que faltam até ao prazo, ou null se não houver prazo (já confirmada,
// ou candidatura anterior a esta regra).
export function diasRestantes(i: EstadoInput): number | null {
  if (i.confirmada_em || i.publishedAt || !i.expira_em) return null
  return Math.max(0, Math.ceil((new Date(i.expira_em).getTime() - Date.now()) / 86400000))
}

// Grande Prémio Palmeira e Prémio Público são atribuídos pelo júri/público
// entre os concorrentes — não aparecem no formulário de candidatura.
export function isCategoriaCandidatavel(titulo?: string | null) {
  const t = String(titulo ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  return !/grande premio|premio publico/.test(t)
}

// Sempre na hora de Cabo Verde: noutro fuso, o fim de dia 31 já é dia 1.
export function formatPrazo(expira_em: string) {
  return new Date(expira_em).toLocaleDateString("pt-PT", { day: "numeric", month: "long", timeZone: "Atlantic/Cape_Verde" })
}

// Meios de divulgação da ficha de inscrição (lista para escolher).
export const MEIOS_DIVULGACAO = [
  "Televisão",
  "Rádio",
  "Imprensa escrita",
  "Outdoor / Via pública",
  "Redes sociais",
  "Website / Digital",
  "Mobile / Apps",
  "Cinema",
  "Ponto de venda",
  "Eventos / Ativações",
  "Email / Marketing direto",
  "Outro",
]

// Limite da "Breve descrição" da peça, definido no regulamento.
export const MAX_PALAVRAS_DESCRICAO = 200

export function contarPalavras(texto?: string | null) {
  return String(texto ?? "").trim().split(/\s+/).filter(Boolean).length
}
