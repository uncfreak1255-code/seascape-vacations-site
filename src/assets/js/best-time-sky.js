// Best Time guide: draws the beach for one week and hour. WebGL sky and sea, with a plain canvas fallback.
window.bestTimeSky=({cv,fg,altAt,clamp,mix,ss,redraw})=>{
/* ---------- picture: colours by real sun height ---------- */
const hex = h => [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const KEY = [ // sun height, top, middle, horizon, light
 [0,'#232a55','#6b4272','#ff9d56','#ffb48e'],[4,'#2a3c70','#65508a','#ffb877','#ffcba6'],[10,'#2b5189','#4b6a9c','#ffdcb0','#ffe9cf'],
 [22,'#225a96','#3a6fa6','#efe7da','#fff2e0'],[45,'#1c5a99','#3070ab','#cfe5ee','#fffaf2'],[90,'#1a5c9c','#2d72ad','#c8e4ee','#ffffff']].map(k=>[k[0],...k.slice(1).map(hex)]);
const lerp3 = (a,b,t) => a.map((v,i)=>mix(v,b[i],t));
function colours(alt){ let i=0; while(i<KEY.length-2&&alt>KEY[i+1][0]) i++; const a=KEY[i],b=KEY[i+1],t=clamp((alt-a[0])/(b[0]-a[0]),0,1); return [1,2,3,4].map(k=>lerp3(a[k],b[k],t)); }
const H=.70, SH=.865;
const PH = [8,10,12,15]; // sunset is the fifth
function look(v,h5){ // v: tweened week values, h5: 0..4 position in the day
  const i=Math.min(3,Math.floor(h5)), f=h5-i, end=v.set-.12, hs=[...PH,end], h=mix(hs[i],hs[i+1],f);
  const alt=Math.max(.6,altAt({dec:v.dec,noon:v.noon},h)), fr=clamp((h-v.rise)/(v.set-v.rise),0,1);
  const [zen,mid,hor,lit]=colours(alt), st=ss(1.15,2.5,v.rain)*ss(2,2.9,h5)*(1-.72*ss(3.1,4,h5));
  const tide=ss(66,86,v.gulf), g=[.36,.43,.46];
  return {h,alt,st,zen:lerp3(zen,g.map(x=>x*.62),st*.55),mid:lerp3(mid,g.map(x=>x*.85),st*.6),hor:lerp3(hor,[.78,.82,.83],st*.5),lit:lerp3(lit,[.74,.79,.83],st*.45),
   bright:mix(.74,1,ss(0,22,alt))*(1-.2*st), sx:mix(.13,.74+.12*v.dec/.409,fr), sy:H-(alt/90)*.205-.004,
   cum:clamp(.12+.5*ss(.5,2.4,v.rain),0,1)*ss(-.6,2.2,h5), low:1-ss(3,30,alt), tide,
   people:v.lvl*[.22,.72,1,.95-.45*st,.5].reduce((a,x,k)=>a+x*Math.max(0,1-Math.abs(h5-k)),0), warm:ss(66,85,v.gulf)};
}
const ctx=fg.getContext('2d');
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
let U=null;
const FS=`precision highp float;
uniform vec2 R,O,S;uniform float T,cum,storm,low,tide,bright;uniform vec3 zen,mid,hor,lit;
const float H=${H.toFixed(3)},SH=${SH.toFixed(3)};
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec4 heap(vec2 q,float base,float amp,float env,float seed,vec2 sq){
 float up=base-q.y; if(up<-.01||up>amp*1.5||amp<.004) return vec4(0);
 env*=amp;
 float puff=fb(q*vec2(11.,15.)/(.35+amp*7.)+seed);
 float d=env*(.55+puff*1.1)-up; 
 float a=smoothstep(0.,.010,d)*smoothstep(-.004,.006,up+puff*.006)*smoothstep(0.,.01,env);
 vec2 toS=normalize(sq-q)*.012;
 float pl=fb((q+toS)*vec2(11.,15.)/(.35+amp*7.)+seed);
 float sh=clamp(.5+(puff-pl)*3.2+up/amp*.42,0.,1.);
 vec3 c=mix(mix(mid,hor,.55)*.92,mix(hor,lit,.75),sh);
 return vec4(c,a*.97);}
vec4 bank(vec2 q,float base,float amp,float fr,float seed,vec2 sq){return heap(q,base,amp,smoothstep(.36,.78,n2(vec2(q.x*fr+seed,seed))),seed,sq);}
void main(){
 vec2 p=(gl_FragCoord.xy-O)/R;float y=1.-p.y,asp=R.x/R.y;vec2 q=vec2(p.x*asp,y),s=vec2(S.x*asp,S.y);vec3 c;
 float d=length(q-s);vec3 sc=mix(vec3(1.,.985,.93),vec3(1.,.80,.50),low);
 if(y<H){
  float t=y/H;c=mix(zen,mid,smoothstep(.05,.72,t));c=mix(c,hor,pow(smoothstep(.70,1.,t),1.25));
  float veil=smoothstep(.44,.56,y);
  c+=sc*(exp(-d*mix(15.,8.,low))*mix(.55,.34,low)+exp(-d*50.)*mix(.8,.3,low))*veil*(1.-storm*.8);
  vec3 disc=mix(vec3(1.,.99,.95),vec3(1.,.97,.80),low);
  c=mix(c,max(c,disc),smoothstep(.0215,.0185,d)*(1.-smoothstep(.0,.5,storm)*(1.-low)));
  vec4 k=bank(q+vec2(T*.0012,0),H-.052,.115*cum,2.3,7.3,s);c=mix(c,k.rgb,k.a);
  k=bank(q+vec2(T*.0008,0),H-.024,.062*cum,4.1,2.7,s);c=mix(c,mix(k.rgb,hor,.25),k.a);
  k=bank(q,H-.008,.030*cum,7.,5.1,s);c=mix(c,mix(k.rgb,hor,.5),k.a);
  if(storm>.01){
   float cx=asp>1.?asp*.72:asp*.68,wd=asp>1.?.30:min(.21,asp*.42),bs=H-.050,hh=.150*smoothstep(0.,.8,storm);
   float u=(q.x-cx)/wd,env=exp(-u*u*2.6)+.42*exp(-pow((u+.95)*2.3,2.))+.30*exp(-pow((u-1.05)*2.1,2.));
   vec4 t4=heap(q,bs,hh*1.02,min(env,1.),4.,vec2(cx-.5,.2));
   float up=clamp((bs-y)/hh,0.,1.);
   vec3 k3=mix(vec3(.21,.27,.34)*mix(vec3(1.),vec3(1.25,.85,.85),low),mix(t4.rgb,lit,.12),smoothstep(-.05,.62,up+(t4.g-.6)*.5));
   c=mix(c,k3,t4.a*smoothstep(.3,.6,storm));
   float r=smoothstep(wd*.8,wd*.35,abs(q.x-cx-(y-bs)*.5))*smoothstep(bs-.012,bs+.006,y);
   r*=.5+.5*n2(vec2((q.x-(y-bs)*.5)*95.,y*5.-T*.9));
   c=mix(c,vec3(.34,.41,.47)*mix(vec3(1.),vec3(1.2,.9,.85),low),r*.72*smoothstep(.2,.8,storm));
  }
 }else{
  float edge=SH+.010*sin(q.x*4.3+1.)+.007*(n2(vec2(q.x*5.,T*.12))-.5)+.0055*sin(T*.55+q.x*2.);
  float t=(y-H)/(SH-H);
  vec3 day=clamp(lit*bright,0.,1.);
  vec3 deep=mix(vec3(.13,.33,.40),vec3(.03,.38,.50),tide)*day,shal=mix(vec3(.42,.60,.58),vec3(.30,.76,.74),tide)*day;
  deep=mix(deep,mid*.8,low*.55);shal=mix(shal,mix(hor,mid,.45),low*.5);deep=mix(deep,vec3(.22,.31,.35),storm*.55);shal=mix(shal,vec3(.42,.53,.53),storm*.4);
  float z=1./(y-H+.012);
  float w=fb(vec2(q.x*z*.55,z*1.5+T*.16)),w2=n2(vec2(q.x*z*1.7+T*.2,z*4.+T*.55));
  c=mix(deep,shal,smoothstep(.35,1.,t+(w-.5)*.25));
  c=mix(c,hor*mix(.8,1.,bright),.42*exp(-t*7.)+.14*(w-.3));
  c*=.90+.22*w+.10*(w2-.5);
  float gx=(q.x-s.x)/(.030+.10*t+.03*low);
  float gl=exp(-gx*gx)*smoothstep(mix(.60,.40,low),.92,w2*.65+w*.55)*(1.-storm*.8);
  c+=sc*gl*mix(.55,1.15,low);
  c=mix(c,clamp(day*1.04,0.,1.),.0);
  for(int i=0;i<3;i++){float fi=float(i),b=edge-.012-.022*fi-.006*sin(T*.4+fi*2.)-.004*sin(q.x*(5.+fi)+fi*2.4);
   float f=smoothstep(.0035,.0,abs(y-b)+.004*(n2(vec2(q.x*42.,fi+T*.2))-.35))*smoothstep(.36,.62,n2(vec2(q.x*3.4+fi*9.,fi+T*.05)));c=mix(c,day,f*.75);}
  vec3 sand=vec3(.955,.93,.875)*mix(day,lit*bright,.5);
  sand*=.955+.05*fb(q*vec2(26.,60.))+.03*(h2(floor(gl_FragCoord.xy))-.5);
  sand=mix(sand,sand*vec3(.93,.92,.95),smoothstep(.45,.6,fb(q*vec2(4.,17.)+9.))*.6);
  float wet=smoothstep(.034,.006,y-edge);
  sand=mix(sand,mix(sand*.74,hor*bright,.38),wet);
  c=mix(c,sand,smoothstep(-.0015,.0015,y-edge));
  float fo=smoothstep(.0055,.001,abs(y-edge)+.004*(n2(vec2(q.x*60.,T*.3))-.4));c=mix(c,clamp(day*1.03,0.,1.),fo*.9);
 }
 c+=(h2(gl_FragCoord.xy+.5)-.5)/200.;
 gl_FragColor=vec4(c,1.);}`;
function initGL(){
  if(!gl) return;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  U={};['R','O','S','T','cum','storm','low','tide','bright','zen','mid','hor','lit'].forEach(n=>U[n]=gl.getUniformLocation(P,n));
}
try{initGL();}catch(e){U=null;}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();U=null;fallback();redraw();});
cv.addEventListener('webglcontextrestored',()=>{try{initGL();}catch(e){U=null;}fallback();redraw();});
const css=c=>'rgb('+c.map(x=>Math.round(clamp(x,0,1)*255)).join()+')';
function fallback(){cv.style.display=U?'':'none';}
function paintGL(x,w,h,L,T){
  gl.enable(gl.SCISSOR_TEST);
  gl.viewport(x,0,w,h);gl.scissor(x,0,w,h);
  gl.uniform2f(U.R,w,h);gl.uniform2f(U.O,x,0);gl.uniform2f(U.S,L.sx,L.sy);gl.uniform1f(U.T,T);
  gl.uniform1f(U.cum,L.cum);gl.uniform1f(U.storm,L.st);gl.uniform1f(U.low,L.low);gl.uniform1f(U.tide,L.tide);gl.uniform1f(U.bright,L.bright);
  for(const k of ['zen','mid','hor','lit']) gl.uniform3fv(U[k],L[k]);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
/* people: umbrellas follow the crowd words, heads in the water follow the Gulf temperature */
const rnd=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647;})();
const BR=Array.from({length:64},(_,i)=>({x:(i*.61803+.09*rnd())%1,y:Math.pow(rnd(),.8),k:rnd(),c:i%5,f:rnd()}));
const SW=Array.from({length:44},()=>({x:rnd(),y:rnd(),k:rnd()}));
const COL=[[.62,.80,.86],[.10,.32,.55],[.93,.42,.30],[.98,.98,.97],[.95,.75,.30]];
function paintFG(x0,w,h,L){
  const c=ctx,day=L.lit.map(v=>v*L.bright),tint=(k,m=1)=>css(k.map((v,i)=>v*day[i]*m)),u=clamp(h/640,.8,1.25)*(w<260?.8:1);
  c.save();c.beginPath();c.rect(x0,0,w,h);c.clip();c.translate(x0,0);
  if(!U){const g=c.createLinearGradient(0,0,0,h*H);g.addColorStop(0,css(L.zen));g.addColorStop(.7,css(L.mid));g.addColorStop(1,css(L.hor));c.fillStyle=g;c.fillRect(0,0,w,h*H);
   c.fillStyle='rgba(255,240,210,'+(1-.8*L.st)+')';c.beginPath();c.arc(L.sx*w,L.sy*h,h*.02,0,7);c.fill();
   c.fillStyle=tint([.12,.5,.6]);c.fillRect(0,h*H,w,h*(SH-H));c.fillStyle=tint([.95,.92,.86]);c.fillRect(0,h*SH,w,h);}
  const nS=Math.min(44,w/11)*L.people*(.06+.94*L.warm);
  SW.forEach((s,i)=>{const a=clamp(nS-i,0,1);if(!a)return;const reach=mix(.72,.30,L.warm),y=h*mix(H,SH,mix(.93,reach,s.y)),x=s.x*w,r=u*mix(1.5,3,(y/h-H)/(SH-H));
   c.globalAlpha=a*.9;c.fillStyle=tint([.42,.27,.2],.8);c.beginPath();c.arc(x,y,r,0,7);c.fill();if(L.warm<.35)c.fillRect(x-r*.75,y,r*1.5,r*2.6);
   c.globalAlpha=a*.4;c.fillStyle=css(day);c.fillRect(x-r*2.2,y+r*(L.warm<.35?2.6:.7),r*4.4,Math.max(1,r*.35));});
  const nB=Math.min(64,w/13)*L.people, sl=clamp((.5-L.sx)*2.2,-1,1)*mix(1.6,.5,ss(5,60,L.alt));
  BR.map((b,i)=>({...b,a:clamp(nB-i,0,1)})).filter(b=>b.a).sort((p,q)=>p.y-q.y).forEach(b=>{
   const y=h*mix(SH+.045,.992,b.y),x=b.x*w,s=u*mix(12,25,b.y)*(.9+.2*b.k)*mix(.5,1,b.a);
   c.globalAlpha=b.a*.22;c.fillStyle='#2a2430';c.beginPath();c.ellipse(x+sl*s*.8,y,s*(.95+.4*Math.abs(sl)),s*.17,0,0,7);c.fill();
   c.globalAlpha=b.a;c.strokeStyle=tint([.75,.72,.68]);c.lineWidth=Math.max(1,s*.055);c.beginPath();c.moveTo(x,y);c.lineTo(x,y-s*1.25);c.stroke();
   const top=y-s*1.62,rim=y-s*1.02,k=COL[b.c],k2=b.c===3?[.80,.82,.83]:[1,1,1];
   const seg=(l,r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,top);c.quadraticCurveTo(x+l*s*.86,top+s*.06,x+l*s,rim);c.quadraticCurveTo(x+(l+r)/2*s,rim-s*.10,x+r*s,rim);c.quadraticCurveTo(x+r*s*.86,top+s*.06,x,top);c.fill();};
   seg(-1,-.42,tint(k,.98));seg(-.42,.30,tint(k2,b.c%3?1:.93));seg(.30,1,tint(k,.84));
   if(b.f>.35){const px=x+(b.f>.7?1:-1)*s*1.25;c.fillStyle=tint([.5,.33,.25]);c.beginPath();c.arc(px,y-s*.74,s*.10,0,7);c.fill();c.fillStyle=tint(COL[(b.c+1)%5],.9);c.fillRect(px-s*.11,y-s*.63,s*.22,s*.34);c.fillStyle=tint([.5,.33,.25]);c.fillRect(px-s*.09,y-s*.3,s*.07,s*.3);c.fillRect(px+s*.02,y-s*.3,s*.07,s*.3);}
  });
  c.restore();
}
fallback();
return {look,paintGL,paintFG,ctx,get on(){return !!U;}};
};
