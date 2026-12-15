-- Beispieldaten. ERST ausführen, nachdem der Manager-Account existiert und role = 'manager' gesetzt ist.
-- Läuft im SQL Editor (auth.uid() ist NULL), daher dürfen status/comment direkt gesetzt werden.
with m as (select id from public.profiles where role = 'manager' limit 1),
d as (select id, name from public.departments)
insert into public.use_cases (user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment)
select m.id, v.title, v.problem, v.tool, (select id from d where name = v.dept), v.hours, v.status, v.comment
from m, (values
 ('Angebotstexte entwerfen','Angebote werden von Hand geschrieben und dauern lange.','ChatGPT','Sales',4,'In use','Läuft gut, bitte Vorlagen teilen.'),
 ('Gesprächsnotizen zusammenfassen','Kundengespräche müssen dokumentiert werden.','Claude','Sales',3,'In use',null),
 ('Lead-Recherche','Firmeninfos vor dem ersten Anruf zusammensuchen.','Gemini','Sales',2,'Testing',null),
 ('Newsletter-Ideen','Neue Themen und Betreffzeilen für den Newsletter finden.','ChatGPT','Marketing',2.5,'In use',null),
 ('Social-Media-Posts','Posts für mehrere Kanäle anpassen.','Claude','Marketing',3,'In use',null),
 ('Bildbeschreibungen (Alt-Text)','Alt-Texte für die Website erstellen.','Gemini','Marketing',1,'Idea',null),
 ('Rechnungen prüfen','Eingangsrechnungen auf Fehler vergleichen.','Copilot','Finance',5,'Testing','Erst Datenschutz klären.'),
 ('Monatsbericht kommentieren','Abweichungen im Bericht in Worte fassen.','Claude','Finance',2,'In use',null),
 ('Stellenanzeigen schreiben','Anzeigen sind uneinheitlich und langsam erstellt.','ChatGPT','HR',3,'In use',null),
 ('Bewerbungen vorsortieren','Viele Bewerbungen manuell lesen.','Other','HR',6,'Rejected','Rechtlich zu riskant.'),
 ('Code-Reviews unterstützen','Erste Prüfung von Pull Requests.','Copilot','IT',4,'In use',null),
 ('Support-Tickets klassifizieren','Tickets von Hand der Kategorie zuordnen.','Claude','IT',3.5,'Idea',null)
) as v(title, problem, tool, dept, hours, status, comment);
