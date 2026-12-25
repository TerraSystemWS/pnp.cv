import { descreverAcao } from "../../lib/gestao"
import { Criterio, PainelJuri, avaliacaoDe, formatMedia, mediaPonderada } from "../../lib/juri"

const criterios: Criterio[] = [
  { nome: "Criatividade e Originalidade", peso: 30, desempate: true },
  { nome: "Impacto Emocional", peso: 20, desempate: false },
  { nome: "Qualidade Técnica", peso: 30, desempate: false },
  { nome: "Pertinência Estratégica", peso: 20, desempate: false },
]

describe("júri", () => {
  it("aplica os pesos do regulamento", () => {
    expect(mediaPonderada(criterios, [5, 3, 4, 2])).toBe(3.7)
    expect(formatMedia(3.7)).toBe("3,70")
  })

  it("não dá média enquanto faltar uma nota", () => {
    expect(mediaPonderada(criterios, [5, undefined, 4, 2])).toBeNull()
    expect(mediaPonderada(criterios, [])).toBeNull()
  })

  it("separa a nota da categoria da do Grande Prémio", () => {
    const t = { id: 1, nome_projeto: "A", categoria: "RÁDIO", criterios }
    const a = { inscricao: 1, tipo: "categoria" as const, categoria: "RÁDIO", criterios: null, media: 4, notas: null, comentario: null }
    const painel = { avaliacoes: [a] } as unknown as PainelJuri
    expect(avaliacaoDe(painel, t, "categoria")).toBe(a)
    expect(avaliacaoDe(painel, t, "grande_premio")).toBeUndefined()
    expect(avaliacaoDe(painel, { ...t, categoria: "BRANDING" }, "categoria")).toBeUndefined()
  })

  it("descreve as distinções no histórico", () => {
    expect(descreverAcao("atribuir-vencedor")).toBe("Atribuiu: Vencedor")
    expect(descreverAcao("retirar-aceitacao")).toBe("Retirou a aceitação")
  })
})
