/* The beaches guide's sky, sea and hour, drawn on the graphics card. sun-day.js sends the hour, size and type positions. */
window.sunDayScene = `precision highp float;
uniform vec2 R; uniform float T, H, B; uniform vec4 W; uniform sampler2D X; uniform vec2 P; uniform float Y; uniform vec2 C; uniform vec3 V;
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
  /* a headline crossing the sun, the horizon or the glint keeps its contrast: bright spots behind it turn dusk plum */
  float band=smoothstep(V.x-.20,V.x-.02,u.y)*smoothstep(V.y+.20,V.y+.02,u.y)*V.z, lum=dot(pow(max(c,0.),vec3(2.2)),vec3(.2126,.7152,.0722));
  c=mix(c,mix(vec3(.55,.33,.60),vec3(.76,.29,.40),dusk)*(.86+.16*min(lum,1.)),band*smoothstep(.09,.24,lum));
  float wl=Y; vec2 pw=vec2((u.x-.5)*asp*9.,0.);
  float ln=wl+(sin(pw.x*3.+T*1.4)+sin(pw.x*7.1-T*1.9)*.5)*.0026;
  if(u.y>ln){ vec4 L=letters(u); c=mix(c,L.rgb,L.a); }
  else { float e=smoothstep(.010,.0,ln-u.y); c+=e*letters(vec2(u.x,wl+.012)).a*.35*(1.-.5*night); }
  c+=(h21(gl_FragCoord.xy)-.5)*.012;
  gl_FragColor=vec4(c,1.);
}`;
