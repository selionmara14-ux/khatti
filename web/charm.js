'use strict';

/* خَطّي — اللمسة: الشخصية المرشدة، حديقة التقدم، خريطة الحروف، وأيقونات مرسومة */

(function () {
  const V = window.khattiVoice || { speak: function () {}, cheer: function () {}, notice: function () {} };

  const LINES = [
    'أنا خطّي، هنكتب سوا',
    'خطوة صغيرة كل يوم',
    'إيدك بتقوى وانت بتكتب',
    'جرّب براحتك، مفيش عجلة',
    'أنا معاك خطوة بخطوة',
  ];

  const LETTER_NAMES = ['ألف', 'باء', 'تاء', 'ثاء', 'جيم', 'حاء', 'خاء', 'دال', 'ذال', 'راء', 'زاي', 'سين', 'شين', 'صاد', 'ضاد', 'طاء', 'ظاء', 'عين', 'غين', 'فاء', 'قاف', 'كاف', 'لام', 'ميم', 'نون', 'هاء', 'واو', 'ياء'];

  const ICONS = {
    letters: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h4.5"/><path d="M9 13h6M9 16.5h4"/>',
    numbers: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8h7"/><path d="M9 12.5h1.6M13.4 12.5H15M9 16.5h1.6M13.4 16.5H15"/>',
    pencil: '<path d="M4 20l3-1 10-10 2-2-2-2-2 2L5 17z"/><path d="M14 6l4 4"/>',
    book: '<path d="M5 5h6a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H5z"/><path d="M19 5h-6a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h7z"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M4.5 7.5l2 1.2M17.5 15.3l2 1.2M4.5 16.5l2-1.2M17.5 8.7l2-1.2"/>',
    leaf: '<path d="M6 18c0-7 5-11 12-12 1 8-3 13-9 13-1.6 0-3-.4-3-1z"/><path d="M9 15c2-3 5-5 8-6"/>',
    palette: '<path d="M12 4a8 8 0 1 0 0 16c1.4 0 2-1 2-2s-.7-1.6-.7-2.4c0-1 .8-1.6 1.9-1.6H17a3 3 0 0 0 3-3c0-3.9-3.6-7-8-7z"/><circle cx="8.4" cy="10" r="1"/><circle cx="11" cy="7.6" r="1"/><circle cx="14.6" cy="8.6" r="1"/>',
    heart: '<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z"/>',
    bookopen: '<path d="M12 6.5c-2-1.4-4.4-1.8-7-1.4v12c2.6-.4 5 0 7 1.4 2-1.4 4.4-1.8 7-1.4v-12c-2.6-.4-5 0-7 1.4z"/><path d="M12 6.5v12"/>',
    film: '<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M8 6v12M16 6v12M3.5 12h17"/>',
    story: '<path d="M4.5 6.5A2 2 0 0 1 6.5 5H11v14H6.5a2 2 0 0 0-2 2z"/><path d="M19.5 6.5A2 2 0 0 0 17.5 5H13v14h4.5a2 2 0 0 1 2 2z"/>',
    moon: '<path d="M16.5 4a8 8 0 1 0 3.5 12.6A7 7 0 0 1 16.5 4z"/>',
    family: '<circle cx="8.5" cy="8" r="2.6"/><circle cx="16" cy="9" r="2.2"/><path d="M4 19c0-2.8 2-4.6 4.5-4.6S13 16.2 13 19"/><path d="M13.4 19c0-2.2 1.4-3.6 3.1-3.6S19 16.8 19 19"/>',
    relax: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4"/><circle cx="12" cy="12" r="3.4"/>',
    sound: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5"/><path d="M18.5 7a7 7 0 0 1 0 10"/>',
    arrow: '<path d="M4 12h14"/><path d="M13 7l5 5-5 5"/>',
    words: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  };

  function icon(name, size) {
    const body = ICONS[name] || '';
    return '<svg class="ic" width="' + (size || 26) + '" height="' + (size || 26) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  const MASCOT = '<svg class="mascot-svg" viewBox="0 0 120 120" aria-hidden="true">' +
    '<ellipse cx="60" cy="106" rx="28" ry="5" fill="#e3d9ca" opacity=".55"/>' +
    '<path d="M60 20c21 0 36 15 36 36 0 23-16 38-36 38S24 79 24 56c0-21 15-36 36-36z" fill="#e6f1ea" stroke="#2f6b4f" stroke-width="3"/>' +
    '<path d="M60 20c-5-7-4-14 1-18 3 5 5 12 5 18" fill="#2f6b4f"/>' +
    '<circle cx="47" cy="52" r="6.4" fill="#2f6b4f"/><circle cx="73" cy="52" r="6.4" fill="#2f6b4f"/>' +
    '<circle cx="49" cy="50" r="2.1" fill="#fff"/><circle cx="75" cy="50" r="2.1" fill="#fff"/>' +
    '<path d="M49 73c5 5 17 5 22 0" stroke="#2f6b4f" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
    '<circle cx="36" cy="65" r="4.6" fill="#f6d3d8" opacity=".85"/><circle cx="84" cy="65" r="4.6" fill="#f6d3d8" opacity=".85"/>' +
    '</svg>';

  const CSS = `
    .ic { display: block; margin: 0 auto 2px; }
    .big-emoji svg { width: 46px; height: 46px; margin: 0 auto; }
    .mid-emoji svg { width: 22px; height: 22px; margin: 0 auto; }
    .hero-card { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 24px; padding: 12px 14px; box-shadow: 0 8px 20px rgba(95,75,124,.1); }
    .hero-card .mascot-svg { width: 58px; height: 58px; flex: 0 0 auto; animation: bob 3.6s ease-in-out infinite; }
    .hero-card .txt { flex: 1; }
    .hero-card .txt b { display: block; font-size: 16px; color: #5f4b7c; }
    .hero-card .txt span { font-size: 13px; color: #8a7f9a; }
    .hero-card .go { border: 0; border-radius: 16px; padding: 10px 12px; font-family: inherit; font-size: 13px; font-weight: 700; background: #2f6b4f; color: #fff; }
    @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
    .garden { background: #fff; border-radius: 24px; padding: 12px; box-shadow: 0 8px 20px rgba(95,75,124,.08); }
    .garden h3 { margin: 0 0 8px; font-size: 14px; color: #5f4b7c; font-weight: 700; }
    .garden-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
    .garden-grid svg { width: 100%; height: auto; display: block; }
    .plant { transition: transform .35s ease; transform-origin: bottom center; }
    .plant.grown { animation: sprout .5s ease both; }
    @keyframes sprout { from { transform: scale(.4); opacity: .2; } to { transform: scale(1); opacity: 1; } }
    .screen { transition: opacity .22s ease, transform .22s ease; }
    .mid-btn { transition: transform .12s ease, box-shadow .2s ease; }
    .mid-btn:active { transform: scale(.97); }
    .lt-hero .glyph { animation: pop .45s ease both; }
    @keyframes pop { from { transform: scale(.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }
    .confetti { position: fixed; inset: 0; pointer-events: none; z-index: 90; overflow: hidden; }
    .confetti i { position: absolute; top: -12px; width: 8px; height: 12px; border-radius: 3px; animation: fall 1.5s linear forwards; }
    @keyframes fall { to { transform: translateY(105vh) rotate(320deg); opacity: .9; } }
    .map-wrap { background: #fff; border-radius: 24px; padding: 10px; box-shadow: 0 8px 20px rgba(95,75,124,.1); }
    .map-node { cursor: pointer; }
    .map-node circle { transition: transform .2s ease; }
    .map-node.done circle { fill: #2f6b4f; }
    .map-node.now circle { fill: #f0b429; animation: pulse 1.6s ease-in-out infinite; }
    @keyframes pulse { 0%,100% { r: 12; } 50% { r: 14; } }
    .mascot-line { display: flex; align-items: center; gap: 8px; margin: 2px 0 0; }
    .mascot-line svg { width: 34px; height: 34px; flex: 0 0 auto; }
    .bubble { background: #e6f1ea; color: #2f6b4f; border-radius: 14px 14px 14px 4px; padding: 8px 10px; font-size: 13px; font-weight: 700; }
  `;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  function read(key, fallback) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      return raw == null ? fallback : raw;
    } catch (e) {
      return fallback;
    }
  }

  function learnedLetters() {
    const data = read('khatti.letters', { learned: [] });
    return Array.isArray(data.learned) ? data.learned : [];
  }

  /* ---------- الشخصية والبطاقة الأولى ---------- */

  function heroCard() {
    const home = document.getElementById('home');
    if (!home || document.getElementById('hero-card')) return;
    const at = read('khatti.letters', { at: 0 }).at || 0;
    const name = LETTER_NAMES[at] || 'ألف';
    const card = document.createElement('div');
    card.className = 'hero-card';
    card.id = 'hero-card';
    card.innerHTML = MASCOT +
      '<div class="txt"><b>كمّل من حرف ' + name + '</b><span>إحنا واقفين هنا، يلا نكمّل</span></div>' +
      '<button class="go" type="button" id="hero-go">الخريطة</button>';
    const head = home.querySelector('.home-head');
    if (head && head.nextSibling) home.insertBefore(card, head.nextSibling);
    else home.appendChild(card);

    card.querySelector('#hero-go').addEventListener('click', () => {
      openMap();
    });
    card.querySelector('.mascot-svg').addEventListener('click', () => {
      V.speak(LINES[Math.floor(Math.random() * LINES.length)]);
    });
  }

  function refreshHero() {
    const card = document.getElementById('hero-card');
    if (!card) return;
    const at = read('khatti.letters', { at: 0 }).at || 0;
    const name = LETTER_NAMES[at] || 'ألف';
    card.querySelector('.txt b').textContent = 'كمّل من حرف ' + name;
  }

  /* ---------- حديقة التقدم ---------- */

  function plantSvg(grown, i) {
    const petals = ['#f6d3d8', '#f0b429', '#cfe6d8', '#dcd3f0'][i % 4];
    if (!grown) {
      return '<svg viewBox="0 0 24 30" class="plant"><ellipse cx="12" cy="26" rx="8" ry="3" fill="#efe7da"/>' +
        '<circle cx="12" cy="23" r="2" fill="#e0d6c6"/></svg>';
    }
    return '<svg viewBox="0 0 24 30" class="plant grown">' +
      '<path d="M12 26V14" stroke="#2f6b4f" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M12 19c-4 0-6-2-6-5 3 0 6 2 6 5z" fill="#cfe6d8"/>' +
      '<circle cx="12" cy="10" r="4.2" fill="' + petals + '"/>' +
      '<circle cx="12" cy="10" r="1.6" fill="#f7f2e6"/>' +
      '</svg>';
  }

  function garden() {
    const home = document.getElementById('home');
    if (!home || document.getElementById('garden')) return;
    const learned = learnedLetters();
    const box = document.createElement('div');
    box.className = 'garden';
    box.id = 'garden';
    let cells = '';
    for (let i = 0; i < 28; i += 1) cells += plantSvg(learned.indexOf(LETTER_NAMES[i]) !== -1 || learned.length > i, i);
    box.innerHTML = '<h3>حديقة الحروف — ' + learned.length + ' من ٢٨</h3><div class="garden-grid">' + cells + '</div>';
    const row = home.querySelector('.home-row');
    if (row && row.nextSibling) home.insertBefore(box, row.nextSibling);
    else home.appendChild(box);
    box.addEventListener('click', () => {
      V.speak('الحديقة بتكبر كل ما تتعلم حرف جديد');
    });
  }

  function refreshGarden() {
    const box = document.getElementById('garden');
    if (!box) return;
    box.remove();
    garden();
  }

  /* ---------- خريطة الحروف ---------- */

  const mapSec = (function () {
    const app = document.querySelector('.app');
    const el = document.createElement('section');
    el.className = 'screen';
    el.id = 'map';
    el.innerHTML = `
      <header class="bar">
        <button class="round" data-go="home" aria-label="رجوع">→</button>
        <h2>خريطة الحروف</h2>
        <span class="bar-spacer"></span>
      </header>
      <p class="hint">امشي على الخريطة من الألف للياء. دوس على أي حرف تروحله.</p>
      <div class="map-wrap"><div id="map-stage"></div></div>`;
    app.appendChild(el);
    return el;
  })();

  function renderMap() {
    const stage = mapSec.querySelector('#map-stage');
    const learned = learnedLetters();
    const at = read('khatti.letters', { at: 0 }).at || 0;
    const w = 300;
    const step = 46;
    const h = 28 * step + 40;
    let path = '';
    let nodes = '';
    for (let i = 0; i < 28; i += 1) {
      const x = 60 + Math.sin(i * 0.8) * 70 + 70;
      const y = 40 + i * step;
      path += (i === 0 ? 'M' : 'L') + x + ' ' + y + ' ';
      const done = learned.indexOf(LETTER_NAMES[i]) !== -1;
      const now = i === at;
      nodes += '<g class="map-node' + (done ? ' done' : '') + (now ? ' now' : '') + '" data-map="' + i + '">' +
        '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#fff" stroke="#2f6b4f" stroke-width="2.4"/>' +
        '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="13" fill="#5f4b7c" stroke="none">' + LETTER_NAMES[i].slice(0, 1) + '</text>' +
        '</g>';
    }
    stage.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto">' +
      '<path d="' + path + '" fill="none" stroke="#e6e0ee" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14"/>' +
      nodes + '</svg>';

    stage.querySelectorAll('[data-map]').forEach((node) => {
      node.addEventListener('click', () => {
        const i = Number(node.dataset.map);
        goTo('letters');
        if (window.khattiLetters) window.khattiLetters.openAt(i);
      });
    });
  }

  function openMap() {
    renderMap();
    goTo('map');
    V.speak('خريطة الحروف');
  }

  function goTo(name) {
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), (el) => {
      el.classList.toggle('is-active', el.id === name);
    });
    window.scrollTo(0, 0);
  }

  /* ---------- احتفال ---------- */

  function burst() {
    const box = document.createElement('div');
    box.className = 'confetti';
    const colors = ['#2f6b4f', '#f0b429', '#f6d3d8', '#9b8ec4', '#cfe6d8'];
    for (let i = 0; i < 26; i += 1) {
      const bit = document.createElement('i');
      bit.style.left = Math.random() * 100 + 'vw';
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
      bit.style.animationDuration = (1.1 + Math.random() * 0.7).toFixed(2) + 's';
      box.appendChild(bit);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2200);
  }

  /* ---------- أيقونات مرسومة بدل الإيموجي ---------- */

  const ICON_FOR = {
    letters: 'letters',
    numbers: 'numbers',
    pencil: 'pencil',
    book: 'book',
    settings: 'settings',
    relax: 'leaf',
    draw: 'palette',
    calm: 'relax',
    lessons: 'bookopen',
    support: 'heart',
    media: 'film',
    story: 'story',
    bedtime: 'moon',
    parents: 'family',
  };

  function drawIcons() {
    const row = document.querySelector('#home .home-row');
    if (!row) return;
    Array.prototype.forEach.call(row.querySelectorAll('[data-go]'), (btn) => {
      const key = ICON_FOR[btn.dataset.go];
      if (!key || btn.dataset.iconDone) return;
      const last = btn.childNodes[btn.childNodes.length - 1];
      const label = last && last.nodeType === 3 ? last.textContent.trim() : btn.textContent.trim();
      btn.innerHTML = icon(key) + label;
      btn.dataset.iconDone = '1';
    });
  }

  /* ---------- شخصية صغيرة في صفحة الحرف ---------- */

  const TIPS = [
    'امشي على الحرف بإيدك، وأنا معاك',
    'دوس على الكلمة تسمعها',
    'الحرف اللي بعده مستنيك',
    'خطك بيحلو كل مرة',
  ];

  function mascotLine() {
    const body = document.getElementById('lt-body');
    if (!body || body.querySelector('.mascot-line')) return;
    const hero = body.querySelector('.lt-hero');
    if (!hero) return;
    const line = document.createElement('div');
    line.className = 'mascot-line';
    line.innerHTML = MASCOT + '<div class="bubble">' + TIPS[Math.floor(Math.random() * TIPS.length)] + '</div>';
    hero.parentNode.insertBefore(line, hero.nextSibling);
    line.addEventListener('click', () => {
      V.speak(line.querySelector('.bubble').textContent);
    });
  }

  /* ---------- التشغيل ---------- */

  function wrapCheer() {
    const original = V.cheer;
    if (typeof original !== 'function' || original.__wrapped) return;
    const wrapped = function (extra) {
      original(extra);
      burst();
      setTimeout(() => {
        refreshGarden();
        refreshHero();
      }, 200);
    };
    wrapped.__wrapped = true;
    V.cheer = wrapped;
  }

  function watchHome() {
    const home = document.getElementById('home');
    if (!home) return;
    new MutationObserver(() => {
      if (!home.classList.contains('is-active')) return;
      refreshGarden();
      refreshHero();
      drawIcons();
    }).observe(home, { attributes: true, attributeFilter: ['class'] });
  }

  function watchLetterBody() {
    const body = document.getElementById('lt-body');
    if (!body) return;
    new MutationObserver(() => {
      mascotLine();
      drawActionIcons();
    }).observe(body, { childList: true });
    mascotLine();
    drawActionIcons();
  }

  function drawBigIcon() {
    const big = document.querySelector('#home .big-btn .big-emoji');
    if (big && !big.dataset.iconDone) {
      big.innerHTML = icon('pencil', 46);
      big.dataset.iconDone = '1';
    }
  }

  const ACTION_ICONS = [
    ['🔊', 'sound'],
    ['✍️', 'pencil'],
    ['🧩', 'words'],
    ['➡️', 'arrow'],
  ];

  function drawActionIcons() {
    const body = document.getElementById('lt-body');
    if (!body) return;
    Array.prototype.forEach.call(body.querySelectorAll('.mid-emoji'), (span) => {
      if (span.dataset.iconDone) return;
      const key = ACTION_ICONS.filter((pair) => span.textContent.indexOf(pair[0]) !== -1)[0];
      if (!key) return;
      span.innerHTML = icon(key[1], 22);
      span.dataset.iconDone = '1';
    });
  }

  function boot() {
    heroCard();
    drawBigIcon();
    garden();
    drawIcons();
    wrapCheer();
    watchHome();
    watchLetterBody();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
