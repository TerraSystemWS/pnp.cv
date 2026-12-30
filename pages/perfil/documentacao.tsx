import { useEffect, useMemo, useRef, useState } from "react"
import { GetServerSideProps } from "next"
import showdown from "showdown"
import GestaoShell from "../../components/Gestao/GestaoShell"
import { apiClient } from "../../lib/api"
import { getTokenFromServerCookie } from "../../lib/auth"
import { ATUALIZADA_EM, CAPITULOS } from "../../lib/documentacao"
import { getLayoutProps } from "../../lib/layoutProps"
import { isResponsavel } from "../../lib/roles"
import { BG_ALT, BORDER, GOLD, GOLD_DARK, INK, INK_SOFT } from "../../lib/theme"

interface Capitulo {
  slug: string
  grupo: string
  titulo: string
  html: string
}

// Sem acentos nem maiúsculas, para "votacao" encontrar "votação".
const simples = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

const Documentacao = ({ capitulos, atualizada }: { capitulos: Capitulo[]; atualizada: string }) => {
  const [atual, setAtual] = useState(capitulos[0].slug)
  const [procura, setProcura] = useState("")
  const topo = useRef<HTMLDivElement>(null)

  // O capítulo fica no endereço (#pagamentos), para se poder partilhar.
  useEffect(() => {
    const ler = () => {
      const slug = window.location.hash.slice(1)
      if (capitulos.some((c) => c.slug === slug)) setAtual(slug)
    }
    const mudar = () => {
      ler()
      topo.current?.scrollIntoView()
    }
    ler()
    window.addEventListener("hashchange", mudar)
    return () => window.removeEventListener("hashchange", mudar)
  }, [capitulos])

  const pesquisaveis = useMemo(
    () => capitulos.map((c) => ({ slug: c.slug, texto: simples(`${c.titulo} ${c.html.replace(/<[^>]+>/g, " ")}`) })),
    [capitulos]
  )
  const termos = simples(procura).split(/\s+/).filter(Boolean)
  const visiveis = capitulos.filter((_, i) => termos.every((t) => pesquisaveis[i].texto.includes(t)))
  const grupos = Array.from(new Set(capitulos.map((c) => c.grupo)))
  const indice = capitulos.findIndex((c) => c.slug === atual)
  const vizinhos = [capitulos[indice - 1], capitulos[indice + 1]]

  return (
    <>
      <style>{`
        .doc-indice { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem 1.5rem; margin-top: 1.25rem; }
        .doc-indice p { font-size: 0.78rem; font-weight: 700; color: ${GOLD_DARK}; margin: 0 0 0.35rem; }
        .doc-indice a { display: block; padding: 0.3rem 0.6rem; margin-left: -0.6rem; border-radius: 7px; font-size: 0.9rem; color: ${INK}; text-decoration: none; }
        .doc-indice a:hover { background: ${GOLD}18; }
        .doc-indice a[aria-current] { background: ${GOLD}; font-weight: 700; }
        .doc-print { scroll-margin-top: 90px; }
        .doc-cap { color: ${INK}; line-height: 1.7; font-size: 0.96rem; overflow-wrap: anywhere; }
        .doc-cap h2 { font-size: 1.45rem; font-weight: 700; margin: 0 0 1rem; }
        .doc-cap h3 { font-size: 1.08rem; font-weight: 700; color: ${GOLD_DARK}; margin: 1.75rem 0 0.6rem; }
        .doc-cap p { margin: 0 0 0.9rem; }
        .doc-cap ul, .doc-cap ol { margin: 0 0 1rem; padding-left: 1.4rem; }
        .doc-cap ul { list-style: disc; } .doc-cap ol { list-style: decimal; }
        .doc-cap li { margin-bottom: 0.3rem; }
        .doc-tabela { overflow-x: auto; margin: 0 0 1.1rem; }
        .doc-cap table { width: 100%; border-collapse: collapse; font-size: 0.9rem; overflow-wrap: normal; }
        .doc-cap th, .doc-cap td { border: 1px solid ${BORDER}; padding: 0.55rem 0.8rem; text-align: left; vertical-align: top; }
        .doc-cap th { background: ${BG_ALT}; }
        @media print {
          body * { visibility: hidden; }
          .doc-print, .doc-print * { visibility: visible; }
          .doc-print { position: absolute; left: 0; top: 0; width: 100%; }
          .doc-cap[hidden] { display: block !important; }
          .doc-cap { border: 0 !important; padding: 0 0 1.5rem !important; }
          .doc-cap h2, .doc-cap h3 { break-after: avoid; } .doc-cap tr { break-inside: avoid; }
        }
      `}</style>

      <div className="gs-card" style={{ marginBottom: "1.25rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 240px" }}>
            <label className="gs-label" htmlFor="doc-procura">Procurar na documentação</label>
            <input id="doc-procura" type="search" className="gs-input" value={procura} onChange={(e) => setProcura(e.target.value)} placeholder="Ex.: comprovativo" />
          </div>
          <button type="button" className="gs-btn gs-btn-ghost" onClick={() => window.print()}>Imprimir ou guardar em PDF</button>
        </div>
        <nav className="doc-indice" aria-label="Capítulos">
          {grupos.map((g) => {
            const lista = visiveis.filter((c) => c.grupo === g)
            return lista.length ? (
              <div key={g}>
                <p>{g}</p>
                {lista.map((c) => <a key={c.slug} href={`#${c.slug}`} aria-current={c.slug === atual ? "page" : undefined}>{c.titulo}</a>)}
              </div>
            ) : null
          })}
        </nav>
        {!visiveis.length && <p className="gs-soft" role="status" style={{ margin: 0 }}>Nenhum capítulo fala de “{procura}”.</p>}
      </div>

      <div className="doc-print" ref={topo}>
        {capitulos.map((c) => (
          <article key={c.slug} className="gs-card doc-cap" hidden={c.slug !== atual}>
            <h2>{c.titulo}</h2>
            <div dangerouslySetInnerHTML={{ __html: c.html }} />
          </article>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", marginTop: "1.25rem" }}>
        {vizinhos.map((c, i) => c ? <a key={c.slug} className="gs-link" href={`#${c.slug}`}>{i ? `${c.titulo} →` : `← ${c.titulo}`}</a> : <span key={i} />)}
      </div>
      <p style={{ color: INK_SOFT, fontSize: "0.84rem", marginTop: "1.5rem" }}>Atualizada a {atualizada}.</p>
    </>
  )
}

const PaginaDocumentacao = ({ social, contato, navbar, capitulos, atualizada }: any) => (
  <GestaoShell social={social} contato={contato} navbar={navbar} title="Documentação" subtitle="Como usar e gerir o sistema do PNP.">
    <Documentacao capitulos={capitulos} atualizada={atualizada} />
  </GestaoShell>
)

export default PaginaDocumentacao

// O papel é verificado aqui, e não só no browser: sem conta da EME, o texto
// não chega a sair do servidor.
export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const jwt = getTokenFromServerCookie(req)
  const papel = jwt
    ? await apiClient.getWithAuth("/api/users/me?populate=role", jwt).then((u: any) => u.role?.type).catch(() => null)
    : null
  if (!isResponsavel(papel)) return { redirect: { destination: jwt ? "/perfil" : "/", permanent: false } }

  const conversor = new showdown.Converter({ tables: true, literalMidWordUnderscores: true })
  const capitulos = CAPITULOS.map(({ texto, ...c }) => ({
    ...c,
    html: conversor.makeHtml(texto.trim()).replace(/<table>/g, '<div class="doc-tabela"><table>').replace(/<\/table>/g, "</table></div>"),
  }))
  return { props: { ...(await getLayoutProps()), capitulos, atualizada: ATUALIZADA_EM } }
}
