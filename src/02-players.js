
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
