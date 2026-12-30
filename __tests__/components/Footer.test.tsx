import React from "react"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import toast from "react-hot-toast"
import Footer from "../../components/Footer"

jest.mock("react-hot-toast", () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
  Toaster: () => null,
}))

const responder = (status: number, corpo: unknown) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: async () => corpo,
  }) as any
}

const subscrever = () => {
  render(<Footer rsocial={[]} contato={null} />)
  fireEvent.change(screen.getByPlaceholderText("email@pnp.cv"), { target: { value: "Teste@Exemplo.cv" } })
  fireEvent.click(screen.getByText("Subscrever"))
}

describe("Newsletter no rodapé", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.NEXT_PUBLIC_STRAPI_URL = "https://api.exemplo"
  })

  it("envia para /api/newsletters e confirma", async () => {
    responder(200, { data: { id: 1 } })
    subscrever()
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    const [url, opcoes] = (global.fetch as jest.Mock).mock.calls[0]
    expect(url).toBe("https://api.exemplo/api/newsletters")
    expect(JSON.parse(opcoes.body)).toEqual({ data: { email: "teste@exemplo.cv" } })
  })

  it("trata um email repetido como já subscrito", async () => {
    responder(400, { error: { message: "This attribute must be unique" } })
    subscrever()
    await waitFor(() => expect(toast.success).toHaveBeenCalled())
    expect(toast.error).not.toHaveBeenCalled()
  })

  it("mostra erro quando o servidor recusa", async () => {
    responder(403, { error: { message: "Forbidden" } })
    subscrever()
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(toast.success).not.toHaveBeenCalled()
  })
})
