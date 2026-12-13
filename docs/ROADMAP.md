# Roadmap – JROM's Panier

Ziel: kostenlose private Alltagsnutzung innerhalb der jeweiligen Free-Tier-Limits, öffentliches Portfolio ohne private Nutzerdaten. Zwei Hauptbereiche: Mein Einkauf und Gerichte.

## Phase 1 – Veröffentlichung

- [ ] Lokaler Release-Check und Dokumentation im Git-Repository
- [ ] Git-integriertes Cloudflare-Deployment und eigene Subdomain
- [ ] PWA auf Android und Windows installieren, Offline- und Importtests

## Phase 2 – Sichere Synchronisierung

- [ ] Datenmodell, Authentifizierung und Autorisierung entwerfen; mögliche Infrastruktur: Cloudflare Workers/Pages Functions und D1, Free-Tier-Limits vorab prüfen
- [ ] API mit serverseitiger Benutzerzuordnung, Eingabevalidierung und Schutz vor Zugriff auf fremde Listen
- [ ] Lokale Offline-Warteschlange und Konfliktstrategie (Änderungen, Löschungen, doppelte Rezeptübernahmen)
- [ ] Tests: PC → Handy, Handy → PC, Offline-Änderungen, parallele Änderungen, Neustart, Logout und Datentrennung
- [ ] Export/Import sowie Datenlöschung ermöglichen; keine Geheimnisse in Client oder Git

## Phase 3 – Widgets

- [ ] Android: native App/Capacitor-Erweiterung mit Kotlin/Jetpack Glance evaluieren, zuerst Liste anzeigen, dann abhaken und synchronisieren
- [ ] Windows: Rainmeter-Skin mit sicherem Datenzugriff, zunächst Liste und Aktualisierung, danach Abhakfunktion
- [ ] Beide Widgets mit realen Geräten prüfen; keine öffentlich zugänglichen privaten API-Endpunkte und keine Klartext-Zugangsdaten in Git

## Phase 4 – Ausbau des Produkts

- [ ] Weitere Gerichte (Ziel 300–500) und Qualitätsprüfung der Rezeptdaten
- [ ] Nährwerte pro Portion anhand nachvollziehbarer Datenquellen; High-Protein-Filter mit dokumentiertem Kriterium
- [ ] Wochenplan, Vorrat und Budget anhand tatsächlicher Nutzung verbessern
- [ ] Mobile UX, Barrierefreiheit und Performance regelmäßig testen

Jede Phase ist erst abgeschlossen, wenn Implementierung, Tests und Dokumentation vorliegen. Neue Hauptreiter nur bei klarer Nutzeranforderung.
