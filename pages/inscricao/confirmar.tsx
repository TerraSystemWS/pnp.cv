import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import AccountShell from "../../components/Conta/AccountShell"
import { fetcher } from "../../lib/api"
import { getTokenFromLocalCookie } from "../../lib/auth"
import { getLayoutProps } from "../../lib/layoutProps"

const api_link = process.env.NEXT_PUBLIC_STRAPI_URL

// Destino do link do email enviado ao submeter a candidatura (?token=...).
// A confirmação é um clique explícito (POST) — os scanners de links dos
// clientes de email só fazem GET e não confirmam sozinhos.
const ConfirmarCandidatura = ({ social, contato, navbar }: any) => {
  const router = useRouter()
  const token = typeof router.query.token === "string" ? router.query.token : ""
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const confirmar = async () => {
    setError(null)
    setSending(true)
    try {
      const res = await fetcher(`${api_link}/api/inscricoes/confirmar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      })
      // Com sessão, volta diretamente ao portal das candidaturas.
      if (getTokenFromLocalCookie()) {
        router.replace("/inscricao?confirmada=1")
        return
      }
      setDone(res?.data?.nome_projeto || "")
    } catch {
      setError("O link é inválido, já foi usado ou o prazo de confirmação terminou.")
    } finally {
      setSending(false)
    }
  }

  if (done !== null) {
    return (
      <AccountShell social={social} contato={contato} navbar={navbar} title="Candidatura confirmada">
        <div className="acc-alert acc-alert-ok">
          {done ? <>A candidatura <strong>{done}</strong> foi confirmada.</> : "A sua candidatura foi confirmada."}{" "}
          Falta só o pagamento da taxa de inscrição, se a sua categoria não for isenta: entre na sua conta para ver os
          dados bancários e enviar o comprovativo.
        </div>
        {/* Não abrir aqui o login: recarregaria esta página com o link já usado. */}
        <Link href="/inscricao/pagamento" className="acc-btn" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
          Entrar para tratar do pagamento →
        </Link>
      </AccountShell>
    )
  }

  return (
    <AccountShell
      social={social}
      contato={contato}
      navbar={navbar}
      title="Confirmar candidatura"
      subtitle="Último passo para concluir a sua candidatura."
    >
      {router.isReady && !token ? (
        <div className="acc-alert acc-alert-err">
          Link incompleto. Abra novamente o link do email ou peça um novo em{" "}
          <Link href="/inscricao" className="acc-link">As minhas candidaturas</Link>.
        </div>
      ) : (
        <>
          {error && <div className="acc-alert acc-alert-err">{error}</div>}
          {/* Declaração de Responsabilidade da ficha de inscrição do regulamento. */}
          <div className="acc-alert acc-alert-ok">
            Declaro que o trabalho submetido respeita as normas legais e éticas vigentes em Cabo Verde e aceito
            integralmente o <Link href="/regulamentos" className="acc-link">regulamento</Link> do Prémio Nacional
            de Publicidade PALMEIRA.
          </div>
          <button className="acc-btn" onClick={confirmar} disabled={sending || !token}>
            {sending ? "A confirmar…" : "Confirmo e quero participar"}
          </button>
        </>
      )}
    </AccountShell>
  )
}

export default ConfirmarCandidatura

export async function getServerSideProps() {
  return { props: await getLayoutProps() }
}
