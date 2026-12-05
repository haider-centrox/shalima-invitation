/* Shalima 3D — Haider & Areeba arrive at the marquee. Optimised for phones. */
(function(){
const hero=document.getElementById('hero'),cvs=document.getElementById('c'),Q=new URLSearchParams(location.search);
const SHOT=Q.has('shot');
const fail=()=>{document.body.classList.add('no3d');window.__3d={begin(){},replay(){},setMode(){}};const l=document.getElementById('load');if(l)l.textContent='';document.body.classList.add('ready')};
if(!window.THREE){fail();return}
window.addEventListener('error',()=>{if(!document.body.classList.contains('ready'))fail()});
const T=THREE;let R;
try{R=new T.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:SHOT});if(!R.getContext())throw 0}catch(e){fail();return}
let DPR=Math.min(1.75,window.devicePixelRatio||1);R.setPixelRatio(DPR);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;
const S=new T.Scene(),CAM=new T.PerspectiveCamera(55,1,.1,700);
let seed=7;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};const rnd=(a,b)=>a+rand()*(b-a);
const C=h=>new T.Color(h).convertSRGBToLinear();
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());return t};
const glowTex=canvasTex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const M={};const mat=(key,c,o={})=>M[key]||(M[key]=new T.MeshStandardMaterial(Object.assign({color:C(c),roughness:.65,metalness:.03},o)));
const glowMats={};const glow=(c,size,op=1)=>{const k=c+'_'+op;const m=glowMats[k]||(glowMats[k]=new T.SpriteMaterial({map:glowTex,color:C(c),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));const s=new T.Sprite(m);s.scale.set(size,size,1);return s};
const add=(o,x=0,y=0,z=0)=>{o.position.set(x,y,z);S.add(o);return o};
const box=(w,h,d,m,x,y,z)=>add(new T.Mesh(new T.BoxGeometry(w,h,d),m),x,y,z);
const inst=(geo,m,list,colors)=>{const im=new T.InstancedMesh(geo,m,list.length),d=new T.Object3D();list.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.rotation.set(p[4]||0,p[5]||0,p[6]||0);const s=p[3]||1;if(Array.isArray(s))d.scale.set(s[0],s[1],s[2]);else d.scale.setScalar(s);d.updateMatrix();im.setMatrixAt(i,d.matrix);if(colors)im.setColorAt(i,C(colors[i%colors.length]))});S.add(im);return im};

// ---------- evening look ----------
const MODES={evening:{exposure:.98,fog:0x1c1a3a,hemi:[0x8a8ad0,0x1a1210,.55],key:[0xb8c0ff,.4],win:1.35,lamp:1.25,stars:1,
  sky:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#070a1e');g.addColorStop(.42,'#1a2150');g.addColorStop(.66,'#3c3570');g.addColorStop(.78,'#7a4a6e');g.addColorStop(.86,'#b8706a');g.addColorStop(1,'#1e1622');x.fillStyle=g;x.fillRect(0,0,w,h);
   x.fillStyle='#fff';for(let i=0;i<220;i++){x.globalAlpha=rnd(.25,.9);x.fillRect(rnd(0,w),rnd(0,h*.55),1.2,1.2)}x.globalAlpha=1;
   for(let i=0;i<22;i++){x.fillStyle='rgba(150,130,200,.10)';x.beginPath();x.ellipse(rnd(0,w),rnd(h*.35,h*.7),rnd(60,180),rnd(6,16),0,0,7);x.fill()}}}};
const pm=new T.PMREMGenerator(R);const envCache={};
const buildEnv=(name,m)=>{if(envCache[name])return envCache[name];const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(50,24,12),new T.MeshBasicMaterial({map:canvasTex(256,256,m.sky),side:T.BackSide})));
 const w=new T.Mesh(new T.BoxGeometry(60,6,1),new T.MeshBasicMaterial({color:new T.Color(1,.72,.4).multiplyScalar(m.win*1.3)}));w.position.set(0,4,-30);es.add(w);
 const l=new T.Mesh(new T.BoxGeometry(40,1,40),new T.MeshBasicMaterial({color:0x666666}));l.position.set(0,45,0);es.add(l);return envCache[name]=pm.fromScene(es,.03).texture};
const skyCache={};

// ---------- lights (kept few for speed) ----------
const hemi=new T.HemisphereLight(0xffffff,0,1);S.add(hemi);
const key=new T.DirectionalLight(0xffffff,1);key.position.set(30,18,30);S.add(key);
const front=new T.PointLight(C(0xffc27a),1.2,34,1.5);front.position.set(0,5,-.5);S.add(front);
const carL=new T.PointLight(C(0xfff0dc),.3,14,1.6);carL.position.set(3,3.5,9);S.add(carL);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const flood=new T.DirectionalLight(C(0xffd9a8),.75);flood.position.set(9,15,17);flood.target.position.set(0,0,1);S.add(flood);S.add(flood.target);
flood.castShadow=true;flood.shadow.mapSize.set(1024,1024);Object.assign(flood.shadow.camera,{left:-13,right:13,top:12,bottom:-10,near:1,far:60});flood.shadow.bias=-.0006;flood.shadow.normalBias=.02;

// ---------- ground: paving, runway, lawns ----------
const FZ=-6;
{const pv=canvasTex(512,512,(x,w,h)=>{x.fillStyle='#77736e';x.fillRect(0,0,w,h);for(let yy=0;yy<h;yy+=16)for(let xx=0;xx<w;xx+=32){const o=(yy/16)%2?16:0,v=rnd(-12,12);x.fillStyle=`rgb(${128+v},${124+v},${119+v})`;x.fillRect(xx+o+1,yy+1,30,14)}});
 pv.wrapS=pv.wrapT=T.RepeatWrapping;pv.repeat.set(30,8);
 add(new T.Mesh(new T.PlaneGeometry(90,22),new T.MeshStandardMaterial({map:pv,roughness:.42,envMapIntensity:.9})),-15,0,5).rotation.x=-Math.PI/2;
 const gr=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#3d5a2c';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=rnd(-22,22);x.fillStyle=`rgb(${60+v},${92+v},${44+v*.6})`;x.fillRect(rnd(0,w),rnd(0,h),2,rnd(2,5))}});
 gr.wrapS=gr.wrapT=T.RepeatWrapping;gr.repeat.set(70,70);
 const lawn=add(new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({map:gr,roughness:.95})),0,-.02,0);lawn.rotation.x=-Math.PI/2;
 const rt=canvasTex(128,512,(x,w,h)=>{x.fillStyle='#6a2c1f';x.fillRect(0,0,w,h);for(let yy=0;yy<h;yy+=12)for(let xx=0;xx<w;xx+=24){const o=(yy/12)%2?12:0,v=rnd(-14,14);x.fillStyle=`rgb(${128+v},${56+v*.6},${40+v*.4})`;x.fillRect(xx+o+1,yy+1,22,10)}});
 rt.wrapS=rt.wrapT=T.RepeatWrapping;rt.repeat.set(2,8);const rm=new T.MeshStandardMaterial({map:rt,roughness:.45,envMapIntensity:.9});
 add(new T.Mesh(new T.PlaneGeometry(8,44),rm),0,.012,20).rotation.x=-Math.PI/2;
 add(new T.Mesh(new T.CircleGeometry(8,40,Math.PI,Math.PI),rm),0,.014,-2.5).rotation.x=-Math.PI/2;
 // kerb stones
 const kb=mat('kerb',0xd9cfbf);[[-15,16.05,90,.3],[ -15,-6,90,.3]].forEach(k=>box(k[2],.12,k[3],kb,k[0],.06,k[1]));
 [-4.15,4.15].forEach(x=>box(.3,.12,26,kb,x,.06,29))}

S.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'||o.isMesh&&o.geometry.type==='CircleGeometry')o.receiveShadow=true});
// ---------- the marquee façade ----------
const plaster=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#fbf6ee';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=rnd(-18,10);x.fillStyle=`rgba(${200+v},${190+v},${175+v},.18)`;x.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,3))}for(let y=0;y<h;y+=64){x.fillStyle='rgba(150,130,110,.12)';x.fillRect(0,y,w,1.5)}});
plaster.wrapS=plaster.wrapT=T.RepeatWrapping;plaster.repeat.set(3,3);
const cream=mat('cream',0xf3e3c3,{roughness:.75,map:plaster}),creamL=mat('creamL',0xf8ecd2,{roughness:.7,map:plaster}),trim=mat('trim',0xe9d6b0,{map:plaster}),dark=mat('dark',0x1e1a18,{roughness:.5});
const winTex=fan=>canvasTex(128,192,(x,w,h)=>{const r=w/2;x.save();x.beginPath();x.moveTo(0,h);x.lineTo(0,r);x.arc(r,r,r,Math.PI,0);x.lineTo(w,h);x.closePath();x.clip();
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe6a8');g.addColorStop(.5,'#ffbf62');g.addColorStop(1,'#e88a3a');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.fillStyle='rgba(255,250,230,.55)';for(let i=0;i<5;i++){x.beginPath();x.arc(rnd(15,w-15),rnd(r,h-20),rnd(4,10),0,7);x.fill()}
 x.strokeStyle='#2a2018';x.lineWidth=5;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,fan?r:r*.6);x.stroke();x.lineWidth=4;[.5,.72].forEach(f=>{x.beginPath();x.moveTo(0,h*f);x.lineTo(w,h*f);x.stroke()});
 if(fan){x.lineWidth=3;for(let a=0;a<=6;a++){const an=Math.PI+a/6*Math.PI;x.beginPath();x.moveTo(r,r);x.lineTo(r+Math.cos(an)*r,r+Math.sin(an)*r);x.stroke()}x.beginPath();x.arc(r,r,r*.35,Math.PI,0);x.stroke();x.beginPath();x.moveTo(0,r);x.lineTo(w,r);x.stroke()}
 x.restore();x.strokeStyle='#d9c49a';x.lineWidth=7;x.beginPath();x.moveTo(2,h);x.lineTo(2,r);x.arc(r,r,r-2,Math.PI,0);x.lineTo(w-2,h);x.stroke()});
const winMat=new T.MeshBasicMaterial({map:winTex(false),transparent:true,toneMapped:false}),fanMat=new T.MeshBasicMaterial({map:winTex(true),transparent:true,toneMapped:false});
const lampSprites=[];
const win=(w,h,x,y,z,fan)=>{add(new T.Mesh(new T.PlaneGeometry(w,h),fan?fanMat:winMat),x,y,z);const g=add(glow(0xffb862,w*2.1,.3),x,y,z+.3);lampSprites.push(g)};
box(46,.9,9,trim,0,.45,FZ-4.5).receiveShadow=true;box(45,6,8,cream,0,3.9,FZ-4.2).receiveShadow=true;box(46,.4,8.8,trim,0,7.05,FZ-4.4);
{const pts=[];for(let i=0;i<120;i++){const x=-22.4+i*(44.8/120);if(Math.abs(x)>6.4)pts.push([x,7.6,FZ-.15])}inst(new T.CylinderGeometry(.07,.09,.7,6),creamL,pts);
 box(46,.18,.5,trim,0,8.0,FZ-.2);const posts=[];for(let x=-22;x<=22;x+=5.5)if(Math.abs(x)>6.4)posts.push([x,7.7,FZ-.2]);inst(new T.BoxGeometry(.5,.9,.5),trim,posts)}
{const xs=[-20.5,-16.5,-12.5,-8.5,8.5,12.5,16.5,20.5],pil=[],sc=[];xs.forEach(x=>{pil.push([x-2,3.9,FZ+.1]);win(2.1,3.4,x,3.0,FZ+.03,false);sc.push([x-2,5.35,FZ+.3]);lampSprites.push(add(glow(0xffd38a,1.4,.9),x-2,5.6,FZ+.4))});
 pil.push([22.5,3.9,FZ+.1],[-22.5,3.9,FZ+.1]);inst(new T.BoxGeometry(.55,6,.35),creamL,pil);inst(new T.BoxGeometry(.12,.3,.12),dark,sc)}
const PZ=FZ+.9;box(13,8.2,9,creamL,0,4.1,PZ-4.5);box(13.6,.5,9.4,trim,0,8.4,PZ-4.6);
{const sh=new T.Shape();sh.moveTo(-6.9,0);sh.lineTo(6.9,0);sh.lineTo(0,2.4);sh.lineTo(-6.9,0);add(new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false}),creamL),0,8.65,PZ-.75);
 const inner=new T.Shape();inner.moveTo(-6.1,.25);inner.lineTo(6.1,.25);inner.lineTo(0,2.0);inner.lineTo(-6.1,.25);add(new T.Mesh(new T.ShapeGeometry(inner),trim),0,8.65,PZ+.06)}
inst(new T.CylinderGeometry(.28,.3,7.3,16),creamL,[-6,-4.6,4.6,6].map(x=>[x,4.55,PZ+.4]));inst(new T.BoxGeometry(.8,.3,.8),trim,[-6,-4.6,4.6,6].flatMap(x=>[[x,8.1,PZ+.4],[x,1.0,PZ+.4]]));
win(3.6,5.6,0,3.9,PZ+.06,true);win(1.6,2.6,-2.9,3.4,PZ+.06,false);win(1.6,2.6,2.9,3.4,PZ+.06,false);box(4.2,.18,.3,trim,0,1.12,PZ+.15);
for(let i=0;i<4;i++)box(6-i*.4,.22,1.2-i*.25,trim,0,.11+i*.22,PZ+1.3-i*.25);
box(10.6,1.45,.12,mat('sign',0x5a1420,{roughness:.5}),0,7.55,PZ+.02);
const signMat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false});add(new T.Mesh(new T.PlaneGeometry(10,1.25),signMat),0,7.55,PZ+.1);
const drawSign=()=>{signMat.map=canvasTex(1024,128,(x,w,h)=>{x.textAlign='center';x.shadowColor='rgba(255,190,90,.95)';x.shadowBlur=14;const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#e9b85a');g.addColorStop(.5,'#fff3cf');g.addColorStop(1,'#e9b85a');x.fillStyle=g;x.font='86px "Great Vibes", cursive';x.fillText('Haider ♥ Areeba',w/2,96)});signMat.needsUpdate=true};drawSign();
// front balustrade
{const pts=[];for(let x=-22;x<=22;x+=.32)if(Math.abs(x)>4.2)pts.push([x,1.26,FZ+1.6]);inst(new T.CylinderGeometry(.06,.08,.62,6),creamL,pts);[-1,1].forEach(sd=>{box(18,.14,.35,trim,sd*13.1,1.62,FZ+1.6);box(18,.3,.5,trim,sd*13.1,.95,FZ+1.6)});
 for(let x=-21;x<=21;x+=3)lampSprites.push(add(glow(0xffcf8a,2,.55),x,.3,FZ+.6))}

// ---------- landscaping ----------
const leafM=mat('leaf',0x3a6436,{flatShading:true,roughness:.85}),leafM2=mat('leaf2',0x2c5230,{flatShading:true,roughness:.85}),trunkM=mat('trunk',0x3b2a20),potM=mat('pot',0x6a5240),hedgeM=mat('hedge',0x2f5a2c,{roughness:.9});
// planters at the façade
{const xs=[-4.6,-3.6,3.6,4.6,-10,10,-16,16,-21,21];inst(new T.CylinderGeometry(.35,.25,.6,10),potM,xs.map(x=>[x,.3,FZ+2.6]));inst(new T.IcosahedronGeometry(.55,1),leafM,xs.map(x=>[x,1.05,FZ+2.6]))}
// hedges lining forecourt front and runway
{const h=[];for(let x=-58;x<=28;x+=2.2){if(Math.abs(x)<4.6)continue;h.push([x,.45,16.8,[2.1,.9,.9]])}for(let z=17.5;z<=41;z+=2.2){h.push([-4.9,.4,z,[.8,.8,2.1]]);h.push([4.9,.4,z,[.8,.8,2.1]])}
 for(let z=-4;z<=16;z+=2.2){h.push([30,.5,z,[.9,1,2.1]])}
 inst(new T.BoxGeometry(1,1,1),hedgeM,h)}
// flower beds
{const f=[],cols=['#f6f2ea','#f2b8c4','#e8556e','#f5c75a','#ffffff','#c94a6a'];
 for(let i=0;i<900;i++){const sd=rand()<.5?-1:1;f.push([sd*rnd(5.6,8.6),rnd(.18,.36),rnd(17.5,40),rnd(.7,1.2)])}
 for(let i=0;i<500;i++){f.push([rnd(-56,26),rnd(.2,.38),rnd(17.4,18.6),rnd(.7,1.1)])}
 for(let i=0;i<260;i++){const sd=rand()<.5?-1:1;f.push([sd*rnd(7,22),rnd(.15,.3),rnd(-4.6,-3.8)+rnd(0,.5)+ (FZ+2.1+4.6)-0,rnd(.6,1)])}
 inst(new T.IcosahedronGeometry(.12,0),mat('flower',0xffffff,{roughness:.6}),f,cols)}
// lawn lamps along runway + plaza lamps
{const lp=[];for(let z=26;z<=44;z+=6){lp.push([-5.6,0,z],[5.6,0,z])}for(let x=-50;x<=-10;x+=8)lp.push([x,0,15.6]);
 inst(new T.CylinderGeometry(.05,.07,3,8),mat('post',0x2a2420,{metalness:.6,roughness:.35}),lp.map(p=>[p[0],1.5,p[2]]));inst(new T.SphereGeometry(.2,12,8),new T.MeshBasicMaterial({color:C(0xffe2a8),toneMapped:false}),lp.map(p=>[p[0],3.1,p[2]]));
 lp.forEach(p=>lampSprites.push(add(glow(0xffc777,2.4,.8),p[0],3.1,p[2])))}
// fountains in the lawns
const fountains=[];
{const basin=mat('basin',0xe9dfcc),water=new T.MeshStandardMaterial({color:C(0x4a7a8a),roughness:.1,metalness:.3,envMapIntensity:1.2});
 [[-13,26],[13,26]].forEach(([x,z])=>{add(new T.Mesh(new T.CylinderGeometry(2.2,2.3,.5,28),basin),x,.25,z);add(new T.Mesh(new T.CylinderGeometry(2,2,.06,28),water),x,.48,z);add(new T.Mesh(new T.CylinderGeometry(.25,.35,1.4,12),basin),x,1,z);add(new T.Mesh(new T.CylinderGeometry(.8,.6,.2,20),basin),x,1.75,z);
  const n=160,pos=new Float32Array(n*3),vel=[];for(let i=0;i<n;i++){pos.set([x,1.9,z],i*3);vel.push(0,0,0,rand()*1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
  const pts=new T.Points(g,new T.PointsMaterial({size:.12,color:0xdff4ff,transparent:true,opacity:.85,depthWrite:false}));S.add(pts);fountains.push({x,z,pts,vel});lampSprites.push(add(glow(0x9fd6ff,3.5,.35),x,1,z))})}
// trees (instanced)
{const tr=[],cn=[],cn2=[];const place=(x,z,s)=>{tr.push([x,1.1*s,z,[s,s,s]]);(rand()<.5?cn:cn2).push([x,3.4*s,z,[s*.9,s*1.15,s*.9],rand()*3,rand()*3,0])};
 for(let i=0;i<26;i++)place(rnd(-62,-34),rnd(-14,40),rnd(1.1,1.8));for(let i=0;i<26;i++)place(rnd(34,62),rnd(-14,40),rnd(1.1,1.8));
 for(let i=0;i<24;i++)place(rnd(-30,30)*(rand()<.5?1:-1)*.0+rnd(-30,30),rnd(44,70),rnd(1.2,1.9));
 for(let x=-30;x<=30;x+=4)place(x+rnd(-1,1),rnd(-17,-14),rnd(1.2,1.7));
 [[-26,-2],[26,-2],[-29,4],[29,4]].forEach(p=>place(p[0],p[1],1.6));
 inst(new T.CylinderGeometry(.18,.28,2.2,6),trunkM,tr);inst(new T.IcosahedronGeometry(1.8,1),leafM,cn);inst(new T.IcosahedronGeometry(1.8,1),leafM2,cn2)}
// Margalla hills + distant city lights
{const hm=mat('hill',0x223a3a,{flatShading:true,roughness:1}),hm2=mat('hill2',0x2c4848,{flatShading:true,roughness:1});
 for(let i=0;i<9;i++){const g=new T.ConeGeometry(rnd(40,70),rnd(22,40),6);const m=add(new T.Mesh(g,i%2?hm:hm2),-220+i*55+rnd(-10,10),8,-200+rnd(-20,10));m.rotation.y=rnd(0,3)}
 const n=500,p=[];for(let i=0;i<n;i++)p.push(rnd(-200,200),rnd(.5,3),rnd(-150,-90));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 var city=new T.Points(g,new T.PointsMaterial({size:.9,map:glowTex,color:0xffd6a0,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));S.add(city)}

// ---------- the roadster (Copen-style, right-hand drive) ----------
const car=new T.Group(),wheels=[];
{const paint=new T.MeshPhysicalMaterial({color:C(0xa30d1c),metalness:.4,roughness:.24,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.25});
 const black=mat('cblack',0x0c0c0e,{roughness:.5}),rubber=mat('rubber',0x141414,{roughness:.9}),chrome=new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.08}),alloy=new T.MeshStandardMaterial({color:C(0xd6d8dc),metalness:.75,roughness:.3,envMapIntensity:.6});
 const s=new T.Shape();s.moveTo(1.62,.18);s.lineTo(1.46,.18);s.absarc(1.08,.32,.4,-.36,Math.PI+.36,false);s.lineTo(-.7,.18);s.absarc(-1.08,.32,.4,-.36,Math.PI+.36,false);
 s.lineTo(-1.62,.2);s.quadraticCurveTo(-1.75,.3,-1.75,.5);s.lineTo(-1.73,.66);s.quadraticCurveTo(-1.67,.87,-1.3,.89);s.lineTo(-.95,.89);s.quadraticCurveTo(-.84,.87,-.8,.77);s.lineTo(.22,.77);s.quadraticCurveTo(.36,.79,.48,.81);
 s.quadraticCurveTo(1.22,.79,1.58,.61);s.quadraticCurveTo(1.79,.5,1.77,.34);s.quadraticCurveTo(1.75,.2,1.62,.18);
 const W=1.34,g=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:true,bevelThickness:.13,bevelSize:.1,bevelSegments:5,curveSegments:32});g.translate(0,0,-W/2);
 const pos=g.attributes.position,v=new T.Vector3(),sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);let f=1-.2*sm(1.1,1.9,v.x)-.12*sm(-1.2,-1.9,v.x);f*=1-.1*sm(.5,.92,v.y);pos.setZ(i,v.z*f)}g.computeVertexNormals();car.add(new T.Mesh(g,paint));
 [.78,-.78].forEach(z=>{const l=new T.Mesh(new T.BoxGeometry(1.1,.012,.01),black);l.position.set(-.2,.5,z*.995);car.add(l);
 const sk=new T.Mesh(new T.BoxGeometry(1.5,.07,.05),black);sk.position.set(0,.2,z*.99);car.add(sk);
 const dg=new T.Mesh(new T.BoxGeometry(.006,.42,.012),black);dg.position.set(.38,.52,z*.985);car.add(dg);const dg2=dg.clone();dg2.position.x=-.66;car.add(dg2);
 const hd=new T.Mesh(new T.BoxGeometry(.12,.025,.02),chrome);hd.position.set(-.5,.66,z*.97);car.add(hd);
 const ind=new T.Mesh(new T.BoxGeometry(.06,.025,.01),mat('ind',0xffa020,{emissive:C(0xff8a00),emissiveIntensity:.6}));ind.position.set(.9,.55,z*.96);car.add(ind)});
 const well=mat('well',0x050505,{roughness:1});[[1.08,.32],[-1.08,.32]].forEach(p=>{const w=new T.Mesh(new T.CylinderGeometry(.39,.39,1.3,24,1,true,Math.PI/2,Math.PI),well);w.rotation.x=Math.PI/2;w.rotation.y=0;w.position.set(p[0],p[1],0);car.add(w)});
 const lip=new T.Mesh(new T.BoxGeometry(.06,.05,1.2),black);lip.position.set(1.74,.17,0);car.add(lip);
 const spl=new T.Mesh(new T.BoxGeometry(.08,.03,1.1),black);spl.position.set(-1.66,.9,0);car.add(spl);
 [.55,-.55].forEach(z=>{const drl=new T.Mesh(new T.BoxGeometry(.02,.018,.22),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));drl.position.set(1.74,.47,z*.95);drl.rotation.y=z>0?-.4:.4;car.add(drl)});
 const rvm=new T.Mesh(new T.BoxGeometry(.03,.05,.16),black);rvm.position.set(.2,1.2,0);car.add(rvm);
 const cab=new T.Mesh(new T.BoxGeometry(1.08,.05,1.22),mat('cab',0x241312,{roughness:.8}));cab.position.set(-.29,.8,0);car.add(cab);
 const seatM=mat('seat',0x3a1d1a,{roughness:.7});[.32,-.32].forEach(z=>{const b=new T.Mesh(new T.BoxGeometry(.14,.34,.42),seatM);b.position.set(-.86,.93,z);b.rotation.z=.2;car.add(b);const h=new T.Mesh(new T.SphereGeometry(.11,10,8),seatM);h.position.set(-.93,1.16,z);h.scale.set(.7,1,1.3);car.add(h)});
 const glass=new T.MeshStandardMaterial({color:0xdfeef6,transparent:true,opacity:.22,roughness:0,metalness:.2,side:T.DoubleSide});
 const wsG=new T.BufferGeometry();wsG.setAttribute('position',new T.BufferAttribute(new Float32Array([.5,.83,-.64,.5,.83,.64,.14,1.25,.56,.14,1.25,-.56]),3));wsG.setIndex([0,1,2,0,2,3]);wsG.computeVertexNormals();car.add(new T.Mesh(wsG,glass));
 car.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.5,.83,-.66],[.14,1.26,-.58],[.14,1.26,.58],[.5,.83,.66]].map(p=>new T.Vector3(...p)),false,'catmullrom',0),20,.03,6,false),black));
 const dash=new T.Mesh(new T.BoxGeometry(.24,.14,1.2),mat('dash',0x1a1214));dash.position.set(.38,.88,0);car.add(dash);
 const sw=new T.Mesh(new T.TorusGeometry(.15,.022,8,24),black);sw.position.set(-.18,.98,.31);sw.rotation.y=Math.PI/2;sw.rotation.x=-.5;car.add(sw); // steering on the right (+z)
 const hs=new T.Shape();hs.moveTo(0,0);hs.lineTo(.42,.05);hs.quadraticCurveTo(.5,.1,.46,.17);hs.lineTo(.08,.13);hs.quadraticCurveTo(-.02,.08,0,0);
 const hg=new T.ExtrudeGeometry(hs,{depth:.05,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:2});const lens=new T.MeshStandardMaterial({color:0xffffff,metalness:.6,roughness:.05,emissive:C(0xfff1d0),emissiveIntensity:.35});
 [1,-1].forEach(sd=>{const h=new T.Mesh(hg,lens);h.rotation.set(0,sd>0?-Math.PI/2:Math.PI/2,0);const grp=new T.Group();grp.add(h);grp.rotation.z=-.42;grp.position.set(1.5,.6,sd*.26);car.add(grp);
  const pr=new T.Mesh(new T.SphereGeometry(.05,10,8),chrome);pr.position.set(1.6,.58,sd*.52);car.add(pr);const gl=glow(0xfff6dc,.9,.7);gl.position.set(1.72,.58,sd*.52);car.add(gl)});
 const hc=canvasTex(128,48,(x,w,h)=>{x.fillStyle='#050506';x.fillRect(0,0,w,h);x.strokeStyle='#2a2a30';x.lineWidth=1.5;for(let yy=0;yy<h+6;yy+=6)for(let xx=0;xx<w+8;xx+=8){const o=(yy/6)%2?4:0;x.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;x.lineTo(xx+o+Math.cos(a)*3,yy+Math.sin(a)*3)}x.closePath();x.stroke()}});
 const gs=new T.Shape();gs.moveTo(-.46,.14);gs.lineTo(.46,.14);gs.lineTo(.36,-.13);gs.lineTo(-.36,-.13);gs.lineTo(-.46,.14);
 const gr=new T.Mesh(new T.ShapeGeometry(gs),new T.MeshStandardMaterial({map:hc,roughness:.6}));gr.rotation.y=Math.PI/2;gr.position.set(1.775,.33,0);
 const uv=gr.geometry.attributes.uv,gp=gr.geometry.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(gp.getX(i)+.46)/.92,(gp.getY(i)+.13)/.27);car.add(gr);
 car.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.46,.14],[.46,.14],[.36,-.13],[-.36,-.13]].map(p=>new T.Vector3(1.78,.33+p[1],p[0])),true,'catmullrom',0),32,.012,6,true),chrome));
 const plate=new T.Mesh(new T.PlaneGeometry(.46,.12),new T.MeshBasicMaterial({map:canvasTex(256,68,(x,w,h)=>{x.fillStyle='#fdfcf7';x.fillRect(0,0,w,h);x.strokeStyle='#222';x.lineWidth=4;x.strokeRect(2,2,w-4,h-4);x.fillStyle='#1a1a1a';x.font='bold 42px Jost, sans-serif';x.textAlign='center';x.fillText('H ♥ A',w/2,50)})}));plate.position.set(1.785,.17,0);plate.rotation.y=Math.PI/2;car.add(plate);
 [.52,-.52].forEach(z=>{const t=new T.Mesh(new T.SphereGeometry(.1,12,8),mat('tail',0xff2030,{emissive:C(0xc00010),emissiveIntensity:.9}));t.scale.set(.35,.55,1.1);t.position.set(-1.75,.62,z);car.add(t)});
 [.82,-.82].forEach(z=>{const m=new T.Mesh(new T.SphereGeometry(.08,12,8),paint);m.scale.set(.7,.6,1.1);m.position.set(.42,.93,z);car.add(m)});
 const tire=new T.TorusGeometry(.215,.095,12,32),rim=new T.CylinderGeometry(.19,.19,.16,24),spoke=new T.BoxGeometry(.035,.32,.025);
 [[1.08,.31,.71],[1.08,.31,-.71],[-1.08,.31,.71],[-1.08,.31,-.71]].forEach(p=>{const w=new T.Group();w.add(new T.Mesh(tire,rubber));const r=new T.Mesh(rim,alloy);r.rotation.x=Math.PI/2;w.add(r);
  for(let k=0;k<10;k++){const sp=new T.Mesh(spoke,alloy);sp.rotation.z=k*Math.PI/5;sp.position.z=p[2]>0?.085:-.085;sp.scale.x=k%2?.7:1;w.add(sp)}w.position.set(...p);car.add(w);wheels.push(w)});
 const lathe=(pts,m)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),20),m);
 const torsoPts=[[0,0],[.21,0],[.22,.17],[.2,.32],[.24,.42],[.22,.48],[.14,.52],[.06,.55],[0,.56]];const goldM=new T.MeshStandardMaterial({color:C(0xd9b56a),metalness:.9,roughness:.25});
 const person=o=>{const g=new T.Group();g.add(lathe(torsoPts,new T.MeshStandardMaterial({color:C(o.outfit),roughness:o.sheen?.35:.55,metalness:o.sheen?.15:0})));const sk=new T.MeshStandardMaterial({color:C(o.skin),roughness:.5});
  const nk=new T.Mesh(new T.CylinderGeometry(.05,.055,.1,10),sk);nk.position.y=.59;g.add(nk);const hd=new T.Mesh(new T.SphereGeometry(.12,20,14),sk);hd.scale.set(1,1.12,.95);hd.position.y=.74;g.add(hd);
  const hr=new T.Mesh(new T.SphereGeometry(.127,20,14,0,6.28,0,Math.PI*(o.long?.62:.47)),mat('hair',0x1d120e,{roughness:.6}));hr.scale.set(1,1.1,.98);hr.position.set(-.012,.76,0);hr.rotation.z=.25;g.add(hr);
  const am=new T.MeshStandardMaterial({color:C(o.outfit),roughness:.55});[.19,-.19].forEach(z=>{const a=new T.Mesh(new T.CylinderGeometry(.048,.043,.36,8),am);if(o.drive){a.position.set(.16,.44,z*.8);a.rotation.z=-1.25}else{a.position.set(.12,.3,z);a.rotation.z=-1}g.add(a);const h=new T.Mesh(new T.SphereGeometry(.043,8,6),sk);if(o.drive)h.position.set(.33,.5,z*.62);else h.position.set(.27,.2,z*.8);g.add(h)});const brow=mat('brow',0x2a1a14);[.045,-.045].forEach(z=>{const ey=new T.Mesh(new T.SphereGeometry(.013,8,6),mat('eye',0x1a100c,{roughness:.3}));ey.position.set(.108,.755,z);g.add(ey);const br=new T.Mesh(new T.BoxGeometry(.006,.008,.04),brow);br.position.set(.112,.79,z);g.add(br)});const lip=new T.Mesh(new T.BoxGeometry(.006,.01,.04),mat(o.long?'lipb':'lipg',o.long?0xa8384a:0x8a5a4a));lip.position.set(.116,.69,0);g.add(lip);const nose=new T.Mesh(new T.SphereGeometry(.018,8,6),sk);nose.position.set(.122,.725,0);nose.scale.set(1,1.3,.8);g.add(nose);return g};
 const bride=person({outfit:0xe8c9a0,skin:0xe6ae8a,long:true,sheen:true});
 const dup=lathe([[0,.93],[.07,.92],[.15,.85],[.17,.74],[.19,.59],[.28,.47],[.31,.3],[.3,.17]],new T.MeshStandardMaterial({color:C(0xf6e2c0),transparent:true,opacity:.6,side:T.DoubleSide,roughness:.5}));dup.position.x=-.02;bride.add(dup);
 const ed=new T.Mesh(new T.TorusGeometry(.305,.011,6,32),goldM);ed.rotation.x=Math.PI/2;ed.position.set(-.02,.17,0);bride.add(ed);const tk=new T.Mesh(new T.SphereGeometry(.02,8,6),goldM);tk.position.set(.11,.84,0);bride.add(tk);
 bride.position.set(-.62,.44,-.31);car.add(bride);
 const groom=person({outfit:0x1a1a20,skin:0xd4996f,drive:true});[.13,.22,.31,.4].forEach(y=>{const b=new T.Mesh(new T.SphereGeometry(.014,6,4),goldM);b.position.set(.222-(y-.13)*.05,y,0);groom.add(b)});
 const bd=new T.Mesh(new T.SphereGeometry(.121,20,12,0,6.28,Math.PI*.55,Math.PI*.45),mat('beard',0x24160f,{roughness:.9}));bd.scale.set(1,1.12,.95);bd.position.y=.74;bd.rotation.z=-.15;groom.add(bd);
 groom.position.set(-.62,.44,.31);car.add(groom); // groom drives (right-hand seat)
 const fg=new T.IcosahedronGeometry(.1,1),fl=[];for(let i=0;i<46;i++){const t=i/45;fl.push([.85+Math.sin(t*Math.PI)*.7,.82-Math.sin(t*Math.PI)*.1,-.6+1.2*t,.6])}for(let i=0;i<36;i++)fl.push([1.25+rnd(-.1,.1),.79+rnd(0,.07),rnd(-.14,.14),rnd(.8,1.2)]);for(let i=0;i<28;i++)fl.push([-1.5+rnd(-.08,.08),.93+rnd(0,.05),rnd(-.46,.46),rnd(.6,.9)]);
 const im=new T.InstancedMesh(fg,mat('cflower',0xffffff,{roughness:.5}),fl.length);const dd=new T.Object3D();const fc=['#ffffff','#fff4e6','#f9e2d6','#f2c4c4'];fl.forEach((p,i)=>{dd.position.set(p[0],p[1],p[2]);dd.scale.setScalar(p[3]);dd.rotation.set(rnd(0,6),rnd(0,6),0);dd.updateMatrix();im.setMatrixAt(i,dd.matrix);im.setColorAt(i,C(fc[i%4]))});car.add(im);
 const sh=new T.Mesh(new T.PlaneGeometry(4.4,2.3),new T.MeshBasicMaterial({map:canvasTex(64,32,x=>{const g=x.createRadialGradient(32,16,2,32,16,31);g.addColorStop(0,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,32)}),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;car.add(sh);
}
car.traverse(o=>{if(o.isMesh&&o.material&&!o.material.transparent&&o.geometry.type!=='PlaneGeometry')o.castShadow=true});S.add(car);

// ---------- petals & fireworks ----------
const PN=170;const petals=new T.InstancedMesh(new T.PlaneGeometry(.13,.09),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),PN);const pd=[],dm=new T.Object3D();const pcols=['#ffffff','#fff1e6','#f6c6cc','#e9cf9c','#d2394e'];
for(let i=0;i<PN;i++){pd.push({x:rnd(-9,9),y:rnd(0,12),z:rnd(-3,14),vy:rnd(.01,.026),r:rnd(0,6),vr:rnd(-.05,.05)});petals.setColorAt(i,C(pcols[i%pcols.length]))}petals.visible=false;S.add(petals);
// ---------- fireworks: rockets, big bursts with trails, golden willows, hearts ----------
let fireOK=true;const rockets=[],bursts=[];const FW_COLS=[[1,.72,.18],[1,.32,.6],[.95,.92,1],[1,.14,.24],[.2,.9,.85],[1,.5,.12],[.62,.42,1],[.4,1,.45]];
const flashMat=new T.SpriteMaterial({map:glowTex,color:0xffffff,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false});
const firework=(opt={})=>{if(!fireOK&&!opt.force)return;if(rockets.length+bursts.length>(fireOK?7:3))return;
 const x=opt.x??rnd(-14,14),z=opt.z??rnd(-24,-13),y=opt.y??rnd(16,23);
 const head=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xfff0c8,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));head.scale.set(1.1,1.1,1);head.position.set(x+rnd(-1,1),2,z);S.add(head);
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const tail=new T.LineSegments(tg,new T.LineBasicMaterial({color:0xffd9a0,transparent:true,opacity:.8,blending:T.AdditiveBlending,fog:false}));S.add(tail);
 rockets.push({head,tail,x,y,z,vy:rnd(17,21),kind:opt.kind||['peony','peony','willow','ring','heart','peony'][(rand()*6)|0]})};
const explode=(r)=>{const kind=r.kind,heart=kind==='heart',willow=kind==='willow',ring=kind==='ring';const n=heart?160:willow?170:ring?120:200;
 const c1=willow?[1,.66,.2]:FW_COLS[(rand()*FW_COLS.length)|0],c2=FW_COLS[(rand()*FW_COLS.length)|0];
 const pos=new Float32Array(n*3),col=new Float32Array(n*3),vel=new Float32Array(n*3),tp=new Float32Array(n*6),tc=new Float32Array(n*6);const sp=(willow?7:heart?6.5:ring?9:rnd(8,11))*1.45;
 for(let i=0;i<n;i++){let vx,vy,vz;
  if(heart){const t=i/n*Math.PI*2;vx=16*Math.pow(Math.sin(t),3)/16;vy=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16;vz=rnd(-.05,.05)}
  else if(ring){const t=i/n*Math.PI*2;vx=Math.cos(t);vy=Math.sin(t)*.35;vz=Math.sin(t)}
  else{const th=rand()*6.283,ph=Math.acos(2*rand()-1);vx=Math.sin(ph)*Math.cos(th);vy=Math.cos(ph);vz=Math.sin(ph)*Math.sin(th)}
  const s=sp*(heart||ring?1:rnd(.75,1.05));vel.set([vx*s,vy*s,vz*s],i*3);pos.set([r.x,r.y,r.z],i*3);const c=rand()<.7?c1:c2;col.set(c,i*3);tc.set([...c,...c],i*6)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
 const pts=new T.Points(g,new T.PointsMaterial({size:willow?.8:.92,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,toneMapped:false}));S.add(pts);
 const lg=new T.BufferGeometry();lg.setAttribute('position',new T.BufferAttribute(tp,3));lg.setAttribute('color',new T.BufferAttribute(tc,3));
 const lines=new T.LineSegments(lg,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));S.add(lines);
 const fl=new T.Sprite(flashMat.clone());fl.material.color.setRGB(...c1);fl.position.set(r.x,r.y,r.z);fl.scale.set(1,1,1);S.add(fl);
 bursts.push({pts,lines,vel,fl,life:willow?3.2:2.3,max:willow?3.2:2.3,drag:willow?1.6:heart?1.1:1.9,grav:willow?3.2:heart?1.2:2.4,trail:willow?.22:.09,flash:0})};
const fireTick=dt=>{for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.vy-=9*dt;r.head.position.y+=r.vy*dt;r.head.position.x+=Math.sin(r.head.position.y*.6)*.01;
  const a=r.tail.geometry.attributes.position.array;a[0]=r.head.position.x;a[1]=r.head.position.y;a[2]=r.head.position.z;a[3]=r.head.position.x;a[4]=r.head.position.y-Math.max(.5,r.vy*.12);a[5]=r.head.position.z;r.tail.geometry.attributes.position.needsUpdate=true;
  if(r.head.position.y>=r.y||r.vy<2){explode(r);S.remove(r.head);S.remove(r.tail);r.head.material.dispose();r.tail.geometry.dispose();rockets.splice(i,1)}}
 for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.life-=dt;const k=Math.max(0,b.life/b.max),a=b.pts.geometry.attributes.position.array,t=b.lines.geometry.attributes.position.array,v=b.vel,dr=Math.exp(-b.drag*dt);
  for(let j=0,q=0;j<a.length;j+=3,q+=6){v[j]*=dr;v[j+1]=v[j+1]*dr-b.grav*dt;v[j+2]*=dr;a[j]+=v[j]*dt;a[j+1]+=v[j+1]*dt;a[j+2]+=v[j+2]*dt;
   t[q]=a[j];t[q+1]=a[j+1];t[q+2]=a[j+2];t[q+3]=a[j]-v[j]*b.trail;t[q+4]=a[j+1]-v[j+1]*b.trail;t[q+5]=a[j+2]-v[j+2]*b.trail}
  b.pts.geometry.attributes.position.needsUpdate=true;b.lines.geometry.attributes.position.needsUpdate=true;
  b.pts.material.opacity=Math.min(1,k*1.6)*(.75+.25*Math.sin(b.life*40));b.lines.material.opacity=.7*k;
  b.flash+=dt;const fs=b.flash<.12?b.flash/.12*14:14;b.fl.scale.set(fs,fs,1);b.fl.material.opacity=.6*Math.max(0,1-b.flash/.45);
  if(b.life<=0){[b.pts,b.lines,b.fl].forEach(o=>{S.remove(o);o.geometry&&o.geometry.dispose();o.material.dispose()});bursts.splice(i,1)}}};
const volley=(n,gap)=>{for(let i=0;i<n;i++)setTimeout(()=>firework({force:true,kind:i===n-1?'heart':undefined,x:-12+i*(24/(n-1||1))+rnd(-1.5,1.5)}),i*gap)};

// ---------- mode ----------
let MODE;
const applyMode=name=>{const m=MODES[name];MODE=m;S.background=skyCache[name]||(skyCache[name]=canvasTex(512,512,m.sky));S.environment=buildEnv(name,m);S.fog=new T.Fog(C(m.fog),55,260);R.toneMappingExposure=m.exposure;
 hemi.color=C(m.hemi[0]);hemi.groundColor=C(m.hemi[1]);hemi.intensity=m.hemi[2];key.color=C(m.key[0]);key.intensity=m.key[1];
 winMat.color.setScalar(m.win);fanMat.color.setScalar(m.win);Object.values(glowMats).forEach(g=>{g.opacity=Math.min(1,(g.userData.o??(g.userData.o=g.opacity))*m.lamp)});city.material.opacity=m.stars?1:.5;
 front.intensity=1.2*m.lamp;carL.intensity=m.stars?1.3:.3;document.documentElement.dataset.mode=name};
applyMode('evening');


// ---------- the invitation, written in 3D ----------
let LANG='en';
const UR=()=>LANG==='ur';
const F={ar:'"Amiri", serif',ur:'"Noto Nastaliq Urdu", serif'};
const SERIF=(wt,px)=>`${wt} ${px}px "Cormorant Garamond", Georgia, serif`,SANS=(wt,px)=>`${wt} ${px}px Jost, Arial, sans-serif`,SCRIPT=px=>`${px}px "Great Vibes", cursive`,URF=(wt,px)=>`${wt} ${px}px "Noto Nastaliq Urdu", serif`;
const INK='#4a1220',GOLD='#94701f',SOFT='#5a4a44';
const paperBg=(x,w,h,dark)=>{x.fillStyle=dark?'#2a1020':'#fffaf2';x.fillRect(0,0,w,h);
 x.strokeStyle=dark?'#e2b65a':'#b8903f';x.lineWidth=12;x.strokeRect(24,24,w-48,h-48);x.lineWidth=3;x.strokeRect(46,46,w-92,h-92)};
const rule=(x,w,y,c)=>{x.strokeStyle=c||'#b8903f';x.lineWidth=4;x.beginPath();x.moveTo(w/2-220,y);x.lineTo(w/2-28,y);x.moveTo(w/2+28,y);x.lineTo(w/2+220,y);x.stroke();x.fillStyle=c||'#b8903f';x.beginPath();x.moveTo(w/2,y-14);x.lineTo(w/2+14,y);x.lineTo(w/2,y+14);x.lineTo(w/2-14,y);x.closePath();x.fill()};
// draws centred text, shrinking it to fit the board, with an optional stroke to thicken thin fonts
const txt=(x,s,font,color,X,Y,o={})=>{let size=+font.match(/(\d+)px/)[1];const maxW=o.max||880;x.textAlign='center';x.textBaseline='alphabetic';
 let f=font;x.font=f;while(x.measureText(s).width>maxW&&size>18){size-=2;f=font.replace(/\d+px/,size+'px');x.font=f}
 if(o.ls&&'letterSpacing' in x)x.letterSpacing=o.ls+'px';x.fillStyle=color;if(o.stroke){x.lineJoin='round';x.strokeStyle=color;x.lineWidth=o.stroke;x.strokeText(s,X,Y)}x.fillText(s,X,Y);if('letterSpacing' in x)x.letterSpacing='0px'};
const DRAW={
 welcome(x,w,h){paperBg(x,w,h);txt(x,'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',`700 62px ${F.ar}`,GOLD,w/2,170);
  if(UR()){txt(x,'آپ کو دعوت دی جاتی ہے',URF(700,56),SOFT,w/2,330);txt(x,'شادی و ولیمہ',URF(700,72),GOLD,w/2,470);
   txt(x,'حیدر علی',URF(700,110),INK,w/2,700);txt(x,'و',URF(700,70),GOLD,w/2,830);txt(x,'اریبہ عثمان',URF(700,110),INK,w/2,1010)}
  else{txt(x,'You are invited to the',SERIF(700,64),SOFT,w/2,300);txt(x,'SHALIMA',SANS(600,92),GOLD,w/2,420,{ls:18});txt(x,'of',SERIF(700,56),SOFT,w/2,500);
   txt(x,'HAIDER ALI',SERIF(700,128),INK,w/2,690,{ls:4});txt(x,'&',SCRIPT(150),GOLD,w/2,850,{stroke:3});txt(x,'AREEBA USMAN',SERIF(700,118),INK,w/2,1010,{ls:3})}
  rule(x,w,1110);txt(x,UR()?'ہفتہ ۹ جنوری ۲۰۲۷':'SATURDAY · 9 JANUARY 2027',UR()?URF(700,52):SANS(600,48),INK,w/2,1220,{ls:UR()?0:4})},
 date(x,w,h){paperBg(x,w,h);txt(x,UR()?'تاریخ یاد رکھیں':'SAVE THE DATE',UR()?URF(700,60):SANS(600,60),GOLD,w/2,175,{ls:UR()?0:12});
  txt(x,UR()?'ہفتہ':'SATURDAY',UR()?URF(700,76):SANS(600,64),SOFT,w/2,310,{ls:UR()?0:14});
  txt(x,'09',SERIF(700,330),INK,w/2,610);txt(x,UR()?'جنوری ۲۰۲۷':'JANUARY 2027',UR()?URF(700,72):SANS(600,66),INK,w/2,790,{ls:UR()?0:10});
  rule(x,w,858);
  [[UR()?'آمد':'ARRIVAL',UR()?'۷ بجے':'7:00 PM',w*.27],[UR()?'عشائیہ':'DINNER',UR()?'ساڑھے ۸':'8:30 PM',w*.73]].forEach(([a,b,X])=>{x.fillStyle='#f6ead2';x.fillRect(X-200,895,400,250);x.strokeStyle='#b8903f';x.lineWidth=4;x.strokeRect(X-200,895,400,250);
   txt(x,b,UR()?URF(700,72):SERIF(700,92),INK,X,1015,{max:370});txt(x,a,UR()?URF(700,46):SANS(600,40),GOLD,X,1100,{ls:UR()?0:6,max:370})});
  txt(x,UR()?'شادی و ولیمہ':'THE SHALIMA',UR()?URF(700,56):SANS(600,46),GOLD,w/2,1250,{ls:UR()?0:10})},
 venue(x,w,h){paperBg(x,w,h,true);txt(x,UR()?'مقام':'THE VENUE',UR()?URF(700,62):SANS(600,56),'#f3d08a',w/2,175,{ls:UR()?0:14});
  txt(x,UR()?'ایویئر مارکی':'AVIOR MARQUEE',UR()?URF(700,110):SERIF(700,124),'#ffffff',w/2,370,{ls:UR()?0:4});
  txt(x,UR()?'گلبرگ گرینز، اسلام آباد':'Gulberg Greens, Islamabad',UR()?URF(700,58):SERIF(700,72),'#f6dcc0',w/2,490);
  rule(x,w,575,'#e2b65a');txt(x,UR()?'ہفتہ ۹ جنوری · شام ۷ بجے':'SAT 9 JANUARY · 7:00 PM',UR()?URF(700,52):SANS(600,50),'#f3d08a',w/2,680,{ls:UR()?0:4})},
 duas(x,w,h){paperBg(x,w,h);txt(x,UR()?'دعا دیجیے':'LEAVE A BLESSING',UR()?URF(700,56):SANS(600,52),GOLD,w/2,170,{ls:UR()?0:10});
  txt(x,UR()?'اپنی دعائیں بھیجیں':'Send your duas',UR()?URF(700,96):SERIF(700,128),INK,w/2,340);rule(x,w,420);
  const d=UR()?['اللہ آپ دونوں کو خوش رکھے','محبت اور برکت کی دعا','شادی پر ملاقات ہوگی']:['May Allah bless you both','A lifetime of love & barakah','See you at the Shalima'];
  d.forEach((s,i)=>txt(x,s,UR()?URF(700,60):SERIF(700,72),SOFT,w/2,560+i*125));
  txt(x,UR()?'نیچے سے واٹس ایپ پر بھیجیں':'Send yours on WhatsApp below',UR()?URF(700,46):SANS(600,42),GOLD,w/2,960,{ls:UR()?0:2})},
 closing(x,w,h){x.clearRect(0,0,w,h);x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=18;
  txt(x,UR()?'محبتوں اور دعاؤں کے ساتھ':'WITH LOVE & DUAS',UR()?URF(700,62):SANS(600,56),'#ffe9c2',w/2,110,{ls:UR()?0:12});
  const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#f0c46a');g.addColorStop(.5,'#fff6dc');g.addColorStop(1,'#f0c46a');
  txt(x,UR()?'حیدر و اریبہ':'Haider & Areeba',UR()?URF(700,120):SCRIPT(170),g,w/2,300,{stroke:UR()?0:3,max:800});x.shadowBlur=0}
};
const boardMeshes={};
const makeBoard=(kind,cw,ch,ww,hh,pos,rotY,opts={})=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 const m=new T.MeshBasicMaterial({map:t,transparent:!!opts.transparent,depthWrite:!opts.transparent,toneMapped:false});const mesh=new T.Mesh(new T.PlaneGeometry(ww,hh),m);mesh.position.copy(pos);mesh.rotation.y=rotY||0;S.add(mesh);
 t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=R.capabilities.getMaxAnisotropy();
 boardMeshes[kind]={mesh,c,t,draw:()=>{const x=c.getContext('2d');const s=cw/1024;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch);x.setTransform(s,0,0,s,0,0);DRAW[kind](x,1024,ch/s);t.needsUpdate=true}};return mesh};
// easels
const easel=(x,z,rot)=>{const g=new T.Group();const wood=mat('easel',0xc9a24e,{metalness:.7,roughness:.3});
 [[-.62,0],[.62,0]].forEach(([dx])=>{const l=new T.Mesh(new T.CylinderGeometry(.035,.04,2.9,8),wood);l.position.set(dx,1.42,-.12);l.rotation.z=dx<0?.06:-.06;l.rotation.x=-.1;g.add(l)});
 const back=new T.Mesh(new T.CylinderGeometry(.03,.035,2.7,8),wood);back.position.set(0,1.3,-.55);back.rotation.x=.32;g.add(back);
 const ledge=new T.Mesh(new T.BoxGeometry(1.5,.06,.12),wood);ledge.position.set(0,.66,0);g.add(ledge);
 const frame=new T.Mesh(new T.BoxGeometry(1.74,2.32,.06),wood);frame.position.set(0,1.8,-.05);g.add(frame);
 const fl=[];for(let i=0;i<60;i++){const a=rand()*Math.PI*2;fl.push([Math.cos(a)*.12+(rand()-.5)*.32-.66,2.94+Math.sin(a)*.06+rand()*.08,(rand()-.5)*.14,rnd(.45,.75)])}
 g.position.set(x,0,z);g.rotation.y=rot;g.traverse(o=>{if(o.isMesh)o.castShadow=true});S.add(g);
 const fm=new T.InstancedMesh(new T.IcosahedronGeometry(.07,1),mat('eflower',0xffffff,{roughness:.5}),fl.length);const d=new T.Object3D();const fc=['#ffffff','#f6d6cc','#f2b8c4','#fff4e6'];
 fl.forEach((p,i)=>{d.position.set(p[0],p[1],p[2]);d.scale.setScalar(p[3]);d.updateMatrix();fm.setMatrixAt(i,d.matrix);fm.setColorAt(i,C(fc[i%4]))});g.add(fm);
 const sp=glow(0xfff1d0,3.4,.35);sp.position.set(0,1.8,.6);g.add(sp);return g};
const EZ=PZ+3.6;
const eL=easel(-3.7,EZ,.38),eR=easel(3.7,EZ,-.38);
const bpos=(g,dy=1.8)=>{const v=new T.Vector3(0,dy,.0);v.applyAxisAngle(T.Object3D.DefaultUp,g.rotation.y);return v.add(g.position)};
makeBoard('welcome',1536,2040,1.6,2.125,bpos(eL).add(new T.Vector3(Math.sin(.38)*.01,0,Math.cos(.38)*.01)),.38);
makeBoard('date',1536,2040,1.6,2.125,bpos(eR).add(new T.Vector3(Math.sin(-.38)*.01,0,Math.cos(-.38)*.01)),-.38);
// live countdown plaque under the date board
const cdC=document.createElement('canvas');cdC.width=1536;cdC.height=300;const cdT=new T.CanvasTexture(cdC);cdT.encoding=T.sRGBEncoding;
const cdMesh=new T.Mesh(new T.PlaneGeometry(1.6,.31),new T.MeshBasicMaterial({map:cdT,toneMapped:false}));{const p=bpos(eR,.42);cdMesh.position.copy(p).add(new T.Vector3(Math.sin(-.38)*.05,0,Math.cos(-.38)*.05));cdMesh.rotation.y=-.38;S.add(cdMesh)}
const TARGET=Date.UTC(2027,0,9,14,0,0);let lastCd='';
const drawCd=()=>{let s=Math.max(0,Math.floor((TARGET-Date.now())/1000));const v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];const key=v.join(':')+LANG;if(key===lastCd)return;lastCd=key;
 const x=cdC.getContext('2d');x.setTransform(1.5,0,0,1.5,0,0);const w=1024,h=200;x.fillStyle='#2a1020';x.fillRect(0,0,w,h);x.strokeStyle='#e2b65a';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);
 const L=UR()?['دن','گھنٹے','منٹ','سیکنڈ']:['DAYS','HOURS','MINS','SECS'];v.forEach((n,i)=>{const X=128+i*256;txt(x,String(n).padStart(2,'0'),SERIF(700,104),'#ffe2a0',X,118,{max:220});txt(x,L[i],UR()?URF(700,30):SANS(600,28),'#f6dcc0',X,170,{ls:UR()?0:4,max:220})});cdT.needsUpdate=true};
// venue: floating board + pin over the forecourt
makeBoard('venue',1536,1140,4.4,3.27,new T.Vector3(0,9.3,1),0);
const pin=new T.Group();{const pm2=new T.MeshStandardMaterial({color:C(0xe2b65a),metalness:.9,roughness:.25,emissive:C(0x5a3a08)});const s=new T.Mesh(new T.SphereGeometry(.55,24,16),pm2);s.position.y=.6;pin.add(s);const c=new T.Mesh(new T.ConeGeometry(.5,1.2,24),pm2);c.rotation.x=Math.PI;c.position.y=-.1;pin.add(c);const d=new T.Mesh(new T.SphereGeometry(.22,16,12),new T.MeshBasicMaterial({color:0xffffff}));d.position.set(0,.62,.45);pin.add(d);pin.add(Object.assign(glow(0xffd28a,4,.6),{}))}
pin.position.set(0,12.2,1);S.add(pin);
// duas board on a stand by the left fountain
const dStand=new T.Group();{const gm=mat('easel',0xc9a24e);const p=new T.Mesh(new T.CylinderGeometry(.06,.08,1.2,10),gm);p.position.y=.6;dStand.add(p);const b=new T.Mesh(new T.CylinderGeometry(.5,.6,.12,20),gm);b.position.y=.06;dStand.add(b);const f=new T.Mesh(new T.BoxGeometry(2.3,2.06,.08),gm);f.position.set(0,2.05,-.05);dStand.add(f)}
dStand.position.set(-8.5,0,21);dStand.rotation.y=.55;S.add(dStand);
makeBoard('duas',1536,1380,2.2,1.98,bpos(dStand,2.05).add(new T.Vector3(Math.sin(.55)*.02,0,Math.cos(.55)*.02)),.55);
// closing message floating over the forecourt
makeBoard('closing',2048,614,13,3.9,new T.Vector3(0,12.2,-2),0,{transparent:true});
boardMeshes.venue.mesh.material.transparent=true;boardMeshes.venue.mesh.material.opacity=0;boardMeshes.venue.mesh.visible=false;boardMeshes.closing.mesh.material.opacity=0;boardMeshes.closing.mesh.visible=false;pin.visible=false;
Object.values(boardMeshes).forEach(b=>b.mesh.visible=false);cdMesh.visible=false;
const drawAllBoards=()=>{if(!CR){Object.values(boardMeshes).forEach(b=>{b.draw();b.mesh.visible=true});cdMesh.visible=true;lastCd='';drawCd()}fillSharp()};


// ---------- razor-sharp text: real HTML boards placed in 3D (CSS3DRenderer) ----------
const CR=T.CSS3DRenderer?new T.CSS3DRenderer():null;let cssScene=null;const sharp={};
if(CR){CR.domElement.className='css3d';hero.appendChild(CR.domElement);cssScene=new T.Scene()}
const H={
 welcome:()=>UR()?`<div class="bd"><p class="ar">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p><p class="u md">آپ کو دعوت دی جاتی ہے</p><p class="u gd lg">شادی و ولیمہ</p><p class="u nm">حیدر علی</p><p class="u gd">و</p><p class="u nm">اریبہ عثمان</p><hr><p class="u md">ہفتہ ۹ جنوری ۲۰۲۷</p></div>`
  :`<div class="bd"><p class="ar">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p><p class="sf">You are invited to the</p><p class="cap gd big">SHALIMA</p><p class="sf">of</p><p class="nm">HAIDER ALI</p><p class="amp">&amp;</p><p class="nm">AREEBA USMAN</p><hr><p class="cap ink">SATURDAY · 9 JANUARY 2027</p></div>`,
 date:()=>UR()?`<div class="bd"><p class="u gd lg">تاریخ یاد رکھیں</p><p class="u md">ہفتہ</p><p class="dd">09</p><p class="u nm2">جنوری ۲۰۲۷</p><hr><div class="tm"><div><b class="u">شام ۷ بجے</b><span class="u">آمد</span></div><div><b class="u">ساڑھے ۸</b><span class="u">عشائیہ</span></div></div></div>`
  :`<div class="bd"><p class="cap gd">SAVE THE DATE</p><p class="cap soft">SATURDAY</p><p class="dd">09</p><p class="cap ink big2">JANUARY 2027</p><hr><div class="tm"><div><b>7:00 PM</b><span>ARRIVAL</span></div><div><b>8:30 PM</b><span>DINNER</span></div></div><p class="cap gd sm">THE SHALIMA</p></div>`,
 venue:()=>UR()?`<div class="bd dk"><p class="u gl lg">مقام</p><p class="u wt nm">ایویئر مارکی</p><p class="u lt md">گلبرگ گرینز، اسلام آباد</p><hr><p class="u gl md">ہفتہ ۹ جنوری · شام ۷ بجے</p></div>`
  :`<div class="bd dk"><p class="cap gl">THE VENUE</p><p class="nm wt">AVIOR MARQUEE</p><p class="sf lt">Gulberg Greens, Islamabad</p><hr><p class="cap gl">SAT 9 JANUARY · 7:00 PM</p></div>`,
 duas:()=>UR()?`<div class="bd"><p class="u gd lg">دعا دیجیے</p><p class="u nm">اپنی دعائیں بھیجیں</p><hr><p class="u md">اللہ آپ دونوں کو خوش رکھے</p><p class="u md">محبت اور برکت کی دعا</p><p class="u md">شادی پر ملاقات ہوگی</p><p class="u gd md">نیچے سے واٹس ایپ پر بھیجیں</p></div>`
  :`<div class="bd"><p class="cap gd">LEAVE A BLESSING</p><p class="nm">Send your duas</p><hr><p class="sf">May Allah bless you both</p><p class="sf">A lifetime of love &amp; barakah</p><p class="sf">See you at the Shalima</p><p class="cap gd sm">SEND YOURS ON WHATSAPP BELOW</p></div>`,
 closing:()=>UR()?`<div class="cl"><p class="u">محبتوں اور دعاؤں کے ساتھ</p><p class="u big">حیدر و اریبہ</p></div>`:`<div class="cl"><p class="cap">WITH LOVE &amp; DUAS</p><p class="sc">Haider &amp; Areeba</p></div>`,
 cd:()=>{let s=Math.max(0,Math.floor((TARGET-Date.now())/1000));const v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];const L=UR()?['دن','گھنٹے','منٹ','سیکنڈ']:['DAYS','HOURS','MINS','SECS'];
   return `<div class="cdp">${v.map((n,i)=>`<div><b>${String(n).padStart(2,'0')}</b><span class="${UR()?'u':''}">${L[i]}</span></div>`).join('')}</div>`}
};
const PXW={welcome:800,date:800,venue:880,duas:880,closing:1300,cd:800};
const addSharp=(kind,mesh,worldW)=>{if(!CR)return;const el=document.createElement('div');el.className='b3 b3-'+kind;el.style.width=PXW[kind]+'px';
 const o=new T.CSS3DObject(el);o.position.copy(mesh.position);o.rotation.copy(mesh.rotation);o.scale.setScalar(worldW/PXW[kind]);
 const n=new T.Vector3(0,0,1).applyAxisAngle(T.Object3D.DefaultUp,mesh.rotation.y);o.position.add(n.multiplyScalar(.004));cssScene.add(o);sharp[kind]={o,el,mesh,h:mesh.geometry.parameters.height/(worldW/PXW[kind])}};
const fillSharp=()=>{Object.entries(sharp).forEach(([k,s])=>{s.el.innerHTML=H[k]();s.el.style.height=s.h+'px'})};
const STATION_BOARDS={welcome:['welcome'],date:['date','cd'],venue:['venue'],duas:['duas'],closing:['closing']};
const showAll=on=>{Object.values(sharp).forEach(s=>s.el.classList.toggle('on',on))};
addSharp('welcome',boardMeshes.welcome.mesh,1.6);addSharp('date',boardMeshes.date.mesh,1.6);addSharp('cd',cdMesh,1.6);addSharp('venue',boardMeshes.venue.mesh,4.4);addSharp('duas',boardMeshes.duas.mesh,2.2);addSharp('closing',boardMeshes.closing.mesh,13);

// ---------- camera stations ----------
const camFor=(mesh,dist,lift=.12)=>{const n=new T.Vector3(0,0,1).applyAxisAngle(T.Object3D.DefaultUp,mesh.rotation.y);return{pos:mesh.position.clone().add(n.multiplyScalar(dist)).add(new T.Vector3(0,lift,0)),look:mesh.position.clone()}};
const STATIONS=()=>{const portrait=CAM.aspect<.75,k=portrait?1:.8;return[
 {id:'arrival',pos:new T.Vector3(7.5,2.6,19.5),look:new T.Vector3(-.5,3.4,-1)},
 Object.assign({id:'welcome'},(()=>{const c=camFor(boardMeshes.welcome.mesh,(portrait?3.05:2.5),-.05);c.look.y-=.28;return c})()),
 Object.assign({id:'date'},(()=>{const c=camFor(boardMeshes.date.mesh,(portrait?3.75:3),-.25);c.look.y-=.66;return c})()),
 {id:'venue',pos:new T.Vector3(0,9.1,1+(portrait?9.4:7.2)),look:new T.Vector3(0,9.95,1)},
 Object.assign({id:'duas'},(()=>{const c=camFor(boardMeshes.duas.mesh,(portrait?5.6:3.6),-.1);c.look.y-=.95;return c})()),
 {id:'closing',pos:new T.Vector3(0,5.2,27),look:new T.Vector3(0,8.2,-2)}]};

// ---------- path & camera ----------
const path=new T.CatmullRomCurve3([new T.Vector3(-46,0,13.5),new T.Vector3(-28,0,12.5),new T.Vector3(-14,0,9),new T.Vector3(-6,0,5.3),new T.Vector3(-2,0,4.3),new T.Vector3(0,0,4.2)]);
const DRIVE=10.5,easeOut=t=>1-Math.pow(1-t,3),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const placeCar=e=>{const u=Math.min(1,Math.max(0,e));const p=path.getPointAt(u),tg=path.getTangentAt(u);car.position.copy(p);car.rotation.y=Math.atan2(-tg.z,tg.x)};
const REST={pos:new T.Vector3(7.5,2.6,19.5),look:new T.Vector3(-.5,3.4,-1)};
const tmpA=new T.Vector3(),tmpB=new T.Vector3();
const camAt=k=>{const c=car.position;
 if(k<.45){const q=easeOut(k/.45);tmpA.set(T.MathUtils.lerp(14,c.x+4,q),T.MathUtils.lerp(38,4,q),T.MathUtils.lerp(58,c.z+12,q));tmpB.set(T.MathUtils.lerp(0,c.x,q),T.MathUtils.lerp(3,1,q),T.MathUtils.lerp(-4,c.z,q));return}
 if(k<.75){const q=(k-.45)/.3;tmpA.set(c.x+1.6-q*.6,2+q*.4,c.z+6.8);tmpB.set(c.x-.2,1,c.z);return}
 const q=ease((k-.75)/.25);tmpA.set(c.x+1,2.4,c.z+6.8).lerp(REST.pos,q);tmpB.set(c.x-.2,1,c.z).lerp(REST.look,q)};
placeCar(0);CAM.position.set(14,38,58);CAM.lookAt(0,3,-4);

let started=false,t0=0,done=false,yaw=0,drag=false,lx=0,ly=0,horiz=false;
cvs.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;horiz=false});addEventListener('pointerup',()=>drag=false);

const resize=()=>{const w=hero.clientWidth,h=hero.clientHeight;R.setSize(w,h,false);if(CR)CR.setSize(w,h);CAM.aspect=w/h;CAM.fov=w/h<.75?60:44;CAM.updateProjectionMatrix()};addEventListener('resize',resize);resize();

// ---------- loop with adaptive quality & pausing ----------
const clock=new T.Clock();let visible=true,running=false,frames=0,acc=0,tier=0;const prev=new T.Vector3();
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)kick()},{threshold:.02}).observe(hero);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
const kick=()=>{if(!running&&visible&&!document.hidden){running=true;clock.getDelta();requestAnimationFrame(tick)}};
const tick=()=>{if(!visible||document.hidden){running=false;return}
 const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
 // adapt
 if(started&&tier<2){acc+=dt;frames++;if(frames>=45){const fps=frames/acc;frames=0;acc=0;if(fps<38){tier++;if(tier===1){DPR=Math.min(DPR,1.3);R.setPixelRatio(DPR);resize()}else{petals.count=70;fireOK=false;fountains.forEach(f=>f.pts.visible=false);flood.castShadow=false}}}}
 if(started){const k=Math.min(1,(t-t0)/DRIVE),e=easeOut(k);prev.copy(car.position);placeCar(e);const dist=prev.distanceTo(car.position);for(let i=0;i<4;i++)wheels[i].rotation.z-=dist/.3;
  car.position.y=Math.sin(t*15)*.006*(1-k);
  if(!done){camAt(k);CAM.position.copy(tmpA);CAM.lookAt(tmpB);if(k>=1){done=true;arrive()}}
  else{stationTick(t,dt)}
  if(petals.visible){for(let i=0;i<petals.count;i++){const p=pd[i];p.y-=p.vy;p.x+=Math.sin(t+i)*.004;p.r+=p.vr;if(p.y<0){p.y=rnd(10,14);p.x=rnd(-9,9)}dm.position.set(p.x,p.y,p.z);dm.rotation.set(p.r,p.r*.7,p.r*.3);dm.updateMatrix();petals.setMatrixAt(i,dm.matrix)}petals.instanceMatrix.needsUpdate=true}
  if(done){const skyView=pNow<.6||pNow>3.4;if(rand()<dt*(skyView?.9:.25))firework()}}
 // fountains
 for(const f of fountains){if(!f.pts.visible)continue;const a=f.pts.geometry.attributes.position.array,v=f.vel;for(let i=0;i<a.length/3;i++){const j=i*3,q=i*4;v[q+3]-=dt;if(v[q+3]<=0){a[j]=f.x;a[j+1]=1.9;a[j+2]=f.z;const an=rand()*6.28,sp=rnd(.6,1);v[q]=Math.cos(an)*sp;v[q+1]=rnd(3.2,4.2);v[q+2]=Math.sin(an)*sp;v[q+3]=1.2}
  else{v[q+1]-=9.8*dt;a[j]+=v[q]*dt;a[j+1]+=v[q+1]*dt;a[j+2]+=v[q+2]*dt;if(a[j+1]<.5){a[j+1]=.5;v[q+3]=0}}}f.pts.geometry.attributes.position.needsUpdate=true}
 fireTick(dt);
 R.render(S,CAM);if(CR&&done)CR.render(cssScene,CAM);requestAnimationFrame(tick)};

// ---------- continuous scroll camera ----------
let st=0,curL=new T.Vector3(),pTarget=0,pNow=0,pathP=null,pathL=null,pathAspect=0;
const toP=new T.Vector3(),toL=new T.Vector3(),fromP=new T.Vector3();let travel=1;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const buildPath=()=>{const L=STATIONS();const mids=[[V(2.5,4.4,11.5),V(-2.2,2.2,-1)],[V(0,2.7,5.6),V(0,1.9,-1.6)],[V(2.5,6.8,17),V(0,6.6,-2)],[V(-3.5,6.2,24),V(-7,2.6,18)],[V(-3.5,4.8,29),V(-1,6.5,4)]];
 const P=[],Lk=[];L.forEach((s,i)=>{P.push(s.pos);Lk.push(s.look);if(mids[i]&&i<L.length-1){P.push(mids[i][0]);Lk.push(mids[i][1])}});
 pathP=new T.CatmullRomCurve3(P,false,'centripetal');pathL=new T.CatmullRomCurve3(Lk,false,'catmullrom',.3);pathAspect=CAM.aspect;return L.length};
let NST=6;const near=(p,i,w)=>Math.max(0,1-Math.abs(p-i)/w);
let lastNear=-1,introBlend=1;
const stationTick=(t,dt)=>{if(!pathP||Math.abs(pathAspect-CAM.aspect)>.05)NST=buildPath();
 pNow+=(pTarget-pNow)*Math.min(1,dt*5);if(Math.abs(pTarget-pNow)<1e-4)pNow=pTarget;
 const u=Math.max(0,Math.min(1,pNow/(NST-1)));
 pathP.getPoint(u,tmpA);pathL.getPoint(u,tmpB);
 if(introBlend<1){introBlend=Math.min(1,introBlend+dt*1.2);CAM.position.lerp(tmpA,introBlend);curL.lerp(tmpB,introBlend)}else{CAM.position.copy(tmpA);curL.copy(tmpB)}
 CAM.position.x+=Math.sin(t*.35)*.03;CAM.lookAt(curL);
 // floating boards fade with distance along the path
 const vO=near(pNow,3,.9),cO=near(pNow,5,1.1);if(sharp.venue)sharp.venue.el.style.opacity=vO;if(sharp.closing)sharp.closing.el.style.opacity=cO;pin.visible=vO>.02;pin.position.y=12.2+Math.sin(t*1.6)*.25;pin.rotation.y=t*.8;
 const ni=Math.round(pNow);if(ni!==lastNear){lastNear=ni;st=ni;window.dispatchEvent(new CustomEvent('station',{detail:{i:ni,id:STATIONS()[ni].id,n:NST}}))}
 if(Math.floor(t)!==Math.floor(t-dt)&&sharp.cd)sharp.cd.el.innerHTML=H.cd()};

// ---------- public API ----------

const arrive=()=>{curL.copy(REST.look);introBlend=0;pNow=pTarget=0;lastNear=-1;showAll(true);volley(6,380);window.dispatchEvent(new Event('arrived'))};
window.__3d={
 begin(){if(started)return;started=true;t0=clock.elapsedTime;petals.visible=true;done=false;kick()},
 replay(){done=false;yaw=0;t0=clock.elapsedTime;placeCar(0);showAll(false);kick()},
 setProgress(p){pTarget=Math.max(0,Math.min(NST-1,p));kick()},count:()=>NST,
 setLang(l){LANG=l;drawAllBoards();kick()},
 redrawSign:drawSign
};
// precompile shaders + first frame before the guest taps, so nothing freezes after the tap
const ready=()=>{if(document.body.classList.contains('ready'))return;try{R.compile(S,CAM);R.render(S,CAM)}catch(e){}document.body.classList.add('ready');const l=document.getElementById('load');if(l)l.textContent='';kick();if(document.body.classList.contains('opened'))window.__3d.begin()};
if(SHOT){started=true;done=true;placeCar(1);CAM.position.copy(REST.pos);CAM.lookAt(REST.look);toP.copy(REST.pos);toL.copy(REST.look);curL.copy(REST.look);petals.visible=true;t0=-99}
(document.fonts?Promise.all(['86px "Great Vibes"','italic 500 50px "Cormorant Garamond"','500 50px "Cormorant Garamond"','500 40px Jost','600 40px Jost','700 60px "Cormorant Garamond"','700 54px Amiri','500 46px "Noto Nastaliq Urdu"','700 46px "Noto Nastaliq Urdu"'].map(f=>document.fonts.load(f))):Promise.resolve()).catch(()=>{}).then(()=>{drawSign();drawAllBoards();setTimeout(ready,30)});
setTimeout(()=>{if(!document.body.classList.contains('ready'))ready()},6000);
})();
