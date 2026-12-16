// Felles hjelpere for alle API-funksjoner
export const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'content-type': 'application/json' },
  })
}

export const preflight = (): Response => new Response(null, { status: 204, headers: CORS })

/** JSON-body med enkel validering av et item */
export async function readItemBody(request: Request) {
  const body: any = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') throw new Response('Ugyldig body', { status: 400 })
  const errors: string[] = []
  if (!body.id || typeof body.id !== 'string') errors.push('id')
  if (!body.person || typeof body.person !== 'string') errors.push('person')
  if (!['alltid', 'onsker', 'sparer'].includes(body.section)) errors.push('section')
  if (!body.title || typeof body.title !== 'string') errors.push('title')
  if (errors.length) throw new Response(`Mangler/ugyldig: ${errors.join(', ')}`, { status: 400 })
  return {
    id: body.id,
    person: body.person,
    section: body.section,
    title: String(body.title).slice(0, 200),
    url: typeof body.url === 'string' && body.url ? body.url : null,
    price: typeof body.price === 'number' && body.price >= 0 ? body.price : null,
    description: typeof body.description === 'string' && body.description ? body.description.slice(0, 500) : null,
    image_url: typeof body.image_url === 'string' && body.image_url ? body.image_url : null,
  }
}

/** Rad fra D1 → item-API-format (bought som boolean) */
export const rowToItem = (r: any) => ({ ...r, price: r.price ?? null, bought: !!r.bought })
