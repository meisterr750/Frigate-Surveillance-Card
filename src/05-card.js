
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
