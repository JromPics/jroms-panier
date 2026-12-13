# 0.7.2 – Mobile UX und Budget

Datum: 13.12.2026. Basis: bereitgestellte Version 0.7.1 auf Version 0.7.

## Umsetzung
- Budget-Karte zeigt Limit, geschätzte erledigte Käufe, ausstehende Käufe sowie Rest nach dem gesamten Einkauf. Der Rest nach abgehakten Käufen wird zusätzlich ausgewiesen. Beträge werden in Cent subtrahiert; fehlende Preise werden ausdrücklich gekennzeichnet.
- Preise direkt am Artikel bearbeiten: klar beschriftete Schaltfläche, native modale Dialogbox (auf Mobilgeräten am unteren Rand), Abbrechen, Speichern und Entfernen. Keine zweite Artikelliste im Budget mehr. Preisbasis und Packungsberechnung aus 0.7.1 bleiben erhalten.
- Kompakter Header, größere Touch-Flächen, responsive Mengenfelder, kürzere Abteilungs- und Rezeptfilter, kompaktere Navigation. Sprachpaare und beide Farbmodi bleiben erhalten.
- Kein neues Speicherformat und keine neuen npm-Abhängigkeiten. Preise bleiben Schätzungen; Abhaken bedeutet keine Erfassung eines Kassenzettels. Entfernte Artikel zählen nicht länger zum Budget der aktuellen Liste; ein dauerhaftes Ausgabenbuch ist nicht Bestandteil dieses Updates.

## Prüfstatus
- 60/60 automatisierte Node-Logiktests im bereitgestellten Quellstand bestanden (einschließlich drei neuer Budgettests).
- Vue-Produktionsbuild und echte Browser-/Mobilgeräteprüfung stehen aus; keine Vue-Abhängigkeiten in der Prüfungsumgebung verfügbar.
- Manuell prüfen: 320/360/390/430 px Breite; Hell/Dunkel; FR/DE, DE/FR, EN/DE; Preisdialog öffnen/speichern/abbrechen/entfernen, Zurück-/Escape-Taste; Budget 50 EUR, Nudeln 1,35 EUR; Abhaken und Wiederöffnen; Packungsgröße ändern; kein horizontaler Überlauf. PWA-Neustart nach Deployment prüfen.

## Infrastruktur – bestätigter Stand vor diesem Update
- Repository: JromPics/jroms-panier; Remote und lokaler Ordner umbenannt.
- Cloudflare Pages: initiales Deployment erfolgreich (Dashboard-Screenshot); Branch main, Build npm run build, Ausgabe dist. GitHub-Anbindung eingerichtet. Externe DNS-Verwaltung bleibt bei netcup.
- panier.jrompics.de: laut Nutzer aktiv; mobiler Screenshot zeigt die Anwendung, aber Browseradresse und PWA-Installationsstatus sind nicht sichtbar.
- Automatische Deployments: noch ausdrücklich zu verifizieren; 0.7.2 noch nicht veröffentlicht.
- Überflüssiger Worker, Synchronisierung und Widgets: noch offen bzw. nicht bestätigt.
