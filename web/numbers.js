'use strict';

/* خَطّي — الأرقام، الحركات والمدود، وتمارين إمساك القلم */

(function () {
  const V = window.khattiVoice || { speak: function () {}, cheer: function () {}, notice: function () {} };
  const KEY = 'khatti.numbers';

  const NUMBERS = [
    { n: '١', name: 'واحد', emoji: '🍎' },
    { n: '٢', name: 'اتنين', emoji: '🍌' },
    { n: '٣', name: 'تلاتة', emoji: '🐟' },
    { n: '٤', name: 'أربعة', emoji: '🌸' },
    { n: '٥', name: 'خمسة', emoji: '⭐' },
    { n: '٦', name: 'ستة', emoji: '🐝' },
    { n: '٧', name: 'سبعة', emoji: '🍓' },
    { n: '٨', name: 'تمانية', emoji: '🐞' },
    { n: '٩', name: 'تسعة', emoji: '🎈' },
    { n: '١٠', name: 'عشرة', emoji: '🌼' },
  ];

  const HARAKAT = [
    { label: 'فتحة', mark: 'َ', say: 'فتحة' },
    { label: 'ضمة', mark: 'ُ', say: 'ضمة' },
    { label: 'كسرة', mark: 'ِ', say: 'كسرة' },
    { label: 'سكون', mark: 'ْ', say: 'سكون' },
    { label: 'مد', mark: 'َا', say: 'مد بالألف' },
  ];

  const LETTERS = ['أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'];

  const PENCIL = [
    { id: 'lines', title: 'خطوط واقفة', hint: 'امشي من النقطة لفوق ولتحت على الخط.' },
    { id: 'across', title: 'خطوط نايمة', hint: 'امشي من اليمين للشمال على الخط.' },
    { id: 'circles', title: 'دوائر', hint: 'لف بإيدك حوالين الدايرة.' },
    { id: 'zigzag', title: 'زجزاج', hint: 'امشي مع الزجزاج من ناحية للناحية.' },
  ];

  const store = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      return {
        numbers: Array.isArray(raw.numbers) ? raw.numbers : [],
        pencil: Array.isArray(raw.pencil) ? raw.pencil : [],
      };
    } catch (e) {
      return { numbers: [], pencil: [] };
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  function has(kind, id) {
    return store[kind].indexOf(id) !== -1;
  }

  function add(kind, id) {
    if (has(kind, id)) return false;
    store[kind].push(id);
    save();
    return true;
  }

  const CSS = `
    .nb-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
    .nb-tile { border: 0; border-radius: 18px; background: #fff; font-family: inherit; font-size: 26px; font-weight: 700; color: #5f4b7c; padding: 12px 0 8px; box-shadow: 0 6px 16px rgba(95,75,124,.1); position: relative; cursor: pointer; }
    .nb-tile small { display: block; font-size: 11px; font-weight: 400; color: #9a8fab; }
    .nb-tile.done { background: #e6f1ea; color: #2f6b4f; }
    .nb-tile.done small { color: #2f6b4f; }
    .nb-count { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; font-size: 20px; }
    .hk-row { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 6px; }
    .hk-pick { min-width: 48px; height: 48px; border: 0; border-radius: 14px; background: #fff; font-family: inherit; font-size: 22px; color: #5f4b7c; box-shadow: 0 4px 12px rgba(95,75,124,.1); }
    .hk-pick.is-on { background: #2f6b4f; color: #fff; }
    .hk-cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .hk-card { border: 0; border-radius: 18px; background: #fff; padding: 14px 8px; font-family: inherit; box-shadow: 0 6px 16px rgba(95,75,124,.1); cursor: pointer; }
    .hk-card .big { font-size: 40px; color: #5f4b7c; }
    .hk-card .lbl { display: block; font-size: 12px; color: #9a8fab; margin-top: 4px; }
    .pen-list { display: flex; flex-direction: column; gap: 10px; }
    .pen-card { display: flex; align-items: center; gap: 12px; background: #fff; border: 0; border-radius: 18px; padding: 12px 14px; font-family: inherit; text-align: right; box-shadow: 0 6px 16px rgba(95,75,124,.1); cursor: pointer; }
    .pen-card .pic { font-size: 26px; }
    .pen-card b { display: block; font-size: 17px; color: #5f4b7c; }
    .pen-card span { font-size: 12px; color: #9a8fab; }
    .pen-card.done b { color: #2f6b4f; }
    .pad-wrap { position: relative; background: #fff; border-radius: 22px; box-shadow: 0 6px 16px rgba(95,75,124,.1); overflow: hidden; }
    .pad-wrap canvas { display: block; width: 100%; height: 300px; touch-action: none; }
    #numbers > .mid-btn, #number .mid-btn, #pencil-ex .mid-btn, #pencil > .mid-btn, #harakat > .mid-btn { flex: 0 0 auto; }
  `;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const app = document.querySelector('.app');

  function section(id, title, back) {
    const el = document.createElement('section');
    el.className = 'screen';
    el.id = id;
    el.innerHTML = `
      <header class="bar">
        <button class="round" data-go="${back || 'home'}" aria-label="رجوع">→</button>
        <h2>${title}</h2>
        <span class="bar-spacer"></span>
      </header>`;
    app.appendChild(el);
    return el;
  }

  function goScreen(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), (el) => {
      el.classList.toggle('is-active', el.id === name);
    });
    window.scrollTo(0, 0);
  }

  /* ---------- لوحة التتبع (مشتركة) ---------- */

  function pad(cv, build, onFinish) {
    const rect = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const W = Math.max(1, Math.round(rect.width));
    const H = Math.max(1, Math.round(rect.height));
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const guide = document.createElement('canvas');
    guide.width = W;
    guide.height = H;
    const gctx = guide.getContext('2d');
    const guidePts = build(gctx, W, H) || [];
    ctx.drawImage(guide, 0, 0, W, H);

    const ink = [];
    let drawing = false;
    const pos = (ev) => {
      const r = cv.getBoundingClientRect();
      return [ev.clientX - r.left, ev.clientY - r.top];
    };

    function paint() {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(guide, 0, 0, W, H);
      if (ink.length) {
        ctx.strokeStyle = '#2f6b4f';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ink.forEach((p, i) => {
          if (i === 0) ctx.moveTo(p[0], p[1]);
          else ctx.lineTo(p[0], p[1]);
        });
        ctx.stroke();
      }
    }

    function finish() {
      if (!drawing) return;
      drawing = false;
      if (!guidePts.length || !ink.length) return;
      let hit = 0;
      const tol = 26;
      guidePts.forEach((g) => {
        for (let i = 0; i < ink.length; i += 1) {
          if (Math.abs(ink[i][0] - g[0]) < tol && Math.abs(ink[i][1] - g[1]) < tol) {
            hit += 1;
            return;
          }
        }
      });
      const ratio = hit / guidePts.length;
      if (onFinish(ratio)) paint();
      else {
        ink.length = 0;
        paint();
      }
    }

    cv.onpointerdown = (ev) => {
      ev.preventDefault();
      drawing = true;
      try { cv.setPointerCapture(ev.pointerId); } catch (e) {}
      ink.push(pos(ev));
      paint();
    };
    cv.onpointermove = (ev) => {
      if (!drawing) return;
      ev.preventDefault();
      const p = pos(ev);
      const last = ink[ink.length - 1];
      if (last && Math.abs(last[0] - p[0]) < 2 && Math.abs(last[1] - p[1]) < 2) return;
      ink.push(p);
      paint();
    };
    cv.onpointerup = finish;
    cv.onpointercancel = finish;
    cv.onpointerleave = finish;
  }

  function glyphGuide(gctx, W, H, text) {
    const size = Math.min(H * 0.72, W * 0.66);
    gctx.fillStyle = '#ece7f3';
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    gctx.font = '700 ' + size + 'px "Segoe UI", Tahoma, "Geeza Pro", "Times New Roman", serif';
    gctx.fillText(text, W / 2, H / 2);
    const mask = gctx.getImageData(0, 0, W, H).data;
    const pts = [];
    for (let y = 0; y < H; y += 3) {
      for (let x = 0; x < W; x += 3) {
        if (mask[(y * W + x) * 4 + 3] > 60) pts.push([x, y]);
      }
    }
    return pts;
  }

  /* ---------- الأرقام ---------- */

  if (!document.getElementById('nb-style')) {
    const st = document.createElement('style');
    st.id = 'nb-style';
    st.textContent = '.lt-actions{flex-wrap:wrap}.nb-count span{transition:transform .25s ease, filter .25s ease}.nb-count span.is-counting{transform:scale(1.22);filter:drop-shadow(0 6px 10px rgba(120,95,50,.18))}';
    document.head.appendChild(st);
  }

  const numsSec = section('numbers', 'الأرقام ١–١٠');
  numsSec.innerHTML += `
    <p class="hint">عشرة أرقام. دوس على الرقم تسمع اسمه وتشوف شكله، وبعدين امشي بإيدك عليه.</p>
    <div class="nb-grid" id="nb-grid"></div>
    <button class="mid-btn" data-go="harakat" type="button"><span class="mid-emoji">✳️</span>الحروف بالحركات</button>`;

  const nbGrid = numsSec.querySelector('#nb-grid');

  function renderNumbers() {
    nbGrid.innerHTML = '';
    NUMBERS.forEach((item) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'nb-tile' + (has('numbers', item.n) ? ' done' : '');
      tile.innerHTML = item.n + '<small>' + item.name + '</small>';
      tile.addEventListener('click', () => openNumber(item.n));
      nbGrid.appendChild(tile);
    });
  }

  const numSec = section('number', 'رقم', 'numbers');
  const numBody = document.createElement('div');
  numBody.style.display = 'flex';
  numBody.style.flexDirection = 'column';
  numBody.style.gap = '12px';
  numSec.appendChild(numBody);

  function openNumber(digit) {
    const index = NUMBERS.map((x) => x.n).indexOf(digit);
    const item = NUMBERS[index];
    numSec.querySelector('h2').textContent = 'رقم ' + item.name;
    numBody.innerHTML = `
      <div class="lt-hero">
        <div class="glyph">${item.n}</div>
        <div class="name">${item.name}</div>
        <div class="nb-count" id="nb-count"></div>
      </div>
      <div class="lt-actions">
        <button class="mid-btn" id="nb-say" type="button"><span class="mid-emoji">🔊</span>اسمع</button>
        <button class="mid-btn" id="nb-count-btn" type="button"><span class="mid-emoji">🔢</span>عدّ معايا</button>
      </div>
      <div class="lt-actions">
        <button class="mid-btn" id="nb-trace" type="button"><span class="mid-emoji">✍️</span>امشي على الرقم</button>
      </div>
      <div class="pad-wrap" id="nb-pad" hidden><canvas id="nb-canvas"></canvas></div>
      <p class="trace-done" id="nb-done"></p>
      <div class="lt-actions">
        <button class="mid-btn" data-go="numbers" type="button"><span class="mid-emoji">🔢</span>كل الأرقام</button>
        <button class="mid-btn" id="nb-next" type="button"><span class="mid-emoji">➡️</span>اللي بعده</button>
      </div>`;

    const count = numBody.querySelector('#nb-count');
    for (let i = 0; i < index + 1; i += 1) {
      const span = document.createElement('span');
      span.textContent = item.emoji;
      count.appendChild(span);
    }

    numBody.querySelector('#nb-say').addEventListener('click', () => {
      V.speak('الرقم ' + item.name);
    });

    numBody.querySelector('#nb-count-btn').addEventListener('click', () => {
      const upTo = NUMBERS.slice(0, index + 1);
      upTo.forEach((num, i) => {
        setTimeout(() => {
          if (!numSec.classList.contains('is-active')) return;
          count.children[i] && count.children[i].classList.add('is-counting');
          V.speak(num.name);
        }, i * 950);
      });
    });

    numBody.querySelector('#nb-trace').addEventListener('click', () => {
      const wrap = numBody.querySelector('#nb-pad');
      const cv = numBody.querySelector('#nb-canvas');
      const doneEl = numBody.querySelector('#nb-done');
      wrap.hidden = false;
      doneEl.textContent = '';
      pad(cv, (gctx, W, H) => glyphGuide(gctx, W, H, item.n), (ratio) => {
        if (ratio >= 0.5) {
          const fresh = add('numbers', item.n);
          doneEl.textContent = 'تمام! ده رقم ' + item.name + ' ✓';
          V.cheer(fresh ? 'خلصت رقم ' + item.name : '');
          renderNumbers();
          return true;
        }
        doneEl.textContent = 'قرّب خطك على الرقم وجرّب تاني 💪';
        V.speak('جرّب تاني وخلي خطك على الرقم');
        return false;
      });
    });

    numBody.querySelector('#nb-next').addEventListener('click', () => {
      const next = NUMBERS[index + 1];
      if (!next) {
        V.cheer('خلصت الأرقام كلها');
        goScreen('numbers');
        renderNumbers();
        return;
      }
      openNumber(next.n);
      V.speak('رقم ' + next.name);
    });

    goScreen('number');
  }

  /* ---------- الحركات والمدود ---------- */

  const hkSec = section('harakat', 'الحروف بالحركات');
  hkSec.innerHTML += `
    <p class="hint">اختار حرف، وبعدين دوس على الحركة تسمع الحرف بيها.</p>
    <div class="hk-row" id="hk-letters"></div>
    <div class="hk-cards" id="hk-cards"></div>`;

  const hkLetters = hkSec.querySelector('#hk-letters');
  const hkCards = hkSec.querySelector('#hk-cards');
  let hkLetter = 'ب';

  function renderHarakat() {
    hkLetters.innerHTML = '';
    LETTERS.forEach((ch) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hk-pick' + (ch === hkLetter ? ' is-on' : '');
      b.textContent = ch;
      b.addEventListener('click', () => {
        hkLetter = ch;
        renderHarakat();
        V.speak('حرف ' + ch);
      });
      hkLetters.appendChild(b);
    });

    hkCards.innerHTML = '';
    HARAKAT.forEach((h) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'hk-card';
      card.innerHTML = '<div class="big">' + hkLetter + h.mark + '</div><span class="lbl">' + h.label + '</span>';
      card.addEventListener('click', () => {
        V.speak(hkLetter + h.mark + '، ' + h.say);
      });
      hkCards.appendChild(card);
    });
  }

  /* ---------- تمارين القلم ---------- */

  const penSec = section('pencil', 'تمارين القلم');
  penSec.innerHTML += `
    <p class="hint">تمارين صغيرة تسخّن الإيد قبل الكتابة. مفيش صح وغلط، جرّب براحتك.</p>
    <div class="pen-list" id="pen-list"></div>`;
  const penList = penSec.querySelector('#pen-list');

  function renderPencil() {
    penList.innerHTML = '';
    PENCIL.forEach((ex) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'pen-card' + (has('pencil', ex.id) ? ' done' : '');
      card.innerHTML = '<div class="pic">' + (ex.id === 'circles' ? '⭕' : ex.id === 'zigzag' ? '〰️' : ex.id === 'lines' ? '🖐️' : '↔️') +
        '</div><div><b>' + ex.title + '</b><span>' + ex.hint + '</span></div>';
      card.addEventListener('click', () => openPencil(ex));
      penList.appendChild(card);
    });
  }

  const penExSec = section('pencil-ex', 'تمرين', 'pencil');
  const penExBody = document.createElement('div');
  penExBody.style.display = 'flex';
  penExBody.style.flexDirection = 'column';
  penExBody.style.gap = '12px';
  penExSec.appendChild(penExBody);

  function openPencil(ex) {
    penExSec.querySelector('h2').textContent = ex.title;
    penExBody.innerHTML = `
      <p class="trace-hint">${ex.hint}</p>
      <div class="pad-wrap"><canvas id="pen-canvas"></canvas></div>
      <p class="trace-done" id="pen-done"></p>
      <button class="mid-btn" data-go="pencil" type="button"><span class="mid-emoji">✏️</span>كل التمارين</button>`;
    const cv = penExBody.querySelector('#pen-canvas');
    const doneEl = penExBody.querySelector('#pen-done');
    goScreen('pencil-ex');
    V.speak(ex.hint);

    pad(cv, (gctx, W, H) => pencilGuide(gctx, W, H, ex.id), (ratio) => {
      if (ratio >= 0.55) {
        const fresh = add('pencil', ex.id);
        doneEl.textContent = 'تمام! إيدك اتسخّنت ✓';
        V.cheer(fresh ? '' : '');
        renderPencil();
        return true;
      }
      doneEl.textContent = 'قرّب خطك على الرسمة وجرّب تاني 💪';
      return false;
    });
  }

  function pencilGuide(gctx, W, H, id) {
    const pts = [];
    gctx.strokeStyle = '#ece7f3';
    gctx.lineWidth = 14;
    gctx.setLineDash([10, 10]);
    gctx.beginPath();

    if (id === 'lines' || id === 'across') {
      const xs = [0.22, 0.4, 0.58, 0.76];
      xs.forEach((k) => {
        if (id === 'lines') {
          gctx.moveTo(W * k, H * 0.22);
          gctx.lineTo(W * k, H * 0.78);
          for (let y = H * 0.22; y <= H * 0.78; y += 5) pts.push([W * k, y]);
        } else {
          gctx.moveTo(W * 0.14, H * k);
          gctx.lineTo(W * 0.86, H * k);
          for (let x = W * 0.14; x <= W * 0.86; x += 5) pts.push([x, H * k]);
        }
      });
      gctx.stroke();
    } else if (id === 'circles') {
      const r = Math.min(W, H) * 0.32;
      gctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      gctx.stroke();
      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]);
      }
    } else {
      const steps = 6;
      const x0 = W * 0.14;
      const x1 = W * 0.86;
      const mid = H * 0.5;
      const amp = H * 0.16;
      gctx.moveTo(x0, mid);
      pts.push([x0, mid]);
      for (let i = 0; i < steps; i += 1) {
        const xa = x0 + ((x1 - x0) / steps) * i;
        const xb = x0 + ((x1 - x0) / steps) * (i + 1);
        const ya = i % 2 === 0 ? mid - amp : mid + amp;
        const yb = i % 2 === 0 ? mid + amp : mid - amp;
        gctx.lineTo(xb, yb);
        for (let t = 0; t <= 1; t += 0.1) {
          pts.push([xa + (xb - xa) * t, ya + (yb - ya) * t]);
        }
      }
      gctx.stroke();
    }

    gctx.setLineDash([]);
    gctx.fillStyle = '#2f6b4f';
    if (pts.length) {
      gctx.beginPath();
      gctx.arc(pts[0][0], pts[0][1], 7, 0, Math.PI * 2);
      gctx.fill();
    }
    return pts;
  }

  /* ---------- أزرار الشاشة الرئيسية والتشغيل ---------- */

  const homeRow = document.querySelector('#home .home-row');
  if (homeRow && !homeRow.querySelector('[data-go="numbers"]')) {
    const nums = document.createElement('button');
    nums.className = 'mid-btn';
    nums.dataset.go = 'numbers';
    nums.innerHTML = '<span class="mid-emoji">🔢</span>الأرقام';
    homeRow.insertBefore(nums, homeRow.firstChild);

    const pen = document.createElement('button');
    pen.className = 'mid-btn';
    pen.dataset.go = 'pencil';
    pen.innerHTML = '<span class="mid-emoji">✏️</span>تمارين القلم';
    homeRow.insertBefore(pen, nums.nextSibling);
  }

  document.addEventListener('click', (ev) => {
    const goBtn = ev.target.closest('[data-go]');
    if (!goBtn) return;
    if (goBtn.dataset.go === 'numbers') renderNumbers();
    if (goBtn.dataset.go === 'pencil') renderPencil();
    if (goBtn.dataset.go === 'harakat') renderHarakat();
  });

  renderNumbers();
  renderPencil();
  renderHarakat();
})();
