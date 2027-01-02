// Best Time guide: rule out months and watch the umbrellas fall.
(()=>{
"use strict";
const DATA=JSON.parse(document.getElementById("climate").textContent);
const $=id=>document.getElementById(id);
const N=DATA.map(d=>d.month);
const coolest=d=>d.water;

/* THE RULES. Each returns the reason a month falls, or "" if it stands. */
const RULES={
 crowds:{short:"Crowds",say:"I hate crowds",test:d=>{
   const c=d.crowds;
   if(c==="Peak")return "Peak season crowds";
   if(/^Peak until/.test(c))return "Peak until mid month";
   if(/then peak/.test(c))return "Peak from mid month";
   if(/^High/.test(c))return "Busy weekends";
   return ""}},
 heat:{short:"Heat",say:"I wilt in heat",test:d=>d.high>=85?`Highs near ${Math.round(d.high)}°`:""},
 water:{short:"Cold water",say:"The kids will be in the water all day",test:d=>coolest(d)<75?`Gulf near ${Math.round(coolest(d))}°`:""},
 rain:{short:"Rain",say:"Rain every afternoon would ruin it",test:d=>d.rainDays>=8?`Rain on about ${Math.round(d.rainDays)} days`:""},
 storm:{short:"Storm risk",say:"I am not gambling on a storm",test:d=>
   /September|October/.test(d.month)?"Peak hurricane risk":
   d.month==="November"?"Hurricane season still on":
   /June|July|August/.test(d.month)?"In hurricane season":""},
 school:{short:"School calendar",say:"We can only do school breaks",test:d=>
   /March|April|June|July|August|November|December/.test(d.month)?"":"No common school break"}
};
/* Our order of preference when several are left. May and November are the balance. */
const PICK=["May","November","April","October","March","December","June","February","January","July","August","September"];
const TALK={
 January:["dry days near 73° and early sunsets","the Gulf averages about 63°, and it is peak season."],
 February:["the shelling after winter storms, and very little rain","the Gulf is still in the 60s, and it is peak season."],
 March:["dry, reliable beach weather near 78°","spring break crowds, and the Gulf is only about 71°."],
 April:["days near 83°, little rain and a Gulf that has warmed to about 77°","peak crowds last until mid month. Aim for the second half."],
 May:["a warm Gulf before the summer storms settle in, with moderate crowds","days reach 88°."],
 June:["a very warm Gulf and mornings that are usually sunny","highs near 90° and afternoon storms. Go midweek for quiet."],
 July:["the warmest water, and quiet weekdays","highs near 91°, afternoon storms and busy weekends."],
 August:["an 88° Gulf and only moderate crowds","it is the hottest month, with the most rain, in hurricane season."],
 September:["the quietest beaches of the year, and good value","it has the highest storm risk. Keep your dates flexible."],
 October:["quiet beaches, warm water and good value","hurricane risk is still at its peak. Keep your dates flexible."],
 November:["dry days near 80°, before the winter rush","the Gulf cools to about 72°, and hurricane season runs to the 30th."],
 December:["mild, dry days near 75°","the Gulf is in the 60s, and peak crowds arrive mid month."]
};
/* When nothing is left: how much each near miss would really cost you, 0 is nothing. */
const COST={
 crowds:d=>d.month==="April"?.3:d.month==="December"?.4:/^High/.test(d.crowds)?.6:1,
 heat:d=>(d.high-80)/12, water:d=>(80-coolest(d))/18, rain:d=>d.rainDays/12,
 storm:d=>d.month==="November"?.45:/September|October/.test(d.month)?1:.7, school:()=>2};

function judge(on){                       /* on: list of rule keys, oldest first */
 const fell=DATA.map(d=>{for(const k of on){const r=RULES[k].test(d);if(r)return{k,r}}return null});
 const left=N.filter((m,i)=>!fell[i]);
 const pick=PICK.find(m=>left.includes(m))||null;
 let give=null;
 if(!left.length)for(const k of on){
  const back=DATA.filter(d=>on.every(j=>j===k||!RULES[j].test(d)));
  for(const d of back){const c=COST[k](d);if(!give||c<give.c)give={k,c,best:d.month,back:back.map(b=>b.month)}}
 }
 return{fell,left,pick,give};
}
function names(list,join="or"){             /* "May or August to November", wrapping past December */
 const has=N.map(m=>list.includes(m)),runs=[];
 if(has.every(Boolean))return"any month";
 for(let i=0;i<12;i++)if(has[i]&&!has[(i+11)%12]){let j=i;while(has[(j+1)%12])j++;runs.push([i,j])}
 const parts=runs.flatMap(([a,b])=>b-a>1?[N[a]+" to "+N[b%12]]:b>a?[N[a],N[b%12]]:[N[a]]);
 return parts.length>1?parts.slice(0,-1).join(", ")+(parts.some(p=>p.includes(" to "))?", ":" ")+join+" "+parts.at(-1):parts[0];
}
const start={answer:$("answer").textContent,why:$("why").innerHTML,status:$("status").textContent};
function words(on){
 const v=judge(on);
 if(!on.length)return{...v,answer:start.answer,why:start.why};
 if(v.left.length){
  let [good,catchy]=TALK[v.pick];if(v.pick==="April"&&on.includes("school"))catchy="peak crowds last until mid month, and many spring breaks fall in that busy half. Check your school calendar first.";const one=v.left.length===1;
  return{...v,answer:names(v.left),why:one
   ?`The last month standing. You get ${good}. <b>The catch:</b> ${catchy}`
   :`${v.left.length===2?"Two":"Of these "+v.left.length+","} we would take ${v.pick} for ${good}. <b>The catch:</b> ${catchy}`.replace("Two we","Of the two, we")};
 }
 const g=v.give,rest=g.back.length>1;
 return{...v,answer:"You just canceled the year",why:`Not one month survives that list. Give up <b>“${RULES[g.k].say}”</b> and ${rest?names(g.back,"and")+" get":g.best+" gets"} back up. ${rest?"We would take "+g.best+". ":""}${g.best==="April"&&g.k==="crowds"&&!on.includes("school")?"Its crowds thin after mid month, so aim for the second half.":""}`};
}

/* ---- the page ---- */
const items=[...$("months").children],stands=items.map(li=>li.querySelector(".note").innerHTML);
let on=[];
function update(changed,adding){
 const before=scene.up.filter(Boolean).length,w=words(on);
 $("answer").textContent=w.answer;
 $("answer").classList.toggle("long",w.answer.length>17);
 $("why").innerHTML=w.why;
 items.forEach((li,i)=>{const f=w.fell[i];li.classList.toggle("out",!!f);
  li.querySelector(".note").innerHTML=f?`<span class="sr">is out: </span>${f.r}`:stands[i]});
 document.querySelectorAll("#no button").forEach(b=>b.setAttribute("aria-pressed",on.includes(b.dataset.k)));
 const n=w.left.length,diff=Math.abs(before-n);
 const tail=n?n+" left.":"none left.";
 let s=start.status;
 if(on.length)s=!changed?tail:RULES[changed].short+": "+(diff||"none")+(adding?(diff?" down, ":" new, "):" back up, ")+tail;
 $("status").textContent=s;
 $("again").classList.toggle("on",on.length>0);
 const g=$("giveup");g.classList.toggle("on",!n);
 if(!n){g.dataset.k=w.give.k;g.textContent=w.give.k==="crowds"?"Fine, I can take some crowds":`Give up “${RULES[w.give.k].say}”`}
 $("live").textContent=(on.length?s+" ":"All twelve months are standing. ")+$("answer").textContent+". "+$("why").textContent;
 const m=on.length?w.pick:"May",g2=$("go");g2.hidden=!m;if(m){g2.dataset.month=m;g2.firstElementChild.textContent="See a week in "+m}
 scene.set(w.fell.map(f=>!f));
}
$("no").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k,add=!on.includes(k);on=add?[...on,k]:on.filter(x=>x!==k);update(k,add)});
$("again").addEventListener("click",()=>{on=[];update();document.querySelector("#no button").focus({preventScroll:true})});
$("giveup").addEventListener("click",e=>{const k=e.currentTarget.dataset.k;on=on.filter(x=>x!==k);update(k,false);document.querySelector(`#no [data-k=${k}]`).focus({preventScroll:true})});

/* ---- twelve umbrellas, worked out in 3D and drawn flat ---- */
const scene=(()=>{
 const cv=$("sand"),cx=cv.getContext("2d"),calm=matchMedia("(prefers-reduced-motion:reduce)");
 const EL=.5,SE=Math.sin(EL),CE=Math.cos(EL),RIB=.66,G=8,LIE=1.5;
 const L=(()=>{const v=[-.4,-.1,.86],m=Math.hypot(...v);return v.map(a=>a/m)})();
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const RAMP=[[72,[38,98,170]],[77,[58,146,190]],[81,[72,170,150]],[86,[240,186,72]],[89,[236,130,62]],[92,[212,66,52]]];
 const heat=h=>{for(let i=1;i<RAMP.length;i++)if(h<=RAMP[i][0])return mix(RAMP[i-1][1],RAMP[i][1],Math.max(0,(h-RAMP[i-1][0])/(RAMP[i][0]-RAMP[i-1][0])));return RAMP.at(-1)[1]};
 const crowd=c=>c==="Peak"?5:/peak|Peak/.test(c)?4:/^High/.test(c)?4:c==="Moderate"?2:c==="Low"?0:1;
 const SPOT=[[-.6,.02,.45],[.64,.04,-.35],[-.86,.5,-.25],[.3,-.06,.15],[.84,.56,.4]];
 const TOWEL=["#e9b9a6","#a9c9dc","#f0d9a0","#b9d3bf","#d3c2dd"];
 const U=DATA.map((d,i)=>{const lean=/September|October/.test(d.month)?.3:/June|July|August/.test(d.month)?.15:d.month==="November"?.1:.02*(i%3-1);
  const side=i%2?1:-1;
  return{col:heat(d.high),towels:crowd(d.crowds),lean,dir:side>0?-.22:Math.PI+.2,spin:i*.37,o:1,vo:0,t:lean,vt:0,wait:0,up:true,tw:1,mine:0,dust:0}});
 let W=0,H=0,S=50,foot=[],raf=0,last=0;
 function size(){
  const r=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2.5);W=r.width;H=r.height;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);
  const cell=items[0].getBoundingClientRect(),f=parseFloat(getComputedStyle(items[0]).getPropertyValue("--foot"));
  S=Math.min(cell.width*.66,f*.96);
  foot=items.map(li=>{const c=li.getBoundingClientRect();return[c.left-r.left+c.width/2,c.top-r.top+f]});
  draw();
 }
 function one(u,[fx,fy]){
  const lying=Math.max(0,(u.t-.4)/(LIE-.4)),ca=Math.cos(u.dir),sa=Math.sin(u.dir),st=Math.sin(u.t),ct=Math.cos(u.t);
  /* a fallen umbrella rests across the middle of its own spot */
  const ox=-ca*.5*lying,oy=.2*lying;
  const world=(x,y,z)=>{const a=x*ca+y*sa,b=-x*sa+y*ca,a2=a*ct+z*st,z2=-a*st+z*ct;return[a2*ca-b*sa+ox,a2*sa+b*ca+oy,Math.max(z2,-.02)+.05*lying]};
  const scr=p=>[fx+p[0]*S,fy-(p[1]*SE+p[2]*CE)*S];
  const gnd=p=>[fx+(p[0]-p[2]*L[0]/L[2])*S,fy-(p[1]-p[2]*L[1]/L[2])*SE*S];
  const th=.1+(1.07-.1)*u.o,rim=[],mid=[],sc=[];
  const rr=RIB*Math.sin(th),rz=1-RIB*Math.cos(th),mr=RIB*.55*Math.sin(th*1.16),mz=1-RIB*.55*Math.cos(th*1.16)+.02;
  for(let i=0;i<G;i++){const a=u.spin+i*2*Math.PI/G,b=a+Math.PI/G,q=.9;
   rim.push(world(Math.cos(a)*rr,Math.sin(a)*rr,rz));mid.push(world(Math.cos(a)*mr,Math.sin(a)*mr,mz));
   sc.push(world(Math.cos(b)*rr*q,Math.sin(b)*rr*q,rz+.035*u.o))}
  const top=world(0,0,1.03),tip=world(0,0,1.11),base=world(0,0,0);
  /* towels: the crowd */
  if(u.tw>.01)for(let i=0;i<u.towels;i++)towel(fx,fy,SPOT[i],TOWEL[(i+u.towels)%5],u.tw,1);
  if(u.mine>.01)towel(fx,fy,[.42,-.26,-.18],"mine",1,u.mine);
  /* shadow */
  const hull=convex(rim.concat(mid,[top]).map(gnd)),c=hull.reduce((a,p)=>[a[0]+p[0]/hull.length,a[1]+p[1]/hull.length],[0,0]);
  for(const g of [1.09,1.045,1,.95]){cx.beginPath();hull.forEach((p,i)=>{const x=c[0]+(p[0]-c[0])*g,y=c[1]+(p[1]-c[1])*g;i?cx.lineTo(x,y):cx.moveTo(x,y)});cx.closePath();cx.fillStyle="rgba(38,46,72,.085)";cx.fill()}
  line(gnd(base),gnd(top),S*.035,"rgba(38,46,72,.26)");
  /* gores, furthest first */
  const gores=[];
  for(let i=0;i<G;i++){const j=(i+1)%G,A=mid[i],B=mid[j];
   const e1=sub(rim[i],top),e2=sub(rim[j],top);let n=cross(e1,e2);const m=Math.hypot(...n)||1;n=n.map(v=>v/m);
   const depth=(rim[i][1]+rim[j][1])/2*CE-(rim[i][2]+rim[j][2])/2*SE;
   gores.push({i,j,A,B,n,depth,face:-n[1]*CE+n[2]*SE})}
  gores.sort((a,b)=>b.depth-a.depth);
  let poled=false;const pole=()=>{poled=true;line(scr(base),scr(top),Math.max(2,S*.038),"#80705f");line(scr(base),scr(top),Math.max(.7,S*.012),"#b9a892")};
  for(const g of gores){if(u.o>.6&&g.face<.15)continue;if(!poled&&g.face>0)pole();
   const lit=Math.max(0,g.n[0]*L[0]+g.n[1]*L[1]+g.n[2]*L[2]),f=g.face>0?.58+.47*lit:.55;
   const base=g.i%2?[250,249,246]:u.col,rgb=base.map(v=>Math.min(255,v*f)|0);
   const T=scr(top),a=scr(g.A),b=scr(g.B),r1=scr(rim[g.i]),r2=scr(rim[g.j]),m=scr(sc[g.i]);
   const via=(p,q,r)=>[2*p[0]-(q[0]+r[0])/2,2*p[1]-(q[1]+r[1])/2],ca1=via(a,T,r1),cb=via(b,T,r2),cm=via(m,r1,r2);
   cx.beginPath();cx.moveTo(...T);cx.quadraticCurveTo(...ca1,...r1);cx.quadraticCurveTo(...cm,...r2);cx.quadraticCurveTo(...cb,...T);cx.closePath();
   cx.fillStyle=cx.strokeStyle=`rgb(${rgb})`;cx.lineWidth=.6;cx.fill();cx.stroke()}
  if(!poled)pole();
  line(scr(top),scr(tip),Math.max(2,S*.035),"#6d5f50");
  if(u.dust>0){const k=1-u.dust;for(let i=0;i<12;i++){const a=i*2.4,d=(.2+.45*k)*(1+(i%3)*.2);cx.beginPath();cx.arc(fx+(Math.cos(a)*d+ca*.2)*S,fy-(oy+Math.sin(a)*d*.35+k*(1-k)*.5)*S*.8,S*(.02+.015*(i%3)),0,7);cx.fillStyle=`rgba(150,146,150,${.5*u.dust})`;cx.fill()}}
 }
 function towel(fx,fy,[x,y,a],col,alpha,roll){
  const w=.27,h=.62*roll,c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[fx+(x+u*c-v*s)*S,fy-(y+u*s+v*c)*SE*S];
  const quad=(u0,u1,v0,v1,f)=>{cx.beginPath();[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].forEach(([p,q],i)=>i?cx.lineTo(...P(p,q)):cx.moveTo(...P(p,q)));cx.closePath();cx.fillStyle=f;cx.fill()};
  cx.globalAlpha=alpha;const t=.31;
  quad(-w/2+.02,w/2+.025,t-h-.03,t,"rgba(38,46,72,.2)");
  if(col==="mine"){quad(-w/2,w/2,t-h,t,"#fff");for(let i=0;i<3;i++)quad(-w/2+w*(i*2+.5)/6,-w/2+w*(i*2+1.5)/6,t-h,t,"#1f6ae0")}
  else{quad(-w/2,w/2,t-h,t,col);quad(-w/2,w/2,t-h*.16,t-h*.09,"#ffffffa0");quad(-w/2,w/2,t-h*.91,t-h*.84,"#ffffffa0")}
  cx.globalAlpha=1;
 }
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function line(a,b,w,c){cx.beginPath();cx.moveTo(...a);cx.lineTo(...b);cx.lineWidth=w;cx.lineCap="round";cx.strokeStyle=c;cx.stroke()}
 function convex(p){p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const k=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const half=q=>{const h=[];for(const x of q){while(h.length>1&&k(h.at(-2),h.at(-1),x)<=0)h.pop();h.push(x)}h.pop();return h};return half(p).concat(half(p.reverse()))}
 function draw(){cx.clearRect(0,0,W,H);U.forEach((u,i)=>one(u,foot[i]))}
 function step(u,dt){
  if(u.wait>0){u.wait-=dt;return true}
  if(!u.up){
   u.o+=(0-u.o)*Math.min(1,dt*17);u.tw=Math.max(0,u.tw-dt*5);u.vo=0;
   if(u.o<.3){u.vt+=dt*(5+30*Math.sin(Math.max(.06,u.t)));u.t+=u.vt*dt;
    if(u.t>=LIE){u.t=LIE;if(u.vt>2.4){u.dust=u.dust||1;u.vt*=-.24}else u.vt=0}}
  }else{
   u.vt+=(-150*(u.t-u.lean)-17*u.vt)*dt;u.t+=u.vt*dt;
   if(u.t<.7){u.vo+=(-230*(u.o-1)-17*u.vo)*dt;u.o=Math.max(0,u.o+u.vo*dt)}
   u.tw=Math.min(1,u.tw+dt*4);
  }
  if(u.dust>0)u.dust=Math.max(0,u.dust-dt*2.4);
  const goal=u.up&&u.last?1:0;u.mine+=(goal-u.mine)*Math.min(1,dt*7);
  const rest=u.up?Math.abs(u.t-u.lean)<.002&&Math.abs(u.o-1)<.002&&Math.abs(u.vo)<.02&&Math.abs(u.vt)<.02&&u.tw===1:u.t===LIE&&u.vt===0&&u.o<.004&&u.tw===0;
  return!(rest&&u.dust===0&&Math.abs(goal-u.mine)<.004);
 }
 function snap(u){u.o=u.up?1:0;u.t=u.up?u.lean:LIE;u.vo=u.vt=u.dust=u.wait=0;u.tw=u.up?1:0;u.mine=u.up&&u.last?1:0}
 function tick(now){let dt=Math.min(.034,(now-last)/1000||.016),busy=false;last=now;
  for(const u of U){let b=false;for(let i=0;i<2;i++)b=step(u,dt/2);busy=b||busy}
  draw();raf=busy?requestAnimationFrame(tick):0}
 const go=()=>{if(calm.matches){U.forEach(snap);draw()}else if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
 return{
  get up(){return U.map(u=>u.up)},get busy(){return!!raf},
  set(v){let q=0;const n=v.filter(Boolean).length;U.forEach((u,i)=>{if(u.up!==v[i]){u.up=v[i];u.wait=.055*q++;if(u.up)u.vt=0}u.last=n===1&&v[i]});go()},
  boot(){size();new ResizeObserver(size).observe($("months"));
   if(!calm.matches){U.forEach((u,i)=>{u.o=.12;u.wait=.15+i*.045});go()}}
 };
})();
scene.boot();

// The saved-offer bar waits until both tools are off screen, so it never covers their controls.
const tools=new Set();
const watch=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?tools.add(e.target):tools.delete(e.target));document.documentElement.classList.toggle("bt-past",!tools.size)});
document.querySelectorAll(".bt .year,.bt .wk").forEach(e=>watch.observe(e));
// Print the whole guide, folds included.
let shut=[];
addEventListener("beforeprint",()=>{shut=[...document.querySelectorAll(".bt details:not([open])")];shut.forEach(d=>{d.open=true})});
addEventListener("afterprint",()=>{shut.forEach(d=>{d.open=false});shut=[]});
})();
