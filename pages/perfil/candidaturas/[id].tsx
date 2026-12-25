import Link from "next/link"
import { ReactNode, useCallback, useEffect, useState } from "react"
import Swal from "sweetalert2"
import GestaoShell from "../../../components/Gestao/GestaoShell"
import { apiClient, ApiError, getStrapiURL } from "../../../lib/api"
import { getTokenFromLocalCookie } from "../../../lib/auth"
import { ACOES, CandidaturaResumo, ESTADO_GESTAO, PAGAMENTO_GESTAO, dataHora, descreverAcao, escudos } from "../../../lib/gestao"
import { getLayoutProps } from "../../../lib/layoutProps"
import { BORDER, GOLD } from "../../../lib/theme"

interface Ficheiro { id: number; name: string; url: string }

interface Detalhe extends CandidaturaResumo {
  edicao: number | null
  responsavel?: string | null
  NIF?: string | null
  sede?: string | null
  telefone?: string | null
  data_divulgacao?: string | null
  meios_divulgacao?: string[] | null
  con_criativo?: string | null
  outras_consideracoes?: string | null
  equipa?: { id: number; nome: string; funcao?: string | null }[]
  fileLink?: { id: number; titulo: string; publico: boolean; ficheiro: Ficheiro | null }[]
  comprovativo?: Ficheiro | null
  comprovativo_em?: string | null
  valor_comprovativo?: number | null
  pagamento_motivo?: string | null
  correcao_nota?: string | null
  correcao_pedida_em?: string | null
  mesma_transferencia: { id: number; nome_projeto: string | null }[]
  historico: { id: number; acao: string; motivo: string | null; autor: string; em: string }[]
}

const Campo = ({ label, children }: { label: string; children?: ReactNode }) =>
  children ? (
    <div style={{ marginBottom: "0.8rem" }}>
      <div className="gs-soft">{label}</div>
      <div style={{ overflowWrap: "anywhere", whiteSpace: "pre-line" }}>{children}</div>
    </div>
  ) : null

const Cartao = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="gs-card" style={{ marginBottom: "1rem" }}>
    <h2 className="gs-h2">{titulo}</h2>
    {children}
  </section>
)

const Colunas = ({ children }: { children: ReactNode }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0 1.5rem" }}>{children}</div>
)

const LinkFicheiro = ({ f, titulo }: { f: Ficheiro; titulo?: string }) => (
  <a href={`${getStrapiURL()}${f.url}`} target="_blank" rel="noreferrer" className="gs-link">{titulo || f.name}</a>
)

const Ficha = ({ id }: { id: string }) => {
  const [c, setC] = useState<Detalhe | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const res = await apiClient.getWithAuth(`/api/gestao/inscricoes/${id}`, getTokenFromLocalCookie() ?? "")
      setC(res.data)
      setErro(null)
    } catch (err) {
      setErro(err instanceof ApiError && err.status === 404 ? "Candidatura não encontrada." : "Não foi possível carregar a candidatura.")
    }
  }, [id])

  useEffect(() => { carregar() }, [carregar])

  const executar = async (acao: string) => {
    if (!c) return
    const info = ACOES[acao]
    // Pagamentos: a transferência pode cobrir mais trabalhos — avisa antes.
    const outros = ["marcar-pago", "recusar-comprovativo"].includes(acao) ? c.mesma_transferencia : []
    const texto = outros.length
      ? `${info.ajuda} Aplica-se também a: ${outros.map((o) => o.nome_projeto || `n.º ${o.id}`).join(", ")} (mesmo comprovativo).`
      : info.ajuda
    const r = await Swal.fire({
      title: info.label,
      text: texto,
      showCancelButton: true,
      confirmButtonText: info.label,
      cancelButtonText: "Cancelar",
      confirmButtonColor: info.perigo ? "#c0392b" : GOLD,
      ...(info.motivo
        ? {
            input: "textarea" as const,
            inputLabel: info.motivo,
            inputAttributes: { maxlength: "2000" },
            inputValidator: (v: string) => (v.trim() ? null : "Escreva o motivo."),
          }
        : {}),
    })
    if (!r.isConfirmed) return

    setOcupado(true)
    try {
      const res = await apiClient.post(
        `/api/gestao/inscricoes/${c.id}/${acao}`,
        info.motivo ? { motivo: r.value } : {},
        getTokenFromLocalCookie() ?? ""
      )
      if (res.data.email_enviado === false) {
        Swal.fire({ icon: "warning", title: "Guardado, mas o email falhou", text: `Avise o concorrente diretamente: ${c.email}`, confirmButtonColor: GOLD })
      }
    } catch (err) {
      Swal.fire({ icon: "error", title: "Não foi possível", text: err instanceof ApiError ? err.message : "Tente novamente.", confirmButtonColor: GOLD })
    } finally {
      await carregar()
      setOcupado(false)
    }
  }

  if (erro) return <div className="gs-erro" role="alert">{erro}</div>
  if (!c) return <p className="gs-soft">A carregar…</p>

  return (
    <>
      <section className="gs-card" style={{ marginBottom: "1rem", borderColor: GOLD }}>
        <h2 style={{ fontSize: "1.35rem", fontWeight: 700, margin: "0 0 0.35rem", overflowWrap: "anywhere" }}>{c.nome_projeto || "Sem título"}</h2>
        <p className="gs-soft" style={{ margin: "0 0 0.9rem" }}>
          N.º {c.id} · {c.categoria || "Sem categoria"}{c.edicao ? ` · ${c.edicao}ª edição` : ""}
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <span className="gs-badge">{ESTADO_GESTAO[c.estado]}</span>
          <span className="gs-badge">{PAGAMENTO_GESTAO[c.pagamento]}</span>
        </div>
        {(c.estado === "em_correcao" || c.estado === "nao_corrigida") && c.correcao_nota && (
          <Campo label={`Correção pedida a ${dataHora(c.correcao_pedida_em)}`}>{c.correcao_nota}</Campo>
        )}
        {c.acoes.length ? (
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            {c.acoes.map((a) => (
              <button
                key={a}
                type="button"
                className={`gs-btn ${ACOES[a]?.perigo ? "gs-btn-perigo" : a === "aceitar" || a === "marcar-pago" ? "" : "gs-btn-ghost"}`}
                disabled={ocupado}
                onClick={() => executar(a)}
              >
                {ACOES[a]?.label ?? a}
              </button>
            ))}
          </div>
        ) : (
          <p className="gs-soft" style={{ margin: 0 }}>Sem ações disponíveis neste estado.</p>
        )}
        {c.estado === "confirmada" && !c.acoes.includes("aceitar") && (
          <p className="gs-soft" style={{ margin: "0.8rem 0 0" }}>
            {c.diferenca > 0 ? "Para aceitar, acerte primeiro a diferença da taxa." : "Para aceitar, o pagamento tem de estar marcado como pago."}
          </p>
        )}
      </section>

      <Cartao titulo="Pagamento">
        <Colunas>
          <Campo label="Valor devido">{c.valor === null ? "A confirmar (categoria sem taxa conhecida)" : escudos(c.valor)}</Campo>
          <Campo label="Valor pago">{c.valor_pago === null ? null : escudos(c.valor_pago)}</Campo>
          {c.pagamento === "em_verificacao" && c.valor_comprovativo != null && (
            <Campo label="Valor que o comprovativo deve cobrir">
              {escudos(c.valor_comprovativo)}{c.mesma_transferencia.length > 0 ? " (só este trabalho)" : ""}
            </Campo>
          )}
          {c.diferenca !== 0 && (
            <Campo label="Diferença por mudança de categoria">
              {escudos(Math.abs(c.diferenca))} {c.diferenca > 0 ? "a receber" : "a favor do concorrente"} (sem desconto)
            </Campo>
          )}
        </Colunas>
        {c.comprovativo ? (
          <Campo label={`Comprovativo enviado a ${dataHora(c.comprovativo_em)}`}><LinkFicheiro f={c.comprovativo} /></Campo>
        ) : (
          <p className="gs-soft" style={{ margin: 0 }}>Sem comprovativo.</p>
        )}
        {c.mesma_transferencia.length > 0 && (
          <Campo label="A mesma transferência cobre também">
            {c.mesma_transferencia.map((o) => (
              <div key={o.id}><Link href={`/perfil/candidaturas/${o.id}`} className="gs-link">{o.nome_projeto || `N.º ${o.id}`}</Link></div>
            ))}
          </Campo>
        )}
        {c.pagamento === "pendente" && <Campo label="Último motivo de recusa">{c.pagamento_motivo}</Campo>}
      </Cartao>

      <Cartao titulo="Concorrente">
        <Colunas>
          <Campo label="Nome">{c.nome_completo}</Campo>
          <Campo label="Responsável pela inscrição">{c.responsavel}</Campo>
          <Campo label="Email">{c.email}</Campo>
          <Campo label="Telefone">{c.telefone}</Campo>
          <Campo label="NIF">{c.NIF}</Campo>
          <Campo label="Endereço">{c.sede}</Campo>
        </Colunas>
      </Cartao>

      <Cartao titulo="Trabalho">
        <Colunas>
          <Campo label="Data de veiculação">{c.data_divulgacao}</Campo>
          <Campo label="Meios de divulgação">{(c.meios_divulgacao ?? []).join(", ")}</Campo>
        </Colunas>
        <Campo label="Descrição">{c.con_criativo}</Campo>
        <Campo label="Outras considerações">{c.outras_consideracoes}</Campo>
        <Campo label="Equipa técnica">
          {c.equipa?.length ? c.equipa.map((m) => <div key={m.id}>{m.nome}{m.funcao ? ` — ${m.funcao}` : ""}</div>) : null}
        </Campo>
      </Cartao>

      <Cartao titulo="Documentos">
        {c.fileLink?.length ? c.fileLink.map((f) => (
          <div key={f.id} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.5rem 0", borderBottom: `1px solid ${BORDER}` }}>
            {f.ficheiro ? <LinkFicheiro f={f.ficheiro} titulo={f.titulo} /> : <span>{f.titulo} (ficheiro em falta)</span>}
            <span className="gs-soft">{f.publico ? "Público" : "Privado"}</span>
          </div>
        )) : <p className="gs-soft" style={{ margin: 0 }}>Sem documentos.</p>}
      </Cartao>

      <Cartao titulo="Histórico">
        {c.historico.length ? c.historico.map((h) => (
          <div key={h.id} style={{ padding: "0.55rem 0", borderBottom: `1px solid ${BORDER}` }}>
            <div><strong>{h.autor}</strong> · {descreverAcao(h.acao)}</div>
            <div className="gs-soft">{dataHora(h.em)}</div>
            {h.motivo && <div style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{h.motivo}</div>}
          </div>
        )) : <p className="gs-soft" style={{ margin: 0 }}>Ainda não houve ações da organização.</p>}
      </Cartao>
    </>
  )
}

const CandidaturaDetalhe = ({ social, contato, navbar, id }: any) => (
  <GestaoShell social={social} contato={contato} navbar={navbar} title="Candidatura">
    <p style={{ margin: "0 0 1rem" }}><Link href="/perfil/candidaturas" className="gs-link">← Todas as candidaturas</Link></p>
    <Ficha key={id} id={id} />
  </GestaoShell>
)

export default CandidaturaDetalhe

export async function getServerSideProps({ params }: { params: { id: string } }) {
  if (!/^\d+$/.test(params.id)) return { notFound: true }
  return { props: { ...(await getLayoutProps()), id: params.id } }
}
