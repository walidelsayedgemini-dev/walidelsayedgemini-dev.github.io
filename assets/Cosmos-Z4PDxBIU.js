import{n as e}from"./rolldown-runtime-WkwZ5CU-.js";import{d as t,u as n}from"./motion-DWQowmUK.js";import{_ as r,a as i,b as a,c as o,d as s,f as c,g as l,h as u,i as d,l as f,m as p,n as m,o as h,p as g,r as _,s as v,t as y,u as ee,v as b,y as x}from"./three-B8Z-5DhD.js";import{k as S}from"./index-DQ3p-4WE.js";var C=e(t(),1),w=n(),T=Math.PI*2,E=(e,t)=>e+Math.random()*(t-e),D=(e,t)=>1-Math.exp(-e*t),te=`
varying vec2 vUv;
void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,ne=`
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform mat3 uInvRot; uniform float uTan; uniform vec3 uBandN;
varying vec2 vUv;
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for(int i = 0; i < 5; i++){ s += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
void main(){
  vec2 ndc = vUv * 2.0 - 1.0;
  float asp = uRes.x / uRes.y;
  vec3 vd = normalize(vec3(ndc.x * uTan * asp, ndc.y * uTan, -1.0));
  vec3 d = uInvRot * vd;
  float t = uTime * 0.010;
  vec3 q = d * 2.1 + vec3(t, -t * 0.7, t * 0.45);
  float warp = fbm(q * 1.6 + vec3(0.0, t * 1.3, 0.0));
  float w = fbm(q + warp * 1.35);
  float lat = dot(d, uBandN);
  float band = exp(-lat * lat * 10.0);
  float core = exp(-lat * lat * 46.0);
  float dust = fbm(d * 5.5 + 3.0 + vec3(t * 0.6));
  vec3 col = vec3(0.012, 0.014, 0.021);
  col += vec3(0.060, 0.055, 0.112) * smoothstep(0.42, 0.95, w) * 0.76;           // restrained indigo veil
  col += vec3(0.028, 0.064, 0.073) * smoothstep(0.55, 1.0, fbm(q * 1.25 + 5.0)) * 0.34; // muted teal wisps
  col += vec3(0.105, 0.048, 0.065) * smoothstep(0.62, 1.0, fbm(q * 0.9 - 7.0)) * 0.24;  // faint rose
  vec3 milky = mix(vec3(0.17, 0.135, 0.095), vec3(0.26, 0.205, 0.125), core);
  col += milky * band * (0.30 + 0.70 * w) * 0.36 * smoothstep(0.30, 0.72, dust);
  col *= 1.0 - band * 0.45 * smoothstep(0.52, 0.78, fbm(d * 9.0 - 2.0));         // dark dust lanes
  gl_FragColor = vec4(col, 1.0);
}`,re=`
precision highp float;
uniform sampler2D uNeb; uniform vec2 uRes; uniform float uTime;
uniform vec2 uMouse; uniform float uMouseOn; uniform float uGlow;
uniform vec4 uM0; uniform vec4 uM1; uniform vec2 uP; uniform vec2 uL;
varying vec2 vUv;
float meteor(vec2 p, vec4 m, float prog, float len){
  if(prog <= 0.0 || prog >= 1.0) return 0.0;
  vec2 dir = vec2(cos(m.z), sin(m.z));
  vec2 h = m.xy + dir * prog * m.w;
  vec2 v = p - h;
  float along = dot(v, -dir);
  float perp = abs(dot(v, vec2(-dir.y, dir.x)));
  float px = 2.0 / uRes.y;
  float env = sin(3.14159265 * prog);
  float L = len * (0.35 + 0.65 * env);
  float tail = 0.0;
  if(along > 0.0 && along < L){ float k = 1.0 - along / L; float wd = px * (0.55 + 1.5 * k); tail = k * k * exp(-perp * perp / (wd * wd)); }
  float head = exp(-dot(v, v) / (px * px * 7.0)) * 1.4 + exp(-dot(v, v) / (px * px * 120.0)) * 0.18;
  return (tail * 0.95 + head) * env;
}
void main(){
  vec3 col = texture2D(uNeb, vUv).rgb;
  vec2 ndc = vUv * 2.0 - 1.0;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(ndc.x * asp, ndc.y);
  float T = uTime;
  // slowly orbiting soft lights
  vec2 o1 = vec2(cos(T * 0.043) * 0.75 * asp, sin(T * 0.031) * 0.55);
  vec2 o2 = vec2(cos(T * 0.027 + 2.1) * 0.85 * asp, sin(T * 0.039 + 1.3) * 0.6);
  vec2 o3 = vec2(sin(T * 0.021 + 4.0) * 0.6 * asp, cos(T * 0.034 + 0.5) * 0.7);
  col += vec3(0.35, 0.25, 0.13) * 0.075 * exp(-dot(p - o1, p - o1) * 1.5) * uGlow;
  col += vec3(0.10, 0.11, 0.23) * 0.08 * exp(-dot(p - o2, p - o2) * 1.1) * uGlow;
  col += vec3(0.045, 0.12, 0.14) * 0.045 * exp(-dot(p - o3, p - o3) * 1.9) * uGlow;
  // the light that follows you
  vec2 m = vec2(uMouse.x * asp, uMouse.y);
  float md = dot(p - m, p - m);
  col += vec3(0.36, 0.28, 0.15) * (0.075 * exp(-md * 2.6) + 0.035 * exp(-md * 18.0)) * uMouseOn;
  // vignette
  col *= 1.0 - 0.28 * dot(ndc * 0.75, ndc * 0.75);
  col += vec3(1.0, 0.94, 0.82) * (meteor(p, uM0, uP.x, uL.x) + meteor(p, uM1, uP.y, uL.y));
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}`,ie=`
uniform float uTime; uniform float uPx;
attribute float aMag; attribute float aSeed; attribute vec3 aColor;
varying vec3 vCol; varying float vB; varying float vSpike; varying float vSharp;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float dist = -mv.z;
  float s1 = sin(uTime * (0.55 + aSeed * 2.4) + aSeed * 61.0);
  float s2 = sin(uTime * (0.19 + aSeed * 0.8) + aSeed * 13.0);
  float tw = 0.70 + 0.30 * (0.5 + 0.5 * s1) * (0.65 + 0.35 * s2);
  float spike = smoothstep(0.955, 0.995, aMag);
  float base = mix(1.15, 3.4, aMag * aMag);
  float size = mix(base, 9.0 + 22.0 * spike, step(0.955, aMag));
  float depth = clamp(26.0 / dist, 0.75, 1.45);
  gl_PointSize = max(1.2, size * depth) * uPx;
  vCol = aColor;
  vB = (0.28 + 0.95 * aMag * aMag) * tw;
  vSpike = spike;
  vSharp = mix(16.0, 150.0, step(0.955, aMag));
}`,ae=`
precision highp float;
varying vec3 vCol; varying float vB; varying float vSpike; varying float vSharp;
void main(){
  vec2 q = gl_PointCoord - 0.5;
  float r2 = dot(q, q);
  if(r2 > 0.25) discard;
  float a = exp(-r2 * vSharp);
  if(vSpike > 0.0){
    float fade = 1.0 - smoothstep(0.0, 0.5, length(q));
    float sx = exp(-abs(q.y) * 120.0) * fade;
    float sy = exp(-abs(q.x) * 120.0) * fade;
    a += vSpike * ((sx + sy) * 0.55 + exp(-r2 * 26.0) * 0.22);
  }
  gl_FragColor = vec4(vCol * a * vB, 1.0);
}`,O=`
uniform float uDraw[5]; uniform float uAlpha[5]; uniform vec2 uRes; uniform float uWidth;
attribute vec3 aB; attribute float aEnd; attribute float aSide; attribute float aK; attribute float aKn; attribute float aId;
varying float vSide; varying float vA;
void main(){
  int id = int(aId + 0.5);
  float dr = 0.0; float al = 0.0;
  for(int i = 0; i < 5; i++){ if(i == id){ dr = uDraw[i]; al = uAlpha[i]; } }
  float f = clamp((dr - aK) / aKn, 0.0, 1.0);
  vec3 B = mix(position, aB, f);
  vec4 ca = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec4 cb = projectionMatrix * modelViewMatrix * vec4(B, 1.0);
  vec4 c = aEnd > 0.5 ? cb : ca;
  vec2 sa = ca.xy / ca.w * uRes; vec2 sb = cb.xy / cb.w * uRes;
  vec2 dir = sb - sa; float l = length(dir); dir = l > 1e-4 ? dir / l : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  c.xy += nrm * aSide * uWidth / uRes * c.w;
  gl_Position = c;
  vSide = aSide;
  vA = al * step(0.0001, f) * step(0.0, min(ca.w, cb.w));
}`,oe=`
precision highp float;
varying float vSide; varying float vA;
void main(){
  float e = 1.0 - smoothstep(0.25, 1.0, abs(vSide));
  gl_FragColor = vec4(vec3(0.86, 0.71, 0.43) * e * vA * 0.62, 1.0);
}`,se=`
uniform float uTravel; uniform float uPx; uniform float uTime;
attribute float aSeed;
varying float vA;
void main(){
  vec3 p = position;
  p.z = mod(p.z + uTravel, 16.0) - 15.5;
  p.x += sin(uTime * 0.11 + aSeed * 30.0) * 0.12;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  gl_PointSize = clamp(5.5 / d, 0.6, 3.6) * uPx;
  vA = smoothstep(15.5, 9.0, d) * smoothstep(0.4, 2.2, d) * (0.35 + 0.65 * aSeed);
}`,ce=`
precision highp float;
varying float vA;
void main(){
  vec2 q = gl_PointCoord - 0.5; float r2 = dot(q, q);
  if(r2 > 0.25) discard;
  gl_FragColor = vec4(vec3(0.95, 0.86, 0.68) * exp(-r2 * 14.0) * vA * 0.55, 1.0);
}`,k=[{name:`Orion`,stars:[[5.919,7.407,.5],[5.418,6.35,1.6],[5.679,-1.943,1.8],[5.603,-1.202,1.7],[5.533,-.299,2.2],[5.796,-9.67,2.1],[5.242,-8.202,.1],[5.585,9.934,3.4]],lines:[[7,0],[7,1],[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[5,6]]},{name:`Cassiopeia`,stars:[[.153,59.15,2.3],[.675,56.537,2.2],[.945,60.717,2.4],[1.43,60.235,2.7],[1.907,63.67,3.4]],lines:[[0,1],[1,2],[2,3],[3,4]]},{name:`Leo`,stars:[[10.14,11.967,1.4],[10.122,16.763,3.5],[10.333,19.842,2],[10.278,23.417,3.4],[9.879,26.007,3.9],[9.764,23.774,3],[11.235,20.524,2.6],[11.818,14.572,2.1],[11.237,15.43,3.3]],lines:[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[6,7],[7,8],[8,0],[6,8]]},{name:`Ursa Major`,stars:[[11.062,61.751,1.8],[11.031,56.382,2.4],[11.897,53.695,2.4],[12.257,57.033,3.3],[12.9,55.96,1.8],[13.399,54.925,2.2],[13.792,49.313,1.9]],lines:[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]},{name:`Cygnus`,stars:[[20.69,45.28,1.3],[20.37,40.257,2.2],[20.77,33.97,2.5],[19.75,45.131,2.9],[19.512,27.96,3.1],[21.216,30.227,3.2]],lines:[[0,1],[1,4],[1,2],[2,5],[1,3]]}],le=[[-2,.3,0],[-40,-.34,12],[-78,.32,-8],[-116,-.3,6],[-154,.28,-10]],A=44,j=[[.03,[.78,.84,1]],[.1,[.9,.93,1]],[.32,[1,.97,.88]],[.66,[1,.87,.66]],[.88,[1,.75,.48]],[.97,[1,.93,.78]],[1.01,[1,.99,.95]]],M=()=>{let e=Math.random();return j.find(([t])=>e<t)[1]};function N(e){let t=E(-1,1),n=E(0,T),r=Math.sqrt(1-t*t);return e.set(r*Math.cos(n),r*Math.sin(n),t)}function ue(e,t,n){let r=k.reduce((e,t)=>e+t.stars.length,0),i=e+t+r,a=new Float32Array(i*3),o=new Float32Array(i),s=new Float32Array(i),c=new Float32Array(i*3),l=new b,u=new b(1,0,0).cross(n).normalize(),d=n.clone().cross(u).normalize(),f=0,p=(e,t,n,r)=>{a[f*3]=e.x*t,a[f*3+1]=e.y*t,a[f*3+2]=e.z*t,o[f]=n,s[f]=Math.random(),c.set(r,f*3),f++},h=[],g=[],v=[],y=[],ee=[];k.forEach((e,t)=>{let[n,r,i]=le[t],a=n*Math.PI/180,o=new b(r,Math.sin(a),-Math.cos(a)).normalize(),s=new b(0,Math.cos(a),Math.sin(a)),c=new b().crossVectors(s,o).normalize().negate(),l=s.clone().sub(o.clone().multiplyScalar(s.dot(o))).normalize(),u=c.clone().sub(o.clone().multiplyScalar(c.dot(o))).normalize(),d=i*Math.PI/180,f=e.stars.reduce((e,t)=>e+t[0],0)/e.stars.length*15*(Math.PI/180),m=e.stars.reduce((e,t)=>e+t[1],0)/e.stars.length*(Math.PI/180),_=e.stars.map(([e,t,n])=>{let r=e*15*(Math.PI/180),i=Math.PI/180*t,a=Math.sin(m)*Math.sin(i)+Math.cos(m)*Math.cos(i)*Math.cos(r-f),s=Math.cos(i)*Math.sin(r-f)/a,c=(Math.cos(m)*Math.sin(i)-Math.sin(m)*Math.cos(i)*Math.cos(r-f))/a,h=-s*1.05,g=c*1.05,_=h*Math.cos(d)-g*Math.sin(d),v=h*Math.sin(d)+g*Math.cos(d),y=o.clone().addScaledVector(u,_).addScaledVector(l,v).normalize();return p(y,A,Math.min(.999,.968+(3.6-n)*.0085),[1,.93,.8]),y.multiplyScalar(A)});e.lines.forEach(([n,r],i)=>{h.push(_[n].x,_[n].y,_[n].z),g.push(_[r].x,_[r].y,_[r].z),v.push(t),y.push(i/e.lines.length),ee.push(1/e.lines.length)})});for(let t=0;t<e;t++){N(l);let e=Math.random()**7.5*.995;p(l,E(7,90),e,M())}for(let e=0;e<t;e++){let e=E(0,T),t=(Math.random()+Math.random()+Math.random()-1.5)*.17;l.copy(u).multiplyScalar(Math.cos(e)).addScaledVector(d,Math.sin(e)).addScaledVector(n,t).normalize(),p(l,E(30,90),Math.random()**4*.55,M())}let x=new _;x.setAttribute(`position`,new m(a,3)),x.setAttribute(`aMag`,new m(o,1)),x.setAttribute(`aSeed`,new m(s,1)),x.setAttribute(`aColor`,new m(c,3));let S=v.length,C=new Float32Array(S*4*3),w=new Float32Array(S*4*3),D=new Float32Array(S*4),te=new Float32Array(S*4),ne=new Float32Array(S*4),re=new Float32Array(S*4),ie=new Float32Array(S*4),ae=[];for(let e=0;e<S;e++){for(let t=0;t<4;t++){let n=e*4+t;C.set(h.slice(e*3,e*3+3),n*3),w.set(g.slice(e*3,e*3+3),n*3),D[n]=t<2?0:1,te[n]=t%2==0?-1:1,ne[n]=y[e],re[n]=ee[e],ie[n]=v[e]}let t=e*4;ae.push(t,t+1,t+2,t+2,t+1,t+3)}let O=new _;return O.setAttribute(`position`,new m(C,3)),O.setAttribute(`aB`,new m(w,3)),O.setAttribute(`aEnd`,new m(D,1)),O.setAttribute(`aSide`,new m(te,1)),O.setAttribute(`aK`,new m(ne,1)),O.setAttribute(`aKn`,new m(re,1)),O.setAttribute(`aId`,new m(ie,1)),O.setIndex(ae),{stars:x,lines:O,starCount:i}}function P(){let e=(0,C.useRef)(null),{effectiveMode:t}=S();return(0,C.useEffect)(()=>{let n=e.current;if(!n)return;let S=t,C=S===`full`,w=S!==`off`,T;try{T=new y({antialias:!1,alpha:!1,powerPreference:`high-performance`})}catch{return}let k=navigator,le=window.matchMedia(`(pointer: coarse)`).matches,A=Math.min(window.innerWidth,window.innerHeight)<700||le||(k.hardwareConcurrency??8)<=4||(k.deviceMemory??8)<=4||!!k.connection?.saveData,j=Math.min(window.devicePixelRatio||1,S===`full`?A?1:1.5:1),M=S===`full`?A?.36:.5:S===`lite`?.27:.22;T.setPixelRatio(j),T.setClearColor(329483,1),n.appendChild(T.domElement);let N=0,P=!1,de=()=>{P=!0,cancelAnimationFrame(N),T.domElement.remove(),n.classList.remove(`on`),document.documentElement.classList.remove(`cosmos-on`)};T.domElement.addEventListener(`webglcontextlost`,de);let fe=new b(.62,.78,.12).normalize(),F=ue(S===`full`?A?2800:5600:S===`lite`?1800:1400,S===`full`?A?1700:3600:S===`lite`?1050:800,fe),pe=new a(4,4,{type:i,depthBuffer:!1,magFilter:h,minFilter:h}),me=new u,he=new ee(-1,1,1,-1,0,1),ge=new c(2,2),I=new l({vertexShader:te,fragmentShader:ne,uniforms:{uRes:{value:new r(1,1)},uTime:{value:0},uInvRot:{value:new v},uTan:{value:Math.tan(30*Math.PI/180)},uBandN:{value:fe}},depthTest:!1,depthWrite:!1}),_e=new f(ge,I);_e.frustumCulled=!1,me.add(_e);let ve=new u,L=new s(60,1,.1,200),R=new l({vertexShader:te,fragmentShader:re,uniforms:{uNeb:{value:pe.texture},uRes:{value:new r(1,1)},uTime:{value:0},uMouse:{value:new r(.4,.2)},uMouseOn:{value:0},uGlow:{value:1},uM0:{value:new x},uM1:{value:new x},uP:{value:new r(-1,-1)},uL:{value:new r(.3,.3)}},depthTest:!1,depthWrite:!1}),ye=new f(ge,R);ye.frustumCulled=!1,ye.renderOrder=-10,ve.add(ye);let be={blending:5,blendSrc:201,blendDst:201,blendEquation:100,transparent:!0,depthTest:!1,depthWrite:!1},z=new d;ve.add(z);let B=new l({vertexShader:ie,fragmentShader:ae,uniforms:{uTime:{value:0},uPx:{value:j}},...be}),xe=new g(F.stars,B);xe.frustumCulled=!1,z.add(xe);let V=new l({vertexShader:O,fragmentShader:oe,uniforms:{uDraw:{value:[0,0,0,0,0]},uAlpha:{value:[0,0,0,0,0]},uRes:{value:new r(1,1)},uWidth:{value:1.1*j}},...be}),Se=new f(F.lines,V);Se.frustumCulled=!1,z.add(Se);let Ce=S===`full`?A?260:560:S===`lite`?110:72,we=new Float32Array(Ce*3),Te=new Float32Array(Ce);for(let e=0;e<Ce;e++)we[e*3]=E(-9,9),we[e*3+1]=E(-6,6),we[e*3+2]=E(0,16),Te[e]=Math.random();let H=new _;H.setAttribute(`position`,new m(we,3)),H.setAttribute(`aSeed`,new m(Te,1));let U=new l({vertexShader:se,fragmentShader:ce,uniforms:{uTravel:{value:0},uPx:{value:j},uTime:{value:0}},...be}),Ee=new g(H,U);Ee.frustumCulled=!1,ve.add(Ee);let W=1,G=1,K=window.innerHeight,q=document.documentElement.dataset.theme===`light`,De=C?A?1e3/30:1e3/45:S===`lite`?1e3/24:0,Oe=C?A?125:1e3/12:S===`lite`?125:1e3/6,ke=!0,Ae=-1/0,je=!1,Me=new p,J,Ne=()=>{if(!q){n.style.visibility=``,n.style.clipPath=``;return}let e=K-window.scrollY;e<=0?n.style.visibility=`hidden`:(n.style.visibility=``,n.style.clipPath=`inset(0 0 ${Math.max(0,G-e)}px 0)`)},Pe=()=>{if(P)return;W=n.clientWidth||window.innerWidth,G=n.clientHeight||window.innerHeight,T.setPixelRatio(j),T.setSize(W,G,!1);let e=W/G,t=e<1?72:60;L.fov=t,L.aspect=e,L.updateProjectionMatrix();let r=Math.tan(t/2*Math.PI/180);I.uniforms.uTan.value=r,pe.setSize(Math.max(2,Math.round(W*M)),Math.max(2,Math.round(G*M))),ke=!0,I.uniforms.uRes.value.set(W,G),R.uniforms.uRes.value.set(W*j,G*j),V.uniforms.uRes.value.set(W*j*.5,G*j*.5),V.uniforms.uWidth.value=1.25*j,B.uniforms.uPx.value=j,U.uniforms.uPx.value=j,K=document.getElementById(`top`)?.offsetHeight??window.innerHeight,Ne(),S!==`off`&&(q&&K-window.scrollY<=0?Q():$()),S===`off`&&J&&!document.hidden&&(!q||K-window.scrollY>0)&&J(performance.now(),!0)},Fe=new ResizeObserver(Pe);Fe.observe(n);let Ie=new r(.35,.15),Le=0,Re=e=>{e.pointerType===`mouse`&&(Ie.set(e.clientX/window.innerWidth*2-1,-(e.clientY/window.innerHeight*2-1)),Le=1)},ze=()=>Le=0;C&&(window.addEventListener(`pointermove`,Re,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,ze));let Be=new MutationObserver(()=>{q=document.documentElement.dataset.theme===`light`,Ne(),S===`off`?!document.hidden&&(!q||K-window.scrollY>0)&&J?.(performance.now(),!0):q&&K-window.scrollY<=0?Q():$()});Be.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`]});let Ve=performance.now(),He=Ve,Ue=window.scrollY,We=Ue,Ge=0,Ke=0,qe=new r(.35,.15),Y=0,X=new r,Je=new p,Ye=new p,Xe=new p,Ze=new b(1,0,0),Qe=new b(0,1,0),$e=new b(0,0,1),et=new o,tt=I.uniforms.uInvRot.value,Z=[{t0:-1,dur:1,v:R.uniforms.uM0.value,len:.3},{t0:-1,dur:1,v:R.uniforms.uM1.value,len:.3}],nt=2.2,rt=e=>{let t=Z.find(t=>e-t.t0>t.dur);if(!t)return;let n=W/G,r=Math.random()<.5,i=(r?E(200,235):E(-55,-20))*Math.PI/180,a=r?E(-.1,.95)*n:E(-.95,.1)*n;t.v.set(a,E(.2,.95),i,E(.55,1.1)),t.len=E(.22,.42),t.t0=e,t.dur=E(.75,1.35)},it=0,at=0,ot=0,st=2.6,ct=e=>{it++,it===1?(j=Math.min(j,1),M=Math.min(M,.36)):it===2?(M=.26,F.stars.setDrawRange(0,Math.floor(F.starCount*.6))):(F.stars.setDrawRange(0,Math.floor(F.starCount*.4)),H.setDrawRange(0,Math.floor(Ce*.5))),Pe(),st=e+1.2},lt=!1,ut=0,dt=(e,t=!1)=>{if(P||document.hidden&&!t)return;let r=(e-He)/1e3;He=e;let i=Math.min(r,.05),a=(e-Ve)/1e3,o=De/1e3,s=o>1/60?Math.max(0,r-o):r;if(Ne(),q&&K-window.scrollY<=0)return;if(C&&!t&&a>st&&r<.25&&(at+=s,ot++,ot>=90)){let e=o>1/60?.018:.024;at/ot>e&&it<3&&ct(a),at=0,ot=0}let c=window.scrollY;Ue+=(c-Ue)*(t?1:D(i,7));let l=i>0?(c-We)/i:0;We=c,Ge+=(Math.min(Math.abs(l)/G,4)-Ge)*D(i,C?3:1.2),Ke+=i*(S===`full`?.18+Ge*.65:S===`lite`?.1+Ge*.25:0),C?(qe.lerp(Ie,t?1:D(i,3.2)),Y+=(Le-Y)*D(i,1.6),X.x+=(qe.x*.55*Y-X.x)*D(i,1.4),X.y+=(qe.y*.32*Y-X.y)*D(i,1.4)):(Y=0,X.set(0,0)),L.position.set(X.x,X.y,0);let u=S===`full`?a:S===`lite`?a*.32:0,d=Ue/G*(S===`full`?.16:S===`lite`?.09:.16);Je.setFromAxisAngle(Ze,d),Ye.setFromAxisAngle(Qe,(C?.16:S===`lite`?.045:0)*Math.sin(u*.019)+X.x*.02),Xe.setFromAxisAngle($e,(C?.06:S===`lite`?.018:0)*Math.sin(u*.013+1)-(S===`off`?0:.04)),z.quaternion.copy(Xe).multiply(Ye).multiply(Je),et.makeRotationFromQuaternion(z.quaternion),tt.setFromMatrix4(et).transpose(),(je?2*Math.acos(Math.min(1,Math.abs(Me.dot(z.quaternion)))):1/0)>.02&&(ke=!0),I.uniforms.uTime.value=u+40,R.uniforms.uTime.value=u+40,B.uniforms.uTime.value=u+10,U.uniforms.uTime.value=u,U.uniforms.uTravel.value=Ke,R.uniforms.uMouse.value.copy(qe),R.uniforms.uMouseOn.value=Y;let f=V.uniforms.uDraw.value,p=V.uniforms.uAlpha.value;for(let e=0;e<5;e++){if(!C){f[e]=1,p[e]=1;continue}let t=((a+1.5-e*4.3)/22%1+1)%1,n=Math.min(1,t/.24);f[e]=1-(1-n)**3,p[e]=Math.min(1,t/.03)*(1-Math.min(1,Math.max(0,(t-.8)/.15)))}if(C){a>nt&&(rt(a),nt=a+E(2.5,6));let e=R.uniforms.uP.value,t=R.uniforms.uL.value;e.set((a-Z[0].t0)/Z[0].dur,(a-Z[1].t0)/Z[1].dur),Z[0].t0<0&&(e.x=-1),Z[1].t0<0&&(e.y=-1),t.set(Z[0].len,Z[1].len)}try{(t||ke||e-Ae>=Oe)&&(T.setRenderTarget(pe),T.render(me,he),Ae=e,ke=!1,je=!0,Me.copy(z.quaternion)),T.setRenderTarget(null),T.render(ve,L)}catch{de();return}lt||(lt=!0,n.classList.add(`on`),document.documentElement.classList.add(`cosmos-on`))};J=dt;let ft=e=>{N=0,P||document.hidden||!w||q&&K-window.scrollY<=0||((!De||e-ut>=De)&&(ut=e,dt(e)),P||(N=requestAnimationFrame(ft)))},Q=()=>{N&&cancelAnimationFrame(N),N=0},$=()=>{P||document.hidden||!w||q&&K-window.scrollY<=0||N||(He=performance.now(),ut=0,N=requestAnimationFrame(ft))},pt=()=>{Q(),document.hidden||P||(S===`off`?(!q||K-window.scrollY>0)&&J?.(performance.now(),!0):$())},mt=()=>{Ne(),S===`off`?(!q||K-window.scrollY>0)&&!document.hidden&&J?.(performance.now(),!0):q&&K-window.scrollY<=0?Q():$()},ht=()=>Pe();return document.addEventListener(`visibilitychange`,pt),window.addEventListener(`scroll`,mt,{passive:!0}),window.addEventListener(`resize`,ht,{passive:!0}),Pe(),w&&!document.hidden&&$(),()=>{Q(),Fe.disconnect(),Be.disconnect(),document.removeEventListener(`visibilitychange`,pt),window.removeEventListener(`scroll`,mt),window.removeEventListener(`resize`,ht),C&&(window.removeEventListener(`pointermove`,Re),document.documentElement.removeEventListener(`pointerleave`,ze)),T.domElement.removeEventListener(`webglcontextlost`,de),document.documentElement.classList.remove(`cosmos-on`),n.classList.remove(`on`),F.stars.dispose(),F.lines.dispose(),H.dispose(),ge.dispose(),[I,R,B,V,U].forEach(e=>e.dispose()),pe.dispose(),T.dispose();try{T.forceContextLoss()}catch{}T.domElement.remove()}},[t]),(0,w.jsx)(`div`,{ref:e,className:`cosmos`,"aria-hidden":!0})}export{P as default};