/*!
 * Frigate Surveillance Card
 * Vollflächige Überwachungs-Oberfläche für Frigate in Home Assistant:
 * Live-Raster, Zeitleisten-Wiedergabe und Ereignis-Galerie.
 * Lizenz: MIT
 */
(() => {
'use strict';

const VERSION = '2.3.3';
const TAG = 'frigate-surveillance-card';
const LIVE_TAG = 'fsc-live-view';

/* ------------------------------------------------------------------ */
/*  Texte                                                              */
/* ------------------------------------------------------------------ */
const STR = {
  de: {
    title: 'Überwachung',
    live: 'Live', playback: 'Wiedergabe', events: 'Ereignisse', cameras: 'Kameras',
    offline: 'Offline',
    layout: 'Layout', auto: 'Automatisch', list: 'Liste', page: 'Seite', patrol: 'Rundgang', fullscreen: 'Vollbild', exit_fullscreen: 'Vollbild beenden',
    toggle_sidebar: 'Kameraliste', toggle_alerts: 'Ereignisleiste',
    drop_here: 'Kamera hierher ziehen oder in der Liste wählen',
    no_cameras: 'Keine Frigate-Kameras gefunden. Ist die Frigate-Integration installiert? Kameras können auch in der Kartenkonfiguration angegeben werden.',
    recent_events: 'Ereignisse', no_events: 'Keine Ereignisse', load_more: 'Mehr laden', loading: 'Lädt …', end_of_list: 'Keine weiteren Ereignisse',
    all_cameras: 'Alle Kameras', all_labels: 'Alle Objekte', today: 'Heute', yesterday: 'Gestern', zoom_reset: 'Zoom zurücksetzen', d7: 'Letzte 7 Tage', d30: 'Letzte 30 Tage',
    all_time: 'Gesamter Zeitraum', favorites: 'Favoriten',
    clip: 'Clip', snapshot: 'Schnappschuss', favorite: 'Als Favorit markieren', unfavorite: 'Favorit entfernen',
    download_snapshot: 'Schnappschuss laden', download_clip: 'Clip laden', open_timeline: 'In Zeitleiste öffnen',
    score: 'Sicherheit', zones: 'Zonen', duration: 'Dauer', ongoing: 'läuft', camera: 'Kamera', start: 'Beginn', sub_label: 'Erkannt als', label: 'Objekt',
    go_live: 'Live', speed: 'Tempo', prev_event: 'Vorheriges Ereignis', next_event: 'Nächstes Ereignis', back10: '10 s zurück', fwd10: '10 s vor',
    play: 'Abspielen', pause: 'Pause', save_frame: 'Standbild speichern',
    no_recording: 'Keine Aufnahme zu diesem Zeitpunkt', clip_unavailable: 'Clip nicht verfügbar', stream_error: 'Stream nicht verfügbar',
    playback_error: 'Aufnahme konnte nicht geladen werden', pb_hint: 'Auf die Zeitleiste tippen, um Aufnahmen abzuspielen',
    ptz: 'PTZ-Steuerung', presets: 'Positionen', zoom_in: 'Heranzoomen', zoom_out: 'Herauszoomen',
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
    tl_hint: 'Oben: Aufnahmen von {cam} (■ = ausgewählte Kachel, Wechsel über die Kachel). Darunter je Kamera die Ereignisse – lange dünne Linien sind stehende Objekte wie geparkte Autos. Ziehen zum Spulen, Mausrad zum Zoomen.',
    swipe_hint: 'Wischen für nächste Kamera', no_ptz: 'Keine PTZ-Funktionen', zoom: 'Zoom', service_failed: 'Aktion fehlgeschlagen', save_failed: 'Raster konnte nicht gespeichert werden',
  },
  en: {
    title: 'Surveillance',
    live: 'Live', playback: 'Playback', events: 'Events', cameras: 'Cameras',
    offline: 'Offline',
    layout: 'Layout', auto: 'Automatic', list: 'List', page: 'Page', patrol: 'Patrol', fullscreen: 'Fullscreen', exit_fullscreen: 'Exit fullscreen',
    toggle_sidebar: 'Camera list', toggle_alerts: 'Event panel',
    drop_here: 'Drag a camera here or pick one from the list',
    no_cameras: 'No Frigate cameras found. Is the Frigate integration installed? You can also list cameras in the card configuration.',
    recent_events: 'Events', no_events: 'No events', load_more: 'Load more', loading: 'Loading …', end_of_list: 'No more events',
    all_cameras: 'All cameras', all_labels: 'All objects', today: 'Today', yesterday: 'Yesterday', zoom_reset: 'Reset zoom', d7: 'Last 7 days', d30: 'Last 30 days',
    all_time: 'All time', favorites: 'Favorites',
    clip: 'Clip', snapshot: 'Snapshot', favorite: 'Mark as favorite', unfavorite: 'Remove favorite',
    download_snapshot: 'Download snapshot', download_clip: 'Download clip', open_timeline: 'Open in timeline',
    score: 'Score', zones: 'Zones', duration: 'Duration', ongoing: 'ongoing', camera: 'Camera', start: 'Start', sub_label: 'Recognized as', label: 'Object',
    go_live: 'Live', speed: 'Speed', prev_event: 'Previous event', next_event: 'Next event', back10: 'Back 10 s', fwd10: 'Forward 10 s',
    play: 'Play', pause: 'Pause', save_frame: 'Save still image',
    no_recording: 'No recording at this time', clip_unavailable: 'Clip unavailable', stream_error: 'Stream unavailable',
    playback_error: 'Could not load recording', pb_hint: 'Tap the timeline to play recordings',
    ptz: 'PTZ control', presets: 'Presets', zoom_in: 'Zoom in', zoom_out: 'Zoom out',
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
    tl_hint: 'Top: recordings of {cam} (■ = selected tile, change it by clicking a tile). Below, one track of events per camera – long thin lines are stationary objects such as parked cars. Drag to scrub, scroll to zoom.',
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

/* ------------------------------------------------------------------ */
/*  Frigate-/Home-Assistant-API                                        */
/* ------------------------------------------------------------------ */
class FrigateApi {
  constructor(getHass) {
    this._getHass = getHass;
    this._sig = new Map();
    this._pending = new Map();
  }
  get hass() { return this._getHass(); }

  async ws(msg) {
    const r = await this.hass.callWS(msg);
    if (typeof r === 'string') { try { return JSON.parse(r); } catch (e) { return r; } }
    return r;
  }

  url(path) {
    const h = this.hass;
    return h && typeof h.hassUrl === 'function' ? h.hassUrl(path) : path;
  }

  /** Bereits signierte URL aus dem Cache (oder null). */
  signedNow(path) {
    const c = this._sig.get(path);
    return c && c.exp > Date.now() + 120000 ? c.url : null;
  }

  /** Signiert einen HA-Pfad (authSig), damit <img>/<video> ihn ohne Header laden können. */
  sign(path, ttl = 6 * 3600) {
    const cached = this._sig.get(path);
    const now = Date.now();
    if (cached && cached.exp > now + 120000) return Promise.resolve(cached.url);
    if (this._pending.has(path)) return this._pending.get(path);
    const p = this.hass.callWS({ type: 'auth/sign_path', path, expires: ttl }).then((r) => {
      const url = this.url(r.path);
      this._sig.set(path, { url, exp: now + ttl * 1000 });
      this._pending.delete(path);
      if (this._sig.size > 3000) this._sig.clear();
      return url;
    }, (e) => { this._pending.delete(path); throw e; });
    this._pending.set(path, p);
    return p;
  }

  async events(instance, params) {
    const clean = {};
    for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== null) clean[k] = v;
    const r = await this.ws({ type: 'frigate/events/get', instance_id: instance, ...clean });
    return Array.isArray(r) ? r : [];
  }
  async eventsSummary(instance, timezone) {
    const r = await this.ws({ type: 'frigate/events/summary', instance_id: instance, timezone: timezone || 'utc' });
    return Array.isArray(r) ? r : [];
  }
  async recordings(instance, camera, after, before) {
    const r = await this.ws({ type: 'frigate/recordings/get', instance_id: instance, camera, after: Math.floor(after), before: Math.ceil(before) });
    return Array.isArray(r) ? r : [];
  }
  retain(instance, eventId, retain) {
    return this.ws({ type: 'frigate/event/retain', instance_id: instance, event_id: eventId, retain });
  }
  ptzInfo(instance, camera) {
    return this.ws({ type: 'frigate/ptz/info', instance_id: instance, camera });
  }
  subscribeEvents(instance, cb) {
    const conn = this.hass?.connection;
    if (!conn?.subscribeMessage) return Promise.reject(new Error('no connection'));
    return conn.subscribeMessage(cb, { type: 'frigate/events/subscribe', instance_id: instance });
  }

  /* Pfade der Frigate-Integration (Proxy-Views) */
  pThumb(inst, id) { return `/api/frigate/${inst}/thumbnail/${id}`; }
  pSnapshot(inst, id) { return `/api/frigate/${inst}/snapshot/${id}`; }
  pClipMp4(inst, cam, s, e) { return `/api/frigate/${inst}/recording/${cam}/start/${Math.floor(s)}/end/${Math.ceil(e)}`; }
  pVodRange(inst, cam, s, e) { return `/api/frigate/${inst}/vod/${cam}/start/${Math.floor(s)}/end/${Math.ceil(e)}/index.m3u8`; }
  pVodEvent(inst, id) { return `/api/frigate/${inst}/vod/event/${id}/index.m3u8`; }
  pMse(inst, stream) { return `/api/frigate/${inst}/mse/api/ws?src=${encodeURIComponent(stream)}`; }
}

/* ------------------------------------------------------------------ */
/*  Kameramodell                                                       */
/* ------------------------------------------------------------------ */
function isFrigateCamera(hass, id) {
  if (!id.startsWith('camera.')) return false;
  const reg = hass.entities?.[id];
  if (reg && reg.platform) return reg.platform === 'frigate';
  const a = hass.states[id]?.attributes || {};
  return 'camera_name' in a && 'client_id' in a;
}

function relatedEntities(hass, camId) {
  const reg = hass.entities;
  const devId = reg?.[camId]?.device_id;
  const prefix = objId(camId) + '_';
  const out = [];
  for (const id of Object.keys(hass.states)) {
    if (id === camId) continue;
    const dom = id.split('.')[0];
    if (dom !== 'switch' && dom !== 'binary_sensor') continue;
    if (devId) {
      if (reg[id]?.device_id !== devId) continue;
    } else if (!objId(id).startsWith(prefix)) continue;
    out.push(id);
  }
  return out;
}

/** Leitet aus einer Entity-ID den Schlüssel relativ zur Kamera ab, z. B. "detect" oder "person". */
function entityKey(entityId, camObj, suffix) {
  let o = objId(entityId);
  if (suffix && o.endsWith(suffix)) o = o.slice(0, -suffix.length);
  if (o.startsWith(camObj + '_')) return o.slice(camObj.length + 1);
  return o.split('_').slice(-1)[0];
}

function buildCamera(hass, conf, defaults, t) {
  const id = conf.entity;
  const st = hass.states[id];
  const attrs = st?.attributes || {};
  const camObj = objId(id);
  // Kameraname in Frigate und Frigate-Server liefert die Frigate-Integration selbst mit
  const frigate = attrs.camera_name || camObj;
  const inst = attrs.client_id && attrs.client_id !== 'None' ? attrs.client_id : 'frigate';
  const cam = {
    id,
    name: conf.name || attrs.friendly_name || frigate,
    frigate,
    instance: inst,
    provider: conf.live_provider || defaults.live_provider || 'auto',
    stream: conf.go2rtc_stream || frigate,
    swRec: null,
    motion: null,
    occupancy: [],
    ptz: undefined,
  };
  const related = relatedEntities(hass, id);
  for (const eid of related) {
    const dom = eid.split('.')[0];
    const o = objId(eid);
    if (dom === 'switch') {
      // Nur der Aufnahme-Schalter zählt (REC-Anzeige); die übrigen Frigate-Schalter bleiben in Frigate
      if ((hass.entities?.[eid]?.translation_key || entityKey(eid, camObj)) === 'recordings') cam.swRec = eid;
    } else if (dom === 'binary_sensor') {
      if (o.endsWith('_motion')) cam.motion = eid;
      else if (o.endsWith('_occupancy')) {
        const label = entityKey(eid, camObj, '_occupancy');
        if (label === 'all') continue;
        const countId = `sensor.${o.slice(0, -'_occupancy'.length)}_count`;
        cam.occupancy.push({ id: eid, label, count: hass.states[countId] ? countId : null });
      }
    }
  }
  return cam;
}

/** Aktueller Zustand einer Kamera: offline, Aufnahme, Bewegung, erkannte Objekte. */
function cameraStatus(hass, cam) {
  const so = hass.states[cam.id];
  const offline = !so || so.state === 'unavailable';
  // Schalter, die „nicht verfügbar“ sind (z. B. ohne MQTT-Verbindung), sagen nichts aus
  const sw = (id) => { const v = id ? hass.states[id]?.state : null; return v === 'on' || v === 'off' ? v === 'on' : null; };
  const rec = sw(cam.swRec) ?? so?.state === 'recording';
  const motion = cam.motion ? hass.states[cam.motion]?.state === 'on' : false;
  const objects = [];
  for (const o of cam.occupancy) {
    if (hass.states[o.id]?.state !== 'on') continue;
    const n = o.count ? parseInt(hass.states[o.count]?.state, 10) : 1;
    objects.push({ label: o.label, n: isFinite(n) && n > 0 ? n : 1 });
  }
  return { offline, rec, motion, objects };
}


/* ------------------------------------------------------------------ */
/*  MSE-Player (go2rtc über den Frigate-Integrations-Proxy)            */
/* ------------------------------------------------------------------ */
const MSE_CODECS = ['avc1.640029', 'avc1.64002A', 'avc1.640033', 'hvc1.1.6.L153.B0', 'mp4a.40.2', 'mp4a.40.5', 'flac', 'opus'];

class MsePlayer {
  constructor(video, getWsUrl, onState) {
    this.video = video;
    this.getWsUrl = getWsUrl;
    this.onState = onState || (() => {});
    this.closed = false;
    this.retries = 0;
  }
  static supported() { return !!(window.ManagedMediaSource || window.MediaSource); }

  async start() {
    this.closed = false;
    const MS = window.ManagedMediaSource || window.MediaSource;
    if (!MS) throw new Error('MSE not supported');
    const url = await this.getWsUrl();
    if (this.closed) return;
    const ms = new MS();
    this.ms = ms;
    const v = this.video;
    if (window.ManagedMediaSource && MS === window.ManagedMediaSource) {
      v.disableRemotePlayback = true;
      v.srcObject = ms;
    } else {
      v.srcObject = null;
      v.src = URL.createObjectURL(ms);
    }
    await new Promise((res) => ms.addEventListener('sourceopen', res, { once: true }));
    if (this.closed) return;
    const codecs = MSE_CODECS.filter((c) => MS.isTypeSupported(`video/mp4; codecs="${c}"`)).join();
    const ws = new WebSocket(url);
    ws.binaryType = 'arraybuffer';
    this.ws = ws;
    let sb = null;
    const buf = new Uint8Array(4 * 1024 * 1024);
    let bufLen = 0;
    ws.onopen = () => ws.send(JSON.stringify({ type: 'mse', value: codecs }));
    ws.onmessage = (ev) => {
      if (typeof ev.data === 'string') {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }
        if (msg.type === 'mse' && !sb) {
          try {
            sb = ms.addSourceBuffer(msg.value);
            sb.mode = 'segments';
            sb.addEventListener('updateend', () => {
              if (sb.updating) return;
              try {
                if (bufLen > 0) {
                  const data = buf.slice(0, bufLen);
                  bufLen = 0;
                  sb.appendBuffer(data);
                } else if (sb.buffered.length) {
                  const end = sb.buffered.end(sb.buffered.length - 1);
                  const start = sb.buffered.start(0);
                  if (end - start > 20) sb.remove(start, end - 10);
                  if (end - v.currentTime > 2.5) v.currentTime = end - 0.4;
                }
              } catch (e) { /* ignore */ }
            });
          } catch (e) { this._fail(e); }
        } else if (msg.type === 'error') {
          this._fail(new Error(msg.value));
        }
      } else if (sb) {
        const data = ev.data;
        if (sb.updating || bufLen > 0) {
          const b = new Uint8Array(data);
          if (bufLen + b.byteLength <= buf.length) { buf.set(b, bufLen); bufLen += b.byteLength; }
        } else {
          try { sb.appendBuffer(data); } catch (e) { /* ignore */ }
        }
      }
    };
    ws.onclose = () => {
      if (this.closed) return;
      this.onState('closed');
      this._reconnect();
    };
    v.play().catch(() => {});
  }
  _fail(e) {
    this.onState('error', e);
  }
  _reconnect() {
    if (this.closed) return;
    this.retries++;
    if (this.retries > 6) { this.onState('error', new Error('reconnect failed')); return; }
    clearTimeout(this._rt);
    this._rt = setTimeout(() => { this._teardown(); this.start().catch((e) => this._fail(e)); }, Math.min(15000, 1000 * 2 ** this.retries));
  }
  _teardown() {
    try { this.ws && (this.ws.onclose = null, this.ws.close()); } catch (e) { /* ignore */ }
    this.ws = null;
    try { if (this.video.src && this.video.src.startsWith('blob:')) URL.revokeObjectURL(this.video.src); } catch (e) { /* ignore */ }
    this.video.removeAttribute('src');
    this.video.srcObject = null;
  }
  stop() {
    this.closed = true;
    clearTimeout(this._rt);
    this._teardown();
  }
}

/* ------------------------------------------------------------------ */
/*  Live-Ansicht einer Kamera                                          */
/* ------------------------------------------------------------------ */
class FscLiveView extends HTMLElement {
  constructor() {
    super();
    this._mode = 'snapshot';
    this._active = true;
    this._visible = true;
    this._muted = true;
  }

  /* Kind-Elemente erst nach der Konstruktion anlegen (Custom-Element-Regel). */
  _ensureDom() {
    if (this._poster) return;
    this.innerHTML = `<img class="lv-poster" alt="" draggable="false"><div class="lv-stream"></div><div class="lv-msg"></div><div class="lv-spin"></div>`;
    this._poster = this.querySelector('.lv-poster');
    this._streamBox = this.querySelector('.lv-stream');
    this._msg = this.querySelector('.lv-msg');
  }

  setup(card, cam) {
    this._ensureDom();
    this._card = card;
    this.cam = cam;
    this.dataset.cam = cam.id;
  }

  set hass(h) {
    this._hass = h;
    const so = h?.states?.[this.cam?.id];
    if (so === this._so) return;
    const wasOff = this._offline;
    this._so = so;
    this._offline = !so || so.state === 'unavailable';
    if (this._haStream) {
      this._haStream.stateObj = so;
      this._haStream.hass = h;
    }
    if (wasOff !== this._offline) this._apply();
  }

  get mode() { return this._mode; }
  setMode(mode) {
    if (mode === this._mode) return;
    this._mode = mode;
    this._apply();
  }
  setActive(a) {
    if (a === this._active) return;
    this._active = a;
    this._apply();
  }
  setMuted(m) {
    this._muted = m;
    if (this._haStream) this._haStream.muted = m;
    if (this._video) this._video.muted = m;
  }
  get muted() { return this._muted; }

  connectedCallback() {
    this._ensureDom();
    clearTimeout(this._stopT);
    if (!this._io && 'IntersectionObserver' in window) {
      this._io = new IntersectionObserver((ents) => {
        const vis = ents.some((e) => e.isIntersecting);
        clearTimeout(this._visT);
        if (vis) { if (!this._visible) { this._visible = true; this._apply(); } }
        else this._visT = setTimeout(() => { this._visible = false; this._apply(); }, 4000);
      });
      this._io.observe(this);
    }
    this._apply();
  }
  disconnectedCallback() {
    clearTimeout(this._stopT);
    this._stopT = setTimeout(() => {
      if (this.isConnected) return;
      this._io?.disconnect();
      this._io = null;
      this._stopStream();
      this._stopPoll();
    }, 1500);
  }

  _wantStream() {
    return this._mode === 'live' && this._active && this._visible && !this._offline && document.visibilityState !== 'hidden';
  }

  _apply() {
    if (!this.isConnected || !this.cam) return;
    this.classList.toggle('offline', !!this._offline);
    if (this._offline) {
      this._stopStream();
      this._stopPoll();
      this._setMsg(icon('offline') + `<span>${esc(this._card.t('offline'))}</span>`);
      return;
    }
    this._setMsg('');
    if (this._wantStream()) {
      this._stopPoll();
      if (!this._posterOk) this._refreshPoster();
      this._startStream();
    } else {
      this._stopStream();
      if (this._active && this._visible) this._startPoll();
      else this._stopPoll();
    }
  }

  _setMsg(html) {
    this._msg.innerHTML = html;
    this.classList.toggle('has-msg', !!html);
  }

  /* --- Schnappschuss-Modus --- */
  _startPoll() {
    if (this._pollT) return;
    const loop = () => {
      this._refreshPoster();
      const iv = Math.max(1, Number(this._card?._config?.snapshot_interval) || 3) * 1000;
      this._pollT = setTimeout(loop, document.visibilityState === 'hidden' ? iv * 4 : iv);
    };
    loop();
  }
  _stopPoll() { clearTimeout(this._pollT); this._pollT = null; }

  _refreshPoster() {
    const so = this._hass?.states?.[this.cam.id];
    const pic = so?.attributes?.entity_picture;
    if (!pic || this._loadingPoster) return;
    const w = clamp(Math.ceil(((this.clientWidth || 480) * (window.devicePixelRatio || 1)) / 160) * 160, 160, 1920);
    const url = this._card.api.url(`${pic}${pic.includes('?') ? '&' : '?'}width=${w}&_t=${Date.now()}`);
    const img = new Image();
    this._loadingPoster = true;
    img.onload = () => {
      this._loadingPoster = false;
      this._poster.src = url;
      this._posterOk = true;
      this.classList.add('has-poster');
    };
    img.onerror = () => { this._loadingPoster = false; };
    img.src = url;
  }

  /* --- Live-Stream --- */
  async _startStream() {
    if (this._streaming) return;
    this._streaming = true;
    this.classList.remove('playing');
    this.classList.add('loading');
    const token = (this._streamToken = (this._streamToken || 0) + 1);
    let provider = this.cam.provider;
    if (provider === 'mse' && !MsePlayer.supported()) provider = 'auto';
    if (provider === 'snapshot') {
      this.classList.remove('loading');
      this._streaming = false;
      this._startPoll();
      return;
    }
    if (provider === 'mse') {
      try {
        const v = document.createElement('video');
        v.muted = this._muted;
        v.autoplay = true;
        v.playsInline = true;
        v.setAttribute('playsinline', '');
        v.className = 'lv-video';
        v.style.objectFit = this._card._config.fit;
        v.addEventListener('playing', () => { this.classList.remove('loading'); this.classList.add('playing'); });
        this._streamBox.replaceChildren(v);
        this._video = v;
        this._mse = new MsePlayer(v, () => this._card.api.sign(this._card.api.pMse(this.cam.instance, this.cam.stream), 3600).then((u) => {
          const abs = new URL(u, location.href);
          abs.protocol = abs.protocol === 'https:' ? 'wss:' : 'ws:';
          return abs.toString();
        }), (state) => {
          if (state === 'error' && token === this._streamToken) {
            this._stopStream();
            this.cam.provider = 'auto';
            this._apply();
          }
        });
        await this._mse.start();
        // Kommt trotz Verbindung kein Bild, auf den HA-Player umschalten
        clearTimeout(this._mseWatch);
        this._mseWatch = setTimeout(() => {
          if (token !== this._streamToken || this.classList.contains('playing')) return;
          this._stopStream();
          this.cam.provider = 'auto';
          this._apply();
        }, 12000);
        return;
      } catch (e) {
        if (token !== this._streamToken) return;
        this._stopStream();
        this.cam.provider = 'auto';
        return this._startStream();
      }
    }
    // HA-eigener Player (WebRTC / HLS / MJPEG – je nach Kamera)
    const ok = await ensureHaCameraStream(this._hass, this.cam.id);
    if (token !== this._streamToken || !this._streaming) return;
    if (!ok) {
      this.classList.remove('loading');
      this._streaming = false;
      this._startPoll();
      return;
    }
    const el = document.createElement('ha-camera-stream');
    el.hass = this._hass;
    el.stateObj = this._hass.states[this.cam.id];
    el.muted = this._muted;
    el.controls = false;
    el.allowExoPlayer = false;
    el.fitMode = this._card._config.fit;
    el.setAttribute('muted', '');
    el.className = 'lv-ha';
    this._streamBox.replaceChildren(el);
    this._haStream = el;
    // ha-camera-stream meldet kein "playing" verlässlich – Spinner nach kurzer Zeit entfernen
    setTimeout(() => { if (token === this._streamToken) { this.classList.remove('loading'); this.classList.add('playing'); } }, 2500);
  }

  _stopStream() {
    this._streamToken = (this._streamToken || 0) + 1;
    this._streaming = false;
    this.classList.remove('loading', 'playing');
    if (this._mse) { this._mse.stop(); this._mse = null; }
    this._video = null;
    this._haStream = null;
    this._streamBox.replaceChildren();
  }

  /** Element mit dem gerade sichtbaren Bild (als Standbild beim Umschalten auf Aufnahmen). */
  frameEl() {
    const ok = (el) => el && ((el.videoWidth && el.readyState >= 2) || (el.naturalWidth && el.complete));
    const hs = this._haStream?.shadowRoot;
    const player = hs?.querySelector('ha-hls-player, ha-web-rtc-player');
    return [this._video, player?.shadowRoot?.querySelector('video'), hs?.querySelector('img'), this._poster].find(ok) || null;
  }

  /** Aktuelles Bild als Blob-URL (für Download). */
  snapshotUrl() {
    const pic = this._hass?.states?.[this.cam.id]?.attributes?.entity_picture;
    return pic ? this._card.api.url(`${pic}${pic.includes('?') ? '&' : '?'}_t=${Date.now()}`) : null;
  }
}
if (!customElements.get(LIVE_TAG)) customElements.define(LIVE_TAG, FscLiveView);

/* ------------------------------------------------------------------ */
/*  Aufnahme-Player (HLS über hls.js/nativ, MP4 als Rückfallebene)     */
/* ------------------------------------------------------------------ */
class RecPlayer {
  /** hlsOpts: zusätzliche hls.js-Einstellungen (z. B. kleiner Puffer für die Vorschau) */
  constructor(video, card, hlsOpts) {
    this.video = video;
    this.card = card;
    this.hlsOpts = hlsOpts || {};
    this.hls = null;
    this.token = 0;
  }

  /** sources: [{kind:'hls'|'mp4', path}], offset: Sekunden ab Quellbeginn */
  async load(sources, offset = 0) {
    const token = ++this.token;
    let lastErr = null;
    for (const src of sources) {
      try {
        await this._try(src, src.offset ?? offset, token);
        if (token !== this.token) return null;
        return src;
      } catch (e) {
        lastErr = e;
        if (token !== this.token) return null;
      }
    }
    throw lastErr || new Error('no source');
  }

  async _try(src, offset, token) {
    this._destroyHls();
    const url = await this.card.api.sign(src.path);
    if (token !== this.token) return;
    const v = this.video;
    if (src.kind === 'hls') {
      const native = !!v.canPlayType('application/vnd.apple.mpegurl');
      if (native && isSafari()) return this._native(url, offset, token);
      const Hls = await loadHls(this.card._config.hls_js_url);
      if (token !== this.token) return;
      if (Hls && Hls.isSupported()) return this._hlsjs(Hls, url, offset, token);
      if (native) return this._native(url, offset, token);
      throw new Error('HLS not supported');
    }
    return this._native(url, offset, token);
  }

  _native(url, offset, token) {
    const v = this.video;
    return new Promise((resolve, reject) => {
      const cleanup = () => { v.removeEventListener('loadedmetadata', ok); v.removeEventListener('error', bad); clearTimeout(to); };
      const ok = () => {
        cleanup();
        if (token !== this.token) return resolve();
        try { if (offset > 0) v.currentTime = offset; } catch (e) { /* ignore */ }
        resolve();
      };
      const bad = () => { cleanup(); reject(new Error('media error')); };
      const to = setTimeout(() => { cleanup(); reject(new Error('timeout')); }, 45000);
      v.addEventListener('loadedmetadata', ok);
      v.addEventListener('error', bad);
      v.src = url;
      v.load();
    });
  }

  _hlsjs(Hls, url, offset, token) {
    const v = this.video;
    return new Promise((resolve, reject) => {
      const hls = new Hls({ startPosition: offset, maxBufferLength: 30, backBufferLength: 60, enableWorker: true, ...this.hlsOpts });
      this.hls = hls;
      let ready = false;
      const to = setTimeout(() => { if (!ready) { reject(new Error('timeout')); this._destroyHls(); } }, 45000);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { ready = true; clearTimeout(to); resolve(); });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (!data.fatal) return;
        if (!ready) { clearTimeout(to); reject(new Error(data.details)); this._destroyHls(); return; }
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
        else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
        else { this._destroyHls(); v.dispatchEvent(new Event('error')); }
      });
      hls.loadSource(url);
      hls.attachMedia(v);
      if (token !== this.token) this._destroyHls();
    });
  }

  _destroyHls() {
    if (this.hls) { try { this.hls.destroy(); } catch (e) { /* ignore */ } this.hls = null; }
  }

  stop() {
    this.token++;
    this._destroyHls();
    const v = this.video;
    try { v.pause(); } catch (e) { /* ignore */ }
    v.removeAttribute('src');
    try { v.load(); } catch (e) { /* ignore */ }
  }
}

/* ------------------------------------------------------------------ */
/*  Clip-Player mit eigener Abspielleiste                              */
/*  Frigate liefert Clips oft als Datenstrom ohne bekannte Länge –     */
/*  die Browser-Leiste ist dann unbrauchbar. Diese Leiste kennt die    */
/*  Länge aus den Ereignisdaten, zeigt die Uhrzeit und kann auch in    */
/*  nicht spulbaren Strömen springen (lädt ab der Zielzeit neu).       */
/* ------------------------------------------------------------------ */
const CLIP_CSS = `
.cp-host { position: absolute; inset: 0; background: #000; overflow: hidden; }
.cp-host > video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #000; cursor: pointer; }
.cp-bar {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 4; display: flex; align-items: center; gap: 4px; padding: 4px 8px;
  background: rgba(14,16,20,.86); backdrop-filter: blur(6px); color: #fff; font-size: 12px; transition: opacity .25s;
  font-family: inherit; user-select: none; -webkit-user-select: none;
}
.cp-host.cp-idle.cp-playing:not(.cp-docked) .cp-bar { opacity: 0; }
.cp-host.cp-idle.cp-playing:not(.cp-docked) { cursor: none; }
/* Leiste fest unter dem Video (Ereignis-Fenster) */
.cp-host.cp-docked { display: flex; flex-direction: column; }
.cp-host.cp-docked > video { position: relative; inset: auto; flex: 1; min-height: 0; height: auto; }
.cp-host.cp-docked > .cp-bar { position: relative; flex: none; background: #111418; border-top: 1px solid rgba(255,255,255,.08); padding: 6px 10px; }
.cp-btn { width: 32px; height: 32px; border: 0; border-radius: 8px; background: none; color: #fff; display: grid; place-items: center; cursor: pointer; flex: none; padding: 0; }
.cp-btn:hover { background: rgba(255,255,255,.16); }
.cp-btn .i { width: 18px; height: 18px; display: block; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.cp-track { position: relative; flex: 1; height: 26px; cursor: pointer; touch-action: none; min-width: 50px; margin: 0 6px; }
.cp-rail, .cp-buf, .cp-fill { position: absolute; top: 11px; height: 4px; border-radius: 2px; }
.cp-rail { left: 0; right: 0; background: rgba(255,255,255,.22); }
.cp-buf { left: 0; background: rgba(255,255,255,.3); }
.cp-mark { position: absolute; top: 8px; height: 10px; border-radius: 3px; background: rgba(255,169,64,.45); }
.cp-fill { left: 0; background: var(--fsc-accent, #2b8cff); }
.cp-knob { position: absolute; top: 6px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.6); }
.cp-tip { position: absolute; bottom: 26px; transform: translateX(-50%); background: rgba(20,22,26,.94); padding: 2px 7px; border-radius: 5px;
  white-space: nowrap; display: none; font-variant-numeric: tabular-nums; pointer-events: none; }
.cp-track:hover .cp-tip, .cp-track.drag .cp-tip { display: block; }
.cp-time { font-variant-numeric: tabular-nums; white-space: nowrap; display: flex; gap: 6px; align-items: baseline; }
.cp-time b { font-weight: 600; font-size: 13px; }
.cp-time span { opacity: .75; }
.cp-rate { border: 0; background: rgba(255,255,255,.14); color: #fff; border-radius: 7px; height: 26px; min-width: 38px; padding: 0 6px; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; flex: none; }
.cp-rate:hover { background: rgba(255,255,255,.24); }
.cp-bar.narrow .cp-wide, .cp-bar.tiny .cp-mid { display: none; }
.cp-spin { position: absolute; left: 50%; top: 50%; width: 30px; height: 30px; margin: -15px; border-radius: 50%; border: 3px solid rgba(255,255,255,.2);
  border-top-color: #fff; animation: cpspin .8s linear infinite; display: none; z-index: 3; }
.cp-host.cp-loading .cp-spin { display: block; }
@keyframes cpspin { to { transform: rotate(360deg); } }
.cp-host:fullscreen { background: #000; }
`;

const CLIP_RATES = [1, 2, 4, 0.5];

class ClipPlayer {
  /**
   * host: leeres, positioniertes Element. card: Karte (api, _fmt, t, _config).
   * opts: { start, end, markS, markE, sourcesFor(from) => sources, muted, onEnded, onError }
   */
  constructor(host, card, opts) {
    this.host = host;
    this.card = card;
    this.o = opts;
    this.start = opts.start;
    this.end = Math.max(opts.start + 1, opts.end);
    this.total = this.end - this.start;
    this.base = this.start;
    this.rate = 1;
    host.classList.add('cp-host', 'cp-loading');
    if (opts.docked) host.classList.add('cp-docked');
    const v = document.createElement('video');
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.autoplay = true;
    v.muted = !!opts.muted;
    this.video = v;
    const t = (k) => card.t(k);
    const bar = document.createElement('div');
    bar.className = 'cp-bar';
    bar.innerHTML = `
      <button class="cp-btn" data-cp="play" title="${esc(t('play'))}"></button>
      <button class="cp-btn cp-mid" data-cp="back" title="${esc(t('back10'))}">${icon('back10')}</button>
      <button class="cp-btn cp-mid" data-cp="fwd" title="${esc(t('fwd10'))}">${icon('fwd10')}</button>
      <div class="cp-time"><b class="cp-clock"></b><span class="cp-rel cp-wide"></span></div>
      <div class="cp-track"><div class="cp-rail"></div><div class="cp-buf"></div><div class="cp-mark"></div><div class="cp-fill"></div><div class="cp-knob"></div><div class="cp-tip"></div></div>
      <button class="cp-rate cp-wide" data-cp="rate" title="${esc(t('speed'))}">1×</button>
      <button class="cp-btn" data-cp="mute"></button>
      <button class="cp-btn" data-cp="fs" title="${esc(t('fullscreen'))}">${icon('fs')}</button>`;
    this.bar = bar;
    const spin = document.createElement('div');
    spin.className = 'cp-spin';
    host.append(v, spin, bar);
    this.player = new RecPlayer(v, card);
    this._q = (s) => bar.querySelector(s);

    // Markierung des eigentlichen Ereignisses
    const mark = this._q('.cp-mark');
    if (opts.markS != null) {
      const a = clamp((opts.markS - this.start) / this.total, 0, 1);
      const b = clamp(((opts.markE ?? this.end) - this.start) / this.total, 0, 1);
      mark.style.left = `${a * 100}%`;
      mark.style.width = `${Math.max(0.5, (b - a) * 100)}%`;
    } else mark.hidden = true;

    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cp]');
      if (!b) return;
      e.stopPropagation();
      const a = b.dataset.cp;
      if (a === 'play') this.toggle();
      else if (a === 'back') this.skip(-10);
      else if (a === 'fwd') this.skip(10);
      else if (a === 'rate') this._nextRate();
      else if (a === 'mute') { v.muted = !v.muted; this._ui(); }
      else if (a === 'fs') this._fullscreen();
    });
    v.addEventListener('click', (e) => { e.stopPropagation(); this.toggle(); });
    for (const ev of ['play', 'pause', 'timeupdate', 'progress', 'volumechange', 'ratechange']) v.addEventListener(ev, () => this._ui());
    v.addEventListener('waiting', () => host.classList.add('cp-loading'));
    v.addEventListener('playing', () => host.classList.remove('cp-loading'));
    v.addEventListener('canplay', () => host.classList.remove('cp-loading'));
    v.addEventListener('ended', () => { this._ui(); opts.onEnded?.(); });
    this._bindTrack();
    this._bindIdle();
    this._ro = new ResizeObserver(() => { const w = host.clientWidth; bar.classList.toggle('narrow', w < 470); bar.classList.toggle('tiny', w < 330); });
    this._ro.observe(host);
    this._onFs = () => { this._q('[data-cp="fs"]').innerHTML = icon(document.fullscreenElement === host ? 'fsExit' : 'fs'); };
    document.addEventListener('fullscreenchange', this._onFs);
    this._ui();
  }

  get pos() { return this.base + (this.video.currentTime || 0); }

  /** Lädt den Clip ab Wanduhrzeit `from`. */
  async load(from = this.start) {
    // Die Adressen von Frigate kennen nur ganze Sekunden
    from = Math.floor(clamp(from, this.start, this.end - 0.5));
    this.base = from;
    this._seekTok = (this._seekTok || 0) + 1;
    this.host.classList.add('cp-loading');
    const used = await this.player.load(this.o.sourcesFor(from), 0);
    if (!used) return null;
    this.host.classList.remove('cp-loading');
    this.video.playbackRate = this.rate;
    if (!this.userPaused) this.video.play().catch(() => {});
    this._ui();
    return used;
  }

  /*
   * Springen: Nur wenn die Quelle wirklich spulbar ist (z. B. HLS), wird direkt gesprungen.
   * Frigate-Clips kommen oft als Datenstrom – dort ignoriert der Browser das Springen, auch
   * innerhalb des schon geladenen Teils. Dann wird der Clip ab der Zielzeit neu geladen.
   */
  seek(t) {
    t = clamp(t, this.start, this.end - 0.2);
    const rel = t - this.base;
    const v = this.video;
    if (rel >= 0 && isFinite(v.duration) && this._covers(v.seekable, rel, true)) {
      const tok = this._seekTok = (this._seekTok || 0) + 1;
      try { v.currentTime = rel; } catch (e) { this._reload(t); return; }
      this._ui();
      // Prüfen, ob der Sprung geklappt hat – sonst neu laden
      const check = (late) => {
        if (tok !== this._seekTok || !this.video.isConnected) return;
        if (v.seeking) { if (late) this._reload(t); else setTimeout(() => check(true), 3000); return; }
        const expected = rel + (v.paused ? 0 : 1.5 * this.rate);
        if (!late && Math.abs(v.currentTime - expected) > 2.5) this._reload(t);
      };
      setTimeout(() => check(false), 1500);
      return;
    }
    this._reload(t);
  }
  _reload(t) {
    this.load(t).catch(() => { this.host.classList.remove('cp-loading'); this.o.onError?.(); });
  }
  skip(d) { this.seek(this.pos + d); }
  toggle() {
    const v = this.video;
    if (v.paused || v.ended) {
      this.userPaused = false;
      if (v.ended) { this.seek(this.start); return; }
      v.play().catch(() => {});
    } else { this.userPaused = true; v.pause(); }
  }

  _covers(ranges, x, needFinite) {
    for (let i = 0; i < ranges.length; i++) {
      const s = ranges.start(i), e = ranges.end(i);
      if (needFinite && !isFinite(e)) continue;
      if (x >= s && x <= e) return true;
    }
    return false;
  }

  _nextRate() {
    this.rate = CLIP_RATES[(CLIP_RATES.indexOf(this.rate) + 1) % CLIP_RATES.length];
    this.video.playbackRate = this.rate;
    this._q('[data-cp="rate"]').textContent = `${String(this.rate).replace('.', ',')}×`;
  }

  _fullscreen() {
    if (document.fullscreenElement === this.host) document.exitFullscreen?.();
    else this.host.requestFullscreen?.().catch(() => {});
  }

  _fmtRel(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  _ui() {
    if (this._uiRaf) return;
    this._uiRaf = requestAnimationFrame(() => {
      this._uiRaf = null;
      const v = this.video;
      const pos = clamp(this.pos, this.start, this.end);
      const f = (pos - this.start) / this.total;
      if (!this._dragging) {
        this._q('.cp-fill').style.width = `${f * 100}%`;
        this._q('.cp-knob').style.left = `${f * 100}%`;
      }
      let bufEnd = 0;
      for (let i = 0; i < v.buffered.length; i++) bufEnd = Math.max(bufEnd, v.buffered.end(i));
      this._q('.cp-buf').style.width = `${clamp((this.base + bufEnd - this.start) / this.total, 0, 1) * 100}%`;
      const fmt = this.card._fmt;
      this._q('.cp-clock').textContent = fmt ? fmt.hms(pos) : this._fmtRel(pos - this.start);
      this._q('.cp-rel').textContent = `${this._fmtRel(pos - this.start)} / ${this._fmtRel(this.total)}`;
      const playing = !v.paused && !v.ended;
      this.host.classList.toggle('cp-playing', playing);
      const pb = this._q('[data-cp="play"]');
      pb.innerHTML = icon(playing ? 'pause' : 'play');
      pb.title = this.card.t(playing ? 'pause' : 'play');
      const mb = this._q('[data-cp="mute"]');
      mb.innerHTML = icon(v.muted ? 'volOff' : 'volOn');
      mb.title = this.card.t(v.muted ? 'unmute' : 'mute');
    });
  }

  _bindTrack() {
    const tr = this._q('.cp-track');
    const tip = this._q('.cp-tip');
    const timeAt = (e) => {
      const r = tr.getBoundingClientRect();
      const f = clamp((e.clientX - r.left) / r.width, 0, 1);
      return { f, t: this.start + f * this.total };
    };
    const showTip = (e) => {
      const { f, t } = timeAt(e);
      tip.style.left = `${f * 100}%`;
      tip.textContent = this.card._fmt ? this.card._fmt.hms(t) : this._fmtRel(t - this.start);
      return { f, t };
    };
    tr.addEventListener('pointermove', (e) => {
      const { f } = showTip(e);
      if (this._dragging) {
        this._q('.cp-fill').style.width = `${f * 100}%`;
        this._q('.cp-knob').style.left = `${f * 100}%`;
      }
    });
    tr.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      try { tr.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      this._dragging = true;
      tr.classList.add('drag');
      const { f } = showTip(e);
      this._q('.cp-fill').style.width = `${f * 100}%`;
      this._q('.cp-knob').style.left = `${f * 100}%`;
    });
    const end = (e) => {
      if (!this._dragging) return;
      this._dragging = false;
      tr.classList.remove('drag');
      if (e.type === 'pointerup') this.seek(timeAt(e).t);
      this._ui();
    };
    tr.addEventListener('pointerup', end);
    tr.addEventListener('pointercancel', end);
    tr.addEventListener('click', (e) => e.stopPropagation());
  }

  _bindIdle() {
    const wake = () => {
      this.host.classList.remove('cp-idle');
      clearTimeout(this._idleT);
      this._idleT = setTimeout(() => this.host.classList.add('cp-idle'), 2500);
    };
    this._wake = wake;
    this.host.addEventListener('pointermove', wake);
    this.host.addEventListener('pointerdown', wake);
    wake();
  }

  destroy() {
    clearTimeout(this._idleT);
    cancelAnimationFrame(this._uiRaf);
    this._ro?.disconnect();
    document.removeEventListener('fullscreenchange', this._onFs);
    if (document.fullscreenElement === this.host) document.exitFullscreen?.();
    this.player.stop();
    this.host.removeEventListener('pointermove', this._wake);
    this.host.removeEventListener('pointerdown', this._wake);
    this.host.querySelectorAll(':scope > video, :scope > .cp-bar, :scope > .cp-spin').forEach((x) => x.remove());
    this.host.classList.remove('cp-host', 'cp-loading', 'cp-playing', 'cp-idle', 'cp-docked');
  }
  stop() { this.destroy(); }
}

/* ------------------------------------------------------------------ */
/*  Zeitleiste (Canvas) – feste Markierung, darunter wird gespult:      */
/*  Ziehen/Wischen verschiebt die Zeit, Loslassen springt.              */
/*  Oben die Aufnahmen der ausgewählten Kamera, darunter je Kamera     */
/*  eine Spur mit ihren Ereignissen.                                   */
/* ------------------------------------------------------------------ */
const TL_MIN_SPAN = 120;
const TL_MAX_SPAN = 3 * 86400;
const TL_LIVE_POS = 0.9;   // Live sitzt „Jetzt“ rechts, damit die Leiste Vergangenes zeigt
const TL_LONG_EV = 120;    // Ereignisse ab 2 min (z. B. geparkte Autos): Beginn als Block, Rest als dünne Linie
const TL_HEAD = 45;        // Länge des Blocks bei langen Ereignissen (s)
const TL_RULER = 22;
const TL_REC_Y = 27, TL_REC_H = 12;
const TL_LANE_Y = 45, TL_LANE_H = 14;
const TL_FONT = 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';

class Timeline {
  constructor(host, opts) {
    this.host = host;
    this.opts = opts;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'tl-canvas';
    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.center = nowS();
    this.span = 6 * 3600;
    this.pos = TL_LIVE_POS;      // Lage der Markierung (0 = links, 1 = rechts)
    this._pos = TL_LIVE_POS;     // Ziel, dorthin wird weich geschoben
    this.playhead = null;
    this.live = true;
    this.data = { ranges: [], motion: [], events: [], lanes: [], recName: '' };
    this.hoverX = null;
    this.hoverY = null;
    this.ptrs = new Map();
    this.hits = [];
    this.laneHits = [];
    this.x0 = 0;
    this.scrubbing = false;
    this.w = 300;
    this.h = 90;
    this._bind();
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(host);
    this.readColors();
  }

  get start() { return this.center - this.span * this.pos; }
  get end() { return this.start + this.span; }
  get tw() { return Math.max(10, this.w - this.x0); }
  get dragging() { return this.ptrs.size > 0 || this.scrubbing; }

  destroy() { this._ro.disconnect(); cancelAnimationFrame(this._raf); }

  readColors() {
    const cs = getComputedStyle(this.host);
    const v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    this.c = {
      bg: v('--fsc-tl-bg', '#14171c'),
      text: v('--fsc-muted', '#8a929c'),
      strong: v('--fsc-text', '#e6e8eb'),
      grid: v('--fsc-tl-grid', 'rgba(255,255,255,0.06)'),
      track: v('--fsc-tl-track', 'rgba(255,255,255,0.05)'),
      rec: v('--fsc-tl-rec', 'rgba(43,140,255,0.55)'),
      // Bewegung neutral, damit sie nicht mit den Objektfarben (Auto = Orange) verwechselt wird
      motion: v('--fsc-tl-motion', v('--fsc-muted', '#8a929c')),
      accent: v('--fsc-accent', '#2b8cff'),
      now: v('--fsc-rec', '#ff4d4f'),
      future: v('--fsc-tl-future', 'rgba(0,0,0,0.32)'),
    };
    this.draw();
  }

  _resize() {
    const r = this.host.getBoundingClientRect();
    this.w = Math.max(50, r.width);
    this.h = Math.max(50, r.height);
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._gutter();
    this._drawNow();
  }

  /** Breite der Namensspalte links, passend zu den Kameranamen. */
  _gutter() {
    const names = [this.data.recName ? this.opts.t('recording') : '', ...this.data.lanes.map((l) => l.name)].filter(Boolean);
    if (!names.length) { this.x0 = 0; return; }
    this.ctx.font = `11px ${TL_FONT}`;
    const mw = Math.max(...names.map((n) => this.ctx.measureText(n).width));
    this.x0 = Math.round(clamp(mw + 28, 52, Math.min(150, this.w * 0.26)));
  }

  xAt(t) { return this.x0 + ((t - this.start) / this.span) * this.tw; }
  timeAt(x) { return this.start + ((x - this.x0) / this.tw) * this.span; }

  _emitView() {
    clearTimeout(this._viewT);
    this._viewT = setTimeout(() => this.opts.onView?.(this.start, this.end), 200);
  }
  _setCenter(c) {
    this.center = Math.min(c, nowS());
    this._emitView();
    this.draw();
  }
  setSpan(span) {
    this.span = clamp(span, TL_MIN_SPAN, TL_MAX_SPAN);
    this._emitView();
    this.draw();
    this.opts.onZoom?.(this.span);
  }
  /** Zeigt einen Tag komplett, ohne die Wiedergabe zu verändern. */
  showRange(s, e) {
    this.span = clamp(e - s, TL_MIN_SPAN, TL_MAX_SPAN);
    this.pos = this._pos;
    this._detached = true;
    this._setCenter(s + this.span * this.pos);
    this.opts.onZoom?.(this.span);
  }
  /** d: { ranges, motion, events: [{ s, e, label, color, cam }], lanes: [{ id, name, sel }], recName } */
  setData(d) {
    this.data = { ranges: [], motion: [], events: [], lanes: [], recName: '', ...d };
    // Höhe wächst mit der Zahl der Kameraspuren
    const n = Math.max(1, this.data.lanes.length);
    const hh = Math.round(clamp(TL_LANE_Y + n * TL_LANE_H + 5, 84, 170));
    if (hh !== this._hh) {
      this._hh = hh;
      this.host.style.height = hh + 'px';
    }
    this._gutter();
    this.draw();
  }
  /** Abspielposition setzen. Die Zeitleiste folgt ihr, solange niemand zieht. */
  setPlayhead(t, live) {
    this.playhead = t;
    this.live = !!live;
    const target = this.live ? TL_LIVE_POS : 0.5;
    if (!this.dragging && target !== this._pos) {
      this._pos = target;
      this._posFrom = this.pos;
      this._posT0 = performance.now();
    }
    if (!this.dragging && !this._detached) {
      const c = live ? nowS() : t;
      if (Math.abs(c - this.center) > this.span * 0.002) {
        this.center = c;
        this._emitView();
      }
    }
    this.draw();
  }
  /** Nach dem Blättern per Datum wieder an die Abspielposition koppeln. */
  attach() { this._detached = false; }

  draw() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => { this._raf = null; this._drawNow(); });
  }

  /** Ereignisse je Spur: nahe beieinander liegende werden zu einem Block zusammengefasst. */
  _layout(now, lh, bh) {
    const lanes = this.data.lanes;
    const idx = new Map(lanes.map((l, i) => [l.id, i]));
    const groups = lanes.map(() => []);
    const tails = lanes.map(() => []);
    const start = this.start, end = this.end;
    for (const ev of this.data.events) {
      const i = idx.get(ev.cam);
      if (i == null) continue;
      const e = ev.e ?? now;
      if (e < start || ev.s > end) continue;
      const head = e - ev.s > TL_LONG_EV ? ev.s + TL_HEAD : e;
      const x1 = this.xAt(ev.s);
      const x2 = Math.max(x1 + 4, this.xAt(head));
      if (e > head) tails[i].push([x2, this.xAt(e), labelColor(ev.label)]);
      const g = groups[i];
      const last = g[g.length - 1];
      if (last && x1 <= last.x2 + 3) {
        last.x2 = Math.max(last.x2, x2);
        last.e = Math.max(last.e, e);
        last.open = last.open || ev.e == null;
        last.evs.push(ev);
      } else g.push({ x1, x2, s: ev.s, e, open: ev.e == null, evs: [ev], cam: ev.cam });
    }
    const hits = [];
    groups.forEach((g, i) => {
      const y = TL_LANE_Y + i * lh;
      for (const b of g) {
        const counts = new Map();
        for (const ev of b.evs) counts.set(ev.label, (counts.get(ev.label) || 0) + 1);
        // Personen zuerst, sonst nach Häufigkeit
        b.labels = [...counts].sort((p, q) => (q[0] === 'person') - (p[0] === 'person') || q[1] - p[1]);
        b.y = y + (lh - bh) / 2;
        hits.push({ x1: b.x1 - 2, x2: b.x2 + 2, y1: y, y2: y + lh, b, lane: lanes[i] });
      }
    });
    return { groups, tails, hits };
  }

  _desc(b, lane) {
    const f = this.opts.fmt;
    const time = b.open ? `${f.hm(b.s)}–…` : b.e - b.s < 90 ? f.hms(b.s) : `${f.hm(b.s)}–${f.hm(b.e)}`;
    const what = b.labels.map(([l, n]) => (n > 1 ? `${n}× ` : '') + (this.opts.label ? this.opts.label(l) : l)).join(', ');
    return [time, lane?.name, what].filter(Boolean).join(' · ');
  }

  _drawNow() {
    const { ctx, w, h, c } = this;
    if (!c) return;
    // Markierung weich verschieben (Live rechts, Wiedergabe in der Mitte) – zeitbasiert,
    // damit sie auch bei gedrosselten Animationsbildern (Hintergrund-Tab) rechtzeitig ankommt
    if (this.pos !== this._pos) {
      const k = Math.min(1, (performance.now() - (this._posT0 || 0)) / 350);
      this.pos = k >= 1 ? this._pos : this._posFrom + (this._pos - this._posFrom) * (1 - (1 - k) ** 3);
      if (k >= 1) this._emitView(); else this.draw();
    }
    const now = nowS();
    const x0 = this.x0, tw = this.tw;
    const span = this.span;
    const spp = span / tw;
    const start = this.start, end = this.end;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    const lanes = this.data.lanes;
    const lh = clamp((h - TL_LANE_Y - 4) / Math.max(1, lanes.length), 6, 16);
    const bh = clamp(Math.round(lh - 5), 3, 10);
    const { groups, tails, hits } = this._layout(now, lh, bh);
    this.hits = hits;
    const hx = this.hoverX, hy = this.hoverY;
    const hovering = hx != null && !this.dragging;
    const hov = hovering && hx >= x0 ? hits.find((hb) => hx >= hb.x1 && hx <= hb.x2 && hy >= hb.y1 && hy <= hb.y2) : null;

    // Namensspalte (nur Beschriftung, nicht anklickbar). Das blaue Feld
    // verbindet die Zeile „Aufnahme“ mit der Kamera, deren Aufnahmen oben zu
    // sehen sind (= ausgewählte Kachel).
    this.laneHits = lanes.map((l, i) => ({ y1: TL_LANE_Y + i * lh, y2: TL_LANE_Y + (i + 1) * lh, id: l.id }));
    if (x0 > 0) {
      ctx.fillStyle = c.track;
      ctx.fillRect(0, 0, x0, h);
      ctx.fillStyle = c.grid;
      ctx.fillRect(x0 - 1, 0, 1, h);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const swatch = (cy, s) => {
        ctx.fillStyle = c.rec;
        this._rr(11 - s / 2, cy - s / 2, s, s, 2);
        ctx.fill();
      };
      const recY = TL_REC_Y + TL_REC_H / 2;
      if (this.data.recName) {
        swatch(recY, 8);
        ctx.fillStyle = c.text;
        ctx.font = `10.5px ${TL_FONT}`;
        ctx.fillText(this._fit(this.opts.t('recording'), x0 - 26), 20, recY + 0.5);
      }
      const fs = lh >= 12 ? 11 : lh >= 9 ? 9.5 : 0;
      ctx.font = `${fs || 9}px ${TL_FONT}`;
      lanes.forEach((l, i) => {
        const cy = TL_LANE_Y + i * lh + lh / 2;
        if (l.sel) swatch(cy, clamp(Math.round(lh - 6), 4, 8));
        if (!fs) return;
        ctx.fillStyle = c.text;
        ctx.fillText(this._fit(l.name, x0 - 26), 20, cy + 0.5);
      });
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 0, w - x0, h);
    ctx.clip();

    // Zukunft abdunkeln
    const xNow = this.xAt(now);
    if (xNow < w) {
      ctx.fillStyle = c.future;
      ctx.fillRect(Math.max(x0, xNow), 0, w - Math.max(x0, xNow), h);
    }

    // Raster & Beschriftung
    const steps = [60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400];
    const step = steps.find((s) => s / spp >= 74) || 86400;
    let minor = null;
    for (const d of [6, 5, 4, 3, 2]) if (step % d === 0 && step / d / spp >= 9) { minor = step / d; break; }
    const base = dayStart(start);
    ctx.lineWidth = 1;
    if (minor) {
      ctx.strokeStyle = c.grid;
      ctx.beginPath();
      for (let t = base + Math.floor((start - base) / minor) * minor; t <= end; t += minor) {
        const x = Math.round(this.xAt(t)) + 0.5;
        ctx.moveTo(x, TL_RULER - 4);
        ctx.lineTo(x, TL_RULER);
      }
      ctx.stroke();
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let t = base + Math.floor((start - base) / step) * step; t <= end + step; t += step) {
      const x = Math.round(this.xAt(t)) + 0.5;
      if (x < x0 - 60 || x > w + 60) continue;
      const midnight = Math.abs(t - dayStart(t + 1)) < 1;
      ctx.strokeStyle = midnight ? 'rgba(255,255,255,0.22)' : c.grid;
      ctx.beginPath();
      ctx.moveTo(x, midnight ? 0 : TL_RULER - 7);
      ctx.lineTo(x, h);
      ctx.stroke();
      if (x < x0 + 18) continue;
      ctx.fillStyle = midnight ? c.strong : c.text;
      ctx.font = `${midnight ? '600 ' : ''}11px ${TL_FONT}`;
      ctx.fillText(midnight ? this.opts.fmt.dayShort(t) : this.opts.fmt.hm(t), x, TL_RULER / 2 - 1);
    }

    // Aufnahmespur (ausgewählte Kamera), unten darin ein schmaler Streifen für Bewegung
    ctx.fillStyle = c.track;
    this._rr(x0 + 2, TL_REC_Y, w - x0 - 2, TL_REC_H, 3);
    ctx.fill();
    ctx.fillStyle = c.rec;
    for (const [s, e] of this.data.ranges) {
      if (e < start || s > end) continue;
      const x1 = this.xAt(s), x2 = this.xAt(e);
      ctx.fillRect(x1, TL_REC_Y, Math.max(1, x2 - x1), TL_REC_H);
    }
    ctx.fillStyle = c.motion;
    for (const [s, e] of this.data.motion) {
      if (e < start || s > end) continue;
      const x1 = this.xAt(s), x2 = this.xAt(e);
      ctx.fillRect(x1, TL_REC_Y + TL_REC_H - 3, Math.max(1, x2 - x1), 3);
    }

    // Kameraspuren mit Ereignissen
    groups.forEach((g, i) => {
      const y = TL_LANE_Y + i * lh;
      const by = y + (lh - bh) / 2;
      ctx.fillStyle = c.track;
      this._rr(x0 + 2, by, w - x0 - 2, bh, 2.5);
      ctx.fill();
      // Lange Ereignisse: nach dem Beginn nur noch eine dünne, blasse Linie
      ctx.globalAlpha = 0.45;
      for (const [a, b, col] of tails[i]) {
        ctx.fillStyle = col;
        ctx.fillRect(a, by + bh / 2 - 1, Math.max(1, b - a), 2);
      }
      ctx.globalAlpha = 1;
      for (const b of g) {
        const cols = b.labels.slice(0, 3).map(([l]) => labelColor(l));
        this._rr(b.x1, by, b.x2 - b.x1, bh, 2.5);
        if (cols.length === 1) {
          ctx.fillStyle = cols[0];
          ctx.fill();
        } else {
          // Mehrere Objektarten: farbige Streifen übereinander
          ctx.save();
          ctx.clip();
          const sh = bh / cols.length;
          cols.forEach((col, k) => { ctx.fillStyle = col; ctx.fillRect(b.x1, by + k * sh, b.x2 - b.x1, sh + 0.5); });
          ctx.restore();
        }
        if (hov?.b === b) {
          ctx.strokeStyle = c.strong;
          this._rr(b.x1 - 1, by - 1, b.x2 - b.x1 + 2, bh + 2, 3);
          ctx.stroke();
        }
      }
    });

    // Jetzt-Linie
    if (xNow >= x0 && xNow <= w) {
      ctx.strokeStyle = c.now;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(Math.round(xNow) + 0.5, TL_RULER);
      ctx.lineTo(Math.round(xNow) + 0.5, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Mauszeiger
    const cx = x0 + this.pos * tw;
    const showHover = hovering && !hov && hx > x0 && Math.abs(hx - cx) > 60;
    if (showHover) {
      const x = Math.round(hx) + 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.moveTo(x, TL_RULER);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Markierung = angezeigte Zeit
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, TL_RULER);
    ctx.lineTo(cx, h);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(cx - 6, TL_RULER);
    ctx.lineTo(cx + 6, TL_RULER);
    ctx.lineTo(cx, TL_RULER + 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    let label;
    if (this.dragging || this._detached) {
      const t = this.timeAt(cx);
      label = dayStart(t) === dayStart(now) ? this.opts.fmt.hms(t) : `${this.opts.fmt.dm(t)} ${this.opts.fmt.hms(t)}`;
    } else if (this.live) label = this.opts.t('live_now');
    else label = this.opts.fmt.hms(this.playhead ?? this.center);
    this._bubble(cx, label, this.live && !this.dragging && !this._detached ? c.now : c.accent, '#fff');
    if (hov) this._bubble(hx, this._desc(hov.b, hov.lane), 'rgba(20,22,26,0.95)', c.strong);
    else if (showHover) this._bubble(hx, this.opts.fmt.hms(this.timeAt(hx)), 'rgba(20,22,26,0.92)', c.strong);

    const cur = hov ? 'pointer' : '';
    if (this.canvas.style.cursor !== cur) this.canvas.style.cursor = cur;
  }

  /** Kürzt einen Text mit „…“ auf die angegebene Breite (aktuelle Schrift). */
  _fit(text, maxW) {
    const ctx = this.ctx;
    text = String(text || '');
    if (ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  _bubble(x, text, bg, fg) {
    const { ctx, w } = this;
    ctx.font = `600 11px ${TL_FONT}`;
    const tw = ctx.measureText(text).width + 12;
    const bx = clamp(x - tw / 2, this.x0 + 1, w - tw - 1);
    ctx.fillStyle = bg;
    this._rr(bx, 2, tw, 17, 4);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + tw / 2, 10.5);
  }

  _rr(x, y, w, h, r) {
    const ctx = this.ctx;
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  _seek(t, ev) {
    this._detached = false;
    this.opts.onSeek?.(t, ev);
  }

  /** Meldet der Karte, welche Stelle die Maus gerade zeigt (für das Vorschaubild). */
  _hover(info) { this.opts.onHover?.(info); }

  _hoverInfo(p) {
    if (p.x < this.x0) return null;
    const hit = this.hits.find((hb) => p.x >= hb.x1 && p.x <= hb.x2 && p.y >= hb.y1 && p.y <= hb.y2);
    // Über einem Ereignis: dessen Beginn zeigen
    if (hit) return { x: p.x, t: hit.b.s + 1, cam: hit.b.cam };
    const t = this.timeAt(p.x);
    if (t > nowS()) return null;
    const lane = this.laneHits.find((l) => p.y >= l.y1 && p.y < l.y2);
    return { x: p.x, t, cam: lane?.id || null };
  }

  _click(x, y) {
    if (x < this.x0) return;
    const hit = this.hits.find((hb) => x >= hb.x1 && x <= hb.x2 && y >= hb.y1 && y <= hb.y2);
    if (hit) this._seek(hit.b.s - 2, { cam: hit.b.cam });
    else this._seek(this.timeAt(x), null);
  }

  _bind() {
    const cv = this.canvas;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', (e) => {
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const p = pos(e);
      this.ptrs.set(e.pointerId, p);
      if (this.ptrs.size === 1) {
        this.drag = { x0: p.x, c0: this.center, moved: false, mouse: e.pointerType === 'mouse' };
      } else if (this.ptrs.size === 2) {
        const [a, b] = [...this.ptrs.values()];
        this.pinch = { d0: Math.max(10, Math.abs(a.x - b.x)), s0: this.span };
        this.drag = null;
      }
    });
    cv.addEventListener('pointermove', (e) => {
      const p = pos(e);
      if (this.ptrs.has(e.pointerId)) this.ptrs.set(e.pointerId, p);
      if (this.pinch && this.ptrs.size >= 2) {
        const [a, b] = [...this.ptrs.values()];
        const d = Math.max(10, Math.abs(a.x - b.x));
        this.span = clamp((this.pinch.s0 * this.pinch.d0) / d, TL_MIN_SPAN, TL_MAX_SPAN);
        this._emitView();
        this.opts.onZoom?.(this.span);
        this.draw();
      } else if (this.drag && this.ptrs.size === 1) {
        const dx = p.x - this.drag.x0;
        if (Math.abs(dx) > 5) this.drag.moved = true;
        if (this.drag.moved) {
          this._setCenter(this.drag.c0 - (dx / this.tw) * this.span);
          this.opts.onScrub?.(this.center);
          // Beim Ziehen mit der Maus zeigt die Vorschau das Bild an der Markierung
          if (this.drag.mouse) this._hover({ x: this.x0 + this.pos * this.tw, t: this.center, cam: null });
        }
      } else if (e.pointerType === 'mouse') {
        this.hoverX = p.x;
        this.hoverY = p.y;
        this.draw();
        this._hover(this._hoverInfo(p));
      }
    });
    const up = (e) => {
      if (!this.ptrs.has(e.pointerId)) return;
      const p = pos(e);
      this.ptrs.delete(e.pointerId);
      const d = this.drag;
      this.drag = null;
      if (this.ptrs.size < 2) this.pinch = null;
      if (e.type === 'pointerup' && d && this.ptrs.size === 0) {
        if (d.moved) this._seek(this.center, null);
        else this._click(p.x, p.y);
      }
      if (d?.moved) this._hover(null);
      this.draw();
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { this.hoverX = null; this.hoverY = null; this.draw(); this._hover(null); });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        // horizontal: spulen
        const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        this.scrubbing = true;
        this._setCenter(this.center + (dx / this.tw) * this.span);
        this.opts.onScrub?.(this.center);
        this._hover({ x: this.x0 + this.pos * this.tw, t: this.center, cam: null });
        clearTimeout(this._scrubT);
        this._scrubT = setTimeout(() => { this.scrubbing = false; this._seek(this.center, null); this._hover(null); }, 450);
      } else {
        this.setSpan(this.span * Math.exp(e.deltaY * 0.0018));
      }
    }, { passive: false });
  }
}

/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const STYLES = `
:host {
  display: block;
  --fsc-bg: #111418;
  --fsc-panel: #1a1e24;
  --fsc-panel2: #222830;
  --fsc-hover: rgba(255,255,255,0.06);
  --fsc-border: #2a3038;
  --fsc-text: #e6e8eb;
  --fsc-muted: #8a929c;
  --fsc-accent: #2b8cff;
  --fsc-accent-soft: rgba(43,140,255,0.16);
  --fsc-rec: #ff4d4f;
  --fsc-motion: #ffa940;
  --fsc-ok: #3ccf6e;
  --fsc-tile: #000;
  --fsc-tl-bg: #14171c;
  --fsc-font: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
}
:host([theme="ha"]) {
  --fsc-bg: var(--primary-background-color, #111418);
  --fsc-panel: var(--card-background-color, #1a1e24);
  --fsc-panel2: var(--secondary-background-color, #222830);
  --fsc-border: var(--divider-color, #2a3038);
  --fsc-text: var(--primary-text-color, #e6e8eb);
  --fsc-muted: var(--secondary-text-color, #8a929c);
  --fsc-accent: var(--primary-color, #2b8cff);
  --fsc-tl-bg: var(--secondary-background-color, #14171c);
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
.root.no-anim * { transition: none !important; }
button { font: inherit; color: inherit; }
.i { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; display: block; }
.i.lay { stroke: none; fill: currentColor; opacity: .9; }

.root {
  position: relative; display: flex; flex-direction: column; overflow: hidden;
  height: var(--fsc-height, calc(100vh - 56px)); min-height: 320px;
  background: var(--fsc-bg); color: var(--fsc-text); font-family: var(--fsc-font); font-size: 14px;
  -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none;
}
.root.pfs { position: fixed; inset: 0; z-index: 9999; height: 100dvh !important; }

/* ---------- Kopfzeile ---------- */
.top {
  display: flex; align-items: center; gap: 6px; height: 50px; padding: 0 8px 0 12px; flex: none;
  background: var(--fsc-panel); border-bottom: 1px solid var(--fsc-border);
}
.brand { display: flex; align-items: center; gap: 9px; font-weight: 600; font-size: 15px; white-space: nowrap; min-width: 0; }
.brand .logo { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--fsc-accent); color: #fff; flex: none; }
.brand .logo .i { width: 19px; height: 19px; }
.brand .ttl { overflow: hidden; text-overflow: ellipsis; }
.spacer { flex: 1; }
.online { font-size: 12px; color: var(--fsc-muted); display: flex; align-items: center; gap: 6px; white-space: nowrap; margin-right: 6px; }
.online::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--fsc-ok); }
.online.warn::before { background: var(--fsc-motion); }
.clock { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; padding: 0 8px; font-variant-numeric: tabular-nums; }
.clock .ct { font-weight: 600; font-size: 15px; }
.clock .cd { font-size: 11px; color: var(--fsc-muted); }
.ib {
  display: inline-grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 8px;
  background: none; cursor: pointer; color: var(--fsc-text); flex: none; position: relative; font-size: 18px; line-height: 1;
}
.ib:hover { background: var(--fsc-hover); }
.ib.on { color: var(--fsc-accent); background: var(--fsc-accent-soft); }
.ib:disabled { opacity: .35; cursor: default; background: none; }
.ib.sm { width: 30px; height: 30px; }
.ib.sm .i { width: 18px; height: 18px; }
.btn {
  display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 12px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--fsc-border); background: var(--fsc-panel2); color: var(--fsc-text); white-space: nowrap; font-size: 13px;
}
.btn:hover { border-color: var(--fsc-accent); }
.btn.sm { height: 28px; padding: 0 10px; font-size: 12px; }
.btn.pri { background: var(--fsc-accent); border-color: var(--fsc-accent); color: #fff; }
.btn.on { background: var(--fsc-accent-soft); border-color: var(--fsc-accent); color: var(--fsc-accent); }
.btn .i { width: 18px; height: 18px; }
.seg { display: inline-flex; background: var(--fsc-bg); border-radius: 9px; padding: 3px; gap: 2px; flex-wrap: wrap; }
.seg > button { border: 0; background: none; height: 30px; min-width: 32px; padding: 0 7px; border-radius: 7px; cursor: pointer; color: var(--fsc-muted); display: grid; place-items: center; font-size: 12px; font-weight: 600; }
.seg > button:hover { color: var(--fsc-text); }
.seg > button.on { background: var(--fsc-panel2); color: var(--fsc-accent); box-shadow: 0 1px 2px rgba(0,0,0,.3); }
.seg > button:disabled { opacity: .35; cursor: default; }
select, input[type=date] {
  height: 34px; border-radius: 8px; border: 1px solid var(--fsc-border); background: var(--fsc-panel2); color: var(--fsc-text);
  padding: 0 8px; font: inherit; font-size: 13px; color-scheme: dark; max-width: 100%;
}

/* ---------- Grundlayout ---------- */
.body { flex: 1; display: flex; min-height: 0; position: relative; }
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; }
.scrim { display: none; position: absolute; inset: 0; background: rgba(0,0,0,.45); z-index: 4; }

/* ---------- Bearbeiten-Leiste ---------- */
.editbar {
  display: flex; align-items: center; gap: 10px; padding: 8px 10px; flex-wrap: wrap; flex: none;
  background: color-mix(in srgb, var(--fsc-accent) 12%, var(--fsc-panel)); border-bottom: 1px solid var(--fsc-accent);
}
.editbar .eb-t { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--fsc-accent); }
.editbar .grow { flex: 1; }
.stepper { display: inline-flex; align-items: center; gap: 2px; background: var(--fsc-bg); border-radius: 9px; padding: 2px 3px 2px 10px; font-size: 12.5px; color: var(--fsc-muted); }
.stepper span { margin-right: 4px; }
.stepper b { min-width: 18px; text-align: center; color: var(--fsc-text); font-variant-numeric: tabular-nums; }

/* ---------- Ereignisleiste ---------- */
.alerts {
  width: 310px; flex: none; display: flex; flex-direction: column; background: var(--fsc-panel);
  border-left: 1px solid var(--fsc-border); transition: margin .2s ease, transform .2s ease; z-index: 5;
}
.root.s-desktop:not(.alerts-open) .alerts { margin-right: -311px; }
.al-h { display: flex; align-items: center; gap: 6px; padding: 8px 8px 8px 14px; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--fsc-muted); font-weight: 600; }
.al-h span { flex: 1; }
.al-h .btn { text-transform: none; letter-spacing: 0; }
.al-list { flex: 1; overflow-y: auto; padding: 0 8px 10px; }
.ev { display: flex; gap: 10px; padding: 7px; border-radius: 9px; cursor: pointer; align-items: center; position: relative; }
.ev:hover { background: var(--fsc-hover); }
.ev-th { width: 92px; height: 56px; border-radius: 6px; background: #000; flex: none; overflow: hidden; position: relative; }
.ev-th img, .gc-th img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity .25s; }
.ev-th img.ld, .gc-th img.ld { opacity: 1; }
.ev-tx { min-width: 0; flex: 1; }
.ev-t { display: flex; align-items: center; gap: 6px; min-width: 0; }
.ev-sub { font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ev-m { font-size: 12px; color: var(--fsc-muted); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ev-fav { color: #ffc53d; position: absolute; top: 6px; right: 6px; }
.ev-fav .i { width: 14px; height: 14px; fill: currentColor; }
.chip {
  display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px; border-radius: 10px; font-size: 11.5px; font-weight: 600;
  background: color-mix(in srgb, var(--c, #888) 22%, transparent); color: var(--c, #ccc); white-space: nowrap; flex: none;
}
.chip.solid { background: var(--c); color: #fff; }
.livebadge {
  position: absolute; left: 4px; top: 4px; background: var(--fsc-rec); color: #fff; font-size: 9.5px; font-weight: 700;
  padding: 1px 5px; border-radius: 4px; letter-spacing: .04em; animation: blink 1.6s infinite;
}
@keyframes blink { 50% { opacity: .25; } }
.empty { padding: 30px 16px; text-align: center; color: var(--fsc-muted); font-size: 13px; }
.day-h { padding: 14px 4px 6px; font-size: 12px; font-weight: 600; color: var(--fsc-muted); text-transform: uppercase; letter-spacing: .05em; }

/* ---------- Raster ---------- */
.grid-wrap { flex: 1; min-height: 0; padding: 6px; overflow: hidden; position: relative; }
.grid { display: grid; gap: 5px; height: 100%; }
.root.scroll-grid .grid-wrap { overflow-y: auto; }
.root.scroll-grid .grid { height: auto; grid-template-rows: none !important; grid-auto-rows: auto; }
.root.scroll-grid .tile { aspect-ratio: 16 / 9; }
.tile { position: relative; background: var(--fsc-tile); border-radius: 6px; overflow: hidden; min-width: 0; min-height: 0; cursor: pointer; }
.tile::after {
  content: ""; position: absolute; inset: 0; border: 2px solid transparent; border-radius: inherit; pointer-events: none; z-index: 4;
  transition: border-color .15s;
}
.tile.motion::after { border-color: rgba(255,169,64,.75); }
.tile.sel::after { border-color: var(--fsc-accent); }
.tile.dragover::after { border-color: var(--fsc-motion); border-style: dashed; }
.grid.editing .tile::after { border-style: dashed; border-color: rgba(255,255,255,.25); }
.grid.editing .tile.sel::after { border-color: var(--fsc-accent); }
.tile.empty { display: grid; place-items: center; color: #555; background: repeating-linear-gradient(45deg, #0b0d10, #0b0d10 10px, #0e1115 10px, #0e1115 20px); }
.tile.empty .hint { font-size: 12px; text-align: center; padding: 10px; max-width: 240px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tile .media { position: absolute; inset: 0; transform-origin: 0 0; }
.tile.zoomed { cursor: grab; touch-action: none; }
.tile.zoomed.panning { cursor: grabbing; }
.tile.zoomed .media { will-change: transform; }
.t-zoom {
  position: absolute; left: 6px; bottom: 6px; z-index: 3; display: inline-flex; align-items: center; gap: 3px; height: 26px; padding: 0 6px 0 9px;
  border: 0; border-radius: 13px; background: rgba(0,0,0,.6); color: #fff; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums;
  cursor: pointer; backdrop-filter: blur(4px);
}
.t-zoom:hover { background: rgba(0,0,0,.85); }
.t-zoom .i { width: 14px; height: 14px; opacity: .85; }
.tile.empty .media { position: static; }
.t-top {
  position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 6px; padding: 6px 8px 14px;
  background: linear-gradient(rgba(0,0,0,.6), transparent); pointer-events: none; z-index: 2; min-width: 0;
}
.t-name { font-weight: 600; font-size: 13px; text-shadow: 0 1px 2px rgba(0,0,0,.7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #fff; }
.t-badges { display: flex; gap: 4px; align-items: center; margin-left: auto; flex: none; }
.t-badges .chip { height: 18px; font-size: 10.5px; background: rgba(0,0,0,.55); color: #fff; border: 1px solid var(--c); }
.recb { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; font-weight: 700; color: #fff; background: rgba(0,0,0,.5); border-radius: 4px; padding: 1px 5px; }
.recb::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--fsc-rec); animation: blink 1.6s infinite; }
.mob { color: var(--fsc-motion); display: inline-flex; }
.mob .i { width: 16px; height: 16px; }
.t-acts {
  position: absolute; right: 6px; bottom: 6px; display: flex; gap: 4px; z-index: 3; opacity: 0; transform: translateY(4px);
  transition: opacity .15s, transform .15s;
}
.tile:hover .t-acts, .tile.sel .t-acts, .tile.show-acts .t-acts { opacity: 1; transform: none; }
.t-acts .ib { width: 32px; height: 32px; background: rgba(0,0,0,.55); color: #fff; backdrop-filter: blur(4px); }
.t-acts .ib:hover { background: rgba(0,0,0,.8); }
.t-acts .ib.on { background: var(--fsc-accent); }
.t-acts .ib .i { width: 18px; height: 18px; }
.grid.editing .t-acts { display: none; }
.root.s-phone .grid:not(.single) .t-acts { display: none; }
.root.s-phone .grid.single .t-acts { opacity: 1; transform: none; }
.tile.rec .t-top::after { content: ""; }

/* Bearbeiten-Overlay je Kachel */
.t-edit { display: none; }
.grid.editing .t-edit {
  position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; gap: 6px;
  background: rgba(10,12,16,.55); padding: 10px; flex-wrap: wrap;
}
.grid.editing .tile.empty .t-edit { background: transparent; }
.grid.editing .t-top, .grid.editing .tile.empty .hint, .grid.editing .lv-msg { display: none; }
.t-slot {
  position: absolute; left: 8px; top: 8px; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; display: grid; place-items: center;
  font-size: 12px; font-weight: 700; color: #fff; background: rgba(43,140,255,.85);
}
.t-edit select { max-width: min(220px, 80%); background: rgba(20,23,28,.95); }
.t-edit .ib { background: rgba(20,23,28,.95); }

/* Live-Element */
fsc-live-view { position: absolute; inset: 0; display: block; background: #000; overflow: hidden; }
.lv-poster, .lv-stream, .lv-stream > * { position: absolute; inset: 0; width: 100%; height: 100%; }
.lv-poster { object-fit: var(--fsc-fit, contain); opacity: 0; }
fsc-live-view.has-poster .lv-poster { opacity: 1; }
fsc-live-view.playing .lv-poster { opacity: 0; transition: opacity .4s .3s; }
.lv-stream > video { object-fit: var(--fsc-fit, contain); background: transparent; }
.lv-stream ha-camera-stream { display: flex; align-items: center; justify-content: center; --video-max-height: 100%; }
.lv-msg { position: absolute; inset: 0; display: none; place-items: center; color: #999; z-index: 1; text-align: center; font-size: 13px; }
.lv-msg > * { margin: 0 auto; }
fsc-live-view.has-msg .lv-msg { display: grid; align-content: center; gap: 6px; }
.lv-msg .i { width: 30px; height: 30px; }
.lv-spin, .spinner {
  position: absolute; left: 50%; top: 50%; width: 28px; height: 28px; margin: -14px; border-radius: 50%;
  border: 3px solid rgba(255,255,255,.2); border-top-color: #fff; animation: spin .8s linear infinite; display: none; z-index: 2;
}
fsc-live-view.loading .lv-spin { display: block; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Aufnahme-Kachel */
.rt { position: absolute; inset: 0; background: #000; }
.rt video, .rt .rt-frz { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: var(--fsc-fit, contain); }
.rt video.rt-sb { visibility: hidden; }
.rt.loading .spinner, .rt.buffering:not(.nodata) .spinner, .rt.edgewait .spinner { display: block; }
.rt-msg { position: absolute; inset: 0; display: none; place-items: center; color: #9aa3ad; font-size: 13px; background: rgba(0,0,0,.55); z-index: 1; }
.rt.nodata .rt-msg { display: grid; }
.tile.rec .t-name::before { content: "▶ "; color: var(--fsc-accent); }

/* ---------- Steuerleiste & Zeitleiste ---------- */
.ctrl {
  display: flex; align-items: center; gap: 8px; padding: 6px 10px; flex: none; flex-wrap: wrap;
  background: var(--fsc-panel); border-top: 1px solid var(--fsc-border);
}
.ctrl .g { display: flex; align-items: center; gap: 2px; }
.ctrl .grow { flex: 1; }
.ctrl .play { width: 42px; height: 42px; border-radius: 50%; background: var(--fsc-accent); color: #fff; }
.ctrl .play:hover { background: var(--fsc-accent); filter: brightness(1.1); }
.ctrl .play .i { width: 20px; height: 20px; }
.ctrl .date { gap: 4px; }
.ctrl .maxnav { gap: 4px; padding-right: 6px; margin-right: 2px; border-right: 1px solid var(--fsc-border); }
.ctrl-b:empty { display: none; }
.tdwrap { position: relative; display: flex; border: 0; background: none; padding: 4px 8px; margin: 0 -4px; border-radius: 8px; cursor: pointer; text-align: left; }
.tdwrap:hover, .tdwrap.open { background: var(--fsc-hover); }

/* Auswahlknöpfe (Tempo, Datum) und ihre Menüs */
.pick {
  display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 8px 0 11px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--fsc-border); background: var(--fsc-panel2); color: var(--fsc-text);
  font-size: 13px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; transition: border-color .12s, background .12s;
}
.pick:hover, .pick.open { border-color: var(--fsc-accent); }
.pick .i { width: 16px; height: 16px; color: var(--fsc-muted); transition: transform .15s; }
.pick.open .i:last-child { transform: rotate(180deg); }
.pick.rate { min-width: 62px; justify-content: space-between; }
.dpill { gap: 0 !important; padding: 2px; border-radius: 10px; background: var(--fsc-panel2); border: 1px solid var(--fsc-border); }
.dpill .ib { width: 30px; height: 30px; border-radius: 7px; color: var(--fsc-muted); }
.dpill .ib:hover:not(:disabled) { color: var(--fsc-text); }
.dpill .dbtn { height: 30px; min-width: 132px; justify-content: center; border: 0; background: none; padding: 0 10px; border-radius: 7px; }
.dpill .dbtn:hover, .dpill .dbtn.open { background: var(--fsc-hover); }
.dpill .dbtn .i { color: var(--fsc-accent); }
.pop {
  position: absolute; z-index: 40; min-width: 132px; padding: 6px; border-radius: 12px;
  background: var(--fsc-panel2); border: 1px solid var(--fsc-border); color: var(--fsc-text);
  box-shadow: 0 14px 36px rgba(0,0,0,.45), 0 2px 6px rgba(0,0,0,.25);
  opacity: 0; transform: translateY(6px) scale(.97); transition: opacity .14s ease, transform .14s ease;
}
.pop.on { opacity: 1; transform: none; }
.pop-h { padding: 5px 10px 6px; font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--fsc-muted); }
.pop-it {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 34px; padding: 0 12px 0 8px; border: 0; border-radius: 8px;
  background: none; cursor: pointer; font-size: 13.5px; font-variant-numeric: tabular-nums; text-align: left;
}
.pop-it:hover, .pop-it:focus-visible { background: var(--fsc-hover); outline: none; }
.pop-it .i { width: 16px; height: 16px; visibility: hidden; color: var(--fsc-accent); }
.pop-it.on { color: var(--fsc-accent); font-weight: 700; }
.pop-it.on .i { visibility: visible; }
.pop-cal { width: 276px; padding: 8px; }
.cal-h { display: flex; align-items: center; justify-content: space-between; padding: 0 0 6px; font-size: 14px; }
.cal-h b { font-weight: 600; }
.cal-g { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
.cal-g .wd { padding: 4px 0 6px; text-align: center; font-size: 11px; font-weight: 600; color: var(--fsc-muted); }
.cal-d {
  height: 34px; border: 0; border-radius: 8px; background: none; cursor: pointer;
  font-size: 13px; font-variant-numeric: tabular-nums; transition: background .1s;
}
.cal-d:hover:not(:disabled), .cal-d:focus-visible { background: var(--fsc-hover); outline: none; }
.cal-d.out { color: var(--fsc-muted); }
.cal-d.today { color: var(--fsc-accent); font-weight: 700; box-shadow: inset 0 0 0 1.5px var(--fsc-accent); }
.cal-d.sel, .cal-d.sel:hover { background: var(--fsc-accent); color: #fff; font-weight: 700; box-shadow: none; }
.cal-d:disabled { opacity: .28; cursor: default; }
.cal-f { display: flex; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--fsc-border); }
.cal-f .btn { flex: 1; justify-content: center; background: var(--fsc-hover); border-color: transparent; }
.cal-f .btn:hover { border-color: var(--fsc-accent); }
.tdisp { display: flex; align-items: baseline; gap: 8px; min-width: 190px; font-variant-numeric: tabular-nums; }
.tdisp .tmode { font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: var(--fsc-accent); color: #fff; letter-spacing: .04em; align-self: center; }
.tdisp.live .tmode { background: var(--fsc-rec); }
.tdisp.scrub .tmode { background: var(--fsc-motion); }
.tdisp .ttime { font-size: 17px; font-weight: 600; }
.tdisp .tdate { font-size: 12px; color: var(--fsc-muted); }
.livebtn.on { background: color-mix(in srgb, var(--fsc-rec) 18%, transparent); border-color: var(--fsc-rec); color: var(--fsc-rec); }
.root.mode-rec .livebtn { background: var(--fsc-rec); border-color: var(--fsc-rec); color: #fff; }
.tl { height: 96px; flex: none; position: relative; border-top: 1px solid var(--fsc-border); background: var(--fsc-tl-bg); }
.tl-canvas { display: block; touch-action: none; cursor: grab; }
.tl-canvas:active { cursor: grabbing; }
/* Vorschaubild über der Zeitleiste (Maus) */
.tp {
  position: absolute; bottom: calc(100% + 6px); left: 0; z-index: 8; width: 240px; aspect-ratio: 16 / 9;
  background: #000; border: 1px solid var(--fsc-border); border-radius: 8px; overflow: hidden;
  box-shadow: 0 8px 24px rgba(0,0,0,.5); pointer-events: none; opacity: 0; transition: opacity .12s;
}
.tp.on { opacity: 1; }
.tp-media, .tp-media video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.tp-msg { position: absolute; inset: 0; display: none; place-items: center; color: #9aa3ad; font-size: 12px; background: rgba(0,0,0,.6); z-index: 1; }
.tp.nodata .tp-msg { display: grid; }
.tp.busy .spinner { display: block; width: 22px; height: 22px; margin: -11px; }
.tp-cap {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; display: flex; justify-content: space-between; gap: 8px;
  padding: 14px 8px 5px; font-size: 11.5px; font-weight: 600; color: #fff; white-space: nowrap;
  background: linear-gradient(transparent, rgba(0,0,0,.8)); font-variant-numeric: tabular-nums;
}
.tp-cam { overflow: hidden; text-overflow: ellipsis; }
.root.s-phone .tp { display: none; }

/* PTZ */
.ptz {
  position: absolute; right: 12px; bottom: 160px; z-index: 6; background: rgba(20,23,28,.94); border: 1px solid var(--fsc-border);
  border-radius: 14px; padding: 10px; display: none; flex-direction: column; gap: 8px; backdrop-filter: blur(6px); box-shadow: 0 8px 24px rgba(0,0,0,.4);
}
.ptz.open { display: flex; }
.ptz-pad { display: grid; grid-template-columns: repeat(3, 42px); grid-template-rows: repeat(3, 42px); gap: 4px; }
.ptz-pad .ib { width: 42px; height: 42px; background: var(--fsc-panel2); touch-action: none; }
.ptz-pad .ib:active { background: var(--fsc-accent); color: #fff; }
.ptz-row { display: flex; gap: 4px; justify-content: center; }
.ptz-row .ib { background: var(--fsc-panel2); touch-action: none; }
.ptz-h { font-size: 12px; color: var(--fsc-muted); display: flex; justify-content: space-between; align-items: center; gap: 10px; }

/* ---------- Galerie ---------- */
.ev-filters { display: flex; gap: 8px; padding: 10px 14px; flex-wrap: wrap; align-items: center; flex: none; border-bottom: 1px solid var(--fsc-border); }
.ev-filters .grow { flex: 1; }
.ev-count { font-size: 12px; color: var(--fsc-muted); }
.gal-wrap { flex: 1; overflow-y: auto; padding: 0 14px 16px; min-height: 0; }
.gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; }
.gc { background: var(--fsc-panel2); border: 1px solid var(--fsc-border); border-radius: 10px; overflow: hidden; cursor: pointer; transition: transform .12s, border-color .12s; }
.gc:hover { border-color: var(--fsc-accent); transform: translateY(-1px); }
.gc-th { aspect-ratio: 16 / 9; background: #000; position: relative; overflow: hidden; }
.gc-th .chip { position: absolute; left: 8px; bottom: 8px; background: rgba(0,0,0,.65); color: #fff; border: 1px solid var(--c); }
.gc-th .score { position: absolute; right: 8px; bottom: 8px; font-size: 11px; font-weight: 600; background: rgba(0,0,0,.65); padding: 2px 6px; border-radius: 6px; color: #fff; }
.gc-th .ev-fav { top: 8px; right: 8px; }
.gc-th .ev-fav .i { width: 18px; height: 18px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.6)); }
.gc-b { padding: 8px 10px; }
.gc-t { font-weight: 600; font-size: 13px; display: flex; gap: 6px; align-items: center; white-space: nowrap; overflow: hidden; }
.gc-t span { overflow: hidden; text-overflow: ellipsis; }
.gc-m { font-size: 12px; color: var(--fsc-muted); margin-top: 3px; display: flex; justify-content: space-between; gap: 8px; }
.gal-more { display: flex; justify-content: center; padding: 16px; color: var(--fsc-muted); font-size: 13px; }

/* ---------- Fenster ---------- */
.modal-bg { position: absolute; inset: 0; z-index: 50; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; padding: 20px; animation: fade .15s; }
@keyframes fade { from { opacity: 0; } }
.modal { background: var(--fsc-panel); border: 1px solid var(--fsc-border); border-radius: 14px; width: min(1100px, 100%); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.5); }
.modal.small { width: min(420px, 100%); }
.modal.wide { width: min(1400px, 100%); height: 100%; }
.m-h { display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 16px; border-bottom: 1px solid var(--fsc-border); flex: none; }
.m-h .m-title { flex: 1; min-width: 0; }
.m-h .m-title b { display: flex; align-items: center; gap: 8px; font-size: 15px; white-space: nowrap; overflow: hidden; }
.m-h .m-title small { color: var(--fsc-muted); font-size: 12.5px; display: block; margin-top: 2px; }
.m-body { overflow-y: auto; display: flex; flex-direction: column; min-height: 0; }
.m-media { position: relative; background: #000; aspect-ratio: 16/9; max-height: 62vh; width: 100%; flex: none; }
.m-media video, .m-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.m-media .navb { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; width: 42px; height: 42px; border-radius: 50%; background: rgba(0,0,0,.5); color: #fff; }
.m-media .navb.l { left: 10px; } .m-media .navb.r { right: 10px; }
.m-media .msg { position: absolute; inset: 0; display: grid; place-items: center; color: #aaa; }
.m-media.loading .spinner { display: block; }
/* Clip mit fester Leiste: das Video selbst bleibt 16:9, die Leiste kommt darunter (sonst schwarze Ränder seitlich) */
.m-media.docked { aspect-ratio: auto; }
.m-media.docked > .cp-docked { position: relative; inset: auto; }
.m-media.docked > .cp-docked > video { flex: none; width: 100%; height: auto; aspect-ratio: 16 / 9; max-height: calc(62vh - 46px); }
.m-bar { display: flex; align-items: center; gap: 8px; padding: 10px 14px; flex-wrap: wrap; border-bottom: 1px solid var(--fsc-border); }
.m-bar .seg > button { display: inline-flex; align-items: center; padding: 0 10px; }
.m-bar .seg .i { width: 16px; height: 16px; }
.m-info { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px 18px; padding: 14px 16px 18px; }
.m-info div small { display: block; color: var(--fsc-muted); font-size: 11.5px; margin-bottom: 2px; }
.m-info div { font-size: 13.5px; }

/* ---------- Toast ---------- */
.toast { position: absolute; left: 50%; bottom: 170px; transform: translate(-50%, 20px); background: #2c323b; color: #fff; padding: 9px 16px; border-radius: 10px; font-size: 13px;
  opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s; z-index: 60; box-shadow: 0 6px 20px rgba(0,0,0,.4); max-width: 90%; text-align: center; }
.toast.show { opacity: 1; transform: translate(-50%, 0); }

/* ---------- Tablet ---------- */
.root.s-tablet .alerts { position: absolute; top: 0; bottom: 0; right: 0; transform: translateX(102%); box-shadow: 0 0 30px rgba(0,0,0,.5); }
.root.s-tablet.alerts-open .alerts { transform: none; }
.root.s-tablet.alerts-open .scrim { display: block; }
.root.s-tablet .online { display: none; }

/* ---------- Handy ---------- */
.root.s-phone .top { padding: 0 4px 0 10px; }
.root.s-phone .online, .root.s-phone .clock .cd, .root.s-phone .alerts { display: none; }
.root.s-phone .clock { padding: 0 4px; }
.root.s-phone .grid-wrap { padding: 4px; }
.root.s-phone .ctrl { gap: 4px 6px; padding: 6px 8px; justify-content: space-between; }
.root.s-phone .ctrl .grow, .root.s-phone .ctrl .date, .root.s-phone .ctrl .zoom { display: none; }
.root.s-phone .tdwrap { order: -2; flex: 1 1 calc(100% - 110px); min-width: 0; margin: 0; padding: 4px 6px; }
.root.s-phone .tdisp { min-width: 0; }
.root.s-phone .tdisp::after { content: ""; width: 7px; height: 7px; margin-left: -2px; align-self: center; border: solid var(--fsc-muted); border-width: 0 1.6px 1.6px 0; transform: translateY(-2px) rotate(45deg); flex: none; }
.root.s-phone .ctrl .livebtn { order: -1; }
.root.s-phone .ctrl .maxnav { order: -3; width: 100%; border-right: 0; justify-content: space-between; }
/* Knopfreihe unter der Zeitleiste, mit Abstand zur Gestenleiste des Handys */
.root.s-phone .ctrl-b { flex-wrap: nowrap; gap: 8px; padding: 8px 10px calc(12px + env(safe-area-inset-bottom, 0px)); }
.root.s-phone .ctrl-b .transport { flex: 1; min-width: 0; max-width: 300px; justify-content: space-between; }
.root.s-phone .ctrl-b .ib { width: 44px; height: 44px; }
.root.s-phone .ctrl-b .ib .i { width: 22px; height: 22px; }
.root.s-phone .ctrl-b .play { width: 52px; height: 52px; }
.root.s-phone .ctrl-b .play .i { width: 24px; height: 24px; }
.root.s-phone .ctrl-b .pick.rate { height: 40px; }
.root.s-phone .pop-it { height: 40px; }
.root.s-phone .cal-d { height: 38px; }
.root.s-phone .tl { height: 92px; }
.root.s-phone .editbar { gap: 6px; padding: 6px; }
.root.s-phone .editbar .eb-t span { display: none; }
.root.s-phone .modal-bg { padding: 0; }
.root.s-phone .modal { border-radius: 0; height: 100%; max-height: 100%; border: 0; }
.root.s-phone .modal.small { height: auto; max-height: 90%; border-radius: 14px; width: calc(100% - 24px); }
.root.s-phone .m-media, .root.s-phone .m-media.docked > .cp-docked > video { max-height: none; }
.root.s-phone .gal { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.root.s-phone .gal-wrap { padding: 0 8px 12px; }
.root.s-phone .gc-b { padding: 6px 8px; }
.root.s-phone .gc-m { flex-direction: column; gap: 0; }
.root.s-phone .ev-filters { flex-wrap: nowrap; overflow-x: auto; padding: 8px; scrollbar-width: none; }
.root.s-phone .ev-filters > * { flex: none; }
.root.s-phone .ev-count { display: none; }
.root.s-phone .ptz { right: 8px; }
${CLIP_CSS}
`;

/* ------------------------------------------------------------------ */
/*  Hauptkarte: ein Bildschirm – Raster oben, Zeitleiste darunter      */
/* ------------------------------------------------------------------ */
const DEFAULTS = {
  title: null,
  cameras: null,
  exclude: [],
  live_provider: 'auto',
  grid_live: true,
  max_live_streams: 16,
  snapshot_interval: 3,
  fit: 'contain',
  events_limit: 40,
  event_labels: null,
  alerts_panel: true,
  height: 'auto',
  language: null,
  theme: 'dark',
  hls_js_url: 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js',
  clip_pre: 5,
  clip_post: 5,
  timeline_hours: 6,
  timeline_preview: true,
  gallery_image: 'thumbnail',
  storage_key: null,
};
const MAX_COLS = 6;
const MAX_ROWS = 6;

function customDef(cols, rows) {
  cols = clamp(Math.round(cols) || 1, 1, MAX_COLS);
  rows = clamp(Math.round(rows) || 1, 1, 30);
  const def = { cols, rows };
  def.cells = layoutCells(def);
  def.slots = def.cells.length;
  return def;
}

class FrigateSurveillanceCard extends HTMLElement {
  static getStubConfig() { return {}; }
  static getConfigElement() { return document.createElement(EDITOR_TAG); }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.api = new FrigateApi(() => this._hass);
    this._lives = new Map();
    this._recs = new Map();
    this._events = new Map();
    this._recent = [];
    this._size = 'desktop';
    this._sel = 0;
    this._max = null;
    this._edit = false;
    this._mode = 'live';
    this._clock = { t: null, playing: true, rate: 1 };
    this._timers = [];
    this._onKey = this._onKey.bind(this);
    this._onWinResize = () => this._fitHeight();
    this._onVis = () => this._applyActive();
    this._histId = Math.random().toString(36).slice(2);
    this._onPop = this._onPop.bind(this);
  }

  /* ---------- HA-Schnittstelle ---------- */
  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    if (config.cameras && !Array.isArray(config.cameras)) throw new Error('"cameras" must be a list');
    const c = { ...DEFAULTS, ...config };
    c.cameras = config.cameras ? config.cameras.map((x) => (typeof x === 'string' ? { entity: x } : { ...x })) : null;
    if (c.cameras && c.cameras.some((x) => !x.entity)) throw new Error('Each camera needs an "entity"');
    c.exclude = Array.isArray(c.exclude) ? c.exclude : [];
    if (c.camera_options && typeof c.camera_options !== 'object') throw new Error('"camera_options" must be a mapping');
    // Nur der Titel geändert (z. B. beim Tippen im Editor)? Dann nicht alles neu aufbauen.
    if (this._built && this._config) {
      const strip = (o) => JSON.stringify({ ...o, title: null });
      if (strip(this._config) === strip(c)) {
        this._config = c;
        const el = this.$('.ttl');
        if (el) el.textContent = c.title || this.t('title');
        return;
      }
    }
    this._config = c;
    if (this._built) this._teardown(true);
    if (this._hass) this._init();
  }

  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    if (!this._config) return;
    if (first || !this._built) { this._init(); return; }
    this._scheduleUpdate();
  }
  get hass() { return this._hass; }

  getCardSize() { return 12; }
  getGridOptions() { return { columns: 'full', min_columns: 6, rows: 'auto' }; }

  connectedCallback() {
    window.addEventListener('resize', this._onWinResize);
    document.addEventListener('keydown', this._onKey);
    document.addEventListener('visibilitychange', this._onVis);
    window.addEventListener('popstate', this._onPop);
    // Über die HA-Seitenleiste zurückgekommen: Verlaufseintrag für offene Fenster neu anlegen
    if (this._histOn && history.state?.fsc !== this._histId) { this._histOn = false; this._backSync(); }
    if (this._built) { this._startTimers(); this._fitHeight(); this._applyActive(); this._subscribe(); }
  }
  disconnectedCallback() {
    window.removeEventListener('resize', this._onWinResize);
    window.removeEventListener('popstate', this._onPop);
    document.removeEventListener('keydown', this._onKey);
    document.removeEventListener('visibilitychange', this._onVis);
    this._stopTimers();
    this._unsubscribe();
    this._stopClock?.();
    if (this._mode === 'rec') { this._clock.playing = false; for (const r of this._recs.values()) r.video.pause(); }
  }

  /* ---------- Hilfen ---------- */
  t(key, vars) {
    const lang = this._lang || 'de';
    let s = (STR[lang] && STR[lang][key]) ?? STR.en[key] ?? key;
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
    return s;
  }
  label(l) {
    const lang = this._lang || 'de';
    return LABELS[lang]?.[l] || String(l || '').replace(/_/g, ' ').replace(/^\w/, (m) => m.toUpperCase());
  }
  /** Nur Administratoren dürfen das Raster in der Karte bearbeiten. */
  _isAdmin() { return !!this._hass?.user?.is_admin; }
  cam(id) { return this._camMap.get(id); }
  camByFrigate(inst, name) { return this._frigateMap.get(`${inst}|${name}`); }
  $(sel) { return this.shadowRoot.querySelector(sel); }
  $$(sel) { return [...this.shadowRoot.querySelectorAll(sel)]; }
  _toast(msg) {
    const el = this.$('.toast');
    if (!el) return;
    el.textContent = msg;
    el.style.bottom = this._dockH(this._root) + 'px';
    el.classList.add('show');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => el.classList.remove('show'), 2600);
  }
  /* ---------- Zurück-Taste (Handy-App, Browser) ----------
   * Solange etwas Schließbares offen ist (Menü, Fenster, große Kamera, Vollbild),
   * liegt ein eigener Eintrag im Browser-Verlauf. „Zurück“ schließt dann die oberste
   * Ebene, statt das Dashboard zu verlassen – wie bei den Dialogen von Home Assistant. */
  _backTop() {
    if (!this._root) return null;
    if (this._pop) return () => this._closePop();
    if (this.$('.modal-host')?.lastElementChild) return () => this._closeModal();
    if (this._size !== 'desktop' && this._root.classList.contains('alerts-open')) return () => this._a_close_drawers();
    if (this._max) return () => this._unmax();
    if (this._root.classList.contains('pfs')) {
      return () => { const b = this.$('[data-action="fullscreen"]'); if (b) this._a_fullscreen(b); };
    }
    return null;
  }
  /** Verlauf an den Zustand anpassen – gebündelt, damit Schließen+Öffnen im selben Schritt nichts auslöst. */
  _backSync() {
    if (this._backQ) return;
    this._backQ = true;
    queueMicrotask(() => {
      this._backQ = false;
      const want = this.isConnected && !!this._backTop();
      if (want && !this._histOn) {
        // Im Karteneditor bzw. über einem HA-Dialog den Verlauf nicht anfassen
        if (this.preview || history.state?.dialog) return;
        history.pushState({ fsc: this._histId }, '');
        this._histOn = true;
      } else if (!want && this._histOn && this.isConnected) {
        this._histOn = false;
        if (history.state?.fsc === this._histId) { this._histSkip = Date.now(); history.back(); }
      }
    });
  }
  _onPop(e) {
    if (this._histSkip && Date.now() - this._histSkip < 1000) { this._histSkip = 0; return; }
    // Noch auf dem eigenen Eintrag (z. B. ein HA-Dialog darüber wurde geschlossen)
    if (!this._histOn || e.state?.fsc === this._histId) return;
    this._histOn = false;
    this._backTop()?.();
    this._backSync();
  }

  /** Abstand vom unteren Rand von `host` bis knapp über die Steuerleisten (für Einblendungen über dem Raster). */
  _dockH(host) {
    const g = this.$('.grid-wrap');
    if (!host || !g) return 170;
    return Math.max(10, Math.round(host.getBoundingClientRect().bottom - g.getBoundingClientRect().bottom + 12));
  }
  _gridName() { return String(this._config.storage_key ?? '').trim() || 'default'; }
  _storeKey() { return 'fsc:' + this._gridName(); }
  _store(patch) {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(this._storeKey()) || '{}'); } catch (e) { /* ignore */ }
    if (!patch) return s;
    Object.assign(s, patch);
    try { localStorage.setItem(this._storeKey(), JSON.stringify(s)); } catch (e) { /* ignore */ }
    return s;
  }
  _download(url, name) {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    this.shadowRoot.appendChild(a);
    a.click();
    a.remove();
  }

  /* ---------- Aufbau ---------- */
  _init() {
    if (this._built || !this._hass || !this._config) return;
    const h = this._hass;
    this._lang = (this._config.language || h.locale?.language || h.language || 'de').slice(0, 2);
    if (!STR[this._lang]) this._lang = 'en';
    this._fmt = new Fmt(h.locale?.language || h.language || this._lang);
    if (this._config.theme === 'ha') this.setAttribute('theme', 'ha'); else this.removeAttribute('theme');
    this.style.setProperty('--fsc-fit', this._config.fit);
    this._buildCameras();
    const st = this._store();
    this._alertsOpen = st.alerts ?? this._config.alerts_panel;
    // Raster für alle Benutzer: zuletzt bekannter Stand als Zwischenspeicher, der aktuelle kommt per Abo aus HA
    this._grids = {};
    for (const id of ['main', 'phone']) this._grids[id] = st.shared?.[id] ? this._fitSlots(st.shared[id]) : this._defaultGrid(id);
    this._renderSkeleton();
    this._built = true;
    this._ro = new ResizeObserver(() => this._onResize());
    this._ro.observe(this);
    this._onResize(true);
    this._buildTimeline();
    this._renderGrid();
    this._updateDynamic(true);
    this._loadRecent();
    if (this.isConnected) { this._startTimers(); this._subscribe(); }
    requestAnimationFrame(() => this._fitHeight());
  }

  _teardown(full) {
    this._stopTimers();
    this._unsubscribe();
    this._stopClock?.();
    for (const r of this._recs.values()) r.destroy();
    this._recs.clear();
    this._timeline?.destroy();
    this._timeline = null;
    this._pv?.destroy();
    this._pv = null;
    this._closePop?.();
    this._ro?.disconnect();
    for (const lv of this._lives.values()) lv.remove();
    this._lives.clear();
    this._tiles = [];
    this._built = false;
    this._mode = 'live';
    this._max = null;
    this._edit = false;
    this._gal = null;
    if (full) this.shadowRoot.innerHTML = '';
    this._backSync();
  }

  _buildCameras() {
    const h = this._hass;
    const c = this._config;
    let confs;
    if (c.cameras) confs = c.cameras;
    else {
      confs = Object.keys(h.states).filter((id) => isFrigateCamera(h, id) && !c.exclude.includes(id))
        .map((id) => ({ entity: id }))
        .sort((a, b) => {
          const na = h.states[a.entity]?.attributes?.friendly_name || a.entity;
          const nb = h.states[b.entity]?.attributes?.friendly_name || b.entity;
          const ba = /birdseye/i.test(a.entity) ? 1 : 0, bb = /birdseye/i.test(b.entity) ? 1 : 0;
          return ba - bb || na.localeCompare(nb);
        });
    }
    // Einzel-Optionen aus dem grafischen Editor (gelten auch bei automatischer Kamerasuche)
    const opts = c.camera_options && typeof c.camera_options === 'object' ? c.camera_options : {};
    confs = confs.map((x) => ({ ...(opts[x.entity] || {}), ...x }));
    this._camsSig = confs.map((x) => x.entity).sort().join(',');
    this._cams = confs.filter((x) => h.states[x.entity]).map((x) => buildCamera(h, x, c, this.t.bind(this)));
    this._camMap = new Map(this._cams.map((x) => [x.id, x]));
    this._frigateMap = new Map(this._cams.map((x) => [`${x.instance}|${x.frigate}`, x]));
    this._instances = [...new Set(this._cams.map((x) => x.instance))];
  }

  _renderSkeleton() {
    const t = this.t.bind(this);
    const title = this._config.title ?? t('title');
    this.shadowRoot.innerHTML = `
<style>${STYLES}</style>
<div class="root">
  <header class="top">
    <div class="brand"><span class="logo">${icon('dome')}</span><span class="ttl">${esc(title)}</span></div>
    <div class="spacer"></div>
    <div class="online"></div>
    <div class="clock"><span class="ct"></span><span class="cd"></span></div>
    ${this._isAdmin() ? `<button class="ib" data-action="edit" title="${esc(t('edit_grid'))}">${icon('edit')}</button>` : ''}
    <button class="ib" data-action="toggle-alerts" title="${esc(t('events'))}">${icon('bell')}</button>
    <button class="ib" data-action="fullscreen" title="${esc(t('fullscreen'))}">${icon('fs')}</button>
  </header>
  <div class="body">
    <main class="main">
      <div class="editbar" hidden></div>
      <div class="grid-wrap"><div class="grid"></div></div>
      <div class="ctrl"></div>
      <div class="tl"></div>
      <div class="ctrl ctrl-b"></div>
      <div class="ptz"></div>
    </main>
    <div class="scrim" data-action="close-drawers"></div>
    <aside class="alerts">
      <div class="al-h"><span>${esc(t('recent_events'))}</span>
        <button class="ib sm" data-action="refresh-recent" title="${esc(t('refresh'))}">${icon('refresh')}</button>
        <button class="btn sm" data-action="open-gallery">${esc(t('show_all'))}</button>
      </div>
      <div class="al-list"></div>
    </aside>
  </div>
  <div class="modal-host"></div>
  <div class="toast"></div>
</div>`;
    this._root = this.$('.root');
    this._root.classList.add('no-anim');
    setTimeout(() => this._root?.classList.remove('no-anim'), 400);
    this._root.addEventListener('click', (e) => this._onClick(e));
    this._root.addEventListener('dblclick', (e) => this._onDblClick(e));
    this._root.addEventListener('change', (e) => this._onChange(e));
    this._bindDnd();
    this._bindSwipe();
    this._bindZoom();
    if (!this._cams.length) {
      this.$('.grid-wrap').innerHTML = `<div class="empty">${icon('warn')}<p>${esc(t('no_cameras'))}</p></div>`;
    }
  }

  /* ---------- Größe & Höhe ---------- */
  _onResize(initial) {
    const w = this.getBoundingClientRect().width || window.innerWidth;
    const size = w < 640 ? 'phone' : w < 1100 ? 'tablet' : 'desktop';
    if (size !== this._size || initial === true) {
      const prev = this._size;
      this._size = size;
      this._root.classList.remove('s-phone', 's-tablet', 's-desktop');
      this._root.classList.add('s-' + size);
      this._root.classList.toggle('alerts-open', size === 'desktop' && this._alertsOpen);
      if (initial !== true && (prev === 'phone') !== (size === 'phone')) {
        this._sel = 0;
        this._renderGrid();
        this._renderEditBar();
      }
      if (this._timeline) this._renderCtrl();
    }
    this._placePop?.();
    this._fitHeight();
    this._updateScrollMode();
  }

  _fitHeight() {
    if (!this._root) return;
    const hc = this._config.height;
    if (hc && hc !== 'auto') {
      this._root.style.setProperty('--fsc-height', typeof hc === 'number' ? hc + 'px' : hc);
      return;
    }
    if (this._root.classList.contains('pfs') || document.fullscreenElement) return;
    const top = clamp(this.getBoundingClientRect().top + (window.scrollY || 0), 0, 400);
    this._root.style.setProperty('--fsc-height', Math.max(380, window.innerHeight - top) + 'px');
  }

  _updateScrollMode() {
    const wrap = this.$('.grid-wrap');
    if (!wrap || !this._grids) return;
    const def = this._currentDef();
    let scroll = false;
    if (def && def.slots > 1) {
      const r = wrap.getBoundingClientRect();
      if (r.width && r.height) {
        // Wenn 16:9-Kacheln deutlich nicht passen → scrollbares Raster
        const cellH = (r.width / def.cols) * (9 / 16);
        scroll = r.width / r.height < 0.95 || cellH * def.rows > r.height * 1.6;
      }
    }
    this._root.classList.toggle('scroll-grid', scroll);
  }

  /* ---------- Timer & Abos ---------- */
  _startTimers() {
    this._stopTimers();
    const tick = () => {
      const n = nowS();
      const ct = this.$('.ct'), cd = this.$('.cd');
      if (ct) ct.textContent = this._fmt.hms(n);
      if (cd) cd.textContent = this._fmt.day(n);
      if (this._mode === 'live' && this._timeline) {
        this._timeline.setPlayhead(null, true);
        this._updateTimeDisplay();
      }
    };
    tick();
    this._timers.push(setInterval(tick, 1000));
    this._timers.push(setInterval(() => this._loadRecent(), 60000));
    this._timers.push(setInterval(() => this._renderAlerts(), 30000));
    this._timers.push(setInterval(() => this._tlEnsureData(), 60000));
    if (this._mode === 'rec') this._startClock();
  }
  _stopTimers() {
    this._timers.forEach((x) => clearInterval(x));
    this._timers = [];
  }
  async _subscribe() {
    if (this._unsubs) return;
    this._unsubs = [];
    const unGrid = await this._subscribeGrids();
    if (unGrid) { if (this._unsubs) this._unsubs.push(unGrid); else unGrid(); }
    for (const inst of this._instances || []) {
      try {
        const un = await this.api.subscribeEvents(inst, () => this._debouncedRecent());
        if (this._unsubs) this._unsubs.push(un); else un();
      } catch (e) { /* Polling bleibt aktiv */ }
    }
  }
  _unsubscribe() {
    const u = this._unsubs;
    this._unsubs = null;
    clearTimeout(this._recT);
    this._recT = null;
    (u || []).forEach((f) => { try { if (typeof f === 'function') f(); } catch (e) { /* ignore */ } });
  }
  /** Frigate meldet Ereignisse bei Bewegung teils im Sekundentakt: höchstens
   *  alle 5 s nachladen, frühestens 1,5 s nach der ersten Meldung. */
  _debouncedRecent() {
    if (this._recT) return;
    const wait = Math.max(1500, (this._recLast || 0) + 5000 - Date.now());
    this._recT = setTimeout(() => {
      this._recT = null;
      this._recLast = Date.now();
      this._loadRecent();
      this._tlEnsureData(true);
    }, wait);
  }

  /* ---------- Aktualisierung aus hass ---------- */
  _scheduleUpdate() {
    if (this._updPending) return;
    this._updPending = true;
    const since = Date.now() - (this._lastUpd || 0);
    setTimeout(() => {
      this._updPending = false;
      this._lastUpd = Date.now();
      this._updateDynamic(false);
    }, Math.max(0, 400 - since));
  }

  _updateDynamic(force) {
    const h = this._hass;
    if (!h || !this._built) return;
    if (!this._config.cameras) {
      const sig = Object.keys(h.states).filter((id) => isFrigateCamera(h, id) && !this._config.exclude.includes(id)).sort().join(',');
      if (sig !== this._camsSig) { this._teardown(true); this._init(); return; }
    }
    for (const lv of this._lives.values()) lv.hass = h;
    let online = 0;
    let occTrigger = false;
    for (const cam of this._cams) {
      const s = this._camStatus(cam);
      if (!s.offline) online++;
      const sig = JSON.stringify(s);
      if (!force && cam._sig === sig) continue;
      const prevOcc = cam._occ || 0;
      cam._occ = s.objects.reduce((a, o) => a + o.n, 0);
      if (cam._occ > prevOcc && !force) occTrigger = true;
      cam._sig = sig;
      cam._status = s;
      this._updateTileOverlay(cam.id);
    }
    const on = this.$('.online');
    if (on) {
      on.textContent = this.t('camera_count', { a: online, b: this._cams.length });
      on.classList.toggle('warn', online < this._cams.length);
    }
    if (occTrigger) this._debouncedRecent();
  }

  _camStatus(cam) { return cameraStatus(this._hass, cam); }

  _applyActive() {
    const active = this._mode === 'live' && document.visibilityState !== 'hidden';
    for (const lv of this._lives.values()) lv.setActive(active);
  }

  /* ---------- Raster-Konfiguration (bearbeitbar) ---------- */
  _gridId() { return this._size === 'phone' ? 'phone' : 'main'; }
  get _grid() { return this._grids[this._gridId()]; }
  set _grid(g) { this._grids[this._gridId()] = g; }

  _gridDefOf(g) { return LAYOUTS[g.layout] || customDef(g.cols, g.rows); }
  _currentDef() {
    if (!this._grids) return null;
    return this._max ? LAYOUTS['1'] : this._gridDefOf(this._grid);
  }

  /** Start-Raster (und „Zurücksetzen“): alle Kameras in der eingestellten Reihenfolge. */
  _defaultGrid(id) {
    const all = this._cams.map((c) => c.id);
    if (id === 'phone') return this._fitSlots({ layout: 'custom', cols: 1, rows: Math.max(1, all.length), slots: all });
    const a = autoLayout(all.length);
    return this._fitSlots({ layout: 'custom', cols: a.cols, rows: a.rows, slots: all });
  }

  /** Passt die Kachelliste an das Layout an (Länge, unbekannte Kameras, Duplikate). */
  _fitSlots(g, fillUnused) {
    const out = { layout: LAYOUTS[g.layout] ? g.layout : 'custom' };
    if (out.layout === 'custom') { out.cols = clamp(Number(g.cols) || 1, 1, MAX_COLS); out.rows = clamp(Number(g.rows) || 1, 1, 30); }
    const n = this._gridDefOf(out).slots;
    const seen = new Set();
    const slots = (g.slots || []).slice(0, n).map((x) => {
      if (!x || !this._camMap.has(x) || seen.has(x)) return null;
      seen.add(x);
      return x;
    });
    while (slots.length < n) slots.push(null);
    if (fillUnused) {
      const unused = this._cams.map((c) => c.id).filter((id) => !seen.has(id));
      for (let i = 0; i < slots.length && unused.length; i++) if (!slots[i]) slots[i] = unused.shift();
    }
    out.slots = slots;
    return out;
  }

  _gridCams() {
    if (this._max) return [this._max];
    return this._grid.slots.filter(Boolean);
  }

  _setGrid(g, opts = {}) {
    this._grid = this._fitSlots(g, opts.fill);
    this._sel = clamp(this._sel, 0, this._grid.slots.length - 1);
    this._renderGrid();
    this._renderEditBar();
    this._tlEnsureData();
    this._saveGrids();
  }

  /*
   * Das Raster gilt für alle Benutzer und Geräte (Handy hat ein eigenes). Es liegt im gemeinsamen
   * Frontend-Speicher von Home Assistant: lesen dürfen alle, schreiben nur Administratoren.
   */
  _dataKey() { return 'frigate_surveillance_card_' + this._gridName(); }

  _saveGrids() {
    if (!this._isAdmin()) return;
    clearTimeout(this._saveT);
    // Solange gespeichert wird, ältere Rückmeldungen aus dem Abo ignorieren (sonst springt das Raster kurz zurück)
    const seq = this._saveSeq = (this._saveSeq || 0) + 1;
    const done = () => { if (seq === this._saveSeq) this._savePending = false; };
    this._savePending = true;
    this._saveT = setTimeout(() => {
      const grids = JSON.parse(JSON.stringify(this._grids));
      if (this._sharedOk === false) { this._store({ grids }); done(); return; }
      this._store({ shared: grids });
      Promise.resolve(this._hass.callWS({ type: 'frontend/set_system_data', key: this._dataKey(), value: { grids, v: 1 } }))
        .catch(() => this._toast(this.t('save_failed')))
        .finally(done);
    }, 400);
  }

  /** Abo auf das gemeinsame Raster – Änderungen eines Admins erscheinen sofort überall. */
  async _subscribeGrids() {
    const conn = this._hass?.connection;
    try {
      if (!conn?.subscribeMessage) throw new Error('no connection');
      return await conn.subscribeMessage((ev) => this._onSharedGrids(ev?.value), { type: 'frontend/subscribe_system_data', key: this._dataKey() });
    } catch (e) {
      // Home Assistant zu alt für gemeinsame Daten: Raster bleibt pro Browser gespeichert
      this._sharedOk = false;
      const g = this._store().grids;
      if (g) this._applyGrids(g);
      return null;
    }
  }

  _onSharedGrids(value) {
    this._sharedOk = true;
    if (!this._built || this._edit || this._savePending) return;
    const grids = value?.grids;
    if (grids) {
      this._store({ shared: grids });
      this._applyGrids(grids);
      return;
    }
    this._store({ shared: null });
    if (this._isAdmin() && !this._migrated) { this._migrated = true; this._migrateGrids(); return; }
    this._applyGrids({});
  }

  /** Noch kein gemeinsames Raster: das bisherige eigene Raster eines Admins übernehmen. */
  async _migrateGrids() {
    let grids = null;
    try {
      const r = await this._hass.callWS({ type: 'frontend/get_user_data', key: this._dataKey() });
      grids = r?.value?.grids || null;
    } catch (e) { /* ignore */ }
    grids = grids || this._store().grids || null;
    this._applyGrids(grids || {});
    if (grids) this._saveGrids();
  }

  _applyGrids(grids) {
    if (!this._built) return;
    let changed = false;
    for (const id of ['main', 'phone']) {
      const g = grids[id] ? this._fitSlots(grids[id]) : this._defaultGrid(id);
      if (JSON.stringify(g) !== JSON.stringify(this._grids[id])) { this._grids[id] = g; changed = true; }
    }
    if (!changed) return;
    this._sel = clamp(this._sel, 0, this._grid.slots.length - 1);
    this._renderGrid();
    this._renderEditBar();
    this._tlEnsureData();
  }

  /* ---------- Raster darstellen ---------- */
  _liveEl(camId, mode) {
    let lv = this._lives.get(camId);
    if (!lv) {
      lv = document.createElement(LIVE_TAG);
      lv.setup(this, this.cam(camId));
      lv.hass = this._hass;
      lv.setMuted(true);
      this._lives.set(camId, lv);
    }
    lv.setMode(mode);
    lv.setActive(document.visibilityState !== 'hidden');
    return lv;
  }

  _renderGrid() {
    const grid = this.$('.grid');
    if (!grid || !this._cams.length) return;
    const def = this._currentDef();
    const slots = this._max ? [this._max] : this._grid.slots;
    const rec = this._mode === 'rec';
    const editing = this._edit && !this._max;
    this._sel = clamp(this._sel, 0, slots.length - 1);
    grid.classList.toggle('single', def.slots === 1);
    grid.classList.toggle('editing', editing);
    grid.style.gridTemplateColumns = `repeat(${def.cols}, minmax(0, 1fr))`;
    grid.style.gridTemplateRows = `repeat(${def.rows}, minmax(0, 1fr))`;
    const liveCount = slots.filter(Boolean).length;
    const liveMode = this._max || def.slots === 1 || (this._config.grid_live && liveCount <= this._config.max_live_streams) ? 'live' : 'snapshot';
    this._tiles = this._tiles || [];
    const used = new Set();
    slots.forEach((camId, i) => {
      let tile = this._tiles[i];
      if (!tile) {
        tile = document.createElement('div');
        tile.className = 'tile';
        tile.dataset.action = 'tile';
        tile.innerHTML = `<div class="media"></div><div class="t-top"><span class="t-name"></span><span class="t-badges"></span></div><div class="t-acts"></div><div class="t-edit"></div>`;
        this._tiles[i] = tile;
      }
      tile.dataset.slot = i;
      const cell = def.cells[i];
      tile.style.gridColumn = `${cell.c + 1} / span ${cell.s}`;
      tile.style.gridRow = `${cell.r + 1} / span ${cell.s}`;
      tile.classList.toggle('sel', i === this._sel && slots.length > 1);
      tile.classList.toggle('rec', rec);
      const media = tile.querySelector('.media');
      if (!camId) {
        tile.classList.add('empty');
        tile.removeAttribute('data-cam');
        tile.draggable = false;
        media.innerHTML = `<div class="hint">${icon('video')}<span>${esc(this.t(editing ? 'pick_camera' : this._isAdmin() ? 'empty_tile' : 'empty_tile_ro'))}</span></div>`;
        tile.querySelector('.t-name').textContent = '';
        tile.querySelector('.t-badges').innerHTML = '';
        tile.querySelector('.t-acts').innerHTML = '';
      } else {
        used.add(camId);
        tile.classList.remove('empty');
        tile.dataset.cam = camId;
        tile.draggable = this._isAdmin() && !isTouch();
        const el = rec ? this._recTile(camId).el : this._liveEl(camId, liveMode);
        if (el.parentElement !== media || media.children.length !== 1) media.replaceChildren(el);
        tile.querySelector('.t-name').textContent = this.cam(camId).name;
        this._renderTileActions(tile, camId);
        this._updateTileOverlay(camId);
      }
      this._applyZoom(tile);
      const ed = tile.querySelector('.t-edit');
      if (editing) {
        ed.innerHTML = `<span class="t-slot">${i + 1}</span>
          <select data-change="slot-cam" data-slot="${i}">
            <option value="">${esc(this.t('empty_slot'))}</option>
            ${this._cams.map((c) => `<option value="${esc(c.id)}" ${c.id === camId ? 'selected' : ''}>${esc(c.name)}${c.id !== camId && slots.includes(c.id) ? ' ⇄' : ''}</option>`).join('')}
          </select>
          ${camId ? `<button class="ib sm" data-action="slot-clear" data-slot="${i}" title="${esc(this.t('remove'))}">${icon('close')}</button>` : ''}`;
      } else ed.innerHTML = '';
      if (grid.children[i] !== tile) grid.insertBefore(tile, grid.children[i] || null);
    });
    for (let i = slots.length; i < this._tiles.length; i++) this._tiles[i]?.remove();
    this._tiles.length = slots.length;
    for (const [id, lv] of this._lives) if (rec || !used.has(id)) { lv.remove(); this._lives.delete(id); }
    for (const [id, r] of this._recs) if (!rec || !used.has(id)) { r.destroy(); this._recs.delete(id); }
    if (rec) this._syncRecs();
    this._updateScrollMode();
    this._renderPtz();
    if (!rec) for (const id of used) if (this.cam(id).ptz !== null) this._checkPtz(id);
    this._tlApply?.();
  }

  _renderTileActions(tile, camId) {
    const t = this.t.bind(this);
    const muted = this._mode === 'rec' ? this._recs.get(camId)?.video.muted !== false : this._lives.get(camId)?.muted !== false;
    const isMax = this._max === camId;
    const ptz = this._mode === 'live' && this.cam(camId)?.ptz;
    tile.querySelector('.t-acts').innerHTML = `
      ${ptz ? `<button class="ib ${this._ptzCam === camId ? 'on' : ''}" data-action="toggle-ptz" title="${esc(t('ptz'))}">${icon('ptz')}</button>` : ''}
      <button class="ib" data-action="tile-mute" title="${esc(muted ? t('unmute') : t('mute'))}">${icon(muted ? 'volOff' : 'volOn')}</button>
      <button class="ib" data-action="tile-snap" title="${esc(t('save_frame'))}">${icon('shot')}</button>
      <button class="ib" data-action="tile-max" title="${esc(isMax ? t('restore') : t('maximize'))}">${icon(isMax ? 'shrink' : 'expand')}</button>`;
  }

  _updateTileOverlay(camId) {
    const cam = this.cam(camId);
    if (!cam) return;
    const s = cam._status || this._camStatus(cam);
    const live = this._mode === 'live';
    for (const tile of this._tiles || []) {
      if (!tile || tile.dataset.cam !== camId) continue;
      tile.classList.toggle('motion', live && !!s.motion && !s.offline);
      tile.querySelector('.t-badges').innerHTML = live ? [
        ...s.objects.map((o) => `<span class="chip" style="--c:${labelColor(o.label)}">${esc(this.label(o.label))}${o.n > 1 ? ' ' + o.n : ''}</span>`),
        s.motion && !s.offline ? `<span class="mob" title="${esc(this.t('motion'))}">${icon('motion')}</span>` : '',
        s.rec && !s.offline ? '<span class="recb">REC</span>' : '',
      ].join('') : '';
    }
  }

  _selectTile(i) {
    const slots = this._max ? [this._max] : this._grid.slots;
    const prev = this._sel;
    this._sel = clamp(i, 0, slots.length - 1);
    for (const tl of this._tiles) tl?.classList.toggle('sel', Number(tl.dataset.slot) === this._sel && slots.length > 1);
    if (prev !== this._sel) this._tlEnsureData();
  }
  _selectedCam() {
    if (this._max) return this._max;
    const slots = this._grid.slots;
    return slots[this._sel] || slots.find(Boolean) || null;
  }

  _maximize(camId) {
    if (!camId) return;
    this._max = camId;
    this._sel = 0;
    this._renderGrid();
    this._renderEditBar();
    this._renderCtrl();
    this._tlEnsureData();
    this._backSync();
  }
  _unmax() {
    const prev = this._max;
    this._max = null;
    const idx = this._grid.slots.indexOf(prev);
    if (idx >= 0) this._sel = idx;
    this._renderGrid();
    this._renderEditBar();
    this._renderCtrl();
    this._tlEnsureData();
    this._backSync();
  }
  _maxStep(dir) {
    const list = this._grid.slots.filter(Boolean);
    const all = list.length > 1 ? list : this._cams.map((c) => c.id);
    if (!this._max || all.length < 2) return;
    const idx = Math.max(0, all.indexOf(this._max));
    this._maximize(all[(idx + dir + all.length) % all.length]);
  }

  /* ---------- Bearbeiten-Modus ---------- */
  _renderEditBar() {
    const bar = this.$('.editbar');
    if (!bar) return;
    const on = this._edit && !this._max;
    bar.hidden = !on;
    this.$('[data-action="edit"]')?.classList.toggle('on', this._edit);
    if (!on) { this._updateScrollMode(); return; }
    const t = this.t.bind(this);
    const g = this._grid;
    const def = this._gridDefOf(g);
    const presets = ['1', '2', '4', '6', '8', '9', '13', '16'];
    const maxRows = this._size === 'phone' ? 30 : MAX_ROWS;
    bar.innerHTML = `
      <span class="eb-t">${icon('edit')}<span>${esc(t('edit_grid'))}</span></span>
      <div class="seg">${presets.map((k) => `<button class="${g.layout === k ? 'on' : ''}" data-action="grid-layout" data-layout="${k}" title="${LAYOUTS[k].slots}">${layoutIcon(LAYOUTS[k])}</button>`).join('')}</div>
      <div class="stepper"><span>${esc(t('columns'))}</span>
        <button class="ib sm" data-action="grid-dim" data-k="cols" data-d="-1" ${def.cols <= 1 ? 'disabled' : ''}>−</button><b>${def.cols}</b>
        <button class="ib sm" data-action="grid-dim" data-k="cols" data-d="1" ${def.cols >= MAX_COLS ? 'disabled' : ''}>+</button></div>
      <div class="stepper"><span>${esc(t('rows'))}</span>
        <button class="ib sm" data-action="grid-dim" data-k="rows" data-d="-1" ${def.rows <= 1 ? 'disabled' : ''}>−</button><b>${def.rows}</b>
        <button class="ib sm" data-action="grid-dim" data-k="rows" data-d="1" ${def.rows >= maxRows ? 'disabled' : ''}>+</button></div>
      <button class="btn" data-action="grid-fill">${esc(t('fill'))}</button>
      <button class="btn" data-action="grid-reset">${esc(t('reset'))}</button>
      <div class="grow"></div>
      <button class="btn pri" data-action="edit">${icon('check')}<span>${esc(t('done'))}</span></button>`;
    this._updateScrollMode();
  }

  _a_edit() {
    if (!this._isAdmin()) return;
    this._edit = !this._edit;
    if (this._edit && this._max) { this._max = null; this._backSync(); }
    this._renderEditBar();
    this._renderGrid();
    this._renderCtrl();
    if (!this._edit) this._saveGrids();
  }
  _a_grid_layout(el) { this._setGrid({ layout: el.dataset.layout, slots: this._grid.slots }, { fill: true }); }
  _a_grid_dim(el) {
    const def = this._gridDefOf(this._grid);
    const cols = el.dataset.k === 'cols' ? def.cols + Number(el.dataset.d) : def.cols;
    const rows = el.dataset.k === 'rows' ? def.rows + Number(el.dataset.d) : def.rows;
    this._setGrid({ layout: 'custom', cols, rows, slots: this._grid.slots }, { fill: true });
  }
  _a_grid_fill() { this._setGrid(this._grid, { fill: true }); }
  _a_grid_reset() { this._setGrid(this._defaultGrid(this._gridId())); }
  _c_slot_cam(el) { this._assignToSlot(el.value || null, Number(el.dataset.slot)); }
  _a_slot_clear(el, e) {
    e.stopPropagation();
    this._assignToSlot(null, Number(el.dataset.slot));
  }
  _assignToSlot(camId, slot) {
    const slots = this._grid.slots.slice();
    const cur = camId ? slots.indexOf(camId) : -1;
    if (cur >= 0 && cur !== slot) slots[cur] = slots[slot];
    slots[slot] = camId;
    this._setGrid({ ...this._grid, slots });
  }

  /* ---------- PTZ ---------- */
  async _checkPtz(camId) {
    const cam = this.cam(camId);
    if (!cam || cam.ptz !== undefined) return;
    cam.ptz = null;
    try {
      const info = await this.api.ptzInfo(cam.instance, cam.frigate);
      const feats = info?.features || [];
      cam.ptz = feats.length || (info?.presets || []).length ? { features: feats, presets: info.presets || [] } : null;
    } catch (e) { cam.ptz = null; }
    if (cam.ptz) for (const tile of this._tiles || []) if (tile?.dataset.cam === camId) this._renderTileActions(tile, camId);
  }

  _renderPtz() {
    const box = this.$('.ptz');
    if (!box) return;
    const cam = this.cam(this._ptzCam);
    const visible = this._mode === 'live' && cam?.ptz && this._gridCams().includes(cam.id);
    if (!visible) { box.classList.remove('open'); return; }
    const t = this.t.bind(this);
    const f = cam.ptz.features;
    const pt = !f.length || f.some((x) => x.startsWith('pt'));
    const zoom = f.some((x) => x.startsWith('zoom'));
    box.innerHTML = `
      <div class="ptz-h"><b>${esc(cam.name)}</b><button class="ib sm" data-action="close-ptz">${icon('close')}</button></div>
      ${pt ? `<div class="ptz-pad">
        <span></span><button class="ib" data-ptz="move" data-arg="up">${icon('up')}</button><span></span>
        <button class="ib" data-ptz="move" data-arg="left">${icon('left')}</button><span></span><button class="ib" data-ptz="move" data-arg="right">${icon('right')}</button>
        <span></span><button class="ib" data-ptz="move" data-arg="down">${icon('down')}</button><span></span>
      </div>` : ''}
      ${zoom ? `<div class="ptz-row"><button class="ib" data-ptz="zoom" data-arg="out" title="${esc(t('zoom_out'))}">${icon('zout')}</button><button class="ib" data-ptz="zoom" data-arg="in" title="${esc(t('zoom_in'))}">${icon('zin')}</button></div>` : ''}
      ${cam.ptz.presets.length ? `<select data-change="ptz-preset"><option value="">${esc(t('presets'))} …</option>${cam.ptz.presets.map((p) => `<option>${esc(p)}</option>`).join('')}</select>` : ''}`;
    box.style.bottom = this._dockH(this.$('.main')) + 'px';
    box.classList.add('open');
    for (const b of box.querySelectorAll('[data-ptz]')) {
      const start = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } this._ptz(cam, b.dataset.ptz, b.dataset.arg); };
      const stop = () => this._ptz(cam, 'stop', '');
      b.addEventListener('pointerdown', start);
      b.addEventListener('pointerup', stop);
      b.addEventListener('pointercancel', stop);
    }
  }
  _ptz(cam, action, argument) {
    Promise.resolve(this._hass.callService('frigate', 'ptz', { entity_id: cam.id, action, argument: argument || '' }))
      .catch(() => this._toast(this.t('service_failed')));
  }
  _a_toggle_ptz(el) {
    const camId = el.closest('.tile')?.dataset.cam;
    this._ptzCam = this._ptzCam === camId ? null : camId;
    this._renderPtz();
    for (const tile of this._tiles || []) if (tile?.dataset.cam) this._renderTileActions(tile, tile.dataset.cam);
  }
  _a_close_ptz() {
    this._ptzCam = null;
    this._renderPtz();
    for (const tile of this._tiles || []) if (tile?.dataset.cam) this._renderTileActions(tile, tile.dataset.cam);
  }
  _c_ptz_preset(el) {
    const cam = this.cam(this._ptzCam);
    if (cam && el.value) this._ptz(cam, 'preset', el.value);
    el.value = '';
  }

  /* ---------- Drag & Drop (Kacheln tauschen) ---------- */
  _bindDnd() {
    const r = this._root;
    r.addEventListener('dragstart', (e) => {
      const tile = e.target.closest?.('.tile[data-cam]');
      if (!tile || this._max || !this._isAdmin() || e.target.closest?.('select')) { if (tile) e.preventDefault(); return; }
      e.dataTransfer.setData('text/plain', tile.dataset.cam);
      e.dataTransfer.effectAllowed = 'move';
    });
    r.addEventListener('dragover', (e) => {
      const tile = e.target.closest?.('.tile');
      if (!tile || this._max || !this._isAdmin()) return;
      e.preventDefault();
      this.$$('.tile.dragover').forEach((x) => x !== tile && x.classList.remove('dragover'));
      tile.classList.add('dragover');
    });
    r.addEventListener('dragleave', (e) => { e.target.closest?.('.tile')?.classList.remove('dragover'); });
    r.addEventListener('drop', (e) => {
      const tile = e.target.closest?.('.tile');
      this.$$('.tile.dragover').forEach((x) => x.classList.remove('dragover'));
      if (!tile || this._max || !this._isAdmin()) return;
      e.preventDefault();
      const camId = e.dataTransfer.getData('text/plain');
      if (!this.cam(camId)) return;
      const slot = Number(tile.dataset.slot);
      this._assignToSlot(camId, slot);
      this._selectTile(slot);
    });
  }

  /* Wischen im maximierten Bild */
  _bindSwipe() {
    let sx = null, sy = null;
    const wrap = this.$('.grid-wrap');
    wrap.addEventListener('touchstart', (e) => {
      // Zwei Finger (Zoom) oder gezoomtes Bild (Verschieben) sind kein Wischen
      const tile = e.target.closest?.('.tile[data-cam]');
      if (e.touches.length === 1 && !this._zoomOf(tile?.dataset.cam)) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } else sx = null;
    }, { passive: true });
    wrap.addEventListener('touchend', (e) => {
      if (sx == null || !this._max) { sx = null; return; }
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) this._maxStep(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- Eingaben ---------- */
  _onClick(e) {
    if (this._zoomEatsClick(e)) return;
    const el = e.target.closest('[data-action]');
    if (!el || !this._root.contains(el)) return;
    const fn = this['_a_' + el.dataset.action.replace(/-/g, '_')];
    if (fn) fn.call(this, el, e);
  }
  _onDblClick(e) {
    if (this._zoomEatsClick(e)) return;
    const tile = e.target.closest('.tile[data-cam]');
    if (!tile || this._edit || e.target.closest('.t-acts, .t-edit')) return;
    if (this._max) this._unmax(); else this._maximize(tile.dataset.cam);
  }
  _onChange(e) {
    const el = e.target.closest('[data-change]');
    if (!el) return;
    const fn = this['_c_' + el.dataset.change.replace(/-/g, '_')];
    if (fn) fn.call(this, el, e);
  }
  _onKey(e) {
    if (!this._built || !this.isConnected) return;
    const tag = (e.composedPath()[0]?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    if (this._pop) {
      // Offenes Auswahlmenü: Esc schließt, Pfeiltasten wandern durch die Einträge
      const items = [...this._pop.el.querySelectorAll('.pop-it, .cal-d:not(:disabled)')];
      const i = items.indexOf(this.shadowRoot.activeElement);
      if (e.key === 'Escape') { const a = this._pop.anchor; this._closePop(); a.focus?.({ preventScroll: true }); }
      else if (/^Arrow/.test(e.key) && items.length) {
        e.preventDefault();
        const step = { ArrowUp: this._pop.kind === 'cal' ? -7 : -1, ArrowDown: this._pop.kind === 'cal' ? 7 : 1, ArrowLeft: -1, ArrowRight: 1 }[e.key];
        items[clamp(i < 0 ? 0 : i + step, 0, items.length - 1)].focus({ preventScroll: true });
      }
      return;
    }
    const top = this.$('.modal-host')?.lastElementChild;
    if (e.key === 'Escape') {
      if (top) { this._closeModal(); return; }
      if (this._edit) { this._a_edit(); return; }
      if (this._max) { this._unmax(); return; }
    }
    if (top) {
      if (top.dataset.kind === 'event') {
        if (e.key === 'ArrowLeft') this._modalStep(-1);
        if (e.key === 'ArrowRight') this._modalStep(1);
        if (e.key === ' ' && this._evPlayer) { e.preventDefault(); this._evPlayer.toggle(); }
      }
      return;
    }
    if (e.key === ' ') { e.preventDefault(); this._togglePlay(); }
    else if (e.key === 'ArrowLeft') this._skip(-10);
    else if (e.key === 'ArrowRight') this._skip(10);
  }

  _a_toggle_alerts() {
    if (this._size === 'phone') { this._openGallery(); return; }
    if (this._size === 'tablet') { this._root.classList.toggle('alerts-open'); this._backSync(); return; }
    this._alertsOpen = !this._alertsOpen;
    this._root.classList.toggle('alerts-open', this._alertsOpen);
    this._store({ alerts: this._alertsOpen });
    setTimeout(() => this._updateScrollMode(), 250);
  }
  _a_close_drawers() { this._root.classList.remove('alerts-open'); this._backSync(); }
  _a_fullscreen(el) {
    const r = this._root;
    const exit = () => {
      if (document.fullscreenElement) document.exitFullscreen?.();
      r.classList.remove('pfs');
      el.innerHTML = icon('fs');
      setTimeout(() => this._fitHeight(), 100);
      this._backSync();
    };
    if (document.fullscreenElement || r.classList.contains('pfs')) { exit(); return; }
    const done = () => { el.innerHTML = icon('fsExit'); this._backSync(); };
    if (r.requestFullscreen) {
      r.requestFullscreen().then(() => {
        r.style.setProperty('--fsc-height', '100vh');
        done();
        const onFs = () => { if (!document.fullscreenElement) { document.removeEventListener('fullscreenchange', onFs); exit(); } };
        document.addEventListener('fullscreenchange', onFs);
      }).catch(() => { r.classList.add('pfs'); done(); });
    } else { r.classList.add('pfs'); done(); }
  }

  _a_tile(el, e) {
    if (e.target.closest('.t-edit')) return;
    const slot = Number(el.dataset.slot);
    const camId = el.dataset.cam;
    if (this._edit) { this._selectTile(slot); return; }
    if (this._size === 'phone' && camId && !this._max) { this._maximize(camId); return; }
    if (this._max && isTouch()) { el.classList.toggle('show-acts'); return; }
    const nowT = Date.now();
    const dbl = this._lastTap && this._lastTap.slot === slot && nowT - this._lastTap.t < 320 && isTouch();
    this._lastTap = { slot, t: nowT };
    if (dbl && camId) { if (this._max) this._unmax(); else this._maximize(camId); return; }
    this._selectTile(slot);
  }
  _a_tile_mute(el) {
    const camId = el.closest('.tile').dataset.cam;
    const rec = this._mode === 'rec';
    const target = rec ? this._recs.get(camId) : this._lives.get(camId);
    if (!target) return;
    const wasMuted = rec ? target.video.muted : target.muted;
    for (const lv of this._lives.values()) lv.setMuted(true);
    for (const r of this._recs.values()) r.video.muted = true;
    if (wasMuted) { if (rec) target.video.muted = false; else target.setMuted(false); }
    for (const tile of this._tiles) if (tile?.dataset.cam) this._renderTileActions(tile, tile.dataset.cam);
  }
  _a_tile_snap(el) {
    const camId = el.closest('.tile').dataset.cam;
    const cam = this.cam(camId);
    const stamp = new Date((this._mode === 'rec' ? this._clock.t : nowS()) * 1000).toISOString().replace(/[:.]/g, '-');
    if (this._mode === 'rec') {
      const v = this._recs.get(camId)?.video;
      if (!v?.videoWidth) return;
      const c = document.createElement('canvas');
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      try {
        c.toBlob((b) => {
          if (!b) return;
          const u = URL.createObjectURL(b);
          this._download(u, `${cam.frigate}_${stamp}.png`);
          setTimeout(() => URL.revokeObjectURL(u), 5000);
        }, 'image/png');
      } catch (e) { this._toast(this.t('service_failed')); }
      return;
    }
    const url = this._lives.get(camId)?.snapshotUrl();
    if (url) this._download(url, `${cam.frigate}_${stamp}.jpg`);
  }
  _a_tile_max(el) {
    const camId = el.closest('.tile').dataset.cam;
    if (this._max) this._unmax(); else this._maximize(camId);
  }
  _a_unmax() { this._unmax(); }
  _a_max_step(el) { this._maxStep(Number(el.dataset.dir)); }

  /* ---------- Ereignisse (Leiste) ---------- */
  async _fetchEvents(params, cams) {
    const byInst = new Map();
    for (const cam of cams || this._cams) {
      if (!byInst.has(cam.instance)) byInst.set(cam.instance, []);
      byInst.get(cam.instance).push(cam.frigate);
    }
    const all = [];
    let failed = 0;
    await Promise.all([...byInst].map(async ([inst, names]) => {
      try {
        const evs = await this.api.events(inst, { ...params, cameras: names });
        for (const ev of evs) { ev._inst = inst; this._events.set(ev.id, ev); all.push(ev); }
      } catch (e) { failed++; }
    }));
    if (failed && failed === byInst.size) throw new Error('frigate');
    all.sort((a, b) => b.start_time - a.start_time);
    return all;
  }

  async _loadRecent() {
    if (!this._built || !this._cams.length) return;
    try {
      const labels = Array.isArray(this._config.event_labels) && this._config.event_labels.length ? this._config.event_labels : undefined;
      this._recent = (await this._fetchEvents({ limit: this._config.events_limit, labels })).slice(0, this._config.events_limit);
      this._recentErr = false;
    } catch (e) {
      this._recentErr = true;
    }
    this._renderAlerts();
  }

  _evCam(ev) { return this.camByFrigate(ev._inst, ev.camera); }

  _relTime(t) {
    const d = nowS() - t;
    if (d < 60) return this.t('just_now');
    if (d < 3600) return this.t('min_ago', { n: Math.floor(d / 60) });
    if (d < 6 * 3600) return this.t('h_ago', { n: Math.floor(d / 3600) });
    return dayStart(t) === dayStart(nowS()) ? this._fmt.hm(t) : `${this._fmt.dm(t)} ${this._fmt.hm(t)}`;
  }

  _thumbHtml(ev, cls = '') {
    if (ev.thumbnail && typeof ev.thumbnail === 'string' && ev.thumbnail.length > 100) {
      return `<img class="ld ${cls}" alt="" src="data:image/jpeg;base64,${ev.thumbnail}">`;
    }
    return this._signedImg(this.api.pThumb(ev._inst, ev.id), cls);
  }
  _signedImg(path, cls = '') {
    const ready = this.api.signedNow(path);
    return ready ? `<img class="ld ${cls}" alt="" src="${esc(ready)}">` : `<img class="${cls}" alt="" data-sign="${esc(path)}">`;
  }

  _hydrateImages(container) {
    const imgs = container.querySelectorAll('img[data-sign]');
    if (!imgs.length) return;
    if (!this._imgIO) {
      this._imgIO = new IntersectionObserver((ents) => {
        for (const en of ents) {
          if (!en.isIntersecting) continue;
          const img = en.target;
          this._imgIO.unobserve(img);
          const path = img.dataset.sign;
          img.removeAttribute('data-sign');
          img.onload = () => img.classList.add('ld');
          this.api.sign(path).then((u) => { img.src = u; }).catch(() => {});
        }
      }, { rootMargin: '200px' });
    }
    imgs.forEach((img) => this._imgIO.observe(img));
  }

  _renderAlerts() {
    const list = this.$('.al-list');
    if (!list) return;
    if (this._recentErr && !this._recent.length) { list.innerHTML = `<div class="empty">${icon('warn')}<br>${esc(this.t('error_frigate'))}</div>`; return; }
    if (!this._recent.length) { list.innerHTML = `<div class="empty">${esc(this.t('no_events'))}</div>`; return; }
    const prevScroll = list.scrollTop;
    list.innerHTML = this._recent.map((ev) => {
      const cam = this._evCam(ev);
      const sub = evSubLabel(ev);
      const sc = evScore(ev);
      return `<div class="ev" data-action="open-event" data-id="${esc(ev.id)}" data-ctx="recent">
        <div class="ev-th">${this._thumbHtml(ev)}${ev.end_time ? '' : `<span class="livebadge">${esc(this.t('live_now'))}</span>`}</div>
        <div class="ev-tx">
          <div class="ev-t"><span class="chip" style="--c:${labelColor(ev.label)}">${esc(this.label(ev.label))}</span>${sub ? `<span class="ev-sub">${esc(sub)}</span>` : ''}${sc != null ? `<span class="ev-m" style="margin:0">${Math.round(sc * 100)}%</span>` : ''}</div>
          <div class="ev-m">${esc(cam?.name || ev.camera)} · ${esc(this._relTime(ev.start_time))}</div>
          <div class="ev-m">${esc(this._fmt.hms(ev.start_time))} · ${ev.end_time ? esc(this._fmt.dur(ev.end_time - ev.start_time)) : esc(this.t('ongoing'))}</div>
        </div>
        ${ev.retain_indefinitely ? `<span class="ev-fav">${icon('star')}</span>` : ''}
      </div>`;
    }).join('');
    list.scrollTop = prevScroll;
    this._hydrateImages(list);
  }
  _a_refresh_recent() { this._loadRecent(); }
}

/* ------------------------------------------------------------------ */
/*  Synchrone Wiedergabe im Raster + Zeitleiste                        */
/* ------------------------------------------------------------------ */

/** Position einer Wanduhrzeit t innerhalb eines geladenen Aufnahmefensters. */
function segPos(w, t) {
  if (!w.segs) return { inSeg: true, vt: Math.max(0, t - w.start) };
  for (const sg of w.segs) {
    if (t < sg.s) return { inSeg: false, vt: sg.off, next: sg.s };
    if (t < sg.e) return { inSeg: true, vt: sg.off + (t - sg.s) };
  }
  // Hinter der letzten Aufnahme: auf deren letztem Bild stehen bleiben
  const last = w.segs[w.segs.length - 1];
  return { inSeg: false, vt: last ? Math.max(0, last.off + (last.e - last.s) - 0.1) : null, next: null };
}

/** Wie weit ein Aufnahmefenster vor bzw. hinter der Zielzeit geladen wird (Sekunden). */
const REC_BACK = 600;
const REC_AHEAD = 1200;
/** Nahe am Live-Bild: neue Frigate-Abschnitte nachladen, sobald weniger als so viele Sekunden übrig sind. */
const EXT_AHEAD = 12;
/** Höchstens so oft (ms) nach neuen Abschnitten fragen. */
const EXT_POLL = 3000;
/** So lange (ms) am Ende der Aufnahme auf den nächsten Abschnitt warten, bevor es zu Live geht. */
const EDGE_WAIT = 20000;
/** Aus dem Live-Bild mindestens so weit (s) zurück, damit die Wiedergabe nicht ständig auf Frigate warten muss. */
const LIVE_MARGIN = 10;

/** Warten, bis cond() erfüllt ist (geprüft bei jedem ev-Ereignis), höchstens ms. */
function waitMedia(v, cond, ev, ms) {
  return new Promise((res) => {
    if (cond()) return res();
    const done = () => { clearTimeout(to); v.removeEventListener(ev, chk); res(); };
    const chk = () => { if (cond()) done(); };
    const to = setTimeout(done, ms);
    v.addEventListener(ev, chk);
  });
}

function clipSegments(segs, start, end) {
  if (!segs) return null;
  const out = [];
  let off = 0;
  for (const r of segs) {
    const s = Math.max(r.start_time, start), e = Math.min(r.end_time, end);
    if (e - s <= 0.05) continue;
    out.push({ s, e, off });
    off += e - s;
  }
  return out;
}

/** Abspieltempi im Aufnahme-Modus. */
const RATES = [0.5, 1, 2, 4, 8, 16];

function mergeRanges(list, gap = 2.5) {
  const out = [];
  for (const [s, e] of list) {
    const last = out[out.length - 1];
    if (last && s - last[1] <= gap) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}

/** Eine Kachel im Aufnahme-Modus: lädt 20-Minuten-Fenster und folgt der gemeinsamen Uhr. */
class RecTile {
  constructor(card, cam) {
    this.card = card;
    this.cam = cam;
    const el = document.createElement('div');
    el.className = 'rt';
    // Zwei Videos: eines spielt, das zweite lädt nahe am Live-Bild im Hintergrund neue Abschnitte und wird dann nahtlos getauscht
    el.innerHTML = `<video playsinline muted preload="auto"></video><video class="rt-sb" playsinline muted preload="auto"></video><canvas class="rt-frz" hidden></canvas><div class="rt-msg"></div><div class="spinner"></div>`;
    this.el = el;
    const [v1, v2] = el.querySelectorAll('video');
    this.video = v1;
    this.sbVideo = v2;
    this.frz = el.querySelector('canvas');
    this.frz.style.objectFit = card._config.fit;
    this.msg = el.querySelector('.rt-msg');
    this.player = new RecPlayer(v1, card);
    this.sbPlayer = new RecPlayer(v2, card);
    this.win = null;
    this.loading = false;
    this.noData = false;
    this.atEdge = false;
    this.edgeWait = false;
    this.edgeSince = 0;
    this.token = 0;
    this.waitSince = 0;
    for (const v of [v1, v2]) {
      v.muted = true;
      v.playsInline = true;
      v.style.objectFit = card._config.fit;
      this._bind(v);
    }
  }

  /** Ereignisse eines Videos – zählen nur, solange es das sichtbare ist. */
  _bind(v) {
    const el = this.el;
    const ready = () => {
      if (v !== this.video) return;
      el.classList.remove('buffering');
      this.waitSince = 0;
      if (v.readyState >= 2) this.stalls = 0;
      if (!this.loading && v.readyState >= 2) this._unfreeze();
    };
    v.addEventListener('waiting', () => {
      if (v !== this.video) return;
      el.classList.add('buffering');
      if (!this.waitSince) this.waitSince = Date.now();
    });
    v.addEventListener('playing', ready);
    v.addEventListener('canplay', ready);
    v.addEventListener('seeked', ready);
    v.addEventListener('error', () => {
      if (v !== this.video || this.loading || !this.win || this.win.empty) return;
      this.win = { start: this.win.start, end: this.win.end, empty: true, failed: true };
      this._unfreeze();
      this.card._syncTile(this);
    });
  }

  /** Ende des letzten geladenen Abschnitts (Wanduhrzeit). */
  lastEnd() {
    const s = this.win?.segs;
    return s?.length ? s[s.length - 1].e : null;
  }

  _setEdge(atEdge, wait) {
    this.atEdge = atEdge;
    this.edgeWait = wait;
    this.el.classList.toggle('edgewait', wait);
  }

  /**
   * Nahe am Live-Bild: nachsehen, ob Frigate neue Abschnitte gespeichert hat. Wenn ja, das
   * Fenster im zweiten Video laden, auf die aktuelle Zeit stellen und ohne Ruckler tauschen.
   */
  async _extend() {
    const w = this.win;
    if (this.extending || this.loading || !w || w.empty || !w.segs || (this.extFails || 0) >= 3) return;
    if (Date.now() - (this.lastPoll || 0) < EXT_POLL) return;
    this.extending = true;
    this.lastPoll = Date.now();
    const token = this.token;
    const card = this.card, api = card.api, cam = this.cam;
    const sb = this.sbVideo, sbp = this.sbPlayer;
    let swapped = false, started = false;
    try {
      const prevEnd = this.lastEnd() ?? w.start;
      const t0 = card._clock.t;
      // Fensteranfang beibehalten, damit die Zeitachse im Video gleich bleibt; nur sehr lange Fenster neu ansetzen
      const start = t0 - w.start > REC_BACK + REC_AHEAD ? Math.floor(t0 - REC_BACK) : w.start;
      const end = Math.floor(nowS());
      const segs = await api.recordings(cam.instance, cam.frigate, start, end);
      if (token !== this.token) return;
      segs.sort((a, b) => a.start_time - b.start_time);
      const cs = clipSegments(segs, start, end);
      if (!cs?.length || cs[cs.length - 1].e <= prevEnd + 0.5) return; // noch nichts Neues
      const win = { start, end, segs: cs, openEnd: true, loadedAt: nowS() };
      const at = () => segPos(win, card._clock.t).vt ?? 0;
      started = true;
      const used = await sbp.load([{ kind: 'hls', path: api.pVodRange(cam.instance, cam.frigate, start, end), offset: at() + 0.3, win }]);
      if (!used || token !== this.token) return;
      await waitMedia(sb, () => sb.readyState >= 3, 'canplay', 8000);
      if (token !== this.token || sb.readyState < 2) return;
      const vt = at();
      if (Math.abs(sb.currentTime - vt) > 0.15) {
        sb.currentTime = vt;
        await waitMedia(sb, () => !sb.seeking && sb.readyState >= 2, 'seeked', 3000);
      }
      if (token !== this.token || sb.readyState < 2 || card._mode !== 'rec') return;
      this.extFails = 0;
      this._swap(win);
      swapped = true;
    } catch (e) {
      this.extFails = (this.extFails || 0) + 1;
    } finally {
      this.extending = false;
      if (started && !swapped && this.sbVideo === sb) sbp.stop();
    }
  }

  _swap(win) {
    const old = this.video, oldP = this.player, nv = this.sbVideo;
    nv.muted = old.muted;
    nv.volume = old.volume;
    nv.playbackRate = old.playbackRate;
    this.video = nv;
    this.player = this.sbPlayer;
    this.sbVideo = old;
    this.sbPlayer = oldP;
    this.win = win;
    nv.classList.remove('rt-sb');
    old.classList.add('rt-sb');
    try { old.pause(); } catch (e) { /* ignore */ }
    this.el.classList.remove('buffering');
    this.waitSince = 0;
    this.edgeSince = 0;
    this._setEdge(false, false);
    this._unfreeze();
    this.card._syncTile(this);
    // Altes Video erst leeren, wenn das neue sicher zu sehen ist
    const tok = oldP.token;
    setTimeout(() => { if (this.sbVideo === old && oldP.token === tok) oldP.stop(); }, 500);
  }

  /** Letztes Bild stehen lassen, während neu geladen wird (sonst kurz schwarz). */
  freeze(src) {
    const s = src || this.video;
    const w = s?.videoWidth || s?.naturalWidth, h = s?.videoHeight || s?.naturalHeight;
    if (!w || !h || (s.readyState != null && s.readyState < 2)) return;
    try {
      this.frz.width = w;
      this.frz.height = h;
      this.frz.getContext('2d').drawImage(s, 0, 0, w, h);
      this.frz.hidden = false;
    } catch (e) { /* ignore */ }
  }
  _unfreeze() { this.frz.hidden = true; }

  isBuffering() {
    if (this.loading) return Date.now() - this.loadStart < 12000;
    if (this.edgeWait) return true; // wartet auf den nächsten Frigate-Abschnitt
    if (!this.win || this.win.empty || this.noData || this.atEdge) return false;
    if (this.video.readyState >= 3) return false;
    // Nach einem Sprung oder wenn das Video hängt: Uhr anhalten, aber höchstens 12 s
    return Date.now() - Math.max(this.lastSeek || 0, this.waitSince || 0) < 12000;
  }

  /** Nächste Zeit, ab der es Aufnahmen geben könnte (für das Überspringen von Lücken). */
  nextData(t) {
    if (this.loading || !this.win || this.win.failed) return null;
    if (this.win.empty) return this.win.end;
    const p = segPos(this.win, t);
    return p.inSeg ? t : (p.next ?? this.win.end);
  }

  setMsg(text) {
    this.noData = !!text;
    if (this._msgText === text) return;
    this._msgText = text;
    this.msg.textContent = text || '';
    this.el.classList.toggle('nodata', !!text);
  }

  seekTo(vt, tol) {
    const v = this.video;
    if (vt == null || Math.abs(v.currentTime - vt) <= tol) return;
    try { v.currentTime = vt; this.lastSeek = Date.now(); } catch (e) { /* ignore */ }
  }

  /** held: die gemeinsame Uhr steht kurz (eine andere Kachel puffert) – dann mit anhalten statt wegzulaufen. */
  sync(t, playing, rate, held = false) {
    if (this.loading || t == null) return;
    const w = this.win;
    const v = this.video;
    if (!w || t < w.start - 0.01 || t >= w.end - 0.2) {
      if (t < nowS() - 2) this.load(t);
      return;
    }
    if (w.empty) {
      this.atEdge = false;
      this.setMsg(this.card.t(w.failed ? 'playback_error' : 'no_recording_short'));
      if (!v.paused) v.pause();
      return;
    }
    const p = segPos(w, t);
    if (!p.inSeg && p.next == null && w.openEnd) {
      // Hinter der neuesten Aufnahme: Frigate legt Aufnahmen erst mit einigen
      // Sekunden Verzögerung ab. Auf dem letzten Bild warten (Uhr hält an) und
      // nachladen, sobald der nächste Abschnitt da ist – keine „Keine Aufnahme“-Meldung.
      this.setMsg('');
      if (!v.paused) v.pause();
      this.seekTo(p.vt, 0.3);
      if (!playing) { this.edgeSince = 0; this._setEdge(true, false); return; }
      if (!this.edgeSince) this.edgeSince = Date.now();
      const giveUp = Date.now() - this.edgeSince > EDGE_WAIT;
      this._setEdge(giveUp, !giveUp);
      this._extend();
      return;
    }
    this.edgeSince = 0;
    this._setEdge(false, false);
    if (!p.inSeg) {
      // Kurze Lücken zwischen zwei Frigate-Abschnitten nur überbrücken, ohne „Keine Aufnahme“ aufblitzen zu lassen
      if (!(p.next != null && p.next - t <= 2.5 && !this.noData)) this.setMsg(this.card.t('no_recording_short'));
      if (!v.paused) v.pause();
      this.seekTo(p.vt, 0.3);
      return;
    }
    this.setMsg('');
    // Kommt das Video nach dem Laden nicht in Gang (schwarzes Bild): einmal neu laden, dann Fehler zeigen
    if (v.readyState < 2 && !v.seeking && Date.now() - Math.max(this.lastSeek || 0, this.waitSince || 0) > 15000) {
      this.stalls = (this.stalls || 0) + 1;
      if (this.stalls <= 1) { this.load(t); return; }
      this.win = { start: w.start, end: w.end, empty: true, failed: true };
      this._unfreeze();
      this.setMsg(this.card.t('playback_error'));
      return;
    }
    const run = playing && !held;
    this.seekTo(p.vt, run ? Math.max(1.5, rate * 0.6) : 0.25);
    if (v.playbackRate !== rate) v.playbackRate = rate;
    if (run && v.paused) v.play().catch(() => {});
    else if (!run && !v.paused) v.pause();
    // Kurz vor dem Ende der geladenen Abschnitte schon nach neuen fragen
    if (playing && w.openEnd && w.segs) {
      const le = this.lastEnd();
      if (le != null && le - t < EXT_AHEAD) this._extend();
    }
  }

  async load(t) {
    const token = ++this.token;
    if (this.frz.hidden) this.freeze();
    this.loading = true;
    this.loadStart = Date.now();
    this.edgeSince = 0;
    this._setEdge(false, false);
    this.extFails = 0;
    this.el.classList.add('loading');
    this.setMsg('');
    const card = this.card, api = card.api, cam = this.cam;
    const n = nowS();
    // Großzügig vor der Zielzeit laden, damit „10 s zurück“ nur im Video springt
    const start = Math.floor(t - REC_BACK);
    const endH = Math.max(start + 1, Math.min(Math.ceil(t + REC_AHEAD), Math.floor(n)));
    const openEnd = endH >= Math.floor(n) - 1;
    // MP4 nur als Rückfallebene – klein halten, die Datei wird ganz geladen
    const startM = Math.floor(t - 5);
    const endM = Math.max(startM + 1, Math.min(Math.ceil(t + 600), Math.floor(n)));
    let segs = null;
    try {
      segs = await api.recordings(cam.instance, cam.frigate, start, endH);
      segs.sort((a, b) => a.start_time - b.start_time);
    } catch (e) { segs = null; }
    if (token !== this.token) return;
    const done = () => {
      this.loading = false;
      this.el.classList.remove('loading');
      if (this.win?.empty || this.video.readyState >= 2) this._unfreeze();
      card._syncTile(this);
    };
    const loadedAt = nowS();
    const segsH = clipSegments(segs, start, endH);
    if (segsH && !segsH.length) {
      this.player.stop();
      this.win = { start, end: Math.max(endH, Math.ceil(t) + 30), empty: true, openEnd, loadedAt };
      done();
      return;
    }
    const winH = { start, end: endH, segs: segsH, openEnd, loadedAt };
    const winM = { start: startM, end: endM, segs: clipSegments(segs, startM, endM), openEnd: endM >= Math.floor(n) - 1, loadedAt };
    const anchor = segsH && t < segsH[0].s ? segsH[0].s : t;
    const sources = [
      { kind: 'hls', path: api.pVodRange(cam.instance, cam.frigate, start, endH), offset: segPos(winH, anchor).vt ?? 0, win: winH },
      { kind: 'mp4', path: api.pClipMp4(cam.instance, cam.frigate, startM, endM), offset: segPos(winM, anchor).vt ?? 0, win: winM },
    ];
    try {
      const used = await this.player.load(sources);
      if (!used || token !== this.token) return;
      this.win = used.win;
      this.lastSeek = Date.now();
    } catch (e) {
      if (token !== this.token) return;
      this.win = { start, end: Math.max(endH, Math.ceil(t) + 60), empty: true, failed: true };
    }
    done();
  }

  destroy() {
    this.token++;
    this.player.stop();
    this.sbPlayer.stop();
    this.el.remove();
  }
}

/* ------------------------------------------------------------------ */
/*  Vorschau beim Überfahren der Zeitleiste („Trickplay“, nur Maus):   */
/*  je Kamera ein verstecktes Aufnahme-Video, das nur gespult wird.    */
/* ------------------------------------------------------------------ */
const TP_WIN = 1800;      // geladenes Fenster: ± 30 min um die Mausposition
const TP_MAX_CAMS = 3;    // so viele Kameras bleiben vorgeladen
const TP_IDLE = 60000;    // danach werden die Videos wieder freigegeben

class TrickPreview {
  constructor(card) {
    this.card = card;
    this.entries = new Map();
    this.el = null;
    this.cur = null;
  }

  _box() {
    const host = this.card.$('.tl');
    if (!host) return null;
    if (this.el && this.el.parentElement === host) return this.el;
    this.el?.remove();
    const el = document.createElement('div');
    el.className = 'tp';
    el.innerHTML = '<div class="tp-media"></div><div class="tp-msg"></div><div class="spinner"></div>'
      + '<div class="tp-cap"><span class="tp-cam"></span><span class="tp-time"></span></div>';
    host.appendChild(el);
    this.el = el;
    return el;
  }

  /** info: { x (Pixel in der Zeitleiste), t (Zeit), cam (Kamera-ID oder null = ausgewählte) } oder null */
  show(info) {
    clearTimeout(this._idleT);
    this._idleT = setTimeout(() => this.destroy(), TP_IDLE);
    const card = this.card;
    const camId = info && (info.cam || card._selectedCam());
    const cam = camId ? card.cam(camId) : null;
    if (!info || !cam || info.t > nowS() - 2) { this.hide(); return; }
    const el = this._box();
    if (!el) return;
    const hostW = el.parentElement.clientWidth;
    const W = el.offsetWidth || 240;
    el.style.left = `${Math.round(clamp(info.x - W / 2, 6, Math.max(6, hostW - W - 6)))}px`;
    const f = card._fmt;
    el.querySelector('.tp-cam').textContent = cam.name;
    el.querySelector('.tp-time').textContent = dayStart(info.t) === dayStart(nowS()) ? f.hms(info.t) : `${f.dm(info.t)} ${f.hms(info.t)}`;
    const e = this._entry(cam);
    const media = el.querySelector('.tp-media');
    if (e.video.parentElement !== media) media.replaceChildren(e.video);
    this.cur = e;
    e.target = info.t;
    el.classList.add('on');
    this._update(e);
  }

  hide() {
    this.cur = null;
    this.el?.classList.remove('on');
  }

  _entry(cam) {
    let e = this.entries.get(cam.id);
    if (e) {
      // zuletzt benutzt ans Ende, damit die älteste Kamera zuerst freigegeben wird
      this.entries.delete(cam.id);
      this.entries.set(cam.id, e);
      return e;
    }
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    // Kleiner Puffer: es wird nur gespult, nicht abgespielt
    e = { cam, video: v, player: new RecPlayer(v, this.card, { maxBufferLength: 2, maxMaxBufferLength: 4, backBufferLength: 0 }),
      win: null, loading: false, target: null, msg: '', token: 0 };
    v.addEventListener('seeked', () => this._update(e));
    v.addEventListener('loadeddata', () => this._update(e));
    v.addEventListener('seeking', () => this._state(e));
    v.addEventListener('canplay', () => this._state(e));
    this.entries.set(cam.id, e);
    while (this.entries.size > TP_MAX_CAMS) {
      const [id, old] = this.entries.entries().next().value;
      old.token++;
      old.player.stop();
      this.entries.delete(id);
    }
    return e;
  }

  _state(e) {
    if (e !== this.cur || !this.el) return;
    const v = e.video;
    this.el.classList.toggle('busy', e.loading || (!e.msg && (v.seeking || v.readyState < 2)));
    this.el.classList.toggle('nodata', !!e.msg);
    this.el.querySelector('.tp-msg').textContent = e.msg;
  }

  _update(e) {
    const t = e.target;
    if (t == null || e.loading) { this._state(e); return; }
    const w = e.win;
    if (!w || t < w.start || t >= w.end - 0.5 || (w.failed && Date.now() > w.retry)) { this._load(e, t); return; }
    let msg = '';
    if (w.empty) msg = this.card.t(w.failed ? 'playback_error' : 'no_recording_short');
    else {
      let p = segPos(w, t);
      // Kurze Lücke: das nächste Bild zeigen
      if (!p.inSeg && p.next != null && p.next - t <= 3) p = segPos(w, p.next + 0.05);
      if (!p.inSeg) msg = this.card.t('no_recording_short');
      else {
        // Läuft noch ein Sprung, folgt der nächste nach „seeked“
        const v = e.video;
        if (!v.seeking && Math.abs(v.currentTime - p.vt) > 0.2) {
          try { v.currentTime = p.vt; } catch (err) { /* ignore */ }
        }
      }
    }
    e.msg = msg;
    this._state(e);
  }

  async _load(e, t) {
    const api = this.card.api, cam = e.cam;
    const token = ++e.token;
    e.loading = true;
    this._state(e);
    const start = Math.floor(t - TP_WIN);
    const end = Math.max(start + 1, Math.min(Math.ceil(t + TP_WIN), Math.floor(nowS())));
    let segs = null;
    try {
      segs = await api.recordings(cam.instance, cam.frigate, start, end);
      segs.sort((a, b) => a.start_time - b.start_time);
    } catch (err) { segs = null; }
    if (token !== e.token) return;
    const failed = { start, end, empty: true, failed: true, retry: Date.now() + 20000 };
    const cs = clipSegments(segs, start, end);
    if (cs && !cs.length) {
      e.player.stop();
      e.win = { start, end, empty: true };
    } else {
      const win = { start, end, segs: cs };
      try {
        const used = await e.player.load([{ kind: 'hls', path: api.pVodRange(cam.instance, cam.frigate, start, end), offset: segPos(win, t).vt ?? 0, win }]);
        if (token !== e.token) return;
        e.win = used ? used.win : failed;
      } catch (err) {
        if (token !== e.token) return;
        e.win = failed;
      }
    }
    e.loading = false;
    this._update(e);
  }

  destroy() {
    clearTimeout(this._idleT);
    for (const e of this.entries.values()) {
      e.token++;
      e.player.stop();
    }
    this.entries.clear();
    this.el?.remove();
    this.el = null;
    this.cur = null;
  }
}

const PlaybackMixin = {
  /* ---------- Steuerleiste ---------- */
  _buildTimeline() {
    this._timeline = new Timeline(this.$('.tl'), {
      fmt: this._fmt,
      t: this.t.bind(this),
      label: (l) => this.label(l),
      onSeek: (time, ev) => {
        if (ev?.cam && !this._max) {
          const i = this._grid.slots.indexOf(ev.cam);
          if (i >= 0) this._selectTile(i);
        }
        this._seek(time);
      },
      onScrub: (time) => this._updateTimeDisplay(time),
      onHover: (info) => this._tlPreview(info),
      onView: () => { this._tlEnsureData(); this._syncDateInput(); },
      onZoom: (span) => this._syncZoomBtns(span),
    });
    this._timeline.span = clamp(Number(this._config.timeline_hours) || 6, 1, 72) * 3600;
    this._renderCtrl();
    this._tlEnsureData();
  },

  _renderCtrl() {
    const box = this.$('.ctrl');
    if (!box) return;
    this._closePop();
    const t = this.t.bind(this);
    const maxNav = this._max ? `
      <div class="g maxnav">
        <button class="btn" data-action="unmax">${icon('left')}<span>${esc(t('overview'))}</span></button>
        <button class="ib" data-action="max-step" data-dir="-1">${icon('left')}</button>
        <button class="ib" data-action="max-step" data-dir="1">${icon('right')}</button>
      </div>` : '';
    const transport = `
      <div class="g transport">
        <button class="ib" data-action="prev-ev" title="${esc(t('prev_event'))}">${icon('prev')}</button>
        <button class="ib" data-action="skip" data-s="-10" title="${esc(t('back10'))}">${icon('back10')}</button>
        <button class="ib play" data-action="play"></button>
        <button class="ib" data-action="skip" data-s="10" title="${esc(t('fwd10'))}">${icon('fwd10')}</button>
        <button class="ib" data-action="next-ev" title="${esc(t('next_event'))}">${icon('next')}</button>
      </div>`;
    const rate = `
      <button class="pick rate" data-action="pop-rate" title="${esc(t('speed'))}" aria-haspopup="listbox"><span class="pv">${esc(this._rateLabel(this._clock.rate))}</span>${icon('down')}</button>`;
    // Handy: Knöpfe unter die Zeitleiste, damit unten am Rand (Gestenleiste) nichts gezogen wird
    const phone = this._size === 'phone';
    const bottom = this.$('.ctrl-b');
    if (bottom) bottom.innerHTML = phone ? transport + rate : '';
    box.innerHTML = `
      ${maxNav}
      ${phone ? '' : transport}
      <button class="tdwrap" data-action="pop-cal" title="${esc(t('date'))}" aria-haspopup="dialog"><span class="tdisp"></span></button>
      ${phone ? '' : rate}
      <div class="grow"></div>
      <div class="g date dpill">
        <button class="ib" data-action="day" data-dir="-1" title="${esc(t('prev_day'))}">${icon('left')}</button>
        <button class="pick dbtn" data-action="pop-cal" title="${esc(t('date'))}" aria-haspopup="dialog">${icon('cal')}<span class="pv"></span></button>
        <button class="ib" data-action="day" data-dir="1" title="${esc(t('next_day'))}">${icon('right')}</button>
      </div>
      <div class="seg zoom">
        <button data-action="zoom" data-span="3600">1 h</button>
        <button data-action="zoom" data-span="21600">6 h</button>
        <button data-action="zoom" data-span="43200">12 h</button>
        <button data-action="zoom" data-span="86400">24 h</button>
      </div>
      <button class="btn livebtn" data-action="go-live">${icon('live')}<span>${esc(t('go_live'))}</span></button>`;
    this._renderCtrlState();
    this._syncDateInput();
    this._syncZoomBtns(this._timeline?.span);
  },

  _renderCtrlState() {
    const live = this._mode === 'live';
    const playing = live || this._clock.playing;
    const b = this.$('.ctrl [data-action="play"]');
    if (b) {
      b.innerHTML = icon(playing ? 'pause' : 'play');
      b.title = this.t(playing ? 'pause' : 'play');
    }
    this.$('.ctrl .livebtn')?.classList.toggle('on', live);
    this._root.classList.toggle('mode-rec', !live);
    this._updateTimeDisplay();
  },

  _updateTimeDisplay(scrubT) {
    const el = this.$('.tdisp');
    if (!el) return;
    const live = this._mode === 'live';
    let t, mode, cls;
    if (scrubT != null && this._timeline?.dragging) { t = scrubT; mode = '⇆'; cls = 'scrub'; }
    else if (live) { t = nowS(); mode = this.t('live_now'); cls = 'live'; }
    else { t = this._clock.t; mode = this._clock.playing ? `▶ ${this._rateLabel(this._clock.rate)}` : '❚❚'; cls = 'rec'; }
    if (t == null) return;
    const day = dayStart(t) === dayStart(nowS()) ? this.t('today') : this._fmt.dayShort(t);
    const html = `<span class="tmode">${esc(mode)}</span><span class="ttime">${esc(this._fmt.hms(t))}</span><span class="tdate">${esc(day)}</span>`;
    if (el._html !== html) { el._html = html; el.innerHTML = html; }
    el.className = 'tdisp ' + cls;
  },

  /** Beschriftung des Datumsknopfs und Sperre „nächster Tag“ an die Ansicht anpassen. */
  _syncDateInput() {
    if (!this._timeline) return;
    const ds = dayStart(Math.min(this._timeline.center, nowS()));
    const pv = this.$('.ctrl .dbtn .pv');
    const txt = this._dayName(ds);
    if (pv && pv.textContent !== txt) pv.textContent = txt;
    const next = this.$('.ctrl [data-action="day"][data-dir="1"]');
    if (next) next.disabled = ds >= dayStart(nowS());
  },
  _rateLabel(r) {
    try { return `${new Intl.NumberFormat(this._fmt.lang).format(r)}×`; } catch (e) { return `${r}×`; }
  },
  _dayName(ds) {
    const today = dayStart(nowS());
    if (ds === today) return this.t('today');
    if (ds === addDays(today, -1)) return this.t('yesterday');
    return this._fmt.day(ds);
  },

  /* ---------- Auswahlmenüs (Tempo, Kalender) ---------- */
  _openPop(anchor, kind, cls) {
    this._closePop();
    const el = document.createElement('div');
    el.className = `pop ${cls || ''}`;
    el.setAttribute('role', kind === 'cal' ? 'dialog' : 'listbox');
    this._root.appendChild(el);
    const off = (e) => {
      const path = e.composedPath();
      if (path.includes(el) || path.includes(anchor)) return;
      this._closePop();
      // Der Tipp daneben schließt nur das Menü und löst darunter nichts aus
      // (z. B. Kachel vergrößern). In der Steuerleiste wirkt er direkt.
      if (path.some((n) => n.classList?.contains('ctrl'))) return;
      const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => document.removeEventListener('click', eat, true), 500);
    };
    document.addEventListener('pointerdown', off, true);
    this._pop = { el, anchor, kind, off };
    anchor.classList.add('open');
    anchor.setAttribute('aria-expanded', 'true');
    this._backSync();
    return el;
  },
  /** Über dem Auslöser einblenden (Steuerleiste ist unten), sonst darunter. */
  _placePop() {
    const p = this._pop;
    if (!p) return;
    const r = this._root.getBoundingClientRect();
    const a = p.anchor.getBoundingClientRect();
    const pw = p.el.offsetWidth, ph = p.el.offsetHeight;
    const left = clamp(a.left - r.left + a.width / 2 - pw / 2, 8, Math.max(8, r.width - pw - 8));
    let top = a.top - r.top - ph - 8;
    const below = top < 8;
    if (below) top = Math.min(a.bottom - r.top + 8, Math.max(8, r.height - ph - 8));
    p.el.style.left = `${Math.round(left)}px`;
    p.el.style.top = `${Math.round(top)}px`;
    p.el.style.transformOrigin = `${Math.round(clamp(a.left - r.left + a.width / 2 - left, 0, pw))}px ${below ? 'top' : 'bottom'}`;
    if (!p.shown) { p.shown = true; requestAnimationFrame(() => p.el.classList.add('on')); }
  },
  _closePop() {
    const p = this._pop;
    if (!p) return;
    this._pop = null;
    document.removeEventListener('pointerdown', p.off, true);
    p.anchor.classList.remove('open');
    p.anchor.setAttribute('aria-expanded', 'false');
    p.el.remove();
    this._backSync();
  },
  _a_pop_rate(el) {
    if (this._pop?.anchor === el) { this._closePop(); return; }
    const pop = this._openPop(el, 'rate', 'pop-rate');
    const cur = this._clock.rate;
    pop.innerHTML = `<div class="pop-h">${esc(this.t('speed'))}</div>${RATES.map((r) => `
      <button class="pop-it ${r === cur ? 'on' : ''}" role="option" aria-selected="${r === cur}" data-action="set-rate" data-r="${r}">
        ${icon('check')}<span>${esc(this._rateLabel(r))}</span></button>`).join('')}`;
    this._placePop();
    pop.querySelector('.pop-it.on')?.focus({ preventScroll: true });
  },
  _a_set_rate(el) {
    this._clock.rate = Number(el.dataset.r) || 1;
    const pv = this.$('.ctrl .rate .pv');
    if (pv) pv.textContent = this._rateLabel(this._clock.rate);
    this._closePop();
    this._syncRecs();
    this._updateTimeDisplay();
  },
  _a_pop_cal(el) {
    if (this._pop?.anchor === el) { this._closePop(); return; }
    this._openPop(el, 'cal', 'pop-cal');
    const d = new Date(Math.min(this._timeline.center, nowS()) * 1000);
    this._pop.month = new Date(d.getFullYear(), d.getMonth(), 1);
    this._renderCal();
    this._placePop();
  },
  _a_cal_nav(el) {
    const p = this._pop;
    if (!p || p.kind !== 'cal') return;
    p.month = new Date(p.month.getFullYear(), p.month.getMonth() + Number(el.dataset.dir), 1);
    this._renderCal();
    this._placePop();
  },
  _a_cal_day(el) {
    const ds = Number(el.dataset.ds);
    this._closePop();
    if (!(ds <= nowS())) return;
    this._timeline.showRange(ds, addDays(ds, 1));
    this._syncDateInput();
  },
  _renderCal() {
    const p = this._pop;
    if (!p || p.kind !== 'cal') return;
    const lang = this._fmt.lang;
    const today = dayStart(nowS());
    const sel = dayStart(Math.min(this._timeline.center, nowS()));
    const m = p.month;
    const first = this._firstWeekday();
    const lead = (m.getDay() - first + 7) % 7;
    const start = new Date(m.getFullYear(), m.getMonth(), 1 - lead);
    const mk = (o) => { try { return new Intl.DateTimeFormat(lang, o); } catch (e) { return new Intl.DateTimeFormat('en', o); } };
    const wdFmt = mk({ weekday: 'short' });
    const wds = Array.from({ length: 7 }, (_, i) => wdFmt.format(new Date(2024, 0, 7 + first + i)).replace('.', '').slice(0, 2));
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      if (i === 35 && d.getMonth() !== m.getMonth()) break;
      const ds = d.getTime() / 1000;
      const cls = ['cal-d', d.getMonth() !== m.getMonth() && 'out', ds === today && 'today', ds === sel && 'sel'].filter(Boolean).join(' ');
      cells.push(`<button class="${cls}" data-action="cal-day" data-ds="${ds}" ${ds > today ? 'disabled' : ''}>${d.getDate()}</button>`);
    }
    const nextDis = new Date(m.getFullYear(), m.getMonth() + 1, 1).getTime() / 1000 > today;
    p.el.innerHTML = `
      <div class="cal-h">
        <button class="ib sm" data-action="cal-nav" data-dir="-1">${icon('left')}</button>
        <b>${esc(mk({ month: 'long', year: 'numeric' }).format(m))}</b>
        <button class="ib sm" data-action="cal-nav" data-dir="1" ${nextDis ? 'disabled' : ''}>${icon('right')}</button>
      </div>
      <div class="cal-g">${wds.map((w) => `<span class="wd">${esc(w)}</span>`).join('')}${cells.join('')}</div>
      <div class="cal-f">
        <button class="btn sm" data-action="cal-day" data-ds="${addDays(today, -1)}">${esc(this.t('yesterday'))}</button>
        <button class="btn sm" data-action="cal-day" data-ds="${today}">${esc(this.t('today'))}</button>
      </div>`;
  },
  /** Erster Wochentag (0 = So … 6 = Sa) aus den HA-Einstellungen bzw. der Sprache. */
  _firstWeekday() {
    const fw = this._hass?.locale?.first_weekday;
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    if (fw && days.includes(fw)) return days.indexOf(fw);
    try {
      const loc = new Intl.Locale(this._fmt.lang);
      const info = loc.getWeekInfo?.() || loc.weekInfo;
      if (info?.firstDay) return info.firstDay % 7;
    } catch (e) { /* ignore */ }
    return 1;
  },
  _syncZoomBtns(span) {
    for (const b of this.$$('.ctrl [data-action="zoom"]')) b.classList.toggle('on', span != null && Math.abs(Number(b.dataset.span) - span) < 60);
  },

  /* ---------- Modus & Uhr ---------- */
  _recTile(camId) {
    let r = this._recs.get(camId);
    if (!r) {
      r = new RecTile(this, this.cam(camId));
      this._recs.set(camId, r);
    }
    return r;
  },
  _syncTile(r) {
    if (this._mode === 'rec' && this._recs.get(r.cam.id) === r) r.sync(this._clock.t, this._clock.playing, this._clock.rate, this._held);
  },
  _syncRecs() {
    if (this._mode !== 'rec') return;
    for (const r of this._recs.values()) r.sync(this._clock.t, this._clock.playing, this._clock.rate, this._held);
  },

  _startClock() {
    if (this._clockT) return;
    this._clockLast = performance.now();
    this._clockT = setInterval(() => this._clockTick(), 200);
  },
  _stopClock() {
    clearInterval(this._clockT);
    this._clockT = null;
  },
  _clockTick() {
    if (this._mode !== 'rec') { this._stopClock(); return; }
    const c = this._clock;
    const p = performance.now();
    const dt = Math.min(1, (p - this._clockLast) / 1000);
    this._clockLast = p;
    const recs = [...this._recs.values()];
    // Puffert eine Kachel oder wartet sie auf den nächsten Abschnitt, halten alle gemeinsam an
    this._held = c.playing && !this._timeline.dragging && recs.some((r) => r.isBuffering());
    if (c.playing && !this._timeline.dragging) {
      if (!this._held) c.t += dt * c.rate;
      if (recs.length && recs.every((r) => (r.noData || r.atEdge) && !r.loading)) {
        // Bei der neuesten Aufnahme angekommen (der Rest ist noch nicht gespeichert) → Live
        if (recs.every((r) => r.atEdge || (r.win?.empty && r.win.openEnd))) { this._goLive(); return; }
        // Sonst über Lücken zur nächsten Aufnahme springen
        const next = Math.min(...recs.filter((r) => !r.atEdge).map((r) => r.nextData(c.t)).filter((x) => x != null));
        if (isFinite(next) && next > c.t + 1) c.t = next;
      }
      if (c.t >= nowS() - 2) { this._goLive(); return; }
    }
    this._syncRecs();
    this._timeline.setPlayhead(c.t, false);
    this._updateTimeDisplay();
  },

  /** Springt im ganzen Raster zur Zeit t (Aufnahme) bzw. zu Live, wenn t ≈ jetzt. */
  _seek(t, opts = {}) {
    if (t == null || !isFinite(t) || !this._timeline) return;
    this._timeline.attach();
    if (t >= nowS() - 3) { this._goLive(); return; }
    const wasLive = this._mode === 'live';
    this._mode = 'rec';
    this._clock.t = t;
    // Nach einem Ladefehler bei erneutem Springen wieder neu versuchen
    for (const r of this._recs.values()) if (r.win?.failed) r.win = null;
    if (opts.playing != null) this._clock.playing = opts.playing;
    else if (wasLive) this._clock.playing = true;
    if (wasLive) {
      this._ptzCam = null;
      // Live-Bild als Standbild übernehmen, bis die Aufnahme geladen ist (statt schwarz)
      for (const id of this._gridCams()) {
        const src = this._lives.get(id)?.frameEl?.();
        if (src) this._recTile(id).freeze(src);
      }
      this._renderGrid();
    } else this._syncRecs();
    this._timeline.setPlayhead(t, false);
    this._renderCtrlState();
    this._startClock();
  },

  _goLive() {
    this._stopClock();
    const wasRec = this._mode === 'rec';
    this._mode = 'live';
    this._timeline?.attach();
    if (wasRec) this._renderGrid();
    this._applyActive();
    this._timeline?.setPlayhead(null, true);
    this._renderCtrlState();
  },

  _togglePlay() {
    if (this._mode === 'live') { this._seekFromLive(-0.5, false); return; }
    this._clock.playing = !this._clock.playing;
    this._clockLast = performance.now();
    this._syncRecs();
    this._renderCtrlState();
  },

  _skip(d) {
    if (this._mode === 'live') {
      if (d < 0) this._seekFromLive(d, true);
      return;
    }
    const t = this._clock.t + d;
    const n = nowS();
    if (d > 0 && t > n - 60) {
      // Vorspulen über die neueste gespeicherte Aufnahme hinaus → Live
      const ends = [...this._recs.values()].map((r) => (r.win?.openEnd ? r.lastEnd() : null)).filter((e) => e != null && e > n - 60);
      if (ends.length && t > Math.min(...ends) + 1) { this._goLive(); return; }
    }
    this._seek(t, { playing: this._clock.playing });
  },

  /**
   * Ende der neuesten gespeicherten Aufnahme – über alle sichtbaren Kameras das früheste,
   * damit jede Kachel ab der Zielzeit Material hat (Frigate speichert je Kamera unterschiedlich schnell).
   */
  async _latestRec() {
    const n = nowS();
    const ends = await Promise.all(this._gridCams().map(async (id) => {
      const cam = this.cam(id);
      if (!cam) return null;
      try {
        const segs = await this.api.recordings(cam.instance, cam.frigate, n - 300, n);
        const e = Math.max(...segs.map((s) => s.end_time));
        return isFinite(e) ? e : null;
      } catch (e) { return null; }
    }));
    const ok = ends.filter((e) => e != null);
    return ok.length ? Math.min(...ok) : null;
  },

  /**
   * Aus dem Live-Bild zurück: Frigate speichert Aufnahmen erst mit einigen Sekunden
   * Verzögerung. „10 s zurück“ zählt deshalb ab der neuesten gespeicherten Aufnahme,
   * sonst landet man im noch leeren Bereich („Keine Aufnahme“) und springt gleich wieder zu Live.
   * Schnelles Mehrfach-Tippen wird zusammengezählt.
   */
  _seekFromLive(d, playing) {
    this._liveSkip = (this._liveSkip || 0) + d;
    this._liveSkipPlay = playing;
    if (this._liveSkipP) return;
    this._liveSkipP = this._latestRec().then((e) => {
      const sum = this._liveSkip, play = this._liveSkipPlay;
      this._liveSkip = 0;
      this._liveSkipP = null;
      if (this._mode !== 'live') return;
      const n = nowS();
      // Etwas Abstand halten, damit beim (Weiter-)Abspielen der nächste Abschnitt schon da ist
      this._seek(Math.min(n - LIVE_MARGIN, e ?? n - 20) + sum, { playing: play });
    });
  },

  _jumpEvent(dir) {
    const evs = this._tlEvents || [];
    const ref = this._mode === 'live' ? nowS() : this._clock.t;
    let target = null;
    if (dir < 0) { for (const ev of evs) if (ev.s < ref - 4) target = ev; }
    else target = evs.find((ev) => ev.s > ref + 1);
    if (!target) { this._toast(this.t('no_events')); return; }
    if (target.cam && !this._max) {
      const i = this._grid.slots.indexOf(target.cam);
      if (i >= 0) this._selectTile(i);
    }
    this._seek(target.s - 2);
  },

  /* ---------- Daten der Zeitleiste ---------- */
  async _tlEnsureData(force) {
    const tl = this._timeline;
    if (!tl || !this._cams.length) return;
    const D = this._tlData || (this._tlData = { events: new Map(), recs: new Map() });
    const n = nowS();
    const today = dayStart(n);
    const focus = this.cam(this._selectedCam());
    // Ein Tag wird nachgeladen, solange er läuft (oder beim letzten Laden noch
    // lief). Normal nur das Neue seit dem letzten Abruf; alle 10 Minuten
    // komplett, damit von Frigate gelöschte Aufnahmen/Ereignisse verschwinden.
    const plan = (e, de) => {
      if (!e) return 'full';
      if (e.loading || e.fetched >= de + 60) return null;
      if (!force && n - e.fetched < 50) return null;
      return n - e.full >= 600 ? 'full' : 'inc';
    };
    const byStart = (a, b) => a[0] - b[0];
    const jobs = [];
    for (let ds = dayStart(tl.start); ds < tl.end && ds <= n; ds = addDays(ds, 1)) {
      const de = addDays(ds, 1);
      const ek = String(ds);
      const ev = D.events.get(ek);
      const evMode = plan(ev, de);
      if (evMode) {
        const e = ev || { byId: new Map(), list: [], fetched: 0, full: 0 };
        e.loading = true;
        D.events.set(ek, e);
        let after = ds;
        if (evMode === 'inc') {
          // ab dem Beginn noch laufender Ereignisse, damit deren Ende ankommt
          after = e.fetched - 120;
          for (const x of e.list) if (!x.end_time && x.start_time < after) after = x.start_time;
          after = Math.max(ds, after - 1);
        }
        const t0 = nowS();
        jobs.push(this._fetchEvents({ after: Math.floor(after), before: Math.ceil(de), limit: 2000 })
          .then((l) => {
            if (evMode === 'full') { e.byId = new Map(); e.full = t0; }
            for (const x of l) e.byId.set(x.id, x);
            e.list = [...e.byId.values()];
            e.fetched = t0;
          })
          .catch(() => { if (!e.fetched) D.events.delete(ek); })
          .finally(() => { e.loading = false; }));
      }
      if (focus) {
        const rk = `${focus.id}|${ds}`;
        const rc = D.recs.get(rk);
        const recMode = plan(rc, de);
        if (recMode) {
          const r = rc || { ranges: [], motion: [], fetched: 0, full: 0 };
          r.loading = true;
          D.recs.set(rk, r);
          const t0 = nowS();
          const after = recMode === 'inc' ? Math.max(ds, r.fetched - 120) : ds;
          jobs.push(this.api.recordings(focus.instance, focus.frigate, after, Math.min(de, n + 60))
            .then((segs) => {
              const rng = segs.map((x) => [x.start_time, x.end_time]);
              const mot = segs.filter((x) => (x.motion || 0) > 0 || (x.objects || 0) > 0).map((x) => [x.start_time, x.end_time]);
              const keep = recMode === 'inc';
              r.ranges = mergeRanges((keep ? r.ranges.concat(rng) : rng).sort(byStart));
              r.motion = mergeRanges((keep ? r.motion.concat(mot) : mot).sort(byStart));
              if (!keep) r.full = t0;
              r.fetched = t0;
            })
            .catch(() => { if (!r.fetched) D.recs.delete(rk); })
            .finally(() => { r.loading = false; }));
        }
      }
    }
    this._tlApply();
    if (jobs.length) {
      await Promise.all(jobs);
      this._tlApply();
    }
  },

  _tlApply() {
    const tl = this._timeline;
    const D = this._tlData;
    if (!tl || !D || !this._grids) return;
    const camSet = new Set(this._gridCams());
    const focus = this._selectedCam();
    const events = [];
    const seen = new Set();
    for (const e of D.events.values()) {
      for (const ev of e.list) {
        if (seen.has(ev.id)) continue;
        seen.add(ev.id);
        const cam = this._evCam(ev);
        if (!cam || !camSet.has(cam.id)) continue;
        events.push({ s: ev.start_time, e: ev.end_time, label: ev.label, id: ev.id, cam: cam.id });
      }
    }
    events.sort((a, b) => a.s - b.s);
    const ranges = [], motion = [];
    for (const [k, r] of D.recs) {
      if (!k.startsWith(focus + '|')) continue;
      ranges.push(...r.ranges);
      motion.push(...r.motion);
    }
    // Eine Spur je Kamera im Raster, in Raster-Reihenfolge
    const lanes = [...camSet].map((id) => ({ id, name: this.cam(id)?.name || id, sel: id === focus }));
    tl.setData({ ranges, motion, events, lanes, recName: focus ? this.cam(focus)?.name || focus : '' });
    this._tlEvents = events;
    const host = this.$('.tl');
    if (host) host.title = focus ? this.t('tl_hint', { cam: this.cam(focus)?.name || '' }) : '';
  },

  /** Vorschaubild über der Zeitleiste (Maus), abschaltbar im Editor. */
  _tlPreview(info) {
    if (!this._config.timeline_preview) return;
    if (!info && !this._pv) return;
    if (!this._pv) this._pv = new TrickPreview(this);
    this._pv.show(info);
  },

  /* ---------- Aktionen ---------- */
  _a_play() { this._togglePlay(); },
  _a_skip(el) { this._skip(Number(el.dataset.s)); },
  _a_prev_ev() { this._jumpEvent(-1); },
  _a_next_ev() { this._jumpEvent(1); },
  _a_go_live() { this._goLive(); },
  _a_zoom(el) { this._timeline.setSpan(Number(el.dataset.span)); },
  _a_day(el) {
    const ds = addDays(dayStart(this._timeline.center), Number(el.dataset.dir));
    if (ds > nowS()) return;
    this._timeline.showRange(ds, addDays(ds, 1));
    this._syncDateInput();
  },
};

/* ------------------------------------------------------------------ */
/*  Bildzoom in den Kacheln: Mausrad bzw. zwei Finger, verschieben     */
/* ------------------------------------------------------------------ */
const ZOOM_MAX = 8;

const ZoomMixin = {
  /** Zoom je Kamera { s, x, y } – Verschiebung in % der Kachelgröße, bleibt beim Spulen/Vergrößern erhalten. */
  _zoomOf(camId) { return (camId && this._zooms?.get(camId)) || null; },

  /** Wo das Bild in der Kachel liegt (in %): bei „einpassen“ ohne die schwarzen Ränder. */
  _zoomContent(tile) {
    const media = tile.querySelector('.media');
    const W = media?.clientWidth, H = media?.clientHeight;
    if (this._config.fit === 'cover' || !W || !H) return [0, 100, 0, 100];
    for (const el of media.querySelectorAll('video, img')) {
      const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight;
      if (!w || !h || el.offsetParent === null) continue;
      const ar = w / h;
      if (W / H > ar) { const cw = ((H * ar) / W) * 100; return [(100 - cw) / 2, (100 + cw) / 2, 0, 100]; }
      const ch = ((W / ar) / H) * 100;
      return [0, 100, (100 - ch) / 2, (100 + ch) / 2];
    }
    return [0, 100, 0, 100];
  },
  /** Verschiebung so begrenzen, dass kein Rand ins Bild rutscht (zu kleines Bild bleibt mittig). */
  _clampZoom(tile, z) {
    const [x0, x1, y0, y1] = this._zoomContent(tile);
    const axis = (v, a, b) => (z.s * (b - a) >= 100 ? clamp(v, 100 - z.s * b, -z.s * a) : 50 - (z.s * (a + b)) / 2);
    return { s: z.s, x: axis(z.x, x0, x1), y: axis(z.y, y0, y1) };
  },

  _applyZoom(tile) {
    const media = tile?.querySelector('.media');
    if (!media) return;
    const z0 = this._zoomOf(tile.dataset.cam);
    const z = z0 && this._clampZoom(tile, z0);
    media.style.transform = z ? `translate(${z.x}%, ${z.y}%) scale(${z.s})` : '';
    tile.classList.toggle('zoomed', !!z);
    if (tile.dataset.cam) tile.draggable = !z && this._isAdmin() && !isTouch();
    let pill = tile.querySelector('.t-zoom');
    if (!z) { pill?.remove(); return; }
    if (!pill) {
      pill = document.createElement('button');
      pill.className = 't-zoom';
      pill.dataset.action = 'zoom-reset';
      pill.title = this.t('zoom_reset');
      pill.innerHTML = `<span></span>${icon('close')}`;
      tile.appendChild(pill);
    }
    let txt;
    try { txt = `${new Intl.NumberFormat(this._fmt.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(z.s)}×`; } catch (e) { txt = `${z.s.toFixed(1)}×`; }
    const sp = pill.firstElementChild;
    if (sp.textContent !== txt) sp.textContent = txt;
  },

  _setZoom(tile, s, x, y) {
    const camId = tile?.dataset.cam;
    if (!camId) return;
    this._zooms = this._zooms || new Map();
    s = clamp(s, 1, ZOOM_MAX);
    if (s < 1.02) this._zooms.delete(camId);
    else this._zooms.set(camId, this._clampZoom(tile, { s, x, y }));
    for (const t of this._tiles || []) if (t?.dataset.cam === camId) this._applyZoom(t);
  },

  /** Auf Stufe s2 zoomen; der Bildpunkt unter (px, py) – Anteil 0…1 der Kachel – bleibt dabei stehen. */
  _zoomAt(tile, s2, px, py, z0) {
    const z = z0 || this._zoomOf(tile.dataset.cam) || { s: 1, x: 0, y: 0 };
    const ux = (px * 100 - z.x) / z.s, uy = (py * 100 - z.y) / z.s;
    s2 = clamp(s2, 1, ZOOM_MAX);
    this._setZoom(tile, s2, px * 100 - ux * s2, py * 100 - uy * s2);
  },

  _a_zoom_reset(el) {
    const tile = el.closest('.tile');
    this._zooms?.delete(tile?.dataset.cam);
    this._applyZoom(tile);
  },

  /** Nach Ziehen/Zwei-Finger-Geste keinen Klick auf die Kachel auslösen. */
  _zoomEatsClick(e) {
    return Date.now() < (this._noClickUntil || 0) && !!e.target.closest?.('.tile');
  },

  _bindZoom() {
    const wrap = this.$('.grid-wrap');
    if (!wrap) return;
    const tileAt = (e) => {
      if (this._edit) return null;
      const tile = e.target.closest?.('.tile[data-cam]');
      if (!tile || e.target.closest('.t-acts, .t-edit, .t-zoom')) return null;
      return tile;
    };
    const at = (tile, x, y) => {
      const r = tile.getBoundingClientRect();
      return { px: (x - r.left) / r.width, py: (y - r.top) / r.height, w: r.width, h: r.height };
    };

    // Mausrad (am Laptop auch Zwei-Finger-Geste auf dem Touchpad, kommt als Strg+Rad)
    wrap.addEventListener('wheel', (e) => {
      const tile = tileAt(e);
      if (!tile) return;
      // Scrollbares Raster: Rad scrollt weiter, gezoomt wird dort mit Strg
      if (this._root.classList.contains('scroll-grid') && !e.ctrlKey && !this._zoomOf(tile.dataset.cam)) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
      const p = at(tile, e.clientX, e.clientY);
      const s = this._zoomOf(tile.dataset.cam)?.s || 1;
      this._zoomAt(tile, s * Math.exp(-clamp(dy, -200, 200) * (e.ctrlKey ? 0.01 : 0.0022)), p.px, p.py);
    }, { passive: false });

    // Maus: gezoomtes Bild mit gedrückter Taste verschieben
    let drag = null;
    wrap.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const tile = tileAt(e);
      const z = tile && this._zoomOf(tile.dataset.cam);
      if (!z) return;
      e.preventDefault();
      try { tile.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      drag = { tile, id: e.pointerId, x: e.clientX, y: e.clientY, z0: { ...z }, moved: false };
    });
    wrap.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      drag.tile.classList.add('panning');
      const p = at(drag.tile, e.clientX, e.clientY);
      this._setZoom(drag.tile, drag.z0.s, drag.z0.x + (dx / p.w) * 100, drag.z0.y + (dy / p.h) * 100);
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) this._noClickUntil = Date.now() + 350;
      drag.tile.classList.remove('panning');
      drag = null;
    };
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);

    // Finger: zwei Finger zoomen, ein Finger verschiebt das gezoomte Bild
    let tg = null;
    const mid = (a, b) => [(a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2];
    const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
    wrap.addEventListener('touchstart', (e) => {
      const tile = tileAt(e);
      if (!tile) { tg = null; return; }
      const z = this._zoomOf(tile.dataset.cam) || { s: 1, x: 0, y: 0 };
      if (e.touches.length === 2) {
        e.preventDefault();
        const [a, b] = e.touches;
        const [mx, my] = mid(a, b);
        const p = at(tile, mx, my);
        tg = { tile, kind: 'pinch', d0: dist(a, b), px: p.px, py: p.py, z0: { ...z } };
      } else if (e.touches.length === 1 && z.s > 1) {
        tg = { tile, kind: 'pan', x: e.touches[0].clientX, y: e.touches[0].clientY, z0: { ...z }, moved: false };
      } else tg = null;
    }, { passive: false });
    wrap.addEventListener('touchmove', (e) => {
      if (!tg) return;
      if (tg.kind === 'pinch' && e.touches.length >= 2) {
        e.preventDefault();
        const [a, b] = e.touches;
        const [mx, my] = mid(a, b);
        const p = at(tg.tile, mx, my);
        // Zoom um den Startpunkt der Finger, Mitte der Finger verschiebt mit
        const s = clamp(tg.z0.s * (dist(a, b) / tg.d0), 1, ZOOM_MAX);
        const ux = (tg.px * 100 - tg.z0.x) / tg.z0.s, uy = (tg.py * 100 - tg.z0.y) / tg.z0.s;
        this._setZoom(tg.tile, s, p.px * 100 - ux * s, p.py * 100 - uy * s);
      } else if (tg.kind === 'pan' && e.touches.length === 1) {
        e.preventDefault();
        const t0 = e.touches[0];
        const dx = t0.clientX - tg.x, dy = t0.clientY - tg.y;
        if (!tg.moved && Math.hypot(dx, dy) < 6) return;
        tg.moved = true;
        const p = at(tg.tile, t0.clientX, t0.clientY);
        this._setZoom(tg.tile, tg.z0.s, tg.z0.x + (dx / p.w) * 100, tg.z0.y + (dy / p.h) * 100);
      }
    }, { passive: false });
    const endTouch = (e) => {
      if (!tg) return;
      if (tg.kind === 'pinch' || tg.moved) this._noClickUntil = Date.now() + 400;
      if (tg.kind === 'pinch' && e.touches.length === 1) {
        // Ein Finger bleibt liegen: nahtlos weiter verschieben
        const z = this._zoomOf(tg.tile.dataset.cam);
        tg = z ? { tile: tg.tile, kind: 'pan', x: e.touches[0].clientX, y: e.touches[0].clientY, z0: { ...z }, moved: true } : null;
      } else if (!e.touches.length) tg = null;
    };
    wrap.addEventListener('touchend', endTouch);
    wrap.addEventListener('touchcancel', endTouch);
  },
};

/* ------------------------------------------------------------------ */
/*  Fenster: Ereignis-Galerie, Ereignis-Viewer, Kamera-Einstellungen   */
/* ------------------------------------------------------------------ */
const EventsMixin = {
  /* ---------- Fenster-Stapel ---------- */
  _openModal(html, cls, kind) {
    const host = this.$('.modal-host');
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.dataset.action = 'modal-bg';
    bg.dataset.kind = kind || '';
    bg.innerHTML = `<div class="modal ${cls || ''}">${html}</div>`;
    host.appendChild(bg);
    this._backSync();
    return bg;
  },
  _closeModal() {
    const host = this.$('.modal-host');
    const top = host?.lastElementChild;
    if (!top) return;
    const kind = top.dataset.kind;
    if (kind === 'event') { this._evPlayer?.stop(); this._evPlayer = null; this._modalEv = null; this._evModal = null; }
    if (kind === 'gallery') { this._galIO?.disconnect(); this._galEl = null; }
    top.remove();
    this._backSync();
  },
  _closeAllModals() {
    while (this.$('.modal-host')?.lastElementChild) this._closeModal();
  },
  _a_modal_bg(el, e) { if (e.target === el) this._closeModal(); },
  _a_modal_close() { this._closeModal(); },

  /* ---------- Galerie ---------- */
  _a_open_gallery() { this._openGallery(); },

  _openGallery(patch) {
    if (!this._gal) this._gal = { camera: '', label: '', range: 'd7', fav: false, items: [], loading: false, done: false, labels: new Set() };
    if (this._galEl) this._closeModal();
    const t = this.t.bind(this);
    const m = this._openModal(`
      <div class="m-h">
        <div class="m-title"><b>${icon('bell')}<span>${esc(t('events'))}</span></b></div>
        <button class="ib" data-action="gal-refresh" title="${esc(t('refresh'))}">${icon('refresh')}</button>
        <button class="ib" data-action="modal-close">${icon('close')}</button>
      </div>
      <div class="ev-filters">
        <select data-change="gal-camera"></select>
        <select data-change="gal-label"></select>
        <select data-change="gal-range">
          <option value="today">${esc(t('today'))}</option>
          <option value="yesterday">${esc(t('yesterday'))}</option>
          <option value="d7">${esc(t('d7'))}</option>
          <option value="d30">${esc(t('d30'))}</option>
          <option value="all">${esc(t('all_time'))}</option>
        </select>
        <button class="btn" data-action="gal-fav">${icon('star')}<span>${esc(t('favorites'))}</span></button>
        <div class="grow"></div>
        <span class="ev-count"></span>
      </div>
      <div class="gal-wrap"><div class="gal-body"></div><div class="gal-more"></div></div>`, 'wide gallery', 'gallery');
    this._galEl = m;
    this._galFillSelects();
    this._galIO = new IntersectionObserver((ents) => {
      if (ents.some((e) => e.isIntersecting) && !this._gal.loading && !this._gal.done && this._gal.items.length) this._galLoad(false);
    }, { root: m.querySelector('.gal-wrap'), rootMargin: '300px' });
    this._galIO.observe(m.querySelector('.gal-more'));
    if (!this._gal.labelsLoaded) { this._gal.labelsLoaded = true; this._galLoadLabels(); }
    if (patch) { Object.assign(this._gal, patch); this._galFillSelects(); this._galLoad(true); }
    else if (!this._gal.items.length) this._galLoad(true);
    else { this._galRender(); this._galRenderMore(); }
  },

  _gq(sel) { return this._galEl?.querySelector(sel); },

  _galFillSelects() {
    if (!this._galEl) return;
    const t = this.t.bind(this);
    const g = this._gal;
    this._gq('[data-change="gal-camera"]').innerHTML = `<option value="">${esc(t('all_cameras'))}</option>` +
      this._cams.map((c) => `<option value="${esc(c.id)}" ${c.id === g.camera ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    const labels = new Set([...g.labels, ...this._recent.map((e) => e.label)]);
    if (!labels.size) ['person', 'car', 'dog', 'cat'].forEach((l) => labels.add(l));
    if (g.label) labels.add(g.label);
    this._gq('[data-change="gal-label"]').innerHTML = `<option value="">${esc(t('all_labels'))}</option>` + [...labels]
      .sort((a, b) => this.label(a).localeCompare(this.label(b)))
      .map((l) => `<option value="${esc(l)}" ${l === g.label ? 'selected' : ''}>${esc(this.label(l))}</option>`).join('');
    this._gq('[data-change="gal-range"]').value = g.range;
    this._gq('[data-action="gal-fav"]').classList.toggle('on', g.fav);
  },

  async _galLoadLabels() {
    const tz = this._hass.config?.time_zone || 'utc';
    for (const inst of this._instances) {
      try {
        const sum = await this.api.eventsSummary(inst, tz);
        for (const row of sum) if (row.label) this._gal.labels.add(row.label);
      } catch (e) { /* ignore */ }
    }
    this._galFillSelects();
  },

  _galRange() {
    const n = nowS();
    const today = dayStart(n);
    switch (this._gal.range) {
      case 'today': return { after: today };
      case 'yesterday': return { after: addDays(today, -1), before: today };
      case 'd7': return { after: n - 7 * 86400 };
      case 'd30': return { after: n - 30 * 86400 };
      default: return {};
    }
  },

  async _galLoad(reset) {
    const g = this._gal;
    if (g.loading && !reset) return;
    if (reset) { g.items = []; g.done = false; g.token = (g.token || 0) + 1; }
    const token = g.token;
    g.loading = true;
    this._galRenderMore();
    if (reset) this._galRender();
    const r = this._galRange();
    const limit = 60;
    const params = {
      limit,
      after: r.after != null ? Math.floor(r.after) : undefined,
      // Die Frigate-Integration nimmt nur ganze Sekunden an; doppelte Ereignisse werden unten aussortiert
      before: g.items.length ? Math.ceil(g.items[g.items.length - 1].start_time) : (r.before != null ? Math.ceil(r.before) : undefined),
      labels: g.label ? [g.label] : undefined,
      favorites: g.fav ? true : undefined,
    };
    const cams = g.camera ? [this.cam(g.camera)].filter(Boolean) : this._cams;
    try {
      const evs = await this._fetchEvents(params, cams);
      if (token !== g.token) return;
      const seen = new Set(g.items.map((e) => e.id));
      const fresh = evs.filter((e) => !seen.has(e.id));
      g.items.push(...fresh);
      g.items.sort((a, b) => b.start_time - a.start_time);
      if (evs.length < limit || !fresh.length) g.done = true;
      g.err = false;
    } catch (e) {
      if (token !== g.token) return;
      g.err = true;
      g.done = true;
    } finally {
      if (token === g.token) g.loading = false;
    }
    this._galRender();
    this._galRenderMore();
  },

  _galRender() {
    const g = this._gal;
    const body = this._gq('.gal-body');
    if (!body) return;
    const cnt = this._gq('.ev-count');
    if (cnt) cnt.textContent = g.items.length ? `${g.items.length}${g.done ? '' : '+'}` : '';
    if (!g.items.length) {
      body.innerHTML = g.loading ? '' : `<div class="empty">${g.err ? icon('warn') + '<br>' + esc(this.t('error_frigate')) : esc(this.t('no_events'))}</div>`;
      return;
    }
    const today = dayStart(nowS());
    let html = '';
    let curDay = null;
    let open = false;
    for (const ev of g.items) {
      const d = dayStart(ev.start_time);
      if (d !== curDay) {
        if (open) html += '</div>';
        curDay = d;
        const lbl = d === today ? this.t('today') : d === addDays(today, -1) ? this.t('yesterday') : this._fmt.dayLong(d);
        html += `<div class="day-h">${esc(lbl)}</div><div class="gal">`;
        open = true;
      }
      const cam = this._evCam(ev);
      const sc = evScore(ev);
      const sub = evSubLabel(ev);
      const img = this._config.gallery_image === 'snapshot' && ev.has_snapshot ? this._signedImg(this.api.pSnapshot(ev._inst, ev.id)) : this._thumbHtml(ev);
      html += `<div class="gc" data-action="open-event" data-id="${esc(ev.id)}" data-ctx="gal">
        <div class="gc-th">${img}
          <span class="chip" style="--c:${labelColor(ev.label)}">${esc(this.label(ev.label))}</span>
          ${sc != null ? `<span class="score">${Math.round(sc * 100)}%</span>` : ''}
          ${ev.end_time ? '' : `<span class="livebadge">${esc(this.t('live_now'))}</span>`}
          ${ev.retain_indefinitely ? `<span class="ev-fav">${icon('star')}</span>` : ''}
        </div>
        <div class="gc-b">
          <div class="gc-t"><span>${esc(cam?.name || ev.camera)}</span>${sub ? `<span style="color:var(--fsc-muted);font-weight:500">· ${esc(sub)}</span>` : ''}</div>
          <div class="gc-m"><span>${esc(this._fmt.hms(ev.start_time))}</span><span>${ev.end_time ? esc(this._fmt.dur(ev.end_time - ev.start_time)) : esc(this.t('ongoing'))}</span></div>
        </div>
      </div>`;
    }
    if (open) html += '</div>';
    body.innerHTML = html;
    this._hydrateImages(body);
  },

  _galRenderMore() {
    const el = this._gq('.gal-more');
    if (!el) return;
    const g = this._gal;
    if (g.loading) el.innerHTML = `<span>${esc(this.t('loading'))}</span>`;
    else if (g.done) el.innerHTML = g.items.length ? `<span>${esc(this.t('end_of_list'))}</span>` : '';
    else el.innerHTML = `<button class="btn" data-action="gal-more">${esc(this.t('load_more'))}</button>`;
  },

  _galSet(patch) {
    Object.assign(this._gal, patch);
    this._galFillSelects();
    this._galLoad(true);
  },
  _c_gal_camera(el) { this._galSet({ camera: el.value }); },
  _c_gal_label(el) { this._galSet({ label: el.value }); },
  _c_gal_range(el) { this._galSet({ range: el.value }); },
  _a_gal_fav() { this._galSet({ fav: !this._gal.fav }); },
  _a_gal_refresh() { this._galLoad(true); },
  _a_gal_more() { this._galLoad(false); },

  /* ---------- Ereignis-Viewer ---------- */
  _modalList() {
    switch (this._modalCtx) {
      case 'recent': return this._recent;
      case 'gal': return this._gal?.items || [];
      default: return this._modalEv ? [this._modalEv] : [];
    }
  },

  _a_open_event(el) { this._openEvent(el.dataset.id, el.dataset.ctx); },

  _openEvent(id, ctx) {
    const ev = this._events.get(id);
    if (!ev) return;
    if (this._evModal) this._closeModal();
    this._modalCtx = ctx;
    const t = this.t.bind(this);
    const cam = this._evCam(ev);
    const sc = evScore(ev);
    const sub = evSubLabel(ev);
    const list = this._modalList();
    const idx = list.findIndex((x) => x.id === id);
    const zones = (ev.zones || []).map((z) => z.replace(/_/g, ' ')).join(', ');
    const hasClip = ev.has_clip !== false;
    const m = this._openModal(`
      <div class="m-h">
        <div class="m-title">
          <b><span class="chip solid" style="--c:${labelColor(ev.label)}">${esc(this.label(ev.label))}</span>${sub ? `<span>${esc(sub)}</span>` : ''}${ev.end_time ? '' : `<span class="chip solid" style="--c:var(--fsc-rec)">${esc(t('live_now'))}</span>`}</b>
          <small>${esc(cam?.name || ev.camera)} · ${esc(this._fmt.day(ev.start_time))} ${esc(this._fmt.hms(ev.start_time))}</small>
        </div>
        <button class="ib ${ev.retain_indefinitely ? 'on' : ''}" data-action="ev-fav" title="${esc(ev.retain_indefinitely ? t('unfavorite') : t('favorite'))}">${icon('star')}</button>
        <button class="ib" data-action="modal-close">${icon('close')}</button>
      </div>
      <div class="m-body">
        <div class="m-media">
          ${idx > 0 ? `<button class="ib navb l" data-action="ev-step" data-dir="-1">${icon('left')}</button>` : ''}
          ${idx >= 0 && idx < list.length - 1 ? `<button class="ib navb r" data-action="ev-step" data-dir="1">${icon('right')}</button>` : ''}
          <div class="spinner"></div>
        </div>
        <div class="m-bar">
          <div class="seg">
            <button data-action="ev-media" data-m="clip" ${hasClip ? '' : 'disabled'}>${icon('film')}&nbsp;${esc(t('clip'))}</button>
            <button data-action="ev-media" data-m="snapshot" ${ev.has_snapshot === false ? 'disabled' : ''}>${icon('image')}&nbsp;${esc(t('snapshot'))}</button>
          </div>
          <div class="grow" style="flex:1"></div>
          ${cam ? `<button class="btn pri" data-action="ev-timeline">${icon('history')}<span>${esc(t('open_timeline'))}</span></button>` : ''}
          ${ev.has_snapshot !== false ? `<button class="btn" data-action="ev-dl" data-m="snapshot">${icon('dl')}<span>${esc(t('download_snapshot'))}</span></button>` : ''}
          ${hasClip ? `<button class="btn" data-action="ev-dl" data-m="clip">${icon('dl')}<span>${esc(t('download_clip'))}</span></button>` : ''}
        </div>
        <div class="m-info">
          <div><small>${esc(t('camera'))}</small>${esc(cam?.name || ev.camera)}</div>
          <div><small>${esc(t('start'))}</small>${esc(this._fmt.dayShort(ev.start_time))} ${esc(this._fmt.hms(ev.start_time))}</div>
          <div><small>${esc(t('duration'))}</small>${ev.end_time ? esc(this._fmt.dur(ev.end_time - ev.start_time)) : esc(t('ongoing'))}</div>
          <div><small>${esc(t('label'))}</small>${esc(this.label(ev.label))}</div>
          ${sc != null ? `<div><small>${esc(t('score'))}</small>${Math.round(sc * 100)} %</div>` : ''}
          ${sub ? `<div><small>${esc(t('sub_label'))}</small>${esc(sub)}</div>` : ''}
          ${zones ? `<div><small>${esc(t('zones'))}</small>${esc(zones)}</div>` : ''}
        </div>
      </div>`, '', 'event');
    this._evModal = m;
    this._modalEv = ev;
    this._bindModalSwipe(m.querySelector('.m-media'));
    this._evLoadMedia(hasClip ? 'clip' : 'snapshot');
  },

  _bindModalSwipe(el) {
    let sx = null, sy = null;
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) this._modalStep(dx < 0 ? 1 : -1);
    }, { passive: true });
  },

  async _evLoadMedia(mode) {
    const ev = this._modalEv;
    const modal = this._evModal;
    const box = modal?.querySelector('.m-media');
    if (!ev || !box) return;
    const setSeg = (m) => { for (const b of modal.querySelectorAll('[data-action="ev-media"]')) b.classList.toggle('on', b.dataset.m === m); };
    setSeg(mode);
    this._evPlayer?.stop();
    this._evPlayer = null;
    box.querySelectorAll('video, img, .msg, .clip').forEach((x) => x.remove());
    box.classList.add('loading');
    box.classList.toggle('docked', mode === 'clip');
    const showSnapshot = async (note) => {
      box.classList.remove('docked');
      const img = document.createElement('img');
      img.alt = '';
      box.prepend(img);
      img.onload = () => box.classList.remove('loading');
      img.onerror = () => box.classList.remove('loading');
      try {
        img.src = await this.api.sign(ev.has_snapshot === false ? this.api.pThumb(ev._inst, ev.id) : this.api.pSnapshot(ev._inst, ev.id));
      } catch (e) { box.classList.remove('loading'); }
      if (note) {
        setSeg('snapshot');
        const m = document.createElement('div');
        m.className = 'msg';
        m.style.cssText = 'inset:auto 0 12px 0;place-items:end center;pointer-events:none';
        m.innerHTML = `<span class="chip solid" style="--c:rgba(0,0,0,.7)">${esc(note)}</span>`;
        box.append(m);
      }
    };
    if (mode !== 'clip') { await showSnapshot(); return; }
    // Eigene Abspielleiste: Länge aus den Ereignisdaten, Ereignis-Zeitraum markiert
    const host = document.createElement('div');
    host.className = 'clip';
    box.prepend(host);
    const s = ev.start_time - (Number(this._config.clip_pre) || 0);
    const e = Math.min((ev.end_time || nowS()) + (Number(this._config.clip_post) || 0), nowS());
    const p = new ClipPlayer(host, this, {
      start: s,
      end: e,
      markS: ev.start_time,
      markE: ev.end_time || e,
      muted: true,
      docked: true,
      // HLS zuerst: spulbar wie in der Zeitleiste. MP4 nur als Ersatz (dort wird beim Spulen neu geladen).
      sourcesFor: (from) => [
        { kind: 'hls', path: this.api.pVodRange(ev._inst, ev.camera, from, e) },
        { kind: 'mp4', path: this.api.pClipMp4(ev._inst, ev.camera, from, e) },
      ],
    });
    this._evPlayer = p;
    try {
      const used = await p.load(s);
      if (!used || this._evPlayer !== p) return;
      box.classList.remove('loading');
    } catch (err) {
      if (this._evPlayer !== p) return;
      p.destroy();
      host.remove();
      this._evPlayer = null;
      await showSnapshot(this.t('clip_unavailable'));
    }
  },

  _a_ev_media(el) { this._evLoadMedia(el.dataset.m); },
  _a_ev_step(el) { this._modalStep(Number(el.dataset.dir)); },
  _modalStep(dir) {
    const list = this._modalList();
    const idx = list.findIndex((x) => x.id === this._modalEv?.id);
    const next = list[idx + dir];
    if (idx < 0 || !next) return;
    this._openEvent(next.id, this._modalCtx);
  },
  async _a_ev_fav(el) {
    const ev = this._modalEv;
    if (!ev) return;
    const want = !ev.retain_indefinitely;
    try {
      await this.api.retain(ev._inst, ev.id, want);
      ev.retain_indefinitely = want;
      el.classList.toggle('on', want);
      el.title = this.t(want ? 'unfavorite' : 'favorite');
      this._toast(this.t(want ? 'fav_added' : 'fav_removed'));
      this._renderAlerts();
      if (this._galEl) this._galRender();
    } catch (e) { this._toast(this.t('service_failed')); }
  },
  async _a_ev_dl(el) {
    const ev = this._modalEv;
    if (!ev) return;
    const base = `${ev.camera}_${ev.label}_${new Date(ev.start_time * 1000).toISOString().replace(/[:.]/g, '-')}`;
    try {
      if (el.dataset.m === 'snapshot') {
        this._download(await this.api.sign(this.api.pSnapshot(ev._inst, ev.id)), base + '.jpg');
      } else {
        const s = ev.start_time - (Number(this._config.clip_pre) || 0);
        const e = Math.min((ev.end_time || nowS()) + (Number(this._config.clip_post) || 0), nowS());
        this._download(await this.api.sign(this.api.pClipMp4(ev._inst, ev.camera, s, e)), base + '.mp4');
      }
    } catch (err) { this._toast(this.t('service_failed')); }
  },
  /** Springt im Raster zur Ereigniszeit (Kamera wird ausgewählt bzw. maximiert). */
  _a_ev_timeline() {
    const ev = this._modalEv;
    const cam = ev && this._evCam(ev);
    if (!cam) return;
    this._closeAllModals();
    if (this._edit) this._a_edit();
    const i = this._grid.slots.indexOf(cam.id);
    if ((this._max && this._max !== cam.id) || (this._size === 'phone' && !this._max)) this._maximize(cam.id);
    else if (i >= 0) this._selectTile(i);
    else this._maximize(cam.id);
    this._seek(ev.start_time - (Number(this._config.clip_pre) || 3));
  },
};

/* ------------------------------------------------------------------ */
/*  Grafischer Editor (Karten-Einstellungen in Home Assistant)         */
/* ------------------------------------------------------------------ */
const EDITOR_TAG = 'frigate-surveillance-card-editor';

const EDITOR_STR = {
  de: {
    info_grid: 'Welche Kamera in welcher Kachel erscheint und das Layout stellen Administratoren direkt in der Karte über das Stift-Symbol ein. Das Raster gilt für alle Benutzer.',
    no_form: 'Der Editor konnte nicht geladen werden. Bitte die Seite neu laden.',
    title: 'Titel',
    title_h: 'Leer lassen für „Überwachung“.',
    cameras: 'Kameras',
    cameras_h: 'Leer lassen = alle Frigate-Kameras automatisch. Reihenfolge = Reihenfolge im Standard-Raster.',
    sec_live: 'Live-Bild',
    live_provider: 'Live-Wiedergabe',
    live_provider_h: 'Siehst du nur Standbilder, „Über Frigate (MSE)“ wählen.',
    lp_auto: 'Automatisch (Player von Home Assistant)',
    lp_mse: 'Über Frigate (MSE, geringe Verzögerung)',
    lp_snapshot: 'Nur Standbilder (spart Daten)',
    lp_default: 'Wie oben eingestellt',
    grid_live: 'Live-Video im Raster',
    grid_live_h: 'Aus = Raster zeigt Standbilder, Live nur bei maximierter Kamera.',
    max_live_streams: 'Höchstzahl Live-Videos im Raster',
    max_live_streams_h: 'Sind mehr Kameras im Raster, zeigen alle Kacheln Standbilder – das schont schwächere Geräte. Eine vergrößerte Kamera ist immer live.',
    snapshot_interval: 'Standbild-Intervall',
    fit: 'Bildausschnitt',
    fit_contain: 'Ganzes Bild (mit Rändern)',
    fit_cover: 'Kachel füllen (zugeschnitten)',
    sec_cameras: 'Kamera-Optionen',
    cam_name: 'Anzeigename',
    cam_name_h: 'Leer lassen für den Namen aus Home Assistant.',
    cam_stream: 'go2rtc-Stream-Name',
    cam_stream_h: 'Nur nötig, wenn der Stream in Frigate anders heißt als die Kamera.',
    sec_events: 'Ereignisse',
    alerts_panel: 'Ereignisleiste beim Start geöffnet (Computer)',
    events_limit: 'Anzahl Ereignisse in der Leiste',
    event_labels: 'Nur diese Objekte in der Leiste',
    event_labels_h: 'Leer lassen = alle Objekte.',
    gallery_image: 'Bilder in der Galerie',
    gi_thumbnail: 'Vorschaubild (schnell)',
    gi_snapshot: 'Schnappschuss (größer)',
    clip_pre: 'Sekunden vor dem Ereignis',
    clip_post: 'Sekunden nach dem Ereignis',
    sec_look: 'Darstellung',
    timeline_hours: 'Zeitleiste: sichtbarer Zeitraum beim Start',
    timeline_preview: 'Zeitleiste: Vorschaubild beim Überfahren mit der Maus',
    timeline_preview_h: 'Zeigt über der Zeitleiste ein Bild aus der Aufnahme, auch beim Ziehen. Lädt dafür kurze Stücke aus Frigate.',
    theme: 'Farben',
    theme_dark: 'Dunkel (Überwachungs-Look)',
    theme_ha: 'Wie das Home-Assistant-Design',
    language: 'Sprache',
    lang_auto: 'Wie Home Assistant',
    height: 'Höhe',
    height_h: 'Leer lassen = füllt den Tab. Sonst z. B. 900px oder 100vh.',
    sec_advanced: 'Erweitert',
    exclude: 'Kameras ausblenden',
    storage_key: 'Raster-Name (nur für mehrere Dashboards)',
    storage_key_h: 'Alle Karten mit demselben Namen zeigen dasselbe Raster. Nutzt du die Karte auf mehreren Dashboards und willst dort verschiedene Raster (z. B. „Außen“ und „Innen“), gib jeder Karte einen eigenen Namen. Leer lassen, wenn du die Karte nur einmal nutzt.',
    hls_js_url: 'Adresse von hls.js',
    hls_js_url_h: 'Für die Wiedergabe in Chrome/Edge/Firefox. Z. B. /local/hls.min.js für eine lokale Kopie.',
    cc_entity: 'Kamera',
    cc_name: 'Name',
    cc_name_h: 'Leer lassen für den Namen aus Home Assistant.',
    sec_view: 'Anzeige',
    aspect_ratio: 'Seitenverhältnis',
    aspect_ratio_h: 'Gilt, solange die Höhe der Karte im Dashboard auf „automatisch“ steht. Stellst du die Höhe selbst ein, passt sich das Bild daran an – mit „Kachel füllen“ ohne schwarze Ränder.',
    show_name: 'Kameraname anzeigen',
    show_status: 'Status anzeigen (REC, Bewegung, erkannte Objekte)',
    show_controls: 'Bedienknöpfe anzeigen',
    show_controls_h: 'PTZ, Ton, Standbild und Vollbild. Antippen des Live-Bildes öffnet die Details von Home Assistant.',
    cc_show_events: 'Letzte Ereignisse unter dem Bild anzeigen',
    cc_show_events_h: 'Antippen eines Ereignisses spielt den Clip direkt in der Karte ab, „Live“ kehrt zum Live-Bild zurück.',
    cc_events_count: 'Anzahl Ereignisse',
  },
  en: {
    info_grid: 'Which camera appears in which tile, and the layout, are set by administrators directly in the card via the pencil icon. The grid applies to all users.',
    no_form: 'The editor could not be loaded. Please reload the page.',
    title: 'Title',
    title_h: 'Leave empty for “Surveillance”.',
    cameras: 'Cameras',
    cameras_h: 'Leave empty = all Frigate cameras automatically. Order = order in the default grid.',
    sec_live: 'Live view',
    live_provider: 'Live playback',
    live_provider_h: 'If you only see still images, choose “Via Frigate (MSE)”.',
    lp_auto: 'Automatic (Home Assistant player)',
    lp_mse: 'Via Frigate (MSE, low latency)',
    lp_snapshot: 'Still images only (saves data)',
    lp_default: 'As set above',
    grid_live: 'Live video in the grid',
    grid_live_h: 'Off = grid shows still images, live only for the maximized camera.',
    max_live_streams: 'Maximum live videos in the grid',
    max_live_streams_h: 'With more cameras in the grid, all tiles show still images – easier on weaker devices. A maximized camera is always live.',
    snapshot_interval: 'Still image interval',
    fit: 'Image fit',
    fit_contain: 'Whole image (letterboxed)',
    fit_cover: 'Fill tile (cropped)',
    sec_cameras: 'Camera options',
    cam_name: 'Display name',
    cam_name_h: 'Leave empty for the name from Home Assistant.',
    cam_stream: 'go2rtc stream name',
    cam_stream_h: 'Only needed if the stream in Frigate has a different name than the camera.',
    sec_events: 'Events',
    alerts_panel: 'Event panel open on start (desktop)',
    events_limit: 'Number of events in the panel',
    event_labels: 'Only these objects in the panel',
    event_labels_h: 'Leave empty = all objects.',
    gallery_image: 'Gallery images',
    gi_thumbnail: 'Thumbnail (fast)',
    gi_snapshot: 'Snapshot (larger)',
    clip_pre: 'Seconds before the event',
    clip_post: 'Seconds after the event',
    sec_look: 'Appearance',
    timeline_hours: 'Timeline: visible range on start',
    timeline_preview: 'Timeline: preview image on mouse hover',
    timeline_preview_h: 'Shows a frame from the recording above the timeline, also while dragging. Loads short pieces from Frigate for this.',
    theme: 'Colors',
    theme_dark: 'Dark (surveillance look)',
    theme_ha: 'Follow Home Assistant theme',
    language: 'Language',
    lang_auto: 'Same as Home Assistant',
    height: 'Height',
    height_h: 'Leave empty = fills the tab. Otherwise e.g. 900px or 100vh.',
    sec_advanced: 'Advanced',
    exclude: 'Hide cameras',
    storage_key: 'Grid name (only for several dashboards)',
    storage_key_h: 'All cards with the same name show the same grid. To use the card on several dashboards with different grids (e.g. “Outdoor” and “Indoor”), give each card its own name. Leave empty if you use the card only once.',
    hls_js_url: 'hls.js address',
    hls_js_url_h: 'For playback in Chrome/Edge/Firefox. E.g. /local/hls.min.js for a local copy.',
    cc_entity: 'Camera',
    cc_name: 'Name',
    cc_name_h: 'Leave empty for the name from Home Assistant.',
    sec_view: 'Display',
    aspect_ratio: 'Aspect ratio',
    aspect_ratio_h: 'Used while the card height in the dashboard is “auto”. If you set the height yourself, the image adapts to it – with “Fill tile” without black bars.',
    show_name: 'Show camera name',
    show_status: 'Show status (REC, motion, detected objects)',
    show_controls: 'Show buttons',
    show_controls_h: 'PTZ, sound, still image and fullscreen. Tapping the live image opens the Home Assistant details.',
    cc_show_events: 'Show recent events below the image',
    cc_show_events_h: 'Tapping an event plays the clip right in the card, “Live” returns to the live image.',
    cc_events_count: 'Number of events',
  },
};

const EDITOR_SIMPLE_KEYS = ['live_provider', 'grid_live', 'max_live_streams', 'snapshot_interval', 'fit', 'alerts_panel', 'events_limit', 'gallery_image',
  'clip_pre', 'clip_post', 'timeline_hours', 'timeline_preview', 'theme', 'height', 'storage_key', 'hls_js_url'];
/** Früher im Editor, heute ohne Wirkung – wird beim Speichern entfernt. */
const EDITOR_OBSOLETE_KEYS = ['sync_grid', 'grid', 'phone_grid', 'instance_id'];
const EDITOR_LABELS = ['person', 'car', 'truck', 'motorcycle', 'bicycle', 'bus', 'dog', 'cat', 'bird', 'horse', 'package', 'face', 'license_plate'];

/* Lädt bei Bedarf das Formular-Element von Home Assistant (<ha-form>). */
let _haFormPromise = null;
function ensureHaForm() {
  if (customElements.get('ha-form')) return Promise.resolve(true);
  if (_haFormPromise) return _haFormPromise;
  _haFormPromise = (async () => {
    try {
      const helpers = await window.loadCardHelpers?.();
      const card = await helpers?.createCardElement({ type: 'entities', entities: [] });
      await card?.constructor?.getConfigElement?.();
    } catch (e) { /* ignore */ }
    const ok = await Promise.race([
      customElements.whenDefined('ha-form').then(() => true),
      sleep(8000).then(() => false),
    ]);
    if (!ok) _haFormPromise = null;
    return ok;
  })();
  return _haFormPromise;
}

/** Gemeinsame Grundlage beider Editoren: <ha-form> laden, Werte hin- und zurückrechnen. */
class FscBaseEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  setConfig(config) {
    this._config = { ...(config || {}) };
    this._render();
  }

  set hass(h) {
    const first = !this._hass;
    this._hass = h;
    if (this._form) this._form.hass = h;
    if (first) this._render();
  }

  _lang() {
    const l = (this._config?.language || this._hass?.locale?.language || this._hass?.language || 'de').slice(0, 2);
    return EDITOR_STR[l] ? l : 'en';
  }
  _t(k) { return EDITOR_STR[this._lang()][k] ?? EDITOR_STR.en[k] ?? k; }

  /* Von den Editoren überschrieben */
  _info() { return ''; }
  _schemaKey() { return ''; }
  _labelKey(name) { return name; }

  async _render() {
    if (!this._hass || !this._config) return;
    if (!this._built) {
      this._built = true;
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: block; }
          [hidden] { display: none !important; }
          .info { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; margin-bottom: 12px; border-radius: 10px;
            background: rgba(43,140,255,.12); color: var(--primary-text-color); font-size: 14px; line-height: 1.4; }
          .info svg { width: 20px; height: 20px; flex: none; fill: none; stroke: var(--primary-color, #2b8cff); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; margin-top: 1px; }
          .err { color: var(--error-color, #db4437); padding: 8px 0; }
        </style>
        <div class="info" hidden>${icon('edit').replace('class="i "', '')}<span class="info-t"></span></div>
        <div class="form"></div>`;
      const ok = await ensureHaForm();
      if (!ok) {
        this.shadowRoot.querySelector('.form').innerHTML = `<div class="err">${esc(this._t('no_form'))}</div>`;
        return;
      }
      const form = document.createElement('ha-form');
      form.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        const cfg = this._toConfig(ev.detail.value);
        this._config = cfg;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
        if (this._schemaKey() !== this._key) this._update();
        else this._form.data = this._data();
      });
      this.shadowRoot.querySelector('.form').appendChild(form);
      this._form = form;
    }
    this._update();
  }

  _update() {
    if (!this._form) return;
    const info = this._info();
    this.shadowRoot.querySelector('.info').hidden = !info;
    this.shadowRoot.querySelector('.info-t').textContent = info;
    const f = this._form;
    f.hass = this._hass;
    this._key = this._schemaKey();
    f.schema = this._schema();
    f.data = this._data();
    f.computeLabel = (s) => this._t(this._labelKey(s.name));
    f.computeHelper = (s) => {
      const key = `${this._labelKey(s.name)}_h`;
      const txt = this._t(key);
      return txt === key ? undefined : txt;
    };
  }
}

class FrigateSurveillanceCardEditor extends FscBaseEditor {
  _info() { return this._t('info_grid'); }
  _schemaKey() { return this._cameraList().join(','); }
  _labelKey(name) { return { name: 'cam_name', go2rtc_stream: 'cam_stream' }[name] || name; }

  /** Kameras, für die Einzel-Optionen angezeigt werden. */
  _cameraList() {
    const c = this._config;
    const h = this._hass;
    if (Array.isArray(c.cameras) && c.cameras.length) return c.cameras.map((x) => (typeof x === 'string' ? x : x.entity)).filter(Boolean);
    if (!h) return [];
    const ex = Array.isArray(c.exclude) ? c.exclude : [];
    return Object.keys(h.states).filter((id) => isFrigateCamera(h, id) && !ex.includes(id))
      .sort((a, b) => (h.states[a]?.attributes?.friendly_name || a).localeCompare(h.states[b]?.attributes?.friendly_name || b));
  }

  _schema() {
    const t = (k) => this._t(k);
    const camFilter = { domain: 'camera', integration: 'frigate' };
    const lpOptions = [
      { value: 'auto', label: t('lp_auto') },
      { value: 'mse', label: t('lp_mse') },
      { value: 'snapshot', label: t('lp_snapshot') },
    ];
    this._camKeys = this._cameraList();
    const h = this._hass;
    const camSchema = this._camKeys.map((id, i) => ({
      type: 'expandable',
      name: `co_${i}`,
      title: h?.states[id]?.attributes?.friendly_name || id,
      schema: [
        { name: 'name', selector: { text: {} } },
        { name: 'live_provider', selector: { select: { mode: 'dropdown', options: [{ value: 'default', label: t('lp_default') }, ...lpOptions] } } },
        { name: 'go2rtc_stream', selector: { text: {} } },
      ],
    }));
    return [
      { name: 'title', selector: { text: {} } },
      { name: 'cameras', selector: { entity: { multiple: true, filter: camFilter } } },
      {
        type: 'expandable', name: 'sec_live', title: t('sec_live'), flatten: true, schema: [
          { name: 'live_provider', selector: { select: { mode: 'dropdown', options: lpOptions } } },
          { name: 'grid_live', selector: { boolean: {} } },
          { name: 'max_live_streams', selector: { number: { min: 1, max: 36, step: 1, mode: 'box' } } },
          { name: 'snapshot_interval', selector: { number: { min: 1, max: 60, step: 1, mode: 'box', unit_of_measurement: 's' } } },
          { name: 'fit', selector: { select: { mode: 'dropdown', options: [{ value: 'contain', label: t('fit_contain') }, { value: 'cover', label: t('fit_cover') }] } } },
        ],
      },
      ...(camSchema.length ? [{ type: 'expandable', name: 'sec_cameras', title: t('sec_cameras'), flatten: true, schema: camSchema }] : []),
      {
        type: 'expandable', name: 'sec_events', title: t('sec_events'), flatten: true, schema: [
          { name: 'alerts_panel', selector: { boolean: {} } },
          { name: 'events_limit', selector: { number: { min: 5, max: 200, step: 5, mode: 'box' } } },
          { name: 'event_labels', selector: { select: { multiple: true, custom_value: true, options: EDITOR_LABELS.map((l) => ({ value: l, label: (LABELS[this._lang()]?.[l]) || l })) } } },
          { name: 'gallery_image', selector: { select: { mode: 'dropdown', options: [{ value: 'thumbnail', label: t('gi_thumbnail') }, { value: 'snapshot', label: t('gi_snapshot') }] } } },
          { name: 'clip_pre', selector: { number: { min: 0, max: 60, step: 1, mode: 'box', unit_of_measurement: 's' } } },
          { name: 'clip_post', selector: { number: { min: 0, max: 60, step: 1, mode: 'box', unit_of_measurement: 's' } } },
        ],
      },
      {
        type: 'expandable', name: 'sec_look', title: t('sec_look'), flatten: true, schema: [
          { name: 'timeline_hours', selector: { number: { min: 1, max: 72, step: 1, mode: 'slider', unit_of_measurement: 'h' } } },
          { name: 'timeline_preview', selector: { boolean: {} } },
          { name: 'theme', selector: { select: { mode: 'dropdown', options: [{ value: 'dark', label: t('theme_dark') }, { value: 'ha', label: t('theme_ha') }] } } },
          { name: 'language', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: t('lang_auto') }, { value: 'de', label: 'Deutsch' }, { value: 'en', label: 'English' }] } } },
          { name: 'height', selector: { text: {} } },
        ],
      },
      {
        type: 'expandable', name: 'sec_advanced', title: t('sec_advanced'), flatten: true, schema: [
          { name: 'exclude', selector: { entity: { multiple: true, filter: camFilter } } },
          { name: 'storage_key', selector: { text: {} } },
          { name: 'hls_js_url', selector: { text: {} } },
        ],
      },
    ];
  }

  _data() {
    const c = this._config;
    const d = {};
    for (const k of EDITOR_SIMPLE_KEYS) d[k] = c[k] ?? DEFAULTS[k];
    d.height = c.height && c.height !== 'auto' ? String(c.height) : '';
    d.storage_key = c.storage_key || '';
    d.title = c.title || '';
    d.language = c.language || 'auto';
    d.cameras = Array.isArray(c.cameras) ? c.cameras.map((x) => (typeof x === 'string' ? x : x.entity)).filter(Boolean) : [];
    d.exclude = Array.isArray(c.exclude) ? c.exclude : [];
    d.event_labels = Array.isArray(c.event_labels) ? c.event_labels : [];
    const opts = c.camera_options && typeof c.camera_options === 'object' ? c.camera_options : {};
    (this._camKeys || []).forEach((id, i) => {
      const obj = Array.isArray(c.cameras) ? c.cameras.find((x) => typeof x === 'object' && x?.entity === id) || {} : {};
      const co = { ...(opts[id] || {}), ...obj };
      d[`co_${i}`] = { name: co.name || '', live_provider: co.live_provider || 'default', go2rtc_stream: co.go2rtc_stream || '' };
    });
    return d;
  }

  _toConfig(v) {
    const c = { ...this._config };
    for (const k of EDITOR_OBSOLETE_KEYS) delete c[k];
    for (const k of EDITOR_SIMPLE_KEYS) {
      const val = v[k];
      if (val === undefined || val === null || val === '' || val === DEFAULTS[k]) delete c[k];
      else c[k] = val;
    }
    if (v.title) c.title = v.title; else delete c.title;
    if (v.language && v.language !== 'auto') c.language = v.language; else delete c.language;
    if (Array.isArray(v.cameras) && v.cameras.length) c.cameras = v.cameras.slice(); else delete c.cameras;
    if (Array.isArray(v.exclude) && v.exclude.length) c.exclude = v.exclude.slice(); else delete c.exclude;
    if (Array.isArray(v.event_labels) && v.event_labels.length) c.event_labels = v.event_labels.slice(); else delete c.event_labels;
    const opts = {};
    const prev = this._config.camera_options && typeof this._config.camera_options === 'object' ? this._config.camera_options : {};
    (this._camKeys || []).forEach((id, i) => {
      const o = v[`co_${i}`] || {};
      const out = {};
      if (o.name) out.name = o.name;
      if (o.live_provider && o.live_provider !== 'default') out.live_provider = o.live_provider;
      if (o.go2rtc_stream) out.go2rtc_stream = o.go2rtc_stream;
      if (Object.keys(out).length) opts[id] = out;
    });
    // Optionen von Kameras behalten, die gerade nicht in der Liste stehen
    for (const [id, o] of Object.entries(prev)) if (!(this._camKeys || []).includes(id)) opts[id] = o;
    if (Object.keys(opts).length) c.camera_options = opts; else delete c.camera_options;
    return c;
  }
}
if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, FrigateSurveillanceCardEditor);

/* ---------- Editor der kleinen Kamera-Karte ---------- */
const CAM_EDITOR_TAG = 'frigate-surveillance-camera-card-editor';
const CAM_EDITOR_KEYS = ['show_name', 'show_status', 'show_controls', 'live_provider', 'snapshot_interval', 'fit', 'aspect_ratio',
  'show_events', 'events_count', 'hls_js_url'];

class FrigateSurveillanceCameraCardEditor extends FscBaseEditor {
  _labelKey(name) {
    return { entity: 'cc_entity', name: 'cc_name', go2rtc_stream: 'cam_stream', show_events: 'cc_show_events', events_count: 'cc_events_count' }[name] || name;
  }

  _schema() {
    const t = (k) => this._t(k);
    return [
      { name: 'entity', required: true, selector: { entity: { filter: { domain: 'camera', integration: 'frigate' } } } },
      { name: 'name', selector: { text: {} } },
      {
        type: 'expandable', name: 'sec_live', title: t('sec_live'), flatten: true, schema: [
          { name: 'live_provider', selector: { select: { mode: 'dropdown', options: [
            { value: 'auto', label: t('lp_auto') }, { value: 'mse', label: t('lp_mse') }, { value: 'snapshot', label: t('lp_snapshot') },
          ] } } },
          { name: 'go2rtc_stream', selector: { text: {} } },
          { name: 'snapshot_interval', selector: { number: { min: 1, max: 60, step: 1, mode: 'box', unit_of_measurement: 's' } } },
        ],
      },
      {
        type: 'expandable', name: 'sec_view', title: t('sec_view'), flatten: true, schema: [
          { name: 'aspect_ratio', selector: { select: { mode: 'dropdown', options: ['16:9', '4:3', '1:1', '21:9', '9:16'].map((v) => ({ value: v, label: v })) } } },
          { name: 'fit', selector: { select: { mode: 'dropdown', options: [{ value: 'contain', label: t('fit_contain') }, { value: 'cover', label: t('fit_cover') }] } } },
          { name: 'show_name', selector: { boolean: {} } },
          { name: 'show_status', selector: { boolean: {} } },
          { name: 'show_controls', selector: { boolean: {} } },
        ],
      },
      {
        type: 'expandable', name: 'sec_events', title: t('sec_events'), flatten: true, schema: [
          { name: 'show_events', selector: { boolean: {} } },
          ...(this._config.show_events ? [{ name: 'events_count', selector: { number: { min: 1, max: 30, step: 1, mode: 'box' } } }] : []),
        ],
      },
      {
        type: 'expandable', name: 'sec_advanced', title: t('sec_advanced'), flatten: true, schema: [
          { name: 'hls_js_url', selector: { text: {} } },
        ],
      },
    ];
  }

  _schemaKey() { return this._config?.show_events ? 'ev' : ''; }

  _data() {
    const c = this._config;
    const d = {};
    for (const k of CAM_EDITOR_KEYS) d[k] = c[k] ?? CAM_DEFAULTS[k];
    d.entity = c.entity || '';
    d.name = c.name || '';
    d.go2rtc_stream = c.go2rtc_stream || '';
    return d;
  }

  _toConfig(v) {
    const c = { ...this._config };
    for (const k of CAM_EDITOR_KEYS) {
      const val = v[k];
      if (val === undefined || val === null || val === '' || val === CAM_DEFAULTS[k]) delete c[k];
      else c[k] = val;
    }
    for (const k of ['entity', 'name', 'go2rtc_stream']) { if (v[k]) c[k] = v[k]; else delete c[k]; }
    for (const k of CAM_OBSOLETE_KEYS) delete c[k];
    return c;
  }
}
if (!customElements.get(CAM_EDITOR_TAG)) customElements.define(CAM_EDITOR_TAG, FrigateSurveillanceCameraCardEditor);

/* ------------------------------------------------------------------ */
/*  Kleine Kamera-Karte: eine Kamera live, mit Status, Bedienung und   */
/*  optional den letzten Ereignissen (Clip direkt in der Karte).       */
/*  Antippen des Live-Bildes öffnet die Details von Home Assistant.    */
/* ------------------------------------------------------------------ */
const CAM_TAG = 'frigate-surveillance-camera-card';

const CAM_DEFAULTS = {
  entity: null,
  name: null,
  show_name: true,
  show_status: true,
  show_controls: true,
  live_provider: 'auto',
  go2rtc_stream: null,
  snapshot_interval: 3,
  fit: 'contain',
  aspect_ratio: '16:9',
  show_events: false,
  events_count: 6,
  hls_js_url: DEFAULTS.hls_js_url,
};
/* Optionen früherer Versionen, die es nicht mehr gibt */
const CAM_OBSOLETE_KEYS = ['tap_action', 'replay_seconds', 'instance_id'];

const CAM_STYLES = `
/* Höhe: "automatisch" = Seitenverhältnis; stellt man die Höhe im Dashboard ein, füllt die Karte genau diese Höhe */
:host { display: block; height: 100%; --fsc-accent: var(--primary-color, #2b8cff); --fsc-rec: #ff4d4f; --fsc-motion: #ffa940; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
button { font: inherit; color: inherit; }
ha-card {
  display: flex; flex-direction: column; height: 100%; overflow: hidden; position: relative; color: var(--primary-text-color);
  background: var(--ha-card-background, var(--card-background-color, #fff));
  border-radius: var(--ha-card-border-radius, 12px);
  border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
  box-shadow: var(--ha-card-box-shadow, none);
}
.i { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; display: block; }
.stage { position: relative; width: 100%; flex: 1 1 auto; min-height: 0; background: #000; overflow: hidden; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.media { position: absolute; inset: 0; }
.msg { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; padding: 16px; color: #aaa; font-size: 14px; }
.t-top {
  position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 6px; padding: 8px 10px 16px;
  background: linear-gradient(rgba(0,0,0,.6), transparent); pointer-events: none; z-index: 2; min-width: 0;
}
.t-name { font-weight: 600; font-size: 14px; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.t-badges { display: flex; gap: 4px; align-items: center; margin-left: auto; flex: none; }
.chip { display: inline-flex; align-items: center; height: 19px; padding: 0 7px; border-radius: 10px; font-size: 11px; font-weight: 600;
  background: rgba(0,0,0,.55); color: #fff; border: 1px solid var(--c, #888); white-space: nowrap; }
.recb { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; font-weight: 700; color: #fff; background: rgba(0,0,0,.5); border-radius: 4px; padding: 1px 5px; }
.recb::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--fsc-rec); animation: blink 1.6s infinite; }
.mob { color: var(--fsc-motion); display: inline-flex; }
.mob .i { width: 16px; height: 16px; }
@keyframes blink { 50% { opacity: .25; } }
.stage.motion::after { content: ""; position: absolute; inset: 0; border: 2px solid rgba(255,169,64,.75); pointer-events: none; z-index: 4; }
.c-acts { position: absolute; right: 8px; bottom: 8px; display: flex; gap: 4px; z-index: 3; opacity: 0; transition: opacity .15s; }
.stage:hover .c-acts { opacity: 1; }
@media (hover: none) { .c-acts { opacity: 1; } }
.media > .clip { position: absolute; inset: 0; z-index: 1; }
.ib { display: inline-grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 9px; cursor: pointer;
  background: rgba(0,0,0,.55); color: #fff; backdrop-filter: blur(4px); }
.ib:hover { background: rgba(0,0,0,.8); }
.ib.on { background: var(--fsc-accent); }
.ib .i { width: 18px; height: 18px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Ereignis-Clip in der Karte */
.stage.rec .c-acts { bottom: auto; top: 42px; }
.stage.rec .t-top { display: none; }
.pbbar { position: absolute; left: 8px; top: 8px; right: 8px; z-index: 5; display: flex; align-items: center; gap: 8px; color: #fff; font-size: 12.5px; pointer-events: none; }
.pbbar .pbt { background: rgba(0,0,0,.65); padding: 4px 10px; border-radius: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.pbbar .live { pointer-events: auto; margin-left: auto; border: 0; cursor: pointer; background: var(--fsc-rec); color: #fff; font-weight: 700; font-size: 12px;
  padding: 5px 12px; border-radius: 14px; display: inline-flex; align-items: center; gap: 5px; flex: none; }
.pbbar .live .i { width: 15px; height: 15px; }

/* Letzte Ereignisse */
.evs { flex: none; display: flex; gap: 8px; padding: 8px; overflow-x: auto; scrollbar-width: thin; }
.evs .none { color: var(--secondary-text-color, #888); font-size: 13px; padding: 6px 4px; }
.evt { flex: none; width: 118px; cursor: pointer; border-radius: 8px; overflow: hidden; background: #000; position: relative; aspect-ratio: 16 / 9; border: 2px solid transparent; }
.evt:hover, .evt.on { border-color: var(--fsc-accent); }
.evt img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity .25s; }
.evt img.ld { opacity: 1; }
.evt .chip { position: absolute; left: 4px; bottom: 4px; height: 17px; font-size: 10px; padding: 0 5px; }
.evt .tm { position: absolute; right: 4px; top: 4px; font-size: 10.5px; font-weight: 600; color: #fff; background: rgba(0,0,0,.6); padding: 1px 5px; border-radius: 5px; }
.evt .lb { position: absolute; left: 4px; top: 4px; background: var(--fsc-rec); color: #fff; font-size: 9px; font-weight: 700; padding: 1px 4px; border-radius: 4px; }

/* Live-Element (gemeinsam mit der Überwachungs-Karte) */
fsc-live-view { position: absolute; inset: 0; display: block; background: #000; overflow: hidden; }
.lv-poster, .lv-stream, .lv-stream > * { position: absolute; inset: 0; width: 100%; height: 100%; }
.lv-poster { object-fit: var(--fsc-fit, contain); opacity: 0; }
fsc-live-view.has-poster .lv-poster { opacity: 1; }
fsc-live-view.playing .lv-poster { opacity: 0; transition: opacity .4s .3s; }
.lv-stream > video { object-fit: var(--fsc-fit, contain); background: transparent; }
.lv-stream ha-camera-stream { display: flex; align-items: center; justify-content: center; --video-max-height: 100%; }
.lv-msg { position: absolute; inset: 0; display: none; place-items: center; color: #999; z-index: 1; text-align: center; font-size: 13px; }
.lv-msg > * { margin: 0 auto; }
fsc-live-view.has-msg .lv-msg { display: grid; align-content: center; gap: 6px; }
.lv-msg .i { width: 30px; height: 30px; }
.lv-spin { position: absolute; left: 50%; top: 50%; width: 28px; height: 28px; margin: -14px; border-radius: 50%; border: 3px solid rgba(255,255,255,.2);
  border-top-color: #fff; animation: spin .8s linear infinite; display: none; z-index: 2; }
fsc-live-view.loading .lv-spin { display: block; }

/* PTZ */
.ptz { position: absolute; left: 8px; bottom: 8px; z-index: 6; display: none; flex-direction: column; gap: 4px; padding: 6px;
  background: rgba(20,23,28,.85); border-radius: 12px; backdrop-filter: blur(6px); }
.ptz.open { display: flex; }
.ptz-pad { display: grid; grid-template-columns: repeat(3, 32px); grid-template-rows: repeat(3, 32px); gap: 3px; }
.ptz-pad .ib, .ptz-row .ib { width: 32px; height: 32px; background: rgba(255,255,255,.12); touch-action: none; }
.ptz-pad .ib:active, .ptz-row .ib:active { background: var(--fsc-accent); }
.ptz-row { display: flex; gap: 3px; justify-content: center; }

/* Vollbild */
ha-card:fullscreen, ha-card.pfs { display: flex; flex-direction: column; background: #000; border-radius: 0; }
ha-card.pfs { position: fixed; inset: 0; z-index: 9999; }
ha-card:fullscreen .stage, ha-card.pfs .stage { flex: 1; aspect-ratio: auto !important; }
ha-card:fullscreen .evs, ha-card.pfs .evs { background: #111; }
${CLIP_CSS}
`;

class FrigateSurveillanceCameraCard extends HTMLElement {
  static getConfigElement() { return document.createElement(CAM_EDITOR_TAG); }
  static getStubConfig(hass) {
    const id = hass ? Object.keys(hass.states).find((e) => isFrigateCamera(hass, e)) : null;
    return id ? { entity: id } : {};
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.api = new FrigateApi(() => this._hass);
    this._mode = 'live';
    this._muted = true;
    this._timers = [];
    this._events = [];
    this._onFs = () => this._renderActions();
  }

  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    this._config = { ...CAM_DEFAULTS, ...config };
    if (this._built) this._teardown();
    if (this._hass) this._init();
  }

  set hass(h) {
    this._hass = h;
    if (!this._config) return;
    if (!this._built) { this._init(); return; }
    this._update();
  }
  get hass() { return this._hass; }

  getCardSize() { return this._config?.show_events ? 6 : 4; }
  getGridOptions() { return { columns: 6, min_columns: 3, rows: 'auto', min_rows: 2 }; }

  connectedCallback() {
    document.addEventListener('fullscreenchange', this._onFs);
    if (this._built) this._startTimers();
  }
  disconnectedCallback() {
    document.removeEventListener('fullscreenchange', this._onFs);
    this._stopTimers();
    this._stopRec();
  }

  t(key, vars) {
    let s = (STR[this._lang || 'de'] && STR[this._lang || 'de'][key]) ?? STR.en[key] ?? key;
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
    return s;
  }
  label(l) { return LABELS[this._lang]?.[l] || String(l || '').replace(/_/g, ' ').replace(/^\w/, (m) => m.toUpperCase()); }
  $(s) { return this.shadowRoot.querySelector(s); }

  _init() {
    const h = this._hass, c = this._config;
    this._lang = (h.locale?.language || h.language || 'de').slice(0, 2);
    if (!STR[this._lang]) this._lang = 'en';
    this._fmt = new Fmt(h.locale?.language || h.language || this._lang);
    this.style.setProperty('--fsc-fit', c.fit);
    const parts = String(c.aspect_ratio || '16:9').replace(/\s/g, '').split(/[:/x]/).map(Number);
    const ratio = parts[0] > 0 && parts[1] > 0 ? `${parts[0]} / ${parts[1]}` : '16 / 9';
    this.shadowRoot.innerHTML = `<style>${CAM_STYLES}</style>
      <ha-card>
        <div class="stage" style="aspect-ratio:${ratio}">
          <div class="media"></div>
          <div class="t-top"><span class="t-name"></span><span class="t-badges"></span></div>
          <div class="pbbar" hidden></div>
          <div class="c-acts"></div>
          <div class="ptz"></div>
        </div>
        <div class="evs" hidden></div>
      </ha-card>`;
    this._built = true;
    if (!this._clickBound) { this._clickBound = true; this.shadowRoot.addEventListener('click', (e) => this._onClick(e)); }
    const st = c.entity ? h.states[c.entity] : null;
    if (!c.entity || !st) {
      this.$('.media').innerHTML = `<div class="msg">${esc(c.entity ? this.t('cam_missing', { id: c.entity }) : this.t('pick_entity'))}</div>`;
      this.$('.t-top').hidden = true;
      return;
    }
    this._cam = buildCamera(h, { entity: c.entity, name: c.name || undefined, live_provider: c.live_provider, go2rtc_stream: c.go2rtc_stream || undefined }, c, this.t.bind(this));
    const lv = document.createElement(LIVE_TAG);
    lv.setup(this, this._cam);
    lv.hass = h;
    lv.setMuted(true);
    lv.setMode('live');
    this._lv = lv;
    this.$('.media').appendChild(lv);
    this.$('.t-name').textContent = this._cam.name;
    this.$('.t-name').hidden = !c.show_name;
    this.$('.t-top').hidden = !c.show_name && !c.show_status;
    this._renderActions();
    this._update(true);
    this._checkPtz();
    if (c.show_events) { this.$('.evs').hidden = false; this._loadEvents(); }
    if (this.isConnected) this._startTimers();
  }

  _teardown() {
    this._stopTimers();
    this._stopRec();
    this._lv?.remove();
    this._lv = null;
    this._cam = null;
    this._built = false;
    this._sig = null;
    this._ptzOpen = false;
    this._events = [];
    this.shadowRoot.innerHTML = '';
  }

  _startTimers() {
    this._stopTimers();
    if (this._config.show_events && this._cam) this._timers.push(setInterval(() => this._loadEvents(), 60000));
  }
  _stopTimers() { this._timers.forEach(clearInterval); this._timers = []; }

  _update(force) {
    if (!this._cam) return;
    if (this._lv) this._lv.hass = this._hass;
    const s = cameraStatus(this._hass, this._cam);
    const sig = JSON.stringify(s);
    if (!force && sig === this._sig) return;
    const prevObjs = this._objCount || 0;
    this._objCount = s.objects.reduce((a, o) => a + o.n, 0);
    this._sig = sig;
    this.$('.stage').classList.toggle('motion', this._config.show_status && !!s.motion && !s.offline && this._mode === 'live');
    this.$('.t-badges').innerHTML = this._config.show_status && !s.offline ? [
      ...s.objects.map((o) => `<span class="chip" style="--c:${labelColor(o.label)}">${esc(this.label(o.label))}${o.n > 1 ? ' ' + o.n : ''}</span>`),
      s.motion ? `<span class="mob" title="${esc(this.t('motion'))}">${icon('motion')}</span>` : '',
      s.rec ? '<span class="recb">REC</span>' : '',
    ].join('') : '';
    // Neues Objekt erkannt → Ereignisliste kurz danach auffrischen
    if (!force && this._objCount > prevObjs && this._config.show_events) {
      clearTimeout(this._evT);
      this._evT = setTimeout(() => this._loadEvents(), 2500);
    }
  }

  _renderActions() {
    const box = this.$('.c-acts');
    if (!box || !this._cam) return;
    if (!this._config.show_controls) { box.innerHTML = ''; return; }
    const t = this.t.bind(this);
    const fs = !!document.fullscreenElement || this.$('ha-card')?.classList.contains('pfs');
    box.innerHTML = `
      ${this._cam.ptz && this._mode === 'live' ? `<button class="ib ${this._ptzOpen ? 'on' : ''}" data-action="ptz" title="${esc(t('ptz'))}">${icon('ptz')}</button>` : ''}
      <button class="ib" data-action="mute" title="${esc(this._muted ? t('unmute') : t('mute'))}">${icon(this._muted ? 'volOff' : 'volOn')}</button>
      <button class="ib" data-action="snap" title="${esc(t('save_frame'))}">${icon('shot')}</button>
      <button class="ib" data-action="fs" title="${esc(fs ? t('exit_fullscreen') : t('fullscreen'))}">${icon(fs ? 'fsExit' : 'fs')}</button>`;
  }

  async _checkPtz() {
    const cam = this._cam;
    if (!cam || cam.ptz !== undefined) return;
    cam.ptz = null;
    try {
      const info = await this.api.ptzInfo(cam.instance, cam.frigate);
      const f = info?.features || [];
      cam.ptz = f.length || (info?.presets || []).length ? { features: f, presets: info.presets || [] } : null;
    } catch (e) { cam.ptz = null; }
    if (cam === this._cam) this._renderActions();
  }

  _renderPtz() {
    const box = this.$('.ptz');
    const cam = this._cam;
    if (!this._ptzOpen || !cam?.ptz || this._mode !== 'live') { box.classList.remove('open'); return; }
    const f = cam.ptz.features;
    const pt = !f.length || f.some((x) => x.startsWith('pt'));
    const zoom = f.some((x) => x.startsWith('zoom'));
    box.innerHTML = `
      ${pt ? `<div class="ptz-pad">
        <span></span><button class="ib" data-ptz="move" data-arg="up">${icon('up')}</button><span></span>
        <button class="ib" data-ptz="move" data-arg="left">${icon('left')}</button><span></span><button class="ib" data-ptz="move" data-arg="right">${icon('right')}</button>
        <span></span><button class="ib" data-ptz="move" data-arg="down">${icon('down')}</button><span></span></div>` : ''}
      ${zoom ? `<div class="ptz-row"><button class="ib" data-ptz="zoom" data-arg="out">${icon('zout')}</button><button class="ib" data-ptz="zoom" data-arg="in">${icon('zin')}</button></div>` : ''}`;
    box.classList.add('open');
    for (const b of box.querySelectorAll('[data-ptz]')) {
      const call = (action, argument) => Promise.resolve(this._hass.callService('frigate', 'ptz', { entity_id: cam.id, action, argument })).catch(() => {});
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } call(b.dataset.ptz, b.dataset.arg); });
      b.addEventListener('pointerup', () => call('stop', ''));
      b.addEventListener('pointercancel', () => call('stop', ''));
    }
  }

  /* ---------- Klicks ---------- */
  _onClick(e) {
    const el = e.target.closest('[data-action]');
    if (el) {
      e.stopPropagation();
      const a = el.dataset.action;
      if (a === 'ptz') { this._ptzOpen = !this._ptzOpen; this._renderPtz(); this._renderActions(); }
      else if (a === 'mute') this._toggleMute();
      else if (a === 'snap') this._snapshot();
      else if (a === 'fs') this._toggleFullscreen();
      else if (a === 'live') this._stopRec();
      else if (a === 'ev') this._playEvent(el.dataset.id);
      return;
    }
    if (e.target.closest('.ptz, .cp-host') || !e.target.closest('.stage') || !this._cam || this._mode !== 'live') return;
    // Antippen des Live-Bildes öffnet die Details von Home Assistant
    this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: this._cam.id }, bubbles: true, composed: true }));
  }

  _toggleMute() {
    this._muted = !this._muted;
    this._lv?.setMuted(this._muted);
    if (this._recVideo) this._recVideo.muted = this._muted;
    this._renderActions();
  }

  _toggleFullscreen() {
    const card = this.$('ha-card');
    if (document.fullscreenElement) { document.exitFullscreen?.(); return; }
    if (card.classList.contains('pfs')) { card.classList.remove('pfs'); this._renderActions(); return; }
    if (card.requestFullscreen) card.requestFullscreen().catch(() => { card.classList.add('pfs'); this._renderActions(); });
    else { card.classList.add('pfs'); this._renderActions(); }
  }

  _snapshot() {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const dl = (url, name) => {
      const a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener';
      this.shadowRoot.appendChild(a); a.click(); a.remove();
    };
    const v = this._recVideo;
    if (v?.videoWidth) {
      const c = document.createElement('canvas');
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); dl(u, `${this._cam.frigate}_${stamp}.png`); setTimeout(() => URL.revokeObjectURL(u), 5000); }, 'image/png');
      return;
    }
    const url = this._lv?.snapshotUrl();
    if (url) dl(url, `${this._cam.frigate}_${stamp}.jpg`);
  }

  /* ---------- Ereignis-Clip direkt in der Karte ---------- */
  _playEvent(id) {
    const ev = this._events.find((x) => x.id === id);
    if (!ev) return;
    const cam = this._cam;
    const s = ev.start_time - 3;
    const e = Math.min((ev.end_time || nowS()) + 3, nowS());
    const sub = evSubLabel(ev);
    this._stopRec(true);
    this._mode = 'rec';
    this._ptzOpen = false;
    this._renderPtz();
    const stage = this.$('.stage');
    stage.classList.add('rec');
    stage.classList.remove('motion');
    this._lv?.setActive(false);
    if (this._lv) this._lv.style.visibility = 'hidden';
    const host = document.createElement('div');
    host.className = 'clip';
    this.$('.media').appendChild(host);
    const player = new ClipPlayer(host, this, {
      start: s, end: e, markS: ev.start_time, markE: ev.end_time || e, muted: this._muted,
      // HLS zuerst (spulbar), MP4 als Ersatz
      sourcesFor: (from) => [
        { kind: 'hls', path: this.api.pVodRange(cam.instance, cam.frigate, from, e) },
        { kind: 'mp4', path: this.api.pClipMp4(cam.instance, cam.frigate, from, e) },
      ],
    });
    this._rec = player;
    this._recHost = host;
    this._recVideo = player.video;
    const title = `${this.label(ev.label)}${sub ? ' · ' + sub : ''} · ${this._fmt.dm(ev.start_time)} ${this._fmt.hm(ev.start_time)}`;
    const bar = this.$('.pbbar');
    bar.innerHTML = `<span class="pbt">▶ ${esc(title)}</span><button class="live" data-action="live">${icon('live')}${esc(this.t('go_live'))}</button>`;
    bar.hidden = false;
    for (const el of this.shadowRoot.querySelectorAll('.evt')) el.classList.toggle('on', el.dataset.id === id);
    this._renderActions();
    player.load(s).catch(() => {
      if (this._rec !== player) return;
      host.classList.remove('cp-loading');
      bar.querySelector('.pbt').textContent = this.t('playback_error');
    });
  }

  /** Clip beenden; ohne keepUi zurück zum Live-Bild. */
  _stopRec(keepUi) {
    if (this._rec) { this._rec.destroy(); this._rec = null; }
    this._recHost?.remove();
    this._recHost = null;
    this._recVideo = null;
    if (keepUi || this._mode === 'live') return;
    this._mode = 'live';
    const stage = this.$('.stage');
    if (!stage) return;
    stage.classList.remove('rec');
    this.$('.pbbar').hidden = true;
    if (this._lv) { this._lv.style.visibility = ''; this._lv.setActive(true); }
    for (const el of this.shadowRoot.querySelectorAll('.evt.on')) el.classList.remove('on');
    this._sig = null;
    this._update();
    this._renderActions();
  }

  /* ---------- Letzte Ereignisse ---------- */
  async _loadEvents() {
    const cam = this._cam;
    if (!cam || !this._config.show_events) return;
    try {
      const evs = await this.api.events(cam.instance, { cameras: [cam.frigate], limit: clamp(Number(this._config.events_count) || 6, 1, 30) });
      if (cam !== this._cam) return;
      for (const ev of evs) ev._inst = cam.instance;
      this._events = evs;
      this._renderEvents();
    } catch (e) {
      if (cam === this._cam) this.$('.evs').innerHTML = `<div class="none">${esc(this.t('error_frigate'))}</div>`;
    }
  }

  _renderEvents() {
    const box = this.$('.evs');
    if (!box) return;
    if (!this._events.length) { box.innerHTML = `<div class="none">${esc(this.t('no_events'))}</div>`; return; }
    const today = dayStart(nowS());
    const playing = box.querySelector('.evt.on')?.dataset.id;
    box.innerHTML = this._events.map((ev) => {
      const path = this.api.pThumb(ev._inst, ev.id);
      const ready = this.api.signedNow(path);
      const img = ready ? `<img class="ld" alt="" src="${esc(ready)}">` : `<img alt="" data-sign="${esc(path)}">`;
      const time = dayStart(ev.start_time) === today ? this._fmt.hm(ev.start_time) : `${this._fmt.dm(ev.start_time)} ${this._fmt.hm(ev.start_time)}`;
      return `<div class="evt ${ev.id === playing ? 'on' : ''}" data-action="ev" data-id="${esc(ev.id)}" title="${esc(this.label(ev.label))} · ${esc(this._fmt.hms(ev.start_time))}">
        ${img}${ev.end_time ? '' : `<span class="lb">${esc(this.t('live_now'))}</span>`}
        <span class="tm">${esc(time)}</span>
        <span class="chip" style="--c:${labelColor(ev.label)}">${esc(this.label(ev.label))}</span>
      </div>`;
    }).join('');
    for (const img of box.querySelectorAll('img[data-sign]')) {
      const path = img.dataset.sign;
      img.removeAttribute('data-sign');
      img.onload = () => img.classList.add('ld');
      this.api.sign(path).then((u) => { img.src = u; }).catch(() => {});
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Registrierung                                                      */
/* ------------------------------------------------------------------ */
Object.assign(FrigateSurveillanceCard.prototype, PlaybackMixin, ZoomMixin, EventsMixin);

if (!customElements.get(TAG)) customElements.define(TAG, FrigateSurveillanceCard);
if (!customElements.get(CAM_TAG)) customElements.define(CAM_TAG, FrigateSurveillanceCameraCard);

window.customCards = window.customCards || [];
const DOC_URL = 'https://github.com/meisterr750/Frigate-Surveillance-Card';
if (!window.customCards.some((c) => c.type === TAG)) {
  window.customCards.push({
    type: TAG,
    name: 'Frigate Surveillance Card',
    description: 'Vollflächige Überwachungs-Oberfläche für Frigate: Live-Raster, Zeitleiste und Ereignisse.',
    preview: false,
    documentationURL: DOC_URL,
  });
}
if (!window.customCards.some((c) => c.type === CAM_TAG)) {
  window.customCards.push({
    type: CAM_TAG,
    name: 'Frigate Kamera',
    description: 'Eine Frigate-Kamera live – mit Status (REC, Bewegung, Objekte), PTZ, Vollbild und auf Wunsch den letzten Ereignissen.',
    preview: true,
    documentationURL: DOC_URL,
  });
}

console.info(
  `%c FRIGATE-SURVEILLANCE-CARD %c v${VERSION} `,
  'color:#fff;background:#2b8cff;font-weight:700;border-radius:3px 0 0 3px',
  'color:#2b8cff;background:#1a1e24;font-weight:700;border-radius:0 3px 3px 0',
);
})();
