// Gestão das candidaturas pela organização (/perfil/candidaturas).

export type EstadoGestao = "preparacao" | "aguarda" | "confirmada" | "em_correcao" | "nao_corrigida" | "aceite"
export type PagamentoGestao = "pendente" | "em_verificacao" | "pago" | "isento"

export interface CandidaturaResumo {
  id: number
  nome_projeto: string | null
  nome_completo: string | null
  email: string | null
  categoria: string | null
  estado: EstadoGestao
  pagamento: PagamentoGestao
  valor: number | null
  valor_pago: number | null
  diferenca: number
  submetida_em: string | null
  confirmada_em: string | null
  createdAt: string
  acoes: string[]
}

export const ESTADO_GESTAO: Record<EstadoGestao, string> = {
  preparacao: "Em preparação",
  aguarda: "Aguarda confirmação",
  confirmada: "Por aceitar",
  em_correcao: "Em correção",
  nao_corrigida: "Não corrigida",
  aceite: "Aceite",
}

export const PAGAMENTO_GESTAO: Record<PagamentoGestao, string> = {
  pendente: "Por pagar",
  em_verificacao: "Comprovativo por verificar",
  pago: "Pago",
  isento: "Isento",
}

export interface AcaoInfo {
  label: string // botão
  feito: string // histórico
  ajuda: string // explicação antes de confirmar
  motivo?: string // pergunta, quando o motivo é obrigatório
  perigo?: boolean
}

export const ACOES: Record<string, AcaoInfo> = {
  "marcar-pago": {
    label: "Marcar como pago",
    feito: "Marcou como pago",
    ajuda: "Confirme primeiro que o dinheiro entrou na conta.",
  },
  "acertar-diferenca": {
    label: "Diferença acertada",
    feito: "Registou a diferença da taxa como acertada",
    ajuda: "Use depois de acertar com o concorrente a diferença de taxa causada pela mudança de categoria.",
  },
  "recusar-comprovativo": {
    label: "Recusar comprovativo",
    feito: "Recusou o comprovativo",
    ajuda: "A candidatura volta a \"por pagar\" e o concorrente recebe um email com o motivo.",
    motivo: "Porque é que o comprovativo não é válido?",
    perigo: true,
  },
  aceitar: {
    label: "Aceitar candidatura",
    feito: "Aceitou a candidatura",
    ajuda: "O trabalho fica público no site e disponível para o júri.",
  },
  "pedir-correcao": {
    label: "Pedir correção",
    feito: "Pediu uma correção",
    ajuda: "O concorrente recebe este texto por email e pode alterar a candidatura até ao fim do prazo.",
    motivo: "O que é preciso corrigir?",
  },
  "anular-correcao": {
    label: "Anular pedido de correção",
    feito: "Anulou o pedido de correção",
    ajuda: "A candidatura fica confirmada tal como está, sem esperar pelo concorrente.",
  },
  "retirar-aceitacao": {
    label: "Retirar aceitação",
    feito: "Retirou a aceitação",
    ajuda: "O trabalho deixa de estar no site e de ser avaliado. Nada é apagado e o concorrente não é avisado.",
    motivo: "Porque é que a aceitação é retirada?",
    perigo: true,
  },
}

// Distinções registadas em Perfil > Resultados do Júri, para o histórico.
const DISTINCOES: Record<string, string> = {
  finalista: "Finalista",
  mencao_honrosa: "Menção honrosa",
  vencedor: "Vencedor",
  grande_premio: "Grande Prémio",
  premio_publico: "Prémio Público",
}

export function descreverAcao(acao: string): string {
  if (ACOES[acao]) return ACOES[acao].feito
  const [, verbo, tipo] = /^(atribuir|retirar)-(.+)$/.exec(acao) ?? []
  return DISTINCOES[tipo] ? `${verbo === "atribuir" ? "Atribuiu" : "Retirou"}: ${DISTINCOES[tipo]}` : acao
}

// 15000 → 15.000$00
export const escudos = (v: number) =>
  `${v < 0 ? "−" : ""}${String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}$00`

export const dataHora = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("pt-PT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Atlantic/Cape_Verde",
      })
    : "—"

export interface Filtros {
  texto: string
  estado: string
  pagamento: string
  categoria: string
}

const normalizar = (s: unknown) =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

export function filtrar(lista: CandidaturaResumo[], f: Filtros): CandidaturaResumo[] {
  const texto = normalizar(f.texto).trim()
  return lista.filter(
    (c) =>
      (!f.estado || c.estado === f.estado) &&
      (!f.pagamento || c.pagamento === f.pagamento) &&
      (!f.categoria || c.categoria === f.categoria) &&
      (!texto || [c.id, c.nome_projeto, c.nome_completo, c.email].some((v) => normalizar(v).includes(texto)))
  )
}

// Só conta como "por receber" o que já foi confirmado pelo concorrente.
export function totais(lista: CandidaturaResumo[]) {
  const contar = (key: "estado" | "categoria") =>
    lista.reduce<Record<string, number>>((acc, c) => {
      const k = c[key] || "Sem categoria"
      acc[k] = (acc[k] ?? 0) + 1
      return acc
    }, {})
  const soma = (valores: (number | null)[]) => valores.reduce<number>((s, v) => s + (v ?? 0), 0)
  return {
    porEstado: contar("estado"),
    porCategoria: contar("categoria"),
    recebido: soma(lista.map((c) => c.valor_pago)),
    porReceber: soma(
      lista
        .filter((c) => c.confirmada_em && (c.pagamento === "pendente" || c.pagamento === "em_verificacao"))
        .map((c) => c.valor)
    ),
  }
}
