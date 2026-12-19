# VMQ – Anforderungsdokument

Dec 19, 2026 · @Simon

> **Entscheidung 20.12.2026:** Bestehender Stack (React/Express/MongoDB/Socket.io) bleibt und wird schrittweise auf TypeScript migriert. Roadmap-Phase 1 (Next.js/Supabase) ist damit überholt. Verbindliche Regeln: [AGENTS.md](../AGENTS.md).

## Ziel und Kontext

VMQ (Video game Music Quiz) wird als professionell gebaute Web-App neu aufgesetzt: gleiche Spielidee, sauberer Code, Login, Moderation und einheitliches Design.

- **Spielidee:** Ein Ausschnitt eines Videospiel-Soundtracks läuft, Spieler erraten das Spiel. Allein oder gegeneinander.
- **Content:** Die Community pflegt Spiele und Songs (YouTube-Videos) selbst ein.
- **Ist-System:** [vmq.vercel.app](https://vmq.vercel.app/), React-Single-Page-App auf Vercel, rund 450 Spiele in der Datenbank.
- **Warum neu:** Kein Login beim Bearbeiten der Daten, uneinheitliche UI, doppelte Formulare, keine Datenstandards. Details im Abschnitt Ist-Stand.

## Ist-Stand

Die aktuelle App hat vier Seiten, ein REST-Backend und einen Socket-Server. Stand der Datenbank: 466 Spiele, 1.387 Songs, davon 166 freigegeben (geprüft am 19.12.2026).

| Seite | URL | Funktion | Auffälligkeiten |
| --- | --- | --- | --- |
| Start | `/` | Logo, Buttons Play und Multiplayer, Menü „API“ | Menüname sagt Nutzern nichts |
| Singleplayer | `/singleplayer` | 20-s-Timer, Spiel per Dropdown erraten, +1 Punkt pro Treffer, Trefferquote in % | Zufall pro Spiel statt pro Song; Video immer ab Sekunde 10; ungeprüfte Songs laufen mit |
| Multiplayer | `/multiplayer` | Skin + Benutzername, Lobby erstellen (Name, optionales Passwort, Rundenzahl) oder beitreten, Chat, Live-Tipps, Siegerpodest | Punkte rechnet der Browser und schickt sie an den Server, also manipulierbar |
| Add Game | `/addgame` | Neues Spiel + erster Song: Name, Serie, Songname, YouTube-URL und -ID, Komponisten, Publisher, Developer, Plattformen, Genres | Überschrift sagt „Add New Song“; URL und ID doppelt |
| Add Song | `/addsong` | Spiel wählen, Song anhängen, Songs und Spieldaten bearbeiten, Song-Tabelle mit „Approved“ | Kein Login: jeder kann alles ändern |

**Technik heute**

- **Frontend:** React (Create React App, Class Components), Semantic UI, axios, auf Vercel
- **REST-API:** `vmq.onrender.com` mit `/getAll`, `/addMusic`, `/update`, `/editSong`, `/editGameInfo`; Datenbank sehr wahrscheinlich MongoDB (ObjectId-Format)
- **Echtzeit:** Socket.io-Server auf `vmq-server.onrender.com` für Lobbys, Timer, Tipps, Punkte, Chat
- **Wiedergabe:** YouTube-Embed als unsichtbarer 0×0-iframe
- **Laden:** `/getAll` liefert die komplette Datenbank an jeden Client, auch die Lösungen

## Funktionale Anforderungen

Das MVP umfasst alle Must-Stories: Spielen allein und zu mehreren, Login, ein einziges Eingabeformular und eine Moderations-Queue.

| ID | Bereich | User Story | Priorität |
| --- | --- | --- | --- |
| F01 | Spielen | Als Gast starte ich ohne Account sofort eine Singleplayer-Runde. | Must |
| F02 | Spielen | Ich höre einen Songausschnitt und tippe das Spiel in ein Suchfeld mit Autovervollständigung, tolerant bei Tippfehlern und Aliasnamen. | Must |
| F03 | Spielen | Ich stelle die Runde ein: Anzahl Songs, Zeit pro Song, Filter nach Plattform, Genre, Serie. | Should |
| F04 | Spielen | Der Ausschnitt startet an einer zufälligen Stelle statt immer bei Sekunde 10. | Should |
| F05 | Spielen | Nach jedem Song sehe ich die Auflösung: Spiel, Songname, Komponist, Link zum Video. | Must |
| F06 | Spielen | Schnelle Antworten geben mehr Punkte; Bonus für erratenen Songnamen. | Could |
| F07 | Multiplayer | Ich erstelle eine Lobby und lade Freunde per Link oder Code ein, optional privat. | Must |
| F08 | Multiplayer | Der Server wählt Songs, führt den Timer und vergibt die Punkte. Der Browser kennt die Lösung erst bei der Auflösung. | Must |
| F09 | Multiplayer | Ich sehe Chat, wer schon getippt hat, und am Ende ein Siegerpodest. | Should |
| F10 | Multiplayer | Nach einem Verbindungsabbruch komme ich ohne Punkteverlust zurück. | Should |
| F11 | Content | Eingeloggt schlage ich Songs über EIN Formular vor: Spiel suchen, fehlt es, direkt neu anlegen. | Must |
| F12 | Content | Ich füge einen YouTube-Link ein; ID, Videotitel und Länge werden automatisch gelesen, ein Vorschau-Player spielt ihn ab. | Must |
| F13 | Content | Das System warnt vor Duplikaten (gleiche YouTube-ID, ähnlicher Spielname). | Must |
| F14 | Moderation | Als Moderator prüfe ich Vorschläge in einer Queue: freigeben, ablehnen, bearbeiten. | Must |
| F15 | Moderation | Im Spiel laufen nur freigegebene Songs. | Must |
| F16 | Moderation | Spieler melden tote oder falsche Videos; ein nächtlicher Job prüft alle Links. | Should |
| F17 | Content | Als Admin importiere ich viele Songs auf einmal per CSV oder JSON. | Could |
| F18 | Accounts | Ich melde mich per Discord oder Google an. | Must |
| F19 | Accounts | Rollen: Gast spielt, Nutzer schlägt vor, Moderator gibt frei, Admin verwaltet alles. | Must |
| F20 | Accounts | Ich habe ein Profil mit Statistik und gewähltem Skin. | Could |
| F21 | Accounts | Es gibt eine Bestenliste pro Woche und gesamt. | Could |

## Datenmodell

Sieben Tabellen statt einem verschachtelten Dokument pro Spiel. Damit lassen sich Songs einzeln freigeben, filtern und zufällig ziehen.

| Entität | Felder | Hinweis |
| --- | --- | --- |
| `Game` | id, title, slug, seriesId, releaseYear, publisher, developer, aliases\[\], platforms\[\], genres\[\], status | `aliases` für Tippfehler und Kurznamen (z. B. „BotW“) |
| `Series` | id, name | Heute Freitext pro Spiel |
| `Song` | id, gameId, title, youtubeId, durationSec, composers\[\], status, submittedBy, reviewedBy, createdAt | `status`: pending, approved, rejected, broken |
| `User` | id, displayName, provider, role, skinId, createdAt | `role`: user, moderator, admin |
| `Lobby` | id, code, hostId, isPrivate, settings (rounds, secondsPerSong, filters), state | Nur im Speicher bzw. Redis, nicht dauerhaft |
| `Round` / `Guess` | roundId, songId, userId, guess, isCorrect, answeredMs, points | Grundlage für Statistik und Bestenliste |
| `Report` | id, songId, userId, reason, status | Meldungen zu toten oder falschen Videos |

**Migration:** Die heutigen 466 Spiele und 1.387 Songs kommen per Skript aus `/getAll`. Status übernehmen (166 approved), Serien und Komponisten bereinigen, unklare Werte in einem Rohtextfeld behalten.

## Nicht-funktionale Anforderungen

Sicherheit und Fairness haben Vorrang. Heute kann jeder Daten ändern und im Multiplayer Punkte fälschen.

| Bereich | Anforderung |
| --- | --- |
| Sicherheit | Schreibende Endpunkte nur mit Login und passender Rolle; Rate-Limit auf Vorschläge; Eingaben serverseitig validieren |
| Fairness | Lösungen nie vorab an den Client; Punkte nur serverseitig berechnen |
| UX | Ein Designsystem für alle Seiten; mobile-first; Tastaturbedienung im Spiel (Enter = Tipp abgeben) |
| Sprache | UI komplett in einer Sprache, Deutsch und Englisch per i18n umschaltbar; Spielnamen in Originalschreibweise |
| Performance | Erste Seite unter 2 s; Song startet unter 1 s nach Rundenbeginn (Vorladen); kein Laden der ganzen Datenbank |
| Verfügbarkeit | Kein Kaltstart von 30 s und mehr, wie bei kostenlosen Render-Instanzen üblich |
| Qualität | TypeScript, Linting, automatische Tests für Punktelogik und API, CI/CD mit Preview-Deployments |
| Recht | YouTube-Nutzung nur über offiziellen Embed-Player gemäß YouTube-Nutzungsbedingungen; Impressum und Datenschutzerklärung (DSGVO) |

## Technik und Architektur

Vorschlag: Next.js auf Vercel, Supabase für Datenbank und Login, ein kleiner Socket.io-Server für den Multiplayer. Wenig Betrieb, gratis startbar, wächst mit.

*Diagram: Web-App und Game-Server teilen sich eine Datenbank (Zielarchitektur · 5 Bausteine)*

Der Game-Server ist der einzige Baustein mit dauerhaft laufendem Prozess; alles andere ist Serverless oder Managed Service.

| Schicht | Vorschlag | Grund |
| --- | --- | --- |
| Frontend | Next.js, TypeScript, Tailwind, shadcn/ui | Ein Designsystem; Hosting bleibt auf Vercel |
| API | Next.js Route Handlers / Server Actions | Kein separates REST-Projekt mehr |
| Datenbank + Login | Supabase (Postgres, Auth, Row Level Security) | Rollen direkt in der DB erzwungen; Gratis-Tier reicht zum Start |
| Echtzeit | Node + Socket.io auf einer Always-on-Instanz (z. B. Fly.io, Railway) | Kein Kaltstart; Server führt Timer und Punkte |
| Validierung | Zod, geteilt zwischen Client und Server | Ein Schema für Formulare und API |
| Qualität | Vitest, Playwright, GitHub Actions | Tests + Preview-Deployment pro Pull Request |

Alternative mit noch weniger Betrieb: Multiplayer über Supabase Realtime. Nachteil: Timer und Punkte müssten dann in Datenbankfunktionen laufen, das ist schwerer zu testen.

## Erkenntnisse aus Live-Test 1

Ein Bot ohne Ton erreichte 17 von 18 möglichen Treffern, weil der Server die Lösung mit jedem Song an alle Browser schickt. Test am 19.12.2026: 20 Runden, 8 Spieler, Lobby „Warum machst du dir ‘n Kopf?“.

| Beobachtung | Problem | Anforderung für 2.0 |
| --- | --- | --- |
| Lösung steckt im Browser-State (`selectedsong.currentGame`) | Jeder kann mit einer Zeile Code automatisch richtig tippen | Server schickt nur die YouTube-ID, die Lösung erst nach Ablauf des Timers (F08) |
| YouTube-ID ist sichtbar | Videotitel verrät das Spiel | Audio über einen eigenen Proxy oder neutralen Stream ausliefern, oder zumindest Titel nicht ableitbar machen |
| Beitritt nur mit frei wählbarem Namen | Keine Identität, kein Schutz vor Bots | Login oder Gast-Session mit Bot-Kennzeichnung (F18) |
| Host startet manuell, keine Bereit-Anzeige | Spieler warten und drängeln im Chat | Bereit-Button pro Spieler, Autostart wenn alle bereit oder nach Countdown |
| Kein Kick, kein Stummschalten | Störende Spieler (oder ein Bot) bleiben drin | Host-Kick, Vote-Kick, Mute pro Spieler |
| Chat ohne Moderation | Beleidigungen bleiben stehen | Melden-Button, Wortfilter optional, Slow-Mode |
| Chat war der Spaßfaktor der Runde | Kernfunktion, kein Nebenschauplatz | Reaktionen/Emotes, Chat-Verlauf sichtbar während der Auflösung |
| Spielerzahl in der Lobby-Liste veraltet (6 angezeigt, 8 drin) | Lobby-Liste vertrauenswürdig machen | Live-Update der Lobby-Liste |
| Spieler mit 0 Punkten über 20 Runden | Vermutlich inaktiv (AFK) | AFK-Erkennung nach 3 Runden ohne Tipp |
| Geteilte Plätze am Podest funktionieren | Gut gelöst | Beibehalten |

**Idee für 2.0:** Ein offizieller KI-Mitspieler (z. B. „Grantiger Opa“) mit einstellbarer Trefferquote. Er füllt kleine Lobbys auf und sorgt für Stimmung im Chat.

### Was das Mitspielen über die UX gezeigt hat

Aus Spielersicht war die größte Hürde nicht das Raten, sondern die Bedienung. Zwei Runden mitgespielt, folgende Punkte fielen auf:

- **Kein Onboarding:** Skin und Name wählen, dann steht man vor „Lobby-Auswahl“ ohne Erklärung, was Runden, Passwort oder Beitreten bedeuten.
- **Tippen ist zäh:** Spiel raten geht nur über ein Dropdown mit \~460 Einträgen. Kein schnelles Freitext-Tippen mit Enter, kein Fokus auf dem Feld bei Rundenstart.
- **Pausiert-Status unklar:** Der Timer zeigt „Paused“, ohne zu sagen, worauf man wartet (Host muss starten).
- **Chat ist das Herz, aber versteckt:** Der ganze Spaß lief über den Chat, der aber nur ein kleines Feld unten rechts ist, ohne Verlauf während der Auflösung.
- **Kein Feedback nach dem Tipp:** Man sieht nicht sofort, ob richtig oder falsch, nur die Punkte ändern sich.
- **Debug-State sichtbar:** Ein „Debug State“-Button ist im Live-Betrieb für alle sichtbar.

Kurz: Die Mechanik trägt, die Oberfläche bremst. Das meiste davon sind reine Frontend-Fixes und steckt in den Must- und Should-Stories.

## Error Handling, Review und Qualität

Heute verschluckt die App Fehler oder zeigt rohe Meldungen. Für 2.0 braucht es drei Ebenen: saubere Fehlerbehandlung, einen Review-Prozess für Daten, und automatische Qualitätssicherung im Code.

**Error Handling**

- **Eingaben vor dem Speichern prüfen:** YouTube-Link gültig und erreichbar, Spiel nicht doppelt, Pflichtfelder da. Fehler als klare Meldung am Feld, nicht als pauschales „An error occurred“.
- **Netzwerk- und Serverfehler abfangen:** Bei Timeout oder Kaltstart eine verständliche Meldung plus automatischer Retry, statt einer hängenden Seite.
- **Multiplayer-Verbindungsabbruch:** Reconnect mit Wiederherstellung von Punktestand und Runde; der Server bleibt die einzige Wahrheit.
- **Tote YouTube-Videos:** Wird ein Video im Spiel nicht geladen, Runde überspringen statt einfrieren, und den Song automatisch als `broken` markieren.
- **Zentrales Logging:** Fehler serverseitig mitschreiben (z. B. Sentry), damit Probleme sichtbar werden, statt nur in der Browser-Konsole zu landen.
- **Fallbacks:** Leere Datenbank, leere Lobby, kein freigegebener Song: jeweils ein definierter Zustand mit Hinweis, kein Absturz.

**Review-Prozess (Daten)**

- **Moderations-Queue:** Jeder Vorschlag landet auf `pending`. Moderator sieht Vorschau-Player, Komponist, Spielzuordnung und kann freigeben, ablehnen (mit Grund) oder bearbeiten.
- **Vier-Augen-Prinzip optional:** Bei kritischen Änderungen (Spiel umbenennen, löschen) zweite Bestätigung.
- **Audit-Log:** Wer hat wann was geändert oder freigegeben. Macht Vandalismus rückverfolgbar.
- **Community-Meldungen:** Spieler melden falsche Zuordnungen; gemeldete Songs wandern zurück in die Queue.

**Code-Qualität und Review**

- **TypeScript überall**, ein geteiltes Zod-Schema für Validierung in Client und Server.
- **Automatische Tests:** Unit-Tests für die Punktelogik (der neuralgische Punkt), Integrationstests für die API, ein, zwei End-to-End-Tests für „Lobby erstellen, Runde spielen“.
- **CI/CD:** GitHub Actions prüft bei jedem Pull Request Linting, Typen und Tests; Vercel baut ein Preview-Deployment.
- **Pull-Request-Review:** Auch als Hobbyprojekt mit dem Freund lohnt sich gegenseitiges Durchschauen, bevor etwas auf `main` geht.
- **Fehlerbudget vor Features:** Erst die bekannten Sicherheitslücken (F08) schließen, dann neue Spielmodi.

## Roadmap und offene Fragen

Vier Phasen, jede für sich nutzbar. Die alte App läuft weiter, bis Phase 3 fertig ist.

1. **Fundament:** Repo, Next.js, Supabase, Login, Datenmodell, Migrationsskript für die bestehenden Daten.
2. **Content:** Ein Eingabeformular, YouTube-Auto-Erkennung, Duplikatprüfung, Moderations-Queue. Ab hier ist Pflege sicher.
3. **Singleplayer:** Rundeneinstellungen, Suchfeld mit Aliasnamen, Auflösung nach jedem Song. Danach Umschalten der Domain.
4. **Multiplayer:** Game-Server, Lobby per Link, serverseitige Punkte, Chat, Reconnect.

Nicht im MVP: Bestenliste, Profile mit Statistik, CSV-Import, automatischer Link-Check.

**Offene Fragen**

- [ ] Ist der Freund als Entwickler und Moderator dabei, und wem gehört das neue Repo?
- [ ] Sollen heute ungeprüfte Songs (1.221 von 1.387) beim Start ins Spiel, oder erst nach Freigabe?
- [ ] Welcher Login: Discord, Google oder beides?
- [ ] Bleibt die Seite privat für den Freundeskreis oder wird sie öffentlich? Davon hängen Impressum und Moderation ab.
- [ ] Budget für die Always-on-Instanz des Game-Servers?
