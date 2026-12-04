# Prototyp und dynamische Aufgaben

## Mitarbeit und Installation

Erstelle dir als einen GitHub-Account. Lasse dich über diesen Account in dieses Repository einladen.

Installiere drei Programme auf deinen Computer:

1. [GitHub Desktop](https://github.com/apps/desktop) für den Zugriff auf den Quellcode.
2. [NodeJS](https://nodejs.org/en) als Laufzeitumgebung (empfohlene Version 20 LTS, du brauchst keine Tools für native Bibliotheken)
3. [VS Code](https://code.visualstudio.com/) als Code-Editor

Öffne nun GitHub Desktop, melde dich an und nutze "clone repository", um den physikprüfungen auf deinen Computer zu speichern. Wähle einen Ordner dafür aus.

Starte Code, klicke "open folder" und öffne den obigen Ordner. Klicke auf "trust", wenn danach gefragt wird.

Öffe in Code ein Terminal mit **Strg-ö** und führe diesen Befehl aus: `npm install`.

Für ein gutes Arbeitserlebnis, richte noch paar Dinge im Editor ein:

- Gehe unter View > Extensions und installiere `Tailwind CSS IntelliSense` und `Prettier - Code formatter`
- Gehe unter File > Preferences > Settings und aktiviere "Format on Save" und setze "Default Formatter" auf "Prettier - Code formatter".

Lasse jetzt im Terminal `npm start` laufen. Öffne http://localhost:3000/ im Browser. Du hast jetzt eine Vorschau. Änderungen im Code werden sofort dargestellt.

Um deine Änderungen zu veröffentlichen, erstelle über GitHub Desktop einen Commit und pushe.

## Gisela-Aufgabenstudio

Starte lokal mit `npm run dev` und öffne `/aufgabenstudio`. Die Seite kann aus
diesem Repository als geschütztes Vercel-Preview gebaut werden. Ohne
Konfiguration bleibt sie im Demomodus. Für eine fiktive Prüfung wähle vor
»Beispiel laden« die Aufgabenart »Prüfungsaufgabe«.

**KI für das Kollegium freischalten:** Das Studio nutzt den bereits
hinterlegten `OPENAI_API_KEY` der Gisela-App. In derselben Vercel-Umgebung
fehlt dann nur noch ein `GISELA_STUDIO_ACCESS_CODE`. Änderungen an Variablen
werden beim nächsten Deployment wirksam. Für ein geschütztes Preview müssen
beide Variablen auch für Preview gesetzt sein. Lokal gehören sie in `.env.local`.

| Variable | Zweck |
| --- | --- |
| `OPENAI_API_KEY` | Bestehender serverseitiger OpenAI-Schlüssel der Gisela-App. |
| `GISELA_STUDIO_OPENAI_KEY` | Optionaler separater Schlüssel. Falls gesetzt, verwendet das Studio ihn anstelle des gemeinsamen Schlüssels. |
| `GISELA_STUDIO_ACCESS_CODE` | Zufälliger Zugangscode für das Kollegium (mindestens 20 Zeichen) |
| `OPENAI_API_ENABLED` | Wenn `false`, bleiben der Lernenden-Chat und die Studio-KI ausgeschaltet. |
| `GISELA_STUDIO_MODEL` | Optionaler Modellname; Vorgabe ist `gpt-6-luna`. Der Schlüssel muss das gewählte Modell verwenden dürfen. |
| `GISELA_STUDIO_MASTER_PROMPT` | Optionale Ergänzungen zu den eingebauten Regeln aus dem Masterprompt |
| `GISELA_STUDIO_LOG_USAGE` | Optional: `1` protokolliert nur Modell- und Tokenzahlen, darunter gelesene und geschriebene Cache-Tokens. |

Der Schlüssel gehört nicht in den Quellcode, in ein Formular oder in den Chat.
Ausgewählte Anhänge (bis zu vier PDFs oder Bilder, insgesamt 3,5 MB) werden
bei der Erstellung an OpenAI übermittelt. Bei einer Überarbeitung werden der
letzte Entwurf und der neue Wunsch übermittelt, keine anwachsende Chat-Historie.
Anhänge gehen nur auf Wunsch erneut mit oder wenn das Prüfungsoriginal noch
fehlt. Gisela speichert die Anhänge nicht. Keine personenbezogenen oder nicht
freigegebenen Unterlagen verwenden.

Die fachlichen Regeln aus dem Masterprompt stehen in `src/studio/server.ts`.
Die TSX-Vorlagen braucht das Modell nicht, da der Export vom Studio erstellt
wird. Der Regelblock steht am Anfang jeder Modellanfrage und ist für Luna als
Cache-Abschnitt markiert. Er wird weiterhin übertragen, bei einem Treffer
aber als günstigerer Cache-Input abgerechnet. Eingaben aus der Maske und
Anhänge liegen außerhalb dieses Cache-Abschnitts.

**Laufzeit und Fortschritt:** `vercel.json` aktiviert Fluid Compute. Die
Studio-Route ist auf maximal 300 Sekunden eingestellt; intern bleiben fünf
Sekunden für eine saubere Fehlermeldung reserviert. Diese Konfiguration wird
beim nächsten Deployment wirksam. 300 Sekunden sind mit Fluid Compute auch
im Hobby-Tarif möglich, siehe [Vercel-Laufzeitgrenzen](https://vercel.com/docs/functions/configuring-functions/duration).
Längere tatsächliche Ausführungen können mehr Kosten verursachen; der
Statusstream umgeht das Laufzeitlimit nicht.

Während Erstellung und Überarbeitung meldet das Studio echte Strukturfortschritte
aus der KI-Antwort, etwa Aufgabenstellung, Lösung und Grafikdaten je Teilaufgabe.
Stille Lebenszeichen halten die Verbindung zwischen Meldungen aktiv. Erst nach
Struktur- und Variantenprüfung wird der vollständige Entwurf übernommen.
Abbrechen oder Verlassen der Seite beendet die laufende Anfrage; ein bestehender
Entwurf bleibt bei Abbruch und Fehlern erhalten.

Die KI liefert einen Entwurf aus Zufallsparametern, Rechenschritten,
Bedingungen und gemeinsamen Vorlagen, keine fertige Variantenliste.
»Nochmal« zieht neue Parameter. Tabelle, Diagramm und Rechenweg entstehen
aus derselben Belegung. Das Studio prüft vorab, ob ausreichend viele
unterschiedliche, gültige Aufgaben entstehen. Die Vorschau verwendet die
Aufgabenkarten und die Lösungsdarstellung der Lern-App.

Der Export enthält ein typisiertes `DATA`, `generator(rng)`, gegebenenfalls
`constraint` und `originalData` sowie die Aufgaben- und Lösungsfunktionen.
Absätze stehen direkt als JSX in der Datei, Formeln als `InlineMath` oder
`BlockMath` aus KaTeX, ohne Markdown-Renderer. Tabellen und kartesische
Diagramme (Linien, Punkte, einfache Balken) werden unterstützt; komplexe
Grafiken müssen nachbearbeitet werden.
Prüfungsdaten und Lösungen fachlich mit der Vorlage abgleichen. Fehlen
Originaldaten im Entwurf, bleibt der Export für die Prüfungsaufgabe gesperrt.

Vor der Erstellung eine freie, fortlaufende Aufgaben-ID eingeben. Der Download
verwendet sie für Dateiname und Export, z. B. `17000.tsx` und `exercise17000`.
Die Datei erst nach Fachprüfung in `src/content/exercises.tsx` und
`src/content/navigations.tsx` beziehungsweise der passenden Prüfungsübersicht
eintragen. Das Studio vergibt keine IDs automatisch und veröffentlicht keine Aufgaben.

**Outlook-Entwurf:** Optional `GISELA_STUDIO_MAIL_TO` im Vercel-Projekt bzw.
lokal in `.env.local` auf genau eine Empfängeradresse setzen. Der Umschlag in
der Vorschau steht dann bei exportierbaren Aufgaben zur Verfügung. Nach
Eingabe von Name und Nachricht werden Empfänger, Nachricht und Anhang angezeigt.
»Entwurf senden« lädt eine `.eml` mit der unveränderten `.tsx` als Anhang
herunter. Die Datei in Outlook öffnen und dort senden.
Das Studio verschickt nichts selbst und gibt die Adresse nur nach Prüfung des
Studio-Zugangscodes aus.
