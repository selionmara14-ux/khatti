'use strict';

/* خَطّي — تعلّم الحروف: صفحة كاملة لكل حرف بالترتيب من الألف للياء */

(function () {
  const V = window.khattiVoice || { speak: function () {}, cheer: function () {}, notice: function () {} };
  const KEY = 'khatti.letters';
  const NO_JOIN = ['ا', 'أ', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و'];

  /* كيف تُنطق الأسماء والكلمات: الشكل المشكول للنطق فقط، والعرض يفضل زي ما هو */
  const SAY_NAME = {
    'ألف': 'أَلِف', 'باء': 'بَاء', 'تاء': 'تَاء', 'ثاء': 'ثَاء', 'جيم': 'جِيم',
    'حاء': 'حَاء', 'خاء': 'خَاء', 'دال': 'دَال', 'ذال': 'ذَال', 'راء': 'رَاء',
    'زاي': 'زَاي', 'سين': 'سِين', 'شين': 'شِين', 'صاد': 'صَاد', 'ضاد': 'ضَاد',
    'طاء': 'طَاء', 'ظاء': 'ظَاء', 'عين': 'عَيْن', 'غين': 'غَيْن', 'فاء': 'فَاء',
    'قاف': 'قَاف', 'كاف': 'كَاف', 'لام': 'لَام', 'ميم': 'مِيم', 'نون': 'نُون',
    'هاء': 'هَاء', 'واو': 'وَاو', 'ياء': 'يَاء'
  };

  const SAY_WORD = {
    'ثعلب': 'ثَعْلَب', 'ثوم': 'ثُوم', 'ثور': 'ثَوْر',
    'ذئب': 'ذِئْب', 'ذرة': 'ذُرَّة', 'ذهب': 'ذَهَب',
    'ضفدع': 'ضِفْدَع', 'ضرس': 'ضِرْس', 'ضوء': 'ضَوْء',
    'ظرف': 'ظَرْف', 'ظبي': 'ظَبْي', 'ظفر': 'ظُفْر',
    'عين': 'عَيْن', 'عنب': 'عِنَب', 'عصفور': 'عُصْفُور',
    'غزال': 'غَزَال', 'غيمة': 'غَيْمَة', 'غيتار': 'غِيتَار',
    'قمر': 'قَمَر', 'قلم': 'قَلَم', 'قطة': 'قِطَّة',
    'أذن': 'أُذُن', 'لؤلؤة': 'لُؤْلُؤَة', 'ياسمين': 'يَاسَمِين', 'برتقال': 'بُرْتُقَال'
  };

  function sayName(L) { return SAY_NAME[L.name] || L.name; }
  function sayWord(w) { return SAY_WORD[w] || w; }


  const LETTERS = [
    { ch: 'أ', name: 'ألف', sound: 'أَ', words: [['أرنب', '🐰'], ['أسد', '🦁'], ['أذن', '👂']] },
    { ch: 'ب', name: 'باء', sound: 'بَ', words: [['بطة', '🦆'], ['بيت', '🏠'], ['برتقال', '🍊']] },
    { ch: 'ت', name: 'تاء', sound: 'تَ', words: [['تفاح', '🍎'], ['تمساح', '🐊'], ['توت', '🫐']] },
    { ch: 'ث', name: 'ثاء', sound: 'ثَ', words: [['ثعلب', '🦊'], ['ثوم', '🧄'], ['ثور', '🐂']] },
    { ch: 'ج', name: 'جيم', sound: 'جَ', words: [['جمل', '🐪'], ['جزر', '🥕'], ['جبل', '⛰️']] },
    { ch: 'ح', name: 'حاء', sound: 'حَ', words: [['حصان', '🐴'], ['حوت', '🐳'], ['حذاء', '👟']] },
    { ch: 'خ', name: 'خاء', sound: 'خَ', words: [['خروف', '🐑'], ['خيار', '🥒'], ['خبز', '🍞']] },
    { ch: 'د', name: 'دال', sound: 'دَ', words: [['ديك', '🐓'], ['دب', '🐻'], ['دلو', '🪣']] },
    { ch: 'ذ', name: 'ذال', sound: 'ذَ', words: [['ذئب', '🐺'], ['ذرة', '🌽'], ['ذهب', '🪙']] },
    { ch: 'ر', name: 'راء', sound: 'رَ', words: [['ريشة', '🪶'], ['روبوت', '🤖'], ['رقم', '🔢']] },
    { ch: 'ز', name: 'زاي', sound: 'زَ', words: [['زرافة', '🦒'], ['زهرة', '🌸'], ['زيتون', '🫒']] },
    { ch: 'س', name: 'سين', sound: 'سَ', words: [['سمكة', '🐟'], ['ساعة', '⌚'], ['سيارة', '🚗']] },
    { ch: 'ش', name: 'شين', sound: 'شَ', words: [['شمس', '☀️'], ['شجرة', '🌳'], ['شمعة', '🕯️']] },
    { ch: 'ص', name: 'صاد', sound: 'صَ', words: [['صقر', '🦅'], ['صندوق', '📦'], ['صاروخ', '🚀']] },
    { ch: 'ض', name: 'ضاد', sound: 'ضَ', words: [['ضفدع', '🐸'], ['ضرس', '🦷'], ['ضوء', '💡']] },
    { ch: 'ط', name: 'طاء', sound: 'طَ', words: [['طاووس', '🦚'], ['طماطم', '🍅'], ['طيارة', '✈️']] },
    { ch: 'ظ', name: 'ظاء', sound: 'ظَ', words: [['ظرف', '✉️'], ['ظبي', '🦌'], ['ظفر', '💅']] },
    { ch: 'ع', name: 'عين', sound: 'عَ', words: [['عصفور', '🐦'], ['عنب', '🍇'], ['عين', '👁️']] },
    { ch: 'غ', name: 'غين', sound: 'غَ', words: [['غزال', '🦌'], ['غيمة', '☁️'], ['غيتار', '🎸']] },
    { ch: 'ف', name: 'فاء', sound: 'فَ', words: [['فيل', '🐘'], ['فراولة', '🍓'], ['فانوس', '🏮']] },
    { ch: 'ق', name: 'قاف', sound: 'قَ', words: [['قمر', '🌙'], ['قلم', '✏️'], ['قطة', '🐱']] },
    { ch: 'ك', name: 'كاف', sound: 'كَ', words: [['كتاب', '📖'], ['كرة', '⚽'], ['كوب', '🥤']] },
    { ch: 'ل', name: 'لام', sound: 'لَ', words: [['ليمون', '🍋'], ['لؤلؤة', '🦪'], ['لعبة', '🧸']] },
    { ch: 'م', name: 'ميم', sound: 'مَ', words: [['موز', '🍌'], ['مفتاح', '🔑'], ['مظلة', '☂️']] },
    { ch: 'ن', name: 'نون', sound: 'نَ', words: [['نحلة', '🐝'], ['نجمة', '⭐'], ['نظارة', '👓']] },
    { ch: 'ه', name: 'هاء', sound: 'هَ', words: [['هاتف', '📱'], ['هدية', '🎁'], ['هلال', '🌙']] },
    { ch: 'و', name: 'واو', sound: 'وَ', words: [['وردة', '🌹'], ['ولد', '👦'], ['وسادة', '🛏️']] },
    { ch: 'ي', name: 'ياء', sound: 'يَ', words: [['يد', '✋'], ['ياسمين', '🌼'], ['يمامة', '🕊️']] },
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
      return {
        learned: Array.isArray(raw.learned) ? raw.learned : [],
        at: typeof raw.at === 'number' ? raw.at : 0,
      };
    } catch (e) {
      return { learned: [], at: 0 };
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

  const CSS = `
    .lt-hero { background: #fff; border-radius: 24px; padding: 14px; text-align: center; box-shadow: 0 6px 16px rgba(95,75,124,.1); }
    .lt-hero .glyph { font-size: 76px; line-height: 1.15; color: #5f4b7c; }
    .lt-hero .name { font-size: 19px; font-weight: 700; color: #2f6b4f; }
    .lt-hero .sound { font-size: 14px; color: #9a8fab; margin-top: 2px; }
    .lt-forms { display: flex; gap: 8px; }
    .lt-form { flex: 1; background: #fff; border-radius: 16px; padding: 8px 4px; text-align: center; box-shadow: 0 4px 12px rgba(95,75,124,.08); }
    .lt-form .g { font-size: 24px; color: #5f4b7c; }
    .lt-form .l { display: block; font-size: 11px; color: #9a8fab; margin-top: 2px; }
    .lt-words { display: flex; gap: 8px; }
    .lt-word { flex: 1; border: 0; background: #fff; border-radius: 16px; padding: 10px 4px; font-family: inherit; text-align: center; box-shadow: 0 4px 12px rgba(95,75,124,.08); cursor: pointer; }
    .lt-word .pic { font-size: 26px; display: block; }
    .lt-word b { display: block; font-size: 14px; color: #453d52; margin-top: 4px; }
    .lt-actions { display: flex; gap: 10px; }
    .lt-actions button { flex: 1; }
    .trace-wrap { background: #fff; border-radius: 22px; box-shadow: 0 6px 16px rgba(95,75,124,.1); overflow: hidden; }
    .trace-wrap canvas { display: block; width: 100%; height: 270px; touch-action: none; }
    .trace-hint { text-align: center; font-size: 14px; color: #6f6580; margin: 0; }
    .trace-done { text-align: center; font-size: 16px; font-weight: 700; color: #2f6b4f; margin: 0; min-height: 22px; }
    .lt-step { text-align: center; font-size: 12px; color: #9a8fab; margin: 0; }
    #letters > .mid-btn, #letters .lt-actions .mid-btn { flex: 0 0 auto; }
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

  /* ---------- زر القسم في الشاشة الرئيسية ---------- */

  const homeRow = document.querySelector('#home .home-row');
  if (homeRow && !homeRow.querySelector('[data-go="letters"]')) {
    const btn = document.createElement('button');
    btn.className = 'mid-btn';
    btn.dataset.go = 'letters';
    btn.innerHTML = '<span class="mid-emoji">🔤</span>تعلّم الحروف';
    homeRow.insertBefore(btn, homeRow.firstChild);
  }

  /* ---------- صفحة الحرف ---------- */

  const letterSec = section('letters', 'حرف');
  let index = Math.max(0, Math.min(LETTERS.length - 1, store.at || 0));

  function letterHtml(L, i) {
    const forms = formsOf(L.ch)
      .map((f) => '<div class="lt-form"><div class="g">' + f[1] + '</div><span class="l">' + f[0] + '</span></div>')
      .join('');
    const words = L.words
      .map((w) => '<button class="lt-word" type="button" data-word="' + w[0] + '"><span class="pic">' + w[1] + '</span><b>' + w[0] + '</b></button>')
      .join('');
    return `
      <p class="lt-step">حرف ${i + 1} من ${LETTERS.length}</p>
      <div class="lt-hero">
        <div class="glyph">${L.ch}</div>
        <div class="name">${L.name}</div>
        <div class="sound">صوتها: ${L.sound}</div>
      </div>
      <div class="lt-forms">${forms}</div>
      <div class="lt-words">${words}</div>
      <div class="lt-actions">
        <button class="mid-btn" id="lt-say" type="button"><span class="mid-emoji">🔊</span>اسمع الحرف</button>
        <button class="mid-btn" id="lt-trace-btn" type="button"><span class="mid-emoji">✍️</span>امشي على الحرف</button>
      </div>
      <div class="trace-wrap" id="lt-trace" hidden><canvas id="lt-canvas"></canvas></div>
      <p class="trace-hint" id="lt-hint">دوس «امشي على الحرف» وارسم الحرف بإيدك فوق الرسمة.</p>
      <p class="trace-done" id="lt-done"></p>
      <div class="lt-actions">
        <button class="mid-btn" data-go="words" type="button"><span class="mid-emoji">🧩</span>كلمات</button>
        <button class="mid-btn" id="lt-next" type="button"><span class="mid-emoji">➡️</span>الحرف اللي بعده</button>
      </div>`;
  }

  function openAt(i, announce) {
    index = Math.max(0, Math.min(LETTERS.length - 1, i));
    const L = LETTERS[index];
    store.at = index;
    save();
    letterSec.querySelector('h2').textContent = 'حرف ' + L.name;
    const body = letterSec.querySelector('#lt-body');
    body.innerHTML = letterHtml(L, index);

    body.querySelector('#lt-say').addEventListener('click', () => {
      V.speak(sayName(L) + '، صوتها ' + L.sound + '، زي ' + sayWord(L.words[0][0]));
    });

    body.querySelectorAll('[data-word]').forEach((btn) => {
      btn.addEventListener('click', () => {
        V.speak(sayWord(btn.dataset.word));
      });
    });

    body.querySelector('#lt-trace-btn').addEventListener('click', () => startTrace(L));

    body.querySelector('#lt-next').addEventListener('click', () => {
      if (index + 1 >= LETTERS.length) {
        V.cheer('خلصت الحروف كلها');
        return;
      }
      openAt(index + 1, true);
    });

    if (announce) {
      setTimeout(() => {
        V.speak('حرف ' + sayName(L) + '، ' + L.sound + '، زي ' + sayWord(L.words[0][0]));
      }, 280);
    }
  }

  const letterBody = document.createElement('div');
  letterBody.id = 'lt-body';
  letterBody.style.display = 'flex';
  letterBody.style.flexDirection = 'column';
  letterBody.style.gap = '10px';
  letterSec.appendChild(letterBody);

  /* ---------- تمرين المشي على الحرف ---------- */

  function startTrace(L) {
    const wrap = letterSec.querySelector('#lt-trace');
    const cv = letterSec.querySelector('#lt-canvas');
    const hint = letterSec.querySelector('#lt-hint');
    const doneEl = letterSec.querySelector('#lt-done');
    wrap.hidden = false;
    hint.textContent = 'امشي بإيدك على الحرف كله. لو خرجت عن الرسمة مش مشكلة، كمّل.';
    doneEl.textContent = '';
    V.speak('امشي بإيدك على حرف ' + sayName(L));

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
        hint.textContent = 'دوس «الحرف اللي بعده» وتكمّل.';
        V.cheer(fresh ? 'خلصت حرف ' + L.name : '');
        return true;
      }
      doneEl.textContent = 'قرّب خطك على الحرف وجرّب تاني 💪';
      V.speak('جرّب تاني وخلي خطك على الحرف');
      ink.length = 0;
      paint();
      return false;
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
    const tiles = letters.slice().sort(() => Math.random() - 0.5);
    let pos = 0;
    wordsBody.innerHTML = `
      <div class="lt-word" style="display:flex;align-items:center;gap:12px;text-align:right;padding:12px 14px;">
        <span class="pic">${item.emoji}</span>
        <span><b>${item.w}</b><span>جمّع حروف الكلمة بالترتيب</span></span>
      </div>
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

    V.speak(sayWord(item.w));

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

  document.addEventListener('click', (ev) => {
    const goBtn = ev.target.closest('[data-go]');
    if (!goBtn) return;
    if (goBtn.dataset.go === 'letters') openAt(store.at || 0, true);
    if (goBtn.dataset.go === 'words') renderWords();
  });

  renderWords();
  openAt(store.at || 0, false);

  window.khattiLetters = {
    openAt: function (i) { openAt(i, true); },
    current: function () { return index; },
    total: LETTERS.length,
    learned: function () { return store.learned.slice(); },
  };
})();
