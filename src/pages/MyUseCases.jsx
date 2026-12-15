import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { AI_TOOLS } from '../config'

export function StatusBadge({ status }) {
  const c = { Idea: 'bg-stone-200', Testing: 'bg-amber-200', 'In use': 'bg-emerald-200', Rejected: 'bg-red-200' }[status]
  return <span className={`rounded px-2 py-0.5 text-xs ${c}`}>{status}</span>
}

function Form({ initial, departments, onSave, onCancel }) {
  const [f, setF] = useState(initial || { title: '', problem: '', ai_tool: 'ChatGPT', department_id: departments[0]?.id || '', hours_saved_per_week: 0 })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  async function submit(e) {
    e.preventDefault()
    const hours = Number(f.hours_saved_per_week)
    if (!f.title.trim() || !f.problem.trim()) return setErr('Titel und Problem sind Pflicht.')
    if (!(hours >= 0)) return setErr('Stunden müssen 0 oder mehr sein.')
    const e2 = await onSave({ title: f.title.trim(), problem: f.problem.trim(), ai_tool: f.ai_tool, department_id: f.department_id, hours_saved_per_week: hours })
    if (e2) setErr(e2.message)
  }
  return (
    <form onSubmit={submit} className="card space-y-3">
      <div><label className="label">Titel *</label><input className="input" value={f.title} onChange={set('title')} /></div>
      <div><label className="label">Problem, das gelöst wird *</label><textarea className="input" rows={3} value={f.problem} onChange={set('problem')} /></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div><label className="label">KI-Tool</label>
          <select className="input" value={f.ai_tool} onChange={set('ai_tool')}>{AI_TOOLS.map(t => <option key={t}>{t}</option>)}</select></div>
        <div><label className="label">Abteilung</label>
          <select className="input" value={f.department_id} onChange={set('department_id')}>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        <div><label className="label">Stunden pro Woche</label>
          <input className="input" type="number" min="0" step="0.5" value={f.hours_saved_per_week} onChange={set('hours_saved_per_week')} /></div>
      </div>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <div className="flex gap-2"><button className="btn">Speichern</button>
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Abbrechen</button>}</div>
    </form>
  )
}

export default function MyUseCases() {
  const { session } = useAuth()
  const [items, setItems] = useState([])
  const [departments, setDepartments] = useState([])
  const [editing, setEditing] = useState(null) // null | 'new' | id
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('use_cases').select('*, departments(name)')
      .eq('user_id', session.user.id).order('created_at', { ascending: false })
    if (error) setError(error.message); else setItems(data)
  }
  useEffect(() => {
    supabase.from('departments').select('*').order('name').then(({ data }) => setDepartments(data || []))
    load()
  }, [])

  async function save(values, id) {
    const q = id ? supabase.from('use_cases').update(values).eq('id', id)
                 : supabase.from('use_cases').insert({ ...values, user_id: session.user.id })
    const { error } = await q
    if (error) return error
    setEditing(null); load()
  }
  async function remove(id) {
    if (!window.confirm('Use Case wirklich löschen?')) return
    const { error } = await supabase.from('use_cases').delete().eq('id', id)
    if (error) setError(error.message); else load()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Meine Use Cases</h1>
        {editing === null && <button className="btn" onClick={() => setEditing('new')}>Neuer Use Case</button>}
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {editing === 'new' && <Form departments={departments} onSave={(v) => save(v)} onCancel={() => setEditing(null)} />}
      {items.length === 0 && editing === null && <p className="text-stone-600">Noch nichts erfasst. Lege deinen ersten Use Case an.</p>}
      {items.map(u => editing === u.id
        ? <Form key={u.id} initial={u} departments={departments} onSave={(v) => save(v, u.id)} onCancel={() => setEditing(null)} />
        : (
        <article key={u.id} className="card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-medium">{u.title}</h2><StatusBadge status={u.status} />
          </div>
          <p className="mt-1 text-sm text-stone-600">{u.ai_tool} · {u.departments?.name} · {u.hours_saved_per_week} Std./Woche</p>
          <p className="mt-2 whitespace-pre-line text-sm">{u.problem}</p>
          {u.manager_comment && <p className="mt-2 rounded bg-stone-100 p-2 text-sm"><strong>Kommentar des Managers:</strong> {u.manager_comment}</p>}
          <div className="mt-3 flex gap-2">
            <button className="btn-ghost" onClick={() => setEditing(u.id)}>Bearbeiten</button>
            <button className="btn-ghost" onClick={() => remove(u.id)}>Löschen</button>
          </div>
        </article>
      ))}
    </div>
  )
}
