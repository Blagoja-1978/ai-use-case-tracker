import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { DEMO_MANAGER } from '../config'
import { Footer } from '../App'

export default function Login() {
  const { session } = useAuth()
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ email: '', password: '', full_name: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (session) return <Navigate to="/" replace />

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true)
    const { error } = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email: f.email, password: f.password })
      : await supabase.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.full_name } } })
    if (error) setError(error.message)
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-md flex-1 p-4 pt-16">
        <h1 className="mb-1 text-2xl font-semibold">AI Use-Case Tracker</h1>
        <p className="mb-6 text-stone-600">Zeige, wo KI in deiner Arbeit Zeit spart.</p>
        <form onSubmit={submit} className="card space-y-3">
          <h2 className="font-medium">{mode === 'login' ? 'Anmelden' : 'Konto erstellen'}</h2>
          {mode === 'signup' && <div><label className="label">Name</label>
            <input className="input" required value={f.full_name} onChange={set('full_name')} /></div>}
          <div><label className="label">E-Mail</label>
            <input className="input" type="email" required value={f.email} onChange={set('email')} /></div>
          <div><label className="label">Passwort</label>
            <input className="input" type="password" required minLength={6} value={f.password} onChange={set('password')} /></div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="btn w-full" disabled={busy}>{mode === 'login' ? 'Anmelden' : 'Registrieren'}</button>
          <button type="button" className="text-sm underline" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}>
            {mode === 'login' ? 'Noch kein Konto? Registrieren' : 'Schon ein Konto? Anmelden'}
          </button>
        </form>
        <div className="card mt-4 text-sm">
          <p className="font-medium">Demo-Manager-Zugang</p>
          <p>E-Mail: <code>{DEMO_MANAGER.email}</code></p>
          <p>Passwort: <code>{DEMO_MANAGER.password}</code></p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
