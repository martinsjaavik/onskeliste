import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { PEOPLE, SECTIONS } from './people'
import type { Item, NewItem, SectionId } from './types'
import { addItem, deleteItem, listItems, updateItem, usingSupabase } from './supabase'
import ItemCard from './components/ItemCard'
import ItemForm from './components/ItemForm'
import Login from './components/Login'

type FormState = { section: SectionId; item?: Item } | null

const USER_KEY = 'onskeliste.user'

export default function App() {
  const [me, setMe] = useState<string | null>(() => {
    const saved = localStorage.getItem(USER_KEY)
    return saved && PEOPLE.some((p) => p.id === saved) ? saved : null
  })
  const [personId, setPersonId] = useState(() => {
    const fromHash = location.hash.slice(1)
    return PEOPLE.some((p) => p.id === fromHash) ? fromHash : PEOPLE[0].id
  })
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState<FormState>(null)

  const person = PEOPLE.find((p) => p.id === personId)!
  const isMe = personId === me
  const mePerson = PEOPLE.find((p) => p.id === me)

  const reload = useCallback(async () => {
    try {
      setItems(await listItems())
      setError('')
    } catch {
      setError('Kunne ikke hente listen. Prøv igjen senere.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
    const onVisible = () => document.visibilityState === 'visible' && reload()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [reload])

  useEffect(() => {
    location.hash = personId
  }, [personId])

  function login(id: string) {
    localStorage.setItem(USER_KEY, id)
    setMe(id)
    setPersonId(id)
  }

  function logout() {
    localStorage.removeItem(USER_KEY)
    setMe(null)
  }

  async function run(op: () => Promise<void>) {
    try {
      await op()
      await reload()
    } catch {
      setError('Handlingen feilet. Prøv igjen.')
    }
  }

  const save = (data: NewItem) =>
    (form?.item ? updateItem(form.item.id, data) : addItem(data).then(() => undefined)).then(async () => {
      setForm(null)
      await reload()
    })

  const style = {
    '--accent': person.color,
    '--soft': person.soft,
    '--dark': person.dark,
    '--gradient': person.gradient,
  } as CSSProperties

  if (!me) return <Login onLogin={login} />

  return (
    <div className="app" style={style}>
      <header className="hero">
        <p className="eyebrow">Familiens ønskeliste</p>
        <h1>{person.name}</h1>
        {isMe && <p className="you-notice">Dette er din egen liste ✏️</p>}
        <nav className="tabs" aria-label="Velg person">
          {PEOPLE.map((p) => (
            <button
              key={p.id}
              className={`tab${p.id === personId ? ' active' : ''}`}
              style={{ '--tab': p.color } as CSSProperties}
              onClick={() => setPersonId(p.id)}
              aria-current={p.id === personId}
            >
              <span className="dot" />
              {p.name}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {!usingSupabase && (
          <p className="notice">Lokal modus: Supabase er ikke konfigurert, data lagres kun i denne nettleseren.</p>
        )}
        {error && <p className="notice error">{error}</p>}
        {loading ? (
          <p className="empty">Laster…</p>
        ) : (
          SECTIONS.map((s) => {
            const list = items.filter((i) => i.person === personId && i.section === s.id)
            return (
              <section key={s.id} className="section" aria-labelledby={`h-${s.id}`}>
                <div className="section-head">
                  <div>
                    <h2 id={`h-${s.id}`}>
                      <span aria-hidden>{s.emoji}</span> {s.title}
                    </h2>
                    <p className="hint">{s.hint}</p>
                  </div>
                  {isMe && (
                    <button className="primary add" onClick={() => setForm({ section: s.id })}>
                      + Legg til
                    </button>
                  )}
                </div>
                {list.length === 0 ? (
                  <p className="empty">{isMe ? 'Ingenting her ennå — legg til noe!' : `${person.name} har ikke lagt inn noe her ennå.`}</p>
                ) : (
                  <div className="grid">
                    {list.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        canManage={isMe}
                        canBuy={!isMe}
                        onToggleBought={(i) => run(() => updateItem(i.id, { bought: !i.bought }))}
                        onEdit={(i) => setForm({ section: i.section, item: i })}
                        onDelete={(i) => run(() => deleteItem(i.id))}
                      />
                    ))}
                  </div>
                )}
              </section>
            )
          })
        )}
      </main>

      {form && isMe && (
        <ItemForm
          person={personId}
          section={form.section}
          initial={form.item}
          onSave={save}
          onCancel={() => setForm(null)}
        />
      )}

      <footer className="userbar">
        <span>
          Innlogget som <strong>{mePerson?.name}</strong>
        </span>
        <button className="ghost" onClick={logout}>Bytt person</button>
      </footer>
    </div>
  )
}
