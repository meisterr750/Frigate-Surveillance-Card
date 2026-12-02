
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
  return { inSeg: false, vt: null, next: null };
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
    el.innerHTML = `<video playsinline muted preload="auto"></video><div class="rt-msg"></div><div class="spinner"></div>`;
    this.el = el;
    this.video = el.querySelector('video');
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.style.objectFit = card._config.fit;
    this.msg = el.querySelector('.rt-msg');
    this.player = new RecPlayer(this.video, card);
    this.win = null;
    this.loading = false;
    this.noData = false;
    this.token = 0;
    this.video.addEventListener('waiting', () => el.classList.add('buffering'));
    this.video.addEventListener('playing', () => el.classList.remove('buffering'));
    this.video.addEventListener('canplay', () => el.classList.remove('buffering'));
    this.video.addEventListener('error', () => {
      if (this.loading || !this.win || this.win.empty) return;
      this.win = { start: this.win.start, end: this.win.end, empty: true, failed: true };
      card._syncTile(this);
    });
  }

  isBuffering() {
    if (this.loading) return Date.now() - this.loadStart < 12000;
    if (!this.win || this.win.empty || this.noData) return false;
    return this.video.readyState < 3 && Date.now() - (this.lastSeek || 0) < 12000;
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

  sync(t, playing, rate) {
    if (this.loading || t == null) return;
    const w = this.win;
    const v = this.video;
    if (!w || t < w.start - 0.01 || t >= w.end - 0.2) {
      if (t < nowS() - 2) this.load(t);
      return;
    }
    if (w.empty) {
      this.setMsg(this.card.t(w.failed ? 'playback_error' : 'no_recording_short'));
      if (!v.paused) v.pause();
      return;
    }
    const p = segPos(w, t);
    if (!p.inSeg) {
      this.setMsg(this.card.t('no_recording_short'));
      if (!v.paused) v.pause();
      this.seekTo(p.vt, 0.3);
      return;
    }
    this.setMsg('');
    this.seekTo(p.vt, playing ? Math.max(1.5, rate * 0.6) : 0.25);
    if (v.playbackRate !== rate) v.playbackRate = rate;
    if (playing && v.paused) v.play().catch(() => {});
    else if (!playing && !v.paused) v.pause();
  }

  async load(t) {
    const token = ++this.token;
    this.loading = true;
    this.loadStart = Date.now();
    this.el.classList.add('loading');
    this.setMsg('');
    const card = this.card, api = card.api, cam = this.cam;
    const n = nowS();
    const start = Math.floor(t - 5);
    const endH = Math.max(start + 1, Math.min(Math.ceil(t + 1200), Math.floor(n)));
    const endM = Math.max(start + 1, Math.min(Math.ceil(t + 600), Math.floor(n)));
    let segs = null;
    try {
      segs = await api.recordings(cam.instance, cam.frigate, start, endH);
      segs.sort((a, b) => a.start_time - b.start_time);
    } catch (e) { segs = null; }
    if (token !== this.token) return;
    const done = () => {
      this.loading = false;
      this.el.classList.remove('loading');
      card._syncTile(this);
    };
    const segsH = clipSegments(segs, start, endH);
    if (segsH && !segsH.length) {
      this.player.stop();
      this.win = { start, end: Math.max(endH, start + 30), empty: true };
      done();
      return;
    }
    const winH = { start, end: endH, segs: segsH };
    const winM = { start, end: endM, segs: clipSegments(segs, start, endM) };
    const anchor = segsH && t < segsH[0].s ? segsH[0].s : t;
    const sources = [
      { kind: 'hls', path: api.pVodRange(cam.instance, cam.frigate, start, endH), offset: segPos(winH, anchor).vt ?? 0, win: winH },
      { kind: 'mp4', path: api.pClipMp4(cam.instance, cam.frigate, start, endM), offset: segPos(winM, anchor).vt ?? 0, win: winM },
    ];
    try {
      const used = await this.player.load(sources);
      if (!used || token !== this.token) return;
      this.win = used.win;
      this.lastSeek = Date.now();
    } catch (e) {
      if (token !== this.token) return;
      this.win = { start, end: Math.max(endH, start + 60), empty: true, failed: true };
    }
    done();
  }

  destroy() {
    this.token++;
    this.player.stop();
    this.el.remove();
  }
}

const PlaybackMixin = {
  /* ---------- Steuerleiste ---------- */
  _buildTimeline() {
    this._timeline = new Timeline(this.$('.tl'), {
      fmt: this._fmt,
      t: this.t.bind(this),
      onSeek: (time, ev) => {
        if (ev?.cam && !this._max) {
          const i = this._grid.slots.indexOf(ev.cam);
          if (i >= 0) this._selectTile(i);
        }
        this._seek(time);
      },
      onScrub: (time) => this._updateTimeDisplay(time),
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
    const t = this.t.bind(this);
    const maxNav = this._max ? `
      <div class="g maxnav">
        <button class="btn" data-action="unmax">${icon('left')}<span>${esc(t('overview'))}</span></button>
        <button class="ib" data-action="max-step" data-dir="-1">${icon('left')}</button>
        <button class="ib" data-action="max-step" data-dir="1">${icon('right')}</button>
      </div>` : '';
    box.innerHTML = `
      ${maxNav}
      <div class="g transport">
        <button class="ib" data-action="prev-ev" title="${esc(t('prev_event'))}">${icon('prev')}</button>
        <button class="ib" data-action="skip" data-s="-10" title="${esc(t('back10'))}">${icon('back10')}</button>
        <button class="ib play" data-action="play"></button>
        <button class="ib" data-action="skip" data-s="10" title="${esc(t('fwd10'))}">${icon('fwd10')}</button>
        <button class="ib" data-action="next-ev" title="${esc(t('next_event'))}">${icon('next')}</button>
      </div>
      <label class="tdwrap" title="${esc(t('date'))}"><div class="tdisp"></div><input type="date" class="tdpick" data-change="date"></label>
      <select data-change="rate" title="${esc(t('speed'))}">
        ${[0.5, 1, 2, 4, 8, 16].map((r) => `<option value="${r}" ${r === this._clock.rate ? 'selected' : ''}>${String(r).replace('.', ',')}×</option>`).join('')}
      </select>
      <div class="grow"></div>
      <div class="g date">
        <button class="ib" data-action="day" data-dir="-1" title="${esc(t('prev_day'))}">${icon('left')}</button>
        <input type="date" data-change="date">
        <button class="ib" data-action="day" data-dir="1" title="${esc(t('next_day'))}">${icon('right')}</button>
      </div>
      <div class="seg zoom">
        <button data-action="zoom" data-span="3600">1 h</button>
        <button data-action="zoom" data-span="21600">6 h</button>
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
    else { t = this._clock.t; mode = this._clock.playing ? `▶ ${String(this._clock.rate).replace('.', ',')}×` : '❚❚'; cls = 'rec'; }
    if (t == null) return;
    const day = dayStart(t) === dayStart(nowS()) ? this.t('today') : this._fmt.dayShort(t);
    const html = `<span class="tmode">${esc(mode)}</span><span class="ttime">${esc(this._fmt.hms(t))}</span><span class="tdate">${esc(day)}</span>`;
    if (el._html !== html) { el._html = html; el.innerHTML = html; }
    el.className = 'tdisp ' + cls;
  },

  _syncDateInput() {
    if (!this._timeline) return;
    for (const inp of this.$$('.ctrl [data-change="date"]')) {
      inp.value = dateInputValue(Math.min(this._timeline.center, nowS()));
      inp.max = dateInputValue(nowS());
    }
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
    if (this._mode === 'rec' && this._recs.get(r.cam.id) === r) r.sync(this._clock.t, this._clock.playing, this._clock.rate);
  },
  _syncRecs() {
    if (this._mode !== 'rec') return;
    for (const r of this._recs.values()) r.sync(this._clock.t, this._clock.playing, this._clock.rate);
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
    if (c.playing && !this._timeline.dragging) {
      if (!recs.some((r) => r.isBuffering())) c.t += dt * c.rate;
      // Alle Kacheln ohne Aufnahme? → zur nächsten Aufnahme springen
      if (recs.length && recs.every((r) => r.noData && !r.loading)) {
        const next = Math.min(...recs.map((r) => r.nextData(c.t)).filter((x) => x != null));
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
    if (this._mode === 'live') { this._seek(nowS() - 5, { playing: false }); return; }
    this._clock.playing = !this._clock.playing;
    this._clockLast = performance.now();
    this._syncRecs();
    this._renderCtrlState();
  },

  _skip(d) {
    const base = this._mode === 'live' ? nowS() : this._clock.t;
    this._seek(base + d, { playing: this._mode === 'live' ? true : this._clock.playing });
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
    const need = (e, ds) => !e || (!e.loading && ds === today && (force || n - e.fetched >= 50));
    const jobs = [];
    for (let ds = dayStart(tl.start); ds < tl.end && ds <= n; ds = addDays(ds, 1)) {
      const de = addDays(ds, 1);
      const ek = String(ds);
      const ev = D.events.get(ek);
      if (need(ev, ds)) {
        const e = ev || { list: [], fetched: 0 };
        e.loading = true;
        D.events.set(ek, e);
        jobs.push(this._fetchEvents({ after: Math.floor(ds), before: Math.ceil(de), limit: 2000 })
          .then((l) => { e.list = l; e.fetched = nowS(); })
          .catch(() => { if (!e.fetched) D.events.delete(ek); })
          .finally(() => { e.loading = false; }));
      }
      if (focus) {
        const rk = `${focus.id}|${ds}`;
        const rc = D.recs.get(rk);
        if (need(rc, ds)) {
          const r = rc || { ranges: [], motion: [], fetched: 0 };
          r.loading = true;
          D.recs.set(rk, r);
          jobs.push(this.api.recordings(focus.instance, focus.frigate, ds, Math.min(de, n + 60))
            .then((segs) => {
              segs.sort((a, b) => a.start_time - b.start_time);
              r.ranges = mergeRanges(segs.map((x) => [x.start_time, x.end_time]));
              r.motion = mergeRanges(segs.filter((x) => (x.motion || 0) > 0 || (x.objects || 0) > 0).map((x) => [x.start_time, x.end_time]));
              r.fetched = nowS();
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
        events.push({ s: ev.start_time, e: ev.end_time, color: labelColor(ev.label), id: ev.id, cam: cam.id });
      }
    }
    events.sort((a, b) => a.s - b.s);
    const ranges = [], motion = [];
    for (const [k, r] of D.recs) {
      if (!k.startsWith(focus + '|')) continue;
      ranges.push(...r.ranges);
      motion.push(...r.motion);
    }
    tl.setData({ ranges, motion, events });
    this._tlEvents = events;
    const host = this.$('.tl');
    if (host) host.title = focus ? this.t('tl_hint', { cam: this.cam(focus)?.name || '' }) : '';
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
  _c_date(el) {
    if (!el.value) return;
    const [y, m, d] = el.value.split('-').map(Number);
    const ds = new Date(y, m - 1, d, 0, 0, 0, 0).getTime() / 1000;
    this._timeline.showRange(ds, addDays(ds, 1));
  },
  _c_rate(el) {
    this._clock.rate = Number(el.value) || 1;
    this._syncRecs();
    this._updateTimeDisplay();
  },
};
