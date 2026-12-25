import { formatData, resumoHtml } from "../../lib/utils"

describe("notícias", () => {
  it("resume o texto sem etiquetas nem palavras cortadas", () => {
    expect(resumoHtml("<p>Olá&nbsp;<b>mundo</b></p>")).toBe("Olá mundo")
    expect(resumoHtml("<p>uma frase comprida</p>", 12)).toBe("uma frase…")
    expect(resumoHtml(null)).toBe("")
  })

  it("mostra a data no dia de Cabo Verde", () => {
    expect(formatData("2026-12-20T00:30:00Z")).toBe("19 de dezembro de 2026")
  })
})
