import Link from "next/link"
import { useRouter } from "next/router"
import { useCallback, useEffect, useState } from "react"
import Swal from "sweetalert2"
import GestaoShell from "../../components/Gestao/GestaoShell"
import EdicaoPicker from "../../components/custom/EdicaoPicker"
import { apiClient, ApiError } from "../../lib/api"
import { getTokenFromLocalCookie } from "../../lib/auth"
import { getEdicoesDisponiveis, resolveEdicaoSelecionada } from "../../lib/edicoes"
import { PainelJuri, TipoAvaliacao, TrabalhoJuri, avaliacaoDe, formatMedia } from "../../lib/juri"
import { getLayoutProps } from "../../lib/layoutProps"
import { isJurado } from "../../lib/roles"
import { BORDER, GOLD } from "../../lib/theme"

const Painel = ({ edicao }: { edicao: number }) => {
  const [p, setP] = useState<PainelJuri | null>(null)
  const [erro, setErro] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const res = await apiClient.getWithAuth(`/api/juri/painel?edicao=${edicao}`, getTokenFromLocalCookie() ?? "")
      setP(res.data)
      setErro(false)
    } catch (err) {
      console.error("Erro ao carregar o painel do júri:", err)
      setErro(true)
    }
  }, [edicao])

  useEffect(() => { carregar() }, [carregar])

  if (erro) return <div className="gs-erro" role="alert">Não foi possível carregar os trabalhos. Atualize a página para tentar de novo.</div>
  if (!p) return <p className="gs-soft">A carregar…</p>

  const conflito = (categoria: string) => p.conflitos.find((c) => c.categoria === categoria)
  const categorias = Array.from(new Set(p.trabalhos.map((t) => t.categoria))).sort((a, b) => a.localeCompare(b, "pt"))
  const porAvaliar = p.trabalhos.filter((t) => t.criterios && !conflito(t.categoria) && !avaliacaoDe(p, t, "categoria")).length

  const declarar = async (categoria: string) => {
    const r = await Swal.fire({
      title: "Declarar conflito de interesses",
      text: `Deixa de avaliar a categoria ${categoria}, e as notas que já lhe deu deixam de contar. Só a organização pode anular.`,
      input: "textarea",
      inputLabel: "Qual é o conflito?",
      inputAttributes: { maxlength: "2000" },
      inputValidator: (v) => (v.trim() ? null : "Explique o conflito."),
      showCancelButton: true,
      confirmButtonText: "Declarar conflito",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#c0392b",
    })
    if (!r.isConfirmed) return
    try {
      await apiClient.post("/api/juri/conflitos", { categoria, motivo: r.value }, getTokenFromLocalCookie() ?? "")
      await carregar()
    } catch (err) {
      Swal.fire({ icon: "error", title: "Não foi possível", text: err instanceof ApiError ? err.message : "Tente novamente.", confirmButtonColor: GOLD })
    }
  }

  const linha = (t: TrabalhoJuri, tipo: TipoAvaliacao) => {
    const a = avaliacaoDe(p, t, tipo)
    return (
      <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "0.7rem 0", borderTop: `1px solid ${BORDER}` }}>
        <Link href={`/projetos/${t.id}`} className="gs-link" style={{ overflowWrap: "anywhere" }}>{t.nome_projeto}</Link>
        {a ? (
          <span className="gs-badge gs-badge-ok">{a.media === null ? a.notas : formatMedia(a.media)}</span>
        ) : conflito(t.categoria) ? (
          <span className="gs-badge">Impedido</span>
        ) : (
          <span className={`gs-badge ${p.aberta ? "gs-badge-alerta" : ""}`}>{p.aberta ? "Por avaliar" : "Não avaliado"}</span>
        )}
      </div>
    )
  }

  return (
    <>
      <p className="gs-soft" style={{ margin: "0 0 1.25rem", fontSize: "0.95rem" }}>
        {!p.aberta
          ? `A avaliação da ${p.edicao}ª edição está encerrada. Os trabalhos ficam disponíveis só para consulta.`
          : porAvaliar
          ? `Falta avaliar ${porAvaliar} trabalho${porAvaliar === 1 ? "" : "s"}. Se participou num trabalho, declare o conflito antes de avaliar essa categoria.`
          : p.trabalhos.length
          ? "Já avaliou todos os trabalhos. Obrigado!"
          : "Ainda não há trabalhos aceites para avaliar."}
      </p>

      {p.grande_premio.length > 0 && (
        <section className="gs-card" style={{ marginBottom: "1rem", borderColor: GOLD }}>
          <h2 className="gs-h2">Grande Prémio Palmeira</h2>
          <p className="gs-soft" style={{ margin: "0 0 0.75rem" }}>Escolhido entre os vencedores das categorias. A nota dá-se na página de cada trabalho.</p>
          {p.grande_premio.map((t) => linha(t, "grande_premio"))}
        </section>
      )}

      {categorias.map((categoria) => {
        const c = conflito(categoria)
        return (
          <section key={categoria} className="gs-card" style={{ marginBottom: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem" }}>
              <h2 className="gs-h2">{categoria}</h2>
              {p.aberta && !c && (
                <button type="button" onClick={() => declarar(categoria)} style={{ background: "none", border: "none", padding: 0, font: "inherit", fontSize: "0.84rem", textDecoration: "underline", cursor: "pointer" }}>
                  Declarar conflito de interesses
                </button>
              )}
            </div>
            {c && <p className="gs-soft" style={{ margin: "0 0 0.75rem", whiteSpace: "pre-line" }}>Declarou conflito: {c.motivo}</p>}
            {p.trabalhos.filter((t) => t.categoria === categoria).map((t) => linha(t, "categoria"))}
          </section>
        )
      })}
    </>
  )
}

const Avaliacao = ({ social, contato, navbar, edicoesDisponiveis }: any) => {
  const edicao = resolveEdicaoSelecionada(useRouter().query.edicao, edicoesDisponiveis)
  return (
    <GestaoShell social={social} contato={contato} navbar={navbar} title="Avaliar Projetos" subtitle={edicao ? `${edicao}ª edição` : undefined} acesso={isJurado}>
      <EdicaoPicker edicoes={edicoesDisponiveis} selecionada={edicao} basePath="/perfil/avaliacao" variant="inline" />
      {edicao ? <Painel key={edicao} edicao={edicao} /> : <p className="gs-soft">Não há edições disponíveis.</p>}
    </GestaoShell>
  )
}

export default Avaliacao

export async function getServerSideProps() {
  const [layout, edicoesDisponiveis] = await Promise.all([getLayoutProps(), getEdicoesDisponiveis()])
  return { props: { ...layout, edicoesDisponiveis } }
}
