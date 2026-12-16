import { useState, type FormEvent } from 'react'
import type { Item, NewItem, SectionId } from '../types'
import { fileToDataUrl, normalizeUrl } from '../image'
import { fetchImageFromUrl, usingSupabase } from '../supabase'

interface Props {
  person: string
  section: SectionId
  initial?: Item
  onSave: (item: NewItem) => Promise<void>
  onCancel: () => void
}

export default function ItemForm({ person, section, initial, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [url, setUrl] = useState(initial?.url ?? '')
  const [price, setPrice] = useState(initial?.price?.toString() ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [image, setImage] = useState(initial?.image_url ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [imgStatus, setImgStatus] = useState<'' | 'soker' | 'fant' | 'ikke-fant'>('')

  // Prøv å hente bilde automatisk når lenke-feltet forlates, hvis bilde-feltet er tomt
  async function onUrlBlur() {
    const pageUrl = normalizeUrl(url)
    if (!pageUrl || image || !usingSupabase) return
    setImgStatus('soker')
    const found = await fetchImageFromUrl(pageUrl)
    if (found) {
      setImage(found)
      setImgStatus('fant')
    } else {
      setImgStatus('ikke-fant')
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setBusy(true)
    setError('')
    try {
      const parsed = price.trim() ? Number(price.replace(/\s/g, '').replace(',', '.')) : null
      if (parsed !== null && (Number.isNaN(parsed) || parsed < 0)) throw new Error('Prisen må være et tall')
      await onSave({
        person,
        section,
        title: title.trim(),
        url: normalizeUrl(url),
        price: parsed,
        description: description.trim() || null,
        image_url: image.trim() || null,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Noe gikk galt')
      setBusy(false)
    }
  }

  async function onFile(file?: File) {
    if (!file) return
    try {
      setImage(await fileToDataUrl(file))
    } catch {
      setError('Kunne ikke lese bildet')
    }
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit} aria-label={initial ? 'Rediger ønske' : 'Nytt ønske'}>
        <h3>{initial ? 'Rediger' : 'Legg til'}</h3>
        <label>
          Tittel *
          <input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus required maxLength={120} />
        </label>
        <label>
          Lenke
          <input value={url} onChange={(e) => setUrl(e.target.value)} onBlur={onUrlBlur} placeholder="https://…" inputMode="url" />
          {imgStatus === 'soker' && <span className="img-status">Søker etter bilde…</span>}
          {imgStatus === 'fant' && <span className="img-status ok">Hentet bilde automatisk ✓</span>}
          {imgStatus === 'ikke-fant' && <span className="img-status">Fant ikke bilde automatisk — lim inn bilde-URL eller last opp</span>}
        </label>
        <label>
          Pris (kr)
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="Valgfri" />
        </label>
        <label>
          Beskrivelse
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} maxLength={300} />
        </label>
        <label>
          Bilde (lenke eller opplasting)
          <input
            value={image.startsWith('data:') ? '' : image}
            onChange={(e) => setImage(e.target.value)}
            placeholder={image.startsWith('data:') ? 'Bilde lastet opp ✓' : 'https://…/bilde.jpg'}
          />
          <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {image && <img className="preview" src={image} alt="Forhåndsvisning" />}
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button type="button" className="ghost" onClick={onCancel}>Avbryt</button>
          <button type="submit" className="primary" disabled={busy || !title.trim()}>
            {busy ? 'Lagrer…' : 'Lagre'}
          </button>
        </div>
      </form>
    </div>
  )
}
