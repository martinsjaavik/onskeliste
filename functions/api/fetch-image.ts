import { json, preflight } from '../api/_lib'

// Henter produktbilde fra en side, server-side (ingen CORS). Prøver flere User-Agents
// (mange nettbutikker blokkerer "bots", men serverer og:image til sosiale crawlere)
// og flere kilder i HTML-en: meta-tags, JSON-LD, itemprop, link rel og til slutt <img>.

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  'Twitterbot/1.0',
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
]

const META_KEYS = [
  'og:image:secure_url',
  'og:image:url',
  'og:image',
  'twitter:image',
  'twitter:image:src',
  'image',
  'thumbnail',
]

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&#38;/g, '&').replace(/&quot;/g, '"').replace(/&#x2F;/g, '/').replace(/&#47;/g, '/').trim()

function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of tag.matchAll(/([a-zA-Z:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '')
  }
  return out
}

function abs(src: string | undefined, base: string): string | null {
  if (!src || src.startsWith('data:')) return null
  // Forkast uutfylte maler ("${bilde}", "{{img}}") fra JS-genererte sider
  if (/\$\{|\{\{|%7B|%24%7B/i.test(src)) return null
  try {
    return new URL(src.startsWith('//') ? `https:${src}` : src, base).href
  } catch {
    return null
  }
}

/** JSON-LD: finn "image" i Product (eller hvilket som helst objekt) */
function fromJsonLd(html: string, base: string): string | null {
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let data: unknown
    try {
      data = JSON.parse(m[1])
    } catch {
      continue
    }
    const stack: unknown[] = [data]
    while (stack.length) {
      const node = stack.pop()
      if (Array.isArray(node)) stack.push(...node)
      else if (node && typeof node === 'object') {
        const obj = node as Record<string, unknown>
        const img = obj.image ?? obj.thumbnailUrl
        const first = Array.isArray(img) ? img[0] : img
        const url = typeof first === 'string' ? first : (first as any)?.url ?? (first as any)?.contentUrl
        const resolved = typeof url === 'string' ? abs(url, base) : null
        if (resolved) return resolved
        stack.push(...Object.values(obj).filter((v) => v && typeof v === 'object'))
      }
    }
  }
  return null
}

function extract(html: string, base: string): string | null {
  const head = html.slice(0, 600_000)

  // 1. <meta property|name|itemprop=... content=...> i prioritert rekkefølge
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => attrs(m[0]))
  for (const key of META_KEYS) {
    for (const a of metas) {
      const k = (a.property ?? a.name ?? a.itemprop ?? '').toLowerCase()
      if (k === key) {
        const r = abs(a.content, base)
        if (r) return r
      }
    }
  }

  // 2. JSON-LD Product
  const ld = fromJsonLd(head, base)
  if (ld) return ld

  // 3. <link rel="image_src"> og itemprop="image"
  for (const m of head.matchAll(/<link\b[^>]*>/gi)) {
    const a = attrs(m[0])
    if ((a.rel ?? '').toLowerCase() === 'image_src') {
      const r = abs(a.href, base)
      if (r) return r
    }
  }
  for (const m of head.matchAll(/<(?:img|link)\b[^>]*itemprop=["']image["'][^>]*>/gi)) {
    const a = attrs(m[0])
    const r = abs(a.src ?? a.href ?? a['data-src'], base)
    if (r) return r
  }

  // 4. Første rimelige <img> (hopper over logoer, ikoner, sporingspiksler, svg)
  const bad = /logo|icon|sprite|avatar|pixel|tracking|badge|flag|spinner|placeholder|blank|\.svg|\.gif/i
  for (const m of head.matchAll(/<img\b[^>]*>/gi)) {
    const a = attrs(m[0])
    const cand = a['data-src'] ?? a['data-original'] ?? a['data-lazy-src'] ?? a.src ?? a['srcset']?.split(/\s+/)[0]
    if (!cand || bad.test(cand) || bad.test(a.class ?? '') || bad.test(a.alt ?? '')) continue
    const w = Number(a.width)
    if (w && w < 120) continue
    const r = abs(cand, base)
    if (r) return r
  }
  return null
}

async function tryFetch(url: string, ua: string): Promise<string | null> {
  const res = await fetch(url, {
    headers: {
      'user-agent': ua,
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'accept-language': 'nb-NO,nb;q=0.9,en;q=0.8',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) return null
  const type = res.headers.get('content-type') ?? ''
  if (type.startsWith('image/')) return res.url // lenken er selv et bilde
  const html = await res.text()
  return extract(html, res.url || url)
}

export const onRequestOptions = () => preflight()

export const onRequestPost: PagesFunction = async ({ request }) => {
  try {
    const { url } = (await request.json()) as { url: string }
    const parsed = new URL(url)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('bad protocol')
    // Ikke la API-et brukes mot interne adresser
    if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|\[)/i.test(parsed.hostname)) throw new Error('blocked host')

    for (const ua of USER_AGENTS) {
      try {
        const image = await tryFetch(parsed.href, ua)
        if (image) return json({ image })
      } catch {
        /* prøv neste user agent */
      }
    }
    return json({ image: null })
  } catch {
    return json({ image: null })
  }
}
