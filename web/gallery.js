'use strict';

/* خَطّي — معرض الخط: كل صفحة بتتحول لوحة متبروزة على حيطة المعرض */

(function () {
  const V = window.khattiVoice || { speak: function () {}, cheer: function () {}, notice: function () {} };
  const PAGES_KEY = 'khatti.pages';
  const SETTINGS_KEY = 'khatti.settings';

  function readPages() {
    try {
      const list = JSON.parse(localStorage.getItem(PAGES_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function inkColor() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      return (s && s.ink) || '#3b3a68';
    } catch (e) {
      return '#3b3a68';
    }
  }

  function penWidth() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      return Number(s && s.penWidth) || 3.2;
    } catch (e) {
      return 3.2;
    }
  }

  function artistName() {
    const greet = document.querySelector('#home .greeting, #home .hello, #home .lead');
    const text = greet ? greet.textContent : '';
    const hit = /يا\s+([^\s!،.]+)/.exec(text);
    return hit ? hit[1] : '';
  }

  function drawPage(ctx, page, w, h) {
    ctx.fillStyle = '#fffdf6';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(120, 150, 200, 0.16)';
    ctx.lineWidth = Math.max(1, h / 260);
    const step = h / 14;
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(w * 0.06, y);
      ctx.lineTo(w * 0.94, y);
      ctx.stroke();
    }

    const sw = (page && page.w) || w;
    const sh = (page && page.h) || h;
    ctx.save();
    ctx.scale(w / sw, h / sh);
    ctx.strokeStyle = inkColor();
    ctx.lineWidth = penWidth();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    (page.strokes || []).forEach((stroke) => {
      const pts = (stroke && stroke.points) || stroke;
      if (!pts || !pts.length) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) {
        const prev = pts[i - 1];
        const mid = { x: (prev.x + pts[i].x) / 2, y: (prev.y + pts[i].y) / 2 };
        ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y);
      }
      ctx.stroke();
    });

    (page.texts || []).forEach((t) => {
      if (!t || !t.text) return;
      ctx.fillStyle = inkColor();
      ctx.font = (Number(t.size) || 28) + 'px "Segoe UI", Tahoma, sans-serif';
      ctx.fillText(t.text, t.x || 0, t.y || 0);
    });
    ctx.restore();
  }

  function frameHtml(date) {
    return '<div class="gl-frame"><span class="gl-ribbon">أحدث لوحة</span>' +
      '<div class="gl-art"><canvas width="300" height="400"></canvas></div>' +
      '<div class="gl-plaque">' + date + '</div></div>';
  }

  function fmt(ts) {
    try {
      return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) {
      return '';
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    #gallery .gl-wall {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      padding: 4px 2px 20px;
    }
    #gallery .gl-frame {
      position: relative;
      border-radius: 6px;
      padding: 9px;
      background: linear-gradient(145deg, #f3e3bd, #d9bd84 45%, #efdcb4);
      box-shadow: 0 10px 22px rgba(120, 92, 40, 0.22), inset 0 0 0 1px rgba(255, 255, 255, 0.5);
      cursor: pointer;
    }
    #gallery .gl-frame::after {
      content: '';
      position: absolute;
      inset: 9px;
      border-radius: 2px;
      box-shadow: inset 0 0 12px rgba(80, 60, 20, 0.22);
      pointer-events: none;
    }
    #gallery .gl-art {
      background: #fffdf6;
      padding: 6px;
      border-radius: 2px;
      box-shadow: 0 3px 8px rgba(90, 70, 30, 0.18);
    }
    #gallery .gl-art canvas { width: 100%; height: auto; display: block; border-radius: 1px; }
    #gallery .gl-plaque {
      margin: 8px auto 1px;
      width: fit-content;
      padding: 3px 12px;
      border-radius: 3px;
      background: linear-gradient(180deg, #f7ecd2, #e6d3a8);
      box-shadow: inset 0 0 0 1px rgba(150, 120, 60, 0.35);
      font-size: 11.5px;
      color: #6b5426;
      letter-spacing: 0.2px;
    }
    #gallery .gl-ribbon {
      position: absolute;
      top: -9px;
      inset-inline-start: -6px;
      z-index: 2;
      background: #5b7f4e;
      color: #fff;
      font-size: 11px;
      padding: 3px 10px;
      border-radius: 10px 3px 10px 3px;
      box-shadow: 0 4px 10px rgba(70, 95, 55, 0.3);
    }
    #gallery .gl-frame.is-plain .gl-ribbon { display: none; }
    #gallery .gl-empty {
      grid-column: 1 / -1;
      text-align: center;
      color: #8a7c62;
      font-size: 15px;
      line-height: 1.9;
      padding: 26px 10px;
    }
    #gallery .gl-empty .gl-big { font-size: 34px; display: block; margin-bottom: 8px; }
    #gallery .gl-hint { text-align: center; color: #8a7c62; font-size: 13px; margin: 0 0 8px; }
    .gl-view {
      position: fixed;
      inset: 0;
      z-index: 120;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 22px;
      background: rgba(48, 38, 22, 0.72);
      backdrop-filter: blur(3px);
    }
    .gl-view .gl-frame {
      max-width: 92vw;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .gl-view .gl-art {
      display: flex;
      align-items: center;
      justify-content: center;
      max-height: 74vh;
      overflow: hidden;
    }
    .gl-view .gl-art canvas {
      width: auto;
      height: auto;
      max-width: 100%;
      max-height: 74vh;
    }
    .gl-view .gl-ribbon { display: none; }
    .gl-view .gl-close {
      position: fixed;
      top: 14px;
      inset-inline-start: 14px;
      border: 0;
      background: #fffdf6;
      color: #4a3f2f;
      border-radius: 999px;
      width: 42px;
      height: 42px;
      font-size: 18px;
      font-family: inherit;
    }
  `;
  document.head.appendChild(style);

  const sec = document.createElement('section');
  sec.className = 'screen';
  sec.id = 'gallery';
  sec.innerHTML = `
    <header class="bar">
      <button class="round" data-go="home" type="button" aria-label="رجوع">→</button>
      <h2>معرض خطّي</h2>
      <span class="bar-spacer"></span>
    </header>
    <p class="gl-hint">كل صفحة بتحفظها في كتابي بتيجي هنا كلوحة على الحيطة.</p>
    <div class="gl-wall" id="gl-wall"></div>`;
  document.querySelector('.app').appendChild(sec);

  const wall = sec.querySelector('#gl-wall');

  function openView(page) {
    const wrap = document.createElement('div');
    wrap.className = 'gl-view';
    const frame = document.createElement('div');
    frame.className = 'gl-frame is-plain';
    const art = document.createElement('div');
    art.className = 'gl-art';
    const cv = document.createElement('canvas');
    cv.width = 600;
    cv.height = 800;
    drawPage(cv.getContext('2d'), page, 600, 800);
    art.appendChild(cv);
    const plaque = document.createElement('div');
    plaque.className = 'gl-plaque';
    const who = artistName();
    plaque.textContent = fmt(page.at) + (who ? ' — بخط ' + who : '');
    frame.appendChild(art);
    frame.appendChild(plaque);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'gl-close';
    close.textContent = '×';
    close.setAttribute('aria-label', 'قفل');
    close.addEventListener('click', () => wrap.remove());
    wrap.appendChild(close);
    wrap.appendChild(frame);
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  }

  function render() {
    const pages = readPages().slice().sort((a, b) => (b.at || 0) - (a.at || 0));
    wall.innerHTML = '';
    if (!pages.length) {
      wall.innerHTML = '<div class="gl-empty"><span class="gl-big">🖼</span>لسه مفيش لوحات.<br>اكتب صفحة في «اكتب» واحفظها، وهتلاقيها هنا بإطار.</div>';
      return;
    }
    pages.forEach((page, i) => {
      const frame = document.createElement('div');
      frame.className = 'gl-frame' + (i === 0 ? '' : ' is-plain');
      frame.innerHTML = (i === 0 ? '<span class="gl-ribbon">أحدث لوحة</span>' : '') +
        '<div class="gl-art"><canvas width="300" height="400"></canvas></div>' +
        '<div class="gl-plaque">' + fmt(page.at) + '</div>';
      const cv = frame.querySelector('canvas');
      drawPage(cv.getContext('2d'), page, 300, 400);
      frame.addEventListener('click', () => {
        openView(page);
        V.speak('لوحة ' + fmt(page.at));
      });
      wall.appendChild(frame);
    });
  }

  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest && ev.target.closest('[data-go="gallery"]');
    if (!btn) return;
    render();
    const first = readPages().length;
    setTimeout(() => V.speak(first ? 'معرض خطك فيه ' + first + ' لوحة' : 'لسه مفيش لوحات في المعرض'), 260);
  });

  window.khattiGallery = { render: render };
})();
