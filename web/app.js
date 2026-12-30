'use strict';

/* خَطّي — ورقة كتابة رقمية: الفلتر، التنسيق، الرسم، الحفظ، والتصدير */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const STORE = { settings: 'khatti.settings', pages: 'khatti.pages', badges: 'khatti.badges' };

const DEFAULTS = {
  childName: '',
  avatar: '🦊',
  minCutoff: 0.5,
  beta: 0.012,
  dCutoff: 1.0,
  penWidth: 3.6,
  ink: '#2f6b4f',
  hand: 'right',
  track: 'any',
  lineGap: 44,
  liveTidy: true,
};

const AVATARS = ['🦊', '🐼', '🦁', '🐧', '🐨', '🦄', '🐢', '🦋'];

const BADGES = [
  { id: 'welcome', emoji: '🎈', title: 'أول خطوة', note: 'عرّفتنا باسمك وصورتك' },
  { id: 'first_page', emoji: '🎉', title: 'أول صفحة', note: 'حفظت أول صفحة في كتابك' },
  { id: 'three_pages', emoji: '🌟', title: '٣ صفحات', note: 'تلات صفحات في كتابك' },
  { id: 'seven_pages', emoji: '🏅', title: '٧ صفحات', note: 'سبع صفحات، شغل كتير' },
  { id: 'ten_strokes', emoji: '✍️', title: '١٠ خطوط', note: 'عشرة خطوط في صفحة واحدة' },
  { id: 'pen', emoji: '🖊️', title: 'كتبت بقلم', note: 'جرّبت تكتب بقلم على الشاشة' },
  { id: 'voice', emoji: '🎤', title: 'كتبت بصوتك', note: 'حوّلت كلامك لكتابة على الورقة' },
  { id: 'compare', emoji: '👀', title: 'قبل وبعد', note: 'شفت الفرق بين الأصلي والمنسّق' },
  { id: 'filter', emoji: '🎚️', title: 'ظبّط الفلتر', note: 'جرّبت تغيّر قوة التنعيم' },
  { id: 'book_pdf', emoji: '📚', title: 'كتابك PDF', note: 'صدّرت كتابك كله' },
];

const state = {
  settings: { ...DEFAULTS },
  pages: [],
  badges: [],
  strokes: [],
  texts: [],
  activeId: null,
  live: null,
  view: null,
  viewTexts: [],
  viewSize: null,
  mode: 'clean',
  ghost: false,
  tidyCache: null,
  zoom: 1,
  screen: 'home',
};

/* ---------- storage ---------- */

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    toast('الذاكرة اتملأت، امسح شوية صفحات');
    return false;
  }
}

/* ---------- one euro filter ---------- */

class LowPass {
  constructor() { this.y = null; }
  filter(x, a) {
    this.y = this.y === null ? x : a * x + (1 - a) * this.y;
    return this.y;
  }
}

class OneEuro {
  constructor({ minCutoff = 1.0, beta = 0.007, dCutoff = 1.0 } = {}) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.x = new LowPass();
    this.dx = new LowPass();
    this.prev = null;
    this.prevT = null;
  }
  alpha(cutoff, dt) {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dt);
  }
  filter(x, t) {
    const dt = this.prevT === null ? 1 / 60 : Math.max((t - this.prevT) / 1000, 0.001);
    const d = this.prev === null ? 0 : (x - this.prev) / dt;
    this.prev = x;
    this.prevT = t;
    const speed = Math.abs(this.dx.filter(d, this.alpha(this.dCutoff, dt)));
    return this.x.filter(x, this.alpha(this.minCutoff + this.beta * speed, dt));
  }
}

function smoothStroke(points, settings) {
  const fx = new OneEuro(settings);
  const fy = new OneEuro(settings);
  return points.map((p) => ({ x: fx.filter(p.x, p.t || 0), y: fy.filter(p.y, p.t || 0) }));
}

function smoothAll(strokes, settings) {
  return strokes.map((s) => smoothStroke(s.points, settings));
}

/* ---------- تنسيق: إعادة تشكيل المسار ---------- */

function resample(points, step) {
  if (points.length < 2) return points.slice();
  const out = [{ x: points[0].x, y: points[0].y }];
  let prev = { x: points[0].x, y: points[0].y };
  for (let i = 1; i < points.length; i++) {
    const cur = points[i];
    let dx = cur.x - prev.x;
    let dy = cur.y - prev.y;
    let dist = Math.hypot(dx, dy);
    let guard = 0;
    while (dist >= step && guard++ < 4000) {
      const t = step / dist;
      const nx = prev.x + dx * t;
      const ny = prev.y + dy * t;
      out.push({ x: nx, y: ny });
      prev = { x: nx, y: ny };
      dx = cur.x - prev.x;
      dy = cur.y - prev.y;
      dist = Math.hypot(dx, dy);
    }
  }
  const last = points[points.length - 1];
  out.push({ x: last.x, y: last.y });
  return out;
}

function chaikin(points, passes) {
  let pts = points;
  for (let p = 0; p < passes; p++) {
    if (pts.length < 3) break;
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      out.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      out.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
}

/* يعيد تشكيل الخط: مسافات متساوية، تنعيم، تثبيت على السطر، وتصحيح الميل */
function beautify(strokes, settings) {
  const lineGap = settings.lineGap || 44;
  const deep = {
    minCutoff: Math.min(settings.minCutoff || 0.5, 0.4),
    beta: (settings.beta || 0.012) * 0.6,
    dCutoff: settings.dCutoff || 1.0,
  };
  const shaped = strokes.map((s) => chaikin(resample(smoothStroke(s.points, deep), 2.5), 2));
  const groups = [];
  const info = shaped.map((pts, i) => {
    let sum = 0;
    for (const p of pts) sum += p.y;
    return { i, y: pts.length ? sum / pts.length : 0 };
  });
  info.sort((a, b) => a.y - b.y);
  for (const item of info) {
    const g = groups[groups.length - 1];
    if (g && Math.abs(item.y - g.y) < lineGap * 0.7) {
      g.items.push(item.i);
    } else {
      groups.push({ y: item.y, items: [item.i] });
    }
  }
  const out = shaped.map((pts) => pts.map((p) => ({ x: p.x, y: p.y })));
  for (const g of groups) {
    let n = 0;
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let sxy = 0;
    for (const idx of g.items) {
      for (const p of out[idx]) {
        n += 1; sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y;
      }
    }
    if (!n) continue;
    const cx = sx / n;
    const cy = sy / n;
    const denom = n * sxx - sx * sx;
    const slope = denom ? (n * sxy - sx * sy) / denom : 0;
    if (Math.abs(slope) < 0.32) {
      const th = Math.atan(slope);
      const cos = Math.cos(th);
      const sin = Math.sin(th);
      for (const idx of g.items) {
        for (const p of out[idx]) {
          const dx = p.x - cx;
          const dy = p.y - cy;
          p.x = cx + dx * cos + dy * sin;
          p.y = cy - dx * sin + dy * cos;
        }
      }
    }
    const target = Math.round(cy / lineGap) * lineGap;
    const shift = Math.max(-lineGap * 0.45, Math.min(lineGap * 0.45, target - cy));
    for (const idx of g.items) {
      for (const p of out[idx]) p.y += shift;
    }
  }
  return out;
}

/* ---------- drawing ---------- */

function drawPath(ctx, points, width, color) {
  if (!points.length) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  if (points.length === 1) {
    ctx.beginPath();
    ctx.arc(points[0].x, points[0].y, width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i].x + points[i + 1].x) / 2;
    const my = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

/* نفس المسار لكن بسُمك متغيّر: رفيع في الأول والآخر، كامل في النص */
function drawTapered(ctx, points, width, color) {
  if (points.length < 2) {
    drawPath(ctx, points, width, color);
    return;
  }
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const total = points.length;
  for (let i = 0; i < total - 1; i++) {
    const t = i / (total - 1);
    const edge = Math.min(t, 1 - t) * 2;
    const k = 0.45 + 0.55 * Math.min(1, edge * 3.2);
    ctx.lineWidth = Math.max(0.6, width * k);
    ctx.beginPath();
    ctx.moveTo(points[i].x, points[i].y);
    ctx.lineTo(points[i + 1].x, points[i + 1].y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPaper(ctx, w, h, lineGap) {
  ctx.save();
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#dfe8e4';
  ctx.lineWidth = Math.max(1, w / 600);
  for (let y = lineGap; y < h; y += lineGap) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawText(ctx, item, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.font = `700 ${item.size || 26}px Tajawal, system-ui, sans-serif`;
  ctx.fillText(item.text, item.x, item.y);
  ctx.restore();
}

/* ---------- pad ---------- */

const padEl = $('#paper');
const baseCv = $('#pad-base');
const liveCv = $('#pad-live');
let baseCtx = null;
let liveCtx = null;

function fitCanvas(cv) {
  const rect = cv.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.max(1, Math.round(rect.width * dpr));
  cv.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function padSize() {
  const rect = padEl.getBoundingClientRect();
  return { w: rect.width, h: rect.height };
}

function setupPad() {
  baseCtx = fitCanvas(baseCv);
  liveCtx = fitCanvas(liveCv);
  drawCommitted();
}

function liveLines() {
  if (!state.settings.liveTidy) return smoothAll(state.strokes, state.settings);
  if (!state.tidyCache) state.tidyCache = beautify(state.strokes, state.settings);
  return state.tidyCache;
}

function drawCommitted() {
  if (!baseCtx) return;
  const { w, h } = padSize();
  baseCtx.clearRect(0, 0, w, h);
  const tidy = state.settings.liveTidy;
  const width = state.settings.penWidth * (tidy ? 1.1 : 1);
  liveLines().forEach((pts) => {
    if (tidy) drawTapered(baseCtx, pts, width, state.settings.ink);
    else drawPath(baseCtx, pts, width, state.settings.ink);
  });
  state.texts.forEach((t) => drawText(baseCtx, t, state.settings.ink));
  padEl.classList.toggle('has-ink', state.strokes.length > 0 || state.texts.length > 0);
}

let liveFrame = null;
function drawLive() {
  if (liveFrame || !liveCtx) return;
  liveFrame = requestAnimationFrame(() => {
    liveFrame = null;
    const { w, h } = padSize();
    liveCtx.clearRect(0, 0, w, h);
    if (state.live && state.live.smooth.length) {
      drawPath(liveCtx, state.live.smooth, state.settings.penWidth, state.settings.ink);
    }
  });
}

function padPoint(ev) {
  const rect = padEl.getBoundingClientRect();
  return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
}

function penOnly() {
  return state.settings.track === 'pen';
}

padEl.addEventListener('pointerdown', (ev) => {
  if (state.activeId !== null) return;
  if (penOnly() && ev.pointerType !== 'pen') return;
  ev.preventDefault();
  state.activeId = ev.pointerId;
  try { padEl.setPointerCapture(ev.pointerId); } catch (err) { /* ignore */ }
  const p = padPoint(ev);
  state.live = {
    started: performance.now(),
    raw: [{ x: p.x, y: p.y, t: 0 }],
    smooth: [{ x: p.x, y: p.y }],
    fx: new OneEuro(state.settings),
    fy: new OneEuro(state.settings),
  };
  drawLive();
});

padEl.addEventListener('pointermove', (ev) => {
  if (state.activeId !== ev.pointerId || !state.live) return;
  ev.preventDefault();
  const p = padPoint(ev);
  const last = state.live.raw[state.live.raw.length - 1];
  if (Math.hypot(p.x - last.x, p.y - last.y) < 0.7) return;
  const t = Math.round(performance.now() - state.live.started);
  state.live.raw.push({ x: p.x, y: p.y, t });
  state.live.smooth.push({ x: state.live.fx.filter(p.x, t), y: state.live.fy.filter(p.y, t) });
  drawLive();
});

function endStroke(ev) {
  if (state.activeId !== ev.pointerId || !state.live) return;
  const live = state.live;
  state.live = null;
  state.activeId = null;
  if (live.raw.length) {
    state.strokes.push({ points: live.raw });
    state.tidyCache = null;
    if (ev.pointerType === 'pen') unlock('pen');
    if (state.strokes.length >= 10) unlock('ten_strokes');
  }
  drawCommitted();
  if (liveCtx) {
    const { w, h } = padSize();
    liveCtx.clearRect(0, 0, w, h);
  }
}

padEl.addEventListener('pointerup', endStroke);
padEl.addEventListener('pointercancel', endStroke);
padEl.addEventListener('pointerleave', endStroke);

/* ---------- screens ---------- */

function go(name) {
  state.screen = name;
  $$('.screen').forEach((el) => el.classList.toggle('is-active', el.id === name));
  if (name === 'write') requestAnimationFrame(setupPad);
  if (name === 'compare') requestAnimationFrame(renderCompare);
  if (name === 'book') renderBook();
  if (name === 'settings') syncSettingsUI();
  if (name === 'badges') renderBadgesScreen();
  window.scrollTo(0, 0);
}

document.addEventListener('click', (ev) => {
  const goBtn = ev.target.closest('[data-go]');
  if (goBtn) {
    const target = goBtn.dataset.go;
    if (target === 'compare') {
      state.view = state.strokes;
      state.viewTexts = state.texts;
      state.viewSize = null;
      unlock('compare');
    }
    go(target);
    return;
  }
  const act = ev.target.closest('[data-action]');
  if (act) handleAction(act.dataset.action, act);
});

function handleAction(action) {
  if (action === 'undo') {
    if (state.strokes.length) state.strokes.pop();
    else if (state.texts.length) state.texts.pop();
    state.tidyCache = null;
    drawCommitted();
  } else if (action === 'clear') {
    if (!state.strokes.length && !state.texts.length) return;
    state.strokes = [];
    state.texts = [];
    state.tidyCache = null;
    drawCommitted();
    toast('ورقة جديدة ✨');
  } else if (action === 'save') {
    savePage();
  } else if (action === 'png') {
    exportImage();
  } else if (action === 'pdf') {
    exportPdf();
  } else if (action === 'book-pdf') {
    exportBook();
  } else if (action === 'wipe') {
    wipeAll();
  } else if (action === 'ghost') {
    state.zoom = (state.zoom || 1) > 1 ? 1 : 2;
    const zoomInput = $('#cmp-zoom');
    if (zoomInput) zoomInput.value = String(state.zoom);
    toast(state.zoom > 1 ? 'تكبير ×٢' : 'تكبير ×١');
    renderCompare();
  } else if (action === 'voice') {
    openVoice();
  }
}

/* ---------- compare ---------- */

const rawCv = $('#cmp-raw');
const cleanCv = $('#cmp-clean');

function inkBBox(strokes, texts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  strokes.forEach((s) => s.points.forEach((p) => {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }));
  texts.forEach((t) => {
    const size = t.size || 26;
    if (t.x - size * t.text.length * 0.5 < x0) x0 = t.x - size * t.text.length * 0.5;
    if (t.x > x1) x1 = t.x;
    if (t.y - size < y0) y0 = t.y - size;
    if (t.y > y1) y1 = t.y;
  });
  if (!isFinite(x0)) return null;
  return { x0, y0, x1, y1 };
}

function renderPane(cv, mode, strokes, texts) {
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.max(1, Math.round(rect.width * dpr));
  cv.height = Math.max(1, Math.round(rect.height * dpr));
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);
  if (!strokes.length && !texts.length) return;

  const sw = state.viewSize ? state.viewSize.w : padSize().w;
  const sh = state.viewSize ? state.viewSize.h : padSize().h;
  const base = Math.min(rect.width / sw, rect.height / sh);
  const scale = base * (state.zoom || 1);
  const box = inkBBox(strokes, texts);
  const cx = box ? (box.x0 + box.x1) / 2 : sw / 2;
  const cy = box ? (box.y0 + box.y1) / 2 : sh / 2;

  ctx.save();
  ctx.translate(rect.width / 2, rect.height / 2);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);

  const ink = state.settings.ink;
  const width = state.settings.penWidth;

  if (mode === 'raw') {
    strokes.forEach((s) => drawPath(ctx, s.points, width, ink));
  } else if (mode === 'smooth') {
    smoothAll(strokes, state.settings).forEach((pts) => drawPath(ctx, pts, width, ink));
  } else {
    beautify(strokes, state.settings).forEach((pts) => drawTapered(ctx, pts, width * 1.1, ink));
  }

  texts.forEach((t) => drawText(ctx, t, ink));
  ctx.restore();
}

function renderCompare() {
  const strokes = state.view || [];
  const texts = state.viewTexts || [];
  renderPane(rawCv, 'raw', strokes, texts);
  renderPane(cleanCv, state.mode, strokes, texts);
}

function bindCompare() {
  $('#cmp-modes').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    state.mode = b.dataset.mode;
    $$('#cmp-modes button').forEach((x) => x.classList.toggle('is-on', x === b));
    renderCompare();
  });
  $('#cmp-zoom').addEventListener('input', (ev) => {
    state.zoom = Number(ev.target.value);
    renderCompare();
  });
}

/* ---------- pages ---------- */

function savePage() {
  if (!state.strokes.length && !state.texts.length) {
    toast('اكتب حاجة الأول 🙂');
    return;
  }
  const size = padSize();
  const page = {
    id: 'p' + Date.now(),
    at: Date.now(),
    w: size.w,
    h: size.h,
    strokes: state.strokes.map((s) => ({ points: s.points })),
    texts: state.texts.map((t) => ({ ...t })),
  };
  state.pages.unshift(page);
  if (!save(STORE.pages, state.pages)) {
    state.pages.shift();
    return;
  }
  state.strokes = [];
  state.texts = [];
  state.tidyCache = null;
  drawCommitted();
  toast('اتحفظت في كتابي 🎉');
  blip(660);
  confetti();
  unlock('first_page');
  if (state.pages.length >= 3) unlock('three_pages');
  if (state.pages.length >= 7) unlock('seven_pages');
}

function renderBook() {
  const grid = $('#book-grid');
  const empty = $('#book-empty');
  grid.innerHTML = '';
  empty.classList.toggle('is-hidden', state.pages.length > 0);
  state.pages.forEach((page) => {
    const card = document.createElement('div');
    card.className = 'card';
    const cv = document.createElement('canvas');
    cv.width = 300;
    cv.height = 400;
    card.appendChild(cv);
    const date = document.createElement('div');
    date.className = 'card-date';
    date.textContent = new Date(page.at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
    card.appendChild(date);
    const actions = document.createElement('div');
    actions.className = 'card-actions';
    actions.innerHTML = '<button data-page="open">شوف</button><button data-page="png">صورة</button><button class="del" data-page="del">🗑</button>';
    card.appendChild(actions);
    grid.appendChild(card);

    const ctx = cv.getContext('2d');
    drawPaper(ctx, 300, 400, 34);
    ctx.save();
    ctx.scale(300 / (page.w || 300), 400 / (page.h || 400));
    beautify(page.strokes, state.settings).forEach((pts) =>
      drawTapered(ctx, pts, state.settings.penWidth * 1.1, state.settings.ink));
    (page.texts || []).forEach((t) => drawText(ctx, t, state.settings.ink));
    ctx.restore();

    actions.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-page]');
      if (!btn) return;
      const kind = btn.dataset.page;
      if (kind === 'open') {
        state.view = page.strokes;
        state.viewTexts = page.texts || [];
        state.viewSize = { w: page.w, h: page.h };
        unlock('compare');
        go('compare');
      } else if (kind === 'png') {
        exportImage(page);
      } else if (kind === 'del') {
        if (!confirm('تمسح الصفحة دي؟')) return;
        state.pages = state.pages.filter((p) => p.id !== page.id);
        save(STORE.pages, state.pages);
        renderBook();
      }
    });
  });
}

/* ---------- export ---------- */

function pageCanvas(page, width) {
  const w = width || 1240;
  const ratio = (page && page.h && page.w) ? page.h / page.w : 1.414;
  const h = Math.round(w * ratio);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  drawPaper(ctx, w, h, Math.round(h / 25));
  const sw = (page && page.w) || padSize().w || w;
  const sh = (page && page.h) || padSize().h || h;
  ctx.save();
  ctx.scale(w / sw, h / sh);
  const strokes = (page ? page.strokes : state.view) || [];
  const texts = (page ? page.texts : state.viewTexts) || [];
  beautify(strokes, state.settings).forEach((pts) =>
    drawTapered(ctx, pts, state.settings.penWidth * 1.1, state.settings.ink));
  texts.forEach((t) => drawText(ctx, t, state.settings.ink));
  ctx.restore();
  return cv;
}

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function exportImage(page) {
  const strokes = page ? page.strokes : state.view;
  if (!strokes || !strokes.length) {
    toast('مفيش حاجة نصدّرها');
    return;
  }
  pageCanvas(page).toBlob((blob) => {
    download(blob, `khatti-${stamp()}.png`);
    toast('الصورة اتنزلت 🖼️');
  }, 'image/png');
}

function exportPdf() {
  if (!(state.view || []).length) {
    toast('مفيش حاجة نصدّرها');
    return;
  }
  const cv = pageCanvas(null, 1240);
  const image = { dataUrl: cv.toDataURL('image/jpeg', 0.92), w: cv.width, h: cv.height };
  download(pdfFromImages([image]), `khatti-${stamp()}.pdf`);
  toast('الـ PDF اتنزل 📄');
}

function exportBook() {
  if (!state.pages.length) {
    toast('كتابك لسه فاضي');
    return;
  }
  const images = state.pages.map((page) => {
    const cv = pageCanvas(page, 1240);
    return { dataUrl: cv.toDataURL('image/jpeg', 0.9), w: cv.width, h: cv.height };
  });
  download(pdfFromImages(images), `khatti-book-${stamp()}.pdf`);
  toast(`الكتاب اتنزل PDF — ${images.length} صفحة 📚`);
  blip(760);
  unlock('book_pdf');
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* PDF صغير مبني على صور JPEG، من غير أي مكتبة خارجية */
function pdfFromImages(images) {
  const enc = new TextEncoder();
  const parts = [];
  let size = 0;
  const pushText = (text) => {
    const bytes = enc.encode(text);
    parts.push(bytes);
    size += bytes.length;
  };
  const pushBytes = (bytes) => {
    parts.push(bytes);
    size += bytes.length;
  };
  const offsets = [];
  const n = images.length;
  const total = 2 + n * 3;

  pushText('%PDF-1.4\n');

  const writeObj = (num, body) => {
    offsets[num] = size;
    pushText(`${num} 0 obj\n${body}\nendobj\n`);
  };

  const kids = images.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  writeObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  writeObj(2, `<< /Type /Pages /Count ${n} /Kids [${kids}] >>`);

  images.forEach((img, i) => {
    const pageNum = 3 + i * 3;
    const imgNum = pageNum + 1;
    const contentNum = pageNum + 2;
    const PW = 595;
    const PH = 842;
    const margin = 36;
    const scale = Math.min((PW - margin * 2) / img.w, (PH - margin * 2) / img.h);
    const dw = img.w * scale;
    const dh = img.h * scale;
    const dx = (PW - dw) / 2;
    const dy = (PH - dh) / 2;

    writeObj(pageNum, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${imgNum} 0 R >> >> /Contents ${contentNum} 0 R >>`);

    const bytes = base64ToBytes(img.dataUrl.split(',')[1]);
    offsets[imgNum] = size;
    pushText(`${imgNum} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
    pushBytes(bytes);
    pushText('\nendstream\nendobj\n');

    const content = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${dx.toFixed(2)} ${dy.toFixed(2)} cm /Im0 Do Q`;
    writeObj(contentNum, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });

  const xrefStart = size;
  let xref = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= total; i++) {
    xref += String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n';
  }
  pushText(xref);
  pushText(`trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`);

  return new Blob(parts, { type: 'application/pdf' });
}

/* ---------- voice ---------- */

let recognition = null;
let voiceText = '';

function openVoice() {
  const panel = $('#voice-panel');
  panel.classList.add('is-open');
  $('#voice-text').textContent = voiceText || '…';
}

function closeVoice() {
  const panel = $('#voice-panel');
  panel.classList.remove('is-open');
  if (recognition) {
    try { recognition.stop(); } catch (err) { /* ignore */ }
  }
}

function bindVoice() {
  $('#voice-close').addEventListener('click', closeVoice);

  $('#voice-start').addEventListener('click', () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast('المتصفح ده مش بيدعم الكتابة بالصوت');
      return;
    }
    if (recognition) {
      try { recognition.stop(); } catch (err) { /* ignore */ }
      recognition = null;
      $('#voice-start').classList.remove('is-live');
      $('#voice-start').innerHTML = '<span>🎤</span>ابدأ الكلام';
      return;
    }
    recognition = new SR();
    recognition.lang = 'ar-EG';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) voiceText = (voiceText + ' ' + chunk).trim();
        else interim += chunk;
      }
      $('#voice-text').textContent = (voiceText + ' ' + interim).trim() || '…';
    };
    recognition.onerror = () => {
      toast('مش سامع، جرّب تاني');
      recognition = null;
      $('#voice-start').classList.remove('is-live');
      $('#voice-start').innerHTML = '<span>🎤</span>ابدأ الكلام';
    };
    recognition.onend = () => {
      recognition = null;
      $('#voice-start').classList.remove('is-live');
      $('#voice-start').innerHTML = '<span>🎤</span>ابدأ الكلام';
      if (voiceText) unlock('voice');
    };
    voiceText = '';
    $('#voice-text').textContent = '…';
    recognition.start();
    $('#voice-start').classList.add('is-live');
    $('#voice-start').innerHTML = '<span>⏹</span>اقفل الكلام';
  });

  $('#voice-add').addEventListener('click', () => {
    const text = ($('#voice-text').textContent || '').trim();
    if (!text || text === '…') {
      toast('مفيش كلام نضيفه');
      return;
    }
    const lastY = state.texts.reduce((m, t) => Math.max(m, t.y), 20);
    state.texts.push({
      x: Math.max(120, padSize().w - 24),
      y: lastY + 48,
      text,
      size: 26,
    });
    drawCommitted();
    unlock('voice');
    closeVoice();
    toast('اتضاف للورقة ✍️');
  });
}

/* ---------- settings ---------- */

function renderAvatars(container, selected) {
  container.innerHTML = '';
  AVATARS.forEach((a) => {
    const b = document.createElement('button');
    b.className = 'avatar' + (a === selected ? ' is-on' : '');
    b.type = 'button';
    b.textContent = a;
    b.dataset.avatar = a;
    container.appendChild(b);
  });
}

function syncSettingsUI() {
  const s = state.settings;
  $('#s-name').value = s.childName || '';
  renderAvatars($('#s-avatars'), s.avatar);
  $('#s-minCutoff').value = s.minCutoff;
  $('#v-minCutoff').textContent = Number(s.minCutoff).toFixed(1);
  $('#s-beta').value = s.beta;
  $('#v-beta').textContent = Number(s.beta).toFixed(3);
  $('#s-penWidth').value = s.penWidth;
  $('#v-penWidth').textContent = Number(s.penWidth).toFixed(1);
  $$('#swatches .swatch').forEach((b) => b.classList.toggle('is-on', b.dataset.ink === s.ink));
  $$('#hand button').forEach((b) => b.classList.toggle('is-on', b.dataset.hand === s.hand));
  $$('#track button').forEach((b) => b.classList.toggle('is-on', b.dataset.track === s.track));
  const tidyBox = $('#s-liveTidy');
  if (tidyBox) tidyBox.checked = s.liveTidy !== false;
}

function applyIdentity() {
  const name = (state.settings.childName || '').trim();
  $('#home-greeting').textContent = name ? `أهلاً يا ${name}!` : 'أهلاً!';
  $('#home-avatar').textContent = state.settings.avatar;
  $('#paper-name').textContent = name;
}

function bindSettings() {
  const bindRange = (id, key, digits) => {
    const input = $('#' + id);
    if (!input) return;
    input.addEventListener('input', () => {
      state.settings[key] = Number(input.value);
      const label = $('#v-' + id.slice(2));
      if (label) label.textContent = Number(input.value).toFixed(digits);
      save(STORE.settings, state.settings);
      unlock('filter');
      state.tidyCache = null;
      if (state.screen === 'write') drawCommitted();
      if (state.screen === 'compare') renderCompare();
    });
  };
  bindRange('s-minCutoff', 'minCutoff', 1);
  bindRange('s-beta', 'beta', 3);
  bindRange('s-penWidth', 'penWidth', 1);

  const nameInput = $('#s-name');
  if (nameInput) {
    nameInput.addEventListener('input', (ev) => {
      state.settings.childName = ev.target.value.slice(0, 18);
      save(STORE.settings, state.settings);
      applyIdentity();
    });
  }

  const avatars = $('#s-avatars');
  if (avatars) {
    avatars.addEventListener('click', (ev) => {
      const b = ev.target.closest('.avatar');
      if (!b) return;
      state.settings.avatar = b.dataset.avatar;
      save(STORE.settings, state.settings);
      syncSettingsUI();
      applyIdentity();
    });
  }

  const swatches = $('#swatches');
  if (swatches) {
    swatches.addEventListener('click', (ev) => {
      const b = ev.target.closest('.swatch');
      if (!b) return;
      state.settings.ink = b.dataset.ink;
      save(STORE.settings, state.settings);
      state.tidyCache = null;
      syncSettingsUI();
      if (state.screen === 'write') drawCommitted();
      if (state.screen === 'compare') renderCompare();
    });
  }

  const hand = $('#hand');
  if (hand) {
    hand.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      state.settings.hand = b.dataset.hand;
      save(STORE.settings, state.settings);
      syncSettingsUI();
    });
  }

  const tidyBox = $('#s-liveTidy');
  if (tidyBox) {
    tidyBox.addEventListener('change', (ev) => {
      state.settings.liveTidy = ev.target.checked;
      state.tidyCache = null;
      save(STORE.settings, state.settings);
      if (state.screen === 'write') drawCommitted();
    });
  }

  const track = $('#track');
  if (track) {
    track.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      state.settings.track = b.dataset.track;
      save(STORE.settings, state.settings);
      syncSettingsUI();
    });
  }
}

function wipeAll() {
  if (!confirm('هتمسح كل الصفحات والشارات من الجهاز. متأكد؟')) return;
  Object.values(STORE).forEach((k) => localStorage.removeItem(k));
  state.pages = [];
  state.badges = [];
  state.strokes = [];
  state.texts = [];
  state.settings = { ...DEFAULTS };
  toast('اتمسح كله');
  go('setup');
  renderBadges();
  renderSetup();
}

/* ---------- setup ---------- */

function renderSetup() {
  renderAvatars($('#avatars'), state.settings.avatar);
  const input = $('#name-input');
  if (input) input.value = state.settings.childName || '';
}

function bindSetup() {
  const avatars = $('#avatars');
  if (avatars) {
    avatars.addEventListener('click', (ev) => {
      const b = ev.target.closest('.avatar');
      if (!b) return;
      state.settings.avatar = b.dataset.avatar;
      renderAvatars($('#avatars'), state.settings.avatar);
    });
  }
  const done = $('#setup-done');
  if (done) {
    done.addEventListener('click', () => {
      const name = ($('#name-input').value || '').trim();
      if (!name) {
        toast('اكتب اسمك الأول 🙂');
        $('#name-input').focus();
        return;
      }
      state.settings.childName = name.slice(0, 18);
      save(STORE.settings, state.settings);
      applyIdentity();
      unlock('welcome');
      blip(720);
      go('home');
    });
  }
}

/* ---------- badges, sound, celebration ---------- */

function unlock(id) {
  if (state.badges.includes(id)) return;
  const badge = BADGES.find((b) => b.id === id);
  if (!badge) return;
  state.badges.push(id);
  save(STORE.badges, state.badges);
  renderBadges();
  if (state.screen === 'badges') renderBadgesScreen();
  toast(`شارة جديدة ${badge.emoji} ${badge.title}`);
  blip(880, 0.16);
  sticker(badge.emoji);
}

function renderBadges() {
  const strip = $('#home-badges');
  if (!strip) return;
  strip.innerHTML = '';
  BADGES.forEach((b) => {
    const el = document.createElement('span');
    el.className = 'badge' + (state.badges.includes(b.id) ? ' is-on' : '');
    el.title = b.title;
    el.textContent = b.emoji;
    strip.appendChild(el);
  });
}

function renderBadgesScreen() {
  const list = $('#badges-list');
  if (!list) return;
  list.innerHTML = '';
  BADGES.forEach((b) => {
    const on = state.badges.includes(b.id);
    const item = document.createElement('div');
    item.className = 'badge-item' + (on ? ' is-on' : '');
    item.innerHTML = `<span class="be">${b.emoji}</span><span class="bt">${b.title}<div class="bs">${b.note}</div></span>`;
    list.appendChild(item);
  });
  $('#badges-count').textContent = `${state.badges.length} من ${BADGES.length} شارات`;
}

let audioCtx = null;
function blip(freq = 660, dur = 0.12) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.05;
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.stop(audioCtx.currentTime + dur);
  } catch (err) {
    /* الصوت مش أساسي */
  }
}

function sticker(emoji) {
  const el = document.createElement('div');
  el.className = 'sticker';
  el.textContent = emoji;
  el.style.left = 50 + (Math.random() * 20 - 10) + '%';
  el.style.bottom = '30%';
  el.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
  el.style.setProperty('--rot', (Math.random() * 40 - 20) + 'deg');
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#5f4b7c', '#2f6b4f', '#c98b9a', '#e6c86e', '#7ba7c9'];
  for (let i = 0; i < 22; i++) {
    const bit = document.createElement('i');
    bit.style.left = Math.random() * 100 + '%';
    bit.style.background = colors[i % colors.length];
    bit.style.animationDuration = 1.2 + Math.random() * 0.9 + 's';
    bit.style.animationDelay = Math.random() * 0.25 + 's';
    box.appendChild(bit);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2600);
}

let toastTimer = null;
function toast(text) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

/* ---------- boot ---------- */

function boot() {
  state.settings = { ...DEFAULTS, ...load(STORE.settings, {}) };
  state.pages = load(STORE.pages, []);
  state.badges = load(STORE.badges, []);

  bindSettings();
  bindSetup();
  bindCompare();
  bindVoice();
  syncSettingsUI();
  renderSetup();
  renderBadges();
  applyIdentity();
  setupPad();

  window.addEventListener('resize', () => {
    if (state.screen === 'write') setupPad();
    if (state.screen === 'compare') renderCompare();
  });

  if (!state.settings.childName) go('setup');

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

/* أداة تجربة: تفتح بـ #dev وتخليك تحط خط جاهز للتجربة */
if (location.hash === '#dev') {
  window.khattiDebug = {
    addStroke(points) {
      state.strokes.push({ points });
      drawCommitted();
    },
    clear() {
      state.strokes = [];
      state.texts = [];
      drawCommitted();
    },
    count: () => state.strokes.length,
  };
}

boot();
