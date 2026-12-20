/* 3D characters for Behavior Sim (Dec 20 2026)
   Cel-shaded cartoon people and animals built from simple shapes with three.js.
   Front-facing, both eyes always the same shape and size.
   buildCharacter(look) -> THREE.Group, render(look,{w,h}) -> PNG data URL */
import * as THREE from './three.module.min.js';

export const SKINS=['#f6d5b8','#f1c7a3','#e8b48f','#c98d63','#a8714a','#8d5a3b','#5e3b28','#3f2619'];
export const HAIRC=['#18202b','#3a2a20','#6b3f1f','#a8462a','#b8732f','#e0b65a','#f2efe9','#9aa0a6','#e86fa4','#5b8fd6','#7c5cc4'];
export const CLOTH=['#e2463a','#f0a35e','#ffd24a','#6cbf5a','#2f9e6b','#3a8fd0','#2f5f93','#8e5cc4','#e86fa4','#ffffff','#9aa6b2','#3d4a5c','#18202b'];
export const MOODS=[['calm','Calm'],['happy','Happy'],['excited','Excited'],['silly','Silly'],['proud','Proud'],['sad','Sad'],['upset','Upset'],['angry','Angry'],['frustrated','Frustrated'],['worried','Worried'],['scared','Scared'],['surprised','Surprised'],['confused','Confused'],['tired','Tired'],['embarrassed','Embarrassed']];
export const POSES=[['rest','Arms down'],['wave','Waving'],['point','Pointing'],['hips','Hands on hips'],['crossed','Arms crossed'],['ears','Covering ears'],['hide','Hiding face'],['flap','Arms up'],['reach','Reaching out'],['think','Thinking'],['hit','Hitting']];
export const HAIRS=[['short','Short'],['buzz','Buzz'],['bald','Bald'],['bob','Bob'],['long','Long'],['curly','Curly'],['afro','Afro'],['bun','Bun'],['ponytail','Ponytail'],['pigtails','Pigtails'],['braids','Braids'],['locs','Locs'],['spiky','Spiky'],['hijab','Hijab']];
export const ANIMALS=[['','Person'],['bear','Bear'],['cat','Cat'],['dog','Dog'],['bunny','Bunny'],['fox','Fox'],['panda','Panda'],['mouse','Mouse'],['frog','Frog']];
export const ANIMAL_FUR={bear:'#8d5a3b',cat:'#f0a35e',dog:'#c98d63',bunny:'#e9e4dc',fox:'#e07a45',panda:'#f7f5f0',mouse:'#9aa0a6',frog:'#6cbf5a'};

export function defaultLook(){return{name:'New character',role:'student',size:'kid',build:'medium',skin:'#e8b48f',animal:'',fur:'',
 eyes:'round',eyeColor:'#18202b',brows:'medium',freckles:false,blush:false,facial:'none',
 hair:'short',hairColor:'#3a2a20',top:'tee',topColor:'#3a8fd0',bottom:'pants',bottomColor:'#2f5f93',shoes:'#18202b',
 glasses:'none',glassesColor:'#18202b',hat:'none',hatColor:'#e2463a',headphones:false,headphonesColor:'#3a8fd0',hearingAids:false,
 chewy:false,chewyColor:'#8e5cc4',fidget:false,vest:false,vestColor:'#2f9e6b',backpack:false,backpackColor:'#f0a35e',
 aac:false,wheelchair:false,walker:false,mood:'calm',pose:'rest'}}

const INK=new THREE.Color('#18202b');
let GRAD=null;
function grad(){if(GRAD)return GRAD;const d=new Uint8Array([90,90,90,255,180,180,180,255,255,255,255,255]);GRAD=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);GRAD.minFilter=GRAD.magFilter=THREE.NearestFilter;GRAD.needsUpdate=true;return GRAD}
const matCache=new Map();
function M(c){c=String(c);if(!matCache.has(c))matCache.set(c,new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:grad()}));return matCache.get(c)}
const FLAT=new Map();
function F(c){c=String(c);if(!FLAT.has(c))FLAT.set(c,new THREE.MeshBasicMaterial({color:new THREE.Color(c)}));return FLAT.get(c)}
const OUT=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:.011}},vertexShader:'uniform float t;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);v.xyz+=n*t;gl_Position=projectionMatrix*v;}',fragmentShader:'void main(){gl_FragColor=vec4(.094,.125,.169,1.);}'});

/* mesh helpers: ol = draw an ink outline */
function mesh(g,c,ol=true,flat=false){const m=new THREE.Mesh(g,flat?F(c):M(c));if(ol){const o=new THREE.Mesh(g,OUT);m.add(o)}return m}
const sph=(r,c,ol,s=24)=>mesh(new THREE.SphereGeometry(r,s,Math.round(s*.75)),c,ol);
const cap=(r,l,c,ol=true)=>mesh(new THREE.CapsuleGeometry(r,Math.max(.001,l),6,16),c,ol);
const cyl=(rt,rb,h,c,ol=true,s=20)=>mesh(new THREE.CylinderGeometry(rt,rb,h,s),c,ol);
const box=(w,h,d,c,ol=true)=>mesh(new THREE.BoxGeometry(w,h,d),c,ol);
const tor=(R,t,c,arc=Math.PI*2,ol=false)=>mesh(new THREE.TorusGeometry(R,t,10,32,arc),c,ol);
function at(o,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);return o}
function tube(pts,r,c){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return new THREE.Mesh(new THREE.TubeGeometry(cv,24,r,8,false),F(c))}
const dark=(c,f=.75)=>{const x=new THREE.Color(c);x.multiplyScalar(f);return '#'+x.getHexString()};

/* ---------- face ---------- */
function face(L,R,skin){const g=new THREE.Group(),z=R*.93,K='#18202b',m=L.mood||'calm',ex=R*.36,ey=R*.06;
 const er=R*.1;let sy=L.eyes==='oval'?1.35:L.eyes==='sleepy'?.62:L.eyes==='wide'?1.15:1.12,sx=L.eyes==='wide'?1.25:1;
 if(m==='tired')sy*=.5;if(m==='surprised'||m==='scared')sy*=1.25,sx*=1.15;if(m==='excited')sy*=1.12,sx*=1.08;if(m==='angry'||m==='frustrated')sy*=.85;
 const closed=m==='happy'&&false;
 [-1,1].forEach(s=>{let e;
  if(m==='silly'&&s>0||closed){e=tube([[-er,0,0],[0,er*.9,0],[er,0,0]],R*.022,K);at(e,s*ex,ey,z)}
  else{e=new THREE.Mesh(new THREE.SphereGeometry(er,16,12),F(L.eyeColor||K));at(e,s*ex,ey,z,0,0,0,sx,sy,.45)}
  g.add(e);
  if(L.eyeColor&&L.eyeColor!==K&&!(m==='silly'&&s>0)){const p=new THREE.Mesh(new THREE.SphereGeometry(er*.55,12,8),F(K));at(p,s*ex,ey,z+er*.3,0,0,0,sx,sy,.3);g.add(p)}
  if(m==='tired'){const lid=tube([[-er*1.2,0,0],[er*1.2,0,0]],R*.02,K);at(lid,s*ex,ey+er*.45,z+.004);g.add(lid)}});
 /* brows */
 if(L.brows!=='none'){const bw=R*.22,bt=L.brows==='thick'?R*.045:L.brows==='thin'?R*.018:R*.03;
  let tilt=0,by=ey+R*.24;if(m==='angry'||m==='frustrated')tilt=-.45,by-=R*.04;if(m==='sad'||m==='worried'||m==='scared'||m==='upset')tilt=.38;if(m==='surprised'||m==='excited')by+=R*.08;
  [-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.CapsuleGeometry(bt,bw,4,8),F(L.hairColor&&L.hair!=='bald'?dark(L.hairColor,.8):K));at(b,s*ex,by,z-R*.02,0,0,Math.PI/2+s*tilt);g.add(b)});
  if(m==='confused'){g.children[g.children.length-1].position.y+=R*.08}}
 /* nose */
 if(!L.animal){const n=new THREE.Mesh(new THREE.SphereGeometry(R*.07,12,8),M(dark(skin,.88)));at(n,0,-R*.06,z+R*.02,0,0,0,1,.8,.8);g.add(n)}
 /* mouth */
 const my=-R*.34,w=R*.2;let mo;
 if(['happy','proud'].includes(m))mo=tube([[-w,R*.04,0],[0,-R*.07,0],[w,R*.04,0]],R*.025,K);
 else if(m==='calm')mo=tube([[-w*.7,0,0],[0,-R*.035,0],[w*.7,0,0]],R*.022,K);
 else if(m==='sad'||m==='upset')mo=tube([[-w*.75,-R*.03,0],[0,R*.05,0],[w*.75,-R*.03,0]],R*.024,K);
 else if(m==='worried'||m==='confused')mo=tube([[-w*.7,0,0],[-w*.25,R*.035,0],[w*.2,-R*.02,0],[w*.7,R*.02,0]],R*.022,K);
 else if(m==='tired'||m==='embarrassed')mo=tube([[-w*.45,0,0],[w*.45,0,0]],R*.022,K);
 else if(m==='angry'||m==='frustrated'){mo=new THREE.Group();const a=tube([[-w*.75,-R*.04,0],[0,R*.03,0],[w*.75,-R*.04,0]],R*.026,K);mo.add(a);if(m==='frustrated'){const t=new THREE.Mesh(new THREE.BoxGeometry(w*1.1,R*.06,R*.02),F('#fff'));at(t,0,-R*.035,R*.01);mo.add(t)}}
 else if(m==='silly'){mo=new THREE.Group();mo.add(tube([[-w,R*.03,0],[0,-R*.07,0],[w,R*.03,0]],R*.025,K));const t=new THREE.Mesh(new THREE.SphereGeometry(R*.08,12,8),F('#f28b8b'));at(t,R*.05,-R*.09,R*.02,0,0,0,1,1.2,.5);mo.add(t)}
 else{const open=m==='surprised'||m==='scared'?[.55,.75]:[.9,.6];mo=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(w,20,14),F('#4a1f24'));at(o,0,-R*.02,0,0,0,0,open[0],open[1],.25);mo.add(o);
  if(m==='excited'){const t=new THREE.Mesh(new THREE.SphereGeometry(w*.5,12,8),F('#f28b8b'));at(t,0,-w*.3,R*.02,0,0,0,1,.5,.3);mo.add(t)}}
 at(mo,0,my,z-R*.03);g.add(mo);
 /* cheeks, freckles, tears, sweat */
 if(L.blush||m==='embarrassed'||m==='proud'){[-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.CircleGeometry(R*.12,20),new THREE.MeshBasicMaterial({color:'#ff7f86',transparent:true,opacity:m==='embarrassed'?.7:.4}));at(c,s*R*.58,-R*.2,z-R*.06,0,s*.55,0,1,.65,1);g.add(c)})}
 if(L.freckles){[[-.55,-.12],[-.47,-.2],[-.62,-.22],[.55,-.12],[.47,-.2],[.62,-.22]].forEach(([x,y])=>{const d=new THREE.Mesh(new THREE.CircleGeometry(R*.022,8),F(dark(skin,.62)));at(d,x*R,y*R,z-R*.04,0,x>0?.5:-.5,0);g.add(d)})}
 if(m==='sad'||m==='upset'){const t=new THREE.Mesh(new THREE.SphereGeometry(R*.05,12,8),F('#5aa9e6'));at(t,ex,ey-R*.2,z+R*.01,0,0,0,1,1.5,.5);g.add(t)}
 if(m==='worried'||m==='scared'){const t=new THREE.Mesh(new THREE.SphereGeometry(R*.06,12,8),F('#8fd0f5'));at(t,R*.72,R*.38,R*.62,0,0,0,1,1.6,.5);g.add(t)}
 return g}

/* ---------- hair (and hijab) ---------- */
function hair(L,R){const g=new THREE.Group(),c=L.hairColor||'#3a2a20',st=L.hair||'short';if(st==='bald')return g;
 const capG=(tl,r=1.07)=>{const m=mesh(new THREE.SphereGeometry(R*r,28,18,0,Math.PI*2,0,Math.PI*tl),c,true);return m};
 if(st==='hijab'){const h=mesh(new THREE.SphereGeometry(R*1.14,28,18),c);at(h,0,R*.06,-R*.36);g.add(h);const ring=tor(R*.9,R*.14,c,Math.PI*2,true);at(ring,0,-R*.04,R*.34,0,0,0,1,1.14,1);g.add(ring);
  const drape=cyl(R*.85,R*1.35,R*1.1,c);at(drape,0,-R*1.0,-R*.3);g.add(drape);return g}
 const top=capG(st==='buzz'?.42:.5,st==='buzz'?1.025:1.07);at(top,0,0,0,-.32);g.add(top);
 if(st==='buzz')return g;
 if(st!=='spiky'){const fr=capG(.22,1.09);at(fr,0,R*.04,0,.55);g.add(fr)}
 if(st==='spiky'){for(let i=0;i<9;i++){const a=(i/8-.5)*2.2,s=mesh(new THREE.ConeGeometry(R*.16,R*.5,10),c);at(s,Math.sin(a)*R*.7,R*.85+Math.cos(a)*R*.1,Math.cos(a)*R*.1-R*.1,-.3,0,-a*.7);g.add(s)}}
 if(st==='bob'||st==='long'){const len=st==='long'?R*1.9:R*.95,b=cap(R*.95,len*.5,c);at(b,0,-len*.38,-R*.28,0,0,0,1,1,.6);g.add(b)}
 if(st==='curly'){for(let i=0;i<16;i++){const a=i/16*Math.PI*2,s=sph(R*.3,c,true,14);at(s,Math.cos(a)*R*.88,R*.35+Math.sin(a)*R*.55,-R*.15-Math.abs(Math.sin(a))*R*.05);if(s.position.y>-R*.1)g.add(s)}}
 if(st==='afro'){const a=sph(R*1.38,c,true);at(a,0,R*.5,-R*.62);g.add(a)}
 if(st==='bun'){const b=sph(R*.38,c);at(b,0,R*1.12,-R*.3);g.add(b)}
 if(st==='ponytail'){const p=cap(R*.24,R*.8,c);at(p,0,R*.05,-R*1.05,.5);g.add(p);const t=sph(R*.14,dark(c,.8),false,10);at(t,0,R*.55,-R*.95);g.add(t)}
 if(st==='pigtails'){[-1,1].forEach(s=>{const p=cap(R*.22,R*.55,c);at(p,s*R*1.08,-R*.15,-R*.2,0,0,s*.35);g.add(p)})}
 if(st==='braids'){[-1,1].forEach(s=>{for(let i=0;i<6;i++){const b=sph(R*.15,c,true,12);at(b,s*R*(.86-i*.02),-R*.2-i*R*.24,R*(.1+i*.04));g.add(b)}})}
 if(st==='locs'){for(let i=0;i<13;i++){const a=(i/12-.5)*3.6,l=cap(R*.075,R*.95,c,true);at(l,Math.sin(a)*R*.98,-R*.25,Math.cos(a)*R*.98*-1+R*.2);if(l.position.z<R*.5)g.add(l)}}
 return g}

/* ---------- animal heads ---------- */
function animalParts(a,R,fur){const g=new THREE.Group(),lt=a==='panda'?'#ffffff':'#fff6ea',pk='#f4a6b8',dk=dark(fur,.7);
 const ear=(x,y,r,c,inner)=>{const e=sph(r,c);at(e,x,y,-R*.1);g.add(e);if(inner){const i=new THREE.Mesh(new THREE.SphereGeometry(r*.55,12,8),M(inner));at(i,x,y,-R*.1+r*.6,0,0,0,1,1,.4);g.add(i)}};
 const tri=(s,h,c,inner)=>{const e=mesh(new THREE.ConeGeometry(R*.3,R*h,4),c);at(e,s*R*.62,R*.85,-R*.1,0,Math.PI/4,-s*.35);g.add(e);if(inner){const i=new THREE.Mesh(new THREE.ConeGeometry(R*.15,R*h*.6,4),M(inner));at(i,s*R*.6,R*.8,R*.05,0,Math.PI/4,-s*.35);g.add(i)}};
 const snout=(c,w=.42,h=.3)=>{const s=sph(R*w,c,false);at(s,0,-R*.28,R*.72,0,0,0,1,h/w,.6);g.add(s);const n=new THREE.Mesh(new THREE.SphereGeometry(R*.09,12,8),M('#18202b'));at(n,0,-R*.17,R*.95,0,0,0,1.2,.8,.8);g.add(n)};
 if(a==='bear'||a==='panda'){[-1,1].forEach(s=>ear(s*R*.75,R*.72,R*.3,a==='panda'?'#18202b':fur,a==='panda'?null:dark(fur,1.2)));snout(lt);if(a==='panda')[-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.SphereGeometry(R*.2,14,10),M('#18202b'));at(p,s*R*.36,R*.04,R*.82,0,0,s*-.5,1,1.3,.4);g.add(p)})}
 if(a==='cat'){[-1,1].forEach(s=>tri(s,.6,fur,pk));const n=new THREE.Mesh(new THREE.SphereGeometry(R*.07,10,8),M(pk));at(n,0,-R*.14,R*.96);g.add(n)}
 if(a==='fox'){[-1,1].forEach(s=>tri(s,.75,fur,'#18202b'));snout(lt,.4,.26)}
 if(a==='dog'){[-1,1].forEach(s=>{const e=cap(R*.2,R*.45,dk);at(e,s*R*.95,-R*.05,-R*.05,0,0,s*.25);g.add(e)});snout(lt,.4,.3)}
 if(a==='bunny'){[-1,1].forEach(s=>{const e=cap(R*.17,R*.9,fur);at(e,s*R*.35,R*1.35,-R*.1,0,0,s*-.12);g.add(e);const i=new THREE.Mesh(new THREE.CapsuleGeometry(R*.08,R*.7,4,8),M(pk));at(i,s*R*.36,R*1.35,R*.04,0,0,s*-.12,1,1,.5);g.add(i)});const n=new THREE.Mesh(new THREE.SphereGeometry(R*.07,10,8),M(pk));at(n,0,-R*.14,R*.96);g.add(n)}
 if(a==='mouse'){[-1,1].forEach(s=>ear(s*R*.85,R*.7,R*.42,fur,pk));const n=new THREE.Mesh(new THREE.SphereGeometry(R*.08,10,8),M(pk));at(n,0,-R*.14,R*.96);g.add(n)}
 if(a==='frog'){[-1,1].forEach(s=>{const e=sph(R*.33,fur);at(e,s*R*.45,R*.78,R*.15);g.add(e)})}
 return g}

/* ---------- body ---------- */
export function buildCharacter(L0){const L={...defaultLook(),...L0},root=new THREE.Group(),G=new THREE.Group();root.add(G);
 const sz={kid:{leg:.4,torso:.38,R:.205,arm:.34},teen:{leg:.56,torso:.46,R:.18,arm:.42},adult:{leg:.7,torso:.54,R:.165,arm:.5}}[L.size]||{leg:.4,torso:.38,R:.205,arm:.34};
 const bw=L.build==='slim'?.86:L.build==='round'?1.28:1,AN=L.animal,skin=AN?(L.fur||ANIMAL_FUR[AN]):L.skin,R=AN?sz.R*1.12:sz.R;
 const tw=.125*bw*(L.size==='adult'?1.15:L.size==='kid'?1.05:1),td=tw*.78,sit=!!L.wheelchair,legR=.05*(bw>1?1.15:1);
 const hipY=sit?.5:sz.leg,shoulderY=hipY+sz.torso,neckH=AN?.01:.05,headY=shoulderY+neckH+R*.92;
 const topC=L.topColor,botC=L.bottomColor,longSleeve=['hoodie','sweater','uniform'].includes(L.top)&&!AN,dress=L.top==='dress';
 /* legs: thigh + shin, bent when sitting */
 const legC=AN?skin:(L.bottom==='pants'&&!dress?botC:skin);
 [-1,1].forEach(s=>{const hip=new THREE.Group();at(hip,s*tw*.55,hipY,0);G.add(hip);
  const tl=sz.leg*.5,th=cap(legR,tl-legR,legC);at(th,0,-tl/2,0);
  const knee=new THREE.Group();at(knee,0,-tl,0);hip.add(th,knee);const sh=cap(legR*.95,tl-legR,legC);at(sh,0,-tl/2,0);knee.add(sh);
  if(L.bottom==='shorts'&&!AN&&!dress){const so=cap(legR*1.18,tl*.55,botC);at(so,0,-tl*.28,0);hip.add(so)}
  const shoe=sph(.075,AN?dark(skin,.8):L.shoes);at(shoe,0,-tl-.03,.035,0,0,0,1,.6,1.45);knee.add(shoe);
  if(sit){hip.rotation.x=-Math.PI/2;knee.rotation.x=Math.PI/2}});
 /* torso */
 const torso=cap(tw,sz.torso-tw*1.2,L.top==='none'?skin:topC);at(torso,0,hipY+sz.torso/2,0,0,0,0,1,1,td/tw);G.add(torso);
 if(AN&&L.top==='none'){const belly=sph(tw*.75,'#fff6ea',false);at(belly,0,hipY+sz.torso*.42,td*.55,0,0,0,1,1.2,.5);G.add(belly)}
 if(!AN&&!dress&&(L.bottom==='pants'||L.bottom==='shorts')){const w=cap(tw*1.02,.02,botC);at(w,0,hipY+.04,0,0,0,0,1,1,td/tw);G.add(w)}
 if(dress||L.bottom==='skirt'){const sk=cyl(tw*1.02,tw*(dress?1.75:1.6),dress?sz.leg*.55:sz.leg*.38,dress?topC:botC);at(sk,0,hipY-(dress?sz.leg*.2:sz.leg*.13),0,0,0,0,1,1,.85);G.add(sk)}
 if(L.top==='hoodie'&&!AN){const hood=tor(tw*.85,.04,topC,Math.PI*2,true);at(hood,0,shoulderY-.01,-td*.35,Math.PI/2.4);G.add(hood);const pk=box(tw*1.2,sz.torso*.2,.02,dark(topC,.85),false);at(pk,0,hipY+sz.torso*.3,td*.98);G.add(pk)}
 if(L.top==='uniform'&&!AN){[-1,1].forEach(s=>{const c=mesh(new THREE.ConeGeometry(.04,.07,3),'#ffffff');at(c,s*.04,shoulderY-.03,td*.75,Math.PI,0,s*.5);G.add(c)})}
 if(L.vest){const v=cap(tw*1.1,sz.torso-tw*1.4,L.vestColor);at(v,0,hipY+sz.torso*.55,0,0,0,0,1,.82,(td*1.12)/(tw*1.1));G.add(v);[-1,1].forEach(s=>{const st=box(.05,.02,.01,'#cfd6dd',false);at(st,s*tw*.45,hipY+sz.torso*.5,td*1.12);G.add(st)})}
 if(L.backpack){const b=box(tw*1.5,sz.torso*.7,.12,L.backpackColor);at(b,0,hipY+sz.torso*.55,-td-.05);G.add(b);[-1,1].forEach(s=>{const st=box(.025,sz.torso*.75,.02,dark(L.backpackColor,.8),false);at(st,s*tw*.55,hipY+sz.torso*.55,td*.85);G.add(st)})}
 /* neck + head */
 if(!AN){const n=cyl(.04,.045,neckH+.05,skin,false);at(n,0,shoulderY+neckH/2,0);G.add(n)}
 const H=new THREE.Group();at(H,0,headY,0);G.add(H);
 const head=sph(R,skin);at(head,0,0,0,0,0,0,1,.97,.94);H.add(head);
 if(!AN){[-1,1].forEach(s=>{const e=sph(R*.2,skin);at(e,s*R*.97,-R*.02,-R*.02,0,0,0,.6,1,1);H.add(e)})}
 if(AN)H.add(animalParts(AN,R,skin));else H.add(hair(L,R));
 H.add(face(L,R,skin));
 if(!AN&&L.facial!=='none'){const fc=L.hairColor||'#3a2a20';if(L.facial==='mustache'){const m=cap(R*.06,R*.22,fc,false);at(m,0,-R*.2,R*.93,0,0,Math.PI/2);H.add(m)}else{const b=mesh(new THREE.SphereGeometry(R*1.0,24,14,0,Math.PI*2,Math.PI*.67,Math.PI*.33),fc,true);at(b,0,R*.02,R*.05,-.25,0,0,1,1,1);if(L.facial==='stubble'){b.material=new THREE.MeshToonMaterial({color:fc,gradientMap:grad(),transparent:true,opacity:.35});b.children.length=0}H.add(b)}}
 /* head accessories */
 if(L.glasses!=='none'){const gc=L.glasses==='sun'?'#18202b':L.glassesColor,ex=R*.36;[-1,1].forEach(s=>{const r=tor(R*.17,R*.028,gc);at(r,s*ex,R*.06,R*.97);H.add(r);if(L.glasses==='sun'){const d=new THREE.Mesh(new THREE.CircleGeometry(R*.17,20),F('#2b3440'));at(d,s*ex,R*.06,R*.985);H.add(d)}});const br=tube([[-ex+R*.17,R*.08,R*.98],[0,R*.12,R*1.0],[ex-R*.17,R*.08,R*.98]],R*.022,gc);H.add(br);[-1,1].forEach(s=>{const a=tube([[s*(ex+R*.17),R*.06,R*.95],[s*R*.95,R*.08,R*.2]],R*.02,gc);H.add(a)})}
 if(L.headphones){const hc=L.headphonesColor,band=tor(R*1.12,R*.07,hc,Math.PI,true);at(band,0,R*.05,0);H.add(band);[-1,1].forEach(s=>{const c=cyl(R*.3,R*.3,R*.2,hc,true);at(c,s*R*1.08,-R*.02,0,0,0,Math.PI/2);H.add(c)})}
 if(L.hearingAids){[-1,1].forEach(s=>{const a=cap(R*.06,R*.16,'#d9c3a5',false);at(a,s*R*1.03,R*.08,-R*.15,0,0,s*.3);H.add(a)})}
 if(L.hat==='beanie'){const b=mesh(new THREE.SphereGeometry(R*1.12,28,16,0,Math.PI*2,0,Math.PI*.48),L.hatColor);at(b,0,R*.05,0,-.15);H.add(b);const rim=tor(R*1.08,R*.1,dark(L.hatColor,.85),Math.PI*2,true);at(rim,0,R*.12,R*.02,Math.PI/2-.15);H.add(rim);const p=sph(R*.2,L.hatColor);at(p,0,R*1.18,-R*.1);H.add(p)}
 if(L.hat==='cap'){const b=mesh(new THREE.SphereGeometry(R*1.1,28,16,0,Math.PI*2,0,Math.PI*.42),L.hatColor);at(b,0,R*.08,0,-.1);H.add(b);const v=cyl(R*.62,R*.62,R*.05,L.hatColor,true);at(v,0,R*.5,R*.85,.25,0,0,1,1,.8);H.add(v)}
 if(L.hat==='bow'){[-1,1].forEach(s=>{const c=mesh(new THREE.ConeGeometry(R*.2,R*.35,4),L.hatColor);at(c,R*.4+s*R*.18,R*.92,R*.1,0,0,s*Math.PI/2);H.add(c)});const k=sph(R*.08,L.hatColor);at(k,R*.4,R*.92,R*.15);H.add(k)}
 if(L.hat==='crown'){const c=cyl(R*.55,R*.55,R*.32,'#ffd24a',true,8);at(c,0,R*1.0,-R*.05);H.add(c)}
 /* chewy necklace */
 if(L.chewy){const s=tube([[-tw*.6,shoulderY,td*.6],[0,shoulderY-sz.torso*.28,td*1.05],[tw*.6,shoulderY,td*.6]],.008,'#18202b');G.add(s);const p=tor(.04,.017,L.chewyColor,Math.PI*2,true);at(p,0,shoulderY-sz.torso*.33,td*1.08);G.add(p)}
 /* arms with elbows */
 const pose=L.aac?'hold':L.pose||'rest',arms={};
 [-1,1].forEach(s=>{const sh=new THREE.Group();at(sh,s*(tw+.035),shoulderY-.05,0);G.add(sh);const ul=sz.arm*.5,ar=.04;
  const up=cap(ar,ul-ar,AN?skin:(longSleeve?topC:skin));at(up,0,-ul/2,0);sh.add(up);
  if(!AN&&!longSleeve&&L.top!=='tank'){const sl=cap(ar*1.25,ul*.35,topC);at(sl,0,-ul*.22,0);sh.add(sl)}
  const el=new THREE.Group();at(el,0,-ul,0);sh.add(el);const lo=cap(ar*.95,ul-ar,AN?skin:(longSleeve?topC:skin));at(lo,0,-ul/2,0);el.add(lo);
  const hand=sph(.048,AN?dark(skin,.92):skin);at(hand,0,-ul-.02,0);el.add(hand);arms[s]={sh,el,hand}});
 const P=(s,z,x,ez=0,ex=0)=>{arms[s].sh.rotation.set(x,0,z);arms[s].el.rotation.set(ex,0,ez)};
 const poses={rest:()=>{P(-1,-.12,0,0,-.15);P(1,.12,0,0,-.15)},
  wave:()=>{P(-1,-.12,0,0,-.15);P(1,2.5,0,-.6,0)},
  point:()=>{P(-1,-.12,0,0,-.15);P(1,.2,-1.45,0,0)},
  hips:()=>{P(-1,-.65,0,1.8,0);P(1,.65,0,-1.8,0)},
  crossed:()=>{P(-1,-.15,-.5,0,-1.9);P(1,.15,-.6,0,-1.75)},
  ears:()=>{P(-1,-2.35,0,-2.0,0);P(1,2.35,0,2.0,0)},
  hide:()=>{P(-1,-.3,-1.2,0,-1.65);P(1,.3,-1.2,0,-1.65)},
  flap:()=>{P(-1,-2.3,0,.4,0);P(1,2.3,0,-.4,0)},
  reach:()=>{P(-1,-.15,-1.4,0,0);P(1,.15,-1.4,0,0)},
  think:()=>{P(-1,-.12,0,0,-.15);P(1,.25,-.5,0,-2.2)},
  hit:()=>{P(-1,-.12,0,0,-.15);P(1,.1,-1.6,0,.2)},
  hold:()=>{P(-1,-.2,-.6,0,-1.0);P(1,.2,-.6,0,-1.0)}};
 (poses[pose]||poses.rest)();
 if(L.fidget){const f=new THREE.Group();for(let i=0;i<3;i++){const a=i/3*Math.PI*2,d=cyl(.022,.022,.012,'#5b8fd6',true,14);at(d,Math.cos(a)*.03,Math.sin(a)*.03,0,Math.PI/2);f.add(d)}at(f,0,-.03,.04);arms[-1].hand.add(f)}
 if(L.aac){const t=box(.26,.19,.025,'#18202b');at(t,0,shoulderY-sz.torso*.45,td+.16,-.35);G.add(t);const sc=new THREE.Mesh(new THREE.PlaneGeometry(.23,.16),new THREE.MeshBasicMaterial({map:aacTex()}));at(sc,0,0,.014);t.add(sc)}
 /* tail for animals */
 if(AN){const tc={bear:[.06,skin],panda:[.06,'#f7f5f0'],bunny:[.07,'#ffffff'],cat:[0],fox:[0],dog:[0],mouse:[0],frog:[0]}[AN]||[0];if(tc[0]){const t=sph(tc[0],tc[1]);at(t,0,hipY+.05,-td-.03);G.add(t)}
  else if(AN==='cat'||AN==='mouse'||AN==='dog'||AN==='fox'){const tt=AN==='fox'?cap(.07,.25,skin):tube([[0,hipY+.05,-td],[.08,hipY+.15,-td-.12],[.05,hipY+.32,-td-.16]],AN==='mouse'?.012:.03,AN==='mouse'?'#f4a6b8':skin);if(AN==='fox'){at(tt,.08,hipY+.15,-td-.12,-.6,0,-.6)}G.add(tt)}}
 /* mobility */
 if(sit){const C=L.wheelchairColor||'#3a8fd0',ch=new THREE.Group();G.add(ch);const seat=box(.36,.05,.36,C);at(seat,0,hipY-.06,-.02);ch.add(seat);const back=box(.34,.42,.04,C);at(back,0,hipY+.17,-.2);ch.add(back);
  [-1,1].forEach(s=>{const w=tor(.26,.022,'#2b3440',Math.PI*2,true);at(w,s*.22,.27,-.05,0,Math.PI/2);ch.add(w);const rim=tor(.215,.01,'#9aa6b2');at(rim,s*.235,.27,-.05,0,Math.PI/2);ch.add(rim);const c=sph(.045,'#2b3440');at(c,s*.15,.045,.28);ch.add(c);const fr=cyl(.014,.014,.42,'#2b3440',false);at(fr,s*.17,.25,.22,.5);ch.add(fr)});G.position.y=0}
 if(L.walker&&!sit){const W=new THREE.Group(),wc='#9aa6b2';[-1,1].forEach(s=>{[.0,.3].forEach(z=>{const l=cyl(.014,.014,sz.leg+.2,wc,false);at(l,s*.24,(sz.leg+.2)/2,.32+z);W.add(l)});const rail=cyl(.016,.016,.32,wc,false);at(rail,s*.24,sz.leg+.2,.47,Math.PI/2);W.add(rail);const g=cap(.022,.06,'#2b3440',false);at(g,s*.24,sz.leg+.22,.36,Math.PI/2);W.add(g)});const cr=cyl(.014,.014,.48,wc,false);at(cr,0,sz.leg*.6,.62,0,0,Math.PI/2);W.add(cr);G.add(W);P(-1,-.1,-.55,0,-.4);P(1,.1,-.55,0,-.4)}
 root.userData={height:headY+R*(L.hair==='afro'?2:L.hair==='bun'?1.6:1.4),head:headY,R,look:L};return root}

let AT=null;function aacTex(){if(AT)return AT;const c=document.createElement('canvas');c.width=128;c.height=88;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,88);const col=['#ffd24a','#3a8fd0','#2f9e6b','#e2463a','#f0a35e','#8e5cc4'];for(let r=0;r<3;r++)for(let k=0;k<4;k++){x.fillStyle=col[(r*4+k)%6];x.fillRect(6+k*30,6+r*27,26,23)}AT=new THREE.CanvasTexture(c);return AT}

/* ---------- rendering ---------- */
export function lights(scene){scene.add(new THREE.HemisphereLight('#ffffff','#b9c4d0',1.6));const d=new THREE.DirectionalLight('#ffffff',2.2);d.position.set(1.5,3,4);scene.add(d)}
export function fitCamera(cam,obj,aspect,pad=1.12){const h=obj.userData.height||1.4,y=h/2;cam.aspect=aspect;const dist=(h*pad/2)/Math.tan(cam.fov*Math.PI/360);cam.position.set(0,y+.05,dist);cam.lookAt(0,y,0);cam.updateProjectionMatrix()}
let RR=null;
export function render(look,{w=240,h=300,yaw=0}={}){if(!RR){RR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});RR.setPixelRatio(1)}
 RR.setSize(w,h,false);const sc=new THREE.Scene();lights(sc);const ch=buildCharacter(look);ch.rotation.y=yaw;sc.add(ch);const cam=new THREE.PerspectiveCamera(28,w/h,.05,50);fitCamera(cam,ch,w/h);
 RR.setClearColor(0,0);RR.render(sc,cam);const url=RR.domElement.toDataURL('image/png');dispose(ch);return url}
export function dispose(o){o.traverse(m=>{if(m.geometry)m.geometry.dispose()})}
export {THREE};
