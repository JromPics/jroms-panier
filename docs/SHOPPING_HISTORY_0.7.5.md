# 0.7.5 – Preisgedächtnis und Einkaufsabschluss

Datum: 2026-12-13

## Anforderungen
- Produktpreise bleiben nach Löschen und Einkaufsabschluss erhalten und sind beim nächsten Einkauf direkt verwendbar.
- Änderungen am Regalpreis aktualisieren den Preis für die aktuelle und zukünftige Planung.
- Das Startbudget bleibt bis zum expliziten Abschluss bestehen. Der Restbetrag des abgeschlossenen Einkaufs bleibt sichtbar.
- Mobile Shopping-first-Oberfläche, keine zusätzliche Navigation, keine Serverdatenbank.

## Fachliche Logik
- `prices`: unabhängiger lokaler Preisindex nach Produkt-ID und Mengendimension (g/kg bzw. ml/l kompatibel, Stück nicht automatisch in Gewicht umrechenbar). Bei einer eindeutigen Bezugsmenge wird diese beim manuellen Hinzufügen vorgeschlagen. Rezeptmengen bleiben unverändert.
- `budget`: wiederverwendbare Budgetvorgabe. Abgehakte und noch offene Artikel zählen bis zum Einkaufsabschluss zur Gesamtschätzung. Der verfügbare Betrag sinkt beim Abhaken; der prognostizierte Restbetrag ändert sich erst bei Änderungen an Preis oder Einkaufsbedarf.
- `sessionPurchases`: Momentaufnahmen der Kosten bereits abgehakter Artikel, die gesammelt aus der Liste entfernt oder beim erneuten Hinzufügen desselben Artikels ersetzt werden. So bleiben die Ausgaben im laufenden Einkauf erhalten. Einzelnes Löschen per Papierkorb bleibt eine Korrektur der Liste.
- `shoppingHistory`: letzte 30 abgeschlossene Einkäufe mit Datum, Anzahl der Positionen, Budget, geschätztem Gesamtpreis, Restbetrag und Anzahl unbekannter Preise. Historische Beträge werden nicht durch spätere Preisänderungen verändert.
- „Einkauf abschließen“ ist möglich, wenn keine offenen Artikel mehr vorhanden sind. Abschluss leert die Liste und das laufende Archiv, speichert die Zusammenfassung und macht das unveränderte Startbudget wieder verfügbar. Kein automatischer Übertrag des Restbetrags. Bei fehlenden Preisen wird vor dem Abschluss nachgefragt.
- Rückgängig stellt die vorherige Einkaufsliste, das laufende Archiv und den Verlauf wieder her. Preisgedächtnis wird dabei nicht zurückgesetzt.

## Implementierung
`planning.js`: Budget- und Archivlogik, Wiederherstellung älterer Sicherungen. `App.vue`: Abschlussaktion, Preisgedächtnis, Budgetübersicht und eingeklappter Verlauf. `i18n.js`: FR/DE/EN. `style.css`: kompakte Darstellung. Vorhandener lokaler Speicherschlüssel `mon-panier-v1` und JSON-Backup-Version 1 bleiben unverändert; neue Felder werden beim Einlesen ergänzt. Das Update enthält auch die Änderungen von 0.7.4. Bereits verlorene Preise lassen sich nicht rekonstruieren.

## Qualitätssicherung
- [x] 83 automatisierte Node-Tests bestanden (inkl. 10 neuer Tests zur Einkaufs- und Verlauf-Logik).
- [ ] Produktionsbuild lokal ausführen; Vue/Vite-Abhängigkeiten sind in der Paketierungsumgebung nicht installiert.
- [ ] Mobiler Test: Budget 30 €, Butter 250 g mit 2,49 € hinzufügen, abhaken und Einkauf abschließen. Rest 27,51 €, neues Budget 30 €. Butter erneut hinzufügen, Preis prüfen, auf 2,99 € ändern. Alter Verlauf darf sich nicht ändern.
- [ ] Teilweise erledigte Positionen löschen, übrige Liste und Budget prüfen; Abschluss bei fehlenden Preisen testen.
- [ ] JSON-Export/Import und Neuladen prüfen. GitHub-Push und Cloudflare-Deployment bestätigen.

## Grenzen
Geschätzte statt automatisch ermittelte Kassenausgaben; fehlende Preise werden nicht als bekannte Nullpreise interpretiert. Keine automatische Preisrecherche, keine Konten, keine Gerätesynchronisierung. Die Historie wird lokal gespeichert und ist Teil der JSON-Sicherung.
