---
name: new-dashboard-card
description: Fügt dem Manager-Dashboard eine neue Kennzahl (Karte oder Tabelle) nach den Konventionen dieses Projekts hinzu. Nutze es, wenn eine neue Zahl auf dem Dashboard erscheinen soll.
---

# new-dashboard-card

## Vorgehen
1. Frage, welche Zahl gezeigt werden soll und aus welchem Feld von `use_cases` sie kommt. Zählt nur Status "In use"? Das sagt die Aufgabe oft ausdrücklich.
2. Öffne `src/pages/Dashboard.jsx`. Daten werden einmal geladen (`items`) und im Frontend berechnet. Keine zusätzliche Datenbankabfrage nötig, solange das Feld in `use_cases` oder `departments` liegt.
3. Berechne die Werte mit den Helfern `sum` und `group` aus der Datei.
4. Zeige sie mit der Komponente `Table` (Titel, Spaltenköpfe `[a, b]`, Zeilen `[[key, value], ...]`) oder als Einzelzahl in einer `section.card` wie "Eingesparte Stunden".
5. Neue Spalte in der Datenbank nötig? Neue Migration in `supabase/migrations/` anlegen, nicht die alte ändern.
6. Prüfe: `npm run build` läuft, und die Zahl stimmt mit den Daten im Supabase Table Editor überein.
7. Ergänze bei Bedarf `CLAUDE.md` und committe auf dem Branch `feature/dashboard`.

## Konventionen
- Texte auf Deutsch, Satzschreibweise.
- Tailwind-Klassen `card`, `input`, `btn` aus `src/index.css` verwenden.
- Leere Daten dürfen die Seite nicht zum Absturz bringen.
