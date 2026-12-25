import { estadoVotacao } from "../../lib/votacao"

describe("estadoVotacao", () => {
  const edicao = { votacao_inicio: "2027-02-01T12:00:00Z", votacao_fim: "2027-02-28T12:00:00Z" }

  it("não abre sem data de início", () => {
    expect(estadoVotacao({ votacao_inicio: null })).toBe("por_abrir")
    expect(estadoVotacao(null)).toBe("por_abrir")
  })

  it("abre à meia-noite de Cabo Verde (01:00 UTC) do dia de início", () => {
    expect(estadoVotacao(edicao, new Date("2027-02-01T00:59:59Z"))).toBe("por_abrir")
    expect(estadoVotacao(edicao, new Date("2027-02-01T01:00:00Z"))).toBe("aberta")
  })

  it("inclui o último dia inteiro e fecha depois", () => {
    expect(estadoVotacao(edicao, new Date("2027-03-01T00:59:00Z"))).toBe("aberta")
    expect(estadoVotacao(edicao, new Date("2027-03-01T01:00:00Z"))).toBe("encerrada")
  })

  it("sem data de fim fica aberta", () => {
    expect(estadoVotacao({ votacao_inicio: edicao.votacao_inicio }, new Date("2028-01-01T00:00:00Z"))).toBe("aberta")
  })
})
