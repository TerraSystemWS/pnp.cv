import Link from "next/link"
import { useRouter } from "next/router"
import { useEffect, useMemo, useState } from "react"
import GestaoShell from "../../../components/Gestao/GestaoShell"
import EdicaoPicker from "../../../components/custom/EdicaoPicker"
import { apiClient } from "../../../lib/api"
import { getTokenFromLocalCookie } from "../../../lib/auth"
import { getEdicoesDisponiveis, resolveEdicaoSelecionada } from "../../../lib/edicoes"
import {
  CandidaturaResumo, ESTADO_GESTAO, EstadoGestao, Filtros, PAGAMENTO_GESTAO, dataHora, escudos, filtrar, totais,
} from "../../../lib/gestao"
import { getLayoutProps } from "../../../lib/layoutProps"

const SEM_FILTROS: Filtros = { texto: "", estado: "", pagamento: "", categoria: "" }

const badgeEstado = (e: EstadoGestao) =>
  e === "aceite" ? "gs-badge gs-badge-ok" : e === "confirmada" || e === "nao_corrigida" ? "gs-badge gs-badge-alerta" : "gs-badge"

const Lista = ({ edicao }: { edicao: number }) => {
  const [lista, setLista] = useState<CandidaturaResumo[] | null>(null)
  const [erro, setErro] = useState(false)
  const [filtros, setFiltros] = useState<Filtros>(SEM_FILTROS)

  useEffect(() => {
    let ativo = true
    setLista(null)
    setErro(false)
    apiClient
      .getWithAuth(`/api/gestao/inscricoes?edicao=${edicao}`, getTokenFromLocalCookie() ?? "")
      .then((res: any) => ativo && setLista(res.data.candidaturas))
      .catch((err: unknown) => {
        console.error("Erro ao carregar candidaturas:", err)
        if (ativo) setErro(true)
      })
    return () => { ativo = false }
  }, [edicao])

  const visiveis = useMemo(() => filtrar(lista ?? [], filtros), [lista, filtros])
  const t = useMemo(() => totais(lista ?? []), [lista])

  if (erro) return <div className="gs-erro" role="alert">Não foi possível carregar as candidaturas. Atualize a página para tentar de novo.</div>
  if (!lista) return <p className="gs-soft">A carregar…</p>
  if (!lista.length) return <p className="gs-soft">Ainda não há candidaturas nesta edição.</p>

  const mudar = (campo: keyof Filtros) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFiltros((f) => ({ ...f, [campo]: e.target.value }))
  const comFiltros = Object.values(filtros).some(Boolean)
  const categorias = Object.keys(t.porCategoria).filter((c) => c !== "Sem categoria").sort()

  const exportar = async () => {
    const xlsx = await import("xlsx")
    const folha = xlsx.utils.json_to_sheet(
      visiveis.map((c) => ({
        "N.º": c.id,
        Título: c.nome_projeto,
        Concorrente: c.nome_completo,
        Email: c.email,
        Categoria: c.categoria,
        Estado: ESTADO_GESTAO[c.estado],
        Pagamento: PAGAMENTO_GESTAO[c.pagamento],
        "Valor devido": c.valor,
        "Valor pago": c.valor_pago,
        "Diferença por acertar": c.diferenca || null,
        "Confirmada em": c.confirmada_em ? dataHora(c.confirmada_em) : null,
      }))
    )
    const livro = xlsx.utils.book_new()
    xlsx.utils.book_append_sheet(livro, folha, "Candidaturas")
    xlsx.writeFile(livro, `candidaturas_pnp${edicao}.xlsx`)
  }

  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <div className="gs-card">
          <h2 className="gs-h2">Estado</h2>
          {(Object.keys(ESTADO_GESTAO) as EstadoGestao[]).filter((e) => t.porEstado[e]).map((e) => (
            <div key={e} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
              <span>{ESTADO_GESTAO[e]}</span><strong>{t.porEstado[e]}</strong>
            </div>
          ))}
        </div>
        <div className="gs-card">
          <h2 className="gs-h2">Categoria</h2>
          {Object.entries(t.porCategoria).sort((a, b) => b[1] - a[1]).map(([c, n]) => (
            <div key={c} style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", fontSize: "0.9rem" }}>
              <span>{c}</span><strong>{n}</strong>
            </div>
          ))}
        </div>
        <div className="gs-card">
          <h2 className="gs-h2">Pagamentos</h2>
          <div className="gs-soft">Recebido</div>
          <div style={{ fontSize: "1.35rem", fontWeight: 700 }}>{escudos(t.recebido)}</div>
          <div className="gs-soft" style={{ marginTop: "0.6rem" }}>Por receber</div>
          <div style={{ fontSize: "1.35rem", fontWeight: 700 }}>{escudos(t.porReceber)}</div>
        </div>
      </div>

      <div className="gs-card" style={{ marginBottom: "1rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "0.9rem" }}>
        <div>
          <label className="gs-label" htmlFor="f-texto">Procurar</label>
          <input id="f-texto" type="search" className="gs-input" placeholder="Título, concorrente, email ou n.º" value={filtros.texto} onChange={mudar("texto")} />
        </div>
        <div>
          <label className="gs-label" htmlFor="f-estado">Estado</label>
          <select id="f-estado" className="gs-input" value={filtros.estado} onChange={mudar("estado")}>
            <option value="">Todos</option>
            {Object.entries(ESTADO_GESTAO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="gs-label" htmlFor="f-pagamento">Pagamento</label>
          <select id="f-pagamento" className="gs-input" value={filtros.pagamento} onChange={mudar("pagamento")}>
            <option value="">Todos</option>
            {Object.entries(PAGAMENTO_GESTAO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="gs-label" htmlFor="f-categoria">Categoria</label>
          <select id="f-categoria" className="gs-input" value={filtros.categoria} onChange={mudar("categoria")}>
            <option value="">Todas</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.75rem" }}>
        <span className="gs-soft" role="status">
          {visiveis.length} de {lista.length} candidatura{lista.length === 1 ? "" : "s"}
          {comFiltros && (
            <button type="button" onClick={() => setFiltros(SEM_FILTROS)} style={{ marginLeft: "0.75rem", background: "none", border: "none", textDecoration: "underline", cursor: "pointer", font: "inherit", color: "inherit" }}>
              Limpar filtros
            </button>
          )}
        </span>
        <button type="button" className="gs-btn gs-btn-ghost" onClick={exportar} disabled={!visiveis.length}>Exportar para Excel</button>
      </div>

      <div className="gs-card" style={{ padding: 0, overflowX: "auto" }}>
        <table className="gs-table">
          <thead>
            <tr><th>N.º</th><th>Trabalho</th><th>Categoria</th><th>Estado</th><th>Pagamento</th></tr>
          </thead>
          <tbody>
            {visiveis.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>
                  <Link href={`/perfil/candidaturas/${c.id}`} className="gs-link">{c.nome_projeto || "Sem título"}</Link>
                  <div className="gs-soft">{c.nome_completo || c.email || "—"}</div>
                </td>
                <td>{c.categoria || "—"}</td>
                <td><span className={badgeEstado(c.estado)}>{ESTADO_GESTAO[c.estado]}</span></td>
                <td>
                  <span className={`gs-badge ${c.pagamento === "pago" ? "gs-badge-ok" : c.pagamento === "em_verificacao" ? "gs-badge-alerta" : ""}`}>
                    {PAGAMENTO_GESTAO[c.pagamento]}
                  </span>
                  {c.diferenca !== 0 && <div className="gs-soft">Diferença: {escudos(c.diferenca)}</div>}
                </td>
              </tr>
            ))}
            {!visiveis.length && <tr><td colSpan={5} className="gs-soft">Nenhuma candidatura corresponde aos filtros.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}

const Candidaturas = ({ social, contato, navbar, edicoesDisponiveis }: any) => {
  const router = useRouter()
  const edicao = resolveEdicaoSelecionada(router.query.edicao, edicoesDisponiveis)
  return (
    <GestaoShell social={social} contato={contato} navbar={navbar} title="Candidaturas" subtitle={edicao ? `${edicao}ª edição` : undefined}>
      <EdicaoPicker edicoes={edicoesDisponiveis} selecionada={edicao} basePath="/perfil/candidaturas" variant="inline" />
      {edicao ? <Lista edicao={edicao} /> : <p className="gs-soft">Não há edições disponíveis.</p>}
    </GestaoShell>
  )
}

export default Candidaturas

export async function getServerSideProps() {
  const [layout, edicoesDisponiveis] = await Promise.all([getLayoutProps(), getEdicoesDisponiveis()])
  return { props: { ...layout, edicoesDisponiveis } }
}
