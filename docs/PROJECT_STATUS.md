# JROM's Panier – Projektstatus

Stand: 13.12.2026 · Funktionsstand: 0.7

Anzeigename: Mon Panier · Repository: [JromPics/jroms-panier](https://github.com/JromPics/jroms-panier) · Zieladresse: `https://panier.jrompics.de` (noch nicht bestätigt).

## Infrastruktur & Veröffentlichung (3/10 bestätigt)

- [x] GitHub-Repository umbenannt – CLI-Ausgabe bestätigt
- [x] Git Remote aktualisiert – CLI-Ausgabe bestätigt
- [x] Lokaler Ordner umbenannt – PowerShell-Befehl ohne Fehler bestätigt
- [ ] npm-Paketname aktualisieren – package.json und Lockfile prüfen, Commit pushen
- [ ] Cloudflare Pages einrichten – erfolgreicher Produktionsbuild und Deployment-URL
- [ ] panier.jrompics.de verbinden – Domain aktiv, HTTPS-Aufruf erfolgreich
- [ ] PWA auf dem Handy installieren – Start, Neustart und Offline-Test
- [ ] Geräteübergreifende Synchronisierung – geschützte Anmeldung, Datenabgleich und Konflikttests
- [ ] Android-Widget – natives Widget, Installation und Abhakfunktion testen
- [ ] Windows-Desktop-Widget – Rainmeter-Anbindung, Anzeige und Aktualisierung testen

## Funktionsstand

| Bereich | Status | Nachweis / Einschränkung |
|---|---|---|
| Einkaufsliste, Abteilungen, Mengen und Suche | Implementiert | Domänentests; UI-Abnahme offen |
| FR/DE, DE/FR, EN/DE | Implementiert | Sprachpaar- und UI-Prüfung auf Geräten erforderlich |
| Hell/Dunkel | Implementiert | Kontrast und Darstellung prüfen |
| 90 Rezepte, davon 15 Desserts | Implementiert | Rezeptdaten noch nicht praktisch erprobt |
| Portionsrechner, Favoriten | Implementiert | Domänentests |
| Wochenplan, Vorrat, eigene Rezepte | Implementiert | Domänentests; End-to-End-Abnahme offen |
| Budget und manuelle Preise | Implementiert | Schätzung, keine Live-Supermarktpreise |
| Lokale Speicherung und JSON-Backup | Implementiert | Origin-gebunden; Wiederherstellung auf Geräten prüfen |
| PWA | Vorbereitet | Manifest und Build-Service-Worker; Installation noch offen |
| Nährwerte, High-Protein-Filter, weitere Rezepte | Geplant | Belastbare Nährwertdaten und Datenqualität nötig |
| Sync und Widgets | Geplant | Keine bestehende Backend-Anbindung |

## Qualitätsnachweise

- 13.12.2026: 52/52 Tests mit `node --test tests/*.test.js` im bereitgestellten 0.7-Quellstand erneut bestanden.
- Lokaler Build des umbenannten Projekts: ausstehend.
- Browser, Mobilgeräte, PWA und Barrierefreiheit: ausstehend.
- GitHub-/Cloudflare-Produktionsversion: Commit-ID und URL nach erfolgreichem Deployment eintragen.

## Dokumentation

- [Entwicklungsprotokoll](DEVLOG.md)
- [Deployment und PWA](DEPLOYMENT.md)
- [Architektur](ARCHITECTURE.md)
- [Tests](TESTING.md)
- [Roadmap](ROADMAP.md)

Checkboxen erst nach tatsächlichem Nachweis abhaken; keine geplanten Funktionen als fertig markieren.
