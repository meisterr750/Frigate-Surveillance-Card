
/* ------------------------------------------------------------------ */
/*  Kleine Kamera-Karte: eine Kamera, live, mit Status, Rückblick      */
/*  und optionalen letzten Ereignissen                                  */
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
  tap_action: 'fullscreen',
  show_events: false,
  events_count: 6,
  replay_seconds: 30,
  hls_js_url: DEFAULTS.hls_js_url,
  instance_id: null,
};

const CAM_STYLES = `
:host { display: block; --fsc-accent: var(--primary-color, #2b8cff); --fsc-rec: #ff4d4f; --fsc-motion: #ffa940; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
button { font: inherit; color: inherit; }
ha-card {
  display: block; overflow: hidden; position: relative; color: var(--primary-text-color);
  background: var(--ha-card-background, var(--card-background-color, #fff));
  border-radius: var(--ha-card-border-radius, 12px);
  border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
  box-shadow: var(--ha-card-box-shadow, none);
}
.i { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; display: block; }
.stage { position: relative; width: 100%; background: #000; overflow: hidden; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.media { position: absolute; inset: 0; }
.media > video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: var(--fsc-fit, contain); background: #000; }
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
.stage:hover .c-acts, .stage.show .c-acts { opacity: 1; }
@media (hover: none) { .c-acts { opacity: 1; } }
.ib { display: inline-grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 9px; cursor: pointer;
  background: rgba(0,0,0,.55); color: #fff; backdrop-filter: blur(4px); }
.ib:hover { background: rgba(0,0,0,.8); }
.ib.on { background: var(--fsc-accent); }
.ib .i { width: 18px; height: 18px; }
.stage.rec .c-acts { bottom: auto; top: 40px; }
.pbbar { position: absolute; left: 8px; top: 8px; right: 8px; z-index: 5; display: flex; align-items: center; gap: 8px; color: #fff; font-size: 12.5px; pointer-events: none; }
.pbbar .pbt { background: rgba(0,0,0,.65); padding: 4px 10px; border-radius: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.pbbar .live { pointer-events: auto; margin-left: auto; border: 0; cursor: pointer; background: var(--fsc-rec); color: #fff; font-weight: 700; font-size: 12px;
  padding: 5px 12px; border-radius: 14px; display: inline-flex; align-items: center; gap: 5px; flex: none; }
.pbbar .live .i { width: 15px; height: 15px; }
.stage.rec .t-top { display: none; }
.spin { position: absolute; left: 50%; top: 50%; width: 28px; height: 28px; margin: -14px; border-radius: 50%; border: 3px solid rgba(255,255,255,.2);
  border-top-color: #fff; animation: spin .8s linear infinite; display: none; z-index: 2; }
.stage.loading .spin { display: block; }
@keyframes spin { to { transform: rotate(360deg); } }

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

/* Letzte Ereignisse */
.evs { display: flex; gap: 8px; padding: 8px; overflow-x: auto; scrollbar-width: thin; }
.evs .none { color: var(--secondary-text-color, #888); font-size: 13px; padding: 6px 4px; }
.evt { flex: none; width: 118px; cursor: pointer; border-radius: 8px; overflow: hidden; background: #000; position: relative; aspect-ratio: 16 / 9; border: 2px solid transparent; }
.evt:hover { border-color: var(--fsc-accent); }
.evt.on { border-color: var(--fsc-accent); }
.evt img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity .25s; }
.evt img.ld { opacity: 1; }
.evt .chip { position: absolute; left: 4px; bottom: 4px; height: 17px; font-size: 10px; padding: 0 5px; }
.evt .tm { position: absolute; right: 4px; top: 4px; font-size: 10.5px; font-weight: 600; color: #fff; background: rgba(0,0,0,.6); padding: 1px 5px; border-radius: 5px; }
.evt .lb { position: absolute; left: 4px; top: 4px; background: var(--fsc-rec); color: #fff; font-size: 9px; font-weight: 700; padding: 1px 4px; border-radius: 4px; }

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
  getGridOptions() { return { columns: 6, min_columns: 3, rows: 'auto' }; }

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
          <div class="spin"></div>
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
    this.shadowRoot.innerHTML = '';
  }

  _startTimers() {
    this._stopTimers();
    if (this._config.show_events && this._cam) this._timers.push(setInterval(() => this._loadEvents(), 60000));
  }
  _stopTimers() { this._timers.forEach(clearInterval); this._timers = []; }

  _update(force) {
    if (!this._cam) return;
    this._lv && (this._lv.hass = this._hass);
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
    const live = this._mode === 'live';
    box.innerHTML = `
      ${this._cam.ptz && live ? `<button class="ib ${this._ptzOpen ? 'on' : ''}" data-action="ptz" title="${esc(t('ptz'))}">${icon('ptz')}</button>` : ''}
      ${live && this._config.replay_seconds > 0 ? `<button class="ib" data-action="replay" title="${esc(t('replay_n', { n: this._config.replay_seconds }))}">${icon('back10').replace('>10<', `>${Math.min(99, this._config.replay_seconds)}<`)}</button>` : ''}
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
      else if (a === 'replay') this._replay();
      else if (a === 'live') this._stopRec();
      else if (a === 'mute') this._toggleMute();
      else if (a === 'snap') this._snapshot();
      else if (a === 'fs') this._toggleFullscreen();
      else if (a === 'ev') this._playEvent(el.dataset.id);
      return;
    }
    if (e.target.closest('.ptz, .cp-host')) return;
    if (!e.target.closest('.stage') || !this._cam) return;
    const ta = this._config.tap_action;
    if (ta === 'fullscreen') this._toggleFullscreen();
    else if (ta === 'more-info') this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: this._cam.id }, bubbles: true, composed: true }));
    else this.$('.stage').classList.toggle('show');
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
    const cam = this._cam;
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
      c.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b); dl(u, `${cam.frigate}_${stamp}.png`); setTimeout(() => URL.revokeObjectURL(u), 5000); }, 'image/png');
      return;
    }
    const url = this._lv?.snapshotUrl();
    if (url) dl(url, `${cam.frigate}_${stamp}.jpg`);
  }

  /* ---------- Rückblick & Ereignis-Clips direkt in der Karte ---------- */
  _replay() {
    const cam = this._cam;
    const n = nowS();
    const start = Math.floor(n - this._config.replay_seconds);
    const end = Math.floor(n);
    this._playClip({
      start, end, endsToLive: true,
      title: `${this.t('replay')} · ${this._fmt.hms(start)}`,
      sourcesFor: (from) => [
        { kind: 'hls', path: this.api.pVodRange(cam.instance, cam.frigate, from, end) },
        { kind: 'mp4', path: this.api.pClipMp4(cam.instance, cam.frigate, from, end) },
      ],
    });
  }

  _playEvent(id) {
    const ev = this._events.find((x) => x.id === id);
    if (!ev) return;
    const cam = this._cam;
    const s = ev.start_time - 3;
    const e = Math.min((ev.end_time || nowS()) + 3, nowS());
    const sub = evSubLabel(ev);
    this._playClip({
      start: s, end: e, markS: ev.start_time, markE: ev.end_time || e, evId: id,
      title: `${this.label(ev.label)}${sub ? ' · ' + sub : ''} · ${this._fmt.dm(ev.start_time)} ${this._fmt.hm(ev.start_time)}`,
      sourcesFor: (from) => [
        { kind: 'mp4', path: this.api.pClipMp4(cam.instance, cam.frigate, from, e) },
        { kind: 'hls', path: this.api.pVodRange(cam.instance, cam.frigate, from, e) },
      ],
    });
  }

  /** Spielt einen Aufnahme-Ausschnitt mit eigener Abspielleiste direkt in der Karte ab. */
  async _playClip(o) {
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
      start: o.start, end: o.end, markS: o.markS, markE: o.markE, muted: this._muted, sourcesFor: o.sourcesFor,
      onEnded: () => { if (o.endsToLive && this._rec === player) this._stopRec(); },
    });
    this._rec = player;
    this._recHost = host;
    this._recVideo = player.video;
    const bar = this.$('.pbbar');
    bar.innerHTML = `<span class="pbt">▶ ${esc(o.title)}</span><button class="live" data-action="live">${icon('live')}${esc(this.t('go_live'))}</button>`;
    bar.hidden = false;
    for (const el of this.shadowRoot.querySelectorAll('.evt')) el.classList.toggle('on', el.dataset.id === o.evId);
    this._renderActions();
    try {
      await player.load(o.start);
    } catch (e) {
      if (this._rec !== player) return;
      host.classList.remove('cp-loading');
      bar.querySelector('.pbt').textContent = this.t('playback_error');
    }
  }

  _stopRec(keepUi) {
    if (this._rec) { this._rec.destroy(); this._rec = null; }
    this._recHost?.remove();
    this._recHost = null;
    this._recVideo = null;
    if (keepUi) return;
    this._mode = 'live';
    const stage = this.$('.stage');
    if (!stage) return;
    stage.classList.remove('rec', 'loading');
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
      this.$('.evs').innerHTML = `<div class="none">${esc(this.t('error_frigate'))}</div>`;
    }
  }

  _renderEvents() {
    const box = this.$('.evs');
    if (!this._events.length) { box.innerHTML = `<div class="none">${esc(this.t('no_events'))}</div>`; return; }
    const today = dayStart(nowS());
    box.innerHTML = this._events.map((ev) => {
      const path = this.api.pThumb(ev._inst, ev.id);
      const ready = this.api.signedNow(path);
      const img = ready ? `<img class="ld" alt="" src="${esc(ready)}">` : `<img alt="" data-sign="${esc(path)}">`;
      const time = dayStart(ev.start_time) === today ? this._fmt.hm(ev.start_time) : `${this._fmt.dm(ev.start_time)} ${this._fmt.hm(ev.start_time)}`;
      return `<div class="evt" data-action="ev" data-id="${esc(ev.id)}" title="${esc(this.label(ev.label))} · ${esc(this._fmt.hms(ev.start_time))}">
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
