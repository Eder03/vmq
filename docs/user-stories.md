# User Stories

Status: **offen** · **teilweise** (gibt es in der alten App, reicht aber nicht für 2.0) · **in Arbeit** · **erledigt**. Die Spalte "Ist" sagt, was die App heute schon kann.

Sortiert nach **Phasen** (Reihenfolge der Umsetzung, entschieden am 20.12.2026). Innerhalb einer Phase oben = zuerst. Prios der neuen Stories F27–F39 sind ein Vorschlag, der PO bestätigt.

| Phase | Inhalt |
| --- | --- |
| 0 Fair Play | Server ist die einzige Wahrheit |
| 1 Fundament | Vite, React 18, Tailwind/shadcn, Tokens, i18n, Einstellungen, CI |
| 2 Wow-Update | Start + Solo im neuen Design: Guess Box, Auflösung, Feedback |
| 3 Lobby | Lobby, Chat, Podest, Reconnect, Komfort |
| 4 Content & Accounts | Login, Rollen, ein Formular, Moderation, Recht |
| 5 Extras | Rundeneinstellungen, Bonus, Profile, Playlists, Sounds |
| 6 Battle Royale | Karte und Items |

## Phase 0: Fair Play

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F08 | Multiplayer | Server wählt Songs, führt Timer, vergibt Punkte; Client kennt Lösung erst bei Auflösung | Must | erledigt | Seit `fix/f08-server-authority`: Lösung erst mit `timerFinished`, Punkte nur am Server, letzter gewählter Tipp zählt |
| F38 | Multiplayer | Socket-Server als einzige Wahrheit: Host-Rechte, Name aus der Session, Tipps erst bei Auflösung sichtbar, kein Client-Sieger | Must | erledigt | Host-Checks, Identität aus der Session, nur Status bis zur Auflösung, Sieger nur vom Server |

## Phase 1: Fundament

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F37 | Fundament | Umstieg auf Vite + React 18, Tailwind v4, shadcn, Tokens und Fonts aus DESIGN.md, i18n-Gerüst | Must | teilweise | Vite 8 + React 18 + TS strict erledigt (Schritt 1). Tailwind, shadcn, Tokens und i18n folgen in Schritt 2 |
| F33 | Qualität | CI pro PR: Lint, Typen, Tests | Must | erledigt | `.github/workflows/ci.yml` (Lint, tsc, Vitest, `node --test`, Build). Playwright nur lokal |
| F26 | Spielen | Einstellungen im Header: Sprache (EN/DE), Bewegung reduzieren, Soundeffekte; gespeichert und erweiterbar | Should | teilweise | Sprache und Akzentfarbe fertig, Bewegung und Sound offen |

## Phase 2: Wow-Update

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F01 | Spielen | Gast startet ohne Account sofort eine Singleplayer-Runde | Must | teilweise | Geht, es gibt gar keinen Login |
| F02 | Spielen | Spiel per Suchfeld mit Autocomplete raten, tolerant bei Tippfehlern/Aliasnamen | Must | erledigt | Guess Box (cmdk + fuse.js), Suche über Alternativtitel und Titel-IDs |
| F04 | Spielen | Ausschnitt startet an zufälliger Stelle (nur Singleplayer) | Should | offen | Singleplayer immer ab Sekunde 10 (Multiplayer hat Zufall) |
| F05 | Spielen | Nach jedem Song Auflösung: Spiel, Song, Komponist, Videolink | Must | teilweise | Multiplayer zeigt das vorige Spiel und den Song |
| F32 | Qualität | Fehler abfangen: Retry bei Timeout/Kaltstart, tote Videos überspringen und als `broken` markieren, definierte Leerzustände | Must | offen | Fehler werden verschluckt oder roh angezeigt |
| F39 | Spielen | Keine ganze Datenbank im Client: Endpunkt nur mit Spielnamen für die Suche, Song pro Runde | Must | offen | `/getAll` an jeden Client |

## Phase 3: Lobby

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F07 | Multiplayer | Lobby erstellen, per Link/Code einladen, optional privat | Must | teilweise | Lobby mit Name und Passwort, kein Link/Code |
| F09 | Multiplayer | Chat, Tipp-Status, Siegerpodest | Should | teilweise | Gibt es, Chat versteckt |
| F10 | Multiplayer | Reconnect ohne Punkteverlust | Should | offen | – |
| F27 | Multiplayer | Bereit-Button pro Spieler, Autostart wenn alle bereit oder nach Countdown | Should | offen | Host startet manuell, keine Bereit-Anzeige |
| F28 | Multiplayer | Lobby-Liste aktualisiert sich live (Spielerzahl stimmt) | Should | offen | Live-Test 1: 6 angezeigt, 8 drin |
| F29 | Multiplayer | AFK-Erkennung nach 3 Runden ohne Tipp | Could | offen | – |
| F30 | Multiplayer | Host kann Spieler kicken und stummschalten | Should | offen | – |

## Phase 4: Content & Accounts

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F18 | Accounts | Login per Discord oder Google | Must | offen | – |
| F19 | Accounts | Rollen: Gast, Nutzer, Moderator, Admin (schützt auch die REST-Schreibrouten, bis dahin offen: bewusstes Restrisiko) | Must | offen | – |
| F11 | Content | Eingeloggt Songs über EIN Formular vorschlagen (Spiel suchen, sonst neu anlegen) | Must | teilweise | Ein Stepper-Ablauf (AddFlow), Login fehlt noch |
| F12 | Content | YouTube-Link einfügen, ID/Titel/Länge automatisch, Vorschau-Player | Must | teilweise | ID aus URL und Vorschau in /addsong, Titel/Länge fehlen |
| F13 | Content | Duplikat-Warnung (gleiche YouTube-ID, ähnlicher Name) | Must | offen | – |
| F14 | Moderation | Moderator prüft Vorschläge in Queue: freigeben/ablehnen/bearbeiten | Must | teilweise | Approved-Häkchen in /addsong, keine Queue, keine Rollen |
| F15 | Moderation | Nur freigegebene Songs laufen im Spiel (gilt ab der Moderations-Queue, bis dahin laufen alle Songs) | Must | offen | Ungeprüfte Songs laufen mit (166 von 1.387 freigegeben) |
| F35 | Recht | Impressum und Datenschutzerklärung vor öffentlichem Betrieb | Must | offen | – |

## Phase 5: Extras

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F03 | Spielen | Runde einstellen: Anzahl Songs, Zeit/Song, Filter Plattform/Genre/Serie | Should | teilweise | Rundenzahl, Medientypen, Songfilter für Anime, Film und Serie und feste oder zufällige Verteilung im Multiplayer |
| F06 | Spielen | Schnellere Antwort = mehr Punkte, Bonus für Songnamen | Could | offen | +1 pro Treffer |
| F16 | Moderation | Spieler melden tote/falsche Videos, nächtlicher Link-Check | Should | offen | – |
| F17 | Content | Admin importiert Songs per CSV/JSON | Could | offen | – |
| F20 | Accounts | Profil mit Statistik und Skin | Could | teilweise | Skin-Wahl im Multiplayer, kein Profil |
| F21 | Accounts | Bestenliste pro Woche und gesamt | Could | offen | – |
| F22 | Spielen | Playlists/Kategorien: nach Spiel, Konsole, Jahrzehnt, eigene Listen (PO-Roadmap Phase 2) | Could | offen | – |
| F25 | Spielen | Soundeffekte opt-in mit eigenem Lautstärkeregler, Musik bleibt Vorrang | Could | offen | – |
| F31 | Moderation | Chat-Nachrichten melden, Slow-Mode | Could | offen | – |
| F34 | Qualität | Zentrales Fehler-Logging auf dem Server | Could | offen | Nur console.log |
| F36 | Fairness | Prüfen, ob die sichtbare YouTube-ID das Spiel verraten kann, ohne die YouTube-Nutzungsbedingungen zu verletzen | Could | offen | Bekanntes Restrisiko |

## Phase 6: Battle Royale

| ID | Bereich | Story | Prio | Status | Ist |
| --- | --- | --- | --- | --- | --- |
| F23 | Multiplayer | Battle Royale: 2D-Karte, Songs einsammeln, daraus Quiz, Bestenliste, kein Ausscheiden (PO-Roadmap Phase 3) | Could | erledigt | Looting mit Medien- und Anime-Songfiltern, 16 Sektoren, 15–300 Sekunden und 1–20 Inventarplätzen. Pro Fund eine Runde, begrenzt auf unterschiedliche Videos je Spiel. Die Auflösung nennt alle Sammler. |
| F24 | Multiplayer | Items (Power-ups, Sabotage, Karten-, Meme-Items) wirken nur auf Match-Punkte. Item-Karten als Holo-Card darstellen ([React Bits Holo Card](https://reactbits.dev/components/holo-card)) | Could | offen | – |

VMQdle bietet nach der Profilwahl drei tägliche Runden mit fünf Hörstufen und einer gemeinsamen Tagesrangliste mit Ergebnissen pro Song.
