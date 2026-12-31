/* The day stage: one drawn sky and sea, the hour standing in the water, scroll or drag to move it.
   The drawing itself is in sun-day-scene.js, loaded first. */
(() => {
  const start = () => {
  const day = document.querySelector('.day');
  const stage = day && day.querySelector('.day-stage');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const range = day.querySelector('.day-slide input'), slide = range.parentElement;
  const out = day.querySelector('output');
  const dial = day.querySelector('.day-dial');
  const cards = [...day.querySelectorAll('.day-card')], says = [...day.querySelectorAll('.day-say, .day-homes, .day-all, .day-sheet, .guide-save50-module')], blocks = [...cards, ...says];
  const intro = day.querySelector('.day-open p:last-child'), bar = document.getElementById('sticky-book-bar');
  const heads = [...day.querySelectorAll('.day-say h2')], texts = [intro, ...heads];
  const face = { top: .4, bottom: .7 }; let held = false, letGo = 0, cx0 = .5, sink = 0, tight = false;
  const pause = day.querySelector('.day-pause'), solid = [...day.querySelectorAll('.day-card, .day-sheet, .day-homes > div, .guide-save50-module')];
  const links = [...day.querySelectorAll('.day-dial a')];
  const stops = [...day.querySelectorAll('[data-hour]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl || !window.sunDayScene) return;

  let pr, U;
  const link = () => {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  const fs = sh(gl.FRAGMENT_SHADER, window.sunDayScene);
  gl.attachShader(pr, fs); gl.linkProgram(pr);
  };
  const build = () => {
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { return false; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  U = {}; for (const n of ['R', 'T', 'H', 'B', 'W', 'P', 'Y', 'C', 'V']) U[n] = gl.getUniformLocation(pr, n);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return true; };
  /* Let the browser compile the scene off the main thread where it can, then begin. */
  const spare = gl.getExtension('KHR_parallel_shader_compile');
  link();
  const ready = () => {
  if (spare && !gl.isContextLost() && !gl.getProgramParameter(pr, spare.COMPLETION_STATUS_KHR)) { setTimeout(ready, 30); return; }
  if (!build()) return;
  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; stage.classList.remove('is-drawn'); });
  canvas.addEventListener('webglcontextrestored', () => { link(); lost = !build(); shown = ''; size(); wake(); });

  /* The hour, as type. Drawn once per change and handed to the scene as a texture. */
  const ink = document.createElement('canvas'), cx = ink.getContext('2d');
  const TW = 2048, TH = 640; ink.width = TW; ink.height = TH;
  let shown = '', box = [0, 0, 1, 1], textW = 1;
  const say = (h) => {
    if (h >= 17.6 && h < 19.5) return 'Sunset';
    const m = Math.round(h * 12) * 5, hh = Math.floor(m / 60), mm = m % 60;
    return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')}`;
  };
  const spoken = (h) => { const s = say(h); return /\d/.test(s) ? s + (h < 12 ? 'am' : 'pm') : s; };
  const FONT = getComputedStyle(document.documentElement).getPropertyValue('--g-sans') || getComputedStyle(document.body).fontFamily;
  const write = (s) => {
    shown = s; cx.clearRect(0, 0, TW, TH);
    let size = 620; const face = (z) => `800 ${z}px ${FONT}`;
    cx.font = face(size); cx.letterSpacing = `${-size * .045}px`;
    const w = cx.measureText(s).width; if (w > TW - 60) { size *= (TW - 60) / w; cx.font = face(size); cx.letterSpacing = `${-size * .045}px`; }
    cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.fillStyle = '#fff';
    cx.fillText(s, TW / 2, TH - 90);
    textW = cx.measureText(s).width / TW;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
  };

  let w = 0, h = 0, budget = 1e4, wide = true, live = false;
  const size = () => {
    if (bar) day.style.setProperty('--bar', bar.offsetHeight + 'px');
    w = stage.clientWidth; h = stage.clientHeight; wide = w >= 900;
    const s = Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h)));
    canvas.width = Math.round(w * s); canvas.height = Math.round(h * s); gl.viewport(0, 0, canvas.width, canvas.height);
  };
  /* Page position to hour, and back again for the dial. */
  let marks = [];
  const measure = () => {
    const top = day.getBoundingClientRect().top + scrollY;
    marks = stops.map((el, i) => { const r = el.getBoundingClientRect(); const t = r.top + scrollY;
      return [i ? t - innerHeight * .1 : top, +el.dataset.hour, i]; });
  };
  const lerp = (x, a, b) => { // a: from-key, b: to-key
    if (x <= marks[0][a]) return marks[0][b];
    for (let i = 1; i < marks.length; i++) if (x <= marks[i][a]) { const p = marks[i - 1], q = marks[i]; return p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); }
    return marks[marks.length - 1][b];
  };
  const hourAt = (y) => lerp(y, 0, 1), yAt = (i) => lerp(i, 2, 0), posAt = (hr) => lerp(hr, 1, 2);

  let hour = +stops[0].dataset.hour, T = 0, last = 0, visible = true, running = !still.matches, raf = 0, slow = 0, dragging = false, ptr = [-1, -1];
  const draw = () => {
    if (lost) return;
    const s = say(hour); if (s !== shown) write(s);
    const cut = Math.max(0, stage.getBoundingClientRect().bottom - innerHeight);   // stage still below the header
    const up = cut * (wide ? .62 : .62) / h; dial.style.transform = `translateY(${-cut}px)`;
    const under = 1 - (intro.getBoundingClientRect().bottom - stage.getBoundingClientRect().top) / h;
    const want = (h < 520 ? .16 : wide ? .36 : .40) + up, B = Math.min(want, Math.max(.12, under - .06)), base = (wide ? .275 : .335) + up - (want - B); // the horizon stays below the opening copy
    let tw = Math.min(wide ? .60 : 2, (wide ? .56 : .86) / textW), th = tw * (w / h) * (TH / TW); const cap = wide ? .52 : .34; if (th > cap) { tw *= cap / th; th = cap; }
    const room = under - base - .03;
    tight = scrollY < innerHeight * .5 && room < .13;
    if (scrollY < innerHeight * .5 && th * .8 > room) { const f = Math.max(.13, room) / (th * .8); tw *= f; th *= f; }
    const line = base + .012, tall = th * .80; face.bottom = 1 - base; face.top = 1 - base - tall;
    gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform1f(U.T, T); gl.uniform1f(U.H, hour); gl.uniform1f(U.B, B); gl.uniform1f(U.Y, line);
    gl.uniform4f(U.W, cx0 - tw / 2, base - th * (90 / TH) - sink * (tall + .05), tw, th); gl.uniform2f(U.P, ptr[0], ptr[1]);
    let c0 = 0, c1 = 0; const st = stage.getBoundingClientRect().top;
    if (!held) for (const t of texts) { const q = t.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight) continue; const y = 1 - (q.bottom - st) / h - .045; const a = Math.min(1, Math.max(0, (y - B + .1) / .1)) * Math.min(1, q.bottom / 90); if (a > c1) { c0 = y; c1 = a; } }
    gl.uniform2f(U.C, c0, c1);
    let near = [0, 0, 0];
    if (!held) for (const t of heads) { const q = t.getBoundingClientRect(); if (q.bottom > 0 && q.top < innerHeight) near = [1 - (q.bottom - st) / h, 1 - (q.top - st) / h, 1]; }
    gl.uniform3f(U.V, ...near);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (live && !stage.classList.contains('is-drawn')) stage.classList.add('is-drawn');
  };
  const label = () => {
    const at = posAt(hour), on = Math.round(at) - 1;
    range.value = at; range.setAttribute('aria-valuetext', spoken(hour)); out.textContent = spoken(hour);
    dial.style.setProperty('--at', at / range.max);
    links.forEach((l, i) => i === on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    const d = dial.getBoundingClientRect();
    dial.classList.toggle('is-held', held); dial.classList.toggle('is-start', at < .4);
    const half = out.offsetWidth / 2, run = dial.clientWidth, px = 21 + at / range.max * (run - 42);
    out.style.left = `${Math.max(half, Math.min(run - half, px))}px`;
    dial.classList.toggle('is-away', !held && !dial.querySelector(':focus-visible') && [intro, ...blocks].some((el) => { const r = el.getBoundingClientRect(); return r.top < d.bottom && r.bottom > d.top - 30; }));
    const b = pause.getBoundingClientRect(); // like the dial, it steps aside for a card
    pause.classList.toggle('is-away', !held && !pause.matches(':focus-visible') && solid.some((el) => { const r = el.getBoundingClientRect(); return r.top < b.bottom && r.bottom > b.top && r.left < b.right && r.right > b.left; }));
  };
  /* Where the hour stands: it slides clear of a card and sinks under a passing headline. */
  const place = (dt) => {
    let x = .5, s = 0; const vh = innerHeight;
    if (wide && !held) for (const c of cards) { const r = c.getBoundingClientRect(); if (r.top < vh * .92 && r.bottom > vh * .22) x = c.parentElement.classList.contains('is-right') ? .33 : .68; }
    const top = face.top * vh, bot = face.bottom * vh;
    if (!held) for (const c of wide ? says : blocks) { const r = c.getBoundingClientRect(); if (r.top < bot + vh * (c.className === 'day-card' ? .01 : .16) && r.bottom > top - 10) s = 1; }
    if (vh < 520 || tight) s = 1;
    const k = still.matches ? 1 : 1 - Math.exp(-dt / 190);
    cx0 += (x - cx0) * k; sink += (s - sink) * k;
    return Math.abs(x - cx0) > .001 || Math.abs(s - sink) > .002;
  };
  const frame = (now) => {
    raf = 0; const late = last ? now - last : 16, dt = Math.min(50, late); last = now;
    const to = still.matches ? stops.reduce((p, c) => Math.abs(+c.dataset.hour - hourAt(scrollY)) < Math.abs(p - hourAt(scrollY)) ? +c.dataset.hour : p, 99) : hourAt(scrollY);
    const gap = to - hour; hour = still.matches || Math.abs(gap) < .004 ? to : hour + gap * (1 - Math.exp(-dt / 70));
    if (running) T += dt / 1000;
    const moving = place(dt); draw(); label();
    if (running && late > 30) { slow += late / 33; if (slow > 24 && budget > 2.4e5) { budget *= .6; slow = 0; size(); } } else slow = Math.max(0, slow - 1);
    if (visible && (running || moving || hour !== to)) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (live && !raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };

  /* While the sun is being dragged the scene comes forward; let go and the beach for that hour returns. */
  const release = (ms) => { clearTimeout(letGo); letGo = setTimeout(() => { held = dragging = false; wake(); }, ms); };
  let aimed = 0, grip = null;
  const go = (to) => { held = true; if (!dragging) release(700); scrollTo({ top: yAt(to), behavior: 'instant' }); aimed = scrollY; wake(); };
  /* A finger landing here may only be scrolling past, so the page waits for a tap or a sideways slide. */
  const along = (x) => { const r = slide.getBoundingClientRect(), step = +range.step; return Math.round(Math.min(1, Math.max(0, (x - r.left - 21) / (r.width - 42))) * range.max / step) * step; };
  const drop = () => { grip = null; if (held) release(450); };
  slide.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button || e.ctrlKey) return;
    const r = slide.getBoundingClientRect(), off = e.clientX - (r.left + 21 + range.value / range.max * (r.width - 42)), on = Math.abs(off) <= 21;
    grip = { id: e.pointerId, x: e.clientX, off: on ? off : 0, on, mouse: e.pointerType === 'mouse', moved: false };
    if (!grip.mouse) return;
    slide.setPointerCapture(e.pointerId);
    if (!on) { clearTimeout(letGo); dragging = true; go(along(e.clientX)); }
  });
  slide.addEventListener('pointermove', (e) => {
    if (!grip || e.pointerId !== grip.id) return;
    if (grip.mouse && !e.buttons) { drop(); return; } // let go somewhere the page never heard about
    if (!grip.moved && Math.abs(e.clientX - grip.x) < (grip.mouse ? 2 : 8)) return;
    clearTimeout(letGo); grip.moved = dragging = true; go(along(e.clientX - grip.off));
  });
  slide.addEventListener('pointerup', (e) => { if (!grip || e.pointerId !== grip.id) return; if (!grip.mouse && !grip.moved && !grip.on) go(along(e.clientX)); drop(); });
  slide.addEventListener('pointercancel', drop);
  range.addEventListener('input', () => go(+range.value));
  for (const type of ['focusin', 'focusout']) dial.addEventListener(type, wake);
  range.addEventListener('keydown', (e) => {
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!way || still.matches) return;
    e.preventDefault(); go(Math.min(+range.max, Math.max(0, posAt(hourAt(scrollY)) + way * .25)));
  });
  /* With less motion the hour snaps from stop to stop, so each key press moves one stop. */
  const calm = () => { pause.hidden = still.matches; range.step = still.matches ? '1' : '.02'; };
  calm();
  pause.addEventListener('click', () => { running = !running; pause.setAttribute('aria-pressed', String(!running)); wake(); });
  if (matchMedia('(hover: hover)').matches) day.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr = [(e.clientX - r.left) / w, 1 - (e.clientY - r.top) / h]; }, { passive: true });
  addEventListener('scroll', () => { if (held && Math.abs(scrollY - aimed) > 2) held = dragging = false; wake(); }, { passive: true }); // scrolled some other way
  addEventListener('resize', () => { size(); measure(); wake(); });
  document.addEventListener('visibilitychange', wake);
  still.addEventListener('change', () => { running = !still.matches; calm(); wake(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(day);
  new ResizeObserver(() => { measure(); }).observe(day);
  /* Time finished frames, unseen and small, then pick the detail this device can draw. Too slow for even that keeps the still sky. */
  const reveal = () => { live = true; document.documentElement.classList.add('day-on'); measure(); wake(); };
  const attempt = () => {
    const costs = [], px = new Uint8Array(4);
    const step = () => {
      if (lost) return;
      budget = costs.length < 3 ? 1e4 : 1.2e5; size();
      const from = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // waits for the frame
      costs.push(performance.now() - from);
      if (costs.length < 6) { requestAnimationFrame(step); return; }
      const trip = Math.min(...costs.slice(1, 3)), cost = Math.min(...costs.slice(3)); // the first also pays for setup
      if (cost > 50) return;
      budget = Math.min(2.2e6, Math.max(2.4e5, 1.1e5 * 14 / Math.max(.1, cost - trip))); size(); reveal();
    };
    requestAnimationFrame(step);
  };
  size(); measure();
  document.fonts.load(`800 100px ${FONT}`, '0123456789:').finally(attempt);
  };
  ready();
  };
  /* The page loads and is really on screen before the sea starts. */
  const idle = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 50));
  const painted = () => {
    const kinds = (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [];
    const kind = ['largest-contentful-paint', 'paint'].filter((k) => kinds.includes(k));
    if (!kind.length) { requestAnimationFrame(() => requestAnimationFrame(idle)); return; }
    const seen = new PerformanceObserver(() => { seen.disconnect(); idle(); });
    for (const type of kind) seen.observe({ type, buffered: true });
  };
  if (document.readyState === 'complete') painted(); else addEventListener('load', painted, { once: true });
})();
