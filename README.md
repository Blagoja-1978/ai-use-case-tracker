# AI Use-Case Tracker

Mitarbeiter erfassen KI-Use-Cases, Manager prüfen sie und sehen, wie viele Stunden pro Woche KI spart.
Stack: Vite, React, Tailwind, Supabase, Netlify. Details: siehe `CLAUDE.md`.

## Lokal starten
```
cp .env.example .env   # Werte aus Supabase: Project Settings > API (URL + anon/publishable key)
npm install
npm run dev
```

## Datenbank aufbauen
1. `supabase/migrations/20261215000000_init.sql` im Supabase SQL Editor ausführen.
2. Manager-Account anlegen (Sign-up in der App), dann in Table Editor > `profiles` die `role` auf `manager` setzen.
3. `supabase/seed.sql` ausführen (Beispieldaten).
