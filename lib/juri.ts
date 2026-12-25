// Avaliação por critérios e resultados do júri. As regras (pesos, média
// mínima, desempate, conflitos) são aplicadas no servidor.

export interface Criterio { nome: string; peso: number; desempate: boolean; nota?: number }
export type TipoAvaliacao = "categoria" | "grande_premio"

export interface TrabalhoJuri { id: number; nome_projeto: string; categoria: string; criterios: Criterio[] | null }

export interface AvaliacaoPropria {
  inscricao: number
  tipo: TipoAvaliacao
  categoria: string | null
  criterios: Criterio[] | null
  media: number | null
  notas: string | null // edições anteriores à 8ª
  comentario: string | null
}

export interface PainelJuri {
  edicao: number
  aberta: boolean
  trabalhos: TrabalhoJuri[]
  grande_premio: TrabalhoJuri[]
  avaliacoes: AvaliacaoPropria[]
  conflitos: { categoria: string; motivo: string }[]
}

export type TipoDistincao = "finalista" | "mencao_honrosa" | "vencedor" | "grande_premio" | "premio_publico"

export const DISTINCAO: Record<TipoDistincao, string> = {
  grande_premio: "Grande Prémio Palmeira",
  premio_publico: "Prémio Público",
  vencedor: "Vencedor",
  mencao_honrosa: "Menção honrosa",
  finalista: "Finalista",
}

export interface TrabalhoApurado {
  id: number
  nome_projeto: string
  nome_completo: string | null
  categoria: string
  media: number | null
  posicao: number | null
  empate: boolean
  premiavel: boolean
  avaliacoes: { id: number; jurado: string; media: number; criterios: Criterio[] | null; comentario: string | null }[]
  em_falta: string[]
}

export interface Resultados {
  edicao: number
  editavel: boolean
  votacao_encerrada: boolean
  finalistas_publicados_em: string | null
  resultados_publicados_em: string | null
  categorias: { categoria: string; trabalhos: TrabalhoApurado[] }[]
  grande_premio: TrabalhoApurado[]
  votos: { id: number; nome_projeto: string; categoria: string; votos: number }[]
  conflitos: { id: number; jurado: string; categoria: string; motivo: string | null }[]
  distincoes: { id: number; tipo: TipoDistincao; inscricao: number; nome_projeto: string; categoria: string }[]
  jurados: number
}

export interface Vencedores {
  edicao: number
  finalistas_publicados: boolean
  resultados_publicados: boolean
  distincoes: { tipo: TipoDistincao; id: number; nome_projeto: string; nome_completo: string | null; categoria: string }[]
}

export const ESCALA = ["Muito fraco", "Fraco", "Suficiente", "Bom", "Excelente"]

// 4.25 → "4,25"
export const formatMedia = (m: number | null | undefined) => (m == null ? "—" : m.toFixed(2).replace(".", ","))

// Média com pesos, ou null enquanto faltar alguma nota.
export function mediaPonderada(criterios: Criterio[], notas: (number | undefined)[]): number | null {
  if (criterios.some((_c, i) => !notas[i])) return null
  return criterios.reduce((s, c, i) => s + c.peso * (notas[i] as number), 0) / 100
}

export const avaliacaoDe = (painel: PainelJuri, trabalho: TrabalhoJuri, tipo: TipoAvaliacao) =>
  painel.avaliacoes.find(
    (a) => a.inscricao === trabalho.id && a.tipo === tipo && (!a.categoria || a.categoria === trabalho.categoria)
  )
