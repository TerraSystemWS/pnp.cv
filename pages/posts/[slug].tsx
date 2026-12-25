import Head from "next/head"
import Link from "next/link"
import Layout from "../../components/Layout"
import { fetcher, ApiError } from "../../lib/api"
import { useFetchUser } from "../../lib/authContext"
import { getLayoutProps } from "../../lib/layoutProps"
import { formatData, getStrapiMedia, resumoHtml } from "../../lib/utils"
import { GOLD, GOLD_DARK, INK, INK_SOFT, BG, BG_ALT, CARD, BORDER, FONT } from "../../lib/theme"

const api_link = process.env.NEXT_PUBLIC_STRAPI_URL

const PostDetail = ({ social, contato, navbar, post, anterior, seguinte }: any) => {
  const { user } = useFetchUser()
  const { Titulo, subtitulo, publishedAt, capa, descricao } = post.attributes
  const imagem = getStrapiMedia(capa?.data?.attributes?.url ?? null)
  const resumo = subtitulo || resumoHtml(descricao, 155)

  return (
    <Layout rsocial={social} contato={contato} navbar={navbar} user={user}>
      <Head>
        <title>{`${Titulo} — Prémio Nacional De Publicidade`}</title>
        <meta name="description" content={resumo} />
        <meta property="og:title" content={Titulo} />
        <meta property="og:type" content="article" />
        {imagem && <meta property="og:image" content={imagem} />}
      </Head>
      <style>{`
        .pd-texto { font-size: 1.08rem; line-height: 1.75; color: ${INK}; overflow-wrap: anywhere; }
        .pd-texto p, .pd-texto ul, .pd-texto ol, .pd-texto blockquote, .pd-texto figure { margin: 0 0 1.2rem; }
        .pd-texto ul { list-style: disc; padding-left: 1.4rem; }
        .pd-texto ol { list-style: decimal; padding-left: 1.4rem; }
        .pd-texto h2, .pd-texto h3, .pd-texto h4 { font-weight: 700; line-height: 1.3; margin: 2rem 0 0.75rem; }
        .pd-texto h2 { font-size: 1.5rem; }
        .pd-texto h3 { font-size: 1.25rem; }
        .pd-texto a { color: ${GOLD_DARK}; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
        .pd-texto img { max-width: 100%; height: auto; border-radius: 12px; }
        .pd-texto blockquote { padding: 1rem 1.25rem; background: ${BG_ALT}; border-radius: 10px; }
        .pd-nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 1rem; margin-top: 3rem; }
        .pd-nav a { display: block; background: ${CARD}; border: 1px solid ${BORDER}; border-radius: 14px; padding: 1.1rem 1.35rem; color: ${INK}; font-weight: 700; text-decoration: none; }
        .pd-nav a:hover { border-color: ${GOLD}; }
        .pd-nav span { display: block; font-size: 0.84rem; color: ${INK_SOFT}; font-weight: 600; margin-bottom: 0.25rem; }
      `}</style>

      <article style={{ fontFamily: FONT, color: INK }}>
        <header style={{ background: BG_ALT, padding: "6rem 1.5rem 3rem", borderBottom: `1px solid ${BORDER}` }}>
          <div style={{ maxWidth: "760px", margin: "0 auto" }}>
            <Link href="/posts" style={{ color: INK_SOFT, fontWeight: 700, textDecoration: "none" }}>← Notícias</Link>
            <h1 style={{ fontSize: "clamp(1.9rem,5vw,3rem)", fontWeight: 700, lineHeight: 1.2, margin: "1rem 0 0.75rem", overflowWrap: "anywhere" }}>{Titulo}</h1>
            {subtitulo && <p style={{ fontSize: "1.15rem", color: INK_SOFT, margin: "0 0 0.75rem", lineHeight: 1.5 }}>{subtitulo}</p>}
            <time dateTime={publishedAt} style={{ color: GOLD_DARK, fontWeight: 700, fontSize: "0.95rem" }}>{formatData(publishedAt)}</time>
          </div>
        </header>
        <div style={{ background: BG, padding: "2.5rem 1.5rem 6rem" }}>
          <div style={{ maxWidth: "760px", margin: "0 auto" }}>
            {imagem && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imagem} alt="" style={{ display: "block", width: "100%", height: "auto", borderRadius: "14px", marginBottom: "2rem" }} />
            )}
            <div className="pd-texto" dangerouslySetInnerHTML={{ __html: descricao ?? "" }} />
            {(anterior || seguinte) && (
              <nav className="pd-nav" aria-label="Outras notícias">
                {anterior && <Link href={`/posts/${anterior.id}`}><span>← Notícia anterior</span>{anterior.titulo}</Link>}
                {seguinte && <Link href={`/posts/${seguinte.id}`}><span>Notícia seguinte →</span>{seguinte.titulo}</Link>}
              </nav>
            )}
          </div>
        </div>
      </article>
    </Layout>
  )
}

export default PostDetail

// A notícia publicada imediatamente antes ou depois desta.
const vizinha = async (data: string, op: "$lt" | "$gt") => {
  try {
    const ordem = op === "$lt" ? "desc" : "asc"
    const res = await fetcher(
      `${api_link}/api/noticias?filters[publishedAt][${op}]=${encodeURIComponent(data)}&sort[0]=publishedAt:${ordem}&pagination[pageSize]=1&fields[0]=Titulo`
    )
    const n = res.data?.[0]
    return n ? { id: n.id, titulo: n.attributes.Titulo } : null
  } catch (err) {
    console.error("Erro ao carregar notícia vizinha:", err)
    return null
  }
}

export async function getServerSideProps({ params }: { params: { slug: string } }) {
  if (!/^\d+$/.test(params.slug)) return { notFound: true }
  let post
  try {
    post = (await fetcher(`${api_link}/api/noticias/${params.slug}?populate[0]=capa`)).data
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return { notFound: true }
    throw err
  }
  const data = post.attributes.publishedAt
  const [layout, anterior, seguinte] = await Promise.all([getLayoutProps(), vizinha(data, "$lt"), vizinha(data, "$gt")])
  return { props: { ...layout, post, anterior, seguinte } }
}
