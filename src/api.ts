import type { Item, NewItem } from './types'

// Same origin i prod (gaveliste.pages.dev). Ved lokal utvikling proxyes /api
// til produksjon via vite.config.ts — samme data overalt.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

async function req(path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`API-feil ${res.status}`)
  return res.json()
}

export async function listItems(): Promise<Item[]> {
  return req('/items')
}

export async function addItem(input: NewItem): Promise<Item> {
  return req('/items', {
    method: 'POST',
    body: JSON.stringify({ ...input, id: crypto.randomUUID() }),
  })
}

export async function updateItem(id: string, patch: Partial<NewItem & { bought: boolean }>): Promise<void> {
  await req(`/items/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
}

export async function deleteItem(id: string): Promise<void> {
  await req(`/items/${id}`, { method: 'DELETE' })
}

/** Henter bilde-URL fra en produktside via API-et (og:image o.l.). */
export async function fetchImageFromUrl(pageUrl: string): Promise<string | null> {
  const data = await req('/fetch-image', { method: 'POST', body: JSON.stringify({ url: pageUrl }) })
  return data?.image ?? null
}
