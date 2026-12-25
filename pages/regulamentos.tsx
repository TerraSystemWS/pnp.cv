import Layout from "../components/Layout"
import { fetcher } from "../lib/api"
import { parseNavbar } from "../lib/parseNavbar"
import showdown from "showdown"
import Head from "next/head"
import { useFetchUser } from "../lib/authContext"
import qs from "qs"
import { useState } from "react"
import EdicaoPicker from "../components/custom/EdicaoPicker"
import { getEdicoesDisponiveis, resolveEdicaoSelecionada } from "../lib/edicoes"
import { GOLD, GOLD_DARK, INK, INK_SOFT, BG, BG_ALT, CARD, BORDER, FONT, FONT_IMPORT } from "../lib/theme"

const api_link = process.env.NEXT_PUBLIC_STRAPI_URL

const Regulamentos = ({ social, contato, edicao, navbar, edicoesDisponiveis, edicaoSelecionada }: any) => {
  const { user } = useFetchUser()
  const [activeTab, setActiveTab] = useState<"regulamentos" | "categorias">("regulamentos")

  const converter = new showdown.Converter()
  // O CKEditor já guarda HTML; passar HTML pelo showdown estraga a formatação
  // (linhas indentadas viram <code>, etc.). Só converte conteúdo antigo em markdown.
  const toHtml = (value: unknown) => {
    if (typeof value !== "string") return ""
    return /<\/?[a-z][\s\S]*>/i.test(value) ? value : converter.makeHtml(value)
  }

  const RegulamentosData = (edicao?.attributes?.regulamentos ?? []).map(
    (r: any, i: number) => ({
      id: i,
      titulo: r.titulo,
      html: toHtml(r.descricao),
    })
  )

  const CategoriaData = (edicao?.attributes?.categoria ?? []).map(
    (c: any, i: number) => ({
      id: i,
      titulo: c.titulo,
      slug: c.titulo.replace(/ /g, "_"),
      html: toHtml(c.descricao),
    })
  )

  const edicaoNum = edicao?.attributes?.N_Edicao ?? ""

  return (
    <Layout rsocial={social} contato={contato} navbar={navbar} user={user}>
      <Head>
        <title>Regulamento - Prémio Nacional De Publicidade</title>
        <meta name="description" content="Regulamento do Prémio Nacional de Publicidade" />
      </Head>

      <style dangerouslySetInnerHTML={{ __html: `
        ${FONT_IMPORT}
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }

        .reg-content h1,.reg-content h2,.reg-content h3,.reg-content h4 {
          font-family: ${FONT};
          color: ${INK};
          font-weight: 700;
          margin: 1.75rem 0 1rem;
        }
        .reg-content h1 { font-size: 1.6rem; }
        .reg-content h2 { font-size: 1.35rem; }
        .reg-content h3 { font-size: 1.1rem; color: ${GOLD_DARK}; }
        .reg-content h4 { font-size: 1rem; }
        .reg-content p  { font-family: ${FONT}; font-size: 0.98rem; line-height: 1.8; color: ${INK_SOFT}; margin-bottom: 1rem; }
        .reg-content ul,.reg-content ol { padding-left: 1.5rem; margin-bottom: 1rem; }
        .reg-content ul { list-style: disc; }
        .reg-content ol { list-style: decimal; }
        .reg-content ul ul { list-style: circle; }
        .reg-content ul ul ul { list-style: square; }
        .reg-content ol ol { list-style: lower-alpha; }
        .reg-content ol ol ol { list-style: lower-roman; }
        .reg-content ul ul,.reg-content ol ol,.reg-content ul ol,.reg-content ol ul { margin: 0.25rem 0 0.25rem; }
        .reg-content li { font-family: ${FONT}; font-size: 0.96rem; line-height: 1.7; color: ${INK_SOFT}; margin-bottom: 0.25rem; }
        .reg-content li::marker { color: ${GOLD_DARK}; }
        .reg-content li > p { margin-bottom: 0.25rem; }
        .reg-content strong,.reg-content b { color: ${INK}; font-weight: 700; }
        .reg-content em,.reg-content i { font-style: italic; }
        .reg-content u { text-decoration: underline; }
        .reg-content s { text-decoration: line-through; }
        .reg-content sub { vertical-align: sub; font-size: 0.75em; }
        .reg-content sup { vertical-align: super; font-size: 0.75em; }
        .reg-content code { font-family: ui-monospace, monospace; font-size: 0.9em; background: ${BG_ALT}; padding: 0.1rem 0.35rem; border-radius: 4px; }
        .reg-content a { color: ${GOLD_DARK}; text-decoration: underline; }
        .reg-content hr { border: none; border-top: 1px solid ${BORDER}; margin: 2rem 0; }
        .reg-content blockquote { border-left: 3px solid ${GOLD}; padding: 0.25rem 0 0.25rem 1rem; margin: 1.25rem 0; font-style: italic; }
        .reg-content figure { margin: 1.25rem 0; }
        .reg-content img { max-width: 100%; height: auto; border-radius: 8px; }
        .reg-content figure.image { display: table; margin: 1.25rem auto; }
        .reg-content figure.image-style-side,.reg-content .image-style-align-right { float: right; margin-left: 1.25rem; max-width: 50%; }
        .reg-content .image-style-align-left { float: left; margin-right: 1.25rem; max-width: 50%; }
        .reg-content figcaption { font-family: ${FONT}; font-size: 0.85rem; color: ${INK_SOFT}; text-align: center; margin-top: 0.4rem; }
        .reg-content figure.table { overflow-x: auto; display: block; }
        .reg-content table { width: 100%; border-collapse: collapse; margin: 1.25rem 0; font-family: ${FONT}; font-size: 0.94rem; }
        .reg-content th,.reg-content td { border: 1px solid ${BORDER}; padding: 0.6rem 0.8rem; text-align: left; vertical-align: top; color: ${INK_SOFT}; }
        .reg-content th { background: ${BG_ALT}; color: ${INK}; font-weight: 700; }
        .reg-content .text-tiny { font-size: 0.7em; }
        .reg-content .text-small { font-size: 0.85em; }
        .reg-content .text-big { font-size: 1.4em; }
        .reg-content .text-huge { font-size: 1.8em; }
        .reg-content .marker-yellow { background: #fdfd77; }
        .reg-content .marker-green { background: #62f962; }
        .reg-content .marker-pink { background: #fc7899; }
        .reg-content .marker-blue { background: #72ccfd; }
        .reg-content .pen-red { color: #e71313; background: transparent; }
        .reg-content .pen-green { color: #128a00; background: transparent; }
        .reg-content .todo-list { list-style: none; padding-left: 0.5rem; }
        .reg-content .todo-list input[type=checkbox] { margin-right: 0.5rem; }
        .reg-content::after { content: ""; display: block; clear: both; }
      ` }} />

      {/* ── Hero ── */}
      <div style={{ background: BG, paddingTop: "6rem", paddingBottom: "3rem", textAlign: "center" }}>
        <p style={{ fontFamily: FONT, fontSize: "0.88rem", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 700, color: GOLD_DARK, marginBottom: "1rem", animation: "fadeUp 0.6s ease both" }}>Prémio Nacional de Publicidade</p>
        <h1 style={{ fontFamily: FONT, fontSize: "clamp(2.42rem,6vw,3.74rem)", fontWeight: 700, color: INK, margin: 0, animation: "fadeUp 0.7s ease 0.1s both" }}>Regulamento</h1>
        {edicaoNum && <p style={{ fontFamily: FONT, fontSize: "1.045rem", color: INK_SOFT, marginTop: "0.8rem", animation: "fadeUp 0.8s ease 0.2s both" }}>{edicaoNum}ª Edição</p>}
      </div>

      <EdicaoPicker edicoes={edicoesDisponiveis} selecionada={edicaoSelecionada} basePath="/regulamentos" />

      {/* ── Tab selector ── */}
      <div style={{ background: BG, borderBottom: `1px solid ${BORDER}`, position: "sticky", top: "68px", zIndex: 10 }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 2rem", display: "flex", gap: "0" }}>
          {(["regulamentos", "categorias"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                fontFamily: FONT,
                fontSize: "0.99rem",
                fontWeight: 700,
                padding: "1rem 1.5rem",
                background: "transparent",
                border: "none",
                borderBottom: activeTab === tab ? `3px solid ${GOLD}` : "3px solid transparent",
                color: activeTab === tab ? INK : INK_SOFT,
                cursor: "pointer",
                transition: "color 0.2s, border-color 0.2s",
              }}
            >
              {tab === "regulamentos" ? "Regulamentos" : "Categorias"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{ background: BG, minHeight: "60vh", padding: "3.5rem 2rem 5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>

          {/* Regulamentos tab */}
          {activeTab === "regulamentos" && RegulamentosData.map((r: any) => (
            <div key={r.id}>
              {r.titulo && (
                <h2 style={{ fontFamily: FONT, fontSize: "1.54rem", fontWeight: 700, color: INK, marginBottom: "1.5rem", borderLeft: `3px solid ${GOLD}`, paddingLeft: "1rem" }}>
                  {r.titulo}
                </h2>
              )}
              <div className="reg-content" dangerouslySetInnerHTML={{ __html: r.html }} />
            </div>
          ))}

          {/* Categorias tab */}
          {activeTab === "categorias" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: "1.5rem" }}>
              {CategoriaData.map((cat: any) => (
                <div key={cat.id} id={cat.slug} style={{ background: CARD, border: `1px solid ${BORDER}`, borderRadius: "16px", padding: "2rem", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: GOLD }} />
                  <h2 style={{ fontFamily: FONT, fontSize: "1.375rem", fontWeight: 700, color: INK, marginBottom: "1.1rem" }}>
                    {cat.titulo}
                  </h2>
                  <div className="reg-content" dangerouslySetInnerHTML={{ __html: cat.html }} />
                </div>
              ))}
            </div>
          )}

          {!edicao && (
            <p style={{ fontFamily: FONT, color: INK_SOFT, textAlign: "center", fontSize: "1.045rem" }}>
              Sem dados de regulamento disponíveis.
            </p>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default Regulamentos

export async function getServerSideProps({ query: routerQuery }: any) {
  try {
    const edicoesDisponiveis = await getEdicoesDisponiveis()
    const edicaoSelecionada = resolveEdicaoSelecionada(routerQuery.edicao, edicoesDisponiveis)

    const query = qs.stringify(
      { filters: { N_Edicao: { $eq: edicaoSelecionada } }, populate: "deep" },
      { encodeValuesOnly: true }
    )

    const results = await Promise.allSettled([
      fetcher(`${api_link}/api/contato`),
      fetcher(`${api_link}/api/edicoes?${query}`),
      fetcher(`${api_link}/api/menus?populate=deep`),
    ])
    const [contato, edicaoResponse, menus] = results.map((r: any) => {
      if (r.status === "fulfilled") return r.value
      console.error("Endpoint failed:", r.reason)
      return null
    })

    return {
      props: {
        social: parseNavbar(menus, "redes-social"),
        contato: contato ?? null,
        edicao: edicaoResponse?.data?.[0] ?? null,
        navbar: parseNavbar(menus, "menus"),
        edicoesDisponiveis,
        edicaoSelecionada,
      },
    }
  } catch (error) {
    console.error("Error fetching regulamentos data:", error)
    return { props: { social: [], contato: null, edicao: null, navbar: [], edicoesDisponiveis: [], edicaoSelecionada: null } }
  }
}
