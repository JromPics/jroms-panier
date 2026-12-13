# 0.7.1 – Preisbezugsmenge und Packungspreise

Datum: 2026-12-13

## Ausgangslage
Der bisherige Stückpreis war auf die angezeigte Mengeneinheit bezogen. 0,40 EUR je Gramm bei 250 g Hackfleisch ergaben beispielsweise 100 EUR. Die Berechnung entsprach der alten Definition, die Eingabe war aber nicht alltagstauglich.

## Umsetzung
- Preis, Bezugsmenge, Einheit und optionale Rundung auf ganze Gebinde getrennt speichern.
- Standard für neue Preise: die aktuell benötigte Menge. Alternativ per kg, l oder Einheit; beliebige kompatible Bezugsmengen (z. B. 500 g) möglich.
- Umrechnung nur zwischen kompatiblen Einheiten. Keine automatische Schätzung von Stückgewichten.
- Anteilig: Bedarf / Bezugsmenge * Preis; bei ganzen Gebinden Verhältnis aufrunden. Geldbeträge auf Cent runden.
- Vorschau des Artikelpreises vor dem Speichern; Preis löschen und Bearbeiten abbrechen möglich.
- Vorhandene Preise ohne Bezugsmenge werden als Preis für eine Einheit übernommen. Falsch eingetragene Altpreise müssen manuell berichtigt werden.
- Keine Preisabfrage bei Supermärkten; keine automatische Änderung der benötigten Mengen oder des Vorrats durch die Preisschätzung.

## Tests
57/57 Node-Logiktests im zusammengeführten Stand von 0.7 und 0.7.1 bestanden. Fünf neue Tests für Bezugsmenge, Umrechnung, ganze Gebinde, Altpreise/Speicherung und ungültige Preise.
Vue-Produktionsbuild und UI-Test auf dem Zielgerät noch ausstehend.

## Deployment
Projekt bleibt auf Cloudflare Pages; Push auf main soll einen Build auslösen. Automatisches Deployment und Custom Domain sind separat zu verifizieren. Keine DNS-Änderung für dieses Update.
