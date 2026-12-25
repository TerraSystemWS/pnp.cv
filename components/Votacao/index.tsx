import { useCallback, useEffect, useState } from "react"
import Swal from "sweetalert2"
import { apiClient, ApiError } from "../../lib/api"
import { getTokenFromLocalCookie } from "../../lib/auth"
import { AvaliacaoPropria, Criterio, ESCALA, PainelJuri, TipoAvaliacao, TrabalhoJuri, avaliacaoDe, formatMedia, mediaPonderada } from "../../lib/juri"
import { GOLD, INK, INK_SOFT, BG, BG_ALT, CARD, BORDER, FONT } from "../../lib/theme"

const caixa = { fontFamily: FONT, color: INK, background: CARD, border: `1px solid ${BORDER}`, borderRadius: "14px", padding: "1.5rem", marginBottom: "1rem" }
const suave = { color: INK_SOFT, fontSize: "0.9rem", margin: 0 }

const Feita = ({ a }: { a: AvaliacaoPropria }) => (
  <div style={caixa}>
    <p style={{ margin: "0 0 0.9rem", fontSize: "1.1rem" }}>
      A sua nota: <strong>{a.media === null ? a.notas : formatMedia(a.media)}</strong>
    </p>
    {(a.criterios ?? []).map((c) => (
      <div key={c.nome} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.35rem 0", borderTop: `1px solid ${BORDER}` }}>
        <span>{c.nome} <span style={suave}>({c.peso}%)</span></span>
        <strong>{c.nota}</strong>
      </div>
    ))}
    {a.criterios && a.comentario && <p style={{ margin: "0.9rem 0 0", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{a.comentario}</p>}
  </div>
)

const Formulario = ({ trabalho, tipo, criterios, onFeito }: { trabalho: TrabalhoJuri; tipo: TipoAvaliacao; criterios: Criterio[]; onFeito: () => Promise<void> }) => {
  const [notas, setNotas] = useState<(number | undefined)[]>([])
  const [comentario, setComentario] = useState("")
  const [ocupado, setOcupado] = useState(false)
  const media = mediaPonderada(criterios, notas)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await Swal.fire({
      title: `Enviar a nota ${formatMedia(media)}?`,
      text: "Depois de enviada, a avaliação não pode ser alterada.",
      showCancelButton: true,
      confirmButtonText: "Enviar avaliação",
      cancelButtonText: "Voltar",
      confirmButtonColor: GOLD,
    })
    if (!r.isConfirmed) return
    setOcupado(true)
    try {
      await apiClient.post("/api/juri/avaliacoes", { inscricaoId: trabalho.id, tipo, notas, comentario }, getTokenFromLocalCookie() ?? "")
      await onFeito()
    } catch (err) {
      Swal.fire({ icon: "error", title: "A avaliação não foi enviada", text: err instanceof ApiError ? err.message : "Tente novamente.", confirmButtonColor: GOLD })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <form onSubmit={enviar} style={caixa}>
      <p style={{ ...suave, marginBottom: "1rem" }}>1 = {ESCALA[0].toLowerCase()} · 5 = {ESCALA[4].toLowerCase()}</p>
      {criterios.map((c, i) => (
        <fieldset key={c.nome} style={{ border: "none", borderTop: `1px solid ${BORDER}`, margin: 0, padding: "0.9rem 0" }}>
          <legend style={{ float: "left", width: "100%", fontWeight: 600, marginBottom: "0.5rem" }}>
            {c.nome} <span style={suave}>({c.peso}%)</span>
          </legend>
          <div style={{ display: "flex", gap: "0.5rem", clear: "both" }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} title={ESCALA[n - 1]} className="jr-nota" style={{ position: "relative", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", cursor: "pointer", fontWeight: 700, border: `1px solid ${notas[i] === n ? GOLD : BORDER}`, background: notas[i] === n ? GOLD : BG }}>
                <input
                  type="radio"
                  name={`${tipo}-${trabalho.id}-${i}`}
                  aria-label={`${n} — ${ESCALA[n - 1]}`}
                  checked={notas[i] === n}
                  onChange={() => setNotas((atual) => criterios.map((_c, k) => (k === i ? n : atual[k])))}
                  style={{ position: "absolute", inset: 0, opacity: 0, margin: 0, cursor: "pointer" }}
                />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label style={{ display: "block", borderTop: `1px solid ${BORDER}`, paddingTop: "0.9rem", fontWeight: 600 }}>
        Comentário (opcional, só a organização o vê)
        <textarea value={comentario} maxLength={2000} rows={3} onChange={(e) => setComentario(e.target.value)} style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: "0.5rem", background: BG, border: `1px solid ${BORDER}`, borderRadius: "9px", padding: "10px 12px", font: "inherit", fontWeight: 400 }} />
      </label>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginTop: "1.1rem" }}>
        <span role="status">{media === null ? <span style={suave}>Falta dar nota a {criterios.filter((_c, i) => !notas[i]).length} critério(s)</span> : <>Média: <strong>{formatMedia(media)}</strong></>}</span>
        <button type="submit" disabled={media === null || ocupado} style={{ fontFamily: FONT, fontWeight: 700, color: INK, background: media === null ? BG_ALT : GOLD, border: `1px solid ${media === null ? BORDER : GOLD}`, borderRadius: "100px", padding: "12px 28px", cursor: media === null ? "not-allowed" : "pointer" }}>
          {ocupado ? "A enviar…" : "Enviar avaliação"}
        </button>
      </div>
    </form>
  )
}

// Avaliação do jurado com sessão iniciada a um trabalho: pelos critérios da
// categoria e, se venceu a categoria, também para o Grande Prémio.
const Votacao = ({ edicao, inscricaoId }: { edicao: number; inscricaoId: number }) => {
  const [painel, setPainel] = useState<PainelJuri | null>(null)
  const [erro, setErro] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const res = await apiClient.getWithAuth(`/api/juri/painel?edicao=${edicao}`, getTokenFromLocalCookie() ?? "")
      setPainel(res.data)
      setErro(false)
    } catch (err) {
      console.error("Erro ao carregar a avaliação:", err)
      setErro(true)
    }
  }, [edicao])

  useEffect(() => { carregar() }, [carregar])

  if (erro) return <p role="alert" style={{ ...suave, fontFamily: FONT }}>Não foi possível carregar a sua avaliação. Atualize a página.</p>
  if (!painel) return <p style={{ ...suave, fontFamily: FONT }}>A carregar…</p>

  const impedido = (categoria: string) => painel.conflitos.some((c) => c.categoria === categoria)
  const bloco = (trabalho: TrabalhoJuri | undefined, tipo: TipoAvaliacao) => {
    if (!trabalho) return null
    const feita = avaliacaoDe(painel, trabalho, tipo)
    if (feita) return <Feita a={feita} />
    if (impedido(trabalho.categoria)) return <p style={{ ...suave, fontFamily: FONT }}>Declarou conflito de interesses nesta categoria, por isso não a avalia.</p>
    if (!painel.aberta) return <p style={{ ...suave, fontFamily: FONT }}>A avaliação desta edição está encerrada.</p>
    if (!trabalho.criterios) return <p style={{ ...suave, fontFamily: FONT }}>Esta categoria não tem critérios definidos.</p>
    return <Formulario trabalho={trabalho} tipo={tipo} criterios={trabalho.criterios} onFeito={carregar} />
  }
  const grande = painel.grande_premio.find((t) => t.id === inscricaoId)

  return (
    <>
      <style>{`.jr-nota:focus-within { outline: 2px solid ${INK}; outline-offset: 2px; }`}</style>
      {bloco(painel.trabalhos.find((t) => t.id === inscricaoId), "categoria")}
      {grande && (
        <>
          <h4 style={{ fontFamily: FONT, color: INK, fontSize: "1.1rem", fontWeight: 700, margin: "1.75rem 0 0.75rem" }}>Grande Prémio Palmeira</h4>
          {bloco(grande, "grande_premio")}
        </>
      )}
    </>
  )
}

export default Votacao
