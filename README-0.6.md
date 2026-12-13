# Mon Panier 0.6 – Fokus Einkauf und Gerichte

Dieses Update setzt Version 0.5.1 voraus. ZIP im bestehenden Projektordner entpacken und Dateien ersetzen. Keine neuen Abhängigkeiten.

- Zwei Hauptreiter: Mein Einkauf und Gerichte.
- Einstellungen über das Regler-Symbol im Header; Hell/Dunkel und die drei Sprachpaare bleiben.
- Vokabeltrainer, Lernstatistik, Tageswort, Beispielsätze und Sprachausgabe sind aus der Oberfläche entfernt. Alte Lernstände bleiben aus Gründen der Datenkompatibilität im Speicher erhalten.
- 90 Rezepte, Dessertfilter, Portionsrechner, Favoriten, Einkaufsfilter, Suche und Mengenlogik bleiben erhalten.
- Beim Tabwechsel bleiben die ausgewählten Filter und Rezeptdetails erhalten.

`npm test` (42 Tests bestanden, einschließlich drei neuen Struktur-/Kompatibilitätstests). Vue-Build hier nicht ausgeführt: Vite ist in der Testumgebung nicht installiert. Lokal mit `npm run build` und `npm run dev` prüfen. Daten bleiben bei gleicher Browseradresse erhalten; vorher optional über Einstellungen exportieren.
