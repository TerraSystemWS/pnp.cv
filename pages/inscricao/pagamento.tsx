import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import AccountShell from "../../components/Conta/AccountShell"
import { apiClient, ApiError, getStrapiURL } from "../../lib/api"
import { getTokenFromLocalCookie, openLogin } from "../../lib/auth"
import { useFetchUser } from "../../lib/authContext"
import { uploadInChunks } from "../../lib/chunkedUpload"
import { escudos } from "../../lib/gestao"
import { AVISO_VALIDADE, EstadoPagamento } from "../../lib/inscricaoStatus"
import { getLayoutProps } from "../../lib/layoutProps"
import { BORDER, GOLD_DARK, INK, INK_SOFT } from "../../lib/theme"

interface Pagamento {
  edicao: number | null
  referencia: string | null
  candidaturas: {
    id: number
    nome_projeto: string | null
    categoria: string | null
    taxa: number | null
    estado: EstadoPagamento
    motivo?: string | null
  }[]
  subtotal: number
  percentagem: number
  desconto: number
  total: number
  conta: Partial<Record<"titular" | "banco" | "conta" | "nib" | "iban" | "swift" | "instrucoes", string | null>> | null
}

const ESTADO: Record<EstadoPagamento, string> = {
  pendente: "Por pagar",
  em_verificacao: "Em verificação",
  pago: "Pago",
  isento: "Isento",
}

const CONTA_CAMPOS = [
  ["titular", "Titular"],
  ["banco", "Banco"],
  ["conta", "N.º de conta"],
  ["nib", "NIB"],
  ["iban", "IBAN"],
  ["swift", "SWIFT / BIC"],
] as const

const TIPOS_ACEITES = ["application/pdf", "image/png", "image/jpeg"]
const MAX_BYTES = 10 * 1024 * 1024

const Linha = ({ label, value, forte }: { label: string; value: string; forte?: boolean }) => (
  <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.6rem 0", borderBottom: `1px solid ${BORDER}`, fontSize: "0.95rem" }}>
    <span style={{ color: INK_SOFT }}>{label}</span>
    <span style={{ color: INK, fontWeight: forte ? 700 : 600, textAlign: "right", overflowWrap: "anywhere" }}>{value}</span>
  </div>
)

const Titulo = ({ children }: { children: React.ReactNode }) => (
  <h2 style={{ fontSize: "1.05rem", fontWeight: 700, color: GOLD_DARK, margin: "1.75rem 0 0.5rem" }}>{children}</h2>
)

const PagamentoPage = ({ social, contato, navbar }: any) => {
  const { user, loading } = useFetchUser()
  const [dados, setDados] = useState<Pagamento | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [progresso, setProgresso] = useState<number | null>(null)
  const [enviado, setEnviado] = useState(false)

  const carregar = useCallback(async () => {
    const jwt = getTokenFromLocalCookie()
    if (!jwt) return
    try {
      const res = await apiClient.getWithAuth("/api/inscricoes/mine/pagamento", jwt)
      setDados(res.data)
    } catch (err) {
      console.error("Erro ao carregar pagamento:", err)
      setErro("Não foi possível carregar os dados do pagamento. Tente novamente.")
    }
  }, [])

  useEffect(() => {
    if (!loading && user) carregar()
  }, [user, loading, carregar])

  const enviar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // permite escolher o mesmo ficheiro outra vez
    const jwt = getTokenFromLocalCookie()
    if (!file || !jwt) return
    setErro(null)
    if (!TIPOS_ACEITES.includes(file.type)) return setErro("O comprovativo tem de ser PDF, PNG ou JPG.")
    if (file.size > MAX_BYTES) return setErro("O comprovativo não pode ter mais de 10 MB.")

    setProgresso(0)
    try {
      const [fileId] = await uploadInChunks(getStrapiURL(), jwt, file, setProgresso)
      await apiClient.post("/api/inscricoes/mine/pagamento/comprovativo", { fileId }, jwt)
      setEnviado(true)
      await carregar()
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Não foi possível enviar o comprovativo. Tente novamente.")
    } finally {
      setProgresso(null)
    }
  }

  const candidaturas = dados?.candidaturas ?? []
  const porPagar = candidaturas.filter((c) => c.estado === "pendente")
  const semTaxa = porPagar.some((c) => c.taxa === null)
  const conta = dados?.conta
  const temConta = !!(conta?.nib || conta?.iban || conta?.conta)

  return (
    <AccountShell
      social={social}
      contato={contato}
      navbar={navbar}
      title="Pagamento"
      subtitle="Taxa de inscrição, por transferência bancária."
    >
      {erro && <div className="acc-alert acc-alert-err" role="alert">{erro}</div>}
      {enviado && (
        <div className="acc-alert acc-alert-ok" role="status">
          ✓ Comprovativo recebido. A organização vai verificar a transferência e atualizar o estado aqui.
        </div>
      )}

      {loading ? null : !user ? (
        <button type="button" className="acc-btn" onClick={openLogin}>Entrar para ver o pagamento</button>
      ) : !dados ? (
        !erro && <p className="acc-sub">A carregar…</p>
      ) : candidaturas.length === 0 ? (
        <div className="acc-alert acc-alert-ok">
          Ainda não tem candidaturas confirmadas. O pagamento faz-se depois de submeter a candidatura e de a
          confirmar no email.
        </div>
      ) : (
        <>
          {porPagar.length > 0 && <p className="acc-sub">{AVISO_VALIDADE}</p>}
          <Titulo>As suas candidaturas</Titulo>
          {candidaturas.map((c) => (
            <div key={c.id} style={{ padding: "0.7rem 0", borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", fontWeight: 700, color: INK }}>
                <span>{c.nome_projeto || "Sem título"}</span>
                <span style={{ whiteSpace: "nowrap" }}>{c.taxa === null ? "A confirmar" : escudos(c.taxa)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", fontSize: "0.85rem", color: INK_SOFT }}>
                <span>{c.categoria}</span>
                <span style={{ whiteSpace: "nowrap" }}>{ESTADO[c.estado]}</span>
              </div>
              {c.motivo && (
                <p style={{ fontSize: "0.88rem", color: "#a93226", margin: "0.4rem 0 0", overflowWrap: "anywhere" }}>
                  Comprovativo recusado: {c.motivo}
                </p>
              )}
            </div>
          ))}

          {porPagar.length > 0 && (
            <>
              <Titulo>A transferir</Titulo>
              {dados.desconto > 0 && (
                <>
                  <Linha label="Subtotal" value={escudos(dados.subtotal)} />
                  <Linha label={`Desconto (${dados.percentagem}%)`} value={`− ${escudos(dados.desconto)}`} />
                </>
              )}
              <Linha label="Total (IVA incluído)" value={escudos(dados.total)} forte />
              {semTaxa && (
                <p style={{ fontSize: "0.85rem", color: "#c0392b", margin: "0.6rem 0 0" }}>
                  Há candidaturas com a taxa por confirmar. Contacte a organização antes de transferir.
                </p>
              )}

              <Titulo>Dados bancários</Titulo>
              {temConta ? (
                <>
                  {CONTA_CAMPOS.map(([key, label]) => conta?.[key] ? <Linha key={key} label={label} value={conta[key] as string} /> : null)}
                  <Linha label="Descritivo da transferência" value={dados.referencia ?? ""} forte />
                  {conta?.instrucoes && (
                    <p style={{ fontSize: "0.9rem", color: INK_SOFT, lineHeight: 1.6, whiteSpace: "pre-line" }}>{conta.instrucoes}</p>
                  )}

                  <Titulo>Enviar comprovativo</Titulo>
                  <p style={{ fontSize: "0.9rem", color: INK_SOFT, lineHeight: 1.6, margin: "0 0 1rem" }}>
                    Faça uma única transferência com o total e envie o comprovativo (PDF, PNG ou JPG, até 10 MB).
                  </p>
                  <label className="acc-label" htmlFor="comprovativo">Comprovativo da transferência</label>
                  <input
                    id="comprovativo"
                    type="file"
                    className="acc-input"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={enviar}
                    disabled={progresso !== null || semTaxa}
                  />
                  {progresso !== null && <p role="status" style={{ fontSize: "0.9rem", color: INK_SOFT }}>A enviar… {progresso}%</p>}
                </>
              ) : (
                <div className="acc-alert acc-alert-ok">
                  Os dados bancários serão publicados aqui em breve. Se precisar deles já,{" "}
                  <Link href="/contatos" className="acc-link">contacte a organização</Link>.
                </div>
              )}
            </>
          )}
        </>
      )}

      <p className="acc-foot"><Link href="/inscricao" className="acc-link">← As minhas candidaturas</Link></p>
    </AccountShell>
  )
}

export default PagamentoPage

export async function getServerSideProps() {
  return { props: await getLayoutProps() }
}
