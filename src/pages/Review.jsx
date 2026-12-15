import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { STATUSES } from '../config'
import { StatusBadge } from './MyUseCases'

function Row({ u, onSaved }) {
  const [status, setStatus] = useState(u.status)
  const [comment, setComment] = useState(u.manager_comment || '')
  const [msg, setMsg] = useState('')
  async function save() {
    const { error } = await supabase.from('use_cases')
      .update({ status, manager_comment: comment.trim() || null }).eq('id', u.id)
    setMsg(error ? error.message : 'Gespeichert'); if (!error) onSaved()
  }
  return (
    <article className="card space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-medium">{u.title}</h2><StatusBadge status={u.status} />
      </div>
      <p className="text-sm text-stone-600">{u.profiles?.full_name} · {u.ai_tool} · {u.departments?.name} · {u.hours_saved_per_week} Std./Woche</p>
      <p className="whitespace-pre-line text-sm">{u.problem}</p>
      <div className="grid gap-2 sm:grid-cols-[10rem_1fr_auto]">
        <select aria-label="Status" className="input" value={status} onChange={e => setStatus(e.target.value)}>
          {STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        <input aria-label="Kommentar" className="input" placeholder="Kommentar" value={comment} onChange={e => setComment(e.target.value)} />
        <button className="btn" onClick={save}>Speichern</button>
      </div>
      {msg && <p className="text-sm text-stone-600">{msg}</p>}
    </article>
  )
}

export default function Review() {
  const [items, setItems] = useState([])
  const [departments, setDepartments] = useState([])
  const [fs, setFs] = useState('')
  const [fd, setFd] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('use_cases')
      .select('*, departments(name), profiles(full_name)').order('created_at', { ascending: false })
    if (error) setError(error.message); else setItems(data)
  }
  useEffect(() => {
    supabase.from('departments').select('*').order('name').then(({ data }) => setDepartments(data || []))
    load()
  }, [])

  const shown = items.filter(u => (!fs || u.status === fs) && (!fd || u.department_id === fd))
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Review</h1>
      <div className="flex flex-wrap gap-3">
        <select aria-label="Filter Status" className="input !w-auto" value={fs} onChange={e => setFs(e.target.value)}>
          <option value="">Alle Status</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        <select aria-label="Filter Abteilung" className="input !w-auto" value={fd} onChange={e => setFd(e.target.value)}>
          <option value="">Alle Abteilungen</option>{departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {shown.length === 0 && <p className="text-stone-600">Keine Use Cases für diesen Filter.</p>}
      {shown.map(u => <Row key={u.id + u.updated_at} u={u} onSaved={load} />)}
    </div>
  )
}
