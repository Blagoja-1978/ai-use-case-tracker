import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { STATUSES } from '../config'

const sum = (arr) => arr.reduce((a, b) => a + Number(b.hours_saved_per_week || 0), 0)
const group = (arr, key) => arr.reduce((m, u) => { const k = key(u); (m[k] ||= []).push(u); return m }, {})

function Table({ title, rows, head }) {
  return (
    <section className="card">
      <h2 className="mb-2 font-medium">{title}</h2>
      <table className="w-full text-sm">
        <thead><tr className="text-left text-stone-500"><th className="py-1">{head[0]}</th><th className="py-1 text-right">{head[1]}</th></tr></thead>
        <tbody>{rows.map(([k, v]) => <tr key={k} className="border-t border-stone-100"><td className="py-1">{k}</td><td className="py-1 text-right">{v}</td></tr>)}</tbody>
      </table>
    </section>
  )
}

export default function Dashboard() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    supabase.from('use_cases').select('*, departments(name)')
      .then(({ data, error }) => error ? setError(error.message) : setItems(data))
  }, [])
  if (error) return <p role="alert" className="text-red-700">{error}</p>
  if (!items) return <p>Lädt…</p>

  const inUse = items.filter(u => u.status === 'In use')
  const byStatus = STATUSES.map(s => [s, items.filter(u => u.status === s).length])
  const byDept = Object.entries(group(inUse, u => u.departments?.name || '–')).map(([k, v]) => [k, sum(v)]).sort((a, b) => b[1] - a[1])
  const hoursByTool = Object.entries(group(inUse, u => u.ai_tool || '–')).map(([k, v]) => [k, sum(v)]).sort((a, b) => b[1] - a[1])
  const byTool = Object.entries(group(items, u => u.ai_tool)).map(([k, v]) => [k, v.length]).sort((a, b) => b[1] - a[1])

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <section className="card">
        <p className="text-sm text-stone-600">Eingesparte Stunden pro Woche (nur Status „In use“)</p>
        <p className="text-4xl font-semibold" data-testid="total-hours">{sum(inUse)}</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <Table title="Use Cases pro Status" head={['Status', 'Anzahl']} rows={byStatus} />
        <Table title="Stunden pro Woche nach Abteilung (In use)" head={['Abteilung', 'Stunden']} rows={byDept} />
        <Table title="Stunden pro Woche nach KI-Tool (In use)" head={['Tool', 'Stunden']} rows={hoursByTool} />
        <Table title="Meistgenutzte KI-Tools" head={['Tool', 'Use Cases']} rows={byTool} />
      </div>
    </div>
  )
}
