import { CORS, json, preflight, readItemBody, rowToItem } from '../api/_lib'

interface Env {
  DB: D1Database
}

export const onRequestOptions = () => preflight()

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare(
    'SELECT * FROM items ORDER BY created_at ASC, rowid ASC',
  ).all()
  return json(results.map(rowToItem))
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const item = await readItemBody(request)
    await env.DB.prepare(
      `INSERT INTO items (id, person, section, title, url, price, description, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(item.id, item.person, item.section, item.title, item.url, item.price, item.description, item.image_url)
      .run()
    return json({ ...item, bought: false, created_at: new Date().toISOString() }, 201)
  } catch (e) {
    if (e instanceof Response) return e
    return json({ error: 'Kunne ikke lagre' }, 500)
  }
}
