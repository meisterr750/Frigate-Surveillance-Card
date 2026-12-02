
/* ------------------------------------------------------------------ */
/*  Zeitleiste (Canvas) – feste Mittel-Markierung, darunter wird       */
/*  gespult: Ziehen/Wischen verschiebt die Zeit, Loslassen springt.    */
/* ------------------------------------------------------------------ */
const TL_MIN_SPAN = 120;
const TL_MAX_SPAN = 3 * 86400;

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
    this.playhead = null;
    this.live = true;
    this.data = { ranges: [], motion: [], events: [] };
    this.hoverX = null;
    this.ptrs = new Map();
    this.hits = [];
    this.scrubbing = false;
    this.w = 300;
    this.h = 90;
    this._bind();
    this._ro = new ResizeObserver(() => this._resize());
    this._ro.observe(host);
    this.readColors();
  }

  get start() { return this.center - this.span / 2; }
  get end() { return this.center + this.span / 2; }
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
      motion: v('--fsc-motion', '#ffa940'),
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
    this._drawNow();
  }

  xAt(t) { return ((t - this.start) / this.span) * this.w; }
  timeAt(x) { return this.start + (x / this.w) * this.span; }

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
    this._setCenter((s + e) / 2);
    this._detached = true;
    this.opts.onZoom?.(this.span);
  }
  setData(d) { this.data = d; this.draw(); }
  /** Abspielposition setzen. Die Zeitleiste zentriert sich darauf, solange niemand zieht. */
  setPlayhead(t, live) {
    this.playhead = t;
    this.live = !!live;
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

  _drawNow() {
    const { ctx, w, h, c } = this;
    if (!c) return;
    const now = nowS();
    const span = this.span;
    const spp = span / w;
    const start = this.start, end = this.end;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);

    const RULER = 22;
    const recY = RULER + 6, recH = 14;
    const evY = recY + recH + 6;
    const evH = 7, evGap = 3;
    const maxRows = Math.max(1, Math.floor((h - evY - 3) / (evH + evGap)));

    // Zukunft abdunkeln
    const xNow = this.xAt(now);
    if (xNow < w) {
      ctx.fillStyle = c.future;
      ctx.fillRect(Math.max(0, xNow), 0, w - Math.max(0, xNow), h);
    }

    // Raster & Beschriftung
    const steps = [60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400];
    const step = steps.find((s) => s / spp >= 74) || 86400;
    let minor = null;
    for (const d of [6, 5, 4, 3, 2]) if (step % d === 0 && step / d / spp >= 9) { minor = step / d; break; }
    const base = dayStart(start);
    if (minor) {
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let t = base + Math.floor((start - base) / minor) * minor; t <= end; t += minor) {
        const x = Math.round(this.xAt(t)) + 0.5;
        ctx.moveTo(x, RULER - 4);
        ctx.lineTo(x, RULER);
      }
      ctx.stroke();
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (let t = base + Math.floor((start - base) / step) * step; t <= end + step; t += step) {
      const x = Math.round(this.xAt(t)) + 0.5;
      if (x < -60 || x > w + 60) continue;
      const midnight = Math.abs(t - dayStart(t + 1)) < 1;
      ctx.strokeStyle = midnight ? 'rgba(255,255,255,0.22)' : c.grid;
      ctx.beginPath();
      ctx.moveTo(x, midnight ? 0 : RULER - 7);
      ctx.lineTo(x, h);
      ctx.stroke();
      ctx.fillStyle = midnight ? c.strong : c.text;
      ctx.font = (midnight ? '600 ' : '') + '11px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.fillText(midnight ? this.opts.fmt.dayShort(t) : this.opts.fmt.hm(t), x, RULER / 2 - 1);
    }

    // Aufnahmespur (ausgewählte Kamera)
    ctx.fillStyle = c.track;
    this._rr(0, recY, w, recH, 3);
    ctx.fill();
    ctx.fillStyle = c.rec;
    for (const [s, e] of this.data.ranges) {
      if (e < start || s > end) continue;
      const x1 = this.xAt(s), x2 = this.xAt(e);
      ctx.fillRect(x1, recY, Math.max(1, x2 - x1), recH);
    }
    ctx.fillStyle = c.motion;
    for (const [s, e] of this.data.motion) {
      if (e < start || s > end) continue;
      const x1 = this.xAt(s), x2 = this.xAt(e);
      ctx.fillRect(x1, recY + recH - 4, Math.max(1, x2 - x1), 4);
    }

    // Ereignisse aller Kameras im Raster (gestapelt)
    this.hits = [];
    const rowEnd = [];
    for (const ev of this.data.events) {
      const e = ev.e ?? now;
      if (e < start || ev.s > end) continue;
      const x1 = this.xAt(ev.s);
      const x2 = Math.max(x1 + 5, this.xAt(e));
      let row = rowEnd.findIndex((re) => re < x1 - 2);
      if (row < 0) row = rowEnd.length < maxRows ? rowEnd.length : maxRows - 1;
      rowEnd[row] = Math.max(rowEnd[row] ?? -Infinity, x2);
      const y = evY + row * (evH + evGap);
      ctx.fillStyle = ev.color;
      this._rr(x1, y, x2 - x1, evH, 2.5);
      ctx.fill();
      this.hits.push({ x1: x1 - 3, x2: x2 + 3, y1: y - 2, y2: y + evH + 2, ev });
    }

    // Jetzt-Linie
    if (xNow >= 0 && xNow <= w) {
      ctx.strokeStyle = c.now;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(Math.round(xNow) + 0.5, RULER);
      ctx.lineTo(Math.round(xNow) + 0.5, h);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Mauszeiger
    const cx = w / 2;
    const showHover = this.hoverX != null && !this.dragging && Math.abs(this.hoverX - cx) > 60;
    if (showHover) {
      const x = Math.round(this.hoverX) + 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.moveTo(x, RULER);
      ctx.lineTo(x, h);
      ctx.stroke();
      this._bubble(this.hoverX, this.opts.fmt.hms(this.timeAt(this.hoverX)), 'rgba(20,22,26,0.92)', c.strong);
    }

    // Feste Mittel-Markierung = angezeigte Zeit
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, RULER);
    ctx.lineTo(cx, h);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.moveTo(cx - 6, RULER);
    ctx.lineTo(cx + 6, RULER);
    ctx.lineTo(cx, RULER + 7);
    ctx.closePath();
    ctx.fill();
    let label;
    if (this.dragging || this._detached) {
      const t = this.center;
      label = dayStart(t) === dayStart(now) ? this.opts.fmt.hms(t) : `${this.opts.fmt.dm(t)} ${this.opts.fmt.hms(t)}`;
    } else if (this.live) label = this.opts.t('live_now');
    else label = this.opts.fmt.hms(this.playhead ?? this.center);
    this._bubble(cx, label, this.live && !this.dragging && !this._detached ? c.now : c.accent, '#fff');
  }

  _bubble(x, text, bg, fg) {
    const { ctx, w } = this;
    ctx.font = '600 11px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    const tw = ctx.measureText(text).width + 12;
    const bx = clamp(x - tw / 2, 1, w - tw - 1);
    ctx.fillStyle = bg;
    this._rr(bx, 2, tw, 17, 4);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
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

  _click(x, y) {
    const hit = this.hits.find((hb) => x >= hb.x1 && x <= hb.x2 && y >= hb.y1 && y <= hb.y2);
    if (hit) this._seek(hit.ev.s - 2, hit.ev);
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
        this.drag = { x0: p.x, c0: this.center, moved: false };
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
          this._setCenter(this.drag.c0 - (dx / this.w) * this.span);
          this.opts.onScrub?.(this.center);
        }
      } else if (e.pointerType === 'mouse') {
        this.hoverX = p.x;
        this.draw();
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
      this.draw();
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { this.hoverX = null; this.draw(); });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        // horizontal: spulen
        const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        this.scrubbing = true;
        this._setCenter(this.center + (dx / this.w) * this.span);
        this.opts.onScrub?.(this.center);
        clearTimeout(this._scrubT);
        this._scrubT = setTimeout(() => { this.scrubbing = false; this._seek(this.center, null); }, 450);
      } else {
        this.setSpan(this.span * Math.exp(e.deltaY * 0.0018));
      }
    }, { passive: false });
  }
}
