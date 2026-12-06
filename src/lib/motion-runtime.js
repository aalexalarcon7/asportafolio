let mounted = false;

export function initializeMotion(){
 if(mounted) return; mounted = true;
 'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));const lerp=(a,b,t)=>a+(b-a)*t;const easeOut=t=>1-Math.pow(1-t,3);const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const loader=$('#loader'),card=$('#loader-card'),flight=$('#flight'),grad=$('#card-lamp'),hero=$('#hero-scene'),heroStar=$('#hero-star'),header=$('#header'),rail=$('#rail');
let raf=0,introToken=0,scrollRaf=0,introActive=false,dialogReturnFocus=null;
function cubic(p0,p1,p2,p3,t){let q=1-t;return q*q*q*p0+3*q*q*t*p1+3*q*t*t*p2+t*t*t*p3}
// Loader V2.1: three spatial beats rather than one linear fly-in.
// A: falling star (top right), B: occlusion beneath rim, C: gentle orbit into signature position.
// Loader V4.4.2: curva única aprobada (V4 a 0.25x = nuevo 1x).
function segment(a,b,t){return clamp((t-a)/(b-a))}
function smoother(t){t=clamp(t);return t*t*(3-2*t)}
function loaderPath(landing){
 const origin={x:innerWidth+160,y:-180};
 return [origin,
  {x:lerp(origin.x,landing.x,.35),y:lerp(origin.y,landing.y,.08)},
  {x:lerp(origin.x,landing.x,.72),y:lerp(origin.y,landing.y,.30)},landing];
}
function spotOnPath(points,t){return {x:cubic(points[0].x,points[1].x,points[2].x,points[3].x,t),y:cubic(points[0].y,points[1].y,points[2].y,points[3].y,t)}}
function setStar(x,y,scale=1,opacity=1,trail=0,glow=1){
 flight.style.opacity=String(clamp(opacity));
 flight.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${scale})`;
 flight.style.setProperty('--trail',String(clamp(trail)));
 flight.style.setProperty('--trail-length',`${Math.round(190+380*trail)}px`);
 flight.style.setProperty('--glow-opacity',String(clamp(glow)));
 flight.style.setProperty('--star-bloom',`${(3+glow*14).toFixed(1)}px`);
}

// Loader V5 — specular edge lighting that follows the traced card geometry.
// Light falls off with the star's distance to the frame; when the star crosses the rim two
// glints run along the real contour and dissipate; after landing the light settles.
function setupRim(r){
 const svg=$('#card-rim');
 const none={update(){}};
 if(!svg)return none;
 Object.assign(svg.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 const q=id=>svg.querySelector(id);
 const hot=q('#rim-hot'),wash=q('#rim-wash'),core=q('.rim-core'),bloom=q('.rim-bloom'),bevel=q('.rim-bevel'),washP=q('.rim-wash'),glass=q('.rim-glass');
 const sweeps=[q('#rim-sweep-a'),q('#rim-sweep-b')];
 const measure=q('#rim-measure');let samples=[];
 try{const total=measure.getTotalLength();for(let i=0;i<260;i++){const p=measure.getPointAtLength(total*i/260);samples.push({x:p.x,y:p.y,s:i/260*1000})}}catch(e){samples=[]}
 const nearestS=(u,v)=>{let best=0,bd=Infinity;for(const p of samples){const d=(p.x-u)**2+(p.y-v)**2;if(d<bd){bd=d;best=p.s}}return best};
 const events=[];let crossed=false,settled=false;
 [core,bloom,bevel,washP,glass,...sweeps].forEach(el=>el.style.opacity='0');
 const k=414/r.width;
 function glint(start,s0,dur,len,travel,amp){events.push({start,s0,dur,len,travel,amp})}
 function update(pos,t,light){
  const u=(pos.x-r.left)*k,v=(pos.y-r.top)*k;
  const dOut=Math.hypot(Math.max(-u,u-414,0),Math.max(-v,v-545,0));
  const near=Math.exp(-dOut/120);
  let c,b,w,g,hotR,washR,inner=-1;
  if(t<INTRO_FLIGHT){
   const flicker=.93+.07*Math.sin(t*21)*Math.sin(t*6.1);
   const energy=clamp((light-.5)/.42);
   c=near*(.5+.5*energy)*flicker;b=c*.8;w=near*.5;g=near*.11;
   hotR=92+70*(1-near);washR=250;
   if(!crossed&&dOut<1.5&&samples.length){crossed=true;const s0=nearestS(u,v);glint(t,s0,1.35,170,470,1);}
  }else{
   const se=easeInOut(clamp((t-INTRO_FLIGHT)/INTRO_SETTLE));
   const breathe=1+.05*Math.sin((t-INTRO_FLIGHT)*2.4);
   c=lerp(.62,.13,se)*breathe;b=lerp(.5,.07,se)*breathe;w=lerp(.4,.12,se);g=lerp(.09,.035,se);
   hotR=lerp(110,175,se);washR=lerp(250,300,se);inner=lerp(.62,.42,se)*breathe;
   if(!settled&&samples.length){settled=true;glint(t,nearestS(414,0),1.6,90,1000,.42);}
  }
  hot.setAttribute('cx',u.toFixed(1));hot.setAttribute('cy',v.toFixed(1));hot.setAttribute('r',hotR.toFixed(1));
  wash.setAttribute('cx',u.toFixed(1));wash.setAttribute('cy',v.toFixed(1));wash.setAttribute('r',washR.toFixed(1));
  core.style.opacity=clamp(c).toFixed(3);bloom.style.opacity=clamp(b).toFixed(3);
  bevel.style.opacity=clamp(inner>=0?inner:c*.62).toFixed(3);washP.style.opacity=clamp(w).toFixed(3);glass.style.opacity=clamp(g).toFixed(3);
  // Up to two live glints, each split into the two directions along the contour.
  const live=events.filter(e=>t-e.start<e.dur);
  sweeps.forEach((el,i)=>{
   const e=live[live.length-1];
   if(!e){el.style.opacity='0';return}
   const tau=clamp((t-e.start)/e.dur);
   const len=Math.max(2,e.len*Math.sin(Math.PI*Math.min(1,tau*1.25)));
   const travel=e.travel*easeOut(tau)*(i?-1:1);
   const centre=e.s0+travel;
   el.setAttribute('stroke-dasharray',len.toFixed(1)+' '+(1000-len).toFixed(1));
   el.setAttribute('stroke-dashoffset',(-(centre-len/2)).toFixed(1));
   el.style.opacity=(e.amp*Math.pow(1-tau,1.5)*clamp(tau*9)).toFixed(3);
  });
 }
 return {update};
}

let dismissTimer=0;
function endIntro(immediate=false){
 introToken++;cancelAnimationFrame(raf);clearTimeout(dismissTimer);introActive=false;
 loader.classList.add('exiting');hero.classList.add('is-visible');heroStar.classList.add('show');
 header.classList.add('shown');rail.classList.add('shown');document.body.classList.remove('is-loading');
 if(immediate){loader.classList.add('dismissed');loader.style.opacity='0';loader.classList.remove('exiting');}
 else{loader.style.opacity='0';dismissTimer=setTimeout(()=>loader.classList.add('dismissed'),850)}
 requestScroll();
}
const INTRO_FLIGHT=2.56;
const INTRO_SETTLE=.64;
const INTRO_TOTAL=INTRO_FLIGHT+INTRO_SETTLE; // 3.20s aprobado
const INTRO_TYPO_DUR=.34;
const INTRO_TYPO_GAP=.10;
const INTRO_HANDOFF_START=4.45; // breve contemplación del logo completo
const INTRO_HANDOFF_DURATION=1.1;
function startIntro(){
 introToken++;cancelAnimationFrame(raf);clearTimeout(dismissTimer);
 const token=introToken;introActive=true;
 window.scrollTo({top:0,behavior:'instant'});
 document.body.classList.add('is-loading');
 hero.classList.remove('is-visible');heroStar.classList.remove('show');
 header.classList.remove('shown');rail.classList.remove('shown');
 loader.className='loader';loader.style.opacity='1';loader.style.backgroundColor='#000';
 flight.style.opacity='0';flight.style.setProperty('--trail','0');
 const frame=$('#card-face'), glow=$('#loader-glow'),fill=$('#meter-fill');
 const typo=[$('#typo-monogram'),$('#typo-name'),$('#typo-country')];
 typo.forEach(el=>{el.style.opacity='0';el.style.transform='translateY(8px)'});
 glow.style.opacity='0';
 fill.style.width='0';$('#loading-label').textContent='REVELANDO IDENTIDAD';$('#loading-progress').textContent='01 / 03';
 frame.style.opacity='1';frame.style.setProperty('--reveal-x','-9999px');frame.style.setProperty('--reveal-y','-9999px');frame.style.setProperty('--reveal-radius','1px');
 const r=card.getBoundingClientRect();
 if(r.width<40 || r.height<40){
  // No iniciar desde un layout sin medidas, evita el salto del primer fotograma.
  raf=requestAnimationFrame(()=>{if(token===introToken)startIntro()});return;
 }
 const landing={x:r.left+r.width*.46,y:r.top+r.height*.46};
 const curve=loaderPath(landing);
 // PNG 736x736 con tarjeta original en x=161..575, y=101..646.
 const photoScale=r.width/414;
 const imageRect={left:r.left-161*photoScale,top:r.top-101*photoScale,size:736*photoScale};
 frame.style.left=`${imageRect.left}px`;
 frame.style.top=`${imageRect.top}px`;
 frame.style.width=`${imageRect.size}px`;
 frame.style.height=`${imageRect.size}px`;
 const rim=setupRim(r);
 const heroRect=heroStar.getBoundingClientRect();
 const heroDest={x:heroRect.left+heroRect.width*.5,y:heroRect.top+heroRect.height*.5};
 const heroScale=heroRect.width/Math.max(1,flight.offsetWidth);
 const start=performance.now();
 const flightEndScale=.72;
 const smooth=smoother;
 function updateLighting(pos,radius){
  const radiusPx=radius*(r.height/550);
  frame.style.setProperty('--reveal-x',`${(pos.x-imageRect.left).toFixed(2)}px`);
  frame.style.setProperty('--reveal-y',`${(pos.y-imageRect.top).toFixed(2)}px`);
  frame.style.setProperty('--reveal-radius',`${radiusPx.toFixed(2)}px`);
 }
 function animate(now){
  if(token!==introToken)return;
  const t=(now-start)/1000;
  let pos=landing,scale=flightEndScale,opacity=1,trail=0,light=.10,revealRadius=1100;
  if(t<INTRO_FLIGHT){
   const p=clamp(t/INTRO_FLIGHT),e=easeOut(p);
   pos=spotOnPath(curve,e);scale=lerp(1,flightEndScale,e);
   opacity=smooth(segment(0,.10,p));
   trail=Math.sin(p*Math.PI)*.8;
   light=.50+.42*Math.sin(p*Math.PI);
   revealRadius=80+820*Math.pow(p,3);
  }else if(t<INTRO_TOTAL){
   const sp=clamp((t-INTRO_FLIGHT)/INTRO_SETTLE),se=easeInOut(sp);
   trail=Math.sin(sp*Math.PI)*.10*(1-se);
   light=lerp(.50,.14,se);
   revealRadius=900+200*se;
  }
  // Luz y máscara sincronizadas exactamente con la V4.4.2.
  if(t<INTRO_HANDOFF_START) updateLighting(pos,revealRadius);
  if(t>=INTRO_TOTAL){
   typo.forEach((el,i)=>{
    const v=smooth(segment(INTRO_TOTAL+i*INTRO_TYPO_GAP,INTRO_TOTAL+i*INTRO_TYPO_GAP+INTRO_TYPO_DUR,t));
    el.style.opacity=String(v);el.style.transform=`translateY(${((1-v)*8).toFixed(2)}px)`;
   });
  }
  const textEnd=INTRO_TOTAL+2*INTRO_TYPO_GAP+INTRO_TYPO_DUR;
  const meter=smooth(segment(INTRO_TOTAL,textEnd,t));
  fill.style.width=`${Math.round(meter*100)}%`;
  $('#loading-progress').textContent=t<INTRO_TOTAL?'01 / 03':t<textEnd?'02 / 03':'READY';
  if(t>=textEnd)$('#loading-label').textContent='EXPERIENCIA LISTA';
  const dist=Math.hypot(pos.x-landing.x,pos.y-landing.y);
  glow.style.opacity=String(.25*clamp(1-dist/(Math.max(innerWidth,innerHeight)*.55)));
  glow.style.setProperty('--light-x',`${(pos.x/innerWidth)*100}%`);
  glow.style.setProperty('--light-y',`${(pos.y/innerHeight)*100}%`);
  if(t>=INTRO_HANDOFF_START){
   // El aterrizaje en la tarjeta y el destino del Hero son puntos distintos.
   // Este tramo es independiente del vuelo aprobado, que nunca cambia.
   if(!loader.classList.contains('exiting')){
    loader.classList.add('exiting');loader.style.backgroundColor='transparent';
    hero.classList.add('is-visible');header.classList.add('shown');rail.classList.add('shown');
    document.body.classList.remove('is-loading');
   }
   const p=smooth(clamp((t-INTRO_HANDOFF_START)/INTRO_HANDOFF_DURATION));
   pos={x:lerp(landing.x,heroDest.x,p),y:lerp(landing.y,heroDest.y,p)};
   scale=lerp(flightEndScale,heroScale,p);
   opacity=1-smooth(segment(.64,1,p));
   light=.10*(1-p);
   if(p>.63)heroStar.classList.add('show');
  }
  if(t<INTRO_HANDOFF_START+.2)rim.update(pos,t,light);
  setStar(pos.x,pos.y,scale,opacity,trail,light);
  if(t>=INTRO_HANDOFF_START+INTRO_HANDOFF_DURATION){endIntro();return;}
  raf=requestAnimationFrame(animate);
 }
 raf=requestAnimationFrame(animate);
}

$('#skip').addEventListener('click',()=>endIntro(true));$('#replay').addEventListener('click',()=>{if(reduce){scrollTo({top:0,behavior:'instant'});return}startIntro()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&introActive)endIntro(true)});
// V5 — one continuous narrative. Scroll state is written to CSS custom properties;
// all transforms live in CSS so the browser can keep them on the compositor.
const sectionIds=['home','works','index','expertise','about','contact'];
const sectionLabels={home:'Beyond design',works:'The exhibition',index:'Index',expertise:'Studio',about:'Behind the design',contact:"Let's make it happen"};
const heroPlate=$('#hero-plate'),manifesto=$('#manifesto'),headerNow=$('#header-now');
const progressLinks=$$('.progress-rail a'),menuLinks=$$('.site-menu-link');
const roomEls=$$('.room');
function rectProgress(rect,height){return clamp(-rect.top/Math.max(1,rect.height-height))}
function sizeHero(){
 if(!heroPlate)return;
 const w=heroPlate.offsetWidth,h=heroPlate.offsetHeight;
 // Scale at which the plate covers the whole viewport: the visitor walks into the work.
 hero.style.setProperty('--plate-cover',(Math.max(innerWidth/Math.max(1,w),innerHeight/Math.max(1,h))*1.04).toFixed(3));
}
sizeHero();
let lastNow='';
function updateScroll(){
 scrollRaf=0;
 const h=innerHeight;
 const homeRect=document.getElementById('home').getBoundingClientRect();
 if(!reduce&&homeRect.bottom>-h*.1)hero.style.setProperty('--hp',rectProgress(homeRect,h).toFixed(4));
 if(manifesto){
  const r=manifesto.getBoundingClientRect();
  if(r.bottom>0&&r.top<h)manifesto.style.setProperty('--mp',(reduce?1:clamp((h*.9-r.top)/Math.max(1,r.height*.75))).toFixed(4));
 }
 if(!reduce){
  const contactRect=document.getElementById('contact').getBoundingClientRect();
  if(contactRect.top<h*1.1&&contactRect.bottom>0){
   const cp=clamp((h-contactRect.top)/(h+contactRect.height*.4));
   $('#contact-star').style.transform=`translate3d(${-cp*190}px,${cp*85}px,0) rotate(${cp*10}deg)`;
   $('#contact-outline').classList.toggle('fill',cp>.52);
  }
 }
 let active='home';
 for(const id of sectionIds){const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<h*.48)active=id}
 let now=sectionLabels[active];
 if(active==='works'){for(const room of roomEls){if(room.getBoundingClientRect().top<h*.5){const c=room.querySelector('.work-card');now='Sala '+c.dataset.number+' — '+c.dataset.name}}}
 if(now!==lastNow&&headerNow){headerNow.textContent=now;lastNow=now}
 menuLinks.forEach(link=>link.classList.toggle('is-current',link.dataset.menuTarget===active));
 progressLinks.forEach(link=>{const on=link.dataset.target===active;link.classList.toggle('active',on);link.setAttribute('aria-current',on?'location':'false')});
}
function requestScroll(){if(!scrollRaf)scrollRaf=requestAnimationFrame(updateScroll)}
window.addEventListener('scroll',requestScroll,{passive:true});
window.addEventListener('resize',()=>{sizeHero();requestScroll()},{passive:true});
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}},{threshold:.12,rootMargin:'0px 0px -4% 0px'});$$('.reveal').forEach(el=>observer.observe(el));

// Preserve a similar slow speed across screen sizes and font metrics.
const toolSet=$('#tool-set-primary'),toolTrack=$('#tools-track');
function sizeToolMarquee(){if(!toolSet||!toolTrack)return;const distance=toolSet.getBoundingClientRect().width;toolTrack.style.setProperty('--toolbox-duration',`${(distance/40).toFixed(2)}s`);}
sizeToolMarquee();
window.addEventListener('resize',sizeToolMarquee,{passive:true});
if('ResizeObserver' in window)new ResizeObserver(sizeToolMarquee).observe(toolSet);

// Index: the cover follows the pointer, eased so it trails like a held print.
const indexPreview=$('#index-preview');
if(indexPreview&&!reduce&&matchMedia('(pointer:fine)').matches){
 const img=indexPreview.querySelector('img');let tx=0,ty=0,x=0,y=0,running=false;
 const step=()=>{x+=(tx-x)*.16;y+=(ty-y)*.16;indexPreview.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;if(running&&Math.abs(tx-x)+Math.abs(ty-y)>.5)requestAnimationFrame(step);else running=false};
 $$('.work-index-row').forEach(row=>{
  row.addEventListener('pointerenter',e=>{const src=row.dataset.preview;if(!src)return;if(img.getAttribute('src')!==src)img.src=src;if(!indexPreview.classList.contains('show')){x=tx=e.clientX;y=ty=e.clientY;indexPreview.style.transform=`translate3d(${x}px,${y}px,0)`}indexPreview.classList.add('show')});
  row.addEventListener('pointerleave',()=>indexPreview.classList.remove('show'));
 });
 window.addEventListener('pointermove',e=>{if(!indexPreview.classList.contains('show'))return;tx=e.clientX;ty=e.clientY;if(!running){running=true;requestAnimationFrame(step)}},{passive:true});
}
// V2.3 Selected Works — pointer depth, staged FLIP opening and full-screen case-study preview.
const dialog=$('#project-dialog'),label=$('#cursor-label'),workCards=$$('.work-card');
const display=$('#experience-display'),artHost=$('#experience-art'),closeButton=$('#close-dialog');
let activeWorkIndex=-1,returnFocus=null,projectMotionToken=0,activeFly=null,projectTransitionRunning=false;
function removeFly(){if(activeFly){activeFly.remove();activeFly=null}}
function clonedArtwork(card){const artwork=card.querySelector('.work-art').cloneNode(true);artwork.removeAttribute('id');return artwork}
function caseGalleryCard(card,src,i){
 const button=document.createElement('button');button.type='button';
 button.className='case-piece case-animate';
 button.dataset.artworkOpen=card.dataset.slug;
 button.dataset.artworkIndex=String(i+1);
 button.setAttribute('aria-label',`Ampliar ${card.dataset.name}: pieza ${i+1}`);
 const stage=document.createElement('div');stage.className='case-piece-image';
 const image=document.createElement('img');image.src=src;
 image.alt=`${card.dataset.name} — pieza ${i+1}`;
 image.loading='lazy';image.decoding='async';
 stage.append(image);
 // Directional lighting: use local coordinates so the artwork itself is never stretched.
 if(!reduce && matchMedia('(pointer:fine)').matches){
  button.addEventListener('pointermove',event=>{
   const r=button.getBoundingClientRect();
   button.style.setProperty('--pointer-x',`${((event.clientX-r.left)/r.width*100).toFixed(1)}%`);
   button.style.setProperty('--pointer-y',`${((event.clientY-r.top)/r.height*100).toFixed(1)}%`);
  },{passive:true});
  button.addEventListener('pointerleave',()=>{button.style.removeProperty('--pointer-x');button.style.removeProperty('--pointer-y')});
 }
 const info=document.createElement('div');info.className='case-piece-label';
 const type=document.createElement('span');type.textContent=`EXPLORATION / ${String(i+1).padStart(2,'0')}`;
 const hint=document.createElement('span');hint.textContent='AMPLIAR ↗';
 info.append(type,hint);button.append(stage,info);
 return button;
}
function populateProject(index){
 const card=workCards[index];activeWorkIndex=index;const permalink=$('#case-permalink');if(permalink)permalink.href='/works/'+card.dataset.slug;
 $('#dialog-number').textContent='PROJECT '+card.dataset.number+' / '+String(workCards.length).padStart(2,'0');
 const displayName=card.dataset.name.toUpperCase();
 const title=$('#dialog-title');
 if(/^PROYECTO \d+$/.test(displayName)){
  title.replaceChildren(document.createTextNode('PROYECTO'),document.createElement('br'),document.createTextNode(card.dataset.number));
 }else title.textContent=displayName;
 $('#dialog-type').textContent=card.dataset.type.toUpperCase();
 $('#dialog-description').textContent=card.dataset.description||'';
 const brief=$('#case-brief-text');if(brief)brief.textContent=card.dataset.brief||card.dataset.description||'';
 const following=(index+1)%workCards.length;
 $('#case-next-name').textContent=workCards[following].dataset.name.toUpperCase();
 $('#next-art').replaceChildren(clonedArtwork(workCards[following]));
 const gallery=JSON.parse(card.dataset.gallery||'[]');
 $('#case-showcase').replaceChildren(...gallery.map((src,i)=>caseGalleryCard(card,src,i)));
 const cover=$('#open-cover-art');cover.dataset.artworkOpen=card.dataset.slug;cover.dataset.artworkIndex='0';
 $('#project-reading-fill').style.width='0%';
 artHost.replaceChildren(clonedArtwork(card));
 $('#next-project').textContent=index===workCards.length-1?'BACK TO PROJECT 01 ↗':'NEXT PROJECT ↗';
}
function flyArtwork(fromRect,toRect,card,reverse=false){
 if(reduce||!fromRect||!toRect||!card)return Promise.resolve();
 removeFly();
 const fly=document.createElement('div');fly.className='project-fly';
 fly.style.cssText=`left:${fromRect.left}px;top:${fromRect.top}px;width:${fromRect.width}px;height:${fromRect.height}px`;
 fly.appendChild(clonedArtwork(card));document.body.appendChild(fly);activeFly=fly;
 const dx=toRect.left-fromRect.left,dy=toRect.top-fromRect.top,sx=toRect.width/Math.max(1,fromRect.width),sy=toRect.height/Math.max(1,fromRect.height);
 const anim=fly.animate([{transform:'translate3d(0,0,0) scale(1,1)',opacity:1},{transform:`translate3d(${dx}px,${dy}px,0) scale(${sx},${sy})`,opacity:1}],{duration:reverse?520:720,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards'});
 return anim.finished.catch(()=>{}).then(()=>{if(activeFly===fly)removeFly()});
}
function freezePage(state){document.documentElement.style.overflow=state?'hidden':'';document.body.style.overflow=state?'hidden':'';document.querySelector('main').inert=state;header.inert=state;rail.inert=state}
const chapterElements=()=>$$('.case-animate');
const chapterObserver=('IntersectionObserver' in window)?new IntersectionObserver(entries=>{
 entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('case-inview')});
},{root:dialog,threshold:.13,rootMargin:'0px 0px -6% 0px'}):null;
function resetChapterMotion(){
 chapterElements().forEach(el=>{el.classList.remove('case-inview');if(chapterObserver)chapterObserver.observe(el);else el.classList.add('case-inview')});
 updateProjectProgress();
}
function updateProjectProgress(){if(!dialog.classList.contains('open'))return;
 const available=Math.max(1,dialog.scrollHeight-dialog.clientHeight);
 $('#project-reading-fill').style.width=`${(dialog.scrollTop/available*100).toFixed(2)}%`;
 if(!reduce){
   const chapter=$('#case-chapter').getBoundingClientRect();
   const p=clamp((innerHeight-chapter.top)/Math.max(1,chapter.height+innerHeight));
   $('#case-showcase')?.style.setProperty('--gallery-shift',`${((p-.5)*-22).toFixed(1)}px`);
 }
}
dialog.addEventListener('scroll',updateProjectProgress,{passive:true});
$('#explore-case').addEventListener('click',()=>$('#case-chapter').scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'}));

async function openProject(index, card=workCards[index]){
 if(projectTransitionRunning||dialog.classList.contains('open'))return;
 const token=++projectMotionToken;projectTransitionRunning=true;returnFocus=card;
 const initialRect=card.querySelector('.work-art').getBoundingClientRect();
 populateProject(index);
 dialog.scrollTop=0;resetChapterMotion();dialog.setAttribute('aria-hidden','false');dialog.classList.add('open');dialog.classList.remove('ready');
 label.classList.remove('show');freezePage(true);
 // Force layout before calculating final FLIP destination.
 void dialog.offsetWidth;
 const targetRect=display.getBoundingClientRect();
 await flyArtwork(initialRect,targetRect,card);
 if(token!==projectMotionToken)return;
 dialog.classList.add('ready');projectTransitionRunning=false;closeButton.focus({preventScroll:true});
}
function swapProject(direction=1){
 if(projectTransitionRunning)return;
 projectTransitionRunning=true;
 const next=(activeWorkIndex+direction+workCards.length)%workCards.length;
 dialog.classList.remove('ready');
 setTimeout(()=>{
  populateProject(next);dialog.scrollTo({top:0,behavior:'instant'});resetChapterMotion();
  requestAnimationFrame(()=>{dialog.classList.add('ready');projectTransitionRunning=false})
 },reduce?0:250);
}
async function closeProject(){
 if(!dialog.classList.contains('open'))return;
 const token=++projectMotionToken;
 projectTransitionRunning=true;
 const source=workCards[activeWorkIndex];
 const targetRect=source?.querySelector('.work-art')?.getBoundingClientRect();
 const fromRect=display.getBoundingClientRect();
 dialog.classList.remove('ready');
 // Reverse hand-off only when the original card is still on screen.
 if(!reduce&&targetRect&&targetRect.right>0&&targetRect.left<innerWidth&&targetRect.bottom>0&&targetRect.top<innerHeight){
  await flyArtwork(fromRect,targetRect,source,true);
 }else if(!reduce){await new Promise(r=>setTimeout(r,260))}
 if(token!==projectMotionToken)return;
 removeFly();dialog.classList.remove('open');dialog.setAttribute('aria-hidden','true');
 freezePage(false);projectTransitionRunning=false;returnFocus?.focus({preventScroll:true});requestScroll();
}
workCards.forEach((card,i)=>{
 card.addEventListener('click',()=>openProject(i,card));
 card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProject(i,card)}});
 card.addEventListener('pointerenter',()=>{if(!dialog.classList.contains('open'))label.classList.add('show')});
 card.addEventListener('pointerleave',()=>{label.classList.remove('show');card.style.setProperty('--mouse-x','50%');card.style.setProperty('--mouse-y','50%')});
 card.addEventListener('pointermove',e=>{if(reduce)return;const rect=card.querySelector('.work-art').getBoundingClientRect();card.style.setProperty('--mouse-x',`${((e.clientX-rect.left)/rect.width*100).toFixed(1)}%`);card.style.setProperty('--mouse-y',`${((e.clientY-rect.top)/rect.height*100).toFixed(1)}%`)});
});
document.addEventListener('pointermove',e=>{if(label.classList.contains('show'))label.style.transform=`translate3d(${e.clientX+24}px,${e.clientY+20}px,0)`},{passive:true});
closeButton.addEventListener('click',closeProject);
$('#next-project').addEventListener('click',()=>swapProject(1));
$('#prev-project').addEventListener('click',()=>swapProject(-1));
document.addEventListener('keydown',e=>{
 if(!dialog.classList.contains('open')||document.querySelector('[data-artwork-lightbox="open"]'))return;
 if(e.key==='Escape'){e.preventDefault();closeProject();return}
 if(e.key==='ArrowRight' && !projectTransitionRunning){e.preventDefault();swapProject(1);return}
 if(e.key==='ArrowLeft' && !projectTransitionRunning){e.preventDefault();swapProject(-1);return}
 if(e.key==='Tab'){
  const focusable=[...dialog.querySelectorAll('button:not([disabled]),a[href], [tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
  if(!focusable.length)return;
  const first=focusable[0],last=focusable[focusable.length-1];
  if(e.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});
// Rooms: the explicit call to action opens the same staged case study as the plate.
document.querySelectorAll('[data-open-project]').forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.openProject);openProject(i,workCards[i])}));
// Index menu: a full-screen table of contents with its own entrance.
const menu=$('#site-menu'),menuToggle=$('#menu-toggle');
function setMenu(open){
 if(!menu)return;
 menu.classList.toggle('open',open);menu.setAttribute('aria-hidden',String(!open));
 menuToggle.setAttribute('aria-expanded',String(open));
 menuToggle.querySelector('.menu-toggle-label').textContent=open?'Close':'Index';
 document.body.classList.toggle('menu-open',open);
 document.querySelector('main').inert=open;rail.inert=open;
 menuLinks.forEach(a=>a.tabIndex=open?0:-1);
 if(open)setTimeout(()=>(menuLinks.find(l=>l.classList.contains('is-current'))||menuLinks[0]).focus({preventScroll:true}),reduce?0:320);
}
menuToggle?.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
menuLinks.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{
 if(!menu?.classList.contains('open'))return;
 if(e.key==='Escape'){e.preventDefault();setMenu(false);menuToggle.focus();return}
 if(e.key==='Tab'){const f=[menuToggle,...menuLinks];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}
});
$('#contact-link').addEventListener('click',e=>{if(e.currentTarget.dataset.contactReady!=='true'){e.preventDefault();alert('El correo de AS Design Studio todavía no fue proporcionado. Podrás contactarla desde aquí cuando esté configurado.');}});
if(reduce){loader.classList.add('dismissed');document.body.classList.remove('is-loading');hero.classList.add('is-visible');heroStar.classList.add('show');header.classList.add('shown');rail.classList.add('shown');}else startIntro();requestScroll();
}
