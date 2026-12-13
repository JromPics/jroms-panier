# Entwicklungsprotokoll – JROM's Panier

## 12.–13.12.2026 – Rückblick auf den Prototyp

Die folgenden Versionsschritte sind aus den Projektgesprächen und bereitgestellten Update-Paketen rekonstruiert. Sie sind keine vollständige Git-Historie und keine unabhängige Bestätigung sämtlicher früherer Tests.

| Version | Ziel / Änderung |
|---|---|
| 0.1 | Vue-Starter, dreisprachige Produkte, Einkaufsliste, lokale Speicherung, PWA-Grundlage |
| 0.2 | Drei feste Sprachpaare, Korrektur der Produktübersetzung, moderneres Design |
| 0.3 | Einkaufsstatus, Rezeptbereich, Portionsrechner und Mengenkonsolidierung |
| 0.4 | Abteilungsfilter und produktspezifische Lernsymbole |
| 0.5 | Rezeptbestand auf 90 erweitert, Desserts, zeitgesteuerte Lernlogik |
| 0.5.1 | Desserts in gemeinsamen Rezeptfiltern statt eigener Hauptnavigation |
| 0.6 | Fokus auf Mein Einkauf und Gerichte; Lernbereich aus Oberfläche entfernt |
| 0.7 | Wochenplanung, Vorräte, eigene Rezepte, Budget und GitHub-Dokumentation |

## 13.12.2026 – Repository und lokale Projektstruktur

**Ziel:** einheitliche JROM-Namensgebung bei unverändertem App-Namen.

- GitHub-Repository von `mon-panier` nach `jroms-panier` umbenannt (`gh.exe repo rename jroms-panier --yes`). Erfolg und Remote-Update durch Nutzerausgabe bestätigt.
- Remote zusätzlich explizit auf `https://github.com/JromPics/jroms-panier.git` gesetzt.
- Lokale Umbenennung mehrfach durch einen offenen Prozess blockiert. Prozessliste zeigte einen Vite-Prozess mit Pfad `mon-panier`. Nach dem gezielten Beenden gelang `Rename-Item -Path "mon-panier" -NewName "jroms-panier" -ErrorAction Stop` laut Nutzerterminal. Andere Projekte wurden nicht absichtlich beendet.
- Paketname und erneuter lokaler Build sind noch offen.
- 52/52 Tests im bereitgestellten 0.7-Quellstand am 13.12.2026 erneut bestanden; nicht mit einem Test der lokalen, umbenannten Arbeitskopie verwechseln.

**Entscheidung:** App-Name Mon Panier bleibt; Repository und lokaler Ordner heißen `jroms-panier`. Deployment via Git-Integration von Cloudflare Pages empfohlen, damit Pushes ohne selbst verwalteten Actions-Workflow gebaut werden. Neue Cloudflare-Projekte werden vom Anbieter inzwischen bevorzugt auf Workers empfohlen; Pages bleibt hier der bewusst gewählte bestehende Workflow.

## Vorlage für weitere Einträge

```markdown
## YYYY-MM-DD – Titel
- Ziel / Anforderung:
- Änderungen und betroffene Dateien:
- Technische Entscheidung und Begründung:
- KI-Unterstützung / menschliche Prüfung:
- Tests (Befehl, Ergebnis, Umgebung):
- Commit / Deployment-URL:
- Offene Punkte und bekannte Einschränkungen:
```
