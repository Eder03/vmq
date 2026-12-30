# PROGRESS.md

Was gerade läuft. **Neueste Einträge oben.** Vor dem Beenden ergänzen:

```
## JJJJ-MM-TT – <Agent/Dev> – <Branch>
- Gemacht: …
- Warum: …
- Offene TODOs: …
```

---

## 2026-12-30 – Codex – dev-eder
- Full of Cats im Multiplayer zeigt Suchtreffer unter der Eingabe. Zwei Spieler bleiben ohne Scrollen sichtbar. Die Gangschaltung nutzt wieder die Beschriftung der Originalvorlage.
- Build und beide Multiplayer-Tests bestanden. In Chromium mit zwei simulierten Spielern bei sieben Fenstergrößen geprüft. Keine offenen TODOs.

## 2026-12-30 – Codex – dev-eder
- Full of Cats auf dem Desktop am Mittelpunkt des Armaturenbretts ausgerichtet. Start, Eingabe, Timer und Videorahmen in vier Fenstergrößen mit simuliertem Spiel geprüft. Build bestanden. Keine offenen TODOs.

## 2026-12-30 – Codex – dev-eder
- Full of Cats im Multiplayer auf ein durchgehendes Cockpit umgestellt. Die bereinigte Vorlage lässt Platz für Raumname, Timer und Instrumente. Spielerleiste und aufklappbarer Chat halten das Auto sichtbar.
- Lokale Prüfung mit neun simulierten Spielern, Chat und Video-Platzhalter auf Desktop und Mobilgeräten. Offen bleibt der Test mit echten Mitspielern.

## 2026-12-30 – Codex – dev-eder
- Full of Cats mit Katzensuche, eigenem Multiplayer-Cockpit und den gelieferten Bildern ergänzt. SIGNALIS zeigt für VMQdle eine eigene Frequenz und den Countdown in einer zweiten Zeile.
- Build, Lint, Typprüfung, Vitest und drei Playwright-Menütests bestanden. Raum mit simulierten Spielern und Video-Platzhalter geprüft. Offen bleibt der Test mit echten Mitspielern.

## 2026-12-29 – Codex – dev-eder
- Gemeinsame Video-IDs zählen bei allen zugehörigen Titeln. Auslosung und Looting-Inventar bleiben unverändert. Build, Lint, Typprüfungen, 89 Tests sowie lokale API- und Socket-Prüfung erfolgreich. Frontend und beide Server ausrollen.

## 2026-12-29 – Codex – dev-eder
- VMQ-Linkprüfung und Update verwenden bei SRV-DNS-Fehlern die Atlas-Serverliste mit TLS. Ein reiner HTTPS-Katalogscan ist mit --api möglich. Sieben Tests und simulierter CLI-Scan erfolgreich.

## 2026-12-29 – Codex – dev-eder
- tools/youtube-links prüft YouTube-Metadaten und erzeugt Ersatzvorschläge. Freigegebene IDs lassen sich nach Vorschau aktualisieren. Lokal mit MongoDB und simulierten API-Antworten getestet. Keine Live-Änderungen.

## 2026-12-28 – Codex – dev-eder
- VMQdle zeigt den Verlauf, Franchise-Hinweise und vollständige Videos bei der Auflösung. Das Hauptmenü zeigt nach Abschluss die Zeit bis zur nächsten Wiener Mitternacht. Frontend und REST-API gemeinsam ausrollen.

## 2026-12-28 – Codex – dev-eder
- VMQdle unter /vmqdle mit Profil, fünf Hörstufen, drei gemeinsamen Runden und Tagesrangliste. Reset um Mitternacht in Wien. Frontend und REST-API ausrollen.
- Lokale MongoDB, Browser mit simuliertem Player, Build, Lint, Typprüfungen und Unit-Tests geprüft. Echtes YouTube-Timing bleibt zu prüfen.

## 2026-12-26 – Codex – dev-eder
- Director steht bei Film und Serie im Medienformular und bleibt auch beim ersten OST gespeichert. Typprüfung und drei Browser-Tests erfolgreich.

## 2026-12-26 – Codex – dev-eder
- Add Media zeigt vorhandene Titel an. Die API verhindert doppelte Einträge bei identischem Typ, Titel und Jahr. Anime zeigt Manga-Autor. Credits richten sich nach dem Songtyp.
- Film und Serie haben getrennte Song- und OST-Filter für Classic und Looting. Bestehende Tracks ohne Typ bleiben bei Gesamtauswahl verfügbar.
- Build, Lint, Typprüfung, 83 Tests und sechs Browser-Tests erfolgreich. Frontend, API und Socket-Server ausrollen. 42 ältere Tracks können nachträglich zugeordnet werden.

## 2026-12-26 – Codex – dev-eder
- Der Socket-Server lädt den Katalog bei jeder Lobby-Erstellung neu. Bestehende Räume behalten ihren Stand. Geprüft mit 27 Server-Tests, Typprüfung, Socket-Test von einem auf zehn Songs und Browser-Test mit neuem Film ohne Neustart. Socket-Server neu ausrollen.

## 2026-12-26 – Codex – dev-eder
- Atlas-Migration abgeschlossen und 473 Spiele geprüft. Die Erweiterung wurde anschließend ausschließlich mit lokalen Testdaten entwickelt.
- Titel, Songs und Aliase für Spiele, Anime, Filme und Serien. Bearbeiten, Raten und Looting verwenden Titel-IDs. Klassische Lobbys unterstützen feste Mengen oder Zufall je Titel sowie optionale Anime-Untergruppen. Looting filtert vor dem Verteilen, Einzelspieler bleibt bei Spielen.
- 81 Unit-Tests, Build, Lint und Typprüfungen bestanden. Lokale Browser- und Socket-Tests mit Testvideos für gleichnamige Werke, Filter, Quoten und Formulare. Frontend, REST-API und Game-Server gemeinsam ausrollen und offene Tabs neu laden. Keine Änderung der Freigabelogik.

## 2026-12-26 – Codex – dev-eder
- Migration für `VMQ.Music.mediaType` und Standardwert `game` für neue Spiele vorbereitet. Lokaler MongoDB-Test mit BSON-Sicherung und Wiederholung erfolgreich. Live-Migration wegen fehlender ATLAS_URI offen.
- Vorgaben für die spätere Erweiterung. Zufall gleichverteilt über passende Titel, Medienzusatz nur bei exakt gleichen Namen, intern IDs und Aliase. Anime-Filme zählen als Anime, Staffeln bleiben zusammen. Katalog beim Serverstart wie bisher zwischenspeichern, Freigaben unverändert lassen.

## 2026-12-26 – Codex – dev-eder
- Looting bewegt Spieler 25 % langsamer. Jeder Fund ergibt eine Runde mit einem zufällig gezogenen, bisher ungespielten Video des Spiels. Überzählige Funde entfallen. Leere Inventare führen zurück in den Raum.
- „Letzter Song“ zeigt alle Sammler nach Ablauf der Ratezeit. Die letzte Auflösung bleibt sieben Sekunden sichtbar. Die feste Rundenzahl gilt nur für den klassischen Modus.
- Geprüft mit Testkatalog, 49 Frontend- und 23 Server-Tests, zwei Playwright-Tests, Build, Lint und Typprüfungen. Für den Livebetrieb Frontend und Game-Server gemeinsam aktualisieren.

## 2026-12-26 – Codex – dev-eder
- Looting (F23) als optionalen Multiplayer-Modus ergänzt. Hosts wählen Dauer und Inventargröße. Der Server verteilt pro Sektor 2–7 Noten und 0–3 Kisten frei, prüft Sammelaktionen und bildet den Quizpool.
- Die Karte folgt dem Theme. Titel erscheinen bei Hover, Tastaturfokus oder Antippen. Die 4×4-Übersicht dient der Navigation.
- Lokal mit Testkatalog und zwei Spielern geprüft, inklusive Theme-Wechsel. 49 Frontend- und 20 Game-Server-Tests sowie zwei Playwright-Tests bestanden. Für den Livebetrieb müssen Game-Server und Frontend aktualisiert werden.

## 2026-12-25 – Codex – dev-eder
- „Letzter Song“ links an der Mitte von Timer und Video ausgerichtet, damit die Karte beim Scrollen auf derselben Höhe bleibt. Layouttest, simulierte Runden, 49 Unit-Tests und Build erfolgreich. Keine offenen Punkte.

## 2026-12-25 – Codex – dev-eder
- Im Multiplayer-Standardlayout steht die letzte Auflösung ab 1024 px links auf halber Fensterhöhe. Die Spielerliste rückt nach oben. Mobil, im Einzelspieler und bei SIGNALIS bleibt die bisherige Position erhalten.
- 49 Unit-Tests, Layout-Browsertest, Typecheck, Lint und Build erfolgreich. Mit simulierten Runden auch den Wechsel zum nächsten Timer und lange Titel geprüft. Keine offenen Punkte.

## 2026-12-25 – Codex – dev-eder
- Im Multiplayer-Standardlayout sind Statusleiste, Timer, Video, Tippfeld und Spielerliste horizontal zum Fenster zentriert. Die flexible Chatbreite hält rechts unten Platz frei. SIGNALIS bleibt unverändert.
- Abstände in allen Standardlayouts mit simulierten Spielern geprüft. Erweiterter Browsertest, 49 Unit-Tests, Typecheck, Lint und Build erfolgreich. Keine offenen Punkte.

## 2026-12-25 – Codex – dev-eder
- Den regulären Multiplayer-Chat unten rechts verankert. Auf dem Desktop bleibt Platz neben den Spielerkarten, mobil steht der Chat-Button rechts unter der Liste. SIGNALIS behält den integrierten Chat.
- 49 Unit-Tests, neuer Browsertest zur Chatposition, Typecheck, Lint und Build erfolgreich. Alle Themes mit simulierten Spielern geprüft. Keine offenen Punkte.

## 2026-12-25 – Codex – dev-eder
- SIGNALIS nach `referenceneu.zip` überarbeitet. Das Dreieck steht in der Kopfzeile, das Standardlogo im Hauptmenü. Auch Einstellungen, Spiel hinzufügen und Song hinzufügen stimmen den Empfänger per Maus oder Tastatur um.
- Multiplayerraum im Inventarstil mit scrollbaren Spielerplätzen, Statusmonitor, Timer und Chat gestaltet. Auf kleinen Displays bleibt der Chat über einen Dialog erreichbar.
- 49 Unit-Tests, fünf Browsertests zum Hauptmenü, Typecheck, Lint und Build erfolgreich. Mit simulierten Spielern bis zum Podium geprüft, einschließlich Theme-Wechsel und mobiler Ansicht. Keine neuen offenen Punkte.

## 2026-12-25 – Codex – dev-eder
- Die drei experimentellen Persona-Sticker auf Wunsch entfernt und SIGNALIS als eigenes Farbschema ergänzt. Die Motive aus `reference.zip`, die CRT-Anzeige, das Funkmenü und der Timer greifen die Gestaltung der Vorlagen auf.
- 48 Unit-Tests, fünf Browsertests zum Hauptmenü, Typecheck, Lint und Build erfolgreich. Desktop, Mobilansicht und Multiplayer bis zum Podium mit simulierten Spielern geprüft. Vor öffentlicher Veröffentlichung die Bildrechte klären.

## 2026-12-24 – Codex – dev-eder
- Drei interaktive Sticker zum Ausprobieren im Persona-Hauptmenü ergänzt. Brief mit Mutproben, Schallplatte mit Farbwechsel und Espresso-Kombo sind nur auf der Startseite aktiv.
- 46 Unit-Tests, drei Persona-Browsertests, Typecheck, Lint und Build erfolgreich. Desktop und Mobilansicht geprüft. Keine neuen offenen Punkte.

## 2026-12-24 – Codex – dev-eder
- Früheres Persona-Rot im Hauptmenü wiederhergestellt und den Hintergrund der Multiplayer-Partie um 20 % abgedunkelt. Build, beide Persona-Browsertests und simulierter Szenenwechsel erfolgreich. Keine neuen offenen Punkte.

## 2026-12-24 – Codex – dev-eder
- Persona-Menü ohne vorausgewähltes Play, dunkleres Rot vom Zebrastreifen und mehr sichtbare Straße bei Skin- und Lobby-Auswahl. Die Partie zeigt den neuen 4K-Innenraum aus `latest.png`.
- Ruhezustand vor und nach Hover im Browsertest abgesichert. Szenenwechsel mit lokal simulierten Socket-Ereignissen geprüft. Bildrechte vor Veröffentlichung prüfen.

## 2026-12-24 – Codex – dev-eder
- Das Persona-Menü nutzt dieselbe Kontur für Hover und Klicks. Die Kopfzeile zeigt eine eigene Maske, die Skinauswahl eine schlichte Überschrift in Bangers.
- Die Skin- und Lobby-Auswahl zeigen Café Leblanc von außen. Beim Betreten der Partie wechselt der Hintergrund zum Innenraum aus `hintergrund.zip`.
- 38 Unit-Tests, zwei Persona-Browsertests, Typecheck, Lint und Build erfolgreich. Ansichten von 320 bis 1440 Pixeln und Wechsel bis zum Podium mit lokalem Testserver geprüft.
- Vor öffentlicher Veröffentlichung die Rechte an den Bildern prüfen.

## 2026-12-24 – Codex – dev-eder
- Persona 5 Royal als wählbares Theme nach der Bildauswahl und `referenz.zip` umgesetzt. Shibuya, Tokio, Café, Futaba, eigene Quiz- und Ergebnisbilder, Collage-Menü und Sternenspur integriert.
- 38 Unit-Tests, Typecheck, Lint, Build und Persona-Browsertest erfolgreich. Layout auf 320 bis 1440 Pixeln und Multiplayer-Wechsel mit lokal simulierten Socket-Ereignissen geprüft.
- Offen bleiben die Bildrechte vor einer öffentlichen Veröffentlichung. Für den Menülook kommen Bangers und Onest zum Einsatz.

## 2026-12-22 – Codex – dev-eder
- Genshin-3D-Modus samt Schalter auf Wunsch entfernt und das vorherige illustrierte Theme wiederhergestellt. Keine offenen Punkte.
## 2026-12-22 – Claude – dev-simon (Sync mit main)
- Gemacht: `main` (KH2-Klicksound und Auswahl, PR #18) in `dev-simon` gemergt. Konflikt nur in `PROGRESS.md`, beide Verläufe behalten. Lint, tsc, Vitest, Build und Playwright grün.
- Warum: Vorbereitung für die PRs nach `dev` und `main`.
- Offene TODOs: Mixue vor `main` mit Eder klären.

## 2026-12-22 – Claude – dev-simon (Neon City: Bilder statt 3D)
- Gemacht: Handys zeigen im Theme Neon City nur noch ein Bild (`public/themes/neon/mobile.webp`) und laden kein 3D. Ein Versuch mit React Three Fiber wurde gebaut und wieder entfernt.
- Warum: Die 3D-Straße lief bei Simon zu langsam. Neuer Plan: ein Bild pro Szene mit leichten Effekten.
- Dazu: Bildversion für den PC (`src/themes/neon/PictureCity.tsx`, `picture.css`): 4 Szenen, Neonflackern, Gleiter weichen aus, Silhouetten winken, Wandkarte mit Zoom.
- Am PC ist die ogl-3D-Stadt der Standard, Klick auf das Mixue-Schild (Easter Egg) führt in die Bildversion und zurück. Läuft 3D unter 25 fps oder fehlt WebGL, übernehmen die Bilder von selbst.
- 3D-Stadt überarbeitet: gemalte Fassaden mit leuchtenden Fenstern, keine Hochstraße, Karte flach an der Wand, 7 Essensstände, keine Figuren mehr auf der Straße, drei Autodesigns, geparktes Coupé mit Rädern. Die Bar ist neu in 3D modelliert (`city/bar.ts`, Vorlage `bar.png`), ohne Personen.
- Offene TODOs: Mixue (Name, Logo) vor `main` mit Eder abstimmen. Größere Bilder (jetzt 1344 px breit). Handy echt testen.

## 2026-12-22 – Codex – dev-eder
- main integriert. KH2-Auswahl und Klicksound in die neue Theme-Struktur übernommen. Beide Verlaufsblöcke behalten.

## 2026-12-22 – Codex – dev-eder
- KH2-Klicksound durch die neue MP3 ersetzt. Build und drei Browser-Tests erfolgreich.

## 2026-12-22 – Codex – dev-eder
- KH2-Klicksound durch kh_select1.m4a ersetzt. Wiedergabe und stumme Plattform- und Genre-Auswahl im Browser geprüft.

## 2026-12-22 – Codex – dev-eder
- Plattformen und Genres bleiben beim An- und Abwählen stumm. Browser-Test prüft die Ausnahme und den Ton bei anderen Buttons.

## 2026-12-22 – Codex – dev-eder
- KH2 spielt kh_select.mp3 bei Button- und Linkklicks. Button-Sound ist standardmäßig aktiv und lokal abschaltbar. Dialog, Navigation und Lobby-Buttons im Browser geprüft.

## 2026-12-22 – Codex – dev-eder
- KH2 markiert gewählte Plattformen und Genres dauerhaft rot. Hover bleibt bei ungewählten Optionen hellblau. Browser-Test für An- und Abwahl ergänzt. Keine offenen Punkte.

## 2026-12-22 – Claude – dev-simon
- Gemacht: Neon City auf Straßenhöhe umgebaut: Spieler steht auf nassem Asphalt (Pfützen spiegeln Laternen und Schilder, Regenringe), schaut nach oben zur Hochstraße mit Abzweig (Gleiter fahren und biegen ab, Abschuss = Absturz auf die Straße, brennendes Wrack). Laternen, Strommasten mit Kabelgewirr, Müll, Garküche, Dampf, Getränkeautomat, Mixue-Leuchtschild (Anspielung, kein echtes Logo), Leute auf dem Gehweg. Echte Fenster mit Zimmer (Interior Mapping): eine Bewohnerin wandert von Fenster zu Fenster, schaut dem Cursor nach, winkt; weitere rauchen/telefonieren. Billboard am Turm angeschlagen (steckt nicht mehr drin). Weniger Verkehr. Solo = Einsteigen ins geparkte Auto (Regen + Scheibenwischer), Multiplayer = Schwenk nach links zur VMQ BAR, Rundenstart = gemütliche Lounge ganz innen (Theke, Flaschenregale, Sofa, Arcade-Automaten, Holo-Tisch).
- Warum: Feedback von Simon zur 3D-Version.
- Offene TODOs: Echt-GPU-Test, ggf. Figuren als GLB (Mixamo), Mixue vor Veröffentlichung ersetzen.

## 2026-12-21 – Claude – dev-simon
- Gemacht: Neon City von SVG-Ebenen auf eine echte **WebGL-Stadt mit ogl** umgebaut (`src/themes/neon/city/`, lazy Chunk ~20 KB gzip). Hunderte gestufte Türme mit Shader-Fenstern (Sprossen, Jalousien, Flackern), Neonbänder, Höhen-Smog in Magenta, Himmels-Fahrspuren (Coruscant), Huangjuewan-Rampen, Brücken, Monorail, Regen, Neonschilder aus Canvas-Atlas (重庆, 夜市 …), schräges Holo-Map-Billboard über Chongqing mit klickbaren Pins, Fensterfigur (Augen folgen, winkt), abschießbare Gleiter mit Funken. Szenen: Straße, Cockpit (Armaturen, Blinker, HUD), Arcade-Eingang, Raum mit Holo-Tisch und zwei Spielern. Kamera schaut mit der Maus um Ecken. Touch = Light, Reduced Motion = Standbild.
- Warum: Simon fand die 2D-Version zu flach; Recherche zu Chongqing, Coruscant und Blade Runner per zwei Sub-Agents.
- Offene TODOs: Echt-GPU-Test (Laptop-iGPU, Handy), Feintuning Farben/Komposition nach Simons Feedback, PNG-Figuren optional.

## 2026-12-21 – Claude – dev-simon
- Gemacht: Themes nach `src/themes/<name>/` + `public/themes/<name>/` umgezogen, AppShell liest Backdrop/Logo/Avatar aus `THEMES` (Registry). Neues Theme **Neon City** (Cyberpunk) mit Platzhalter-SVGs: 4 Szenen (Straße, Cockpit/Solo, Haus/MP-Lobby, Raum/MP-Runde) mit Zoom-Übergang, Maus-Parallax, abschießbare fliegende Autos, Fenster-Figur (Augen folgen, winkt), Holo-Map mit Pins, glitchende Neonschilder. Touch = Light-Variante.
- Warum: Simon will eigene, interaktive Themes (Grill-Session, Plan in `.claude/plans/ultra-quirky-key-…md`).
- Offene TODOs: Finale Assets von Simon (Liste im Plan bzw. session-context), Handy echt testen, danach Theme „Jungle Temple“ im selben Muster.

## 2026-12-21 – Claude – dev-simon
- Gemacht: Handy-Leiste in einer Zeile (Back nur Pfeil, kurze Add-Labels unter 640 px), Solo mit Lautstärkeregler und Video statt Timer, `main` in `dev-simon` gemergt (Header-Konflikt mit Eders Stand gelöst). PR #13 nach `dev`.
- Warum: Befunde vom Handy-Test; `dev` lag hinter `main`, weil Eders PRs direkt nach `main` gingen.
- Offene TODOs: Handy-Ansicht mit Eders Header und Themes prüfen, Test mit zwei Geräten.

## 2026-12-21 – Codex – dev-eder
- Statisches VMQ-Logo und kompakte Kopfzeile für normale Farbschemas wiederhergestellt. Test für die Wortmarke ergänzt.

## 2026-12-21 – Codex – dev-eder
- Mergefehler in AppShell und doppelte Übersetzungsschlüssel behoben. Neonlogo im Standarddesign und beide Themenvarianten im Browser geprüft.

## 2026-12-21 – Codex – dev-eder
- Große Sora-Figur von der KH2-Startseite entfernt. Hintergrund und Profilbild bleiben erhalten.

## 2026-12-21 – Codex – dev-eder
- KH2 zeigt im Einzel- und Mehrspieler das Startseitenmotiv und auf beiden Formularen das neue Stadtpanorama. Auswahlhand anhand des Menübilds neu gezeichnet. Tests für die vier Seiten ergänzt.

## 2026-12-21 – Codex – dev-eder
- KH2-Menüs nach den vier Referenzbildern überarbeitet. Soras Profilbild oben rechts per CSS rund maskiert. Themewechsel und Darstellung bei 320, 390 und 1440 Pixeln geprüft.

## 2026-12-21 – Codex – dev-eder
- Battle Royale auf Wunsch vollständig aus Client und Spielserver entfernt. Eine Neuplanung folgt später.
- Kingdom Hearts 2 als Farbschema mit Sora, zwei Hintergründen, Befehlsmenü und Sternenspur ergänzt. Desktop und Mobilansicht geprüft. Vor Veröffentlichung Bildrechte klären.

## 2026-12-20 – Codex – dev-eder
- Der Countdown leert sich in beiden Spielmodi ab 12 Uhr im Uhrzeigersinn. Test für die Richtung ergänzt. Keine offenen Punkte.

## 2026-12-20 – Codex – dev-eder
- Standardlogo mit Paimon links im Genshin-Theme. Neues Nachtpanorama ohne Figuren auf beiden Formularseiten und im Multiplayer.
- Sterne reagieren auf die Maus. Chromium auf Desktop und Mobil mit und ohne reduzierte Bewegung geprüft.
- Offen bleibt die Rechteprüfung vor Veröffentlichung.

## 2026-12-20 – Codex – dev-eder
- Optionales Nachtmotiv „Genshin Impact“ für alle Seiten mit Bildern aus genshin.zip, eigener Wortmarke, Sternen und Zifferblatt. Das Standarddesign bleibt auswählbar.
- Farbschemawechsel, gespeicherte Auswahl und Rückkehr zur vorherigen Darstellung getestet. Offen bleibt die Rechteprüfung der bereitgestellten Bilder vor Veröffentlichung.
## 2026-12-20 – Claude – dev-simon
- Gemacht: animierte Ribbons im Hintergrund statt Eders statischer Linien, React Bits NeonLogo im Header (WebGL), Kristallkugel hinter dem Timer (WebGL, neue Abhängigkeit `ogl`, lazy geladen), Konfetti im Multiplayer für den schnellsten richtigen Tipp und für Platz 1 am Spielende (Server schickt `fastestId` in `timerFinished`). Akzentfarben sind jetzt Themes aus drei Farben (`--color-accent`, `-2`, `-3`). Holocard steht im Backlog bei F24.
- Warum: Wunsch nach mehr Wiedererkennung und Effekten, Themes als Basis für spätere Stimmungen (Meer, Kampf, Cyberpunk, Natur).
- Offene TODOs: Test mit zwei Geräten (Konfetti, Performance am Handy mit Video, Ribbons, Kugel), Effektfarben der Themes abnicken, Lizenz von React Bits (MIT + Commons Clause?) prüfen, Frontend und Game-Server zusammen deployen.


## 2026-12-20 – Codex – dev-eder
- Gemeinsames Musikmotiv mit Wellenform, Notenlinien und Profilsymbol. Auf /addsong stehen zwei Platten mit den verlinkten Bildern und animierten Noten. Farbtokens bleiben unverändert.
- Die Figuren sind statisch. Für Paimon gibt es eine Anspielung am Profilsymbol. Bildrechte vor Veröffentlichung prüfen.

## 2026-12-20 – Codex – dev
- Timer, Ziffern und Video vergrößert. Die gemeinsame Fläche skaliert mit der Fensterhöhe und der verfügbaren Breite.
- In Chromium mit simulierten Runden auf drei Bildschirmgrößen geprüft. Kein Versatz beim Wechsel. Live-Video weiter offen.

## 2026-12-20 – Codex – dev
- Abstand unter der Navigation reduziert und Timer und Video auf gleicher Fläche zentriert. Der Eingabefokus scrollt beim Rundenwechsel nicht mehr. Lange Ergebnisse scrollen innerhalb der Karte.
- Chromium mit neun Spielern und simulierten Socket-Events bei 1495×839, 1280×640 und 390×740 geprüft. Scrollposition und Karten bleiben beim Wechsel stabil.
- Offen bleibt ein Live-Test mit YouTube.

## 2026-12-20 – Codex – dev
- Erneuter Klick leert die Suche, der letzte gewählte Tipp bleibt gültig. Skins in der Auswahl vollständig eingepasst.
- Zwei lokale Chromium-Spieler mit Testdaten und echtem Socket-Server auf dev. Falsch → richtig ergab 1 Punkt, richtig → falsch 0 Punkte.
- Render bestätigt: vmq-server läuft auf main (127d6b7) und verwirft weitere Tipps. Der bisherige Startpfad socketserver.js verweist jetzt auf socketserver.ts. Start lokal geprüft. Merge und Live-Test stehen aus.

## 2026-12-20 – Codex – dev
- Helles Design abgedunkelt und das weiße Logo mit Schatten abgesetzt.
- Im Multiplayer zählt der letzte ausgewählte Tipp bis zum Timer-Ende. Bei der Auflösung läuft das Video ohne Klickziel weiter.
- Offen bleibt ein Live-Test mit zwei Spielern und YouTube.

## 2026-12-20 – Claude Code (Orchestrator + 3 Sonnet-Subagents) – dev (Phase 1, Schritt 2)
- Gemacht:
  - **Basis:** Tailwind-Tokens aus DESIGN.md, eigene Schriften, `src/components/ui/*` (Button, Input, Label, Card, Dialog) und die Spiel-Bausteine einmal gebaut (GuessBox, CountdownRing, Hud, RoundResult, PlayArea, SongPlayer, PlayerCard, AppShell, SettingsDialog). Dazu i18n EN/DE mit eigenem `t()` und `createRoot`.
  - **Screens neu als Funktionskomponenten:** Home, Solo, Multiplayer (Chat als Log am rechten Rand, Podium) und AddFlow (ein Stepper für `/addgame` und `/addsong`). 2.900 Zeilen werden zu etwa 1.000. Semantic UI ist komplett raus.
  - **Server-Bugs:** keine Crashes mehr bei DB-Fehlern, Namen werden validiert, `updateClients` geht nur an die eigene Lobby, Videos ab 1 h werden richtig gelesen, `startGame` wartet auf den Song.
  - **User-Feedback eingebaut:**
    - Akzentfarbe mit Farbvorschau in den Einstellungen
    - Neon-Outline-Buttons, Bestätigen grün und Abbrechen rot
    - schlanker Header und eine Aktionsleiste mit Zurück
    - der Countdown startet erst, wenn die Musik spielt (Server wartet auf `songReady`, höchstens 6 s)
  - **Gefixt:** schwarzer Text und blaue Links (Semantic-CSS), `tailwind-merge` hat Textfarben gelöscht, grauer `body` in `index.html`.
  - **Design-Check:** `SHOTS=1 npx playwright test e2e/screens.spec.ts`
- Warum: UI-Audit (5/20) und Phase 1. Beim nächsten Deploy soll man sofort sehen, dass sich etwas getan hat.
- **Bewusst offen:**
  - React 19 (`.claude/plans/2026-12-20-react-19.md`)
  - Motion, Magic UI, Konfetti
  - F26: Schalter für Bewegung und Sound
  - Auth für `/approveGame` und `/del`
  - Solo lädt weiter `/getAll`
  - i18next
- Offene TODOs:
  - **User-Feedback:** Look wirkt „vibe-coded / KI-Slop“. Der User liefert 2–3 Referenzen, dann den Look schärfen. Die Akzentfarbe soll später ein ganzes Theme werden.
  - **IP:** Das Home-Logo zeigt fremde Figuren (FNAF, TF2, Club Penguin). Die Skins sind ebenfalls fremd. Der PO muss entscheiden.
  - Impeccable-Audit erneut laufen lassen (nicht gemacht) und den Score mit 5/20 vergleichen.
  - Im Multiplayer sind laut User Icons in den Kacheln abgeschnitten. Auf den Screenshots war das nicht zu sehen, ein Screenshot vom User fehlt noch.
  - Den Countdown-Fix live zu zweit mit Ton prüfen.
  - Deploy wie gehabt, alle drei zusammen (das Event `songReady` ist neu).

## 2026-12-20 – Claude Code – dev (Phase 1, Schritt 2 gestartet)
- Gemacht: Schritt 2 neu geplant und gekürzt (Plan `.claude/plans/lass-uns-mit-dem-refactored-beaver-of-e063f017-69b7-45ff-b6f2-a38867d32815.md`).
- Warum: Token-Budget, und das Audit braucht React 19, Motion und i18next nicht.
- **Bewusst offen (nicht in Schritt 2):**
  - React-19-Upgrade: eigener Schritt nach dem Deploy (`.claude/plans/2026-12-20-react-19.md`)
  - Motion, Magic UI, tsParticles, Konfetti: kommen mit den Signature Moments
  - F26: nur der Sprachumschalter, die Schalter für Bewegung und Sound fehlen noch
  - Auth für `/approveGame` und `/del` (Leitplanke d): braucht Login, Anbieter offen
  - Solo lädt weiter `/getAll` für die Songwahl (kein Fair-Play-Thema). Der Audit-P1 „DB im Browser“ ist damit nur teilweise erledigt
  - i18next: eigenes `t()` reicht, bis Plural- oder Datumsformate gebraucht werden
- Offene TODOs: Punkte 1–7 des Plans.

## 2026-12-20 – Claude Code (Orchestrator + 5 Subagents) – dev (Phase 1, Schritt 1)
- Gemacht: Schritt 1 nach Plan `.claude/plans/2026-12-20-schritt-1-vite-ts.md`:
  - Backend-URLs in Env-Variablen.
  - Playwright-Baseline gegen die alte App mit In-Memory-MongoDB 7.0.14.
  - CRA und Electron raus, dafür Vite 8 + React 18 + Vitest + ESLint 9.
  - Frontend, `server/` und `socketio-server/` nach TS strict (Server per Node-Type-Stripping).
  - CI-Workflow, `vercel.json`, `docs/deployment.md`, `docs/dependencies.md`.
  - Playwright bleibt wie die Baseline 10/10.
- Warum: Phase 1 Fundament, Vercel-Build war mit CRA kaputt.
- Offene TODOs:
  - **Deploy:** Vercel (Vite, `dist`) und Render (Start-Commands `npm start`, Node >= 22.18) umstellen, siehe `docs/deployment.md`. Alle drei zusammen deployen.
  - CI auf GitHub ist grün (erster Lauf nach dem Push).
  - Schritt 2: 29 `shortcut:` auflösen, auf `createRoot` umstellen (Achtung Batching, siehe learnings).
  - Bugs, die die Agents gefunden und nicht gefixt haben:
    - `/approveGame` und `/del` ohne Auth (Leitplanke d)
    - `if (err) throw err` crasht den REST-Server
    - Videos ab 1 h haben die Länge 0
    - Icon „crown“ gibt es nicht
    - Socket wird beim Unmount nicht getrennt
    - `updateConnectedClients` sendet über Lobbys hinweg
    - `startGame` wartet nicht auf `sendSelectedSong`
    - AddSong-CSS gilt global

## 2026-12-20 – Claude Code – dev (Planung Phase 1)
- Gemacht: Den Fehler im Vercel-Build analysiert (CRA + `CI=true`). Grill-Session zu Phase 1 gehalten, Pläne für Schritt 1 (Vite + React 18 + TS, Logik 1:1) und Schritt 2 (ganzes UI-Audit, i18n EN/DE, React 19) in `.claude/plans/2026-12-20-schritt-*.md` abgelegt. Test-DB läuft als `mongodb-memory-server`, einmal lesend von `/getAll` geseedet. Kein Drizzle, weil Drizzle kein MongoDB kann.
- Warum: Kein Deploy möglich, ohne dass der Repo-Verantwortliche etwas ändert. Deshalb gleich das Fundament richtig umbauen und lokal mit Playwright absichern.
- Offene TODOs: Schritt 1 starten. GitHub meldet 120 Dependabot-Warnungen (2 kritisch), die prüft der Dependency-Subagent in Schritt 1. Live-Multiplayer kann gerade kaputt sein, falls Render den F08-Server schon deployt hat, Vercel aber das alte Frontend ausliefert.

## 2026-12-20 – Claude Code – fix/f08-server-authority
- Gemacht: F08 + F38 per TDD. Spielregeln in `socketio-server/game.ts` (8 Tests, `npm test`). Server sendet nur `{video}`, prüft Tipps normalisiert, bucht Punkte erst bei Timer-Ende (`settleRound`), schickt die Lösung mit `timerFinished` (`roundResult`), während der Runde nur `guessStatus`. `sendPoints`, `sendWinner`, `loadNextSong` entfernt; Reset/Start nur Host; Chat-Absender aus der Session. Client: Tipp geht bei Auswahl sofort raus, Dropdown danach gesperrt; Debug-Button weg. Diagramm in `architektur.md`.
- Warum: Phase 0 (Fair Play), Leitplanken a und b. Live-Test 1: 17/18 Treffer ohne Ton.
- Offene TODOs: Render braucht Node >= 22.18 (engines gesetzt, im Dashboard prüfen). Game-Server und Frontend zusammen deployen (Event-Format geändert). In der nächsten Testrunde den Fix live prüfen. UI-Texte bleiben bis i18n gemischt.

## 2026-12-20 – Claude Code – docs/backlog-phases
- Gemacht: Backlog in Phasen 0–6 sortiert, Stories F27–F39 ergänzt (Live-Test 1, Audit, Fundament). Roadmap und Technik in `anforderungen.md` auf bestehenden Stack + Vite/React 18 umgeschrieben. Stack in DESIGN.md als entschieden markiert. Plan in `.claude/plans/2026-12-20-backlog-phasen-und-f08.md`.
- Warum: Grill-Session mit dem User; klare Reihenfolge für mehrere Devs und Agents.
- Offene TODOs: PO bestätigt die Prios F27–F39. Nächster PR: `fix/f08-server-authority` (Phase 0).

## 2026-12-20 – Claude Code – chore/agent-setup (Design)
- Gemacht: Design-Grundlage aus dem PO-Termin eingepflegt: `docs/PRODUCT.md` und `docs/DESIGN.md` ("Neon Arcade", Impeccable-Format mit Token-Frontmatter), `docs/design-guide/` mit PO-Briefing, Stories F22–F25, Verweis in AGENTS.md.
- Warum: Vor Audit und TS-Rework braucht es ein verbindliches Design System.
- PO-Entscheidungen: Sounds opt-in, UI zuerst Englisch, Einstellungs-Button im Header (Sprache, Bewegung reduzieren, Sounds; Story F26).
- Audit gelaufen: `docs/design-guide/audit-2026-12-20.md`, 5/20, 6x P1.
- Offene TODOs: Stack-Entscheidung, Rand-Kontrast, IP-Check Maskottchen/Items. Dann F08, dann TS-Rework mit Theme (Phase 0).

## 2026-12-20 – Claude Code – chore/agent-setup
- Gemacht: Agent- und Doku-Setup angelegt:
  - AGENTS.md (Regeln), CLAUDE.md und GEMINI.md (verweisen darauf)
  - `.claude/` mit Memory-Reminder-Hook, Skill `vmq-context`, `plans/` und `memory/` (session-context, decisions, learnings, gotchas)
  - `docs/` mit User Stories samt Ist-Status, Architektur mit Mermaid-Diagrammen und `tests/`
  - `config.env` in der `.gitignore`
- Warum: Mehrere Devs und Agents arbeiten parallel an VMQ 2.0.
- Offene TODOs:
  - F08 per TDD: Tipp-Prüfung und Punkte auf den Server, Lösung erst nach Timer-Ende.
  - Offene Fragen aus `docs/anforderungen.md` klären.
  - Die Roadmap dort an "bestehender Stack + TS" anpassen.
