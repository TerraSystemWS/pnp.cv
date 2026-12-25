import Head from "next/head"
import Link from "next/link"
import Layout from "../components/Layout"
import EdicaoPicker from "../components/custom/EdicaoPicker"
import { apiClient } from "../lib/api"
import { useFetchUser } from "../lib/authContext"
import { getEdicoesDisponiveis, resolveEdicaoSelecionada } from "../lib/edicoes"
import { DISTINCAO, TipoDistincao, Vencedores } from "../lib/juri"
import { getLayoutProps } from "../lib/layoutProps"
import { GOLD, GOLD_DARK, INK, INK_SOFT, BG, BG_ALT, CARD, BORDER, FONT, FONT_IMPORT } from "../lib/theme"

type Item = Vencedores["distincoes"][number]

const Cartao = ({ d, destaque = false }: { d: Item; destaque?: boolean }) => (
  <Link href={`/projetos/${d.id}`} className="vc-card" style={{ borderColor: destaque ? GOLD : BORDER, background: destaque ? `${GOLD}18` : CARD }}>
    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: GOLD_DARK }}>{destaque ? DISTINCAO[d.tipo] : d.categoria}</span>
    <strong style={{ display: "block", fontSize: destaque ? "1.5rem" : "1.15rem", margin: "0.3rem 0", overflowWrap: "anywhere" }}>{d.nome_projeto}</strong>
    <span style={{ color: INK_SOFT, fontSize: "0.95rem" }}>{[d.nome_completo, destaque && d.categoria].filter(Boolean).join(" · ")}</span>
  </Link>
)

const PaginaVencedores = ({ social, contato, navbar, edicoesDisponiveis, edicao, vencedores }: any) => {
  const { user } = useFetchUser()
  const v: Vencedores | null = vencedores
  const lista = (tipo: TipoDistincao) =>
    (v?.distincoes ?? []).filter((d) => d.tipo === tipo).sort((a, b) => a.categoria.localeCompare(b.categoria, "pt"))
  const destaques = [...lista("grande_premio"), ...lista("premio_publico")]
  const seccoes: [string, Item[]][] = [
    ["Vencedores por categoria", lista("vencedor")],
    ["Menções honrosas", lista("mencao_honrosa")],
    ["Finalistas", lista("finalista")],
  ]
  const titulo = v?.finalistas_publicados && !v.resultados_publicados ? "Finalistas" : "Vencedores"

  return (
    <Layout rsocial={social} contato={contato} navbar={navbar} user={user}>
      <Head>
        <title>{`${titulo}${edicao ? ` da ${edicao}ª edição` : ""} — Prémio Nacional De Publicidade`}</title>
        <meta name="description" content="Trabalhos distinguidos no Prémio Nacional de Publicidade PALMEIRA" />
      </Head>
      <style>{`
        ${FONT_IMPORT}
        .vc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr)); gap: 1rem; margin-bottom: 3rem; }
        .vc-card { display: block; border: 1px solid; border-radius: 14px; padding: 1.35rem 1.5rem; color: ${INK}; text-decoration: none; transition: border-color 0.2s; }
        .vc-card:hover { border-color: ${GOLD_DARK} !important; }
      `}</style>
      <div style={{ background: BG_ALT, padding: "6rem 2rem 3rem", textAlign: "center", borderBottom: `1px solid ${BORDER}`, fontFamily: FONT }}>
        <h1 style={{ fontSize: "clamp(2.2rem,6vw,3.6rem)", fontWeight: 700, color: INK, margin: 0 }}>{titulo}</h1>
        {edicao && <p style={{ fontSize: "1.1rem", color: INK_SOFT, margin: "0.9rem 0 0" }}>{edicao}ª edição</p>}
      </div>
      <EdicaoPicker edicoes={edicoesDisponiveis} selecionada={edicao} basePath="/vencedores" />
      <div style={{ background: BG, padding: "3rem 1.5rem 6rem", fontFamily: FONT, color: INK }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          {!v ? (
            <p role="alert" style={{ textAlign: "center", color: INK_SOFT }}>Não foi possível carregar os resultados. Tente novamente dentro de momentos.</p>
          ) : !v.distincoes.length ? (
            <p style={{ textAlign: "center", color: INK_SOFT }}>Os resultados desta edição ainda não foram publicados aqui.</p>
          ) : (
            <>
              {destaques.length > 0 && <div className="vc-grid">{destaques.map((d) => <Cartao key={d.tipo} d={d} destaque />)}</div>}
              {seccoes.filter(([, itens]) => itens.length).map(([nome, itens]) => (
                <section key={nome}>
                  <h2 style={{ fontSize: "1.35rem", fontWeight: 700, margin: "0 0 1rem" }}>{nome}</h2>
                  <div className="vc-grid">{itens.map((d) => <Cartao key={d.id} d={d} />)}</div>
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default PaginaVencedores

export async function getServerSideProps({ query }: any) {
  const [layout, edicoesDisponiveis] = await Promise.all([getLayoutProps(), getEdicoesDisponiveis()])
  const edicao = resolveEdicaoSelecionada(query.edicao, edicoesDisponiveis)
  const vencedores = edicao
    ? await apiClient.get(`/api/vencedores?edicao=${edicao}`).then((r: any) => r.data).catch((err: unknown) => {
        console.error("Erro ao carregar vencedores:", err)
        return null
      })
    : null
  return { props: { ...layout, edicoesDisponiveis, edicao, vencedores } }
}
