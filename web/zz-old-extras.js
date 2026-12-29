'use strict';

/* خَطّي — أقسام إضافية: رسم حر، تهدئة، دروس، دعم نفسي، وفيديوهات */

(function () {
  const CSS = `
  .home-row { flex-wrap: wrap; }
  .home-row .mid-btn { flex: 1 1 40%; }
  .cards { display: flex; flex-direction: column; gap: 12px; overflow-y: auto; padding-bottom: 20px; }
  .lesson {
    background: #fff; border-radius: 20px; padding: 16px; box-shadow: 0 6px 16px rgba(95,75,124,.1);
    cursor: pointer;
  }
  .lesson h3 { margin: 0 0 6px; font-size: 18px; color: #5f4b7c; }
  .lesson p { margin: 0; font-size: 15px; color: #6f6580; line-height: 1.7; }
  .lesson .step { display: none; margin-top: 10px; padding: 10px 12px; border-radius: 14px; background: #e6f1ea; color: #2f6b4f; font-weight: 700; font-size: 15px; }
  .lesson.open .step { display: block; }
  .lesson .chev { float: left; color: #b9b0c6; }
  .media-item { display: flex; gap: 12px; align-items: center; background: #fff; border-radius: 18px; padding: 12px 14px; box-shadow: 0 6px 16px rgba(95,75,124,.1); }
  .media-item .thumb { width: 54px; height: 54px; border-radius: 14px; background: #fbe9ea; display: flex; align-items: center; justify-content: center; font-size: 24px; }
  .media-item .meta { flex: 1; }
  .media-item .meta b { display: block; color: #453d52; font-size: 16px; }
  .media-item .meta span { font-size: 13px; color: #9a8fab; }
  .media-item a { color: #2f6b4f; font-weight: 700; text-decoration: none; font-size: 14px; }
  .phrase { background: #fff; border-radius: 18px; padding: 14px 16px; box-shadow: 0 6px 16px rgba(95,75,124,.1); font-size: 16px; color: #453d52; font-weight: 700; }
  .draw-tools { display: flex; gap: 10px; }
  .draw-tools button { flex: 1; border: 0; border-radius: 16px; padding: 14px; font-family: inherit; font-weight: 700; font-size: 15px; background: #fff; color: #5f4b7c; box-shadow: 0 6px 16px rgba(95,75,124,.12); }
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

  /* ---------- البداية: أزرار الأقسام ---------- */
  const homeRow = document.querySelector('#home .home-row');
  const entries = [
    ['relax', '🌿', 'استرخاء'],
    ['draw', '🎨', 'رسم حر'],
    ['calm', '🫶', 'تهدئة'],
    ['lessons', '📚', 'دروس'],
    ['support', '💚', 'دعم نفسي'],
    ['media', '🎬', 'فيديوهات'],
  ];
  entries.forEach(([id, emoji, label]) => {
    if (document.querySelector('[data-go="' + id + '"]')) return;
    const b = document.createElement('button');
    b.className = 'mid-btn';
    b.dataset.go = id;
    b.innerHTML = `<span class="mid-emoji">${emoji}</span>${label}`;
    homeRow.appendChild(b);
  });

  /* ---------- رسم حر ---------- */
  const drawSec = section('draw', 'رسم حر');
  drawSec.innerHTML += `
    <div class="pair-paper big"><canvas id="draw-canvas"></canvas></div>
    <div class="draw-tools">
      <button id="draw-clear">🧽 امسح</button>
      <button id="draw-save">🖼️ احفظ صورة</button>
    </div>
    <p class="note">ارسم أي حاجة تحبها. مفيش صح وغلط.</p>`;

  const drawCv = drawSec.querySelector('#draw-canvas');
  const dctx = drawCv.getContext('2d');
  const draw = { down: false, color: '#2f6b4f' };

  function drawFit() {
    const r = drawCv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    drawCv.width = Math.max(1, Math.round(r.width * dpr));
    drawCv.height = Math.max(1, Math.round(r.height * dpr));
    dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dctx.lineCap = 'round';
    dctx.lineJoin = 'round';
  }

  drawSec.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('.draw-tools')) return;
    const r = drawCv.getBoundingClientRect();
    draw.down = true;
    dctx.beginPath();
    dctx.moveTo(ev.clientX - r.left, ev.clientY - r.top);
  });
  drawSec.addEventListener('pointermove', (ev) => {
    if (!draw.down) return;
    const r = drawCv.getBoundingClientRect();
    dctx.strokeStyle = draw.color;
    dctx.lineWidth = 5;
    dctx.lineTo(ev.clientX - r.left, ev.clientY - r.top);
    dctx.stroke();
  });
  drawSec.addEventListener('pointerup', () => { draw.down = false; });
  drawSec.querySelector('#draw-clear').addEventListener('click', () => {
    dctx.clearRect(0, 0, drawCv.width, drawCv.height);
  });
  drawSec.querySelector('#draw-save').addEventListener('click', () => {
    drawCv.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'khatti-drawing.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }, 'image/png');
  });

  /* ---------- تهدئة: لمس وسحب ---------- */
  const calmSec = section('calm', 'تهدئة');
  calmSec.innerHTML += `
    <div class="pair-paper big"><canvas id="calm-canvas"></canvas></div>
    <p class="note">المس الشاشة أو اسحب ببطء. كل لمسة بتعمل دايرة هادية.</p>`;

  const calmCv = calmSec.querySelector('#calm-canvas');
  const cctx = calmCv.getContext('2d');
  const rings = [];
  let calmRaf = null;

  function calmFit() {
    const r = calmCv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    calmCv.width = Math.max(1, Math.round(r.width * dpr));
    calmCv.height = Math.max(1, Math.round(r.height * dpr));
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function calmLoop() {
    calmRaf = requestAnimationFrame(calmLoop);
    if (!calmSec.classList.contains('is-active')) return;
    cctx.clearRect(0, 0, calmCv.width, calmCv.height);
    rings.forEach((ring) => {
      ring.r += 60 / 60;
      ring.life -= 0.008;
      if (ring.life <= 0) return;
      cctx.beginPath();
      cctx.strokeStyle = `rgba(95,75,124,${Math.max(0, ring.life)})`;
      cctx.lineWidth = 2 + ring.life * 4;
      cctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      cctx.stroke();
    });
    for (let i = rings.length - 1; i >= 0; i--) {
      if (rings[i].life <= 0) rings.splice(i, 1);
    }
  }

  calmSec.addEventListener('pointerdown', (ev) => {
    const r = calmCv.getBoundingClientRect();
    rings.push({ x: ev.clientX - r.left, y: ev.clientY - r.top, r: 6, life: 1 });
  });

  /* ---------- دروس ---------- */
  const lessons = [
    ['أنا بحاول، وده يكفي', 'المحاولة نفسها شجاعة. مش لازم تكون الأول عشان تكون ناجح.', 'النهارده اكتب حاجة واحدة جديدة وجربها من غير خوف.'],
    ['الغلط جزء من التعلم', 'كل واحد بيتعلم بيمر بمرحلة مش مظبوطة، ودي مش عيب.', 'لو غلطت، قول لنفسك: هجرب تاني بطريقة تانية.'],
    ['إيديّ ملكيّ', 'خطك هو خطك، ومش لازم يشبه خط حد تاني.', 'اكتب اسمك مرة كل يوم، وشوف الفرق بعد أسبوع.'],
    ['أقدر أطلب مساعدة', 'طلب المساعدة قوة، مش ضعف.', 'اختار شخص واحد تحبه وقوله إني محتاج مساعدة في حاجة.'],
    ['نفسي بيرتاح لما أهدى', 'لما بناخد نفس عميق، الجسم بيهدى والعقل بيركز أحسن.', 'خد ٣ أنفاس عميقة قبل ما تبدأ الواجب.'],
    ['المشاعر مش عيب', 'زعل وخوف وغضب كلهم طبيعيين، وبيمروا.', 'سمّي اللي حاسس بيه دلوقتي: أنا حاسس إني…'],
    ['أنا فخور بإنجازاتي', 'مهما كانت صغيرة، الإنجاز يستاهل إنك تحتفل بيه.', 'اختار إنجاز عملته الأسبوع ده وقوله لنفسك بصوت عالي.'],
    ['الوقت مش منافسة', 'كل واحد بيكبر بسرعة مختلفة.', 'قسّم الواجب لخطوات صغيرة وابدأ بأسهل واحدة.'],
    ['جسمي محتاج راحة', 'النوم واللعب جزء من الشغل، مش عكسه.', 'خد ٥ دقايق راحة بعد كل ٢٠ دقيقة شغل.'],
    ['أنا مش لوحدي', 'فيه ناس بتحبك ومستعدة تسمعك.', 'اتكلم مع حد من أهلك النهارده عن يومك.'],
  ];

  const lessonsSec = section('lessons', 'دروس');
  const lessonsWrap = document.createElement('div');
  lessonsWrap.className = 'cards';
  lessons.forEach(([title, body, step]) => {
    const card = document.createElement('div');
    card.className = 'lesson';
    card.innerHTML = `<h3>${title}<span class="chev">▾</span></h3><p>${body}</p><div class="step">خطوة عملية: ${step}</div>`;
    card.addEventListener('click', () => card.classList.toggle('open'));
    lessonsWrap.appendChild(card);
  });
  lessonsSec.appendChild(lessonsWrap);

  /* ---------- دعم نفسي ---------- */
  const supportSec = section('support', 'دعم نفسي');
  const supportWrap = document.createElement('div');
  supportWrap.className = 'cards';
  const exercises = [
    ['نفس ٤-٤', 'شهيق ٤ ثواني، حبس ٤، زفير ٤. كرّر ٤ مرات.'],
    ['٥ حاجات أشوفها', 'بص حواليك وسمّي ٥ حاجات شايفها، ٤ تلمسها، ٣ تسمعها.'],
    ['إيد على القلب', 'حط إيدك على صدرك وخد ٣ أنفاس هادية.'],
  ];
  exercises.forEach(([t, d]) => {
    const el = document.createElement('div');
    el.className = 'phrase';
    el.innerHTML = `<div style="color:#2f6b4f">${t}</div><div style="font-weight:400;font-size:15px;color:#6f6580;margin-top:6px">${d}</div>`;
    supportWrap.appendChild(el);
  });
  const phrases = [
    'أنا بحاول، وده يكفي.',
    'أنا أقوى من الصعوبة اللي بشوفها.',
    'خطي بيتحسن كل يوم شوية.',
    'أنا محبوب زي ما أنا.',
    'أقدر أطلب مساعدة وقت ما أحتاج.',
  ];
  phrases.forEach((p) => {
    const el = document.createElement('div');
    el.className = 'phrase';
    el.textContent = `💚 ${p}`;
    supportWrap.appendChild(el);
  });
  const disclaimer = document.createElement('p');
  disclaimer.className = 'note';
  disclaimer.textContent = 'الحاجات دي تمارين بسيطة للهدوء، مش تشخيص ولا علاج. لو محتاج مساعدة، اتكلم مع أهلك أو مختص.';
  supportWrap.appendChild(disclaimer);
  supportSec.appendChild(supportWrap);

  /* ---------- فيديوهات ---------- */
  const mediaSec = section('media', 'فيديوهات');
  const mediaWrap = document.createElement('div');
  mediaWrap.className = 'cards';
  mediaWrap.innerHTML = '<p class="note">بنجهّز الحلقات…</p>';
  mediaSec.appendChild(mediaWrap);

  async function loadMedia() {
    try {
      const res = await fetch('data/media.json', { cache: 'no-cache' });
      const data = await res.json();
      mediaWrap.innerHTML = '';
      (data.episodes || []).forEach((ep) => {
        const item = document.createElement('div');
        item.className = 'media-item';
        item.innerHTML = `<div class="thumb">🎬</div>
          <div class="meta"><b>${ep.title}</b><span>${ep.duration || ''} · ${ep.tag || ''}</span></div>
          <a href="${ep.url}" target="_blank" rel="noopener">فتح</a>`;
        mediaWrap.appendChild(item);
      });
      const note = document.createElement('p');
      note.className = 'note';
      note.textContent = 'الحلقات روابط بتفتح على النت. التطبيق نفسه بيفضل شغال أوفلاين.';
      mediaWrap.appendChild(note);
    } catch (err) {
      mediaWrap.innerHTML = '<p class="note">مش قادر أحمّل قائمة الحلقات دلوقتي. جرّب تاني لما النت يرجع.</p>';
    }
  }

  /* ---------- تشغيل ---------- */
  document.addEventListener('click', (ev) => {
    const go = ev.target.closest('[data-go]');
    if (!go) return;
    const id = go.dataset.go;
    if (id === 'draw') setTimeout(drawFit, 30);
    if (id === 'calm') {
      setTimeout(() => {
        calmFit();
        if (!calmRaf) calmLoop();
      }, 30);
    }
    if (id === 'media') loadMedia();
  });

  window.addEventListener('resize', () => {
    if (drawSec.classList.contains('is-active')) drawFit();
    if (calmSec.classList.contains('is-active')) calmFit();
  });
})();
