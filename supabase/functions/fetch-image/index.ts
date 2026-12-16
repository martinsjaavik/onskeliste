// Henter bilde-URL fra en produktside (og:image / twitter:image / første <img>)
// Deploy: supabase functions deploy fetch-image --no-verify-jwt
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function extract(html: string, pageUrl: string): string | null {
  const patterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["']/i,
    /<img[^>]+src=["']([^"']+\.(?:jpe?g|png|webp|avif)[^"']*)["']/i,
  ]
  for (const re of patterns) {
    const m = html.match(re)
    if (m?.[1]) {
      try {
        return new URL(m[1], pageUrl).href
      } catch {
        /* ugyldig URL, prøv neste */
      }
    }
  }
  return null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: CORS })
  }
  try {
    const { url } = await req.json()
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('bad protocol')
    const res = await fetch(parsed.href, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; OnskelisteBot/1.0)' },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    const html = (await res.text()).slice(0, 500_000)
    const image = extract(html, parsed.href)
    return new Response(JSON.stringify({ image }), {
      headers: { ...CORS, 'content-type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ image: null, error: String(e) }), {
      status: 200,
      headers: { ...CORS, 'content-type': 'application/json' },
    })
  }
})
