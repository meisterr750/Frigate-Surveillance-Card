# Frigate Surveillance Card

Eine Lovelace-Karte für Home Assistant, die einen kompletten Dashboard-Tab als
Überwachungszentrale für **Frigate** nutzt – im Stil klassischer NVR-Oberflächen,
für Computer, Tablet und Handy.

**Ein Bildschirm, kein Umschalten:** oben das Kamera-Raster, darunter die Zeitleiste.
Wer auf der Zeitleiste zurückspult, sieht alle Kameras im Raster **synchron** die Aufnahme
von genau diesem Zeitpunkt abspielen. Ein Tipp auf **Live** springt zurück ins Live-Bild.

## Funktionen

**Raster (bearbeitbar)**
- Stift-Symbol oben → **Raster bearbeiten**:
  - Vorlagen 1, 2, 4, 1+5, 1+7, 9, 1+12, 16 oder frei **Spalten × Zeilen** (bis 6 × 6)
  - pro Kachel die Kamera auswählen oder leeren; gewählte Kamera tauscht automatisch den Platz
  - „Auffüllen“ belegt leere Kacheln mit den übrigen Kameras, „Zurücksetzen“ stellt den Standard her
- Am Computer Kacheln auch per Drag & Drop tauschen
- Das Raster wird im Home-Assistant-Benutzerprofil gespeichert und gilt so auf allen Geräten
  (Handy hat ein eigenes Raster, Standard: alle Kameras untereinander)
- Doppelklick (Handy: Antippen) maximiert eine Kamera, Wischen wechselt zur nächsten
- Überlagerungen: REC, Bewegung, erkannte Objekte mit Anzahl (z. B. „Person 2“)
- Kachel-Aktionen: PTZ (falls vorhanden), Ton, Standbild speichern, Kamera-Einstellungen, maximieren

**Zeitleiste & Wiedergabe**
- Feste Markierung in der Mitte = angezeigte Zeit. **Ziehen/Wischen spult**, Loslassen springt dorthin
- Antippen einer Stelle oder eines Ereignisses springt direkt dorthin
- Mausrad / Zwei-Finger-Geste zoomt, dazu 1 h / 6 h / 24 h und Datumswahl
- Farbige Ereignismarken aller Kameras im Raster; die blaue Spur zeigt die Aufnahmen der
  ausgewählten Kachel, orange = Bewegung
- Abspielen/Pause, ±10 s, vorheriges/nächstes Ereignis, Tempo 0,5×–16×
- Lücken in der Aufnahme (z. B. bei reiner Bewegungsaufnahme) werden übersprungen

**Ereignisse**
- Ereignisleiste rechts (Glocke oben), „Alle“ öffnet die Galerie mit Filtern nach Kamera,
  Objekt, Zeitraum und Favoriten
- Ereignis-Viewer mit Clip und Schnappschuss, Favorit, Download und **„In Zeitleiste öffnen“**
  (springt im Raster zu diesem Moment)

**Kamera-Einstellungen**
- Schalter der Frigate-Integration (Erkennung, Aufnahme, Schnappschüsse, Bewegung …) und FPS-Werte

## Voraussetzungen

- Frigate (0.13 oder neuer empfohlen)
- Die **Frigate-Integration** für Home Assistant (über HACS), eingerichtet und verbunden
- Home Assistant 2024.x oder neuer

Die Karte findet alle Frigate-Kameras automatisch und nutzt nur die Schnittstellen der
Frigate-Integration – Frigate selbst muss nicht direkt erreichbar sein, auch nicht von unterwegs.

## Installation

### Über HACS (empfohlen)

1. **HACS → ⋮ (oben rechts) → Benutzerdefinierte Repositories**
   (ab Home Assistant 2026.11: **Einstellungen → Marketplace**)
2. Repository: `https://github.com/meisterr750/Homeassistant-Frigate-Card`
   Typ: **Dashboard** → **Hinzufügen**
3. Nach **Frigate Surveillance Card** suchen → **Herunterladen**.
4. Unter **Einstellungen → Dashboards → ⋮ → Ressourcen** prüfen, ob die Karte eingetragen ist.
   Falls nicht, als **JavaScript-Modul** hinzufügen – den genauen Pfad zeigt HACS unten auf der
   Seite der Karte an, typischerweise
   `/hacsfiles/Homeassistant-Frigate-Card/frigate-surveillance-card.js`
5. Browser neu laden (in der HA-App ggf. „Frontend-Cache zurücksetzen“).

Updates erscheinen danach automatisch in Home Assistant, sobald hier ein neuer Release
veröffentlicht wird.

> Wer die Karte vorher von Hand installiert hat: die alte Ressource
> `/local/frigate-surveillance-card.js` löschen und die Datei aus `/config/www/` entfernen,
> sonst sind zwei Versionen geladen.

### Von Hand

1. [`frigate-surveillance-card.js`](frigate-surveillance-card.js) herunterladen und nach
   `/config/www/` kopieren (z. B. mit dem File-Editor- oder Samba-Add-on).
2. **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen**
   - URL: `/local/frigate-surveillance-card.js?v=2.0.0`
   - Typ: **JavaScript-Modul**
3. Browser neu laden. Bei jeder neuen Version die Zahl hinter `?v=` erhöhen.

## Einrichtung als ganzer Tab

1. Dashboard öffnen → **Bearbeiten** → neue Ansicht hinzufügen
2. **Ansichtstyp: Panel (eine Karte)** wählen
3. Karte hinzufügen → „Manuell“ → einfügen:

```yaml
type: custom:frigate-surveillance-card
```

Danach im Dashboard auf das **Stift-Symbol der Karte** tippen und das Raster nach Wunsch einrichten.

## Konfiguration (alles optional)

```yaml
type: custom:frigate-surveillance-card
title: Überwachung
cameras:                       # ohne Angabe: alle Frigate-Kameras automatisch
  - camera.einfahrt
  - entity: camera.garten
    name: Garten hinten
    live_provider: mse         # pro Kamera überschreibbar
exclude:
  - camera.birdseye
grid:                          # Start-Raster (bis du es in der Karte änderst)
  layout: 6                    # 1 | 2 | 4 | 6 | 8 | 9 | 13 | 16 – oder:
  # columns: 3
  # rows: 2
  cameras: [camera.einfahrt, camera.haustuer, camera.garten]
phone_grid:                    # eigenes Start-Raster fürs Handy
  columns: 1
  rows: 4
live_provider: auto            # auto | mse | snapshot
grid_live: true                # false = Raster zeigt Standbilder, Live nur maximiert
snapshot_interval: 3           # Sekunden (Standbild-Modus)
fit: contain                   # contain | cover
events_limit: 40               # Anzahl in der Ereignisleiste
event_labels: [person, car]    # Ereignisleiste nur für diese Objekte
alerts_panel: true             # Ereignisleiste beim ersten Start offen (Computer)
timeline_hours: 6              # anfänglicher Zoom der Zeitleiste
clip_pre: 5                    # Sekunden vor dem Ereignis (Clip / „In Zeitleiste öffnen“)
clip_post: 5                   # Sekunden nach dem Ereignis im Clip
gallery_image: thumbnail       # thumbnail | snapshot
height: auto                   # auto (füllt den Tab) oder z. B. 100vh / 900px
theme: dark                    # dark (NVR-Look) | ha (Farben des HA-Themes)
language: de                   # de | en (Standard: Sprache von HA)
instance_id: frigate           # nur bei mehreren Frigate-Instanzen nötig
sync_grid: true                # Raster im HA-Profil speichern (false = nur auf diesem Gerät)
storage_key: wohnzimmer        # eigenes gespeichertes Raster, z. B. für ein zweites Dashboard
hls_js_url: https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js
```

### Live-Wiedergabe (`live_provider`)

| Wert | Beschreibung |
|---|---|
| `auto` | Player von Home Assistant (WebRTC über go2rtc bzw. HLS) – läuft überall, wo die Kamera auch sonst in HA live läuft. |
| `mse` | Niedrige Latenz direkt vom go2rtc in Frigate über den Proxy der Integration. Fällt bei Problemen automatisch auf `auto` zurück. |
| `snapshot` | Nur Standbilder im eingestellten Intervall – schont Bandbreite und Akku. |

### Aufnahmen abspielen
Aufnahmen kommen als HLS-Stream aus Frigate. Safari (iPhone, iPad, Mac) spielt das direkt ab.
Chrome, Edge und Firefox laden dafür einmalig **hls.js** aus dem Internet (`hls_js_url`).
Wer das nicht möchte, legt `hls.min.js` nach `/config/www/` und setzt
`hls_js_url: /local/hls.min.js`. Klappt HLS nicht, nutzt die Karte automatisch MP4-Abschnitte.

Bei der synchronen Wiedergabe lädt **jede Kachel ihren eigenen Stream**. Bei sehr vielen Kacheln
(z. B. 16) kann das Netz oder ein schwaches Gerät ins Stocken kommen – dann eine Kamera maximieren
oder ein kleineres Raster nutzen.

## Bedienung

| Aktion | Computer | Handy / Tablet |
|---|---|---|
| Spulen | Zeitleiste ziehen oder horizontal scrollen | Zeitleiste wischen |
| Zoomen | Mausrad | Zwei Finger |
| Zu Zeitpunkt springen | Klick auf die Zeitleiste | Antippen |
| Zurück zu Live | „Live“-Knopf | „Live“-Knopf |
| Pause / ±10 s | Leertaste / ← → | Knöpfe |
| Datum wählen | Datumsfeld | Uhrzeit-Anzeige antippen |
| Kamera maximieren | Doppelklick | Antippen |
| Raster bearbeiten | Stift oben | Stift oben |
| Schließen / Verkleinern | Esc | „Übersicht“ |

## Fehlersuche

- **„Keine Frigate-Kameras gefunden“**: Ist die Frigate-Integration eingerichtet und sind die
  `camera.*`-Entitäten verfügbar? Sonst Kameras unter `cameras:` angeben.
- **Ereignisse/Zeitleiste leer, „Frigate-Integration nicht erreichbar“**: Stimmt die `instance_id`?
  Sie entspricht der MQTT-`client_id` von Frigate (Standard `frigate`) und wird normalerweise
  automatisch erkannt.
- **„Aufnahme konnte nicht geladen werden“**: Läuft die Aufnahme in Frigate (`record: enabled`)?
  Im Zweifel `hls_js_url` prüfen bzw. die Browser-Konsole ansehen.
- **Live-Bild bleibt beim Standbild**: Prüfen, ob die Kamera in einer normalen HA-Bildkarte live läuft.
  Alternativ `live_provider: mse` testen.
- **Neue Version wird nicht geladen**: `?v=` in der Ressourcen-URL erhöhen und Cache leeren.

## Für Entwickler

Der Quelltext liegt in `src/` und wird mit `sh build.sh` zu `frigate-surveillance-card.js`
zusammengefügt (keine Abhängigkeiten, kein Bundler). `demo/index.html` enthält eine Demo mit
simuliertem Home Assistant (Kameras, Ereignisse, Aufnahmen) zum Testen der Oberfläche:

```sh
python -m http.server 8765
# dann http://localhost:8765/demo/index.html öffnen
```

## Lizenz

MIT
