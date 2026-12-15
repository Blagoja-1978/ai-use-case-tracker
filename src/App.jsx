import { Navigate, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './lib/auth'
import { supabase } from './lib/supabase'
import { GITHUB_URL } from './config'
import Login from './pages/Login'
import MyUseCases from './pages/MyUseCases'
import Review from './pages/Review'
import Dashboard from './pages/Dashboard'

function Protected({ managerOnly }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <p className="p-6">Lädt…</p>
  if (!session) return <Navigate to="/login" replace />
  if (managerOnly && profile?.role !== 'manager') return <Navigate to="/" replace />
  return <Layout />
}

function Layout() {
  const { profile } = useAuth()
  const link = ({ isActive }) => `px-2 py-1 rounded ${isActive ? 'bg-teal-800 text-white' : 'hover:bg-stone-200'}`
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 bg-white">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 p-3 text-sm">
          <strong className="mr-4">AI Use-Case Tracker</strong>
          <NavLink to="/" end className={link}>Meine Use Cases</NavLink>
          {profile?.role === 'manager' && <>
            <NavLink to="/review" className={link}>Review</NavLink>
            <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
          </>}
          <span className="ml-auto text-stone-500">{profile?.full_name} ({profile?.role})</span>
          <button className="btn-ghost" onClick={() => supabase.auth.signOut()}>Abmelden</button>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-4"><Outlet /></main>
      <Footer />
    </div>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-stone-200 p-4 text-center text-sm text-stone-500">
      <a className="underline" href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub-Repository</a>
    </footer>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected />}><Route path="/" element={<MyUseCases />} /></Route>
      <Route element={<Protected managerOnly />}>
        <Route path="/review" element={<Review />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
