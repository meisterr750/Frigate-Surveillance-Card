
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
