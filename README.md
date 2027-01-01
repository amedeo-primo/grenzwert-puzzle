# Mathe-Puzzle

Unterrichts-App: Die Klasse löst Grenzwerte im Unendlichen und deckt gemeinsam ein Bild am Beamer auf.

- Beamer: Seite öffnen, «Neue Runde erstellen», Klasse und Namen eingeben.
- Schülerinnen und Schüler: QR-Code scannen, Namen wählen, Aufgaben lösen.

Verbindung über Supabase Realtime (Broadcast); es werden keine Daten in einer Datenbank gespeichert.
Die Namen werden nur auf dem Beamer-Computer gespeichert.

© 2026 Amedeo Primo · erstellt mit Claude (Anthropic) · Drittsoftware siehe vendor/LICENSES.txt

## Quellcode und neue Themen

Der Quellcode liegt in `src/`: `app.js` (Kern), `template.html` (Layout), `themes/*.js` (ein File pro Thema).
Ein neues Thema ist ein weiteres File in `src/themes/`, das `registerTheme({...})` aufruft (Vorlage: `themes/liminf.js`).
Themen mit `paint:true` (Vorlage: `themes/funktionen.js`) laufen im Gemälde-Modus: Gruppen färben ein graues Gemälde,
drei Schlussfragen färben die Mitte, und die Lehrperson hat auf dem Handy eine eigene Ansicht (PIN).
`build.py` setzt alles zu `index.html` zusammen.
