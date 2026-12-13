# 0.7.4 – Warenkorb und Preisgedächtnis

Datum: 2026-12-13

## Anforderung und Fehlerbild
Bei leerem Bereich „Zu kaufen“ erschienen weiterhin Kostenkategorien und fehlende Preise abgehakter Artikel. Die vorherige Budgetberechnung umfasste alle Listeneinträge. Preise sollen dagegen ausdrücklich über einzelne Einkäufe hinaus erhalten bleiben.

## Fachliche Entscheidung
- Das Warenkorb-Budget berücksichtigt nur noch nicht abgehakte Artikel, unabhängig von Such- und Abteilungsfiltern. Der Restbetrag ist das geplante Budget abzüglich des noch offenen Warenkorbs; beim Abhaken steigt dieser Restbetrag entsprechend wieder. Er ist kein Kontostand.
- Erledigte Artikel und deren geschätzte Kosten bleiben separat unter „Erledigt“ sichtbar. Dort erscheint auch der Restbetrag nach den abgehakten Käufen. Die Beträge sind Schätzungen anhand der aktuell hinterlegten Preise, kein historisches Ausgabenbuch.
- Bei leerem Warenkorb: keine Kostenabteilungen und keine Meldung über fehlende Preise alter Artikel. Budgetvorgabe bleibt erhalten.
- Einkauf abschließen entfernt erledigte Einträge, nicht die Produktpreise. Rückgängig stellt die Listeneinträge wieder her. Auch einzelnes Löschen und erneutes Hinzufügen lassen Preise bestehen.
- Preisgedächtnis nutzt die bestehende Zuordnung Produkt-ID + Mengendimension. Gramm/Kilogramm und Milliliter/Liter sind kompatibel, Stück und Gewicht nicht ohne weitere Angaben. Gespeicherte Preise sind direkt am Artikel editierbar und können bewusst gelöscht werden.
- Beim manuellen Hinzufügen wird eine vorhandene Stückpreis-Referenz oder eine eindeutige gespeicherte Bezugsmenge vorgeschlagen (in der Suche sichtbar). Bei mehreren widersprüchlichen Dimensionen ohne Stückpreis wird ein Stück ohne geschätzten Preis verwendet. Rezeptmengen bleiben unverändert.

## Implementierung
`planning.js`: cartBudget und manualIngredient. `App.vue`: getrennte Budget- und Erledigt-Ansichten, Abschlussaktion, Preisgedächtnis-Hinweise und Suchvorschläge. `i18n.js` und `style.css`: dreisprachige Beschriftungen und kompakte Darstellung. Kein neues Speicherformat und keine neuen Abhängigkeiten. Daten bleiben im lokalen Browser-Speicher; noch keine Synchronisierung.

## Qualitätssicherung
- [x] 73 Node-Tests bestanden, davon acht zusätzliche Regressionstests bzw. UI-Strukturprüfungen in `tests/cart-budget.test.js`.
- [ ] Vue-Produktionsbuild lokal ausführen (Vite in der Paketierungsumgebung nicht installiert).
- [ ] Auf dem Handy alle Artikel abhaken; Budget öffnen: leer, keine alten Kategorien. Erledigt öffnen, Einkauf abschließen, Produkt erneut suchen, gespeicherten Preis prüfen, Preis ändern und erneut hinzufügen. Einheiten, Filter und Sprachwechsel prüfen.
- [ ] GitHub-Push und Cloudflare-Deployment dieser Version bestätigen.
