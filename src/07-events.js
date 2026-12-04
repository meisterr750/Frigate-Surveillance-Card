
/* ------------------------------------------------------------------ */
/*  Fenster: Ereignis-Galerie, Ereignis-Viewer, Kamera-Einstellungen   */
/* ------------------------------------------------------------------ */
const EventsMixin = {
  /* ---------- Fenster-Stapel ---------- */
  _openModal(html, cls, kind) {
    const host = this.$('.modal-host');
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.dataset.action = 'modal-bg';
    bg.dataset.kind = kind || '';
    bg.innerHTML = `<div class="modal ${cls || ''}">${html}</div>`;
    host.appendChild(bg);
    return bg;
  },
  _closeModal() {
    const host = this.$('.modal-host');
    const top = host?.lastElementChild;
    if (!top) return;
    const kind = top.dataset.kind;
    if (kind === 'event') { this._evPlayer?.stop(); this._evPlayer = null; this._modalEv = null; this._evModal = null; }
    if (kind === 'cam') this._camModal = null;
    if (kind === 'gallery') { this._galIO?.disconnect(); this._galEl = null; }
    top.remove();
  },
  _closeAllModals() {
    while (this.$('.modal-host')?.lastElementChild) this._closeModal();
  },
  _a_modal_bg(el, e) { if (e.target === el) this._closeModal(); },
  _a_modal_close() { this._closeModal(); },

  /* ---------- Galerie ---------- */
  _a_open_gallery() { this._openGallery(); },

  _openGallery(patch) {
    if (!this._gal) this._gal = { camera: '', label: '', range: 'd7', fav: false, items: [], loading: false, done: false, labels: new Set() };
    if (this._galEl) this._closeModal();
    const t = this.t.bind(this);
    const m = this._openModal(`
      <div class="m-h">
        <div class="m-title"><b>${icon('bell')}<span>${esc(t('events'))}</span></b></div>
        <button class="ib" data-action="gal-refresh" title="${esc(t('refresh'))}">${icon('refresh')}</button>
        <button class="ib" data-action="modal-close">${icon('close')}</button>
      </div>
      <div class="ev-filters">
        <select data-change="gal-camera"></select>
        <select data-change="gal-label"></select>
        <select data-change="gal-range">
          <option value="today">${esc(t('today'))}</option>
          <option value="yesterday">${esc(t('yesterday'))}</option>
          <option value="d7">${esc(t('d7'))}</option>
          <option value="d30">${esc(t('d30'))}</option>
          <option value="all">${esc(t('all_time'))}</option>
        </select>
        <button class="btn" data-action="gal-fav">${icon('star')}<span>${esc(t('favorites'))}</span></button>
        <div class="grow"></div>
        <span class="ev-count"></span>
      </div>
      <div class="gal-wrap"><div class="gal-body"></div><div class="gal-more"></div></div>`, 'wide gallery', 'gallery');
    this._galEl = m;
    this._galFillSelects();
    this._galIO = new IntersectionObserver((ents) => {
      if (ents.some((e) => e.isIntersecting) && !this._gal.loading && !this._gal.done && this._gal.items.length) this._galLoad(false);
    }, { root: m.querySelector('.gal-wrap'), rootMargin: '300px' });
    this._galIO.observe(m.querySelector('.gal-more'));
    if (!this._gal.labelsLoaded) { this._gal.labelsLoaded = true; this._galLoadLabels(); }
    if (patch) { Object.assign(this._gal, patch); this._galFillSelects(); this._galLoad(true); }
    else if (!this._gal.items.length) this._galLoad(true);
    else { this._galRender(); this._galRenderMore(); }
  },

  _gq(sel) { return this._galEl?.querySelector(sel); },

  _galFillSelects() {
    if (!this._galEl) return;
    const t = this.t.bind(this);
    const g = this._gal;
    this._gq('[data-change="gal-camera"]').innerHTML = `<option value="">${esc(t('all_cameras'))}</option>` +
      this._cams.map((c) => `<option value="${esc(c.id)}" ${c.id === g.camera ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
    const labels = new Set([...g.labels, ...this._recent.map((e) => e.label)]);
    if (!labels.size) ['person', 'car', 'dog', 'cat'].forEach((l) => labels.add(l));
    if (g.label) labels.add(g.label);
    this._gq('[data-change="gal-label"]').innerHTML = `<option value="">${esc(t('all_labels'))}</option>` + [...labels]
      .sort((a, b) => this.label(a).localeCompare(this.label(b)))
      .map((l) => `<option value="${esc(l)}" ${l === g.label ? 'selected' : ''}>${esc(this.label(l))}</option>`).join('');
    this._gq('[data-change="gal-range"]').value = g.range;
    this._gq('[data-action="gal-fav"]').classList.toggle('on', g.fav);
  },

  async _galLoadLabels() {
    const tz = this._hass.config?.time_zone || 'utc';
    for (const inst of this._instances) {
      try {
        const sum = await this.api.eventsSummary(inst, tz);
        for (const row of sum) if (row.label) this._gal.labels.add(row.label);
      } catch (e) { /* ignore */ }
    }
    this._galFillSelects();
  },

  _galRange() {
    const n = nowS();
    const today = dayStart(n);
    switch (this._gal.range) {
      case 'today': return { after: today };
      case 'yesterday': return { after: addDays(today, -1), before: today };
      case 'd7': return { after: n - 7 * 86400 };
      case 'd30': return { after: n - 30 * 86400 };
      default: return {};
    }
  },

  async _galLoad(reset) {
    const g = this._gal;
    if (g.loading && !reset) return;
    if (reset) { g.items = []; g.done = false; g.token = (g.token || 0) + 1; }
    const token = g.token;
    g.loading = true;
    this._galRenderMore();
    if (reset) this._galRender();
    const r = this._galRange();
    const limit = 60;
    const params = {
      limit,
      after: r.after != null ? Math.floor(r.after) : undefined,
      before: g.items.length ? g.items[g.items.length - 1].start_time : (r.before != null ? Math.ceil(r.before) : undefined),
      labels: g.label ? [g.label] : undefined,
      favorites: g.fav ? true : undefined,
    };
    const cams = g.camera ? [this.cam(g.camera)].filter(Boolean) : this._cams;
    try {
      const evs = await this._fetchEvents(params, cams);
      if (token !== g.token) return;
      const seen = new Set(g.items.map((e) => e.id));
      const fresh = evs.filter((e) => !seen.has(e.id));
      g.items.push(...fresh);
      g.items.sort((a, b) => b.start_time - a.start_time);
      if (evs.length < limit || !fresh.length) g.done = true;
      g.err = false;
    } catch (e) {
      if (token !== g.token) return;
      g.err = true;
      g.done = true;
    } finally {
      if (token === g.token) g.loading = false;
    }
    this._galRender();
    this._galRenderMore();
  },

  _galRender() {
    const g = this._gal;
    const body = this._gq('.gal-body');
    if (!body) return;
    const cnt = this._gq('.ev-count');
    if (cnt) cnt.textContent = g.items.length ? `${g.items.length}${g.done ? '' : '+'}` : '';
    if (!g.items.length) {
      body.innerHTML = g.loading ? '' : `<div class="empty">${g.err ? icon('warn') + '<br>' + esc(this.t('error_frigate')) : esc(this.t('no_events'))}</div>`;
      return;
    }
    const today = dayStart(nowS());
    let html = '';
    let curDay = null;
    let open = false;
    for (const ev of g.items) {
      const d = dayStart(ev.start_time);
      if (d !== curDay) {
        if (open) html += '</div>';
        curDay = d;
        const lbl = d === today ? this.t('today') : d === addDays(today, -1) ? this.t('yesterday') : this._fmt.dayLong(d);
        html += `<div class="day-h">${esc(lbl)}</div><div class="gal">`;
        open = true;
      }
      const cam = this._evCam(ev);
      const sc = evScore(ev);
      const sub = evSubLabel(ev);
      const img = this._config.gallery_image === 'snapshot' && ev.has_snapshot ? this._signedImg(this.api.pSnapshot(ev._inst, ev.id)) : this._thumbHtml(ev);
      html += `<div class="gc" data-action="open-event" data-id="${esc(ev.id)}" data-ctx="gal">
        <div class="gc-th">${img}
          <span class="chip" style="--c:${labelColor(ev.label)}">${esc(this.label(ev.label))}</span>
          ${sc != null ? `<span class="score">${Math.round(sc * 100)}%</span>` : ''}
          ${ev.end_time ? '' : `<span class="livebadge">${esc(this.t('live_now'))}</span>`}
          ${ev.retain_indefinitely ? `<span class="ev-fav">${icon('star')}</span>` : ''}
        </div>
        <div class="gc-b">
          <div class="gc-t"><span>${esc(cam?.name || ev.camera)}</span>${sub ? `<span style="color:var(--fsc-muted);font-weight:500">· ${esc(sub)}</span>` : ''}</div>
          <div class="gc-m"><span>${esc(this._fmt.hms(ev.start_time))}</span><span>${ev.end_time ? esc(this._fmt.dur(ev.end_time - ev.start_time)) : esc(this.t('ongoing'))}</span></div>
        </div>
      </div>`;
    }
    if (open) html += '</div>';
    body.innerHTML = html;
    this._hydrateImages(body);
  },

  _galRenderMore() {
    const el = this._gq('.gal-more');
    if (!el) return;
    const g = this._gal;
    if (g.loading) el.innerHTML = `<span>${esc(this.t('loading'))}</span>`;
    else if (g.done) el.innerHTML = g.items.length ? `<span>${esc(this.t('end_of_list'))}</span>` : '';
    else el.innerHTML = `<button class="btn" data-action="gal-more">${esc(this.t('load_more'))}</button>`;
  },

  _galSet(patch) {
    Object.assign(this._gal, patch);
    this._galFillSelects();
    this._galLoad(true);
  },
  _c_gal_camera(el) { this._galSet({ camera: el.value }); },
  _c_gal_label(el) { this._galSet({ label: el.value }); },
  _c_gal_range(el) { this._galSet({ range: el.value }); },
  _a_gal_fav() { this._galSet({ fav: !this._gal.fav }); },
  _a_gal_refresh() { this._galLoad(true); },
  _a_gal_more() { this._galLoad(false); },

  /* ---------- Ereignis-Viewer ---------- */
  _modalList() {
    switch (this._modalCtx) {
      case 'recent': return this._recent;
      case 'gal': return this._gal?.items || [];
      default: return this._modalEv ? [this._modalEv] : [];
    }
  },

  _a_open_event(el) { this._openEvent(el.dataset.id, el.dataset.ctx); },

  _openEvent(id, ctx) {
    const ev = this._events.get(id);
    if (!ev) return;
    if (this._evModal) this._closeModal();
    this._modalCtx = ctx;
    const t = this.t.bind(this);
    const cam = this._evCam(ev);
    const sc = evScore(ev);
    const sub = evSubLabel(ev);
    const list = this._modalList();
    const idx = list.findIndex((x) => x.id === id);
    const zones = (ev.zones || []).map((z) => z.replace(/_/g, ' ')).join(', ');
    const hasClip = ev.has_clip !== false;
    const m = this._openModal(`
      <div class="m-h">
        <div class="m-title">
          <b><span class="chip solid" style="--c:${labelColor(ev.label)}">${esc(this.label(ev.label))}</span>${sub ? `<span>${esc(sub)}</span>` : ''}${ev.end_time ? '' : `<span class="chip solid" style="--c:var(--fsc-rec)">${esc(t('live_now'))}</span>`}</b>
          <small>${esc(cam?.name || ev.camera)} · ${esc(this._fmt.day(ev.start_time))} ${esc(this._fmt.hms(ev.start_time))}</small>
        </div>
        <button class="ib ${ev.retain_indefinitely ? 'on' : ''}" data-action="ev-fav" title="${esc(ev.retain_indefinitely ? t('unfavorite') : t('favorite'))}">${icon('star')}</button>
        <button class="ib" data-action="modal-close">${icon('close')}</button>
      </div>
      <div class="m-body">
        <div class="m-media">
          ${idx > 0 ? `<button class="ib navb l" data-action="ev-step" data-dir="-1">${icon('left')}</button>` : ''}
          ${idx >= 0 && idx < list.length - 1 ? `<button class="ib navb r" data-action="ev-step" data-dir="1">${icon('right')}</button>` : ''}
          <div class="spinner"></div>
        </div>
        <div class="m-bar">
          <div class="seg">
            <button data-action="ev-media" data-m="clip" ${hasClip ? '' : 'disabled'}>${icon('film')}&nbsp;${esc(t('clip'))}</button>
            <button data-action="ev-media" data-m="snapshot" ${ev.has_snapshot === false ? 'disabled' : ''}>${icon('image')}&nbsp;${esc(t('snapshot'))}</button>
          </div>
          <div class="grow" style="flex:1"></div>
          ${cam ? `<button class="btn pri" data-action="ev-timeline">${icon('history')}<span>${esc(t('open_timeline'))}</span></button>` : ''}
          ${ev.has_snapshot !== false ? `<button class="btn" data-action="ev-dl" data-m="snapshot">${icon('dl')}<span>${esc(t('download_snapshot'))}</span></button>` : ''}
          ${hasClip ? `<button class="btn" data-action="ev-dl" data-m="clip">${icon('dl')}<span>${esc(t('download_clip'))}</span></button>` : ''}
        </div>
        <div class="m-info">
          <div><small>${esc(t('camera'))}</small>${esc(cam?.name || ev.camera)}</div>
          <div><small>${esc(t('start'))}</small>${esc(this._fmt.dayShort(ev.start_time))} ${esc(this._fmt.hms(ev.start_time))}</div>
          <div><small>${esc(t('duration'))}</small>${ev.end_time ? esc(this._fmt.dur(ev.end_time - ev.start_time)) : esc(t('ongoing'))}</div>
          <div><small>${esc(t('label'))}</small>${esc(this.label(ev.label))}</div>
          ${sc != null ? `<div><small>${esc(t('score'))}</small>${Math.round(sc * 100)} %</div>` : ''}
          ${sub ? `<div><small>${esc(t('sub_label'))}</small>${esc(sub)}</div>` : ''}
          ${zones ? `<div><small>${esc(t('zones'))}</small>${esc(zones)}</div>` : ''}
        </div>
      </div>`, '', 'event');
    this._evModal = m;
    this._modalEv = ev;
    this._bindModalSwipe(m.querySelector('.m-media'));
    this._evLoadMedia(hasClip ? 'clip' : 'snapshot');
  },

  _bindModalSwipe(el) {
    let sx = null, sy = null;
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) this._modalStep(dx < 0 ? 1 : -1);
    }, { passive: true });
  },

  async _evLoadMedia(mode) {
    const ev = this._modalEv;
    const modal = this._evModal;
    const box = modal?.querySelector('.m-media');
    if (!ev || !box) return;
    const setSeg = (m) => { for (const b of modal.querySelectorAll('[data-action="ev-media"]')) b.classList.toggle('on', b.dataset.m === m); };
    setSeg(mode);
    this._evPlayer?.stop();
    this._evPlayer = null;
    box.querySelectorAll('video, img, .msg, .clip').forEach((x) => x.remove());
    box.classList.add('loading');
    const showSnapshot = async (note) => {
      const img = document.createElement('img');
      img.alt = '';
      box.prepend(img);
      img.onload = () => box.classList.remove('loading');
      img.onerror = () => box.classList.remove('loading');
      try {
        img.src = await this.api.sign(ev.has_snapshot === false ? this.api.pThumb(ev._inst, ev.id) : this.api.pSnapshot(ev._inst, ev.id));
      } catch (e) { box.classList.remove('loading'); }
      if (note) {
        setSeg('snapshot');
        const m = document.createElement('div');
        m.className = 'msg';
        m.style.cssText = 'inset:auto 0 12px 0;place-items:end center;pointer-events:none';
        m.innerHTML = `<span class="chip solid" style="--c:rgba(0,0,0,.7)">${esc(note)}</span>`;
        box.append(m);
      }
    };
    if (mode !== 'clip') { await showSnapshot(); return; }
    // Eigene Abspielleiste: Länge aus den Ereignisdaten, Ereignis-Zeitraum markiert
    const host = document.createElement('div');
    host.className = 'clip';
    box.prepend(host);
    const s = ev.start_time - (Number(this._config.clip_pre) || 0);
    const e = Math.min((ev.end_time || nowS()) + (Number(this._config.clip_post) || 0), nowS());
    const p = new ClipPlayer(host, this, {
      start: s,
      end: e,
      markS: ev.start_time,
      markE: ev.end_time || e,
      muted: true,
      docked: true,
      // HLS zuerst: spulbar wie in der Zeitleiste. MP4 nur als Ersatz (dort wird beim Spulen neu geladen).
      sourcesFor: (from) => [
        { kind: 'hls', path: this.api.pVodRange(ev._inst, ev.camera, from, e) },
        { kind: 'mp4', path: this.api.pClipMp4(ev._inst, ev.camera, from, e) },
      ],
    });
    this._evPlayer = p;
    try {
      const used = await p.load(s);
      if (!used || this._evPlayer !== p) return;
      box.classList.remove('loading');
    } catch (err) {
      if (this._evPlayer !== p) return;
      p.destroy();
      host.remove();
      this._evPlayer = null;
      await showSnapshot(this.t('clip_unavailable'));
    }
  },

  _a_ev_media(el) { this._evLoadMedia(el.dataset.m); },
  _a_ev_step(el) { this._modalStep(Number(el.dataset.dir)); },
  _modalStep(dir) {
    const list = this._modalList();
    const idx = list.findIndex((x) => x.id === this._modalEv?.id);
    const next = list[idx + dir];
    if (idx < 0 || !next) return;
    this._openEvent(next.id, this._modalCtx);
  },
  async _a_ev_fav(el) {
    const ev = this._modalEv;
    if (!ev) return;
    const want = !ev.retain_indefinitely;
    try {
      await this.api.retain(ev._inst, ev.id, want);
      ev.retain_indefinitely = want;
      el.classList.toggle('on', want);
      el.title = this.t(want ? 'unfavorite' : 'favorite');
      this._toast(this.t(want ? 'fav_added' : 'fav_removed'));
      this._renderAlerts();
      if (this._galEl) this._galRender();
    } catch (e) { this._toast(this.t('service_failed')); }
  },
  async _a_ev_dl(el) {
    const ev = this._modalEv;
    if (!ev) return;
    const base = `${ev.camera}_${ev.label}_${new Date(ev.start_time * 1000).toISOString().replace(/[:.]/g, '-')}`;
    try {
      if (el.dataset.m === 'snapshot') {
        this._download(await this.api.sign(this.api.pSnapshot(ev._inst, ev.id)), base + '.jpg');
      } else {
        const s = ev.start_time - (Number(this._config.clip_pre) || 0);
        const e = Math.min((ev.end_time || nowS()) + (Number(this._config.clip_post) || 0), nowS());
        this._download(await this.api.sign(this.api.pClipMp4(ev._inst, ev.camera, s, e)), base + '.mp4');
      }
    } catch (err) { this._toast(this.t('service_failed')); }
  },
  /** Springt im Raster zur Ereigniszeit (Kamera wird ausgewählt bzw. maximiert). */
  _a_ev_timeline() {
    const ev = this._modalEv;
    const cam = ev && this._evCam(ev);
    if (!cam) return;
    this._closeAllModals();
    if (this._edit) this._a_edit();
    const i = this._grid.slots.indexOf(cam.id);
    if ((this._max && this._max !== cam.id) || (this._size === 'phone' && !this._max)) this._maximize(cam.id);
    else if (i >= 0) this._selectTile(i);
    else this._maximize(cam.id);
    this._seek(ev.start_time - (Number(this._config.clip_pre) || 3));
  },

  /* ---------- Kamera-Einstellungen ---------- */
  _openCamSettings(camId) {
    const cam = this.cam(camId);
    if (!cam) return;
    const t = this.t.bind(this);
    const m = this._openModal(`
      <div class="m-h">
        <div class="m-title"><b>${esc(cam.name)}</b><small class="cs-status"></small></div>
        <button class="ib" data-action="modal-close">${icon('close')}</button>
      </div>
      <div class="m-body">
        <div class="m-sec cs-sw"></div>
        <div class="m-sec cs-stats"></div>
        <div class="m-sec" style="display:flex;gap:8px;flex-wrap:wrap;border-bottom:0">
          <button class="btn" data-action="cs-max" data-cam="${esc(cam.id)}">${icon('expand')}<span>${esc(t('maximize'))}</span></button>
          <button class="btn" data-action="cs-ev" data-cam="${esc(cam.id)}">${icon('bell')}<span>${esc(t('events'))}</span></button>
        </div>
      </div>`, 'small', 'cam');
    this._camModal = m;
    this._camModalId = camId;
    this._updateCamSettings();
  },

  _updateCamSettings() {
    const cam = this.cam(this._camModalId);
    const m = this._camModal;
    if (!cam || !m) return;
    const h = this._hass;
    const t = this.t.bind(this);
    m.querySelector('.cs-status').innerHTML = this._statusText(cam);
    const sw = m.querySelector('.cs-sw');
    sw.innerHTML = cam.switches.length
      ? `<h4>${esc(t('settings'))}</h4>` + cam.switches.map((s) => {
        const st = h.states[s.id];
        const on = st?.state === 'on';
        return `<div class="sw-row"><span>${esc(switchLabel(h, s, cam, t))}</span><button class="toggle ${on ? 'on' : ''}" data-action="sw-toggle" data-entity="${esc(s.id)}" ${!st || st.state === 'unavailable' ? 'disabled' : ''}></button></div>`;
      }).join('')
      : '';
    sw.style.display = cam.switches.length ? '' : 'none';
    const stats = m.querySelector('.cs-stats');
    const rows = Object.entries(cam.stats).map(([k, id]) => {
      const v = h.states[id]?.state;
      return v != null && v !== 'unavailable' ? `<div class="kv"><span>${esc(t(k))}</span><span>${esc(v)}</span></div>` : '';
    }).join('');
    stats.innerHTML = rows ? `<h4>${esc(t('stats'))}</h4>${rows}` : '';
    stats.style.display = rows ? '' : 'none';
  },

  _a_sw_toggle(el) {
    const id = el.dataset.entity;
    const on = this._hass.states[id]?.state === 'on';
    el.classList.toggle('on', !on);
    Promise.resolve(this._hass.callService('switch', on ? 'turn_off' : 'turn_on', { entity_id: id })).catch(() => {
      el.classList.toggle('on', on);
      this._toast(this.t('service_failed'));
    });
  },
  _a_cs_max(el) {
    const id = el.dataset.cam;
    this._closeAllModals();
    if (this._edit) this._a_edit();
    this._maximize(id);
  },
  _a_cs_ev(el) {
    const id = el.dataset.cam;
    this._closeAllModals();
    this._openGallery({ camera: id });
  },
};
