# VMQ Design: Briefing für den Product Owner

Stand 20.12.2026. Es geht **nur ums Design**, nicht um Technik. Ziel des Termins: die Richtung für das neue Design festlegen. Danach bauen wir 2 bis 3 klickbare Entwürfe des Spiel-Screens, aus denen du eine Richtung wählst.

## Was VMQ ist

Videospielmusik-Quiz (vmq.vercel.app): Ein Songausschnitt läuft, die Spieler erraten, aus welchem Spiel er stammt. Man spielt allein oder in einer Lobby gegeneinander. Die Songs pflegt die Community selbst ein, rund 460 Spiele und 1.400 Songs.

## Ist-Zustand des Designs

**Gesamteindruck:** Funktioniert, wirkt aber wie zusammengesteckt. Jede Seite sieht etwas anders aus, Standard-Bausteine (Semantic UI) sind kaum angepasst, und die Texte sind ein Mix aus Deutsch und Englisch.

**Was schon nach Identität aussieht:** dunkler Hintergrund (fast Schwarz bis Anthrazit), elfenbeinfarbener Text, Rot als Akzentfarbe (`#ee4d40`), Gold, Silber und Bronze fürs Siegerpodest. Es gibt keine eigene Schrift, nur die Systemschrift.

| Screen | Was drauf ist | Design-Probleme |
|---|---|---|
| **Start** | Logo, Buttons "Play" und "Multiplayer", Menü | Wenig Einladung zum Spielen, der Menüpunkt "API" sagt Nutzern nichts |
| **Singleplayer** | Runder Countdown (20 s), Raten per Dropdown, Punkte und Trefferquote, Info zum letzten Spiel | Raten per Dropdown mit ~460 Einträgen, kein Feedback ob richtig oder falsch, kein Moment der Auflösung |
| **Multiplayer** | Skin und Name wählen, Lobby-Liste, Lobby erstellen, Chat, Live-Tipps, Siegerpodest | Chat versteckt und klein, viele Pop-ups, ein sichtbarer "Debug State", Lautstärke und Runde absolut oben rechts angeheftet |
| **Spiel hinzufügen / Song hinzufügen** | Lange Formulare, Song-Tabelle mit "Approved"-Häkchen | Zwei doppelte Formulare, falsche Überschrift, wirkt wie ein Admin-Werkzeug |

**Feedback aus der Testphase (19.12., 8 Spieler):** Raten per Dropdown nervt, nach dem Tipp fehlt eine Rückmeldung, und der Chat geht unter.

## Was schon feststeht

- **Neues Design**, kein Aufpolieren des alten. Das alte Design dient nur als Anschauung.
- **Modern, mit Gamification-Gefühl.** Der Design Guide legt fest, wie Punkte, Streaks, Ränge, Badges und Erfolgsmomente *aussehen*. Neue Spielfunktionen (XP, Level, Achievements) sind eigene Backlog-Punkte.
- **Nur Dark Mode** fürs Erste.
- **Alle Screens** bekommen das neue Design, auch die Pflege-Seiten.
- **Mobile-first**, voll per Tastatur bedienbar (Enter schickt den Tipp ab), Kontraste nach WCAG AA.
- **Animationen** sind erwünscht, wer reduzierte Bewegung eingestellt hat, bekommt eine ruhige Variante.
- **Keine UI-Sounds**, denn im Spiel läuft bereits Musik.
- **Name** "VMQ" bleibt.

## Fragen an dich

**Richtung und Gefühl**
1. Drei Adjektive, wie sich VMQ anfühlen soll (z. B. verspielt, edel, retro, laut, ruhig, kompetitiv, gemütlich).
2. Eher **retro** (Pixel, Arcade, 8/16-Bit-Anklänge) oder **modern** (glatt, Neon, Esports-Look), oder eine Mischung?
3. Welche Spiele, Apps oder Seiten gefallen dir optisch? Zwei, drei Referenzen helfen mehr als jede Beschreibung (z. B. Kahoot, Spotify, Duolingo, Steam, Nintendo-Menüs, Guess-the-Game-Seiten).
4. Was soll VMQ auf keinen Fall sein? (Anti-Referenzen)

**Marke**
5. Bleibt Rot die Akzentfarbe, oder darf die Farbwelt komplett neu werden?
6. Neues Logo, oder das alte behalten?
7. Gibt es ein Maskottchen oder Illustrationen, oder bleibt es rein typografisch und grafisch?

**Spiel-Screen (das Herzstück)**
8. Was steht während des Songs im Mittelpunkt: der Countdown, das Eingabefeld, die Punkte, die Mitspieler?
9. Wie groß soll der Moment der Auflösung sein (richtig oder falsch)? Kurz und dezent oder eine große Feier mit Animation?
10. Welche Rolle spielen Skins bzw. Avatare: nur Deko oder Teil der Identität (z. B. im Podest, im Chat, in der Bestenliste)?
11. Wie wichtig ist der Chat im Multiplayer: nebenbei oder ein zentraler Teil?

**Rest**
12. Sollen die Pflege-Seiten (Songs hinzufügen, später Moderation) genauso verspielt aussehen oder eher schlicht und funktional?
13. Für welche Sprache gestalten wir zuerst, Deutsch oder Englisch? (Beide kommen, englische Texte sind oft kürzer.)

## Nächster Schritt

Mit deinen Antworten entstehen 2 bis 3 Designrichtungen als klickbare Entwürfe des Spiel-Screens. Du wählst eine aus, daraus wird der verbindliche Design Guide für alle Screens.
