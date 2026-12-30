'use strict';

/* خَطّي — تعلّم الحروف: أشكال الحرف، تمرين المشي على الحرف، وكلمات من الحروف */

(function () {
  const V = window.khattiVoice || { speak: function () {}, cheer: function () {}, notice: function () {} };
  const KEY = 'khatti.letters';
  const NO_JOIN = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];

  const LETTERS = [
    { ch: 'أ', name: 'ألف', sound: 'أَ', word: 'أرنب', emoji: '🐰' },
    { ch: 'ب', name: 'باء', sound: 'بَ', word: 'بطة', emoji: '🦆' },
    { ch: 'ت', name: 'تاء', sound: 'تَ', word: 'تفاح', emoji: '🍎' },
    { ch: 'ث', name: 'ثاء', sound: 'ثَ', word: 'ثعلب', emoji: '🦊' },
    { ch: 'ج', name: 'جيم', sound: 'جَ', word: 'جمل', emoji: '🐪' },
    { ch: 'ح', name: 'حاء', sound: 'حَ', word: 'حصان', emoji: '🐴' },
    { ch: 'خ', name: 'خاء', sound: 'خَ', word: 'خروف', emoji: '🐑' },
    { ch: 'د', name: 'دال', sound: 'دَ', word: 'ديك', emoji: '🐓' },
    { ch: 'ذ', name: 'ذال', sound: 'ذَ', word: 'ذئب', emoji: '🐺' },
    { ch: 'ر', name: 'راء', sound: 'رَ', word: 'ريشة', emoji: '🪶' },
    { ch: 'ز', name: 'زاي', sound: 'زَ', word: 'زرافة', emoji: '🦒' },
    { ch: 'س', name: 'سين', sound: 'سَ', word: 'سمكة', emoji: '🐟' },
    { ch: 'ش', name: 'شين', sound: 'شَ', word: 'شمس', emoji: '☀️' },
    { ch: 'ص', name: 'صاد', sound: 'صَ', word: 'صقر', emoji: '🦅' },
    { ch: 'ض', name: 'ضاد', sound: 'ضَ', word: 'ضفدع', emoji: '🐸' },
    { ch: 'ط', name: 'طاء', sound: 'طَ', word: 'طاووس', emoji: '🦚' },
    { ch: 'ظ', name: 'ظاء', sound: 'ظَ', word: 'ظرف', emoji: '✉️' },
    { ch: 'ع', name: 'عين', sound: 'عَ', word: 'عصفور', emoji: '🐦' },
    { ch: 'غ', name: 'غين', sound: 'غَ', word: 'غزال', emoji: '🦌' },
    { ch: 'ف', name: 'فاء', sound: 'فَ', word: 'فيل', emoji: '🐘' },
    { ch: 'ق', name: 'قاف', sound: 'قَ', word: 'قمر', emoji: '🌙' },
    { ch: 'ك', name: 'كاف', sound: 'كَ', word: 'كتاب', emoji: '📖' },
    { ch: 'ل', name: 'لام', sound: 'لَ', word: 'ليمون', emoji: '🍋' },
    { ch: 'م', name: 'ميم', sound: 'مَ', word: 'موز', emoji: '🍌' },
    { ch: 'ن', name: 'نون', sound: 'نَ', word: 'نحلة', emoji: '🐝' },
    { ch: 'ه', name: 'هاء', sound: 'هَ', word: 'هاتف', emoji: '📱' },
    { ch: 'و', name: 'واو', sound: 'وَ', word: 'وردة', emoji: '🌹' },
    { ch: 'ي', name: 'ياء', sound: 'يَ', word: 'يد', emoji: '✋' },
  ];

  const WORDS = [
    { w: 'باب', emoji: '🚪' },
    { w: 'أب', emoji: '👨' },
    { w: 'أم', emoji: '👩' },
    { w: 'يد', emoji: '✋' },
    { w: 'دم', emoji: '🩸' },
    { w: 'سمك', emoji: '🐟' },
    { w: 'قلم', emoji: '✏️' },
    { w: 'ورد', emoji: '🌹' },
    { w: 'شمس', emoji: '☀️' },
    { w: 'قمر', emoji: '🌙' },
    { w: 'نمر', emoji: '🐯' },
  ];

  const store = load();

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      return { learned: Array.isArray(raw.learned) ? raw.learned : [] };
    } catch (e) {
      return { learned: [] };
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  }

  function learned(ch) {
    return store.learned.indexOf(ch) !== -1;
  }

  function markLearned(ch) {
    if (learned(ch)) return false;
    store.learned.push(ch);
    save();
    return true;
  }

  function formsOf(ch) {
    const fin = 'ـ' + ch;
    if (NO_JOIN.indexOf(ch) !== -1) {
      return [['منفصل', ch], ['آخر', fin]];
    }
    return [['منفصل', ch], ['أول', ch + 'ـ'], ['وسط', 'ـ' + ch + 'ـ'], ['آخر', fin]];
  }

  /* ---------- الشكل ---------- */

  const CSS = `
    .lt-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
    .lt-tile {
      position: relative; border: 0; border-radius: 18px; background: #fff; color: #5f4b7c;
      font-family: inherit; font-size: 26px; font-weight: 700; padding: 12px 0 8px;
      box-shadow: 0 6px 16px rgba(95,75,124,.1); cursor: pointer;
    }
    .lt-tile small { display: block; font-size: 11px; font-weight: 400; color: #9a8fab; margin-top: 2px; }
    .lt-tile.done { background: #e6f1ea; color: #2f6b4f; }
    .lt-tile.done small { color: #2f6b4f; }
    .lt-tile .tick { position: absolute; top: 4px; left: 6px; font-size: 12px; }
    .lt-hero { background: #fff; border-radius: 24px; padding: 16px; text-align: center; box-shadow: 0 6px 16px rgba(95,75,124,.1); }
    .lt-hero .glyph { font-size: 84px; line-height: 1.15; color: #5f4b7c; }
    .lt-hero .name { font-size: 20px; font-weight: 700; color: #2f6b4f; }
    .lt-hero .sound { font-size: 15px; color: #9a8fab; margin-top: 2px; }
    .lt-forms { display: flex; gap: 8px; }
    .lt-form { flex: 1; background: #fff; border-radius: 16px; padding: 10px 6px; text-align: center; box-shadow: 0 4px 12px rgba(95,75,124,.08); }
    .lt-form .g { font-size: 26px; color: #5f4b7c; }
    .lt-form .l { display: block; font-size: 11px; color: #9a8fab; margin-top: 2px; }
    .lt-word { display: flex; align-items: center; gap: 12px; background: #fff; border-radius: 20px; padding: 12px 14px; box-shadow: 0 6px 16px rgba(95,75,124,.1); }
    .lt-word .pic { font-size: 40px; }
    .lt-word b { display: block; font-size: 20px; color: #453d52; }
    .lt-word span { font-size: 13px; color: #9a8fab; }
    .lt-actions { display: flex; gap: 10px; }
    .lt-actions button { flex: 1; }
    .trace-wrap { position: relative; background: #fff; border-radius: 22px; box-shadow: 0 6px 16px rgba(95,75,124,.1); overflow: hidden; }
    .trace-wrap canvas { display: block; width: 100%; height: 300px; touch-action: none; }
    .trace-hint { text-align: center; font-size: 15px; color: #6f6580; margin: 0; }
    .trace-done { text-align: center; font-size: 17px; font-weight: 700; color: #2f6b4f; margin: 0; min-height: 24px; }
    .wd-list { display: flex; flex-direction: column; gap: 10px; }
    .wd-card { display: flex; align-items: center; gap: 12px; background: #fff; border-radius: 18px; padding: 12px 14px; border: 0; font-family: inherit; text-align: right; box-shadow: 0 6px 16px rgba(95,75,124,.1); cursor: pointer; }
    .wd-card .pic { font-size: 32px; }
    .wd-card b { font-size: 22px; color: #5f4b7c; }
    .wd-card span { font-size: 12px; color: #9a8fab; display: block; }
    .wd-card.locked { opacity: .55; }
    .wd-slots { display: flex; gap: 8px; justify-content: center; direction: rtl; }
    .wd-slot { width: 52px; height: 56px; border-radius: 14px; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 28px; color: #5f4b7c; box-shadow: inset 0 0 0 2px #e6e0ee; }
    .wd-slot.filled { background: #e6f1ea; box-shadow: inset 0 0 0 2px #b9d6c6; color: #2f6b4f; }
    .wd-tiles { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
    .wd-tile { width: 52px; height: 56px; border: 0; border-radius: 14px; background: #fff; font-family: inherit; font-size: 26px; color: #5f4b7c; box-shadow: 0 4px 12px rgba(95,75,124,.12); cursor: pointer; }
    .wd-tile.used { opacity: .3; }
    .voice-note {
      position: fixed; left: 16px; right: 16px; bottom: 18px; z-index: 80; background: #5f4b7c; color: #fff;
      padding: 12px 16px; border-radius: 16px; font-size: 14px; line-height: 1.6; text-align: center;
      opacity: 0; transform: translateY(12px); transition: opacity .25s, transform .25s; pointer-events: none;
    }
    .voice-note.is-on { opacity: 1; transform: translateY(0); }
    #voice-card .toggle { width: 100%; border: 0; border-radius: 14px; padding: 12px; font-family: inherit; font-weight: 700; font-size: 15px; background: #eee8f4; color: #5f4b7c; }
    #voice-card .toggle.is-on { background: #e6f1ea; color: #2f6b4f; }
    #voice-card .field-label { display: block; margin: 12px 0 8px; font-size: 14px; color: #6f6580; }
    #voice-card .chips { display: flex; gap: 8px; }
    #voice-card .chip { flex: 1; border: 0; border-radius: 12px; padding: 10px; font-family: inherit; font-size: 14px; background: #eee8f4; color: #5f4b7c; }
    #voice-card .chip.is-on { background: #2f6b4f; color: #fff; }
  `;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const app = document.querySelector('.app');

  function section(id, title) {
    const el = document.createElement('section');
    el.className = 'screen';
    el.id = id;
    el.innerHTML = `
      <header class="bar">
        <button class="round" data-go="home" aria-label="رجوع">→</button>
        <h2>${title}</h2>
        <span class="bar-spacer"></span>
      </header>`;
    app.appendChild(el);
    return el;
  }

  /* ---------- زر القسم في الشاشة الرئيسية ---------- */

  const homeRow = document.querySelector('#home .home-row');
  if (homeRow && !document.querySelector('[data-go="letters"]')) {
    const btn = document.createElement('button');
    btn.className = 'mid-btn';
    btn.dataset.go = 'letters';
    btn.innerHTML = '<span class="mid-emoji">🔤</span>تعلّم الحروف';
    homeRow.insertBefore(btn, homeRow.firstChild);
  }

  /* ---------- قائمة الحروف ---------- */

  const listSec = section('letters', 'تعلّم الحروف');
  listSec.innerHTML += `
    <p class="hint">٢٨ حرف بالترتيب. دوس على الحرف تشوف شكله وتسمع اسمه، وبعدين امشي بإيدك عليه.</p>
    <div class="lt-grid" id="lt-grid"></div>
    <button class="mid-btn" data-go="words"><span class="mid-emoji">🧩</span>كلمات من الحروف</button>`;

  const grid = listSec.querySelector('#lt-grid');

  function renderGrid() {
    grid.innerHTML = '';
    LETTERS.forEach((L) => {
      const tile = document.createElement('button');
      tile.className = 'lt-tile' + (learned(L.ch) ? ' done' : '');
      tile.dataset.letter = L.ch;
      tile.innerHTML = '<span class="tick">' + (learned(L.ch) ? '✓' : '') + '</span>' + L.ch + '<small>' + L.name + '</small>';
      grid.appendChild(tile);
    });
  }

  /* ---------- صفحة الحرف ---------- */

  const letterSec = section('letter', 'حرف');
  const letterHead = letterSec.querySelector('.bar');
  letterHead.innerHTML = `
    <button class="round" data-go="letters" aria-label="رجوع">→</button>
    <h2 id="lt-title">حرف</h2>
    <span class="bar-spacer"></span>`;

  const letterBox = document.createElement('div');
  letterBox.style.display = 'flex';
  letterBox.style.flexDirection = 'column';
  letterBox.style.gap = '12px';
  letterSec.appendChild(letterBox);

  let current = 0;
  let trace = null;

  function letterHtml(L) {
    const forms = formsOf(L.ch)
      .map((f) => '<div class="lt-form"><div class="g">' + f[1] + '</div><span class="l">' + f[0] + '</span></div>')
      .join('');
    return `
      <div class="lt-hero">
        <div class="glyph">${L.ch}</div>
        <div class="name">${L.name}</div>
        <div class="sound">صوتها: ${L.sound} — زي ${L.word} ${L.emoji}</div>
      </div>
      <div class="lt-forms">${forms}</div>
      <div class="lt-word">
        <div class="pic">${L.emoji}</div>
        <div><b>${L.word}</b><span>كلمة تبدأ بحرف ${L.name}</span></div>
      </div>
      <div class="lt-actions">
        <button class="mid-btn" id="lt-say" type="button"><span class="mid-emoji">🔊</span>اسمع الحرف</button>
        <button class="mid-btn" id="lt-trace-btn" type="button"><span class="mid-emoji">✍️</span>امشي على الحرف</button>
      </div>
      <div class="trace-wrap" id="lt-trace" hidden><canvas id="lt-canvas"></canvas></div>
      <p class="trace-hint" id="lt-hint">دوس «امشي على الحرف» وارسم الحرف بإيدك فوق الرسمة.</p>
      <p class="trace-done" id="lt-done"></p>
      <div class="lt-actions">
        <button class="mid-btn" data-go="letters" type="button"><span class="mid-emoji">🔤</span>كل الحروف</button>
        <button class="mid-btn" id="lt-next" type="button"><span class="mid-emoji">➡️</span>الحرف اللي بعده</button>
      </div>`;
  }

  function openLetter(index) {
    current = Math.max(0, Math.min(LETTERS.length - 1, index));
    const L = LETTERS[current];
    letterSec.querySelector('#lt-title').textContent = 'حرف ' + L.name;
    letterBox.innerHTML = letterHtml(L);
    trace = null;
    bindLetter(L);
  }

  function bindLetter(L) {
    const sayBtn = letterBox.querySelector('#lt-say');
    const traceBtn = letterBox.querySelector('#lt-trace-btn');
    const nextBtn = letterBox.querySelector('#lt-next');

    sayBtn.addEventListener('click', () => {
      V.speak(L.name + '، صوتها ' + L.sound + '، زي ' + L.word);
    });

    traceBtn.addEventListener('click', () => {
      startTrace(L);
    });

    nextBtn.addEventListener('click', () => {
      if (current + 1 >= LETTERS.length) {
        V.cheer('خلصت كل الحروف');
        goScreen('letters');
        return;
      }
      openLetter(current + 1);
      V.speak('حرف ' + LETTERS[current].name);
    });
  }

  /* ---------- تمرين المشي على الحرف ---------- */

  function startTrace(L) {
    const wrap = letterBox.querySelector('#lt-trace');
    const cv = letterBox.querySelector('#lt-canvas');
    const hint = letterBox.querySelector('#lt-hint');
    const doneEl = letterBox.querySelector('#lt-done');
    wrap.hidden = false;
    hint.textContent = 'امشي بإيدك على الحرف كله. لو خرجت عن الرسمة مش مشكلة، كمّل.';
    doneEl.textContent = '';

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

    const size = Math.min(H * 0.72, W * 0.66);
    const guide = document.createElement('canvas');
    guide.width = W;
    guide.height = H;
    const gctx = guide.getContext('2d');
    gctx.fillStyle = '#ece7f3';
    gctx.textAlign = 'center';
    gctx.textBaseline = 'middle';
    gctx.font = '700 ' + size + 'px "Segoe UI", Tahoma, "Geeza Pro", "Times New Roman", serif';
    gctx.fillText(L.ch, W / 2, H / 2);
    ctx.drawImage(guide, 0, 0, W, H);

    const mask = gctx.getImageData(0, 0, W, H).data;
    const guidePts = [];
    for (let y = 0; y < H; y += 3) {
      for (let x = 0; x < W; x += 3) {
        if (mask[(y * W + x) * 4 + 3] > 60) guidePts.push([x, y]);
      }
    }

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
      if (ratio >= 0.5) {
        const fresh = markLearned(L.ch);
        doneEl.textContent = 'تمام! مشيت على حرف ' + L.name + ' ✓';
        hint.textContent = 'تقدر تكمّل للحرف اللي بعده.';
        V.cheer(fresh ? 'خلصت حرف ' + L.name : '');
        renderGrid();
      } else {
        doneEl.textContent = 'قرّب خطك على الحرف وجرّب تاني 💪';
        V.speak('جرّب تاني وخلي خطك على الحرف');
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

  /* ---------- كلمات ---------- */

  const wordsSec = section('words', 'كلمات من الحروف');
  const wordsBody = document.createElement('div');
  wordsBody.style.display = 'flex';
  wordsBody.style.flexDirection = 'column';
  wordsBody.style.gap = '12px';
  wordsSec.appendChild(wordsBody);

  function renderWords() {
    wordsBody.innerHTML = '<p class="hint">كلمات صغيرة تتكتب من الحروف اللي اتعلمتها. دوس على الكلمة وجمّع حروفها.</p><div class="wd-list" id="wd-list"></div>';
    const list = wordsBody.querySelector('#wd-list');
    WORDS.forEach((item) => {
      const letters = item.w.split('');
      const ready = letters.every((ch) => learned(ch));
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'wd-card' + (ready ? '' : ' locked');
      card.innerHTML = '<div class="pic">' + item.emoji + '</div><div><b>' + item.w + '</b><span>' +
        (ready ? 'جاهزة — جمّع حروفها' : 'اتعلم حروفها الأول: ' + letters.join(' ')) + '</span></div>';
      card.addEventListener('click', () => {
        if (!ready) {
          V.speak('اتعلم حروف الكلمة الأول، وبعدين نكتبها');
          return;
        }
        openWord(item);
      });
      list.appendChild(card);
    });
  }

  function openWord(item) {
    const letters = item.w.split('');
    const tiles = letters.map((ch) => ch).sort(() => Math.random() - 0.5);
    let pos = 0;
    wordsBody.innerHTML = `
      <div class="lt-word"><div class="pic">${item.emoji}</div><div><b>${item.w}</b><span>جمّع حروف الكلمة بالترتيب</span></div></div>
      <div class="wd-slots" id="wd-slots"></div>
      <div class="wd-tiles" id="wd-tiles"></div>
      <p class="trace-done" id="wd-done"></p>
      <button class="mid-btn" id="wd-back" type="button"><span class="mid-emoji">🔤</span>كل الكلمات</button>`;
    const slots = wordsBody.querySelector('#wd-slots');
    const tileBox = wordsBody.querySelector('#wd-tiles');
    const doneEl = wordsBody.querySelector('#wd-done');

    letters.forEach(() => {
      const s = document.createElement('div');
      s.className = 'wd-slot';
      slots.appendChild(s);
    });

    V.speak(item.w);

    tiles.forEach((ch) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wd-tile';
      b.textContent = ch;
      b.addEventListener('click', () => {
        if (b.classList.contains('used')) return;
        if (ch === letters[pos]) {
          const slot = slots.children[pos];
          slot.textContent = ch;
          slot.classList.add('filled');
          b.classList.add('used');
          pos += 1;
          V.speak(ch);
          if (pos === letters.length) {
            doneEl.textContent = 'تمام! كتبت ' + item.w + ' ✓';
            V.cheer('خلصت كلمة ' + item.w);
          }
        } else {
          V.speak('الحرف اللي بعده ' + letters[pos]);
        }
      });
      tileBox.appendChild(b);
    });

    wordsBody.querySelector('#wd-back').addEventListener('click', () => {
      renderWords();
      V.speak('كل الكلمات');
    });
  }

  /* ---------- التشغيل ---------- */

  function goScreen(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), (el) => {
      el.classList.toggle('is-active', el.id === name);
    });
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', (ev) => {
    const tile = ev.target.closest('[data-letter]');
    if (tile) {
      const index = LETTERS.map((L) => L.ch).indexOf(tile.dataset.letter);
      if (index >= 0) {
        openLetter(index);
        goScreen('letter');
      }
      return;
    }
    const goBtn = ev.target.closest('[data-go]');
    if (!goBtn) return;
    const target = goBtn.dataset.go;
    if (target === 'letters') renderGrid();
    if (target === 'words') renderWords();
  });

  renderGrid();
  renderWords();
})();
