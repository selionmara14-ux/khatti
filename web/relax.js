'use strict';

/* خَطّي — قسم الاسترخاء: أربع ألعاب هادية، كلها أوفلاين وبلمس */

(function () {
  const CSS = `
  .relax-hub { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .relax-card {
    border: 0; border-radius: 22px; padding: 18px 10px; font-family: inherit; cursor: pointer;
    background: #fff; box-shadow: 0 8px 20px rgba(95,75,124,.12); color: #5f4b7c;
    font-size: 17px; font-weight: 700; display: flex; flex-direction: column; align-items: center; gap: 8px;
  }
  .relax-card span.e { font-size: 34px; }
  .relax-card:active { transform: scale(.97); }
  .relax-stage { flex: 1; position: relative; border-radius: 24px; background: #fffdf8; box-shadow: 0 8px 20px rgba(95,75,124,.12); overflow: hidden; touch-action: none; min-height: 280px; }
  .relax-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .relax-note { text-align: center; color: #7a6c8c; font-size: 15px; margin: 4px 0 0; }
  .breathe-wrap { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
  .breathe-circle {
    width: 120px; height: 120px; border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #e9f4ec, #bfe0cb);
    box-shadow: 0 0 0 12px rgba(47,107,79,.08), 0 10px 30px rgba(47,107,79,.18);
    transition: transform 4s ease-in-out;
  }
  .breathe-label { font-size: 24px; font-weight: 700; color: #2f6b4f; }
  .breathe-count { font-size: 15px; color: #9a8fab; }
  `;

  const HTML = `
  <section class="screen" id="relax">
    <header class="bar">
      <button class="round" id="relax-back" aria-label="رجوع">→</button>
      <h2 id="relax-title">استرخاء</h2>
      <span class="bar-spacer"></span>
    </header>
    <div class="relax-hub" id="relax-hub">
      <button class="relax-card" data-game="breathe"><span class="e">🌬️</span>تنفّس</button>
      <button class="relax-card" data-game="follow"><span class="e">✨</span>تتبع ضوء</button>
      <button class="relax-card" data-game="bubbles"><span class="e">🫧</span>تفقيع</button>
      <button class="relax-card" data-game="trace"><span class="e">✍️</span>تتبع حرف</button>
    </div>
    <div class="relax-stage" id="relax-stage" style="display:none">
      <canvas id="relax-canvas"></canvas>
      <div class="breathe-wrap" id="breathe-wrap" style="display:none">
        <div class="breathe-circle" id="breathe-circle"></div>
        <div class="breathe-label" id="breathe-label">شهيق…</div>
        <div class="breathe-count" id="breathe-count">دورة ١ من ٤</div>
      </div>
    </div>
    <p class="relax-note" id="relax-note">اختار لعبة، وخد وقتك. مفيش درجات ولا منافسة.</p>
  </section>`;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const holder = document.createElement('div');
  holder.innerHTML = HTML;
  const section = holder.firstElementChild;
  document.querySelector('.app').appendChild(section);

  const homeRow = document.querySelector('#home .home-row');
  if (homeRow) {
    const btn = document.createElement('button');
    btn.className = 'mid-btn';
    btn.dataset.go = 'relax';
    btn.innerHTML = '<span class="mid-emoji">🌿</span>استرخاء';
    homeRow.appendChild(btn);
  }

  const stage = section.querySelector('#relax-stage');
  const canvas = section.querySelector('#relax-canvas');
  const ctx = canvas.getContext('2d');
  const hub = section.querySelector('#relax-hub');
  const note = section.querySelector('#relax-note');
  const title = section.querySelector('#relax-title');
  const breatheWrap = section.querySelector('#breathe-wrap');
  const breatheCircle = section.querySelector('#breathe-circle');
  const breatheLabel = section.querySelector('#breathe-label');
  const breatheCount = section.querySelector('#breathe-count');

  let game = null;
  let raf = null;
  let last = 0;

  function fit() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height };
  }

  function blip(freq, dur) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      window.__khattiAudio = window.__khattiAudio || new Ctx();
      const a = window.__khattiAudio;
      const o = a.createOscillator();
      const g = a.createGain();
      o.type = 'sine';
      o.frequency.value = freq;
      g.gain.value = 0.04;
      o.connect(g).connect(a.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + (dur || 0.18));
      o.stop(a.currentTime + (dur || 0.18));
    } catch (err) {
      /* الصوت مش أساسي */
    }
  }

  /* ---------- ١) تنفّس ---------- */
  const breath = { on: false, phase: 0, t: 0, cycle: 1 };
  const PHASES = [
    { name: 'شهيق…', sec: 4, scale: 1.45 },
    { name: 'احبس شوية', sec: 3, scale: 1.45 },
    { name: 'زفير…', sec: 6, scale: 0.85 },
  ];

  function breatheStep(dt) {
    if (!breath.on) return;
    breath.t += dt;
    const ph = PHASES[breath.phase];
    if (breath.t >= ph.sec) {
      breath.t = 0;
      breath.phase += 1;
      if (breath.phase >= PHASES.length) {
        breath.phase = 0;
        breath.cycle += 1;
        if (breath.cycle > 4) {
          breath.on = false;
          breatheLabel.textContent = 'خلصنا 🌿 خد نفس هادي';
          breatheCount.textContent = 'أربع دورات';
          breatheCircle.style.transform = 'scale(1)';
          blip(520, 0.3);
          return;
        }
        blip(600, 0.2);
      }
      const next = PHASES[breath.phase];
      breatheLabel.textContent = next.name;
      breatheCircle.style.transitionDuration = next.sec + 's';
      breatheCircle.style.transform = `scale(${next.scale})`;
      breatheCount.textContent = `دورة ${breath.cycle} من ٤`;
    }
  }

  function startBreathe() {
    breath.on = true;
    breath.phase = 0;
    breath.t = 0;
    breath.cycle = 1;
    breatheWrap.style.display = 'flex';
    canvas.style.display = 'none';
    breatheLabel.textContent = PHASES[0].name;
    breatheCount.textContent = 'دورة ١ من ٤';
    breatheCircle.style.transitionDuration = '4s';
    breatheCircle.style.transform = 'scale(1.45)';
    note.textContent = 'اتبع الدايرة: شهيق، حبس، زفير. أربع دورات وخلاص.';
  }

  /* ---------- ٢) تتبع ضوء ---------- */
  const follow = { t: 0, hold: 0, pointer: null, glow: 0 };

  function followStep(dt, w, h) {
    follow.t += dt;
    const cx = w / 2;
    const cy = h / 2;
    const rx = Math.min(w, 320) * 0.34;
    const ry = Math.min(h, 320) * 0.3;
    const px = cx + Math.cos(follow.t * 0.6) * rx;
    const py = cy + Math.sin(follow.t * 1.2) * ry;
    let near = false;
    if (follow.pointer) {
      near = Math.hypot(follow.pointer.x - px, follow.pointer.y - py) < 46;
    }
    follow.glow += ((near ? 1 : 0) - follow.glow) * Math.min(1, dt * 4);
    if (near) {
      follow.hold += dt;
      if (Math.floor(follow.hold) !== Math.floor(follow.hold - dt)) blip(720, 0.12);
    }

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(95,75,124,.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a * 2) * ry;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const r = 16 + follow.glow * 10;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, r * 2.6);
    grad.addColorStop(0, 'rgba(47,107,79,.95)');
    grad.addColorStop(0.4, 'rgba(47,107,79,.35)');
    grad.addColorStop(1, 'rgba(47,107,79,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r * 2.6, 0, Math.PI * 2);
    ctx.fill();

    if (follow.pointer) {
      ctx.fillStyle = 'rgba(95,75,124,.35)';
      ctx.beginPath();
      ctx.arc(follow.pointer.x, follow.pointer.y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ---------- ٣) تفقيع ---------- */
  const bubbles = { items: [], spawn: 0, popped: 0 };

  function bubblesStep(dt, w, h) {
    bubbles.spawn -= dt;
    if (bubbles.spawn <= 0 && bubbles.items.length < 9) {
      bubbles.spawn = 0.9;
      bubbles.items.push({
        x: 30 + Math.random() * Math.max(10, w - 60),
        y: h + 30,
        r: 22 + Math.random() * 20,
        v: 22 + Math.random() * 26,
        hue: Math.random() < 0.5 ? '#bfe0cb' : '#e9dcf5',
      });
    }
    ctx.clearRect(0, 0, w, h);
    bubbles.items.forEach((b) => {
      b.y -= b.v * dt;
      const grad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 2, b.x, b.y, b.r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, b.hue);
      grad.addColorStop(1, 'rgba(255,255,255,.35)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    bubbles.items = bubbles.items.filter((b) => b.y > -60);
  }

  /* ---------- ٤) تتبع حرف ---------- */
  const LETTERS = ['ب', 'س', 'م', 'ن'];
  const trace = { letter: 0, mask: null, drawn: [], done: false, stars: [] };

  function buildMask(w, h) {
    const off = document.createElement('canvas');
    const size = Math.min(w, h) * 0.62;
    off.width = Math.round(w);
    off.height = Math.round(h);
    const octx = off.getContext('2d');
    octx.fillStyle = '#000';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    octx.font = `700 ${size}px Tajawal, system-ui, sans-serif`;
    octx.fillText(LETTERS[trace.letter], w / 2, h / 2);
    const data = octx.getImageData(0, 0, off.width, off.height).data;
    const points = [];
    const step = 6;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (data[(y * off.width + x) * 4 + 3] > 60) points.push({ x, y });
      }
    }
    trace.mask = points;
  }

  function traceStep(dt, w, h) {
    ctx.clearRect(0, 0, w, h);
    if (!trace.mask) buildMask(w, h);

    ctx.fillStyle = 'rgba(95,75,124,.10)';
    trace.mask.forEach((p) => ctx.fillRect(p.x, p.y, 4, 4));

    ctx.strokeStyle = '#2f6b4f';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    trace.drawn.forEach((stroke) => {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      stroke.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    });

    if (trace.mask.length) {
      let hit = 0;
      const finger = new Set();
      trace.drawn.forEach((s) => s.forEach((p) => finger.add(`${Math.round(p.x / 14)}:${Math.round(p.y / 14)}`)));
      trace.mask.forEach((p) => {
        const k = `${Math.round(p.x / 14)}:${Math.round(p.y / 14)}`;
        if (finger.has(k)) hit += 1;
      });
      const cover = hit / trace.mask.length;
      if (cover > 0.7 && !trace.done) {
        trace.done = true;
        blip(880, 0.3);
        note.textContent = 'برافو! الحرف اتحوّل نجوم ✨';
        for (let i = 0; i < 26; i++) {
          trace.stars.push({ x: w / 2 + (Math.random() - 0.5) * 160, y: h / 2 + (Math.random() - 0.5) * 160, v: 20 + Math.random() * 40, life: 1 });
        }
      }
    }

    trace.stars.forEach((s) => {
      s.life -= dt * 0.6;
      s.y -= s.v * dt;
      if (s.life <= 0) return;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = '#e6c86e';
      ctx.font = '18px system-ui';
      ctx.fillText('★', s.x, s.y);
      ctx.globalAlpha = 1;
    });
    trace.stars = trace.stars.filter((s) => s.life > 0);
  }

  /* ---------- loop ---------- */
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!section.classList.contains('is-active') || !game) {
      last = now;
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const size = { w: canvas.width / (window.devicePixelRatio > 2.5 ? 2.5 : (window.devicePixelRatio || 1)), h: canvas.height / (window.devicePixelRatio > 2.5 ? 2.5 : (window.devicePixelRatio || 1)) };
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (game === 'breathe') breatheStep(dt);
    if (game === 'follow') followStep(dt, w, h);
    if (game === 'bubbles') bubblesStep(dt, w, h);
    if (game === 'trace') traceStep(dt, w, h);
    return size;
  }

  function startGame(name) {
    game = name;
    hub.style.display = 'none';
    stage.style.display = 'block';
    canvas.style.display = 'block';
    breatheWrap.style.display = 'none';
    trace.mask = null;
    trace.drawn = [];
    trace.done = false;
    trace.stars = [];
    bubbles.items = [];
    bubbles.popped = 0;
    follow.hold = 0;
    follow.pointer = null;
    fit();
    const labels = { breathe: 'تنفّس', follow: 'تتبع ضوء', bubbles: 'تفقيع', trace: 'تتبع حرف' };
    title.textContent = labels[name] || 'استرخاء';
    if (name === 'breathe') startBreathe();
    else if (name === 'follow') note.textContent = 'حرّك صباعك مع النور، خليه قريب منك.';
    else if (name === 'bubbles') note.textContent = 'المس الفقاعة تتفقّع. براحتك.';
    else {
      note.textContent = `اتبع حرف «${LETTERS[trace.letter]}» بإيدك.`;
      buildMask(stage.clientWidth, stage.clientHeight);
    }
  }

  function backToHub() {
    game = null;
    hub.style.display = 'grid';
    stage.style.display = 'none';
    breatheWrap.style.display = 'none';
    title.textContent = 'استرخاء';
    note.textContent = 'اختار لعبة، وخد وقتك. مفيش درجات ولا منافسة.';
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  section.addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-game]');
    if (card) {
      startGame(card.dataset.game);
      return;
    }
    if (ev.target.closest('#relax-back')) {
      if (game) backToHub();
      else {
        const homeBtn = document.querySelector('[data-go="home"]');
        if (homeBtn) homeBtn.click();
      }
    }
  });

  stage.addEventListener('pointerdown', (ev) => {
    const r = stage.getBoundingClientRect();
    const p = { x: ev.clientX - r.left, y: ev.clientY - r.top };
    if (game === 'follow') follow.pointer = p;
    if (game === 'bubbles') {
      bubbles.items.forEach((b) => {
        if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + 10) {
          b.y = -999;
          bubbles.popped += 1;
          blip(520 + Math.random() * 240, 0.12);
        }
      });
    }
    if (game === 'trace') {
      trace.drawn.push([p]);
    }
  });

  stage.addEventListener('pointermove', (ev) => {
    const r = stage.getBoundingClientRect();
    const p = { x: ev.clientX - r.left, y: ev.clientY - r.top };
    if (game === 'follow') follow.pointer = p;
    if (game === 'trace' && trace.drawn.length) {
      const stroke = trace.drawn[trace.drawn.length - 1];
      const lastP = stroke[stroke.length - 1];
      if (!lastP || Math.hypot(lastP.x - p.x, lastP.y - p.y) > 3) stroke.push(p);
    }
  });

  window.addEventListener('resize', () => {
    if (game && section.classList.contains('is-active')) {
      fit();
      trace.mask = null;
    }
  });

  raf = requestAnimationFrame(loop);
})();
