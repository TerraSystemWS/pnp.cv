import Link from "next/link"
import { useRouter } from "next/router"
import { useCallback, useEffect, useState } from "react"
import Swal from "sweetalert2"
import GestaoShell from "../../components/Gestao/GestaoShell"
import EdicaoPicker from "../../components/custom/EdicaoPicker"
import { apiClient, ApiError } from "../../lib/api"
import { getTokenFromLocalCookie } from "../../lib/auth"
import { getEdicoesDisponiveis, resolveEdicaoSelecionada } from "../../lib/edicoes"
import { dataHora } from "../../lib/gestao"
import { DISTINCAO, Resultados, TipoDistincao, TrabalhoApurado, formatMedia } from "../../lib/juri"
import { getLayoutProps } from "../../lib/layoutProps"
import { BORDER, GOLD } from "../../lib/theme"

const token = () => getTokenFromLocalCookie() ?? ""

const Painel = ({ edicao }: { edicao: number }) => {
  const [r, setR] = useState<Resultados | null>(null)
  const [erro, setErro] = useState(false)
  const [ocupado, setOcupado] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const res = await apiClient.getWithAuth(`/api/gestao/resultados?edicao=${edicao}`, token())
      setR(res.data)
      setErro(false)
    } catch (err) {
      console.error("Erro ao carregar resultados:", err)
      setErro(true)
    }
  }, [edicao])

  useEffect(() => { carregar() }, [carregar])

  if (erro) return <div className="gs-erro" role="alert">Não foi possível carregar os resultados. Atualize a página para tentar de novo.</div>
  if (!r) return <p className="gs-soft">A carregar…</p>

  const executar = async (pedido: () => Promise<unknown>) => {
    setOcupado(true)
    try {
      await pedido()
    } catch (err) {
      Swal.fire({ icon: "error", title: "Não foi possível", text: err instanceof ApiError ? err.message : "Tente novamente.", confirmButtonColor: GOLD })
    } finally {
      await carregar()
      setOcupado(false)
    }
  }
  const confirmar = async (title: string, text: string, confirmButtonText: string) =>
    (await Swal.fire({ title, text, confirmButtonText, showCancelButton: true, cancelButtonText: "Cancelar", confirmButtonColor: GOLD })).isConfirmed

  const publicado = (tipo: TipoDistincao) => !!(tipo === "finalista" ? r.finalistas_publicados_em : r.resultados_publicados_em)
  const distincao = (id: number, tipo: TipoDistincao) => r.distincoes.find((d) => d.inscricao === id && d.tipo === tipo)

  const atribuir = async (t: { id: number; nome_projeto: string; em_falta?: string[]; empate?: boolean }, tipo: TipoDistincao) => {
    const avisos = [
      tipo !== "finalista" && t.em_falta?.length ? `Ainda falta a nota de: ${t.em_falta.join(", ")}.` : "",
      t.empate && (tipo === "vencedor" || tipo === "grande_premio") ? "Há empate: a decisão cabe ao Presidente do Júri." : "",
      "Só aparece no site depois de publicar.",
    ]
    if (await confirmar(`${DISTINCAO[tipo]}: ${t.nome_projeto}?`, avisos.filter(Boolean).join(" "), "Confirmar")) {
      executar(() => apiClient.post("/api/gestao/resultados/distincoes", { inscricaoId: t.id, tipo }, token()))
    }
  }
  const retirar = (id: number) => executar(() => apiClient.deleteWithAuth(`/api/gestao/resultados/distincoes/${id}`, token()))

  const publicar = async (fase: "finalistas" | "resultados", sim: boolean) => {
    const nome = fase === "finalistas" ? "os finalistas" : "os vencedores"
    const semNota = r.categorias.flatMap((c) => c.trabalhos).filter((t) => t.em_falta.length).length
    const aviso = sim && semNota ? ` Atenção: ${semNota} trabalho${semNota === 1 ? "" : "s"} ainda sem as notas de todos os jurados.` : ""
    const texto = !sim
      ? "Deixam de aparecer no site até voltar a publicar."
      : fase === "finalistas"
      ? "Ficam logo visíveis em pnp.cv/vencedores."
      : "Ficam logo visíveis em pnp.cv/vencedores e o júri deixa de poder avaliar."
    if (await confirmar(`${sim ? "Publicar" : "Retirar do site"} ${nome}?`, texto + aviso, sim ? "Publicar" : "Retirar")) {
      executar(() => apiClient.post("/api/gestao/resultados/publicar", { fase, publicar: sim }, token()))
    }
  }

  // Botão que atribui a distinção, ou a etiqueta (com "retirar") se já a tem.
  const Marca = ({ t, tipo, pode }: { t: { id: number; nome_projeto: string }; tipo: TipoDistincao; pode: boolean }) => {
    const d = distincao(t.id, tipo)
    const editar = r.editavel && !publicado(tipo)
    if (d) {
      return (
        <span className="gs-badge gs-badge-ok">
          {DISTINCAO[tipo]}
          {editar && (
            <button type="button" aria-label={`Retirar ${DISTINCAO[tipo]}`} title="Retirar" disabled={ocupado} onClick={() => retirar(d.id)} style={{ background: "none", border: "none", marginLeft: 6, padding: "0 4px", cursor: "pointer", font: "inherit" }}>×</button>
          )}
        </span>
      )
    }
    if (!editar || !pode) return null
    return <button type="button" className="gs-btn gs-btn-ghost" style={{ padding: "5px 12px", fontSize: "0.82rem" }} disabled={ocupado} onClick={() => atribuir(t, tipo)}>{DISTINCAO[tipo]}</button>
  }

  const Trabalho = ({ t, grande = false }: { t: TrabalhoApurado; grande?: boolean }) => (
    <div style={{ padding: "0.9rem 0", borderTop: `1px solid ${BORDER}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
        <div style={{ minWidth: 0 }}>
          <Link href={`/projetos/${t.id}`} className="gs-link" style={{ overflowWrap: "anywhere" }}>{t.posicao ? `${t.posicao}.º ` : ""}{t.nome_projeto}</Link>
          <div className="gs-soft">{t.nome_completo}{grande ? ` · ${t.categoria}` : ""}</div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <strong style={{ fontSize: "1.2rem" }}>{formatMedia(t.media)}</strong>
          <div className="gs-soft">{t.media === null ? "sem notas" : t.premiavel ? "premiável" : "abaixo de 4"}{t.empate ? " · empate" : ""}</div>
        </div>
      </div>
      {t.avaliacoes.length > 0 && (
        <details style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}>
          <summary style={{ cursor: "pointer" }}>Notas de {t.avaliacoes.length} jurado{t.avaliacoes.length === 1 ? "" : "s"}</summary>
          {t.avaliacoes.map((a) => (
            <div key={a.id} style={{ padding: "0.5rem 0 0.5rem 1rem" }}>
              <strong>{a.jurado}: {formatMedia(a.media)}</strong>
              {a.criterios && <div className="gs-soft">{a.criterios.map((c) => `${c.nome}: ${c.nota}`).join(" · ")}</div>}
              {a.comentario && <div style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{a.comentario}</div>}
            </div>
          ))}
        </details>
      )}
      {r.editavel && t.em_falta.length > 0 && <div className="gs-soft" style={{ marginTop: "0.35rem" }}>Falta a nota de: {t.em_falta.join(", ")}</div>}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.6rem" }}>
        {grande ? (
          <Marca t={t} tipo="grande_premio" pode={t.premiavel && t.posicao === 1 && !r.distincoes.some((d) => d.tipo === "grande_premio")} />
        ) : (
          <>
            <Marca t={t} tipo="vencedor" pode={t.premiavel && t.posicao === 1 && !r.distincoes.some((d) => d.tipo === "vencedor" && d.categoria === t.categoria)} />
            <Marca t={t} tipo="mencao_honrosa" pode />
            <Marca t={t} tipo="finalista" pode />
          </>
        )}
      </div>
    </div>
  )

  const Publicacao = ({ fase, nome, em }: { fase: "finalistas" | "resultados"; nome: string; em: string | null }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.6rem 0" }}>
      <span><strong>{nome}</strong> <span className="gs-soft">{em ? `publicados a ${dataHora(em)}` : "por publicar"}</span></span>
      {r.editavel && <button type="button" className={`gs-btn ${em ? "gs-btn-ghost" : ""}`} disabled={ocupado || (!em && !r.votacao_encerrada)} onClick={() => publicar(fase, !em)}>{em ? "Retirar do site" : "Publicar"}</button>}
    </div>
  )

  return (
    <>
      <section className="gs-card" style={{ marginBottom: "1rem", borderColor: GOLD }}>
        <h2 className="gs-h2">Publicação</h2>
        <Publicacao fase="finalistas" nome="Finalistas" em={r.finalistas_publicados_em} />
        <Publicacao fase="resultados" nome="Vencedores" em={r.resultados_publicados_em} />
        {r.editavel && !r.votacao_encerrada && <p style={{ margin: "0.5rem 0 0" }}>Só se pode publicar depois de a votação pública encerrar.</p>}
        <p className="gs-soft" style={{ margin: "0.5rem 0 0" }}>As médias, as notas e os nomes dos jurados nunca são publicados.</p>
      </section>

      {r.categorias.map((c) => (
        <section key={c.categoria} className="gs-card" style={{ marginBottom: "1rem" }}>
          <h2 className="gs-h2">{c.categoria}</h2>
          {c.trabalhos.map((t) => <Trabalho key={t.id} t={t} />)}
        </section>
      ))}
      {!r.categorias.length && <p className="gs-soft">Ainda não há trabalhos aceites nesta edição.</p>}

      {r.grande_premio.length > 0 && (
        <section className="gs-card" style={{ marginBottom: "1rem" }}>
          <h2 className="gs-h2">Grande Prémio Palmeira</h2>
          <p className="gs-soft" style={{ margin: "0 0 0.75rem" }}>O júri volta a avaliar os vencedores das categorias.</p>
          {r.grande_premio.map((t) => <Trabalho key={t.id} t={t} grande />)}
        </section>
      )}

      {r.votos.length > 0 && (
        <section className="gs-card" style={{ marginBottom: "1rem" }}>
          <h2 className="gs-h2">Prémio Público</h2>
          {!r.votacao_encerrada && <p className="gs-soft" style={{ margin: "0 0 0.75rem" }}>Só se pode atribuir depois de a votação encerrar.</p>}
          {r.votos.slice(0, 5).map((v) => (
            <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", padding: "0.7rem 0", borderTop: `1px solid ${BORDER}` }}>
              <Link href={`/projetos/${v.id}`} className="gs-link">{v.nome_projeto}</Link>
              <span style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
                <Marca t={v} tipo="premio_publico" pode={r.votacao_encerrada && v.votos === r.votos[0].votos && !r.distincoes.some((d) => d.tipo === "premio_publico")} />
                <strong>{v.votos} voto{v.votos === 1 ? "" : "s"}</strong>
              </span>
            </div>
          ))}
        </section>
      )}

      {r.conflitos.length > 0 && (
        <section className="gs-card">
          <h2 className="gs-h2">Conflitos de interesse</h2>
          {r.conflitos.map((c) => (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.7rem 0", borderTop: `1px solid ${BORDER}` }}>
              <div><strong>{c.jurado}</strong> · {c.categoria}<div className="gs-soft" style={{ overflowWrap: "anywhere" }}>{c.motivo}</div></div>
              {r.editavel && !r.resultados_publicados_em && (
                <button
                  type="button"
                  className="gs-btn gs-btn-ghost"
                  style={{ padding: "5px 12px", fontSize: "0.82rem", alignSelf: "center" }}
                  disabled={ocupado}
                  onClick={async () => {
                    if (await confirmar("Anular este conflito?", `${c.jurado} volta a poder avaliar ${c.categoria}.`, "Anular conflito")) {
                      executar(() => apiClient.deleteWithAuth(`/api/gestao/conflitos/${c.id}`, token()))
                    }
                  }}
                >
                  Anular
                </button>
              )}
            </div>
          ))}
        </section>
      )}
    </>
  )
}

const ResultadosJuri = ({ social, contato, navbar, edicoesDisponiveis }: any) => {
  const edicao = resolveEdicaoSelecionada(useRouter().query.edicao, edicoesDisponiveis)
  return (
    <GestaoShell social={social} contato={contato} navbar={navbar} title="Resultados do Júri" subtitle={edicao ? `${edicao}ª edição` : undefined}>
      <EdicaoPicker edicoes={edicoesDisponiveis} selecionada={edicao} basePath="/perfil/avaliacaoStatus" variant="inline" />
      {edicao ? <Painel key={edicao} edicao={edicao} /> : <p className="gs-soft">Não há edições disponíveis.</p>}
    </GestaoShell>
  )
}

export default ResultadosJuri

export async function getServerSideProps() {
  const [layout, edicoesDisponiveis] = await Promise.all([getLayoutProps(), getEdicoesDisponiveis()])
  return { props: { ...layout, edicoesDisponiveis } }
}
