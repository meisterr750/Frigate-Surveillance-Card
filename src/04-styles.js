
/* ------------------------------------------------------------------ */
/*  Styles                                                             */
/* ------------------------------------------------------------------ */
const STYLES = `
:host {
  display: block;
  --fsc-bg: #111418;
  --fsc-panel: #1a1e24;
  --fsc-panel2: #222830;
  --fsc-hover: rgba(255,255,255,0.06);
  --fsc-border: #2a3038;
  --fsc-text: #e6e8eb;
  --fsc-muted: #8a929c;
  --fsc-accent: #2b8cff;
  --fsc-accent-soft: rgba(43,140,255,0.16);
  --fsc-rec: #ff4d4f;
  --fsc-motion: #ffa940;
  --fsc-ok: #3ccf6e;
  --fsc-tile: #000;
  --fsc-tl-bg: #14171c;
  --fsc-font: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif));
}
:host([theme="ha"]) {
  --fsc-bg: var(--primary-background-color, #111418);
  --fsc-panel: var(--card-background-color, #1a1e24);
  --fsc-panel2: var(--secondary-background-color, #222830);
  --fsc-border: var(--divider-color, #2a3038);
  --fsc-text: var(--primary-text-color, #e6e8eb);
  --fsc-muted: var(--secondary-text-color, #8a929c);
  --fsc-accent: var(--primary-color, #2b8cff);
  --fsc-tl-bg: var(--secondary-background-color, #14171c);
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
.root.no-anim * { transition: none !important; }
button { font: inherit; color: inherit; }
.i { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex: none; display: block; }
.i.lay { stroke: none; fill: currentColor; opacity: .9; }

.root {
  position: relative; display: flex; flex-direction: column; overflow: hidden;
  height: var(--fsc-height, calc(100vh - 56px)); min-height: 320px;
  background: var(--fsc-bg); color: var(--fsc-text); font-family: var(--fsc-font); font-size: 14px;
  -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none;
}
.root.pfs { position: fixed; inset: 0; z-index: 9999; height: 100dvh !important; }

/* ---------- Kopfzeile ---------- */
.top {
  display: flex; align-items: center; gap: 6px; height: 50px; padding: 0 8px 0 12px; flex: none;
  background: var(--fsc-panel); border-bottom: 1px solid var(--fsc-border);
}
.brand { display: flex; align-items: center; gap: 9px; font-weight: 600; font-size: 15px; white-space: nowrap; min-width: 0; }
.brand .logo { width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--fsc-accent); color: #fff; flex: none; }
.brand .logo .i { width: 19px; height: 19px; }
.brand .ttl { overflow: hidden; text-overflow: ellipsis; }
.spacer { flex: 1; }
.online { font-size: 12px; color: var(--fsc-muted); display: flex; align-items: center; gap: 6px; white-space: nowrap; margin-right: 6px; }
.online::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--fsc-ok); }
.online.warn::before { background: var(--fsc-motion); }
.clock { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.15; padding: 0 8px; font-variant-numeric: tabular-nums; }
.clock .ct { font-weight: 600; font-size: 15px; }
.clock .cd { font-size: 11px; color: var(--fsc-muted); }
.ib {
  display: inline-grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: 8px;
  background: none; cursor: pointer; color: var(--fsc-text); flex: none; position: relative; font-size: 18px; line-height: 1;
}
.ib:hover { background: var(--fsc-hover); }
.ib.on { color: var(--fsc-accent); background: var(--fsc-accent-soft); }
.ib:disabled { opacity: .35; cursor: default; background: none; }
.ib.sm { width: 30px; height: 30px; }
.ib.sm .i { width: 18px; height: 18px; }
.btn {
  display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 12px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--fsc-border); background: var(--fsc-panel2); color: var(--fsc-text); white-space: nowrap; font-size: 13px;
}
.btn:hover { border-color: var(--fsc-accent); }
.btn.sm { height: 28px; padding: 0 10px; font-size: 12px; }
.btn.pri { background: var(--fsc-accent); border-color: var(--fsc-accent); color: #fff; }
.btn.on { background: var(--fsc-accent-soft); border-color: var(--fsc-accent); color: var(--fsc-accent); }
.btn .i { width: 18px; height: 18px; }
.seg { display: inline-flex; background: var(--fsc-bg); border-radius: 9px; padding: 3px; gap: 2px; flex-wrap: wrap; }
.seg > button { border: 0; background: none; height: 30px; min-width: 32px; padding: 0 7px; border-radius: 7px; cursor: pointer; color: var(--fsc-muted); display: grid; place-items: center; font-size: 12px; font-weight: 600; }
.seg > button:hover { color: var(--fsc-text); }
.seg > button.on { background: var(--fsc-panel2); color: var(--fsc-accent); box-shadow: 0 1px 2px rgba(0,0,0,.3); }
.seg > button:disabled { opacity: .35; cursor: default; }
select, input[type=date] {
  height: 34px; border-radius: 8px; border: 1px solid var(--fsc-border); background: var(--fsc-panel2); color: var(--fsc-text);
  padding: 0 8px; font: inherit; font-size: 13px; color-scheme: dark; max-width: 100%;
}

/* ---------- Grundlayout ---------- */
.body { flex: 1; display: flex; min-height: 0; position: relative; }
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; }
.scrim { display: none; position: absolute; inset: 0; background: rgba(0,0,0,.45); z-index: 4; }

/* ---------- Bearbeiten-Leiste ---------- */
.editbar {
  display: flex; align-items: center; gap: 10px; padding: 8px 10px; flex-wrap: wrap; flex: none;
  background: color-mix(in srgb, var(--fsc-accent) 12%, var(--fsc-panel)); border-bottom: 1px solid var(--fsc-accent);
}
.editbar .eb-t { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--fsc-accent); }
.editbar .grow { flex: 1; }
.stepper { display: inline-flex; align-items: center; gap: 2px; background: var(--fsc-bg); border-radius: 9px; padding: 2px 3px 2px 10px; font-size: 12.5px; color: var(--fsc-muted); }
.stepper span { margin-right: 4px; }
.stepper b { min-width: 18px; text-align: center; color: var(--fsc-text); font-variant-numeric: tabular-nums; }

/* ---------- Ereignisleiste ---------- */
.alerts {
  width: 310px; flex: none; display: flex; flex-direction: column; background: var(--fsc-panel);
  border-left: 1px solid var(--fsc-border); transition: margin .2s ease, transform .2s ease; z-index: 5;
}
.root.s-desktop:not(.alerts-open) .alerts { margin-right: -311px; }
.al-h { display: flex; align-items: center; gap: 6px; padding: 8px 8px 8px 14px; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--fsc-muted); font-weight: 600; }
.al-h span { flex: 1; }
.al-h .btn { text-transform: none; letter-spacing: 0; }
.al-list { flex: 1; overflow-y: auto; padding: 0 8px 10px; }
.ev { display: flex; gap: 10px; padding: 7px; border-radius: 9px; cursor: pointer; align-items: center; position: relative; }
.ev:hover { background: var(--fsc-hover); }
.ev-th { width: 92px; height: 56px; border-radius: 6px; background: #000; flex: none; overflow: hidden; position: relative; }
.ev-th img, .gc-th img { width: 100%; height: 100%; object-fit: cover; display: block; opacity: 0; transition: opacity .25s; }
.ev-th img.ld, .gc-th img.ld { opacity: 1; }
.ev-tx { min-width: 0; flex: 1; }
.ev-t { display: flex; align-items: center; gap: 6px; min-width: 0; }
.ev-sub { font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ev-m { font-size: 12px; color: var(--fsc-muted); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ev-fav { color: #ffc53d; position: absolute; top: 6px; right: 6px; }
.ev-fav .i { width: 14px; height: 14px; fill: currentColor; }
.chip {
  display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 7px; border-radius: 10px; font-size: 11.5px; font-weight: 600;
  background: color-mix(in srgb, var(--c, #888) 22%, transparent); color: var(--c, #ccc); white-space: nowrap; flex: none;
}
.chip.solid { background: var(--c); color: #fff; }
.livebadge {
  position: absolute; left: 4px; top: 4px; background: var(--fsc-rec); color: #fff; font-size: 9.5px; font-weight: 700;
  padding: 1px 5px; border-radius: 4px; letter-spacing: .04em; animation: blink 1.6s infinite;
}
@keyframes blink { 50% { opacity: .25; } }
.empty { padding: 30px 16px; text-align: center; color: var(--fsc-muted); font-size: 13px; }
.day-h { padding: 14px 4px 6px; font-size: 12px; font-weight: 600; color: var(--fsc-muted); text-transform: uppercase; letter-spacing: .05em; }

/* ---------- Raster ---------- */
.grid-wrap { flex: 1; min-height: 0; padding: 6px; overflow: hidden; position: relative; }
.grid { display: grid; gap: 5px; height: 100%; }
.root.scroll-grid .grid-wrap { overflow-y: auto; }
.root.scroll-grid .grid { height: auto; grid-template-rows: none !important; grid-auto-rows: auto; }
.root.scroll-grid .tile { aspect-ratio: 16 / 9; }
.tile { position: relative; background: var(--fsc-tile); border-radius: 6px; overflow: hidden; min-width: 0; min-height: 0; cursor: pointer; }
.tile::after {
  content: ""; position: absolute; inset: 0; border: 2px solid transparent; border-radius: inherit; pointer-events: none; z-index: 4;
  transition: border-color .15s;
}
.tile.motion::after { border-color: rgba(255,169,64,.75); }
.tile.sel::after { border-color: var(--fsc-accent); }
.tile.dragover::after { border-color: var(--fsc-motion); border-style: dashed; }
.grid.editing .tile::after { border-style: dashed; border-color: rgba(255,255,255,.25); }
.grid.editing .tile.sel::after { border-color: var(--fsc-accent); }
.tile.empty { display: grid; place-items: center; color: #555; background: repeating-linear-gradient(45deg, #0b0d10, #0b0d10 10px, #0e1115 10px, #0e1115 20px); }
.tile.empty .hint { font-size: 12px; text-align: center; padding: 10px; max-width: 240px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.tile .media { position: absolute; inset: 0; transform-origin: 0 0; }
.tile.zoomed { cursor: grab; touch-action: none; }
.tile.zoomed.panning { cursor: grabbing; }
.tile.zoomed .media { will-change: transform; }
.t-zoom {
  position: absolute; left: 6px; bottom: 6px; z-index: 3; display: inline-flex; align-items: center; gap: 3px; height: 26px; padding: 0 6px 0 9px;
  border: 0; border-radius: 13px; background: rgba(0,0,0,.6); color: #fff; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums;
  cursor: pointer; backdrop-filter: blur(4px);
}
.t-zoom:hover { background: rgba(0,0,0,.85); }
.t-zoom .i { width: 14px; height: 14px; opacity: .85; }
.tile.empty .media { position: static; }
.t-top {
  position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 6px; padding: 6px 8px 14px;
  background: linear-gradient(rgba(0,0,0,.6), transparent); pointer-events: none; z-index: 2; min-width: 0;
}
.t-name { font-weight: 600; font-size: 13px; text-shadow: 0 1px 2px rgba(0,0,0,.7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #fff; }
.t-badges { display: flex; gap: 4px; align-items: center; margin-left: auto; flex: none; }
.t-badges .chip { height: 18px; font-size: 10.5px; background: rgba(0,0,0,.55); color: #fff; border: 1px solid var(--c); }
.recb { display: inline-flex; align-items: center; gap: 3px; font-size: 10px; font-weight: 700; color: #fff; background: rgba(0,0,0,.5); border-radius: 4px; padding: 1px 5px; }
.recb::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--fsc-rec); animation: blink 1.6s infinite; }
.mob { color: var(--fsc-motion); display: inline-flex; }
.mob .i { width: 16px; height: 16px; }
.t-acts {
  position: absolute; right: 6px; bottom: 6px; display: flex; gap: 4px; z-index: 3; opacity: 0; transform: translateY(4px);
  transition: opacity .15s, transform .15s;
}
.tile:hover .t-acts, .tile.sel .t-acts, .tile.show-acts .t-acts { opacity: 1; transform: none; }
.t-acts .ib { width: 32px; height: 32px; background: rgba(0,0,0,.55); color: #fff; backdrop-filter: blur(4px); }
.t-acts .ib:hover { background: rgba(0,0,0,.8); }
.t-acts .ib.on { background: var(--fsc-accent); }
.t-acts .ib .i { width: 18px; height: 18px; }
.grid.editing .t-acts { display: none; }
.root.s-phone .grid:not(.single) .t-acts { display: none; }
.root.s-phone .grid.single .t-acts { opacity: 1; transform: none; }
.tile.rec .t-top::after { content: ""; }

/* Bearbeiten-Overlay je Kachel */
.t-edit { display: none; }
.grid.editing .t-edit {
  position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; justify-content: center; gap: 6px;
  background: rgba(10,12,16,.55); padding: 10px; flex-wrap: wrap;
}
.grid.editing .tile.empty .t-edit { background: transparent; }
.grid.editing .t-top, .grid.editing .tile.empty .hint, .grid.editing .lv-msg { display: none; }
.t-slot {
  position: absolute; left: 8px; top: 8px; min-width: 22px; height: 22px; padding: 0 6px; border-radius: 11px; display: grid; place-items: center;
  font-size: 12px; font-weight: 700; color: #fff; background: rgba(43,140,255,.85);
}
.t-edit select { max-width: min(220px, 80%); background: rgba(20,23,28,.95); }
.t-edit .ib { background: rgba(20,23,28,.95); }

/* Live-Element */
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
.lv-spin, .spinner {
  position: absolute; left: 50%; top: 50%; width: 28px; height: 28px; margin: -14px; border-radius: 50%;
  border: 3px solid rgba(255,255,255,.2); border-top-color: #fff; animation: spin .8s linear infinite; display: none; z-index: 2;
}
fsc-live-view.loading .lv-spin { display: block; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Aufnahme-Kachel */
.rt { position: absolute; inset: 0; background: #000; }
.rt video, .rt .rt-frz { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: var(--fsc-fit, contain); }
.rt video.rt-sb { visibility: hidden; }
.rt.loading .spinner, .rt.buffering:not(.nodata) .spinner, .rt.edgewait .spinner { display: block; }
.rt-msg { position: absolute; inset: 0; display: none; place-items: center; color: #9aa3ad; font-size: 13px; background: rgba(0,0,0,.55); z-index: 1; }
.rt.nodata .rt-msg { display: grid; }
.tile.rec .t-name::before { content: "▶ "; color: var(--fsc-accent); }

/* ---------- Steuerleiste & Zeitleiste ---------- */
.ctrl {
  display: flex; align-items: center; gap: 8px; padding: 6px 10px; flex: none; flex-wrap: wrap;
  background: var(--fsc-panel); border-top: 1px solid var(--fsc-border);
}
.ctrl .g { display: flex; align-items: center; gap: 2px; }
.ctrl .grow { flex: 1; }
.ctrl .play { width: 42px; height: 42px; border-radius: 50%; background: var(--fsc-accent); color: #fff; }
.ctrl .play:hover { background: var(--fsc-accent); filter: brightness(1.1); }
.ctrl .play .i { width: 20px; height: 20px; }
.ctrl .date { gap: 4px; }
.ctrl .maxnav { gap: 4px; padding-right: 6px; margin-right: 2px; border-right: 1px solid var(--fsc-border); }
.ctrl-b:empty { display: none; }
.tdwrap { position: relative; display: flex; border: 0; background: none; padding: 4px 8px; margin: 0 -4px; border-radius: 8px; cursor: pointer; text-align: left; }
.tdwrap:hover, .tdwrap.open { background: var(--fsc-hover); }

/* Auswahlknöpfe (Tempo, Datum) und ihre Menüs */
.pick {
  display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 8px 0 11px; border-radius: 8px; cursor: pointer;
  border: 1px solid var(--fsc-border); background: var(--fsc-panel2); color: var(--fsc-text);
  font-size: 13px; font-weight: 600; white-space: nowrap; font-variant-numeric: tabular-nums; transition: border-color .12s, background .12s;
}
.pick:hover, .pick.open { border-color: var(--fsc-accent); }
.pick .i { width: 16px; height: 16px; color: var(--fsc-muted); transition: transform .15s; }
.pick.open .i:last-child { transform: rotate(180deg); }
.pick.rate { min-width: 62px; justify-content: space-between; }
.dpill { gap: 0 !important; padding: 2px; border-radius: 10px; background: var(--fsc-panel2); border: 1px solid var(--fsc-border); }
.dpill .ib { width: 30px; height: 30px; border-radius: 7px; color: var(--fsc-muted); }
.dpill .ib:hover:not(:disabled) { color: var(--fsc-text); }
.dpill .dbtn { height: 30px; min-width: 132px; justify-content: center; border: 0; background: none; padding: 0 10px; border-radius: 7px; }
.dpill .dbtn:hover, .dpill .dbtn.open { background: var(--fsc-hover); }
.dpill .dbtn .i { color: var(--fsc-accent); }
.pop {
  position: absolute; z-index: 40; min-width: 132px; padding: 6px; border-radius: 12px;
  background: var(--fsc-panel2); border: 1px solid var(--fsc-border); color: var(--fsc-text);
  box-shadow: 0 14px 36px rgba(0,0,0,.45), 0 2px 6px rgba(0,0,0,.25);
  opacity: 0; transform: translateY(6px) scale(.97); transition: opacity .14s ease, transform .14s ease;
}
.pop.on { opacity: 1; transform: none; }
.pop-h { padding: 5px 10px 6px; font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--fsc-muted); }
.pop-it {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 34px; padding: 0 12px 0 8px; border: 0; border-radius: 8px;
  background: none; cursor: pointer; font-size: 13.5px; font-variant-numeric: tabular-nums; text-align: left;
}
.pop-it:hover, .pop-it:focus-visible { background: var(--fsc-hover); outline: none; }
.pop-it .i { width: 16px; height: 16px; visibility: hidden; color: var(--fsc-accent); }
.pop-it.on { color: var(--fsc-accent); font-weight: 700; }
.pop-it.on .i { visibility: visible; }
.pop-cal { width: 276px; padding: 8px; }
.cal-h { display: flex; align-items: center; justify-content: space-between; padding: 0 0 6px; font-size: 14px; }
.cal-h b { font-weight: 600; }
.cal-g { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
.cal-g .wd { padding: 4px 0 6px; text-align: center; font-size: 11px; font-weight: 600; color: var(--fsc-muted); }
.cal-d {
  height: 34px; border: 0; border-radius: 8px; background: none; cursor: pointer;
  font-size: 13px; font-variant-numeric: tabular-nums; transition: background .1s;
}
.cal-d:hover:not(:disabled), .cal-d:focus-visible { background: var(--fsc-hover); outline: none; }
.cal-d.out { color: var(--fsc-muted); }
.cal-d.today { color: var(--fsc-accent); font-weight: 700; box-shadow: inset 0 0 0 1.5px var(--fsc-accent); }
.cal-d.sel, .cal-d.sel:hover { background: var(--fsc-accent); color: #fff; font-weight: 700; box-shadow: none; }
.cal-d:disabled { opacity: .28; cursor: default; }
.cal-f { display: flex; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--fsc-border); }
.cal-f .btn { flex: 1; justify-content: center; background: var(--fsc-hover); border-color: transparent; }
.cal-f .btn:hover { border-color: var(--fsc-accent); }
.tdisp { display: flex; align-items: baseline; gap: 8px; min-width: 190px; font-variant-numeric: tabular-nums; }
.tdisp .tmode { font-size: 10.5px; font-weight: 700; padding: 2px 6px; border-radius: 4px; background: var(--fsc-accent); color: #fff; letter-spacing: .04em; align-self: center; }
.tdisp.live .tmode { background: var(--fsc-rec); }
.tdisp.scrub .tmode { background: var(--fsc-motion); }
.tdisp .ttime { font-size: 17px; font-weight: 600; }
.tdisp .tdate { font-size: 12px; color: var(--fsc-muted); }
.livebtn.on { background: color-mix(in srgb, var(--fsc-rec) 18%, transparent); border-color: var(--fsc-rec); color: var(--fsc-rec); }
.root.mode-rec .livebtn { background: var(--fsc-rec); border-color: var(--fsc-rec); color: #fff; }
.tl { height: 96px; flex: none; position: relative; border-top: 1px solid var(--fsc-border); background: var(--fsc-tl-bg); }
.tl-canvas { display: block; touch-action: none; cursor: grab; }
.tl-canvas:active { cursor: grabbing; }
/* Vorschaubild über der Zeitleiste (Maus) */
.tp {
  position: absolute; bottom: calc(100% + 6px); left: 0; z-index: 8; width: 240px; aspect-ratio: 16 / 9;
  background: #000; border: 1px solid var(--fsc-border); border-radius: 8px; overflow: hidden;
  box-shadow: 0 8px 24px rgba(0,0,0,.5); pointer-events: none; opacity: 0; transition: opacity .12s;
}
.tp.on { opacity: 1; }
.tp-media, .tp-media video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.tp-msg { position: absolute; inset: 0; display: none; place-items: center; color: #9aa3ad; font-size: 12px; background: rgba(0,0,0,.6); z-index: 1; }
.tp.nodata .tp-msg { display: grid; }
.tp.busy .spinner { display: block; width: 22px; height: 22px; margin: -11px; }
.tp-cap {
  position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; display: flex; justify-content: space-between; gap: 8px;
  padding: 14px 8px 5px; font-size: 11.5px; font-weight: 600; color: #fff; white-space: nowrap;
  background: linear-gradient(transparent, rgba(0,0,0,.8)); font-variant-numeric: tabular-nums;
}
.tp-cam { overflow: hidden; text-overflow: ellipsis; }
.root.s-phone .tp { display: none; }

/* PTZ */
.ptz {
  position: absolute; right: 12px; bottom: 160px; z-index: 6; background: rgba(20,23,28,.94); border: 1px solid var(--fsc-border);
  border-radius: 14px; padding: 10px; display: none; flex-direction: column; gap: 8px; backdrop-filter: blur(6px); box-shadow: 0 8px 24px rgba(0,0,0,.4);
}
.ptz.open { display: flex; }
.ptz-pad { display: grid; grid-template-columns: repeat(3, 42px); grid-template-rows: repeat(3, 42px); gap: 4px; }
.ptz-pad .ib { width: 42px; height: 42px; background: var(--fsc-panel2); touch-action: none; }
.ptz-pad .ib:active { background: var(--fsc-accent); color: #fff; }
.ptz-row { display: flex; gap: 4px; justify-content: center; }
.ptz-row .ib { background: var(--fsc-panel2); touch-action: none; }
.ptz-h { font-size: 12px; color: var(--fsc-muted); display: flex; justify-content: space-between; align-items: center; gap: 10px; }

/* ---------- Galerie ---------- */
.ev-filters { display: flex; gap: 8px; padding: 10px 14px; flex-wrap: wrap; align-items: center; flex: none; border-bottom: 1px solid var(--fsc-border); }
.ev-filters .grow { flex: 1; }
.ev-count { font-size: 12px; color: var(--fsc-muted); }
.gal-wrap { flex: 1; overflow-y: auto; padding: 0 14px 16px; min-height: 0; }
.gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; }
.gc { background: var(--fsc-panel2); border: 1px solid var(--fsc-border); border-radius: 10px; overflow: hidden; cursor: pointer; transition: transform .12s, border-color .12s; }
.gc:hover { border-color: var(--fsc-accent); transform: translateY(-1px); }
.gc-th { aspect-ratio: 16 / 9; background: #000; position: relative; overflow: hidden; }
.gc-th .chip { position: absolute; left: 8px; bottom: 8px; background: rgba(0,0,0,.65); color: #fff; border: 1px solid var(--c); }
.gc-th .score { position: absolute; right: 8px; bottom: 8px; font-size: 11px; font-weight: 600; background: rgba(0,0,0,.65); padding: 2px 6px; border-radius: 6px; color: #fff; }
.gc-th .ev-fav { top: 8px; right: 8px; }
.gc-th .ev-fav .i { width: 18px; height: 18px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.6)); }
.gc-b { padding: 8px 10px; }
.gc-t { font-weight: 600; font-size: 13px; display: flex; gap: 6px; align-items: center; white-space: nowrap; overflow: hidden; }
.gc-t span { overflow: hidden; text-overflow: ellipsis; }
.gc-m { font-size: 12px; color: var(--fsc-muted); margin-top: 3px; display: flex; justify-content: space-between; gap: 8px; }
.gal-more { display: flex; justify-content: center; padding: 16px; color: var(--fsc-muted); font-size: 13px; }

/* ---------- Fenster ---------- */
.modal-bg { position: absolute; inset: 0; z-index: 50; background: rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; padding: 20px; animation: fade .15s; }
@keyframes fade { from { opacity: 0; } }
.modal { background: var(--fsc-panel); border: 1px solid var(--fsc-border); border-radius: 14px; width: min(1100px, 100%); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.5); }
.modal.small { width: min(420px, 100%); }
.modal.wide { width: min(1400px, 100%); height: 100%; }
.m-h { display: flex; align-items: center; gap: 10px; padding: 10px 10px 10px 16px; border-bottom: 1px solid var(--fsc-border); flex: none; }
.m-h .m-title { flex: 1; min-width: 0; }
.m-h .m-title b { display: flex; align-items: center; gap: 8px; font-size: 15px; white-space: nowrap; overflow: hidden; }
.m-h .m-title small { color: var(--fsc-muted); font-size: 12.5px; display: block; margin-top: 2px; }
.m-body { overflow-y: auto; display: flex; flex-direction: column; min-height: 0; }
.m-media { position: relative; background: #000; aspect-ratio: 16/9; max-height: 62vh; width: 100%; flex: none; }
.m-media video, .m-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.m-media .navb { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; width: 42px; height: 42px; border-radius: 50%; background: rgba(0,0,0,.5); color: #fff; }
.m-media .navb.l { left: 10px; } .m-media .navb.r { right: 10px; }
.m-media .msg { position: absolute; inset: 0; display: grid; place-items: center; color: #aaa; }
.m-media.loading .spinner { display: block; }
/* Clip mit fester Leiste: das Video selbst bleibt 16:9, die Leiste kommt darunter (sonst schwarze Ränder seitlich) */
.m-media.docked { aspect-ratio: auto; }
.m-media.docked > .cp-docked { position: relative; inset: auto; }
.m-media.docked > .cp-docked > video { flex: none; width: 100%; height: auto; aspect-ratio: 16 / 9; max-height: calc(62vh - 46px); }
.m-bar { display: flex; align-items: center; gap: 8px; padding: 10px 14px; flex-wrap: wrap; border-bottom: 1px solid var(--fsc-border); }
.m-bar .seg > button { display: inline-flex; align-items: center; padding: 0 10px; }
.m-bar .seg .i { width: 16px; height: 16px; }
.m-info { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px 18px; padding: 14px 16px 18px; }
.m-info div small { display: block; color: var(--fsc-muted); font-size: 11.5px; margin-bottom: 2px; }
.m-info div { font-size: 13.5px; }

/* ---------- Toast ---------- */
.toast { position: absolute; left: 50%; bottom: 170px; transform: translate(-50%, 20px); background: #2c323b; color: #fff; padding: 9px 16px; border-radius: 10px; font-size: 13px;
  opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s; z-index: 60; box-shadow: 0 6px 20px rgba(0,0,0,.4); max-width: 90%; text-align: center; }
.toast.show { opacity: 1; transform: translate(-50%, 0); }

/* ---------- Tablet ---------- */
.root.s-tablet .alerts { position: absolute; top: 0; bottom: 0; right: 0; transform: translateX(102%); box-shadow: 0 0 30px rgba(0,0,0,.5); }
.root.s-tablet.alerts-open .alerts { transform: none; }
.root.s-tablet.alerts-open .scrim { display: block; }
.root.s-tablet .online { display: none; }

/* ---------- Handy ---------- */
.root.s-phone .top { padding: 0 4px 0 10px; }
.root.s-phone .online, .root.s-phone .clock .cd, .root.s-phone .alerts { display: none; }
.root.s-phone .clock { padding: 0 4px; }
.root.s-phone .grid-wrap { padding: 4px; }
.root.s-phone .ctrl { gap: 4px 6px; padding: 6px 8px; justify-content: space-between; }
.root.s-phone .ctrl .grow, .root.s-phone .ctrl .date, .root.s-phone .ctrl .zoom { display: none; }
.root.s-phone .tdwrap { order: -2; flex: 1 1 calc(100% - 110px); min-width: 0; margin: 0; padding: 4px 6px; }
.root.s-phone .tdisp { min-width: 0; }
.root.s-phone .tdisp::after { content: ""; width: 7px; height: 7px; margin-left: -2px; align-self: center; border: solid var(--fsc-muted); border-width: 0 1.6px 1.6px 0; transform: translateY(-2px) rotate(45deg); flex: none; }
.root.s-phone .ctrl .livebtn { order: -1; }
.root.s-phone .ctrl .maxnav { order: -3; width: 100%; border-right: 0; justify-content: space-between; }
/* Knopfreihe unter der Zeitleiste, mit Abstand zur Gestenleiste des Handys */
.root.s-phone .ctrl-b { flex-wrap: nowrap; gap: 8px; padding: 8px 10px calc(12px + env(safe-area-inset-bottom, 0px)); }
.root.s-phone .ctrl-b .transport { flex: 1; min-width: 0; max-width: 300px; justify-content: space-between; }
.root.s-phone .ctrl-b .ib { width: 44px; height: 44px; }
.root.s-phone .ctrl-b .ib .i { width: 22px; height: 22px; }
.root.s-phone .ctrl-b .play { width: 52px; height: 52px; }
.root.s-phone .ctrl-b .play .i { width: 24px; height: 24px; }
.root.s-phone .ctrl-b .pick.rate { height: 40px; }
.root.s-phone .pop-it { height: 40px; }
.root.s-phone .cal-d { height: 38px; }
.root.s-phone .tl { height: 92px; }
.root.s-phone .editbar { gap: 6px; padding: 6px; }
.root.s-phone .editbar .eb-t span { display: none; }
.root.s-phone .modal-bg { padding: 0; }
.root.s-phone .modal { border-radius: 0; height: 100%; max-height: 100%; border: 0; }
.root.s-phone .modal.small { height: auto; max-height: 90%; border-radius: 14px; width: calc(100% - 24px); }
.root.s-phone .m-media, .root.s-phone .m-media.docked > .cp-docked > video { max-height: none; }
.root.s-phone .gal { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.root.s-phone .gal-wrap { padding: 0 8px 12px; }
.root.s-phone .gc-b { padding: 6px 8px; }
.root.s-phone .gc-m { flex-direction: column; gap: 0; }
.root.s-phone .ev-filters { flex-wrap: nowrap; overflow-x: auto; padding: 8px; scrollbar-width: none; }
.root.s-phone .ev-filters > * { flex: none; }
.root.s-phone .ev-count { display: none; }
.root.s-phone .ptz { right: 8px; }
${CLIP_CSS}
`;
