# Learnings

Was wir beim Bauen, Testen und Betreiben gelernt haben, neueste oben. Ein bis zwei Zeilen pro Punkt, mit Quelle (Testphase, PR, Bug).

- **Alles, was an den Client geht, ist öffentlich.** Der Socket-Payload `gameStarted` enthält die Lösung (`currentGame`). Mit einer Zeile Code aus dem Browser-State gelesen, gab das 17/18 Treffer. (Testphase 1)
- **Client-berechnete Punkte sind wertlos.** `sendPoints` übernimmt jeden Wert ungeprüft. (Testphase 1)
- **Die Bedienung bremst mehr als das Raten.** Ein Dropdown mit ~460 Spielen, kein Feedback nach dem Tipp. Der Chat ist der Spaßfaktor, liegt aber versteckt. (Testphase 1)
- **Lokal entwickeln trifft Produktion.** Die Backend-URLs sind im Frontend hardcodiert. Für lokale Tests die URLs in den Seiten umstellen. (Code, `Multiplayer.js`)
- **Render-Gratis-Instanzen haben einen Kaltstart von 30 s und mehr.** Der erste Request nach einer Pause hängt. (Betrieb)
