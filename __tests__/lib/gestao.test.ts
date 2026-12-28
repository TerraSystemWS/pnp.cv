import { CandidaturaResumo, escudos, filtrar, totais } from "../../lib/gestao"
import { fimDoDia, formatPrazo, getEstado, rotuloEstado } from "../../lib/inscricaoStatus"
import { hasJuryAccess, isJurado, isResponsavel } from "../../lib/roles"

const c = (x: Partial<CandidaturaResumo>): CandidaturaResumo => ({
  id: 1, nome_projeto: "Água Viva", nome_completo: "Agência X", email: "x@t.cv", categoria: "RÁDIO",
  estado: "confirmada", pagamento: "pendente", valor: 10000, valor_pago: null, diferenca: 0,
  submetida_em: null, confirmada_em: "2027-01-05T00:00:00Z", createdAt: "", acoes: [], ...x,
})
const vazio = { texto: "", estado: "", pagamento: "", categoria: "" }

describe("gestão de candidaturas", () => {
  it("procura sem ligar a acentos nem maiúsculas", () => {
    expect(filtrar([c({}), c({ id: 2, nome_projeto: "Outro" })], { ...vazio, texto: "agua" }).map((x) => x.id)).toEqual([1])
  })

  it("combina filtros", () => {
    const lista = [c({}), c({ id: 2, pagamento: "pago" }), c({ id: 3, pagamento: "pago", categoria: "BRANDING" })]
    expect(filtrar(lista, { ...vazio, pagamento: "pago", categoria: "RÁDIO" }).map((x) => x.id)).toEqual([2])
  })

  it("só soma como por receber o que está confirmado e por pagar", () => {
    const t = totais([
      c({}),
      c({ pagamento: "em_verificacao", valor: 9500 }),
      c({ estado: "preparacao", confirmada_em: null }),
      c({ pagamento: "pago", valor_pago: 15000 }),
      c({ pagamento: "isento", valor: 0 }),
    ])
    expect(t.porReceber).toBe(19500)
    expect(t.recebido).toBe(15000)
    expect(t.porEstado).toEqual({ confirmada: 4, preparacao: 1 })
  })

  it("formata escudos", () => {
    expect(escudos(15000)).toBe("15.000$00")
    expect(escudos(-5000)).toBe("−5.000$00")
  })

  it("separa jurado de responsável", () => {
    expect([isJurado("jurado"), isResponsavel("jurado")]).toEqual([true, false])
    expect([isJurado("responsavel"), isResponsavel("responsavel")]).toEqual([false, true])
    expect(hasJuryAccess("authenticated")).toBe(false)
  })

  it("mostra o prazo no dia de Cabo Verde, qualquer que seja o fuso", () => {
    expect(formatPrazo(fimDoDia("2027-01-31T12:00:00Z").toISOString())).toBe("31 de janeiro")
  })

  it("mostra ao concorrente que há uma correção pedida até voltar a submeter", () => {
    const pedida = { correcao_pedida_em: "2027-01-10T00:00:00Z" }
    expect(getEstado(pedida)).toBe("correcao")
    expect(getEstado({ ...pedida, submetida_em: "2027-01-11T00:00:00Z" })).toBe("aguarda")
  })
})

describe("rotuloEstado", () => {
  it("mostra o pagamento só nas candidaturas confirmadas", () => {
    expect(rotuloEstado("confirmada", "pendente")).toBe("Falta o pagamento")
    expect(rotuloEstado("confirmada", "em_verificacao")).toBe("Pagamento em verificação")
    expect(rotuloEstado("confirmada", "pago")).toBe("Pago")
    expect(rotuloEstado("confirmada", "isento")).toBe("Confirmada")
    expect(rotuloEstado("confirmada")).toBe("Confirmada")
    expect(rotuloEstado("correcao", "pago")).toBe("Correção pedida")
  })
})
