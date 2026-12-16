import { useState } from 'react'
import type { Item } from '../types'
import { formatPrice } from '../image'

interface Props {
  item: Item
  onToggleBought: (item: Item) => void
  onEdit: (item: Item) => void
  onDelete: (item: Item) => void
}

export default function ItemCard({ item, onToggleBought, onEdit, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false)

  return (
    <article className={`card${item.bought ? ' bought' : ''}`}>
      {item.image_url && <img className="thumb" src={item.image_url} alt="" loading="lazy" referrerPolicy="no-referrer" />}
      <div className="card-body">
        <h4>{item.title}</h4>
        {item.description && <p className="desc">{item.description}</p>}
        <div className="meta">
          {item.price !== null && <span className="price">{formatPrice(item.price)}</span>}
          {item.url && (
            <a href={item.url} target="_blank" rel="noopener noreferrer">
              Se produkt ↗
            </a>
          )}
        </div>
        {confirming ? (
          <div className="confirm" role="alert">
            <span>Fjerne «{item.title}»?</span>
            <button className="danger" onClick={() => onDelete(item)}>Ja, fjern</button>
            <button className="ghost" onClick={() => setConfirming(false)}>Nei</button>
          </div>
        ) : (
          <div className="row-actions">
            <button className="chip" onClick={() => onToggleBought(item)} aria-pressed={item.bought}>
              {item.bought ? '✓ Kjøpt' : 'Merk som kjøpt'}
            </button>
            <button className="icon" onClick={() => onEdit(item)} aria-label={`Rediger ${item.title}`}>✎</button>
            <button className="icon" onClick={() => setConfirming(true)} aria-label={`Fjern ${item.title}`}>🗑</button>
          </div>
        )}
      </div>
    </article>
  )
}
