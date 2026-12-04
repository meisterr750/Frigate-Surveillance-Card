/*!
 * Frigate Surveillance Card
 * Vollflächige Überwachungs-Oberfläche für Frigate in Home Assistant:
 * Live-Raster, Zeitleisten-Wiedergabe und Ereignis-Galerie.
 * Lizenz: MIT
 */
(() => {
'use strict';

const VERSION = '2.2.0';
const TAG = 'frigate-surveillance-card';
const LIVE_TAG = 'fsc-live-view';

/* ------------------------------------------------------------------ */
/*  Texte                                                              */
/* ------------------------------------------------------------------ */
const STR = {
  de: {
    title: 'Überwachung',
    live: 'Live', playback: 'Wiedergabe', events: 'Ereignisse', cameras: 'Kameras',
    offline: 'Offline', unavailable: 'Nicht verfügbar',
    st_recording: 'Aufnahme', st_idle: 'Bereit', st_streaming: 'Streamt', st_detect_off: 'Erkennung aus', st_rec_off: 'Aufnahme aus',
    sw_detect: 'Objekterkennung', sw_recordings: 'Aufnahme', sw_snapshots: 'Schnappschüsse', sw_motion: 'Bewegungserkennung',
    sw_audio: 'Audioerkennung', sw_improve_contrast: 'Kontrastverbesserung', sw_ptz_autotracker: 'PTZ-Autotracking',
    sw_review_alerts: 'Warnungen', sw_review_detections: 'Erkennungen', sw_birdseye: 'Birdseye', sw_enabled: 'Kamera aktiv',
    sw_object_descriptions: 'Objektbeschreibungen', sw_review_descriptions: 'Review-Beschreibungen',
    layout: 'Layout', auto: 'Automatisch', list: 'Liste', page: 'Seite', patrol: 'Rundgang', fullscreen: 'Vollbild', exit_fullscreen: 'Vollbild beenden',
    toggle_sidebar: 'Kameraliste', toggle_alerts: 'Ereignisleiste',
    drop_here: 'Kamera hierher ziehen oder in der Liste wählen',
    no_cameras: 'Keine Frigate-Kameras gefunden. Ist die Frigate-Integration installiert? Kameras können auch in der Kartenkonfiguration angegeben werden.',
    recent_events: 'Ereignisse', no_events: 'Keine Ereignisse', load_more: 'Mehr laden', loading: 'Lädt …', end_of_list: 'Keine weiteren Ereignisse',
    all_cameras: 'Alle Kameras', all_labels: 'Alle Objekte', today: 'Heute', yesterday: 'Gestern', d7: 'Letzte 7 Tage', d30: 'Letzte 30 Tage',
    all_time: 'Gesamter Zeitraum', favorites: 'Favoriten',
    clip: 'Clip', snapshot: 'Schnappschuss', favorite: 'Als Favorit markieren', unfavorite: 'Favorit entfernen',
    download_snapshot: 'Schnappschuss laden', download_clip: 'Clip laden', open_timeline: 'In Zeitleiste öffnen',
    score: 'Sicherheit', zones: 'Zonen', duration: 'Dauer', ongoing: 'läuft', camera: 'Kamera', start: 'Beginn', sub_label: 'Erkannt als', label: 'Objekt',
    go_live: 'Live', speed: 'Tempo', prev_event: 'Vorheriges Ereignis', next_event: 'Nächstes Ereignis', back10: '10 s zurück', fwd10: '10 s vor',
    play: 'Abspielen', pause: 'Pause', save_frame: 'Standbild speichern',
    no_recording: 'Keine Aufnahme zu diesem Zeitpunkt', clip_unavailable: 'Clip nicht verfügbar', stream_error: 'Stream nicht verfügbar',
    playback_error: 'Aufnahme konnte nicht geladen werden', pb_hint: 'Auf die Zeitleiste tippen, um Aufnahmen abzuspielen',
    ptz: 'PTZ-Steuerung', presets: 'Positionen', zoom_in: 'Heranzoomen', zoom_out: 'Herauszoomen',
    settings: 'Kamera-Einstellungen', stats: 'Statistik', camera_fps: 'Kamera-FPS', detection_fps: 'Erkennungs-FPS',
    process_fps: 'Verarbeitungs-FPS', skipped_fps: 'Übersprungen (FPS)',
    just_now: 'gerade eben', min_ago: 'vor {n} Min.', h_ago: 'vor {n} Std.',
    show_group: 'Gruppe im Raster anzeigen', all: 'Alle', now: 'Jetzt', back: 'Zurück', overview: 'Übersicht',
    mute: 'Ton aus', unmute: 'Ton an', maximize: 'Maximieren', restore: 'Verkleinern', refresh: 'Aktualisieren',
    error_frigate: 'Frigate-Integration nicht erreichbar', fav_added: 'Als Favorit markiert', fav_removed: 'Favorit entfernt',
    motion: 'Bewegung', recording: 'Aufnahme', live_now: 'LIVE', select_camera: 'Kamera wählen',
    camera_count: '{a}/{b} online', open_live: 'Live ansehen', jump_next_rec: 'Zur nächsten Aufnahme springen',
    edit_grid: 'Raster bearbeiten', columns: 'Spalten', rows: 'Zeilen', fill: 'Auffüllen', reset: 'Zurücksetzen', done: 'Fertig',
    empty_slot: '— leer —', pick_camera: 'Kamera oben auswählen', empty_tile: 'Leere Kachel – über „Raster bearbeiten“ belegen', empty_tile_ro: 'Keine Kamera zugewiesen',
    pick_entity: 'Bitte im Karten-Editor eine Frigate-Kamera auswählen.',
    cam_missing: 'Kamera nicht gefunden: {id}',
    remove: 'Entfernen', date: 'Datum', show_all: 'Alle', prev_day: 'Vorheriger Tag', next_day: 'Nächster Tag', no_recording_short: 'Keine Aufnahme',
    tl_hint: 'Blaue Spur: Aufnahmen von {cam} (ausgewählte Kachel). Ziehen zum Spulen, Mausrad zum Zoomen.',
    swipe_hint: 'Wischen für nächste Kamera', no_ptz: 'Keine PTZ-Funktionen', zoom: 'Zoom', service_failed: 'Aktion fehlgeschlagen', save_failed: 'Raster konnte nicht gespeichert werden',
  },
  en: {
    title: 'Surveillance',
    live: 'Live', playback: 'Playback', events: 'Events', cameras: 'Cameras',
    offline: 'Offline', unavailable: 'Unavailable',
    st_recording: 'Recording', st_idle: 'Idle', st_streaming: 'Streaming', st_detect_off: 'Detection off', st_rec_off: 'Recording off',
    sw_detect: 'Object detection', sw_recordings: 'Recording', sw_snapshots: 'Snapshots', sw_motion: 'Motion detection',
    sw_audio: 'Audio detection', sw_improve_contrast: 'Improve contrast', sw_ptz_autotracker: 'PTZ autotracker',
    sw_review_alerts: 'Alerts', sw_review_detections: 'Detections', sw_birdseye: 'Birdseye', sw_enabled: 'Camera enabled',
    sw_object_descriptions: 'Object descriptions', sw_review_descriptions: 'Review descriptions',
    layout: 'Layout', auto: 'Automatic', list: 'List', page: 'Page', patrol: 'Patrol', fullscreen: 'Fullscreen', exit_fullscreen: 'Exit fullscreen',
    toggle_sidebar: 'Camera list', toggle_alerts: 'Event panel',
    drop_here: 'Drag a camera here or pick one from the list',
    no_cameras: 'No Frigate cameras found. Is the Frigate integration installed? You can also list cameras in the card configuration.',
    recent_events: 'Events', no_events: 'No events', load_more: 'Load more', loading: 'Loading …', end_of_list: 'No more events',
    all_cameras: 'All cameras', all_labels: 'All objects', today: 'Today', yesterday: 'Yesterday', d7: 'Last 7 days', d30: 'Last 30 days',
    all_time: 'All time', favorites: 'Favorites',
    clip: 'Clip', snapshot: 'Snapshot', favorite: 'Mark as favorite', unfavorite: 'Remove favorite',
    download_snapshot: 'Download snapshot', download_clip: 'Download clip', open_timeline: 'Open in timeline',
    score: 'Score', zones: 'Zones', duration: 'Duration', ongoing: 'ongoing', camera: 'Camera', start: 'Start', sub_label: 'Recognized as', label: 'Object',
    go_live: 'Live', speed: 'Speed', prev_event: 'Previous event', next_event: 'Next event', back10: 'Back 10 s', fwd10: 'Forward 10 s',
    play: 'Play', pause: 'Pause', save_frame: 'Save still image',
    no_recording: 'No recording at this time', clip_unavailable: 'Clip unavailable', stream_error: 'Stream unavailable',
    playback_error: 'Could not load recording', pb_hint: 'Tap the timeline to play recordings',
    ptz: 'PTZ control', presets: 'Presets', zoom_in: 'Zoom in', zoom_out: 'Zoom out',
    settings: 'Camera settings', stats: 'Statistics', camera_fps: 'Camera FPS', detection_fps: 'Detection FPS',
    process_fps: 'Process FPS', skipped_fps: 'Skipped FPS',
    just_now: 'just now', min_ago: '{n} min ago', h_ago: '{n} h ago',
    show_group: 'Show group in grid', all: 'All', now: 'Now', back: 'Back', overview: 'Overview',
    mute: 'Mute', unmute: 'Unmute', maximize: 'Maximize', restore: 'Restore', refresh: 'Refresh',
    error_frigate: 'Frigate integration not reachable', fav_added: 'Marked as favorite', fav_removed: 'Favorite removed',
    motion: 'Motion', recording: 'Recording', live_now: 'LIVE', select_camera: 'Select camera',
    camera_count: '{a}/{b} online', open_live: 'Watch live', jump_next_rec: 'Jump to next recording',
    edit_grid: 'Edit grid', columns: 'Columns', rows: 'Rows', fill: 'Fill', reset: 'Reset', done: 'Done',
    empty_slot: '— empty —', pick_camera: 'Pick a camera above', empty_tile: 'Empty tile – assign one via “Edit grid”', empty_tile_ro: 'No camera assigned',
    pick_entity: 'Please choose a Frigate camera in the card editor.',
    cam_missing: 'Camera not found: {id}',
    remove: 'Remove', date: 'Date', show_all: 'All', prev_day: 'Previous day', next_day: 'Next day', no_recording_short: 'No recording',
    tl_hint: 'Blue track: recordings of {cam} (selected tile). Drag to scrub, scroll to zoom.',
    swipe_hint: 'Swipe for next camera', no_ptz: 'No PTZ features', zoom: 'Zoom', service_failed: 'Action failed', save_failed: 'Could not save the grid',
  },
};

const LABELS = {
  de: {
    person: 'Person', car: 'Auto', truck: 'LKW', bus: 'Bus', motorcycle: 'Motorrad', bicycle: 'Fahrrad', boat: 'Boot',
    dog: 'Hund', cat: 'Katze', bird: 'Vogel', horse: 'Pferd', sheep: 'Schaf', cow: 'Kuh', bear: 'Bär', deer: 'Reh',
    fox: 'Fuchs', squirrel: 'Eichhörnchen', rabbit: 'Hase', raccoon: 'Waschbär', hedgehog: 'Igel', animal: 'Tier',
    package: 'Paket', face: 'Gesicht', license_plate: 'Kennzeichen', umbrella: 'Schirm', backpack: 'Rucksack',
    handbag: 'Handtasche', suitcase: 'Koffer', speech: 'Sprache', bark: 'Bellen', scream: 'Schreien', yell: 'Rufen',
    fire_alarm: 'Feueralarm', glass: 'Glas', doorbell: 'Türklingel', waste_bin: 'Mülltonne', robot_lawnmower: 'Mähroboter',
  },
  en: {},
};

const LABEL_COLORS = {
  person: '#3d8bff', car: '#f5a524', truck: '#e07b16', bus: '#c9670f', motorcycle: '#b05cff', bicycle: '#8b6cff',
  boat: '#2bb3c0', dog: '#19c38a', cat: '#14b8a6', bird: '#5ad05a', horse: '#9a7b4f', package: '#ff5fa2',
  face: '#ff7ab8', license_plate: '#e6c229', bear: '#a0522d', deer: '#c08a50', fox: '#ff7a3d',
};

/* ------------------------------------------------------------------ */
/*  Icons (eigene, schlanke Strich-Icons)                              */
/* ------------------------------------------------------------------ */
const IC = {
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  dome: '<path d="M3 5.5h18"/><path d="M5 5.5V8a7 7 0 0 0 14 0V5.5"/><circle cx="12" cy="9.5" r="2.4"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10.5l5-3v9l-5-3z"/>',
  history: '<path d="M3 4.5v5.5h5.5"/><path d="M3.6 14.5a8.5 8.5 0 1 0 2-8.6L3 10"/><path d="M12 8v4.2l2.8 1.8"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.6 2H4.4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  cams: '<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>',
  fs: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  fsExit: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  play: '<path d="M7.5 4.8v14.4L19.5 12z" fill="currentColor"/>',
  pause: '<path d="M8 5.5v13M16 5.5v13" stroke-width="3.4"/>',
  prev: '<path d="M6 5.5v13"/><path d="M19 5.5L9.5 12l9.5 6.5z" fill="currentColor"/>',
  next: '<path d="M18 5.5v13"/><path d="M5 5.5l9.5 6.5L5 18.5z" fill="currentColor"/>',
  back10: '<path d="M3 4.5v5.5h5.5"/><path d="M3.6 14.5a8.5 8.5 0 1 0 2-8.6L3 10"/><text x="12.6" y="15.4" text-anchor="middle" font-size="7.2" font-weight="700" fill="currentColor" stroke="none">10</text>',
  fwd10: '<path d="M21 4.5v5.5h-5.5"/><path d="M20.4 14.5a8.5 8.5 0 1 1-2-8.6L21 10"/><text x="11.4" y="15.4" text-anchor="middle" font-size="7.2" font-weight="700" fill="currentColor" stroke="none">10</text>',
  star: '<path d="M12 3.4l2.7 5.5 6 .9-4.4 4.2 1.1 6L12 17.1l-5.4 2.9 1.1-6-4.4-4.2 6-.9z"/>',
  dl: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  up: '<path d="M5 15l7-7 7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  shot: '<path d="M4 8h3.2L9 5.5h6L16.8 8H20v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  refresh: '<path d="M21 4.5v5.5h-5.5"/><path d="M20.4 14.5a8.5 8.5 0 1 1-2-8.6L21 10"/>',
  tune: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
  motion: '<path d="M2.5 12h3.8l2.4-6 4.6 12 2.4-6h5.8"/>',
  volOff: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  volOn: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>',
  shrink: '<path d="M20 4l-6 6M14 5.5V10h4.5M4 20l6-6M10 18.5V14H5.5"/>',
  patrol: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4"/>',
  ptz: '<circle cx="12" cy="12" r="2.8"/><path d="M12 2.6l-2.6 3.1h5.2zM12 21.4l-2.6-3.1h5.2zM2.6 12l3.1-2.6v5.2zM21.4 12l-3.1-2.6v5.2z" fill="currentColor" stroke="none"/>',
  zin: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M7.5 10.5h6M10.5 7.5v6"/>',
  zout: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M7.5 10.5h6"/>',
  panelR: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M15 4.5v15"/>',
  panelL: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M9 4.5v15"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 15.5l-5-5-9 9"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7.5 4v16M16.5 4v16M3 9h4.5M3 15h4.5M16.5 9H21M16.5 15H21"/>',
  more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
  list: '<rect x="4" y="3.5" width="16" height="7.5" rx="1.5"/><rect x="4" y="13" width="16" height="7.5" rx="1.5"/>',
  warn: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.4v.2"/>',
  offline: '<path d="M3 3l18 18"/><path d="M16 12.5v3.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h1.5M10.5 6H14a2 2 0 0 1 2 2v1l5-2.5v9"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>',
  rec: '<circle cx="12" cy="12" r="5.5" fill="currentColor" stroke="none"/>',
  grid: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 12h17M12 3.5v17"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  edit: '<path d="M4 20h4.2L19.5 8.7a2.1 2.1 0 0 0 0-3l-1.2-1.2a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>',
  live: '<circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
};
const icon = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ------------------------------------------------------------------ */
/*  Layouts                                                            */
/* ------------------------------------------------------------------ */
const LAYOUTS = {
  '1': { cols: 1, rows: 1 },
  '2': { cols: 2, rows: 1 },
  '4': { cols: 2, rows: 2 },
  '6': { cols: 3, rows: 3, big: 2 },
  '8': { cols: 4, rows: 4, big: 3 },
  '9': { cols: 3, rows: 3 },
  '13': { cols: 4, rows: 4, big: 2, center: true },
  '16': { cols: 4, rows: 4 },
};
const LAYOUT_ORDER = ['auto', '1', '2', '4', '6', '8', '9', '13', '16'];

/** Berechnet die Zellen (Spalte, Zeile, Spannweite) für ein Layout. */
function layoutCells(def) {
  const { cols, rows } = def;
  const used = Array.from({ length: rows }, () => Array(cols).fill(false));
  const cells = [];
  const occupy = (c, r, s) => { for (let y = r; y < r + s; y++) for (let x = c; x < c + s; x++) used[y][x] = true; };
  if (def.big) {
    const c = def.center ? Math.floor((cols - def.big) / 2) : 0;
    const r = def.center ? Math.floor((rows - def.big) / 2) : 0;
    cells.push({ c, r, s: def.big });
    occupy(c, r, def.big);
  }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!used[r][c]) { cells.push({ c, r, s: 1 }); used[r][c] = true; }
  return cells;
}
for (const k in LAYOUTS) { LAYOUTS[k].cells = layoutCells(LAYOUTS[k]); LAYOUTS[k].slots = LAYOUTS[k].cells.length; }

function autoLayout(n) {
  n = Math.max(1, n);
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const def = { cols, rows };
  def.cells = layoutCells(def).slice(0, n);
  def.slots = n;
  return def;
}

function layoutIcon(def) {
  const pad = 3, size = 18, gap = 1.4;
  const cw = (size - gap * (def.cols - 1)) / def.cols;
  const rh = (size - gap * (def.rows - 1)) / def.rows;
  const rects = def.cells.map(({ c, r, s }) => {
    const x = pad + c * (cw + gap), y = pad + r * (rh + gap);
    const w = cw * s + gap * (s - 1), h = rh * s + gap * (s - 1);
    return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="1"/>`;
  }).join('');
  return `<svg class="i lay" viewBox="0 0 24 24" aria-hidden="true">${rects}</svg>`;
}

/* ------------------------------------------------------------------ */
/*  Hilfsfunktionen                                                    */
/* ------------------------------------------------------------------ */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nowS = () => Date.now() / 1000;
const dayStart = (t) => { const d = new Date(t * 1000); d.setHours(0, 0, 0, 0); return d.getTime() / 1000; };
const addDays = (ds, n) => { const d = new Date(ds * 1000); d.setDate(d.getDate() + n); d.setHours(0, 0, 0, 0); return d.getTime() / 1000; };
const objId = (entityId) => String(entityId).split('.').slice(1).join('.');
const hashHue = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 360; };
const labelColor = (l) => LABEL_COLORS[l] || `hsl(${hashHue(l)} 70% 58%)`;
const isTouch = () => matchMedia('(hover: none)').matches;
const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent) || /iPad|iPhone|iPod/.test(navigator.userAgent);

function evScore(ev) {
  const v = ev?.data?.top_score ?? ev?.top_score ?? ev?.data?.score ?? ev?.score;
  return typeof v === 'number' ? v : null;
}
function evSubLabel(ev) {
  const s = ev?.sub_label;
  if (!s) return '';
  if (Array.isArray(s)) return s[0] || '';
  return String(s);
}
function dateInputValue(t) {
  const d = new Date(t * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

class Fmt {
  constructor(lang) {
    this.lang = lang;
    const mk = (o) => { try { return new Intl.DateTimeFormat(lang, o); } catch (e) { return new Intl.DateTimeFormat('en', o); } };
    this._hms = mk({ hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    this._hm = mk({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    this._day = mk({ weekday: 'short', day: 'numeric', month: 'short' });
    this._dayLong = mk({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    this._dayShort = mk({ weekday: 'short', day: '2-digit', month: '2-digit' });
    this._dm = mk({ day: '2-digit', month: '2-digit' });
  }
  hms(t) { return this._hms.format(new Date(t * 1000)); }
  hm(t) { return this._hm.format(new Date(t * 1000)); }
  day(t) { return this._day.format(new Date(t * 1000)); }
  dayLong(t) { return this._dayLong.format(new Date(t * 1000)); }
  dayShort(t) { return this._dayShort.format(new Date(t * 1000)); }
  dm(t) { return this._dm.format(new Date(t * 1000)); }
  dur(sec) {
    if (sec == null || !isFinite(sec)) return '';
    sec = Math.max(0, Math.round(sec));
    if (sec < 60) return `${sec} s`;
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m < 60) return `${m}:${String(s).padStart(2, '0')} min`;
    const h = Math.floor(m / 60);
    return `${h}:${String(m % 60).padStart(2, '0')} h`;
  }
}

/* Lädt hls.js bei Bedarf (nur für Browser ohne natives HLS). */
let _hlsPromise = null;
function loadHls(url) {
  if (window.Hls) return Promise.resolve(window.Hls);
  if (!url) return Promise.resolve(null);
  if (_hlsPromise) return _hlsPromise;
  _hlsPromise = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = url;
    s.async = true;
    const to = setTimeout(() => resolve(window.Hls || null), 12000);
    s.onload = () => { clearTimeout(to); resolve(window.Hls || null); };
    s.onerror = () => { clearTimeout(to); _hlsPromise = null; resolve(null); };
    document.head.appendChild(s);
  });
  return _hlsPromise;
}

/* Stellt sicher, dass das HA-eigene <ha-camera-stream> geladen ist. */
let _streamPromise = null;
function ensureHaCameraStream(hass, entityId) {
  if (customElements.get('ha-camera-stream')) return Promise.resolve(true);
  if (_streamPromise) return _streamPromise;
  _streamPromise = (async () => {
    try {
      if (window.loadCardHelpers) {
        const helpers = await window.loadCardHelpers();
        const el = await helpers.createCardElement({ type: 'picture-entity', entity: entityId, camera_view: 'live' });
        if (el && hass) el.hass = hass;
      }
    } catch (e) { /* ignore */ }
    const ok = await Promise.race([
      customElements.whenDefined('ha-camera-stream').then(() => true),
      sleep(8000).then(() => false),
    ]);
    if (!ok) _streamPromise = null;
    return ok;
  })();
  return _streamPromise;
}
