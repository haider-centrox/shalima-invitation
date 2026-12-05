/* Shalima 3D — Haider & Areeba arrive at the marquee. Optimised for phones. */
(function(){
const hero=document.getElementById('hero'),cvs=document.getElementById('c'),Q=new URLSearchParams(location.search);
const SHOT=Q.has('shot');
const fail=()=>{document.body.classList.add('no3d');if(document.body.classList.contains('opened')){const hc=document.getElementById('hcard');hc&&hc.classList.add('on')}window.__3d={begin(){},replay(){},setMode(){}};const l=document.getElementById('load');if(l)l.textContent='';document.body.classList.add('ready')};
if(!window.THREE){fail();return}
const T=THREE;let R;
try{R=new T.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:SHOT});if(!R.getContext())throw 0}catch(e){fail();return}
let DPR=Math.min(1.5,window.devicePixelRatio||1);R.setPixelRatio(DPR);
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

// ---------- time of day ----------
const MODES={
 sunset:{exposure:.95,fog:0x8a6470,hemi:[0xffd6c0,0x3a2a24,.95],key:[0xffb47a,1.0],win:1,lamp:.85,stars:0,
  sky:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#26305e');g.addColorStop(.3,'#5a4a7e');g.addColorStop(.52,'#c8667a');g.addColorStop(.66,'#f4955a');g.addColorStop(.76,'#ffcf7e');g.addColorStop(1,'#5a3a3a');x.fillStyle=g;x.fillRect(0,0,w,h);
   for(let i=0;i<55;i++){const y=rnd(40,330),ww=rnd(40,160),hh=rnd(5,16);x.fillStyle=y<190?`rgba(${rnd(60,110)|0},${rnd(60,90)|0},${rnd(120,160)|0},.35)`:`rgba(255,${rnd(120,190)|0},${rnd(70,120)|0},.35)`;x.beginPath();x.ellipse(rnd(0,w),y,ww,hh,0,0,7);x.fill()}}},
 night:{exposure:.88,fog:0x0d1230,hemi:[0x5a68b0,0x0a0810,.34],key:[0x8899ff,.22],win:1.5,lamp:1.4,stars:1,
  sky:(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#03050f');g.addColorStop(.5,'#0d1536');g.addColorStop(.74,'#28305e');g.addColorStop(.85,'#4a3a5a');g.addColorStop(1,'#120e1a');x.fillStyle=g;x.fillRect(0,0,w,h);
   x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<260;i++){x.globalAlpha=rnd(.3,1);x.fillRect(rnd(0,w),rnd(0,h*.6),1.2,1.2)}x.globalAlpha=1}}
};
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

// ---------- the marquee façade ----------
const cream=mat('cream',0xf3e3c3,{roughness:.7}),creamL=mat('creamL',0xf8ecd2),trim=mat('trim',0xe9d6b0),dark=mat('dark',0x1e1a18,{roughness:.5});
const winTex=fan=>canvasTex(128,192,(x,w,h)=>{const r=w/2;x.save();x.beginPath();x.moveTo(0,h);x.lineTo(0,r);x.arc(r,r,r,Math.PI,0);x.lineTo(w,h);x.closePath();x.clip();
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe6a8');g.addColorStop(.5,'#ffbf62');g.addColorStop(1,'#e88a3a');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.fillStyle='rgba(255,250,230,.55)';for(let i=0;i<5;i++){x.beginPath();x.arc(rnd(15,w-15),rnd(r,h-20),rnd(4,10),0,7);x.fill()}
 x.strokeStyle='#2a2018';x.lineWidth=5;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,fan?r:r*.6);x.stroke();x.lineWidth=4;[.5,.72].forEach(f=>{x.beginPath();x.moveTo(0,h*f);x.lineTo(w,h*f);x.stroke()});
 if(fan){x.lineWidth=3;for(let a=0;a<=6;a++){const an=Math.PI+a/6*Math.PI;x.beginPath();x.moveTo(r,r);x.lineTo(r+Math.cos(an)*r,r+Math.sin(an)*r);x.stroke()}x.beginPath();x.arc(r,r,r*.35,Math.PI,0);x.stroke();x.beginPath();x.moveTo(0,r);x.lineTo(w,r);x.stroke()}
 x.restore();x.strokeStyle='#d9c49a';x.lineWidth=7;x.beginPath();x.moveTo(2,h);x.lineTo(2,r);x.arc(r,r,r-2,Math.PI,0);x.lineTo(w-2,h);x.stroke()});
const winMat=new T.MeshBasicMaterial({map:winTex(false),transparent:true,toneMapped:false}),fanMat=new T.MeshBasicMaterial({map:winTex(true),transparent:true,toneMapped:false});
const lampSprites=[];
const win=(w,h,x,y,z,fan)=>{add(new T.Mesh(new T.PlaneGeometry(w,h),fan?fanMat:winMat),x,y,z);const g=add(glow(0xffb862,w*2.1,.3),x,y,z+.3);lampSprites.push(g)};
box(46,.9,9,trim,0,.45,FZ-4.5);box(45,6,8,cream,0,3.9,FZ-4.2);box(46,.4,8.8,trim,0,7.05,FZ-4.4);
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
{const paint=new T.MeshPhysicalMaterial({color:C(0xa30d1c),metalness:.35,roughness:.26,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1});
 const black=mat('cblack',0x0c0c0e,{roughness:.5}),rubber=mat('rubber',0x141414,{roughness:.9}),chrome=new T.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.08}),alloy=new T.MeshStandardMaterial({color:C(0xc9ccd2),metalness:.95,roughness:.22});
 const s=new T.Shape();s.moveTo(1.62,.18);s.lineTo(1.46,.18);s.absarc(1.08,.32,.4,-.36,Math.PI+.36,false);s.lineTo(-.7,.18);s.absarc(-1.08,.32,.4,-.36,Math.PI+.36,false);
 s.lineTo(-1.62,.2);s.quadraticCurveTo(-1.75,.3,-1.75,.5);s.lineTo(-1.73,.66);s.quadraticCurveTo(-1.67,.87,-1.3,.89);s.lineTo(-.95,.89);s.quadraticCurveTo(-.84,.87,-.8,.77);s.lineTo(.22,.77);s.quadraticCurveTo(.36,.79,.48,.81);
 s.quadraticCurveTo(1.22,.79,1.58,.61);s.quadraticCurveTo(1.79,.5,1.77,.34);s.quadraticCurveTo(1.75,.2,1.62,.18);
 const W=1.34,g=new T.ExtrudeGeometry(s,{depth:W,bevelEnabled:true,bevelThickness:.13,bevelSize:.1,bevelSegments:5,curveSegments:32});g.translate(0,0,-W/2);
 const pos=g.attributes.position,v=new T.Vector3(),sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);let f=1-.2*sm(1.1,1.9,v.x)-.12*sm(-1.2,-1.9,v.x);f*=1-.1*sm(.5,.92,v.y);pos.setZ(i,v.z*f)}g.computeVertexNormals();car.add(new T.Mesh(g,paint));
 [.78,-.78].forEach(z=>{const l=new T.Mesh(new T.BoxGeometry(1.1,.012,.01),black);l.position.set(-.2,.5,z*.995);car.add(l)});
 const cab=new T.Mesh(new T.BoxGeometry(1.08,.05,1.22),mat('cab',0x241312,{roughness:.8}));cab.position.set(-.29,.8,0);car.add(cab);
 const seatM=mat('seat',0x3a1d1a,{roughness:.7});[.32,-.32].forEach(z=>{const b=new T.Mesh(new T.BoxGeometry(.16,.56,.42),seatM);b.position.set(-.78,1.04,z);b.rotation.z=.18;car.add(b);const h=new T.Mesh(new T.BoxGeometry(.11,.2,.26),seatM);h.position.set(-.86,1.41,z);car.add(h)});
 const glass=new T.MeshStandardMaterial({color:0xdfeef6,transparent:true,opacity:.22,roughness:0,metalness:.2,side:T.DoubleSide});
 const wsG=new T.BufferGeometry();wsG.setAttribute('position',new T.BufferAttribute(new Float32Array([.5,.83,-.64,.5,.83,.64,.14,1.25,.56,.14,1.25,-.56]),3));wsG.setIndex([0,1,2,0,2,3]);wsG.computeVertexNormals();car.add(new T.Mesh(wsG,glass));
 car.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.5,.83,-.66],[.14,1.26,-.58],[.14,1.26,.58],[.5,.83,.66]].map(p=>new T.Vector3(...p)),false,'catmullrom',0),20,.03,6,false),black));
 const dash=new T.Mesh(new T.BoxGeometry(.24,.14,1.2),mat('dash',0x1a1214));dash.position.set(.38,.88,0);car.add(dash);
 const sw=new T.Mesh(new T.TorusGeometry(.15,.022,8,24),black);sw.position.set(.16,1.01,.33);sw.rotation.y=Math.PI/2;sw.rotation.x=-.45;car.add(sw); // steering on the right (+z)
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
 const tire=new T.TorusGeometry(.22,.085,10,28),rim=new T.CylinderGeometry(.19,.19,.16,24),spoke=new T.BoxGeometry(.035,.32,.025);
 [[1.08,.31,.71],[1.08,.31,-.71],[-1.08,.31,.71],[-1.08,.31,-.71]].forEach(p=>{const w=new T.Group();w.add(new T.Mesh(tire,rubber));const r=new T.Mesh(rim,alloy);r.rotation.x=Math.PI/2;w.add(r);
  for(let k=0;k<10;k++){const sp=new T.Mesh(spoke,alloy);sp.rotation.z=k*Math.PI/5;sp.position.z=p[2]>0?.085:-.085;sp.scale.x=k%2?.7:1;w.add(sp)}w.position.set(...p);car.add(w);wheels.push(w)});
 const lathe=(pts,m)=>new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),20),m);
 const torsoPts=[[0,0],[.21,0],[.22,.17],[.2,.32],[.24,.42],[.22,.48],[.14,.52],[.06,.55],[0,.56]];const goldM=new T.MeshStandardMaterial({color:C(0xd9b56a),metalness:.9,roughness:.25});
 const person=o=>{const g=new T.Group();g.add(lathe(torsoPts,new T.MeshStandardMaterial({color:C(o.outfit),roughness:o.sheen?.35:.55,metalness:o.sheen?.15:0})));const sk=new T.MeshStandardMaterial({color:C(o.skin),roughness:.5});
  const nk=new T.Mesh(new T.CylinderGeometry(.05,.055,.1,10),sk);nk.position.y=.59;g.add(nk);const hd=new T.Mesh(new T.SphereGeometry(.12,20,14),sk);hd.scale.set(1,1.12,.95);hd.position.y=.74;g.add(hd);
  const hr=new T.Mesh(new T.SphereGeometry(.127,20,14,0,6.28,0,Math.PI*(o.long?.62:.47)),mat('hair',0x1d120e,{roughness:.6}));hr.scale.set(1,1.1,.98);hr.position.set(-.012,.76,0);hr.rotation.z=.25;g.add(hr);
  const am=new T.MeshStandardMaterial({color:C(o.outfit),roughness:.55});[.21,-.21].forEach(z=>{const a=new T.Mesh(new T.CylinderGeometry(.05,.045,.38,8),am);a.position.set(.11,.3,z);a.rotation.z=-1;g.add(a);const h=new T.Mesh(new T.SphereGeometry(.045,8,6),sk);h.position.set(.27,.19,z*.85);g.add(h)});return g};
 const bride=person({outfit:0xe8c9a0,skin:0xe6ae8a,long:true,sheen:true});
 const dup=lathe([[0,.93],[.07,.92],[.15,.85],[.17,.74],[.19,.59],[.28,.47],[.31,.3],[.3,.17]],new T.MeshStandardMaterial({color:C(0xf6e2c0),transparent:true,opacity:.6,side:T.DoubleSide,roughness:.5}));dup.position.x=-.02;bride.add(dup);
 const ed=new T.Mesh(new T.TorusGeometry(.305,.011,6,32),goldM);ed.rotation.x=Math.PI/2;ed.position.set(-.02,.17,0);bride.add(ed);const tk=new T.Mesh(new T.SphereGeometry(.02,8,6),goldM);tk.position.set(.11,.84,0);bride.add(tk);
 bride.position.set(-.55,.8,-.33);car.add(bride);
 const groom=person({outfit:0x1a1a20,skin:0xd4996f});[.13,.22,.31,.4].forEach(y=>{const b=new T.Mesh(new T.SphereGeometry(.014,6,4),goldM);b.position.set(.222-(y-.13)*.05,y,0);groom.add(b)});
 const bd=new T.Mesh(new T.SphereGeometry(.121,20,12,0,6.28,Math.PI*.55,Math.PI*.45),mat('beard',0x24160f,{roughness:.9}));bd.scale.set(1,1.12,.95);bd.position.y=.74;bd.rotation.z=-.15;groom.add(bd);
 groom.position.set(-.55,.8,.33);car.add(groom); // groom drives (right-hand seat)
 const fg=new T.IcosahedronGeometry(.1,1),fl=[];for(let i=0;i<46;i++){const t=i/45;fl.push([.85+Math.sin(t*Math.PI)*.7,.82-Math.sin(t*Math.PI)*.1,-.6+1.2*t,.6])}for(let i=0;i<36;i++)fl.push([1.25+rnd(-.1,.1),.79+rnd(0,.07),rnd(-.14,.14),rnd(.8,1.2)]);for(let i=0;i<28;i++)fl.push([-1.5+rnd(-.08,.08),.93+rnd(0,.05),rnd(-.46,.46),rnd(.6,.9)]);
 const im=new T.InstancedMesh(fg,mat('cflower',0xffffff,{roughness:.5}),fl.length);const dd=new T.Object3D();const fc=['#ffffff','#fff4e6','#f9e2d6','#f2c4c4'];fl.forEach((p,i)=>{dd.position.set(p[0],p[1],p[2]);dd.scale.setScalar(p[3]);dd.rotation.set(rnd(0,6),rnd(0,6),0);dd.updateMatrix();im.setMatrixAt(i,dd.matrix);im.setColorAt(i,C(fc[i%4]))});car.add(im);
 const sh=new T.Mesh(new T.PlaneGeometry(4.4,2.3),new T.MeshBasicMaterial({map:canvasTex(64,32,x=>{const g=x.createRadialGradient(32,16,2,32,16,31);g.addColorStop(0,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,32)}),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;car.add(sh);
}
S.add(car);

// ---------- petals & fireworks ----------
const PN=170;const petals=new T.InstancedMesh(new T.PlaneGeometry(.13,.09),new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.6}),PN);const pd=[],dm=new T.Object3D();const pcols=['#ffffff','#fff1e6','#f6c6cc','#e9cf9c','#d2394e'];
for(let i=0;i<PN;i++){pd.push({x:rnd(-9,9),y:rnd(0,12),z:rnd(-3,14),vy:rnd(.01,.026),r:rnd(0,6),vr:rnd(-.05,.05)});petals.setColorAt(i,C(pcols[i%pcols.length]))}petals.visible=false;S.add(petals);
const fws=[];const fwMats=[0xffe1a0,0xffffff,0xffc6d6].map(c=>c);let fireOK=true;
const firework=()=>{if(!fireOK||fws.length>3)return;const n=90,p=new Float32Array(n*3),v=new Float32Array(n*3);const cx=rnd(-22,22),cy=rnd(20,28),cz=rnd(-45,-30);for(let i=0;i<n;i++){p.set([cx,cy,cz],i*3);const th=rand()*6.28,ph=Math.acos(2*rand()-1),s=rnd(.16,.21);v.set([Math.sin(ph)*Math.cos(th)*s,Math.cos(ph)*s,Math.sin(ph)*Math.sin(th)*s],i*3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const pts=new T.Points(g,new T.PointsMaterial({size:.8,map:glowTex,color:fwMats[(rand()*3)|0],transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));S.add(pts);fws.push({pts,v,life:1})};

// ---------- mode ----------
let MODE;
const applyMode=name=>{const m=MODES[name];MODE=m;S.background=skyCache[name]||(skyCache[name]=canvasTex(512,512,m.sky));S.environment=buildEnv(name,m);S.fog=new T.Fog(C(m.fog),55,260);R.toneMappingExposure=m.exposure;
 hemi.color=C(m.hemi[0]);hemi.groundColor=C(m.hemi[1]);hemi.intensity=m.hemi[2];key.color=C(m.key[0]);key.intensity=m.key[1];
 winMat.color.setScalar(m.win);fanMat.color.setScalar(m.win);Object.values(glowMats).forEach(g=>{g.opacity=Math.min(1,(g.userData.o??(g.userData.o=g.opacity))*m.lamp)});city.material.opacity=m.stars?1:.5;
 front.intensity=1.2*m.lamp;carL.intensity=m.stars?1.3:.3;document.documentElement.dataset.mode=name};
applyMode(Q.get('mode')||'sunset');

// ---------- path & camera ----------
const path=new T.CatmullRomCurve3([new T.Vector3(-46,0,13.5),new T.Vector3(-28,0,12.5),new T.Vector3(-14,0,9),new T.Vector3(-6,0,5.3),new T.Vector3(-2,0,4.3),new T.Vector3(0,0,4.2)]);
const DRIVE=10.5,easeOut=t=>1-Math.pow(1-t,3),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const placeCar=e=>{const u=Math.min(1,Math.max(0,e));const p=path.getPointAt(u),tg=path.getTangentAt(u);car.position.copy(p);car.rotation.y=Math.atan2(-tg.z,tg.x)};
const REST={pos:new T.Vector3(7.5,2.6,19.5),look:new T.Vector3(-.5,3.4,-1)};
const tmpA=new T.Vector3(),tmpB=new T.Vector3();
const camAt=k=>{const c=car.position;
 if(k<.45){const q=easeOut(k/.45);tmpA.set(T.MathUtils.lerp(14,c.x+4,q),T.MathUtils.lerp(38,4,q),T.MathUtils.lerp(58,c.z+12,q));tmpB.set(T.MathUtils.lerp(0,c.x,q),T.MathUtils.lerp(3,1,q),T.MathUtils.lerp(-4,c.z,q));return}
 if(k<.75){const q=(k-.45)/.3;tmpA.set(c.x+3-q,2+q*.4,c.z+6.5);tmpB.set(c.x+.5,1,c.z);return}
 const q=ease((k-.75)/.25);tmpA.set(c.x+2,2.4,c.z+6.5).lerp(REST.pos,q);tmpB.set(c.x+.5,1,c.z).lerp(REST.look,q)};
placeCar(0);CAM.position.set(14,38,58);CAM.lookAt(0,3,-4);

let started=false,t0=0,done=false,yaw=0,drag=false,lx=0,ly=0,horiz=false;
cvs.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;horiz=false});addEventListener('pointerup',()=>drag=false);
cvs.addEventListener('pointermove',e=>{if(!drag||!done)return;const dx=e.clientX-lx,dy=e.clientY-ly;if(!horiz&&Math.abs(dx)>Math.abs(dy)+4)horiz=true;if(horiz){yaw=Math.max(-.8,Math.min(.8,yaw-dx*.005));lx=e.clientX;ly=e.clientY}});
const resize=()=>{const w=hero.clientWidth,h=hero.clientHeight;R.setSize(w,h,false);CAM.aspect=w/h;CAM.fov=w/h<.75?60:44;CAM.updateProjectionMatrix()};addEventListener('resize',resize);resize();

// ---------- loop with adaptive quality & pausing ----------
const clock=new T.Clock();let visible=true,running=false,frames=0,acc=0,tier=0;const prev=new T.Vector3();
new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)kick()},{threshold:.02}).observe(hero);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
const kick=()=>{if(!running&&visible&&!document.hidden){running=true;clock.getDelta();requestAnimationFrame(tick)}};
const tick=()=>{if(!visible||document.hidden){running=false;return}
 const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;
 // adapt
 if(started&&tier<2){acc+=dt;frames++;if(frames>=45){const fps=frames/acc;frames=0;acc=0;if(fps<38){tier++;if(tier===1){DPR=1;R.setPixelRatio(1);resize()}else{petals.count=70;fireOK=false;fountains.forEach(f=>f.pts.visible=false)}}}}
 if(started){const k=Math.min(1,(t-t0)/DRIVE),e=easeOut(k);prev.copy(car.position);placeCar(e);const dist=prev.distanceTo(car.position);for(let i=0;i<4;i++)wheels[i].rotation.z-=dist/.3;
  car.position.y=Math.sin(t*15)*.006*(1-k);
  if(!done){camAt(k);CAM.position.copy(tmpA);CAM.lookAt(tmpB);if(k>=1){done=true;arrive()}}
  else{tmpA.copy(REST.pos).sub(REST.look).applyAxisAngle(T.Object3D.DefaultUp,yaw+Math.sin(t*.22)*.08).add(REST.look);CAM.position.lerp(tmpA,.05);CAM.lookAt(REST.look)}
  if(petals.visible){for(let i=0;i<petals.count;i++){const p=pd[i];p.y-=p.vy;p.x+=Math.sin(t+i)*.004;p.r+=p.vr;if(p.y<0){p.y=rnd(10,14);p.x=rnd(-9,9)}dm.position.set(p.x,p.y,p.z);dm.rotation.set(p.r,p.r*.7,p.r*.3);dm.updateMatrix();petals.setMatrixAt(i,dm.matrix)}petals.instanceMatrix.needsUpdate=true}
  if(done&&rand()<dt*.6)firework()}
 // fountains
 for(const f of fountains){if(!f.pts.visible)continue;const a=f.pts.geometry.attributes.position.array,v=f.vel;for(let i=0;i<a.length/3;i++){const j=i*3,q=i*4;v[q+3]-=dt;if(v[q+3]<=0){a[j]=f.x;a[j+1]=1.9;a[j+2]=f.z;const an=rand()*6.28,sp=rnd(.6,1);v[q]=Math.cos(an)*sp;v[q+1]=rnd(3.2,4.2);v[q+2]=Math.sin(an)*sp;v[q+3]=1.2}
  else{v[q+1]-=9.8*dt;a[j]+=v[q]*dt;a[j+1]+=v[q+1]*dt;a[j+2]+=v[q+2]*dt;if(a[j+1]<.5){a[j+1]=.5;v[q+3]=0}}}f.pts.geometry.attributes.position.needsUpdate=true}
 for(let i=fws.length-1;i>=0;i--){const f=fws[i],a=f.pts.geometry.attributes.position.array,v=f.v;for(let j=0;j<a.length;j+=3){a[j]+=v[j];a[j+1]+=v[j+1];a[j+2]+=v[j+2];v[j+1]-=.003;v[j]*=.985;v[j+2]*=.985}f.pts.geometry.attributes.position.needsUpdate=true;f.life-=dt*.55;f.pts.material.opacity=Math.max(0,f.life);if(f.life<=0){S.remove(f.pts);f.pts.geometry.dispose();f.pts.material.dispose();fws.splice(i,1)}}
 R.render(S,CAM);requestAnimationFrame(tick)};

// ---------- public API ----------
const arrive=()=>{for(let i=0;i<3;i++)setTimeout(firework,i*400);window.dispatchEvent(new Event('arrived'))};
window.__3d={
 begin(){if(started)return;started=true;t0=clock.elapsedTime;petals.visible=true;done=false;kick()},
 replay(){done=false;yaw=0;t0=clock.elapsedTime;placeCar(0);kick()},
 setMode(n){applyMode(n);kick()},
 redrawSign:drawSign
};
// precompile shaders + first frame before the guest taps, so nothing freezes after the tap
const ready=()=>{if(document.body.classList.contains('ready'))return;try{R.compile(S,CAM);R.render(S,CAM)}catch(e){}document.body.classList.add('ready');const l=document.getElementById('load');if(l)l.textContent='';kick();if(document.body.classList.contains('opened'))window.__3d.begin()};
if(SHOT){started=true;done=true;placeCar(1);CAM.position.copy(REST.pos);CAM.lookAt(REST.look);petals.visible=true;t0=-99}
(document.fonts?document.fonts.load('86px "Great Vibes"'):Promise.resolve()).catch(()=>{}).then(()=>{drawSign();setTimeout(ready,30)});
setTimeout(()=>{if(!document.body.classList.contains('ready'))ready()},6000);
})();
