
{
  const WA_NUMBER=''; // e.g. '923001234567' — leave empty to let guests pick a chat
  const $=id=>document.getElementById(id);
  const body=document.body, gate=$('gate'), song=$('song'), mus=$('mus');

  // doors: embossed vines inside a gold arch
  const door=(flip)=>{
    let s='<rect width="200" height="800" fill="#f1e8d8"/>';
    s+='<path d="M22 800V300C22 220 70 190 100 120C130 190 178 220 178 300V800" fill="#efe4d1" stroke="#c9a24e" stroke-width="2.2"/>';
    s+='<path d="M30 800V302C30 228 74 198 100 136C126 198 170 228 170 302V800" fill="none" stroke="#c9a24e" stroke-width=".8" stroke-dasharray="2 2"/>';
    for(const [x,y,sc] of [[50,230,.9],[50,420,1],[50,620,1],[50,30,.8]]) s+=`<use href="#emb" transform="translate(${x} ${y}) scale(${sc})"/>`;
    for(let y=0;y<800;y+=100) s+=`<use href="#gvine" transform="translate(2 ${y})"/>`;
    s+='<use href="#bud" transform="translate(100 112) scale(1.1)"/><use href="#bud" transform="translate(150 60) scale(.9)"/><use href="#bud" transform="translate(40 470) scale(.7)"/>';
    return flip?`<g transform="translate(200 0) scale(-1 1)">${s}</g>`:s;
  };
  $('dl').innerHTML=door(false); $('dr').innerHTML=door(true);

  // music
  const play=()=>{try{const p=song.play();if(p)p.then(()=>mus.classList.remove('muted')).catch(()=>mus.classList.add('muted'))}catch(e){}};
  let userMuted=false;
  mus.addEventListener('click',e=>{e.stopPropagation();if(song.paused){userMuted=false;play()}else{userMuted=true;song.pause();mus.classList.add('muted')}});
  play(); // works where the browser allows autoplay
  const first=()=>{if(song.paused&&!userMuted)play()};
  ['pointerup','touchend','click','keydown'].forEach(t=>document.addEventListener(t,first,{capture:true,passive:true}));
  const fs=()=>{try{const d=document.documentElement,r=d.requestFullscreen||d.webkitRequestFullscreen;if(r&&!document.fullscreenElement){const p=r.call(d,{navigationUI:'hide'});if(p&&p.catch)p.catch(()=>{})}}catch(e){}};

  // open / close
  let opened=false;
  const open=(snd=true)=>{if(opened)return;opened=true;if(snd){play();fs()}gate.classList.add('open');body.classList.remove('locked');
    setTimeout(()=>gate.classList.add('gone'),2400);setTimeout(()=>document.querySelectorAll('#hero .rv').forEach(e=>e.classList.add('on')),600)};
  $('reclose').addEventListener('click',()=>{opened=false;window.scrollTo(0,0);gate.classList.remove('gone');body.classList.add('locked');requestAnimationFrame(()=>requestAnimationFrame(()=>gate.classList.remove('open')));tas.style.transform=''});

  // tassel pull
  const tas=$('tassel'); let y0=null;
  tas.addEventListener('pointerdown',e=>{$('gate').classList.add('touched');y0=e.clientY;try{tas.setPointerCapture(e.pointerId)}catch(_){} });
  tas.addEventListener('pointermove',e=>{if(y0==null)return;const d=Math.max(0,Math.min(120,e.clientY-y0));tas.style.transform=`translateY(${d}px)`;if(d>70){y0=null;open(false)}});
  const up=()=>{if(!userMuted)play();fs();if(y0==null)return;y0=null;tas.style.transform='';open()};
  tas.addEventListener('pointerup',up);tas.addEventListener('pointercancel',()=>{y0=null;tas.style.transform=''});
  tas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});

  // language
  const lang=$('lang');
  lang.addEventListener('click',()=>{const ur=body.classList.toggle('ur');document.documentElement.lang=ur?'ur':'en';lang.textContent=ur?'EN':'اردو';$('dua').placeholder=ur?'دولہا دلہن کے لیے دعا لکھیں...':'Write your dua for the couple...';renderChips();tick()});

  // countdown
  const target=Date.UTC(2027,0,9,14,0,0);
  const urd=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
  const tick=()=>{const ur=body.classList.contains('ur');const ms=target-Date.now();let t;
    if(ms<=0)t=ur?'آج کا دن':'TODAY';
    else{const d=Math.floor(ms/864e5);t=d>=1?(ur?`${urd(d)} دن باقی`:`${d} DAY${d>1?'S':''} TO GO`):(ur?'آج رات':'TONIGHT')}
    $('togo').textContent=t};
  tick();setInterval(tick,60000);

  // calendar
  const q=new URLSearchParams({action:'TEMPLATE',text:'Shalima — Haider Ali',dates:'20270109T140000Z/20270109T180000Z',details:'Arrival 7:00 pm · Dinner 8:30 pm\nDirections: https://share.google/E3YiqVfig67yujN7W',location:'Avior Marquee, Gulberg Greens, Islamabad'});
  document.querySelectorAll('.cal').forEach(a=>a.href='https://calendar.google.com/calendar/render?'+q.toString());

  // whatsapp
  const wa=t=>`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(t)}`;
  const duas={en:['Mubarak! May Allah bless you both','Wishing you a lifetime of love','See you at the celebrations'],ur:['مبارک ہو! اللہ آپ دونوں کو خوش رکھے','زندگی بھر کی محبت کی دعا','تقریب میں ملاقات ہوگی']};
  const dua=$('dua');
  const updDua=()=>{$('sendDua').href=wa((dua.value.trim()||'Mubarak ho! 🤍')+'\n— for Haider Ali')};
  const renderChips=()=>{const ur=body.classList.contains('ur');$('chips').innerHTML='';
    duas[ur?'ur':'en'].forEach(t=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=t;b.addEventListener('click',()=>{dua.value=t;updDua()});$('chips').appendChild(b)})};
  renderChips();dua.addEventListener('input',updDua);updDua();



  // petals
  const P=$('petals'), cols=['#f0b9ae','#e8a79b','#f4d891','#ecd49a','#f7e6c4'];
  const mk=(x,dur,delay)=>{const s=document.createElement('span');s.className='pt';const w=8+Math.random()*12;
    s.style.cssText=`left:${x}%;width:${w}px;height:${w*.6}px;background:${cols[Math.random()*cols.length|0]};animation-duration:${dur}s;animation-delay:${delay}s;--dx:${(Math.random()*120-60)|0}px`;P.appendChild(s);return s};
  for(let i=0;i<24;i++)mk(Math.random()*100,9+Math.random()*9,-Math.random()*18);
  const burst=()=>{for(let i=0;i<8;i++){const s=mk(35+Math.random()*30,3+Math.random()*2,0);setTimeout(()=>s.remove(),5200)}};

  // reveal on scroll
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.15});
  document.querySelectorAll('section:not(#hero) .rv').forEach(e=>io.observe(e));
}

;

{
  const $=id=>document.getElementById(id), body=document.body;
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ---------- canvas fx: gold dust + sparkle bursts ----------
  const cv=$('fx'), cx=cv.getContext('2d'); let W=0,H=0,DPR=Math.min(2,devicePixelRatio||1);
  const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)};
  size(); addEventListener('resize',size);
  const parts=[]; let dust=false;
  const golds=['#fff4cf','#f4dc9e','#e9cf86','#c9a24e','#ffffff'];
  const add=(x,y,o={})=>parts.push({x,y,vx:o.vx||0,vy:o.vy||0,g:o.g||0,life:o.life||1,max:o.life||1,r:o.r||2,c:o.c||golds[Math.random()*golds.length|0],star:o.star,tw:Math.random()*6,conf:o.conf,rot:Math.random()*6,vr:(Math.random()-.5)*.3});
  const burst=(x,y,n=40,pow=6)=>{if(RM)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=Math.random()*pow+1;add(x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,g:.12,life:60+Math.random()*40,r:1.5+Math.random()*2.5,star:Math.random()<.4})}};
  const confetti=(x,y)=>{if(RM)return;const cc=['#c9a24e','#f4dc9e','#6e1c2c','#fff4cf','#e8a79b'];for(let i=0;i<90;i++){const a=-Math.PI/2+(Math.random()-.5)*1.6,v=6+Math.random()*9;add(x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.22,life:110+Math.random()*60,r:3+Math.random()*3,conf:true,c:cc[Math.random()*cc.length|0]})}};
  const star=(x,y,r)=>{cx.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.35:r,a=i*Math.PI/4;cx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}cx.closePath();cx.fill()};
  let last=0;
  const loop=t=>{
    cx.clearRect(0,0,W,H);
    if(dust&&parts.length<160&&t-last>140){last=t;add(Math.random()*W,H+10,{vx:(Math.random()-.5)*.3,vy:-.3-Math.random()*.5,life:420+Math.random()*300,r:.8+Math.random()*1.8})}
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.vx*=p.conf?.985:.99;p.vy=p.vy*(p.conf?.985:.99)+p.g;p.x+=p.vx;p.y+=p.vy;p.life--;p.tw+=.08;p.rot+=p.vr;
      if(p.life<=0||p.y>H+40||p.y<-60){parts.splice(i,1);continue}
      const a=Math.min(1,p.life/p.max*1.6)*(p.g?1:.5+.5*Math.sin(p.tw));cx.globalAlpha=a;cx.fillStyle=p.c;
      if(p.conf){cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillRect(-p.r,-p.r*.4,p.r*2,p.r*.8);cx.restore()}
      else if(p.star){cx.shadowColor='#fff2c4';cx.shadowBlur=8;star(p.x,p.y,p.r*2.2);cx.shadowBlur=0}
      else{cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}}
    cx.globalAlpha=1;requestAnimationFrame(loop)};
  if(!RM)requestAnimationFrame(loop);

  // ---------- gate opening: light burst + sparkles ----------
  const gate=$('gate'), bu=$('burst');
  new MutationObserver(()=>{if(gate.classList.contains('open')&&!gate.dataset.fx){gate.dataset.fx=1;bu.classList.remove('go');void bu.offsetWidth;bu.classList.add('go');
      burst(W/2,H*.5,90,9);setTimeout(()=>burst(W/2,H*.35,50,7),350);setTimeout(()=>{dust=true},900)}
    if(!gate.classList.contains('open')){delete gate.dataset.fx;dust=false}}).observe(gate,{attributes:true,attributeFilter:['class']});

  // ---------- scroll progress ----------
  const pr=$('prog');
  addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;pr.style.transform=`scaleX(${h>0?scrollY/h:0})`},{passive:true});

  // ---------- date count-up & dome draw ----------
  const big=$('bigd'), dome=document.querySelector('.dome');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
    if(e.target===dome){dome.classList.add('on');let n=0;const iv=setInterval(()=>{n++;big.textContent=String(n).padStart(2,'0');if(n>=9)clearInterval(iv)},90);const r=dome.getBoundingClientRect();setTimeout(()=>burst(r.left+r.width/2,r.top+r.height*.55,30,5),900)}}),{threshold:.4});
  io.observe(dome);

  // ---------- flip countdown ----------
  const target=Date.UTC(2027,0,9,14,0,0), fl=$('flips');
  const labs=[['Days','دن'],['Hours','گھنٹے'],['Mins','منٹ'],['Secs','سیکنڈ']];
  fl.innerHTML=labs.map(l=>`<div class="fu"><div class="fc"><b>00</b></div><small><span class="t-en">${l[0]}</span><span class="t-ur">${l[1]}</span></small></div>`).join('');
  const cells=[...fl.querySelectorAll('.fc')];
  const ft=()=>{let s=Math.max(0,Math.floor((target-Date.now())/1000));const v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];
    v.forEach((n,i)=>{const t=String(n).padStart(2,'0'),b=cells[i].firstChild;if(b.textContent!==t){b.textContent=t;cells[i].classList.remove('flip');void cells[i].offsetWidth;cells[i].classList.add('flip')}})};
  ft();setInterval(ft,1000);

  document.querySelectorAll('.chip').forEach(()=>{});
  $('chips').addEventListener('click',e=>{if(e.target.classList.contains('chip')){const r=e.target.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,16,4)}});

  // ---------- RSVP: confetti, counter bump ----------
  $('sendDua').addEventListener('click',e=>burst(e.clientX||innerWidth/2,e.clientY||innerHeight*.7,50,7));
}
