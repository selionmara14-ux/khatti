'use strict';

/* خَطّي — طبقة الصوت: كل كلام موجّه للطفل بيتنطق، مع مفتاح في الإعدادات */

(function () {
  const KEY = 'khatti.voice';
  const DEFAULTS = { on: true, rate: 0.9 };
  const CHEERS = [
    'برافو! إيدك حلوة',
    'شغل جميل، كمّل كده',
    'ماشاء الله عليك',
    'تمام كده، جرّب اللي بعده',
    'إيدك ثابتة، برافو',
    'حلو أوي، كمّل',
    'شاطر! خطوة كمان',
    'يلا بينا، إنت شغال حلو',
    'ده شغل نظيف',
    'كمّل كده وهتوصل',
  ];
  const RATES = [
    ['بطيء', 0.75],
    ['عادي', 0.9],
    ['سريع', 1.05],
  ];

  function load() {
    try {
      return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  const prefs = load();
  const synth = window.speechSynthesis || null;

  /* ---------- مقاطع مسجّلة (لو اتحطت في audio/) ---------- */

  const CLIP_KEYS = {
    'أهلاً يا مروة، يلا نتعلم الحروف': 'welcome',
    'أحسنت': 'bravo',
    'حاول تاني': 'try-again',
    'اسمع الحرف': 'hear-letter',
    'امشي على الحرف بإيدك': 'trace-letter',
    'الحرف اللي بعده': 'next-letter',
    'كمّل منين': 'continue-from'
  };
  const clipUrls = {};
  const clipAudio = typeof Audio === 'function' ? new Audio() : null;
  const clipMissing = {};
  let clipsOn = false;

  function clipKey(body) {
    const bare = String(body || '').replace(/[!؟.،]/g, '').trim();
    const keys = Object.keys(CLIP_KEYS);
    for (let i = 0; i < keys.length; i++) {
      if (bare === keys[i].replace(/[!؟.،]/g, '')) return CLIP_KEYS[keys[i]];
    }
    return '';
  }

  function loadClips() {
    if (typeof fetch !== 'function' || !clipAudio) return;
    fetch('audio/manifest.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (list) { if (list && list.length) clipsOn = true; })
      .catch(function () {});
  }

  function playClip(key) {
    if (!key || !clipAudio || clipMissing[key]) return false;
    if (!clipUrls[key]) clipUrls[key] = 'audio/' + key + '.mp3';
    try {
      clipAudio.pause();
      clipAudio.src = clipUrls[key];
      clipAudio.currentTime = 0;
      clipAudio.onerror = function () { clipMissing[key] = true; };
      const p = clipAudio.play();
      if (p && p.catch) p.catch(function () { clipMissing[key] = true; });
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- لو مفيش صوت عربي على الجهاز ---------- */

  let helpShown = false;
  const HELP_KEY = 'khatti.voiceHelpAt';
  const HELP_GAP = 3 * 24 * 60 * 60 * 1000;

  function voiceHelp() {
    if (helpShown) return;
    helpShown = true;
    try {
      const last = Number(localStorage.getItem(HELP_KEY) || 0);
      if (last && Date.now() - last < HELP_GAP) return;
      localStorage.setItem(HELP_KEY, String(Date.now()));
    } catch (e) {}
    if (!document.getElementById('voice-help-style')) {
      const st = document.createElement('style');
      st.id = 'voice-help-style';
      st.textContent = '.voice-help{position:fixed;left:12px;right:12px;bottom:12px;z-index:90;background:#fffdf7;border:1px solid #e6dcc6;border-radius:18px;box-shadow:0 10px 26px rgba(90,72,40,.16);padding:12px 14px;font-family:inherit;color:#4a3f2f;direction:rtl}.voice-help p{margin:0 0 6px;font-size:14px;line-height:1.6}.voice-help .vh-hint{font-size:12.5px;color:#7a6c56}.voice-help button{margin-top:4px;border:0;background:#5b7f4e;color:#fff;border-radius:12px;padding:7px 16px;font-family:inherit;font-size:13px}';
      document.head.appendChild(st);
    }
    const el = document.createElement('div');
    el.className = 'voice-help';
    el.id = 'voice-help';
    el.innerHTML = '<p>الصوت العربي مش متسطّب على الجهاز.</p><p class="vh-hint">تقدري تنزّليه من: إعدادات ← اللغة والإدخال ← تحويل النص لكلام ← تحميل صوت عربي.</p><button type="button">تمام</button>';
    el.querySelector('button').addEventListener('click', function () { el.remove(); });
    document.body.appendChild(el);
  }

  let voice = null;
  let warned = false;
  let bag = [];
  let lastText = '';
  let lastAt = 0;

  function pick() {
    if (!synth) return null;
    const list = synth.getVoices() || [];
    const arabic = list.filter((v) => /^ar/i.test(v.lang));
    const eg = arabic.filter((v) => /^ar[-_]?eg/i.test(v.lang))[0];
    voice = eg || arabic[0] || null;
    return voice;
  }

  if (synth) {
    pick();
    synth.onvoiceschanged = pick;
  }

  /* ---------- تنبيه صغير ---------- */

  let noticeTimer = 0;

  function notice(text) {
    let el = document.getElementById('voice-note');
    if (!el) {
      el = document.createElement('div');
      el.id = 'voice-note';
      el.className = 'voice-note';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add('is-on');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => el.classList.remove('is-on'), 4500);
  }

  /* ---------- النطق ---------- */

  function speak(text, options) {
    const opts = options || {};
    if (!prefs.on) return false;
    const body = String(text || '').replace(/\s+/g, ' ').trim();
    if (!body) return false;
    const clip = opts.clip || clipKey(body);
    if (clipsOn && clip && playClip(clip)) return true;
    if (!synth) {
      voiceHelp();
      return false;
    }
    if (!pick() && !warned) {
      warned = true;
      notice('الصوت العربي مش متسطّب — بنقرا بصوت تاني مؤقتًا.');
      voiceHelp();
    }
    const now = Date.now();
    if (body === lastText && now - lastAt < 1500) return false;
    lastText = body;
    lastAt = now;
    try { synth.cancel(); } catch (e) {}
    const say = new SpeechSynthesisUtterance(body);
    say.lang = voice ? voice.lang : 'ar-EG';
    if (voice) say.voice = voice;
    say.rate = opts.rate || prefs.rate;
    say.pitch = 1.05;
    setTimeout(() => {
      try { synth.speak(say); } catch (e) {}
    }, 70);
    return true;
  }

  /* ---------- تشجيع من غير تكرار ---------- */

  function cheer(extra) {
    if (!bag.length) bag = CHEERS.slice().sort(() => Math.random() - 0.5);
    const line = bag.pop();
    speak(extra ? line + '، ' + extra : line);
  }

  /* ---------- سماع الشاشات والرسائل ---------- */

  function clean(text) {
    return String(text || '').replace(/\s+/g, ' ').trim();
  }

  function announce(section) {
    if (!section || !section.id) return;
    const title = clean((section.querySelector('.bar h2') || {}).textContent);
    const hintEl = section.querySelector('.hint, .lead, .note, .media-empty p, .foot-note, p');
    const hint = clean(hintEl ? hintEl.textContent : '');
    let line = title;
    if (hint && hint !== title) line = title ? title + '. ' + hint.slice(0, 110) : hint.slice(0, 140);
    if (line) speak(line);
  }

  let current = null;

  function watchScreens() {
    const sections = Array.prototype.slice.call(document.querySelectorAll('.screen'));
    sections.forEach((sec) => {
      if (sec.dataset.voiceWatched) return;
      sec.dataset.voiceWatched = '1';
      new MutationObserver(() => {
        if (!sec.classList.contains('is-active')) return;
        if (current === sec) return;
        current = sec;
        setTimeout(() => announce(sec), 260);
      }).observe(sec, { attributes: true, attributeFilter: ['class'] });
    });
  }

  function watchToast() {
    const toast = document.getElementById('toast');
    if (!toast || toast.dataset.voiceWatched) return;
    toast.dataset.voiceWatched = '1';
    let last = '';
    new MutationObserver(() => {
      const text = clean(toast.textContent);
      if (!text || text === last) return;
      last = text;
      speak(text);
    }).observe(toast, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- الإعدادات ---------- */

  function bindSettings() {
    const screen = document.getElementById('settings');
    if (!screen || document.getElementById('voice-card')) return;
    const card = document.createElement('div');
    card.className = 'card';
    card.id = 'voice-card';
    card.innerHTML = `
      <h3>الصوت</h3>
      <p class="hint">كل حاجة مكتوبة في التطبيق بتتقال بصوت. الصوت العربي محتاج إنترنت.</p>
      <button class="toggle" id="voice-toggle" type="button"></button>
      <label class="field-label">سرعة الكلام</label>
      <div class="chips" id="voice-rates"></div>`;
    const danger = screen.querySelector('button.danger');
    const anchor = danger ? danger.closest('.card') : null;
    if (anchor && anchor.parentNode === screen) screen.insertBefore(card, anchor);
    else screen.appendChild(card);

    const toggle = card.querySelector('#voice-toggle');
    const rates = card.querySelector('#voice-rates');

    function paint() {
      toggle.textContent = prefs.on ? 'الصوت شغال ✓' : 'الصوت مقفول';
      toggle.classList.toggle('is-on', prefs.on);
      rates.innerHTML = '';
      RATES.forEach(([label, value]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = label;
        b.classList.toggle('is-on', Math.abs(prefs.rate - value) < 0.01);
        b.addEventListener('click', () => {
          prefs.rate = value;
          save();
          paint();
          speak('سرعة الصوت اتغيرت');
        });
        rates.appendChild(b);
      });
    }

    toggle.addEventListener('click', () => {
      prefs.on = !prefs.on;
      save();
      paint();
      if (prefs.on) speak('الصوت شغال');
      else notice('الصوت مقفول. تقدر تفتحه من الإعدادات.');
    });

    paint();
  }

  function boot() {
    loadClips();
    watchScreens();
    watchToast();
    bindSettings();
    const home = document.querySelector('#home.is-active');
    if (home) current = home;
  }

  window.khattiVoice = {
    speak,
    cheer,
    notice,
    playClip,
    voiceHelp,
    get on() { return prefs.on; },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
