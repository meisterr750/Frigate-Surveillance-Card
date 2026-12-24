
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
