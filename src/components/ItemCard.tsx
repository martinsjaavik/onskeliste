import { useState } from 'react'
import type { Item } from '../types'
import { formatPrice } from '../image'

interface Props {
  item: Item
  /** true når man ser på sin egen liste: rediger/slett */
  canManage: boolean
  /** true når man ser på andres lister: se/merk kjøpt */
  canBuy: boolean
  onToggleBought: (item: Item) => void
  onEdit: (item: Item) => void
  onDelete: (item: Item) => void
}

export default function ItemCard({ item, canManage, canBuy, onToggleBought, onEdit, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false)
  // «Alltid fint å få» er forbruksvarer man kan få flere av, så der finnes ingen kjøpt-status.
  // «Kjøpt» er en overraskelse — eieren selv skal aldri se det.
  const buyable = canBuy && item.section !== 'alltid'
  const showBought = buyable && item.bought

  return (
    <article className={`card${showBought ? ' bought' : ''}`}>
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
          <div className={`row-actions${canManage && !buyable ? ' manage-only' : ''}`}>
            {buyable && (
              <button className="chip" onClick={() => onToggleBought(item)} aria-pressed={item.bought}>
                {item.bought ? '✓ Kjøpt' : 'Merk som kjøpt'}
              </button>
            )}
            {canManage && (
              <>
                <button className="icon" onClick={() => onEdit(item)} aria-label={`Rediger ${item.title}`}>✎</button>
                <button className="icon" onClick={() => setConfirming(true)} aria-label={`Fjern ${item.title}`}>🗑</button>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
