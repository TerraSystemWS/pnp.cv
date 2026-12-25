import { fetchAll } from "../../lib/fetchAll"

describe("fetchAll", () => {
  afterEach(() => jest.restoreAllMocks())

  it("junta todas as páginas", async () => {
    const paginas: Record<string, any[]> = { "1": [{ id: 1 }], "2": [{ id: 2 }], "3": [{ id: 3 }] }
    global.fetch = jest.fn(async (url: string) => {
      const page = new URL(url, "http://localhost").searchParams.get("pagination[page]") as string
      return { ok: true, json: async () => ({ data: paginas[page], meta: { pagination: { pageCount: 3 } } }) }
    }) as any
    const res = await fetchAll("/api/inscricoes", { populate: "*" })
    expect(res.data.map((d) => d.id)).toEqual([1, 2, 3])
    expect(global.fetch).toHaveBeenCalledTimes(3)
  })
})
