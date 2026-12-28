# VMQ · YouTube-Links prüfen und ersetzen

## Einrichten

1. Node.js 22.13 oder neuer installieren. ZIP entpacken und ein Terminal im Ordner mit package.json öffnen.
2. `npm ci` ausführen. Für lokale Tests ohne Zugangsdaten gibt es `npm test`.
3. Die Datei `.env.example` als `.env` kopieren. In PowerShell geht das mit `Copy-Item .env.example .env`, unter macOS/Linux mit `cp .env.example .env`.
4. In `.env` die MongoDB-Verbindungszeichenfolge bei ATLAS_URI und einen Schlüssel für die aktivierte [YouTube Data API v3](https://developers.google.com/youtube/v3/getting-started) bei YOUTUBE_API_KEY eintragen. Alternativ funktionieren die Umgebungsvariablen MONGODB_URI und ytapi. Für Atlas muss die ausführende IP zugelassen sein. Der Scan braucht Leserechte, das Update zusätzlich Schreibrechte auf VMQ.Music. Zugangsdaten privat halten.

## 1. Katalog prüfen

```sh
npm run check
```

Check_links.js liest alle Medientypen aus VMQ.Music. Gleiche IDs werden einmal geprüft, bis zu 50 IDs pro Anfrage. Es werden ausschließlich Metadaten abgerufen. Der Prüfer erkennt nicht abrufbare IDs, private Videos, gesperrte Einbettungen, Alters- und Ländersperren (Standard AT) sowie ungültige Einträge. Korrekte URLs im ID-Feld werden zur Normalisierung vorgeschlagen. Die API kann tatsächliche Abspielbarkeit, Audioqualität und inhaltliche Übereinstimmung nicht garantieren.

- defekte_videos.txt enthält die Übersicht.
- ersatz_links.json enthält bis zu drei geprüfte Suchtreffer je Problem. Der Bericht wird vor der ersten Suche und nach jeder erfolgreichen Suche gespeichert. Beim Abbruch der anfänglichen Metadatenprüfung den Scan erneut starten.
- SEARCH_LIMIT begrenzt die Zahl der Suchanfragen pro Lauf. Mit 0 wird nur geprüft. Bei erschöpftem Kontingent später mit `npm run check -- --resume` fortfahren. Bei einer Suche ohne Treffer für eine erneute Suche searched auf false setzen. Für einen frischen Scan den bisherigen Bericht und die Textliste umbenennen.

## 2. Auswählen und aktualisieren

In ersatz_links.json den Vorschlag prüfen und seine ID oder URL in newLink kopieren. Eigene Ersatzlinks sind ebenfalls möglich. Nur für geprüfte Zeilen approved auf true setzen. Beispiel für die beiden zu bearbeitenden Felder mit einer fiktiven ID

```json
{
  "newLink": "newVideo001",
  "approved": true
}
```

Alle anderen Felder unverändert lassen. JSON speichern. Dann zuerst die Vorschau ausführen.

```sh
npm run preview
```

Erst nach Prüfung der Vorschau speichern.

```sh
npm run apply
```

Dies entspricht `node Apply_replacements.js --apply`. Ohne --apply schreibt das Skript nichts. Es prüft die Video-Metadaten erneut und ändert ausschließlich songs[index].link. Doppelte Videos im selben Titel, wieder verfügbare Originale und zwischenzeitlich geänderte Einträge werden übersprungen. Andere Songs, Freigaben, laufende Lobbys und gespeicherte Tagesaufgaben bleiben unverändert.

backup-*.json protokolliert alte und neue IDs vor jedem Schreibversuch. Bei pending nach einem Abbruch zuerst den Datenbankstand prüfen. Es gibt keine gemeinsame Transaktion über alle Dokumente. Bereits gespeicherte Änderungen bleiben erhalten. Exitcode 2 bedeutet übersprungene Konflikte, 1 einen Fehler. Ein erneuter Lauf erkennt bereits gesetzte IDs.

## Bei querySrv ECONNREFUSED

Bei einer verweigerten SRV- oder TXT-Abfrage für vmq.hjmbm.mongodb.net versuchen beide Skripte die von Atlas gemeldete Serverliste direkt mit TLS. Die .env bleibt unverändert. Bei einem Clusterwechsel muss die Serverliste in standardUri geprüft werden.

Falls auch die direkte Verbindung blockiert wird, funktioniert der reine Scan mit `npm run check -- --api`. Dabei wird der VMQ-Katalog über HTTPS von https://vmq.onrender.com/getAll geladen. Die API erhält weder MongoDB-Zugangsdaten noch den YouTube-Key. Der YouTube-Key bleibt für die Metadatenprüfung erforderlich. Mit `npm run check -- --resume` kann die Suche ohne MongoDB fortgesetzt werden.

Vorschau und Update benötigen weiterhin Atlas-Zugriff. Prüfe bei einem Verbindungs-Timeout die Atlas-IP-Freigabe für deine aktuelle öffentliche IP und ausgehende TCP-Verbindungen auf Port 27017.
