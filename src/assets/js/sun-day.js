/* The day stage: one drawn sky and sea, the hour standing in the water, scroll or drag to move it. */
(() => {
  const start = () => {
  const day = document.querySelector('.day');
  const stage = day && day.querySelector('.day-stage');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const range = stage.querySelector('input');
  const out = stage.querySelector('output');
  const dial = stage.querySelector('.day-dial');
  const cards = [...day.querySelectorAll('.day-card')], says = [...day.querySelectorAll('.day-say, .day-homes, .day-sheet')], blocks = [...cards, ...says];
  const intro = day.querySelector('.day-open p:last-child'), bar = document.getElementById('sticky-book-bar');
  const texts = [intro, ...day.querySelectorAll('.day-say h2')];
  const face = { top: .4, bottom: .7 }; let held = false, letGo = 0, cx0 = .5, sink = 0, tight = false;
  const pause = stage.querySelector('.day-pause');
  const links = [...stage.querySelectorAll('.day-dial a')];
  const stops = [...day.querySelectorAll('[data-hour]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;

  const FRAG = `precision highp float;
uniform vec2 R; uniform float T, H, B; uniform vec4 W; uniform sampler2D X; uniform vec2 P; uniform float Y; uniform vec2 C;
float h21(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
vec3 g3(vec3 a,vec3 b,vec3 c,float k){ return k<.5?mix(a,b,k*2.):mix(b,c,k*2.-1.); }
float dusk, night, morn; vec2 sun; float asp;
vec3 sky(vec2 u, bool full){
  float k=clamp((1.-u.y)/(1.-B),0.,1.);
  vec3 d=k<.55?mix(vec3(.071,.408,.847),vec3(.247,.608,.949),k/.55):mix(vec3(.247,.608,.949),vec3(.663,.863,1.),(k-.55)/.45);
  d=mix(d,mix(vec3(.05,.34,.74),vec3(1.,.88,.72),smoothstep(.74,1.,k)),morn*.7);
  vec3 s=k<.58?mix(vec3(.231,.165,.471),vec3(.753,.259,.478),k/.58):k<.84?mix(vec3(.753,.259,.478),vec3(1.,.49,.271),(k-.58)/.26):mix(vec3(1.,.49,.271),vec3(1.,.757,.353),(k-.84)/.16);
  vec3 n=k<.6?mix(vec3(.027,.043,.141),vec3(.09,.137,.361),k/.6):mix(vec3(.09,.137,.361),vec3(.227,.247,.561),(k-.6)/.4);
  vec3 c=mix(mix(d,s,dusk),n,night);
  vec2 q=(u-sun)*vec2(asp,1.); float r=length(q);
  vec3 sc=mix(vec3(1.,.953,.77),vec3(1.,.86,.55),dusk);
  float on=1.-night;
  c+=sc*on*(exp(-r*mix(7.,4.2,dusk))*.42+exp(-r*20.)*.35);
  float rad=mix(.055,.105,dusk);
  c=mix(c,mix(vec3(1.),vec3(1.,.93,.70),dusk),smoothstep(rad+.0025,rad-.0025,r)*on*(full?1.:0.));
  if(full){
    vec2 cp=vec2(u.x*asp*1.5+T*.006,(u.y-B)*(3.2+2.*(1.-u.y)));
    float b=fbm(cp*1.25+vec2(3.,0.)), e=fbm(cp*2.6+b*1.7+vec2(T*.004,9.));
    float hgt=(u.y-B)/(1.-B);
    float cover=smoothstep(.50,.80,b*.62+e*.46+ .10*exp(-pow((hgt-.22)*5.,2.)));
    cover*=smoothstep(.0,.10,hgt)*mix(smoothstep(1.05,.35,hgt),smoothstep(asp>1.?.62:.32,.10,hgt),morn);
    float lit=smoothstep(.35,.8,fbm(cp*2.6+vec2(.10,-.16)+b*1.7));
    vec3 cl=mix(vec3(1.),vec3(.70,.82,.95),lit*.75);
    cl=mix(cl,mix(vec3(1.,.72,.50),vec3(.55,.20,.42),lit),dusk);
    cl=mix(cl,vec3(.12,.15,.36),night);
    c=mix(c,cl,cover*mix(.92,.75,dusk)*(1.-.55*night));
    c=mix(c,vec3(1.,.95,.76),smoothstep(rad+.0025,rad-.0025,r)*on*mix(.0,.86,dusk)); c+=vec3(1.,.62,.28)*exp(-r*6.)*.35*dusk*on;
    if(night>.01){ vec2 sp=u*vec2(asp,1.)*70.; float st=h21(floor(sp)); vec2 f=fract(sp)-.5;
      c+=night*step(.965,st)*smoothstep(.16,.0,length(f+(st-.98)*8.))*(1.-k)*(1.-cover)*(.6+.4*sin(T*.7+st*900.)); }
  }
  return c;
}
float glyph(vec2 u){ vec2 g=(u-W.xy)/W.zw; if(g.x<0.||g.x>1.||g.y<0.||g.y>1.) return 0.; return texture2D(X,vec2(g.x,1.-g.y)).a; }
vec4 letters(vec2 u){
  float a=glyph(u); float side=0.; vec2 dir=vec2(.0016/asp*1.6,.0011);
  if(a<.99) for(int i=1;i<=14;i++){ side=max(side,glyph(u-dir*float(i)*W.w*2.6)*(1.-float(i)*.02)); }
  float gy=clamp((u.y-W.y)/W.w,0.,1.);
  vec3 face=mix(vec3(.90,.96,1.),vec3(1.),smoothstep(.0,.6,gy));
  face=mix(face,mix(vec3(1.,.80,.62),vec3(1.,.97,.93),gy),dusk);
  face=mix(face,vec3(.80,.85,1.),night);
  vec3 sd=mix(vec3(.10,.38,.76),vec3(.36,.12,.36),dusk); sd=mix(sd,vec3(.07,.10,.30),night);
  sd*=.75+.5*gy;
  float al=max(a,side); return vec4(mix(sd,face,a),al);
}
vec2 waves(vec2 p,float z){
  vec2 n=vec2(0.); float a=1.; float t=T*.9;
  for(int i=0;i<7;i++){ float fi=float(i); float fr=1.1*pow(1.75,fi);
    vec2 d=vec2(sin(fi*2.4+.6)*.55,cos(fi*1.3)); d=normalize(d+vec2(0.,.6));
    float w=dot(p,d)*fr*3.+t*(1.1+fi*.45)+vn(p*fr*.7+fi*9.)*3.2;
    float s=cos(w); n+=d*s*a; a*=.66; }
  return n/(1.+z*.10);
}
void main(){
  vec2 u=gl_FragCoord.xy/R; asp=R.x/R.y;
  dusk=smoothstep(16.2,18.2,H)*(1.); night=smoothstep(18.9,20.4,H); morn=1.-smoothstep(8.,10.6,H);
  float sk=clamp((H-13.)/(18.6-13.),0.,1.35);
  sun=vec2(asp>1.?.70-.05*sk:.62, mix(1.25,B+.055,sk));
  vec3 c;
  float hz=B;
  if(u.y>hz){ c=sky(u,true);
    /* the sky deepens behind white type, so it always reads */
    float m=smoothstep(C.x-.09,C.x-.005,u.y)*C.y*(1.-night);
    vec3 dp=mix(mix(vec3(.05,.33,.73),vec3(.07,.40,.83),1.-morn),c*vec3(.78,.54,.60),dusk);
    c=mix(c,dp,m*mix(.93,1.,dusk)); }
  else{
    float d=hz-u.y; float z=.085/(d+.0045);
    vec2 p=vec2((u.x-.5)*asp*z*3.4,z*2.6);
    vec2 n=waves(p,z);
    vec2 m=(u-P)*vec2(asp,1.); float pr=length(m*vec2(1.,2.2)); n+=normalize(m+1e-4)*sin(pr*70.-T*7.)*exp(-pr*9.)*1.6*step(0.,P.y);
    float near=clamp(d/hz,0.,1.);
    vec2 ru=vec2(u.x+n.x*(.004+.016*near), hz+d*.9+abs(n.y)*(.012+.10*near)+.004);
    vec3 refl=sky(vec2(ru.x,min(ru.y,.99)),false);
    float fres=clamp(.86-.62*near+n.y*.20,.10,.95);
    vec3 deep=mix(vec3(.043,.310,.702),vec3(.06,.58,.70),smoothstep(.05,1.,near)*(1.-.35*morn));
    deep=mix(deep,vec3(.20,.07,.30),dusk); deep=mix(deep,vec3(.02,.04,.15),night);
    deep*=.88+.24*n.y;
    c=mix(deep,refl,fres);
    float gx=(u.x-sun.x-n.x*.03)*asp; float wid=mix(.05,.20,near)*mix(2.2,1.,dusk);
    float gl=exp(-gx*gx/(wid*wid));
    float sp=smoothstep(.72,1.25,n.y*.75+n.x*.25+vn(p*5.+T*.8)*.6);
    c+=mix(vec3(1.),vec3(1.,.74,.38),dusk)*gl*sp*mix(.28,1.15,dusk)*(1.-night);
    float col=exp(-gx*gx/(wid*wid*.30))*smoothstep(-.35,.75,n.y+n.x*.4+sin(z*9.+T)*.25);
    c=mix(c,vec3(1.,.88,.56),col*.80*dusk*(1.-night)*smoothstep(1.15,.1,near));
    c+=vec3(1.)*smoothstep(1.30,1.62,n.y+vn(p*7.-T*.6)*.5)*.32*(1.-dusk)*(1.-night)*near;
    c+=vec3(.6,.7,1.)*night*exp(-pow((u.x-.5)*asp*2.,2.))*sp*.25;
    /* reflection of the hour, broken up by the waves */
    float yb=Y; if(u.y<yb+.02){
      vec2 lu=vec2(u.x+n.x*.010*(1.+3.*near), yb+(yb-u.y)*1.18+n.y*.018);
      vec4 L=letters(lu); float fade=smoothstep(.62,.0,(yb-u.y)/W.w)*.62; c=mix(c,L.rgb,L.a*fade*step(u.y,yb+n.y*.004));
    }
  }
  float wl=Y; vec2 pw=vec2((u.x-.5)*asp*9.,0.);
  float ln=wl+(sin(pw.x*3.+T*1.4)+sin(pw.x*7.1-T*1.9)*.5)*.0026;
  if(u.y>ln){ vec4 L=letters(u); c=mix(c,L.rgb,L.a); }
  else { float e=smoothstep(.010,.0,ln-u.y); c+=e*letters(vec2(u.x,wl+.012)).a*.35*(1.-.5*night); }
  c+=(h21(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(c,1.);
}`;
  let pr, U;
  const link = () => {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(pr, fs); gl.linkProgram(pr);
  };
  const build = () => {
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { return false; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  U = {}; for (const n of ['R', 'T', 'H', 'B', 'W', 'P', 'Y', 'C']) U[n] = gl.getUniformLocation(pr, n);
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
    dial.classList.toggle('is-away', !held && document.activeElement !== range && [intro, ...blocks].some((el) => { const r = el.getBoundingClientRect(); return r.top < d.bottom && r.bottom > d.top - 30; }));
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
  range.addEventListener('pointerdown', () => { clearTimeout(letGo); dragging = held = true; wake(); });
  for (const e of ['pointerup', 'pointercancel']) range.addEventListener(e, () => { release(450); range.blur(); });
  range.addEventListener('input', () => { held = true; if (!dragging) release(700); scrollTo({ top: yAt(+range.value), behavior: 'instant' }); wake(); });
  /* With less motion the hour snaps from stop to stop, so each key press moves one stop. */
  const calm = () => { pause.hidden = still.matches; range.step = still.matches ? '1' : '.02'; };
  calm();
  pause.addEventListener('click', () => { running = !running; pause.setAttribute('aria-pressed', String(!running)); wake(); });
  if (matchMedia('(hover: hover)').matches) day.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ptr = [(e.clientX - r.left) / w, 1 - (e.clientY - r.top) / h]; }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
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
