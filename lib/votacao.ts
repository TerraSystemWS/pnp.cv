import { fimDoDia, inicioDoDia } from "./inscricaoStatus"

export type EstadoVotacao = "por_abrir" | "aberta" | "encerrada"

interface EdicaoVotacao {
  votacao_inicio?: string | null
  votacao_fim?: string | null
}

// Mesma regra do Strapi (service inscricao.votacaoEstado): sem data de início
// não abre; sem data de fim fica aberta até à edição seguinte.
export function estadoVotacao(edicao?: EdicaoVotacao | null, agora: Date = new Date()): EstadoVotacao {
  if (!edicao?.votacao_inicio || inicioDoDia(edicao.votacao_inicio) > agora) return "por_abrir"
  if (edicao.votacao_fim && fimDoDia(edicao.votacao_fim) < agora) return "encerrada"
  return "aberta"
}

export function dataVotacao(value: string) {
  return new Date(value).toLocaleDateString("pt-PT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Atlantic/Cape_Verde",
  })
}
