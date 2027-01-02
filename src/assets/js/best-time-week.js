// Best Time guide: one week on the island, hour by hour, from monthly averages.
(() => {
'use strict';
const $ = id => document.getElementById(id), C = JSON.parse($('climate').textContent);
const RM = matchMedia('(prefers-reduced-motion:reduce)');
const DAY = 864e5, MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const utc = (y,m,d) => Date.UTC(y,m,d), clamp = (v,a,b) => Math.min(b,Math.max(a,v)), mix = (a,b,t) => a+(b-a)*t;
const ss = (a,b,x) => { x = clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };

/* ---------- averages for any date: straight line between mid-month points ---------- */
const dim = m => [31,28.25,31,30,31,30,31,31,30,31,30,31][m];
const doy = t => { const d = new Date(t); return (t-utc(d.getUTCFullYear(),0,1))/DAY; };
const air = [], gulf = []; let acc = 0;
C.forEach((c,m) => { air.push([acc+dim(m)/2,c.high,c.low,c.rainDays/dim(m)]); gulf.push([acc+dim(m)/2,c.water]); acc += dim(m); });
const at = (pts,x,k) => { for (let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length], bx=b[0]+(i===pts.length-1?365.25:0); const xx = x<pts[0][0]?x+365.25:x; if (xx>=a[0]&&xx<=bx) return mix(a[k],b[k],(xx-a[0])/(bx-a[0])); } return pts[0][k]; };
const week7 = (pts,t,k) => { let s=0; for (let i=0;i<7;i++) s+=at(pts,doy(t+i*DAY),k); return s/7; };

/* ---------- sun, Bradenton ---------- */
const LAT = 27.5*Math.PI/180, LON = -82.57;
const nth = (y,m,wd,n) => { const f = new Date(utc(y,m,1)).getUTCDay(); return utc(y,m,1+(wd-f+7)%7+(n-1)*7); };
const dst = t => { const y = new Date(t).getUTCFullYear(); return t>=nth(y,2,0,2) && t<nth(y,10,0,1); };
function sun(t){
  const g = 2*Math.PI/365.25*(doy(t)+.5);
  const eq = 229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const dec = .006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const ha = Math.acos(Math.cos(90.833*Math.PI/180)/(Math.cos(LAT)*Math.cos(dec))-Math.tan(LAT)*Math.tan(dec))*180/Math.PI;
  const noon = 720-4*LON-eq+(dst(t)?-240:-300);
  return {dec, noon:noon/60, rise:(noon-4*ha)/60, set:(noon+4*ha)/60};
}
const altAt = (s,h) => Math.asin(Math.sin(LAT)*Math.sin(s.dec)+Math.cos(LAT)*Math.cos(s.dec)*Math.cos((h-s.noon)*Math.PI/12))*180/Math.PI;
const clock = (h,ap=true) => { let m = Math.round(h*60); return ((Math.floor(m/60)+11)%12+1)+':'+String(m%60).padStart(2,'0')+(ap?' pm':''); };

/* ---------- crowds, from the words in the guide ---------- */
const crowd = t => { const d=new Date(t), m=d.getUTCMonth(), x=d.getUTCDate();
  if (m<3||(m===3&&x<=15)||(m===11&&x>=15)) return 'peak'; if (m===3) return 'thin'; if (m===4) return 'may'; if (m<7) return 'summer';
  if (m===7) return 'aug'; if (m<10) return 'low'; return m===10?'nov':'dec'; };
const LVL = {peak:1,thin:.62,may:.42,summer:.66,aug:.42,low:.1,nov:.24,dec:.4};
const CW = {peak:['Busy','Peak season. Beach parking fills by mid morning.'],thin:['Easing','The peak crowd is thinning out.'],may:['Moderate','Warm days, lighter crowds.'],summer:['Mixed','Weekends fill up. Midweek is quiet.'],aug:['Moderate','Room to spread out.'],low:['Quiet','The emptiest beaches of the year.'],nov:['Quiet side','Before the winter rush.'],dec:['Moderate','Until the holidays.']};
const CB = {
 peak:['Get to the beach early.','This is peak season, mid December to mid April. Beach parking fills by mid morning.'],
 thin:['The crowd is thinning out.','Peak season ends around the middle of April, so there is a little more room every week.'],
 may:['Room to put the towels down.','Most of the winter visitors have gone. May is one of the two best balanced months.'],
 summer:['Go midweek if you can.','Weekends and school breaks fill up. Weekdays are quiet.'],
 aug:['Room to put the towels down.','Crowds are moderate in August, and the mornings are usually sunny.'],
 low:['You may have the sand to yourselves.','September and October are the quietest months, and usually the best value.'],
 nov:['Easy going on the beach.','Quiet to moderate, before the winter rush. November is one of the two best balanced months.'],
 dec:['Some room, for now.','Crowds are moderate until the holidays bring everyone back in mid December.']};

/* ---------- weeks ---------- */
const now = new Date(), today = utc(now.getFullYear(),now.getMonth(),now.getDate());
const first = today+((6-new Date(today).getUTCDay()+7)%7)*DAY, N = 53;
const fmt = t => MON[new Date(t).getUTCMonth()]+' '+new Date(t).getUTCDate();
const span = t => { const e=t+7*DAY; return fmt(t)+' to '+(new Date(t).getUTCMonth()===new Date(e).getUTCMonth()?new Date(e).getUTCDate():fmt(e)); };
function make(i){
  const t = first+i*7*DAY, mid = t+3*DAY, s = sun(mid), w = {i,t,label:span(t),s};
  w.hi = Math.round(week7(air,t,1)); w.lo = Math.round(week7(air,t,2)); w.rain = week7(air,t,3)*7; w.gulf = Math.round(week7(gulf,t,1));
  w.set = clock(s.set); w.c = crowd(mid);
  let l=0; for (let k=-9;k<=9;k+=3) l+=LVL[crowd(mid+k*DAY)]; w.lvl=l/7;
  const m = new Date(mid).getUTCMonth(); w.m=m; w.storm = m>4&&m<11; w.risk = m===8||m===9;
  w.shift = dst(t)!==dst(t+7*DAY);
  w.rainy = w.rain<1.2?'about 1 day of the 7':w.rain<1.75?'1 or 2 days of the 7':w.rain<2.3?'about 2 days of the 7':'2 or 3 days of the 7';
  return w;
}
const W = Array.from({length:N},(_,i)=>make(i));

/* ---------- the day, in words ---------- */
function swim(g){ return g<67?['The Gulf is for wading.','About '+g+'°, too cool for most people to swim far. Fine for walking in up to your knees.','Wading water']:
 g<72?['A quick dip, for the brave.','The Gulf averages about '+g+'°. Fine for wading, cool for a long swim.','A quick dip']:
 g<78?['Swimmable, once you are in.','The Gulf averages about '+g+'°. Cool at first, then fine.','Cool at first']:
 g<84?['Everybody swims.','The Gulf averages about '+g+'°, warm enough to stay in.','Easy swimming']:
 ['The Gulf is as warm as a bath.','About '+g+'°. Nobody has to be talked into it.','Bath warm']; }
function story(w){
  const wake = w.lo<57?'Sweater at breakfast, T-shirt by lunch.':w.lo<64?'Long sleeves first, short sleeves by lunch.':w.lo<71?'Shorts from breakfast on.':'Warm before anyone is up.';
  const busy = {peak:'the beaches are busy',thin:'the crowds are easing',may:'the crowds are moderate',summer:'weekdays are the quiet days',aug:'the crowds are moderate',low:'the beaches are quiet',nov:'the beaches are fairly quiet',dec:'the crowds are moderate'}[w.c];
  const sw = swim(w.gulf);
  let pm;
  if (w.risk) pm = [w.m===8?'Warm, quiet, and watch the forecast.':'Often fine. Still watch the forecast.','Highs near '+w.hi+'°, with rain on '+w.rainy+'. This is the riskiest stretch of hurricane season, so pick dates you can move.'];
  else if (w.rain>1.7) pm = ['Sunny morning, then thunder.','Highs near '+w.hi+'°. Expect rain on '+w.rainy+', usually an afternoon storm that passes quickly. Hurricane season is on, and peaks in September and October.'];
  else pm = [w.hi>=84?'Hot sun and a dry afternoon.':'Stay on the sand. It is usually dry.','Highs near '+w.hi+'°. Rain turns up on '+w.rainy+' on average.'+(w.storm?' Hurricane season runs through November 30, with the peak behind you.':'')];
  if (w.m===5&&w.rain<=1.7) pm[0] = 'Hot sun, with storms building.', pm[1] = 'Highs near '+w.hi+'°. Rain on '+w.rainy+', with afternoon storms building. Hurricane season starts June 1.';
  const eve = [w.s.set<18.2?'Dark early. Sunset is at '+clock(w.s.set,false)+'.':w.s.set>19.9?'Light until late. Sunset is at '+clock(w.s.set,false)+'.':'The sun goes down at '+clock(w.s.set,false)+'.',
   (w.lo<62?'Bring a jacket. Nights drop to about '+w.lo+'°.':w.lo<70?'A light layer is plenty. Nights drop to about '+w.lo+'°.':'No jacket needed. Nights stay near '+w.lo+'°.')+(w.shift?' The clocks change this week, so sunset moves by an hour.':'')];
  return [[wake,'An average day this week starts near '+w.lo+'° and gets to about '+w.hi+'°. The Gulf is near '+w.gulf+'° and '+busy+'.'],CB[w.c],[sw[0],sw[1]],pm,eve];
}
function brief(w,k){ const sw=swim(w.gulf);
  return [[w.hi+'°','by day, about '+w.lo+'° at night'],[CW[w.c][0],CW[w.c][1]],[w.gulf+'°',sw[2]+' in the Gulf'],
   [w.rain<1.2?'1 day':w.rain<1.75?'1 or 2':w.rain<2.3?'2 days':'2 or 3','of the 7 with rain'+(w.risk?'. Highest hurricane risk':w.storm?'. Hurricane season':'')],[clock(w.s.set,false),'pm sunset. Nights near '+w.lo+'°']][k]; }
const sentence = w => w.label+' on Anna Maria Island: usually about '+w.hi+'° by day and '+w.lo+'° at night. Gulf near '+w.gulf+'°. '+
  (w.risk?'Quiet, but peak hurricane risk. ':w.rain>1.7?'Sunny mornings, storms on '+w.rainy.replace(' of the 7','')+'. ':'Mostly dry. ')+{peak:'Busy beaches',thin:'Crowds easing',may:'Moderate crowds',summer:'Busy weekends, quiet weekdays',aug:'Moderate crowds',low:'Quiet beaches',nov:'Fairly quiet',dec:'Moderate crowds'}[w.c]+', sunset around '+w.set+'.';

/* ---------- state and loop ---------- */
let cur=clamp(Math.round((today+60*DAY-first)/(7*DAY)),0,N-1), keep=null, pos=0, vis=true, dirty=true, bw=0,bh=0,q=1, active=-1;
const vals=w=>({dec:w.s.dec,noon:w.s.noon,rise:w.s.rise,set:w.s.set,rain:w.rain,gulf:w.gulf,lvl:w.lvl});
let v=vals(W[cur]), kv=null, wake=0, tide=0;
const cv=$('gl'), fg=$('fg'), scene=$('scene'), sky=window.bestTimeSky({cv,fg,altAt,clamp,mix,ss,redraw:()=>poke()}), {look,paintGL,paintFG,ctx}=sky;
const WAVES=4800; // the water settles a few seconds after the last touch, so nothing moves on its own
function size(){const r=scene.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);bw=r.width;bh=r.height;fg.width=Math.round(bw*d);fg.height=Math.round(bh*d);ctx.setTransform(d,0,0,d,0,0);
  const g=Math.min(d,1.5,Math.sqrt(1.5e6/(bw*bh)))*q;cv.width=Math.round(bw*g);cv.height=Math.round(bh*g);dirty=true;}
let last=0,slow=0,drawn=0,raf=0;
function frame(ts){
  raf=0;if(!vis||document.hidden)return;
  const dt=Math.min(.1,(ts-last)/1000||.016);
  const goal=vals(W[cur]);let moving=false;const k=RM.matches?1:1-Math.exp(-dt*11);
  for(const n in goal){const e=goal[n]-v[n];if(Math.abs(e)>1e-3){v[n]+=e*k;moving=true;}else v[n]=goal[n];}
  if(moving)dirty=true;
  const waves=!RM.matches&&ts-wake<WAVES;if(waves)tide+=dt;
  // waves alone need only 24 frames a second
  if(dirty||(waves&&ts-drawn>41)){
    if(!RM.matches&&sky.on&&dirty&&ts-last<200){slow=slow*.9+(ts-last)*.1;if(slow>30&&q>.5){q*=.8;slow=16;size();}}
    const h5=RM.matches?Math.round(pos):pos,T=4+tide%3600,L=look(v,h5),K=keep!==null?look(kv,h5):null;
    if(sky.on){const hw=cv.width>>1;if(K){paintGL(0,hw,cv.height,K,T);paintGL(hw,cv.width-hw,cv.height,L,T);}else paintGL(0,cv.width,cv.height,L,T);}
    if(dirty){ctx.clearRect(0,0,bw,bh);if(K){paintFG(0,bw/2,bh,K);paintFG(bw/2,bw/2,bh,L);}else paintFG(0,bw,bh,L);}
    drawn=ts;dirty=false;
  }
  last=ts;if(waves||moving)go();
}
const go=()=>{if(!raf)raf=requestAnimationFrame(frame);};
const poke=()=>{dirty=true;wake=performance.now();go();};

/* ---------- controls ---------- */
const track=$('track'),stage=$('stage'),ms=[...$('day').children],inp=$('week'),hours=$('hours');
const names=['8 am','10 am','Noon','3 pm',''];
names.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+n+'</span>';b.onclick=()=>{if(loose){pos=i;show(i);poke();return;}const run=track.offsetHeight-stage.offsetHeight;scrollTo({top:track.getBoundingClientRect().top+scrollY+run*i/4+(i?1:0),behavior:RM.matches?'auto':'smooth'});};hours.append(b);});
// The day scrolls past a pinned scene only when the words and controls fit the screen together.
// On a short screen, or with large text, the scene sits in the page and the hours are plain buttons.
let loose=null;
const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;height:100svh;width:0';stage.append(probe);
function fit(){
  const h=probe.offsetHeight||innerHeight,panel=stage.querySelector('.panel').offsetHeight,day=$('day');
  const tight=h<500||day.offsetTop+day.offsetHeight>h-panel-24;
  if(tight!==loose){loose=tight;$('week-view').classList.toggle('loose',tight);if(tight){pos=Math.max(0,active);show(pos);}}
}
function show(a){if(a!==active){active=a;ms.forEach((m,k)=>m.classList.toggle('on',k===a));[...hours.children].forEach((b,k)=>k===a?b.setAttribute('aria-current','time'):b.removeAttribute('aria-current'));duo();shade();}}
function onScroll(){
  if(loose)return;
  const run=track.offsetHeight-stage.offsetHeight,p=clamp((-track.getBoundingClientRect().top)/run,0,1)*4,i=Math.min(3,Math.floor(p));
  const np=i+ss(.18,.82,p-i);if(np!==pos){pos=np;poke();}
  show(Math.round(p));
}
function duo(){ if(keep===null)return;[W[keep],W[cur]].forEach((w,k)=>{const [n,s]=brief(w,active),el=$('duo').children[k];el.innerHTML='<p class="d"></p><p class="n"></p><p class="s"></p>';el.children[0].textContent=w.label;el.children[1].textContent=n;el.children[2].textContent=s;}); }
// when a long line meets a short screen, a shade keeps the words readable over bright cloud
function shade(){ const els=keep===null?[ms[Math.max(0,active)].lastElementChild]:[0,1].map(k=>$('duo').children[k].lastElementChild).filter(Boolean),r=scene.getBoundingClientRect(),z=$('shade');
  const b=Math.max(0,...els.map(e=>e.getBoundingClientRect().bottom-r.top));z.style.height=b+48+'px';z.classList.toggle('on',b>r.height*(r.width>700?.472:.437)); }
let deb=0;
function set(i,say){
  cur=clamp(i,0,N-1);const w=W[cur],st=story(w);
  inp.value=cur;inp.setAttribute('aria-valuetext',w.label+'. High '+w.hi+', low '+w.lo+' degrees. Gulf '+w.gulf+'. Sunset '+w.set+'. '+CW[w.c][0]+'.');
  $('date').textContent=w.label;$('prev').disabled=false;
  ms.forEach((m,k)=>{m.children[0].textContent=k===4?'Sunset':names[k];m.children[1].textContent=st[k][0];m.children[2].textContent=st[k][1];});
  hours.lastChild.firstChild.textContent=w.set;
  $('msg').textContent=keep===null?sentence(w)+' Averages, not a forecast.':sentence(W[keep])+'\n\nOr '+sentence(w)+'\n\nAverages, not a forecast. Which one?';
  const ht=w.lo<62?['Plan on pool heat','Nights average about '+w.lo+'° for '+w.label+', and an unheated pool follows the weather.']:w.lo<69?['Pool heat is a maybe','Days near '+w.hi+'° help, but nights still drop to about '+w.lo+'° for '+w.label+'. Heat is worth it if you swim early or late.']:['You can probably skip pool heat','Nights stay near '+w.lo+'° and days reach about '+w.hi+'° for '+w.label+'.'];
  $('heatH').textContent=ht[0];$('heatP').textContent=ht[1];$('ask').textContent='Call about '+w.label;$('said').textContent='';
  duo();shade();poke();
  if(say){clearTimeout(deb);deb=setTimeout(()=>{$('wlive').textContent=w.label+'. '+st[Math.max(0,active)].join(' ');},500);}
}
// Back can restore the slider after this script ran
addEventListener('pageshow',()=>{if(+inp.value!==cur)set(+inp.value);});
inp.oninput=()=>set(+inp.value);inp.onchange=()=>{$('breaks').selectedIndex=0;};
$('prev').onclick=()=>set((cur+N-1)%N,1);$('next').onclick=()=>set((cur+1)%N,1);
// Page Up / Page Down move about a month
inp.addEventListener('keydown',e=>{const d={PageUp:4,PageDown:-4}[e.key];if(d){e.preventDefault();set(cur+d);}});
$('cmp').onclick=()=>{const on=keep===null;
  if(on){keep=cur;kv=vals(W[keep]);}else keep=null;
  stage.classList.toggle('two',on);$('cmp').textContent=on?'One week':'Compare';
  $('kept').hidden=!on;if(on)$('kept').style.left=keep/(N-1)*100+'%';
  set(on?(cur+4)%N:cur);$('wlive').textContent=on?'Comparing '+W[keep].label+' with '+W[cur].label+'. Move the slider to change the second week.':'Showing one week.';};
$('copy').onclick=async()=>{const t=$('msg').textContent;let ok=false;try{await navigator.clipboard.writeText(t);ok=true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy');}catch(e2){}a.remove();$('copy').focus();}
  $('said').textContent=ok?'Copied. Paste it in the chat.':'Press and hold the message to copy it.';};
// breaks
const easter=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return utc(y,Math.floor(n/31)-1,n%31+1);};
const B=[["Presidents' week",y=>nth(y,1,1,3)],['Mid March spring break',y=>utc(y,2,17)],['Easter',easter],['Memorial Day',y=>{const l=nth(y,4,1,5);return new Date(l).getUTCMonth()===4?l:nth(y,4,1,4);}],['Fourth of July',y=>utc(y,6,4)],['Labor Day',y=>nth(y,8,1,1)],['Columbus Day',y=>nth(y,9,1,2)],['Thanksgiving',y=>nth(y,10,4,4)],['Christmas',y=>utc(y,11,25)],["New Year's",y=>utc(y,0,1)]];
const sel=$('breaks');sel.append(new Option('School breaks and holidays',''));
B.map(([n,f])=>{const y=now.getFullYear();for(const yy of [y,y+1]){const i=Math.floor((f(yy)-first)/(7*DAY));if(i>=0&&i<N)return [i,n];}}).filter(Boolean).sort((a,b)=>a[0]-b[0]).forEach(([i,n])=>sel.append(new Option(n+': '+W[i].label,i)));
sel.onchange=()=>{if(sel.value!=='')set(+sel.value,1);sel.selectedIndex=0;};
// year strip
(()=>{const mk=$('marks'),pc=t=>(t-first)/(7*DAY)/(N-1)*100,add=(tag,cls,l,r)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(l!=null)e.style.left=l+'%';if(r!=null)e.style.width=r+'%';mk.append(e);return e;};
  add('i','base');const y0=new Date(first).getUTCFullYear();
  for(const y of [y0,y0+1]){const a=clamp(pc(utc(y,5,1)),0,100),b=clamp(pc(utc(y,11,1)),0,100);if(b>a)add('i','storm',a,b-a);}
  for(let k=0;k<13;k++){const d=new Date(first),t=utc(d.getUTCFullYear(),d.getUTCMonth()+k,15),l=pc(t);if(l>=-1&&l<=101)add('b','',l).textContent=MON[new Date(t).getUTCMonth()][0];}
  const kt=add('i','kept');kt.id='kept';kt.hidden=true;mk.setAttribute('aria-hidden','true');})();

addEventListener('scroll',onScroll,{passive:true});
new ResizeObserver(()=>{fit();size();onScroll();shade();go();}).observe(scene);
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)poke();}).observe(stage);
document.addEventListener('visibilitychange',poke);RM.addEventListener('change',poke);
set(cur);fit();size();onScroll();go();if(document.fonts)document.fonts.ready.then(()=>{fit();shade();});
// from an umbrella to a week in that month
document.querySelectorAll('[data-month]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();
  const m=C.findIndex(c=>c.month===b.dataset.month);let best=0,gap=99;const mid=m===3?21:15; // April's advice is its quieter second half
 
  W.forEach((w,i)=>{const d=new Date(w.t+3*DAY);if(d.getUTCMonth()===m){const g=Math.abs(d.getUTCDate()-mid);if(g<gap){gap=g;best=i;}}});
  set(best,1);$('week-title').focus({preventScroll:true});
  scrollTo({top:track.getBoundingClientRect().top+scrollY,behavior:RM.matches?'auto':'smooth'});}));
})();
