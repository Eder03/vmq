# User Stories

Status: **offen** · **teilweise** (gibt es in der alten App, reicht aber nicht für 2.0) · **in Arbeit** · **erledigt**. Die Spalte "Ist" sagt, was die App heute schon kann.

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F01 | Spielen | Gast startet ohne Account sofort eine Singleplayer-Runde | Must | teilweise | Geht, es gibt gar keinen Login |
| F02 | Spielen | Spiel per Suchfeld mit Autocomplete raten, tolerant bei Tippfehlern/Aliasnamen | Must | offen | Dropdown mit ~460 Einträgen |
| F03 | Spielen | Runde einstellen: Anzahl Songs, Zeit/Song, Filter Plattform/Genre/Serie | Should | teilweise | Nur Rundenzahl im Multiplayer |
| F04 | Spielen | Ausschnitt startet an zufälliger Stelle (nur Singleplayer) | Should | offen | Singleplayer immer ab Sekunde 10 (Multiplayer hat Zufall) |
| F05 | Spielen | Nach jedem Song Auflösung: Spiel, Song, Komponist, Videolink | Must | teilweise | Multiplayer zeigt das vorige Spiel und den Song |
| F06 | Spielen | Schnellere Antwort = mehr Punkte, Bonus für Songnamen | Could | offen | +1 pro Treffer |
| F07 | Multiplayer | Lobby erstellen, per Link/Code einladen, optional privat | Must | teilweise | Lobby mit Name und Passwort, kein Link/Code |
| F08 | Multiplayer | Server wählt Songs, führt Timer, vergibt Punkte; Client kennt Lösung erst bei Auflösung | Must | offen | Lösung geht an den Client, Punkte rechnet der Client |
| F09 | Multiplayer | Chat, Tipp-Status, Siegerpodest | Should | teilweise | Gibt es, Chat versteckt |
| F10 | Multiplayer | Reconnect ohne Punkteverlust | Should | offen | – |
| F11 | Content | Eingeloggt Songs über EIN Formular vorschlagen (Spiel suchen, sonst neu anlegen) | Must | teilweise | Zwei Formulare (/addgame, /addsong), kein Login |
| F12 | Content | YouTube-Link einfügen, ID/Titel/Länge automatisch, Vorschau-Player | Must | teilweise | ID aus URL und Vorschau in /addsong, Titel/Länge fehlen |
| F13 | Content | Duplikat-Warnung (gleiche YouTube-ID, ähnlicher Name) | Must | offen | – |
| F14 | Moderation | Moderator prüft Vorschläge in Queue: freigeben/ablehnen/bearbeiten | Must | teilweise | Approved-Häkchen in /addsong, keine Queue, keine Rollen |
| F15 | Moderation | Nur freigegebene Songs laufen im Spiel | Must | offen | Ungeprüfte Songs laufen mit (166 von 1.387 freigegeben) |
| F16 | Moderation | Spieler melden tote/falsche Videos, nächtlicher Link-Check | Should | offen | – |
| F17 | Content | Admin importiert Songs per CSV/JSON | Could | offen | – |
| F18 | Accounts | Login per Discord oder Google | Must | offen | – |
| F19 | Accounts | Rollen: Gast, Nutzer, Moderator, Admin | Must | offen | – |
| F20 | Accounts | Profil mit Statistik und Skin | Could | teilweise | Skin-Wahl im Multiplayer, kein Profil |
| F21 | Accounts | Bestenliste pro Woche und gesamt | Could | offen | – |
| F22 | Spielen | Playlists/Kategorien: nach Spiel, Konsole, Jahrzehnt, eigene Listen (PO-Roadmap Phase 2) | Could | offen | – |
| F23 | Multiplayer | Battle Royale: 2D-Karte, Songs einsammeln, daraus Quiz, Bestenliste, kein Ausscheiden (PO-Roadmap Phase 3) | Could | offen | – |
| F24 | Multiplayer | Items (Power-ups, Sabotage, Karten-, Meme-Items) wirken nur auf Match-Punkte | Could | offen | – |
| F25 | Spielen | Soundeffekte opt-in mit eigenem Lautstärkeregler, Musik bleibt Vorrang | Could | offen | – |
| F26 | Spielen | Einstellungen im Header: Sprache (EN/DE), Bewegung reduzieren, Soundeffekte; gespeichert und erweiterbar | Should | offen | – |
