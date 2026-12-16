# AI Use-Case Tracker

Web-App: Mitarbeiter erfassen KI-Use-Cases, Manager prüfen sie und sehen ein Dashboard mit eingesparten Stunden pro Woche.

## Stack
- Vite + React 18 + react-router-dom, Tailwind CSS v4 (`@tailwindcss/vite`)
- Supabase (Auth, Postgres, RLS) über `@supabase/supabase-js`
- Hosting: Netlify, Deploy bei jedem Merge in `main`

## Ordnerstruktur
- `src/pages/` Login, MyUseCases, Review, Dashboard
- `src/lib/` `supabase.js` (Client), `auth.jsx` (Session + Profil)
- `src/config.js` GitHub-URL, Demo-Manager, Tool- und Status-Listen
- `supabase/migrations/` Schema, Trigger, RLS (Datenbank muss daraus neu aufbaubar sein)
  - `20261215000000_init.sql` Schema, Trigger, RLS
  - `20261215000100_grants.sql` Grants (Tabellenrechte für die Rollen)
- `supabase/seed.sql` Beispieldaten
- `public/_redirects` SPA-Redirect für Netlify
- `.claude/skills/` eigene Skills

## Tabellen (Namen nicht ändern)
`departments(id, name)`, `profiles(id, full_name, department_id, role, created_at)`,
`use_cases(id, user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment, created_at, updated_at)`

## Dashboard
Daten werden einmal geladen und im Frontend berechnet (`src/pages/Dashboard.jsx`):
- Eingesparte Stunden pro Woche (nur „In use“)
- Use Cases pro Status
- Stunden pro Woche nach Abteilung (In use)
- Stunden pro Woche nach KI-Tool (In use)
- Meistgenutzte KI-Tools

## Befehle
- `npm install`, `npm run dev` (lokal), `npm run build`, `npm run preview`
- Env: `.env` aus `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)

## Regeln
1. Sicherheit liegt in der Datenbank (RLS + Trigger), nicht im Frontend.
2. Nur den anon/publishable Key verwenden. Den `service_role`-Key niemals in Code, Repo oder Netlify.
3. `.env` nie committen. Neue Variablen in `.env.example` eintragen.
4. Pro Feature ein Branch (`feature/...`), Merge per Pull Request. `main` bleibt immer deploybar.
5. Kleine Commits mit aussagekräftigen Nachrichten.
6. Neue Dashboard-Zahlen mit dem Skill `new-dashboard-card` hinzufügen.
7. Schema-Änderungen nur als neue Datei in `supabase/migrations/`.
8. Diese Datei aktualisieren, wenn sich das Projekt ändert.
