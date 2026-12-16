import { PEOPLE } from '../people'

interface Props {
  onLogin: (personId: string) => void
}

export default function Login({ onLogin }: Props) {
  return (
    <div className="login">
      <div className="login-card">
        <p className="eyebrow">Familiens ønskeliste</p>
        <h1>Hvem er du?</h1>
        <p className="hint">Velg navnet ditt for å komme inn. Ingen passord — vi stoler på hverandre 🎁</p>
        <div className="login-grid">
          {PEOPLE.map((p) => (
            <button key={p.id} className="login-person" style={{ background: p.gradient }} onClick={() => onLogin(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
