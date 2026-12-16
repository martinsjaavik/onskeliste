import { json, preflight } from '../../api/_lib'

interface Env {
  DB: D1Database
}

export const onRequestOptions = () => preflight()

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  const id = String(params.id)
  const body: any = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return json({ error: 'Ugyldig body' }, 400)

  // Hvilke felt kan oppdateres — hviteliste
  const fields: [string, unknown][] = []
  if (typeof body.title === 'string' && body.title) fields.push(['title', body.title.slice(0, 200)])
  if ('url' in body) fields.push(['url', typeof body.url === 'string' && body.url ? body.url : null])
  if ('price' in body) fields.push(['price', typeof body.price === 'number' && body.price >= 0 ? body.price : null])
  if ('description' in body) fields.push(['description', typeof body.description === 'string' ? body.description.slice(0, 500) : null])
  if ('image_url' in body) fields.push(['image_url', typeof body.image_url === 'string' ? body.image_url : null])
  if (typeof body.bought === 'boolean') fields.push(['bought', body.bought ? 1 : 0])
  if (!fields.length) return json({ error: 'Ingen gyldige felter' }, 400)

  const sets = fields.map(([f]) => `${f} = ?`).join(', ')
  await env.DB.prepare(`UPDATE items SET ${sets} WHERE id = ?`)
    .bind(...fields.map(([, v]) => v), id)
    .run()
  return json({ ok: true })
}

export const onRequestDelete: PagesFunction<Env> = async ({ env, params }) => {
  await env.DB.prepare('DELETE FROM items WHERE id = ?').bind(String(params.id)).run()
  return json({ ok: true })
}
