import { soDocumentosPublicos } from "../../lib/edicoes"

describe("soDocumentosPublicos", () => {
  it("só deixa os documentos marcados como públicos", () => {
    const res = soDocumentosPublicos({
      data: [
        { id: 9, attributes: { N_Edicao: 8, documents: [
          { titulo: "A", publico: true },
          { titulo: "B", publico: false },
          { titulo: "C", publico: null },
        ] } },
        { id: 1, attributes: { N_Edicao: 1 } },
      ],
    })
    expect(res.data[0].attributes.documents.map((d: any) => d.titulo)).toEqual(["A"])
    expect(res.data[0].attributes.N_Edicao).toBe(8)
    expect(res.data[1].attributes.documents).toEqual([])
  })

  it("aguenta a API em baixo", () => {
    expect(soDocumentosPublicos(null)).toBeNull()
  })
})
