'use strict';

/* خَطّي — قصة تفاعلية، وضع الأهل، تذكير التمرين، وتهدئة قبل النوم */

(function () {
  const V = window.khattiVoice || { speak: function () {}, cheer: function () {}, notice: function () {} };
  const PRACTICE_KEY = 'khatti.practice';
  const REMIND_KEY = 'khatti.remind';

  const STORY = [
    { pic: '🌙', text: 'نور بنت صغيرة بتحب تبص للسما قبل ما تنام.' },
    { pic: '⭐', text: 'في ليلة لقيت نجمة صغيرة بتنوّر خفيف أوي.' },
    { pic: '🕊️', text: 'النجمة قالت: أنا تعبانة، ممكن تساعديني؟' },
    { pic: '✋', text: 'نور مدت إيدها وشالت الغيوم واحدة واحدة.' },
    { pic: '🌟', text: 'النجمة نوّرت تاني وقالت: إيدك حلوة زي قلبك. ونور نامت مبسوطة.' },
  ];

  const BADGES = {
    welcome: ['🎈', 'أول خطوة'],
    first_page: ['🎉', 'أول صفحة'],
    three_pages: ['🌟', '٣ صفحات'],
    seven_pages: ['🏅', '٧ صفحات'],
    ten_strokes: ['✍️', '١٠ خطوط'],
    pen: ['🖊️', 'كتبت بقلم'],
    voice: ['🎤', 'كتبت بصوتك'],
    compare: ['👀', 'قبل وبعد'],
    filter: ['🎚️', 'ظبّط الفلتر'],
    book_pdf: ['📚', 'كتابك PDF'],
  };

  const CALM = [
    { id: 'breath', pic: '🫧', title: 'تنفّس مع الدايرة', hint: 'خد نفس عميق واتنفس مع الدايرة.' },
    { id: 'stars', pic: '✨', title: 'عد النجوم', hint: 'دوس على النجوم واحدة واحدة.' },
    { id: 'whisper', pic: '🌛', title: 'همسة قبل النوم', hint: 'كلام لطيف تقوله لنفسك.' },
  ];

  const WHISPERS = [
    'أنا مبسوط إني جرّبت النهاردة',
    'إيدي بتقوى كل يوم',
    'أنا شاطر، ومش لازم أكون كامل',
    'أنا آمن وهنام مرتاح',
    'بكرة يوم جديد وأنا هجرّب تاني',
  ];

  const CSS = `
    .st-stage { background: #fff; border-radius: 26px; padding: 22px 16px; text-align: center; box-shadow: 0 6px 16px rgba(95,75,124,.1); }
    .st-stage .pic { font-size: 74px; line-height: 1.2; }
    .st-stage p { margin: 10px 4px 0; font-size: 18px; line-height: 1.8; color: #453d52; }
    .st-dots { display: flex; gap: 6px; justify-content: center; }
    .st-dots span { width: 8px; height: 8px; border-radius: 50%; background: #e6e0ee; }
    .st-dots span.is-on { background: #2f6b4f; }
    .pm-card { background: #fff; border-radius: 20px; padding: 14px 16px; box-shadow: 0 6px 16px rgba(95,75,124,.1); }
    .pm-card b { display: block; font-size: 16px; color: #5f4b7c; margin-bottom: 6px; }
    .pm-card .val { font-size: 22px; font-weight: 700; color: #2f6b4f; }
    .pm-card .sub { font-size: 13px; color: #9a8fab; }
    .pm-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
    .pm-badge { background: #f6f1e7; border-radius: 14px; padding: 8px 10px; font-size: 13px; color: #5f4b7c; }
    .pm-badge.off { opacity: .35; }
    .calm-list { display: flex; flex-direction: column; gap: 10px; }
    .calm-card { display: flex; align-items: center; gap: 12px; background: #fff; border: 0; border-radius: 18px; padding: 14px; font-family: inherit; text-align: right; box-shadow: 0 6px 16px rgba(95,75,124,.1); cursor: pointer; }
    .calm-card .pic { font-size: 30px; }
    .calm-card b { display: block; font-size: 17px; color: #5f4b7c; }
    .calm-card span { font-size: 12px; color: #9a8fab; }
    .breath-circle { width: 160px; height: 160px; border-radius: 50%; margin: 24px auto; background: #e6f1ea; transition: transform 4s ease-in-out, background 4s ease-in-out; }
    .breath-circle.is-in { transform: scale(1.25); background: #cfe6d8; }
    .star-tap { font-size: 34px; background: none; border: 0; cursor: pointer; opacity: .35; transition: opacity .2s, transform .2s; }
    .star-tap.is-on { opacity: 1; transform: scale(1.15); }
    .remind-banner { background: #5f4b7c; color: #fff; border-radius: 18px; padding: 12px 14px; font-size: 14px; line-height: 1.7; margin-top: 10px; }
    #remind-card .row { display: flex; align-items: center; gap: 10px; margin-top: 10px; }
    #remind-card select { flex: 1; font-family: inherit; font-size: 15px; padding: 10px; border-radius: 12px; border: 1px solid #e6e0ee; background: #fff; color: #453d52; }
    #story > .mid-btn, #calm-act .mid-btn { flex: 0 0 auto; }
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

  function readJSON(key, fallback) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      return raw == null ? fallback : raw;
    } catch (e) {
      return fallback;
    }
  }

  /* ---------- أيام التمرين ---------- */

  function today() {
    const d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function markPracticeDay() {
    const days = readJSON(PRACTICE_KEY, []);
    const list = Array.isArray(days) ? days : [];
    if (list.indexOf(today()) === -1) {
      list.push(today());
      try { localStorage.setItem(PRACTICE_KEY, JSON.stringify(list)); } catch (e) {}
    }
  }

  /* ---------- القصة ---------- */

  const storySec = section('story', 'قصة النجمة');
  storySec.innerHTML += `
    <div class="st-stage" id="st-stage"></div>
    <div class="st-dots" id="st-dots"></div>
    <div class="lt-actions">
      <button class="mid-btn" id="st-say" type="button"><span class="mid-emoji">🔊</span>اسمع الصفحة</button>
      <button class="mid-btn" id="st-next" type="button"><span class="mid-emoji">➡️</span>يلا نكمّل</button>
    </div>
    <button class="mid-btn" data-go="home" type="button"><span class="mid-emoji">🏠</span>الشاشة الرئيسية</button>`;

  const stStage = storySec.querySelector('#st-stage');
  const stDots = storySec.querySelector('#st-dots');
  let stPage = 0;

  function renderStory() {
    const page = STORY[stPage];
    stStage.innerHTML = '<div class="pic">' + page.pic + '</div><p>' + page.text + '</p>';
    stDots.innerHTML = '';
    STORY.forEach((x, i) => {
      const dot = document.createElement('span');
      if (i <= stPage) dot.className = 'is-on';
      stDots.appendChild(dot);
    });
    V.speak(page.text);
  }

  storySec.querySelector('#st-say').addEventListener('click', () => {
    V.speak(STORY[stPage].text);
  });

  storySec.querySelector('#st-next').addEventListener('click', () => {
    if (stPage + 1 >= STORY.length) {
      V.cheer('خلصت القصة');
      stPage = 0;
      renderStory();
      return;
    }
    stPage += 1;
    renderStory();
  });

  /* ---------- وضع الأهل ---------- */

  const parentsSec = section('parents', 'وضع الأهل');
  parentsSec.innerHTML += `
    <p class="hint">كل الأرقام دي محفوظة على الجهاز بس، ومفيش أي حساب ولا إنترنت.</p>
    <div class="pm-card">
      <b>الحروف</b>
      <div class="val" id="pm-letters">٠ / ٢٨</div>
      <div class="sub" id="pm-letters-list"></div>
    </div>
    <div class="pm-card">
      <b>الأرقام</b>
      <div class="val" id="pm-numbers">٠ / ١٠</div>
    </div>
    <div class="pm-card">
      <b>تمارين القلم</b>
      <div class="val" id="pm-pencil">٠ / ٤</div>
    </div>
    <div class="pm-card">
      <b>أيام التمرين</b>
      <div class="val" id="pm-days">٠</div>
      <div class="sub">بيتحسب اليوم أول ما تفتح التطبيق وتتمرّن.</div>
    </div>
    <div class="pm-card">
      <b>الشارات</b>
      <div class="pm-badges" id="pm-badges"></div>
    </div>`;

  function renderParents() {
    const letters = readJSON('khatti.letters', { learned: [] });
    const learnedLetters = (letters && Array.isArray(letters.learned)) ? letters.learned : [];
    const nums = readJSON('khatti.numbers', { numbers: [], pencil: [] });
    const learnedNums = (nums && Array.isArray(nums.numbers)) ? nums.numbers : [];
    const pencil = (nums && Array.isArray(nums.pencil)) ? nums.pencil : [];
    const days = readJSON(PRACTICE_KEY, []);
    const badges = readJSON('khatti.badges', []);
    const badgeList = Array.isArray(badges) ? badges : [];

    parentsSec.querySelector('#pm-letters').textContent = learnedLetters.length + ' / ٢٨';
    parentsSec.querySelector('#pm-letters-list').textContent = learnedLetters.length ? 'اتعلم: ' + learnedLetters.join(' ') : 'لسه بيبدأ';
    parentsSec.querySelector('#pm-numbers').textContent = learnedNums.length + ' / ١٠';
    parentsSec.querySelector('#pm-pencil').textContent = pencil.length + ' / ٤';
    parentsSec.querySelector('#pm-days').textContent = String(Array.isArray(days) ? days.length : 0);

    const box = parentsSec.querySelector('#pm-badges');
    box.innerHTML = '';
    Object.keys(BADGES).forEach((id) => {
      const item = BADGES[id];
      const span = document.createElement('span');
      span.className = 'pm-badge' + (badgeList.indexOf(id) !== -1 ? '' : ' off');
      span.textContent = item[0] + ' ' + item[1];
      box.appendChild(span);
    });
  }

  /* ---------- تذكير التمرين ---------- */

  function readRemind() {
    const raw = readJSON(REMIND_KEY, { on: false, hour: 17 });
    return { on: !!raw.on, hour: typeof raw.hour === 'number' ? raw.hour : 17 };
  }

  function saveRemind(value) {
    try { localStorage.setItem(REMIND_KEY, JSON.stringify(value)); } catch (e) {}
  }

  function bindRemindCard() {
    const screen = document.getElementById('settings');
    if (!screen || document.getElementById('remind-card')) return;
    const remind = readRemind();
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'remind-card';
    card.innerHTML = `
      <h3>تذكير التمرين</h3>
      <p class="hint">تنبيه داخل التطبيق كل يوم في الوقت اللي تختاره. مفيش إشعارات من برا التطبيق.</p>
      <button class="toggle" id="remind-toggle" type="button"></button>
      <div class="row">
        <select id="remind-hour" aria-label="وقت التذكير"></select>
      </div>`;
    const danger = screen.querySelector('button.danger');
    const anchor = danger ? danger.closest('.card') : null;
    if (anchor && anchor.parentNode === screen) screen.insertBefore(card, anchor);
    else screen.appendChild(card);

    const toggle = card.querySelector('#remind-toggle');
    const hourSel = card.querySelector('#remind-hour');
    for (let h = 6; h <= 22; h += 1) {
      const opt = document.createElement('option');
      opt.value = String(h);
      opt.textContent = (h < 12 ? h + ' الصبح' : h === 12 ? '١٢ الضهر' : (h - 12) + ' بعد الضهر');
      hourSel.appendChild(opt);
    }

    function paint() {
      const value = readRemind();
      toggle.textContent = value.on ? 'التذكير شغال ✓' : 'التذكير مقفول';
      toggle.classList.toggle('is-on', value.on);
      hourSel.value = String(value.hour);
      hourSel.disabled = !value.on;
    }

    toggle.addEventListener('click', () => {
      const value = readRemind();
      value.on = !value.on;
      saveRemind(value);
      paint();
      if (value.on) V.speak('التذكير اتفتح');
    });

    hourSel.addEventListener('change', () => {
      const value = readRemind();
      value.hour = Number(hourSel.value) || 17;
      saveRemind(value);
      paint();
    });

    paint();
  }

  function maybeRemind() {
    const value = readRemind();
    if (!value.on) return;
    const days = readJSON(PRACTICE_KEY, []);
    const practiced = Array.isArray(days) && days.indexOf(today()) !== -1;
    const now = new Date();
    if (practiced || now.getHours() < value.hour) return;
    const home = document.getElementById('home');
    if (!home || document.getElementById('remind-banner')) return;
    const banner = document.createElement('div');
    banner.className = 'remind-banner';
    banner.id = 'remind-banner';
    banner.textContent = 'فاضل شوية تمرين النهاردة 🌱 خد دقيقتين وجرّب حرف أو رقم.';
    const foot = home.querySelector('.foot-note');
    if (foot) home.insertBefore(banner, foot);
    else home.appendChild(banner);
    V.speak('فاضل شوية تمرين النهاردة. خد دقيقتين وجرّب حرف أو رقم.');
  }

  /* ---------- تهدئة قبل النوم ---------- */

  const calmSec = section('bedtime', 'تهدئة قبل النوم');
  calmSec.innerHTML += `
    <p class="hint">حاجات صغيرة تهدّي قبل النوم. اختار واحدة وبراحتك.</p>
    <div class="calm-list" id="calm-list"></div>`;
  const calmList = calmSec.querySelector('#calm-list');

  CALM.forEach((item) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'calm-card';
    card.innerHTML = '<div class="pic">' + item.pic + '</div><div><b>' + item.title + '</b><span>' + item.hint + '</span></div>';
    card.addEventListener('click', () => openCalm(item));
    calmList.appendChild(card);
  });

  const calmActSec = section('calm-act', 'تهدئة', 'bedtime');
  const calmActBody = document.createElement('div');
  calmActBody.style.display = 'flex';
  calmActBody.style.flexDirection = 'column';
  calmActBody.style.gap = '12px';
  calmActBody.style.textAlign = 'center';
  calmActSec.appendChild(calmActBody);

  let calmTimer = 0;

  function stopCalmTimer() {
    if (calmTimer) {
      clearInterval(calmTimer);
      calmTimer = 0;
    }
  }

  function calmSpeedRow() {
    const row = document.createElement('div');
    row.className = 'lt-actions';
    [['أبطأ', 0.72], ['عادي', 0.9], ['أسرع', 1.05]].forEach((pair) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mid-btn';
      b.textContent = pair[0];
      b.addEventListener('click', () => {
        if (V.setRate) V.setRate(pair[1]);
        V.speak('السرعة ' + pair[0]);
      });
      row.appendChild(b);
    });
    return row;
  }

  function openCalm(item) {
    stopCalmTimer();
    calmActSec.querySelector('h2').textContent = item.title;
    calmActBody.innerHTML = '<p class="trace-hint">' + item.hint + '</p><div id="calm-stage"></div>' +
      '<button class="mid-btn" data-go="bedtime" type="button"><span class="mid-emoji">🌙</span>رجوع</button>';
    const stage = calmActBody.querySelector('#calm-stage');
    goScreen('calm-act');
    calmActBody.appendChild(calmSpeedRow());
    calmActBody.querySelector('[data-go=bedtime]').addEventListener('click', stopCalmTimer);
    V.speak(item.hint);

    if (item.id === 'breath') {
      const circle = document.createElement('div');
      circle.className = 'breath-circle';
      stage.appendChild(circle);
      const label = document.createElement('p');
      label.className = 'trace-done';
      label.textContent = 'شهيق…';
      stage.appendChild(label);
      let inn = false;
      calmTimer = setInterval(() => {
        if (!calmActSec.classList.contains('is-active')) { stopCalmTimer(); return; }
        inn = !inn;
        circle.classList.toggle('is-in', inn);
        label.textContent = inn ? 'شهيق…' : 'زفير…';
        V.speak(inn ? 'شهيق' : 'زفير');
      }, 4200);
    } else if (item.id === 'stars') {
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.flexWrap = 'wrap';
      row.style.gap = '6px';
      row.style.justifyContent = 'center';
      for (let i = 0; i < 8; i += 1) {
        const star = document.createElement('button');
        star.type = 'button';
        star.className = 'star-tap';
        star.textContent = '⭐';
        star.addEventListener('click', () => {
          star.classList.add('is-on');
          V.speak(String(i + 1));
        });
        row.appendChild(star);
      }
      stage.appendChild(row);
      const note = document.createElement('p');
      note.className = 'trace-done';
      note.textContent = 'دوس على النجوم واحدة واحدة.';
      stage.appendChild(note);
    } else {
      const line = document.createElement('p');
      line.className = 'trace-done';
      line.style.fontSize = '19px';
      line.style.lineHeight = '1.9';
      stage.appendChild(line);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mid-btn';
      btn.innerHTML = '<span class="mid-emoji">🌛</span>همسة تانية';
      btn.style.marginTop = '10px';
      let index = -1;
      function next() {
        index = (index + 1) % WHISPERS.length;
        line.textContent = WHISPERS[index];
        V.speak(WHISPERS[index]);
      }
      btn.addEventListener('click', next);
      stage.appendChild(btn);
      next();
    }
  }

  /* ---------- أزرار الشاشة الرئيسية والتشغيل ---------- */

  const homeRow = document.querySelector('#home .home-row');
  if (homeRow && !document.querySelector('[data-go="story"]')) {
    const entries = [
      ['story', '📖', 'قصة'],
      ['bedtime', '🌙', 'تهدئة النوم'],
      ['parents', '👨‍👩‍👧', 'وضع الأهل'],
    ];
    entries.forEach(([id, emoji, label]) => {
      const btn = document.createElement('button');
      btn.className = 'mid-btn';
      btn.dataset.go = id;
      btn.innerHTML = '<span class="mid-emoji">' + emoji + '</span>' + label;
      homeRow.appendChild(btn);
    });
  }

  const ORDER = ['letters', 'numbers', 'pencil', 'story', 'bedtime', 'parents', 'book', 'settings', 'relax', 'draw', 'calm', 'lessons', 'support', 'media'];
  const homeRowNow = document.querySelector('#home .home-row');
  if (homeRowNow) {
    ORDER.forEach((id) => {
      const btn = homeRowNow.querySelector('[data-go="' + id + '"]');
      if (btn) homeRowNow.appendChild(btn);
    });
  }

  document.addEventListener('click', (ev) => {
    const goBtn = ev.target.closest('[data-go]');
    if (!goBtn) return;
    if (goBtn.dataset.go === 'story') {
      stPage = 0;
      renderStory();
    }
    if (goBtn.dataset.go === 'parents') renderParents();
  });

  markPracticeDay();
  bindRemindCard();
  renderStory();
  renderParents();
  setTimeout(maybeRemind, 1200);
})();
