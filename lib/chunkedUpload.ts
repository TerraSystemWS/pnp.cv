// Envio de ficheiros em pedaços. Ficheiros grandes enviados de ligações
// lentas/instáveis (ex: Cabo Verde) nunca completam um único POST antes de a
// ligação ser cortada (~60s), por isso cada pedaço é curto o suficiente para
// terminar mesmo em ligações fracas, com nova tentativa por pedaço.
const CHUNK_SIZE = 2 * 1024 * 1024 // 2MB
const MAX_CHUNK_RETRIES = 3

function uploadChunk(
  endpoint: string,
  jwt: string,
  blob: Blob,
  onChunkProgress: (loaded: number) => void
): Promise<void> {
  const attempt = (retriesLeft: number): Promise<void> =>
    new Promise((resolve, reject) => {
      const formData = new FormData()
      formData.append("chunk", blob)

      const xhr = new XMLHttpRequest()
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) onChunkProgress(event.loaded)
      }
      xhr.onreadystatechange = () => {
        if (xhr.readyState !== XMLHttpRequest.DONE) return
        if (xhr.status === 200) {
          resolve()
        } else if (retriesLeft > 0) {
          onChunkProgress(0)
          setTimeout(() => {
            attempt(retriesLeft - 1).then(resolve, reject)
          }, 800 * (MAX_CHUNK_RETRIES - retriesLeft + 1))
        } else {
          reject(new Error("Falha ao enviar um pedaço do ficheiro"))
        }
      }
      xhr.open("POST", endpoint)
      xhr.setRequestHeader("Authorization", `Bearer ${jwt}`)
      xhr.send(formData)
    })

  return attempt(MAX_CHUNK_RETRIES)
}

// Devolve os ids criados no Media Library. onProgress recebe 0–100.
export async function uploadInChunks(
  apiLink: string,
  jwt: string,
  file: File,
  onProgress: (percent: number) => void
): Promise<number[]> {
  const base = `${apiLink}/api/chunked-upload`
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` }
  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE))

  const initRes = await fetch(`${base}/init`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      filename: file.name,
      mimetype: file.type || "application/octet-stream",
      size: file.size,
      totalChunks,
    }),
  })
  if (!initRes.ok) throw new Error("Não foi possível iniciar o upload")
  const { uploadId } = await initRes.json()

  for (let i = 0; i < totalChunks; i += 1) {
    const start = i * CHUNK_SIZE
    const blob = file.slice(start, Math.min(start + CHUNK_SIZE, file.size))
    // eslint-disable-next-line no-await-in-loop
    await uploadChunk(`${base}/${uploadId}/chunks/${i}`, jwt, blob, (loaded) =>
      onProgress(Math.min(100, Math.round(((start + loaded) * 100) / file.size)))
    )
  }

  const completeRes = await fetch(`${base}/${uploadId}/complete`, { method: "POST", headers, body: "{}" })
  if (!completeRes.ok) throw new Error("Não foi possível concluir o upload")
  const files = await completeRes.json()
  return files.map((f: { id: number }) => f.id)
}
