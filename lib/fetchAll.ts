import qs from "qs"
import { fetcher } from "./api"

const api_link = process.env.NEXT_PUBLIC_STRAPI_URL
const PAGE_SIZE = 100 // máximo permitido pelo Strapi (config/api.js)

// O Strapi devolve só 25 resultados por omissão. Esta função percorre todas
// as páginas, para nenhum trabalho ficar de fora da listagem.
export async function fetchAll(
  path: string,
  query: Record<string, any>,
  options: RequestInit = {}
): Promise<{ data: any[] }> {
  const getPage = (page: number) =>
    fetcher(
      `${api_link}${path}?${qs.stringify(
        { sort: ["id:asc"], ...query, pagination: { page, pageSize: PAGE_SIZE } },
        { encodeValuesOnly: true }
      )}`,
      options
    )

  const first = await getPage(1)
  const pageCount = first?.meta?.pagination?.pageCount ?? 1
  const rest = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, i) => getPage(i + 2)))
  return { data: [first, ...rest].flatMap((r) => r?.data ?? []) }
}
