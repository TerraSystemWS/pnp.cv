import { getStrapiURL, apiClient } from "./api"

export { getStrapiURL }

export function getStrapiMedia(url: string | null) {
  if (url == null) return null
  if (url.startsWith("data:")) return url
  if (url.startsWith("http") || url.startsWith("//")) return url
  return `${getStrapiURL()}${url}`
}

// Strapi só gera os formatos (large/medium/small) quando a imagem original é
// maior do que o breakpoint, por isso cai para o próximo formato e, por fim,
// para o ficheiro original.
export function getStrapiImageUrl(
  attributes: any,
  preferred: Array<"large" | "medium" | "small" | "thumbnail"> = ["medium", "small", "large"]
) {
  if (!attributes) return null
  for (const f of preferred) {
    const url = attributes.formats?.[f]?.url
    if (url) return getStrapiMedia(url)
  }
  return getStrapiMedia(attributes.url ?? null)
}

// "20 de dezembro de 2026", sempre no dia de Cabo Verde (igual no servidor e no browser).
export const formatData = (value: string): string =>
  new Date(value).toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Atlantic/Cape_Verde" })

// Início do texto de um campo HTML do painel, sem etiquetas.
export function resumoHtml(html: string | null | undefined, max = 180): string {
  const texto = String(html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
  return texto.length > max ? `${texto.slice(0, max).replace(/\s+\S*$/, "")}…` : texto
}

export async function verificarEmail(email: string): Promise<unknown | null> {
  try {
    const response = await fetch(`/api/validate-email?email=${encodeURIComponent(email)}`)
    if (!response.ok) return null
    const data = await response.json()
    return data.data ?? null
  } catch (error) {
    console.error("Erro na verificação de email:", error)
    return null
  }
}
