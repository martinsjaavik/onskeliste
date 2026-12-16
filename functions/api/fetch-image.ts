import { json, preflight } from '../api/_lib'

// Henter og:image/twitter:image/forste <img> fra en produktside, server-side (ingen CORS-problemer)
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

export const onRequestOptions = () => preflight()

export const onRequestPost: PagesFunction = async ({ request }) => {
  try {
    const { url } = await request.json()
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('bad protocol')
    const res = await fetch(parsed.href, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; GavelisteBot/1.0)' },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    const html = (await res.text()).slice(0, 500_000)
    return json({ image: extract(html, parsed.href) })
  } catch {
    return json({ image: null })
  }
}
