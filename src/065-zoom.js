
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
