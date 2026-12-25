import Head from "next/head"
import { useRouter } from "next/router"
import { ReactNode, useEffect } from "react"
import Layout from "../Layout"
import UserProfileCard from "../custom/sidemenu"
import { useFetchUser } from "../../lib/authContext"
import { isResponsavel } from "../../lib/roles"
import { GOLD, GOLD_DARK, INK, INK_SOFT, BG, BG_ALT, CARD, BORDER, FONT, FONT_IMPORT } from "../../lib/theme"

interface Props {
  social: any
  contato: any
  navbar: any
  title: string
  subtitle?: string
  acesso?: (role?: string | null) => boolean
  children: ReactNode
}

// Moldura das páginas da área reservada: por omissão só para o papel
// "responsavel" (EME); `acesso` muda a regra. O conteúdo só é montado depois de confirmado o papel.
export default function GestaoShell({ social, contato, navbar, title, subtitle, acesso = isResponsavel, children }: Props) {
  const { user, role, loading } = useFetchUser()
  const router = useRouter()
  const permitido = !loading && !!user && acesso(role)

  useEffect(() => {
    if (loading) return
    if (!user) router.push("/")
    else if (!acesso(role)) router.push("/perfil")
  }, [user, role, loading, router, acesso])

  if (!permitido) return null

  return (
    <Layout rsocial={social} contato={contato} navbar={navbar} user={user}>
      <Head>
        <title>{`${title} — Prémio Nacional De Publicidade`}</title>
        <meta name="robots" content="noindex" />
      </Head>
      <style>{`
        ${FONT_IMPORT}
        .gs-card { background: ${CARD}; border: 1px solid ${BORDER}; border-radius: 14px; padding: 1.25rem 1.5rem; }
        .gs-h2 { font-size: 1.05rem; font-weight: 700; color: ${GOLD_DARK}; margin: 0 0 0.75rem; }
        .gs-label { display: block; font-size: 0.8rem; font-weight: 600; color: ${INK}; margin-bottom: 5px; }
        .gs-input { width: 100%; box-sizing: border-box; background: ${BG}; border: 1px solid ${BORDER}; border-radius: 9px; padding: 9px 12px; font-size: 0.9rem; font-family: ${FONT}; color: ${INK}; }
        .gs-input:focus { outline: 2px solid ${GOLD}; outline-offset: 1px; }
        .gs-btn { background: ${GOLD}; border: 1px solid ${GOLD}; border-radius: 9px; padding: 10px 18px; font-family: ${FONT}; font-size: 0.9rem; font-weight: 700; color: ${INK}; cursor: pointer; }
        .gs-btn-ghost { background: transparent; border-color: ${BORDER}; }
        .gs-btn-perigo { background: transparent; border-color: #c0392b77; color: #a93226; }
        .gs-btn:disabled { opacity: 0.55; cursor: default; }
        .gs-badge { display: inline-block; font-size: 0.78rem; font-weight: 700; color: ${INK}; border: 1px solid ${BORDER}; border-radius: 100px; padding: 3px 11px; background: ${BG_ALT}; white-space: nowrap; }
        .gs-badge-ok { background: ${GOLD}22; border-color: ${GOLD}; }
        .gs-badge-alerta { background: #fdf3e1; border-color: #d9a441; }
        .gs-erro { background: #fdecea; border: 1px solid #f5c6c0; color: #8e2a1f; border-radius: 10px; padding: 0.9rem 1.1rem; }
        .gs-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; color: ${INK}; }
        .gs-table th { text-align: left; font-size: 0.78rem; color: ${GOLD_DARK}; background: ${BG_ALT}; }
        .gs-table th, .gs-table td { padding: 0.75rem 0.9rem; border-bottom: 1px solid ${BORDER}; vertical-align: top; }
        .gs-link { color: ${INK}; font-weight: 700; text-decoration: underline; text-decoration-color: ${GOLD}; text-underline-offset: 3px; }
        .gs-soft { color: ${INK_SOFT}; font-size: 0.84rem; }
      `}</style>

      <div style={{ background: BG_ALT, padding: "6rem 2rem 2.5rem", textAlign: "center", borderBottom: `1px solid ${BORDER}`, fontFamily: FONT }}>
        <h1 style={{ fontSize: "clamp(1.8rem,4.5vw,2.8rem)", fontWeight: 700, color: INK, margin: 0, overflowWrap: "anywhere" }}>{title}</h1>
        {subtitle && <p style={{ fontSize: "1rem", color: INK_SOFT, margin: "0.75rem 0 0" }}>{subtitle}</p>}
      </div>
      <div style={{ background: BG, padding: "2.5rem 1.25rem 6rem", fontFamily: FONT }}>
        <div className="grid grid-cols-4 md:grid-cols-12 gap-6" style={{ maxWidth: "1300px", margin: "0 auto" }}>
          <UserProfileCard user={user} role={role} />
          <div className="col-span-4 md:col-span-9" style={{ minWidth: 0 }}>{children}</div>
        </div>
      </div>
    </Layout>
  )
}
