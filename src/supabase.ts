import { createClient } from '@supabase/supabase-js'
import type { Item, NewItem } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

const client = url && key ? createClient(url, key) : null

/** true når appen kjører mot Supabase; ellers lagres alt lokalt i nettleseren (kun for utvikling). */
export const usingSupabase = client !== null

const LS_KEY = 'onskeliste.items.v1'
const readLocal = (): Item[] => JSON.parse(localStorage.getItem(LS_KEY) ?? '[]')
const writeLocal = (items: Item[]) => localStorage.setItem(LS_KEY, JSON.stringify(items))

export async function listItems(): Promise<Item[]> {
  if (!client) return readLocal()
  const { data, error } = await client.from('items').select('*').order('created_at', { ascending: true })
  if (error) throw error
  return data as Item[]
}

export async function addItem(input: NewItem): Promise<Item> {
  if (!client) {
    const item: Item = { ...input, id: crypto.randomUUID(), bought: false, created_at: new Date().toISOString() }
    writeLocal([...readLocal(), item])
    return item
  }
  const { data, error } = await client.from('items').insert(input).select().single()
  if (error) throw error
  return data as Item
}

export async function updateItem(id: string, patch: Partial<NewItem & { bought: boolean }>): Promise<void> {
  if (!client) {
    writeLocal(readLocal().map((i) => (i.id === id ? { ...i, ...patch } : i)))
    return
  }
  const { error } = await client.from('items').update(patch).eq('id', id)
  if (error) throw error
}

export async function deleteItem(id: string): Promise<void> {
  if (!client) {
    writeLocal(readLocal().filter((i) => i.id !== id))
    return
  }
  const { error } = await client.from('items').delete().eq('id', id)
  if (error) throw error
}

/** Henter bilde-URL fra en produktside via edge function (og:image o.l.). Krever Supabase. */
export async function fetchImageFromUrl(pageUrl: string): Promise<string | null> {
  if (!client) return null
  const { data, error } = await client.functions.invoke('fetch-image', { body: { url: pageUrl } })
  if (error || !data?.image) return null
  return data.image as string
}
