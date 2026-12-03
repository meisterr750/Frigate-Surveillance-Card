
/* ------------------------------------------------------------------ */
/*  Frigate-/Home-Assistant-API                                        */
/* ------------------------------------------------------------------ */
class FrigateApi {
  constructor(getHass) {
    this._getHass = getHass;
    this._sig = new Map();
    this._pending = new Map();
  }
  get hass() { return this._getHass(); }

  async ws(msg) {
    const r = await this.hass.callWS(msg);
    if (typeof r === 'string') { try { return JSON.parse(r); } catch (e) { return r; } }
    return r;
  }

  url(path) {
    const h = this.hass;
    return h && typeof h.hassUrl === 'function' ? h.hassUrl(path) : path;
  }

  /** Bereits signierte URL aus dem Cache (oder null). */
  signedNow(path) {
    const c = this._sig.get(path);
    return c && c.exp > Date.now() + 120000 ? c.url : null;
  }

  /** Signiert einen HA-Pfad (authSig), damit <img>/<video> ihn ohne Header laden können. */
  sign(path, ttl = 6 * 3600) {
    const cached = this._sig.get(path);
    const now = Date.now();
    if (cached && cached.exp > now + 120000) return Promise.resolve(cached.url);
    if (this._pending.has(path)) return this._pending.get(path);
    const p = this.hass.callWS({ type: 'auth/sign_path', path, expires: ttl }).then((r) => {
      const url = this.url(r.path);
      this._sig.set(path, { url, exp: now + ttl * 1000 });
      this._pending.delete(path);
      if (this._sig.size > 3000) this._sig.clear();
      return url;
    }, (e) => { this._pending.delete(path); throw e; });
    this._pending.set(path, p);
    return p;
  }

  async events(instance, params) {
    const clean = {};
    for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== null) clean[k] = v;
    const r = await this.ws({ type: 'frigate/events/get', instance_id: instance, ...clean });
    return Array.isArray(r) ? r : [];
  }
  async eventsSummary(instance, timezone) {
    const r = await this.ws({ type: 'frigate/events/summary', instance_id: instance, timezone: timezone || 'utc' });
    return Array.isArray(r) ? r : [];
  }
  async recordings(instance, camera, after, before) {
    const r = await this.ws({ type: 'frigate/recordings/get', instance_id: instance, camera, after: Math.floor(after), before: Math.ceil(before) });
    return Array.isArray(r) ? r : [];
  }
  retain(instance, eventId, retain) {
    return this.ws({ type: 'frigate/event/retain', instance_id: instance, event_id: eventId, retain });
  }
  ptzInfo(instance, camera) {
    return this.ws({ type: 'frigate/ptz/info', instance_id: instance, camera });
  }
  subscribeEvents(instance, cb) {
    const conn = this.hass?.connection;
    if (!conn?.subscribeMessage) return Promise.reject(new Error('no connection'));
    return conn.subscribeMessage(cb, { type: 'frigate/events/subscribe', instance_id: instance });
  }

  /* Pfade der Frigate-Integration (Proxy-Views) */
  pThumb(inst, id) { return `/api/frigate/${inst}/thumbnail/${id}`; }
  pSnapshot(inst, id) { return `/api/frigate/${inst}/snapshot/${id}`; }
  pClipMp4(inst, cam, s, e) { return `/api/frigate/${inst}/recording/${cam}/start/${Math.floor(s)}/end/${Math.ceil(e)}`; }
  pVodRange(inst, cam, s, e) { return `/api/frigate/${inst}/vod/${cam}/start/${Math.floor(s)}/end/${Math.ceil(e)}/index.m3u8`; }
  pVodEvent(inst, id) { return `/api/frigate/${inst}/vod/event/${id}/index.m3u8`; }
  pMse(inst, stream) { return `/api/frigate/${inst}/mse/api/ws?src=${encodeURIComponent(stream)}`; }
}

/* ------------------------------------------------------------------ */
/*  Kameramodell                                                       */
/* ------------------------------------------------------------------ */
const SWITCH_ORDER = ['enabled', 'detect', 'recordings', 'snapshots', 'motion', 'audio', 'review_alerts', 'review_detections',
  'improve_contrast', 'ptz_autotracker', 'birdseye', 'object_descriptions', 'review_descriptions'];

function isFrigateCamera(hass, id) {
  if (!id.startsWith('camera.')) return false;
  const reg = hass.entities?.[id];
  if (reg && reg.platform) return reg.platform === 'frigate';
  const a = hass.states[id]?.attributes || {};
  return 'camera_name' in a && 'client_id' in a;
}

function relatedEntities(hass, camId) {
  const reg = hass.entities;
  const devId = reg?.[camId]?.device_id;
  const prefix = objId(camId) + '_';
  const out = [];
  for (const id of Object.keys(hass.states)) {
    if (id === camId) continue;
    const dom = id.split('.')[0];
    if (dom !== 'switch' && dom !== 'binary_sensor' && dom !== 'sensor') continue;
    if (devId) {
      if (reg[id]?.device_id !== devId) continue;
    } else if (!objId(id).startsWith(prefix)) continue;
    out.push(id);
  }
  return out;
}

/** Leitet aus einer Entity-ID den Schlüssel relativ zur Kamera ab, z. B. "detect" oder "person". */
function entityKey(entityId, camObj, suffix) {
  let o = objId(entityId);
  if (suffix && o.endsWith(suffix)) o = o.slice(0, -suffix.length);
  if (o.startsWith(camObj + '_')) return o.slice(camObj.length + 1);
  return o.split('_').slice(-1)[0];
}

function buildCamera(hass, conf, defaults, t) {
  const id = conf.entity;
  const st = hass.states[id];
  const attrs = st?.attributes || {};
  const camObj = objId(id);
  const frigate = conf.frigate_name || conf.camera_name || attrs.camera_name || camObj;
  let inst = conf.instance_id || defaults.instance_id;
  if (!inst) inst = attrs.client_id && attrs.client_id !== 'None' ? attrs.client_id : 'frigate';
  const cam = {
    id,
    name: conf.name || attrs.friendly_name || frigate,
    frigate,
    instance: inst,
    provider: conf.live_provider || defaults.live_provider || 'auto',
    stream: conf.go2rtc_stream || frigate,
    switches: [],
    motion: null,
    occupancy: [],
    stats: {},
    ptz: undefined,
  };
  const related = relatedEntities(hass, id);
  for (const eid of related) {
    const dom = eid.split('.')[0];
    const o = objId(eid);
    if (dom === 'switch') {
      const key = hass.entities?.[eid]?.translation_key || entityKey(eid, camObj);
      cam.switches.push({ id: eid, key });
    } else if (dom === 'binary_sensor') {
      if (o.endsWith('_motion')) cam.motion = eid;
      else if (o.endsWith('_occupancy')) {
        const label = entityKey(eid, camObj, '_occupancy');
        if (label === 'all') continue;
        const countId = `sensor.${o.slice(0, -'_occupancy'.length)}_count`;
        cam.occupancy.push({ id: eid, label, count: hass.states[countId] ? countId : null });
      }
    } else if (dom === 'sensor') {
      for (const k of ['camera_fps', 'detection_fps', 'process_fps', 'skipped_fps']) if (o.endsWith('_' + k)) cam.stats[k] = eid;
    }
  }
  cam.switches.sort((a, b) => {
    const ia = SWITCH_ORDER.indexOf(a.key), ib = SWITCH_ORDER.indexOf(b.key);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.id.localeCompare(b.id);
  });
  cam.swRec = cam.switches.find((s) => s.key === 'recordings')?.id || null;
  cam.swDetect = cam.switches.find((s) => s.key === 'detect')?.id || null;
  return cam;
}

/** Aktueller Zustand einer Kamera: offline, Aufnahme, Erkennung, Bewegung, erkannte Objekte. */
function cameraStatus(hass, cam) {
  const so = hass.states[cam.id];
  const offline = !so || so.state === 'unavailable';
  const rec = cam.swRec ? hass.states[cam.swRec]?.state === 'on' : so?.state === 'recording';
  const detect = cam.swDetect ? hass.states[cam.swDetect]?.state === 'on' : true;
  const motion = cam.motion ? hass.states[cam.motion]?.state === 'on' : false;
  const objects = [];
  for (const o of cam.occupancy) {
    if (hass.states[o.id]?.state !== 'on') continue;
    const n = o.count ? parseInt(hass.states[o.count]?.state, 10) : 1;
    objects.push({ label: o.label, n: isFinite(n) && n > 0 ? n : 1 });
  }
  return { offline, rec, detect, motion, objects };
}

function switchLabel(hass, sw, cam, t) {
  const k = 'sw_' + sw.key;
  const tr = t(k);
  if (tr !== k) return tr;
  let n = hass.states[sw.id]?.attributes?.friendly_name || sw.key;
  if (n.toLowerCase().startsWith(cam.name.toLowerCase())) n = n.slice(cam.name.length).trim();
  return n || sw.key;
}
