# 0.7.3 – Einkaufsliste zuerst

Datum: 2026-12-13

## Anforderungen und Entscheidung
Die Einkaufsliste bleibt die Hauptansicht. Budget und Vorrat sind optionale, standardmäßig geschlossene Unterbereiche. Die Budgetübersicht zeigt im geschlossenen Zustand eine Schätzung, die bei fehlenden Preisen ausdrücklich als teilweise markiert ist. Die Abteilungen sind standardmäßig eingeklappt. Eine kompakte Schaltfläche zeigt die aktive Abteilung und Artikelanzahl. Auswahl schließt den Filter automatisch; der Filter bleibt aktiv und lässt sich mit × zurücksetzen.

## Umsetzung
- `App.vue`: ein gemeinsamer Aufklappzustand für Budget und Vorrat, optionaler Listen-Suchbereich, kompakte Preis- und Mengenaktionen unmittelbar am Artikel, Mengenbearbeitung bei Bedarf. Der Preisdialog aus 0.7.2 bleibt erhalten.
- `planning.js`: `categoryCosts` gruppiert alle Listenpositionen anhand der Produktkategorie und verwendet dieselbe Cent-Rundung wie die bestehende Budgetberechnung. Pro Kategorie werden Gesamtkosten, offene Kosten, geschätzte erledigte Kosten und fehlende Preise angezeigt; unabhängig vom aktuellen Listenfilter.
- `i18n.js`: Texte für FR/DE, DE/FR und EN/DE.
- `style.css`: kompakte mobile Anordnung, aufklappbares, kompaktes Kategorienraster, Touch-Flächen und beide Farbschemata.

## Daten und Grenzen
Kein neues Datenformat, keine neuen Abhängigkeiten. Die Budgetwerte beziehen sich weiterhin auf die aktuelle Liste und sind Schätzungen, kein Ausgabenbuch. Unbekannte Preise fehlen in der Summe. Eigene Rezepte, Wochenplan, Vorrat und Sprachpaare bleiben bestehen. Das Paket enthält die kumulierten Änderungen aus 0.7.1 und 0.7.2 und setzt mindestens 0.7 voraus.

## Qualitätssicherung
- [x] 65 Node-Tests bestanden (inklusive Strukturprüfung des aufklappbaren Abteilungsfilters).
- [ ] Lokaler Vue-Produktionsbuild.
- [ ] Mobiler Test: Budget und Vorrat initial geschlossen; Abteilungen aufklappen, auswählen, einklappen und zurücksetzen; Artikel abhaken; Menge und Preis direkt ändern; Budget aktualisiert sich; Dark/Light und drei Sprachpaare prüfen.
- [ ] GitHub-Push und Cloudflare-Deployment verifizieren.

## Infrastrukturstatus
- [x] Repository `JromPics/jroms-panier` umbenannt; lokaler Ordner ebenfalls.
- [x] Cloudflare Pages mit GitHub verbunden; erstes Pages-Deployment erfolgreich.
- [x] `panier.jrompics.de` laut Nutzerbestätigung aktiv (CNAME bei netcup).
- [ ] Automatisches Deployment dieser Version verifizieren.
- [ ] PWA, Offline-Verhalten, Synchronisierung und native Widgets prüfen bzw. implementieren.
- [ ] Nicht mehr benötigten Worker separat prüfen und ggf. entfernen.
