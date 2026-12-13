# Deployment – GitHub, Cloudflare Pages und PWA

Stand: 13.12.2026 · Geplanter Ablauf, noch kein bestätigtes Deployment.

## 1. Lokaler Release-Check (PowerShell)

```powershell
cd "$env:USERPROFILE\Nextcloud\03_Development\JromPics\jroms-panier"
npm pkg set name=jroms-panier
npm install
npm test
npm run build
Test-Path .\dist\index.html
Test-Path .\dist\sw.js
Test-Path .\dist\manifest.webmanifest
git status --short
git remote -v
git branch --show-current
```

Bei einem Fehler nicht deployen. Erwartet: erfolgreicher Testlauf, erfolgreicher Build, benötigte Dateien im Build-Ordner. Prüfe den tatsächlichen Service-Worker-Dateinamen gegen `scripts/build-sw.mjs`, falls `sw.js` nicht vorhanden ist. Vor dem Commit keine privaten Daten, Zugangsdaten, Backups oder `.env`-Dateien aufnehmen. Lockfile gemeinsam mit package.json committen.

```powershell
git add package.json package-lock.json docs/
git diff --cached --stat
git diff --cached --name-only
git commit -m "chore: align project naming and document deployment"
git push
```

Falls keine Änderungen vorhanden sind, ist kein neuer Commit nötig.

## 2. Cloudflare Pages – Git-Integration

1. https://dash.cloudflare.com/ öffnen, Workers & Pages auswählen.
2. Create application wählen, anschließend zu Pages wechseln (Continue to Pages / Get started) und ein vorhandenes Git-Repository importieren.
3. GitHub verbinden und nach Möglichkeit ausschließlich `JromPics/jroms-panier` freigeben. Falls das Pages-Projekt bereits existiert, dessen Konfiguration prüfen statt ein zweites Projekt anzulegen.
4. Projektkonfiguration:

| Feld | Wert |
|---|---|
| Project name | `jroms-panier` (vorbehaltlich Verfügbarkeit) |
| Repository | `JromPics/jroms-panier` |
| Production branch | `main`, sofern der lokale Branch-Check dies bestätigt |
| Framework preset | Vue bzw. Vite, sofern angeboten |
| Build command | `npm run build` |
| Build output | `dist` |
| Root directory | Repository-Wurzel (leer / `/`) |
| Node version | Unterstützte Version gemäß package.json; falls nötig `NODE_VERSION=22` (22.12+ erforderlich) |
| Tarif | Free, keine kostenpflichtigen Zusatzdienste aktivieren |

5. Save and Deploy, Logs prüfen; tatsächliche Pages-URL und Commit-ID dokumentieren.
6. Die App auf der ausgegebenen HTTPS-URL öffnen und mit `npm run preview` vergleichen. Erst danach Domain verbinden.

Git-Integration löst Cloudflare-eigene Builds bei Pushes aus, ohne eigenen GitHub-Actions-Workflow. Nicht stattdessen ein Direct-Upload-Projekt anlegen, wenn Git-Integration gewünscht ist: Direct Upload kann später nicht auf Git-Integration umgestellt werden. Cloudflare empfiehlt seit Ende November 2026 für neue Projekte Workers; hier wird bewusst der bereits verwendete Pages-Workflow verfolgt.

## 3. Eigene Subdomain

Im angelegten Pages-Projekt: Custom domains > Set up a custom domain > `panier.jrompics.de`. Bestehende DNS-Einträge prüfen. Wenn die Domain in Cloudflare verwaltet wird, den vorgeschlagenen CNAME bestätigen. Andernfalls den vom Dashboard angegebenen CNAME beim DNS-Anbieter eintragen. Keine anderen Subdomains ändern. Erst nach aktivem Domainstatus die HTTPS-Adresse testen.

## 4. PWA installieren und Daten übertragen

Android: in Chrome die endgültige HTTPS-Adresse öffnen und im Menü App installieren bzw. Zum Startbildschirm hinzufügen wählen (abhängig von Browser und Installierbarkeit).
Windows: in Edge/Chrome ggf. über das App-Installationssymbol oder Browsermenü installieren.

Wichtig: localhost, LAN-IP, pages.dev und die eigene Domain sind verschiedene Origins. Die bisherige lokale Einkaufsliste erscheint auf der neuen Adresse nicht automatisch. In der alten App JSON-Backup exportieren, in der endgültigen App importieren und Daten prüfen. Backup nicht in Git einchecken. Native Widgets sind etwas anderes als ein PWA-Startsymbol und noch nicht entwickelt.

## 5. Release-Abnahme

- [ ] Produktions-Commit und Build erfolgreich
- [ ] Pages-URL und eigene Domain via HTTPS erreichbar
- [ ] Einkaufsliste, Abteilungen, Rezeptfilter inkl. Dessert, Mengen und Wochenplan auf PC und Handy geprüft
- [ ] Alle drei Sprachpaare und beide Themes geprüft
- [ ] JSON-Backup und Wiederherstellung geprüft
- [ ] PWA startet nach Installation und funktioniert nach initialem Online-Aufruf offline
- [ ] App-Daten bleiben nach Neustart erhalten
- [ ] Keine privaten Daten im Repository

## Nachweis (ausfüllen nach Ausführung)

- Datum / Commit:
- Cloudflare-Projekt / Pages-URL:
- Domainstatus / HTTPS:
- Geräte / Browser:
- Tests und beobachtete Fehler:

## Offizielle Referenzen (abgerufen 13.12.2026)

- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/configuration/custom-domains/
- https://developers.cloudflare.com/pages/get-started/direct-upload/
