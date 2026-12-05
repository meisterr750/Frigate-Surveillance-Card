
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
