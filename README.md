# Frigate Surveillance Card

> 🤖 **Mit KI erstellt:** Diese Karten wurden vollständig mit künstlicher Intelligenz
> (Claude von Anthropic) programmiert und dokumentiert – nach den Vorgaben und Wünschen von
> meisterr750. Bitte vor dem dauerhaften Einsatz ausprobieren und Fehler oder Wünsche gern als
> [Issue](https://github.com/meisterr750/Frigate-Surveillance-Card/issues) melden.

Dashboard-Karten für Home Assistant und **Frigate** – für Computer, Tablet und Handy.
Ein Paket, zwei Karten:

- **Frigate Surveillance Card** – macht einen ganzen Dashboard-Tab zur Überwachungszentrale:
  Kamera-Raster, Zeitleiste zum Spulen und Ereignisse.
- **Frigate Kamera** – eine kleine Karte für eine einzelne Kamera, die du in jedes Dashboard
  einbauen kannst. Eine verbesserte Alternative zur Bildkarte von Home Assistant.

![Überwachungszentrale mit Raster, Zeitleiste und Ereignisleiste](docs/images/live.jpg)
<sub>Die Bilder zeigen simulierte Testkameras.</sub>

## Funktionen auf einen Blick

### Frigate Surveillance Card (ganzer Tab)

- **Live-Raster** – alle Kameras auf einen Blick, mit REC-, Bewegungs- und Objekt-Anzeige
  (z. B. „Person 2“). Doppelklick bzw. Antippen vergrößert eine Kamera, Mausrad bzw. zwei Finger
  zoomen ins Bild – live und beim Zurückspulen.
- **Zeitleiste zum Spulen** – unter dem Raster. Zurückwischen spielt **alle Kameras gleichzeitig**
  ab genau diesem Moment ab, ein Klick auf **Live** springt zurück. Die oberste Spur „Aufnahme“
  zeigt die Aufnahmen der ausgewählten Kachel (■ vor ihrem Namen). Darunter hat jede Kamera eine
  eigene Spur mit ihren Ereignissen, farbig nach Objekt. Lange Ereignisse wie geparkte Autos erscheinen nach
  dem Beginn nur noch als dünne Linie. Am Computer zeigt ein Vorschaubild über der Zeitleiste,
  was an der Stelle unter der Maus zu sehen ist – auch beim Ziehen.
- **Raster bearbeiten** – direkt in der Karte über das Stift-Symbol: Vorlagen (1, 2, 4, 1+5, 1+7, 9,
  1+12, 16) oder freie Spalten × Zeilen, Kameras per Auswahlliste oder Ziehen anordnen.
  Nur Administratoren dürfen das Raster ändern, es gilt dann für alle Benutzer und Geräte.
- **Ereignisse** – Leiste mit den neuesten Erkennungen, Galerie mit Filtern, Clip und
  Schnappschuss, Favoriten, Download und „In Zeitleiste öffnen“. Clips haben eine eigene
  Abspielleiste mit Uhrzeit, markiertem Ereignis-Zeitraum, Spulen und Tempo.
- **PTZ-Steuerung** – Schwenken, Neigen, Zoomen und gespeicherte Positionen, falls die Kamera das kann.

| Raster bearbeiten | Ereignis-Galerie |
|---|---|
| ![Raster bearbeiten](docs/images/edit.jpg) | ![Ereignis-Galerie](docs/images/gallery.jpg) |
| **Ereignis ansehen** | **Handy** |
| ![Ereignis-Viewer](docs/images/event.jpg) | <img src="docs/images/phone.jpg" alt="Handy-Ansicht" width="300"> |

### Frigate Kamera (einzelne Kamera)

![Drei Kamera-Karten](docs/images/camera-card.jpg)

- **Live-Bild** mit Kameraname und Status: REC, Bewegung und erkannte Objekte.
- **Vollbild**, Ton, Standbild speichern und **PTZ-Steuerung** (falls die Kamera das kann).
- Frei wählbares **Seitenverhältnis** (16:9, 4:3, 1:1, 21:9, 9:16) und **Bildausschnitt**.
- **Letzte Ereignisse** (optional) als Vorschaubilder unter dem Bild – Antippen spielt den Clip
  direkt in der Karte ab, mit eigener Abspielleiste zum Spulen.
- Antippen des Live-Bildes öffnet die gewohnten **Details von Home Assistant**.

### Für beide Karten

- **Grafischer Editor** – alle Einstellungen per Mausklick in Home Assistant, kein YAML nötig.
- **Zwei Wege fürs Live-Bild** – über den Player von Home Assistant oder direkt über Frigate (MSE).
  Kommt über Frigate (MSE) kein Bild, schaltet die Karte automatisch auf den Home-Assistant-Player um.
- **Für jedes Gerät** – passt sich an Computer, Tablet und Handy an.

## Voraussetzungen

- [Frigate](https://frigate.video) (0.13 oder neuer empfohlen)
- Die **Frigate-Integration** für Home Assistant, eingerichtet und verbunden
- Home Assistant 2024.x oder neuer – für ein gemeinsames Raster aller Benutzer **2025.12 oder neuer**
  (bei älteren Versionen merkt sich jeder Browser sein eigenes Raster)

Die Karten finden alle Frigate-Kameras automatisch und nutzen nur die Frigate-Integration –
Frigate selbst muss nicht direkt erreichbar sein, auch nicht von unterwegs.

## Installation

Beide Karten stecken in **einer** Datei – du installierst sie einmal und kannst danach beide nutzen.

### Über HACS (empfohlen)

1. **HACS → ⋮ (oben rechts) → Benutzerdefinierte Repositories**
   (ab Home Assistant 2026.11: **Einstellungen → Marketplace**)
2. Repository: `https://github.com/meisterr750/Frigate-Surveillance-Card` – Typ: **Dashboard** → **Hinzufügen**
3. Nach **Frigate Surveillance Card** suchen → **Herunterladen**
4. Unter **Einstellungen → Dashboards → ⋮ → Ressourcen** prüfen, ob die Karte eingetragen ist.
   Falls nicht, als **JavaScript-Modul** hinzufügen – den genauen Pfad zeigt HACS unten auf der
   Seite der Karte an (typischerweise `/hacsfiles/Frigate-Surveillance-Card/frigate-surveillance-card.js`).
5. Browser neu laden (in der Home-Assistant-App ggf. „Frontend-Cache zurücksetzen“).

Neue Versionen erscheinen danach als Update in Home Assistant.

> Vorher von Hand installiert? Dann die alte Ressource `/local/frigate-surveillance-card.js`
> löschen und die Datei aus `/config/www/` entfernen, sonst sind zwei Versionen geladen.

### Von Hand

1. [`frigate-surveillance-card.js`](frigate-surveillance-card.js) herunterladen und nach `/config/www/` kopieren.
2. **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen:**
   URL `/local/frigate-surveillance-card.js?v=2.3.3`, Typ **JavaScript-Modul**.
3. Browser neu laden. Bei jeder neuen Version die Zahl hinter `?v=` erhöhen.

## Einrichten

### Überwachungszentrale (ganzer Tab)

1. Dashboard öffnen → **Bearbeiten** → neue Ansicht anlegen, **Ansichtstyp: Panel (eine Karte)**.
   So füllt die Karte den ganzen Tab.
2. **Karte hinzufügen** → nach **Frigate Surveillance Card** suchen.
3. Im **grafischen Editor** nach Wunsch einstellen – alles ist optional, ohne Änderungen werden
   alle Frigate-Kameras automatisch angezeigt:

   | Bereich | Was du einstellen kannst |
   |---|---|
   | *(oben)* | Titel, Auswahl und Reihenfolge der Kameras |
   | **Live-Bild** | Art der Live-Wiedergabe, Live oder Standbilder im Raster, Höchstzahl Live-Videos, Standbild-Intervall, Bildausschnitt |
   | **Kamera-Optionen** | pro Kamera: Anzeigename, eigene Live-Wiedergabe, go2rtc-Stream-Name |
   | **Ereignisse** | Ereignisleiste, Anzahl, Objektfilter, Galeriebilder, Clip-Länge |
   | **Darstellung** | Zeitraum der Zeitleiste, Vorschaubild beim Überfahren der Zeitleiste, Farben, Sprache, Höhe |
   | **Erweitert** | Kameras ausblenden, Raster-Name (für verschiedene Raster auf mehreren Dashboards), hls.js |

4. Speichern und in der Karte auf das **Stift-Symbol** tippen, um das Raster einzurichten
   (Layout und welche Kamera in welche Kachel). Das Raster gilt für **alle Benutzer und Geräte**,
   das Handy hat ein eigenes Raster. Den Stift sehen nur **Administratoren** – alle anderen
   Benutzer sehen das Raster so, wie es eingerichtet wurde, und können es nicht verändern.

### Einzelne Kamera

1. In einem beliebigen Dashboard **Karte hinzufügen** → nach **Frigate Kamera** suchen.
2. Im **grafischen Editor** die Kamera auswählen – fertig. Optional:

   | Bereich | Was du einstellen kannst |
   |---|---|
   | *(oben)* | Kamera, eigener Name |
   | **Live-Bild** | Art der Live-Wiedergabe, go2rtc-Stream-Name, Standbild-Intervall |
   | **Anzeige** | Seitenverhältnis, Bildausschnitt, Name, Status und Knöpfe ein/aus |
   | **Ereignisse** | Letzte Ereignisse unter dem Bild ein/aus, Anzahl |
   | **Erweitert** | Adresse von hls.js (für Clips in Chrome/Edge/Firefox) |

> **Tipp:** Siehst du nur Standbilder statt Live-Video, stelle unter **Live-Bild → Live-Wiedergabe**
> auf **„Über Frigate (MSE)“** um. Dann kommt das Live-Bild über denselben Weg wie in der
> Frigate-Oberfläche.

## Bedienung der Überwachungszentrale

| Aktion | Computer | Handy / Tablet |
|---|---|---|
| Spulen | Zeitleiste ziehen oder horizontal scrollen | Zeitleiste wischen |
| Vorschau einer Stelle | Maus über die Zeitleiste halten (über einer Kameraspur: diese Kamera) | – |
| Zeitleiste zoomen | Mausrad über der Zeitleiste, Knöpfe 1 h / 6 h / 12 h / 24 h | Zwei Finger auf der Zeitleiste |
| Zu einem Zeitpunkt springen | Klick auf die Zeitleiste oder ein Ereignis | Antippen |
| Zurück zu Live | „Live“-Knopf | „Live“-Knopf |
| Pause / ±10 Sekunden | Leertaste / ← → | Knöpfe |
| Datum wählen | Datumsknopf (Kalender) oder Pfeile daneben | Uhrzeit antippen |
| Kamera vergrößern | Doppelklick | Antippen, wischen für die nächste |
| Ins Bild zoomen | Mausrad über der Kachel, mit gedrückter Maustaste verschieben | Zwei Finger auseinanderziehen, mit einem Finger verschieben |
| Bildzoom zurücksetzen | Anzeige „2,0× ✕“ unten links in der Kachel | ebenso |
| Kamera für die Aufnahmespur wählen (■ in der Zeitleiste) | Kachel anklicken | Kachel antippen |
| Raster bearbeiten (nur Admins) | Stift oben | Stift oben |
| Schließen / Verkleinern | Esc oder „Zurück“ im Browser | Zurück-Taste bzw. -Geste oder „Übersicht“ |

> **Kurz zurückspulen im Live-Bild:** Frigate speichert Aufnahmen in Stücken von etwa
> 10 Sekunden, das neueste Stück ist erst einige Sekunden später fertig. Drückst du im Live-Bild
> „−10 s“, startet die Wiedergabe deshalb etwa 20–25 Sekunden vor Live und läuft dann ohne
> Unterbrechung zeitversetzt weiter. „+10 s“ über die neueste Aufnahme hinaus oder der
> „Live“-Knopf bringen dich zurück zum Live-Bild.

## Fehlersuche

- **Nur Standbilder statt Live-Video:** Live-Wiedergabe auf „Über Frigate (MSE)“ stellen (siehe Tipp oben).
  Heißen die go2rtc-Streams in Frigate anders als die Kameras, den Stream-Namen eintragen
  (Überwachungszentrale: **Kamera-Optionen**, Kamera-Karte: **Live-Bild**).
- **„Keine Frigate-Kameras gefunden“:** Ist die Frigate-Integration eingerichtet und sind die
  Kamera-Entitäten verfügbar?
- **Ereignisse oder Zeitleiste leer:** Ist die Aufnahme in Frigate aktiviert? Die Karte erkennt
  selbst, zu welchem Frigate-Server eine Kamera gehört – auch bei mehreren Servern.
- **„Aufnahme konnte nicht geladen werden“:** Ist die Aufnahme in Frigate aktiviert? Chrome, Edge und
  Firefox laden für die Wiedergabe einmalig hls.js aus dem Internet – ist das blockiert, unter
  **Erweitert** eine lokale Kopie angeben.
- **Kein Bewegungsrahmen und keine Objekt-Anzeige in den Kacheln:** Die Frigate-Integration bekommt
  Bewegung und erkannte Objekte über MQTT. In der Frigate-Konfiguration muss `mqtt` eingeschaltet sein
  und auf denselben MQTT-Broker zeigen wie Home Assistant.
- **Neue Version wird nicht angezeigt:** Browser-Cache leeren bzw. in der App „Frontend-Cache zurücksetzen“.

<details>
<summary><b>Für Fortgeschrittene: alle Optionen als YAML</b></summary>

Jede Option gibt es auch im grafischen Editor – YAML ist nur eine andere Schreibweise, z. B. zum
Kopieren einer Karte. Das Raster selbst (Layout und Kachel-Belegung) richtest du in der Karte über
das Stift-Symbol ein, nicht hier.

**Überwachungszentrale**

```yaml
type: custom:frigate-surveillance-card
title: Überwachung
cameras: [camera.einfahrt, camera.haustuer, camera.garten]   # leer = alle automatisch
exclude: [camera.birdseye]
camera_options:
  camera.garten:
    name: Garten hinten
    live_provider: mse
    go2rtc_stream: garten_main
live_provider: auto            # auto | mse | snapshot
grid_live: true
max_live_streams: 16           # mehr Kameras im Raster → nur Standbilder
snapshot_interval: 3
fit: contain                   # contain | cover
alerts_panel: true
events_limit: 40
event_labels: [person, car]
gallery_image: thumbnail       # thumbnail | snapshot
clip_pre: 5
clip_post: 5
timeline_hours: 6
timeline_preview: true         # Vorschaubild beim Überfahren der Zeitleiste
theme: dark                    # dark | ha
language: de                   # de | en (Standard: wie Home Assistant)
height: auto                   # oder z. B. 900px / 100vh
storage_key: aussen            # Raster-Name – nur für verschiedene Raster auf mehreren Dashboards
hls_js_url: https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js
```

**Einzelne Kamera**

```yaml
type: custom:frigate-surveillance-camera-card
entity: camera.einfahrt
name: Einfahrt
live_provider: auto            # auto | mse | snapshot
go2rtc_stream: einfahrt_main
snapshot_interval: 3
fit: contain                   # contain | cover
aspect_ratio: "16:9"           # 16:9 | 4:3 | 1:1 | 21:9 | 9:16
show_name: true
show_status: true
show_controls: true
show_events: false             # letzte Ereignisse unter dem Bild
events_count: 6
hls_js_url: https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js
```

</details>

## Quelltext

Der Quelltext liegt in `src/`; `build.sh` fügt ihn zur Datei `frigate-surveillance-card.js` zusammen
(keine Abhängigkeiten, kein Bundler nötig).

## Lizenz

[MIT](LICENSE)
