/** Skalerer ned et opplastet bilde og returnerer det som data-URL (JPEG), så det kan lagres i tabellen uten Storage. */
export function fileToDataUrl(file: File, maxSize = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(objectUrl)
      resolve(canvas.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Kunne ikke lese bildet'))
    }
    img.src = objectUrl
  })
}

export const formatPrice = (p: number) => `${new Intl.NumberFormat('nb-NO').format(p)} kr`

export function normalizeUrl(u: string): string | null {
  const t = u.trim()
  if (!t) return null
  return /^https?:\/\//i.test(t) ? t : `https://${t}`
}
