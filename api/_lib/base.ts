/**
 * Accès à la base Upstash Redis (API REST), ajoutée depuis Vercel > Storage.
 * Vercel crée lui-même les variables : KV_REST_API_URL et KV_REST_API_TOKEN
 * (ou UPSTASH_REDIS_REST_URL et UPSTASH_REDIS_REST_TOKEN selon l'intégration).
 */
const URL_BASE = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const JETON = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

export const baseBranchee = () => Boolean(URL_BASE && JETON)

export async function redis<T = unknown>(...commande: (string | number)[]): Promise<T> {
  if (!baseBranchee()) throw new Error('Base de données non branchée')
  const r = await fetch(URL_BASE!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${JETON}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commande),
  })
  const json = (await r.json()) as { result?: T; error?: string }
  if (!r.ok || json.error) throw new Error(json.error ?? `Erreur base ${r.status}`)
  return json.result as T
}

/** Origines des applis natives (Capacitor iOS et Android), autorisées à appeler l'API. */
const ORIGINES_APPLI = 'capacitor://localhost'

export const json = (data: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'Access-Control-Allow-Origin': ORIGINES_APPLI, Vary: 'Origin' },
  })
