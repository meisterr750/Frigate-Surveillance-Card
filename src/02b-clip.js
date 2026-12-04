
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
