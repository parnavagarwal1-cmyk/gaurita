'use strict';
// Local times and the map link are from the two printed programmes.
const venue={name:'Raj Villas The Palace',street:'Near Chandra Shekhar Azad Park (Orchha–Jhansi Road), Orchha, Madhya Pradesh 472246'};
const celebrations=[
 ['Rangotsav','The Haldi Celebration','2027-02-02T11:00',3,'A splash of sunshine, a thousand shades of joy.'],
 ['Mehfil-e-Suroor','The Musical Evening','2027-02-02T19:00',2,'Where melodies meet memories, and every heart dances.'],
 ['Sehra-e-Shaahi','The Groom’s Adornment','2027-02-03T11:00',1,'A crown of blessings, a moment of pride, a promise of forever.'],
 ['Shahi Sawari','The Baraat','2027-02-03T14:00',0,'With music in the air and celebration in every step.'],
 ['Milan','The Jaimala Ceremony','2027-02-03T16:00',4,'Two souls, one sacred promise, a lifetime of togetherness.'],
 ['Jashn-e-Gaurita','The Reception','2027-02-03T19:00',5,'A royal celebration of love, legacy and forever.']
].map(([title,subtitle,date,art,story],index)=>({title,subtitle,start:new Date(date+':00+05:30'),art,story,index}));
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const node=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'),score=$('#score');
let playing=false,entered=false,started=0,raf,unlock,slide=0;
history.scrollRestoration='manual';window.scrollTo(0,0);
const fmt=(date,opts)=>date.toLocaleString('en-IN',{timeZone:'Asia/Kolkata',...opts});
const day=e=>fmt(e.start,{day:'numeric',month:'short'}),time=e=>fmt(e.start,{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase();
const address=venue.name+', '+venue.street;
const maps='https://maps.app.goo.gl/KeK6TeADF1dR3bgq6?g_st=ic';
function photo(i){
 let el=node('span','picture');
 el.style.setProperty('--x',i%2?'99.5%':'.5%');
 el.style.setProperty('--y',['.3%','50%','99.7%'][i>>1]);
 return el
}
function album(i){
 slide=(i+snaps.length)%snaps.length;$('#full').className='memory m'+(slide+1);
 $('#full').setAttribute('aria-label',snaps[slide].getAttribute('aria-label').slice(5));
}
const modal=$('#card'),lightbox=$('#lightbox');
function showDialog(d){root.classList.add('modal');d.showModal();d.scrollTop=0}
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d){let box=d.getBoundingClientRect();if(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom)d.close()}};
 d.onclose=()=>{if(!$('dialog[open]'))root.classList.remove('modal')}
});
$$('.snap').forEach((btn,i)=>btn.onclick=()=>{album(i);showDialog(lightbox)});
$('#prev').onclick=()=>album(slide-1);$('#forward').onclick=()=>album(slide+1);
lightbox.onkeydown=e=>{if(e.key==='ArrowLeft')album(slide-1);if(e.key==='ArrowRight')album(slide+1)};
let touch;
lightbox.addEventListener('touchstart',e=>touch=e.touches[0].clientX,{passive:true});
lightbox.addEventListener('touchend',e=>{let dx=touch-e.changedTouches[0].clientX;if(Math.abs(dx)>46)album(slide+Math.sign(dx))},{passive:true});
function saveEvents(list){
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const esc=v=>v.replace(/[,;]/g,v=>'\\'+v);
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Shubhshadi//Gaurita//EN','CALSCALE:GREGORIAN'];
 for(let e of list){
  lines.push('BEGIN:VEVENT','UID:gaurita-'+stamp(e.start)+'@shubhshadi.co.in','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(e.start),'SUMMARY:Gaurav & Yogita - '+e.title,'LOCATION:'+esc(address),'DESCRIPTION:'+esc(e.subtitle+' · '+e.story),'URL:'+maps,'END:VEVENT');
 }
 lines.push('END:VCALENDAR','');
 let data=lines.map(l=>l.replace(/(.{70})(?=.)/g,'$1\r\n ')).join('\r\n');
 let a=node('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'}));a.download='Gaurita-'+(list.length===1?list[0].title.replace(' ','-'):'Orchha')+'.ics';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('#save-all').onclick=()=>saveEvents(celebrations);
function eventDialog(e){
 let plate=node('div','plate'),text=node('div','copy'),actions=node('div','actions'),save=node('button','outline','Save date'),go=node('a','filled','Directions ↗'),place=node('button','under',venue.name+', Orchha');
 plate.append(photo(e.art));save.onclick=()=>saveEvents([e]);go.href=maps;go.target='_blank';go.rel='noopener';
 place.onclick=()=>{modal.close();$('#venues').scrollIntoView()};
 let title=node('h3','',e.title);title.id='evt-title';
 text.append(node('div','small',fmt(e.start,{weekday:'short'})+' · '+day(e)+' · '+time(e)+' IST'),title,node('p','kind',e.subtitle),place,node('p','',e.story),actions);
 actions.append(save,go);$('#inside').replaceChildren(plate,text);modal.setAttribute('aria-labelledby','evt-title');showDialog(modal)
}
celebrations.forEach(e=>{
 let ticket=node('button','ticket reveal'),plate=node('span','plate');plate.append(photo(e.art));
 ticket.style.setProperty('--delay',(e.index%(innerWidth>820?3:2))*.11+'s');
 ticket.append(plate,node('span','num','0'+(e.index+1)),node('span','ticket-title',e.title),node('span','kind',e.subtitle),node('span','hour',day(e)+' · '+time(e)),node('span','more','Details'));
 ticket.onclick=()=>eventDialog(e);ticket.setAttribute('aria-haspopup','dialog');$('#cards').append(ticket);
 let pick=node('label'),inp=node('input');inp.type='checkbox';inp.checked=true;inp.value=e.title;pick.append(inp,e.title);$('#picks').append(pick)
});
let copyTimer;
function showVenue(){
 $('#hotel').textContent=venue.name;$('#street').textContent=venue.street;$('#maps').href=maps;
 $('#when').textContent='2 & 3 February 2027';
 $('#whats').textContent='All six celebrations take place here.';
 const art=node('div','garden palace');art.setAttribute('role','img');art.setAttribute('aria-label','Illustrated palace garden');
 let activate=node('button','load-map','Tap to interact with map');
 activate.type='button';
 activate.onclick=()=>{
  let map=node('iframe'); map.title=venue.name+' in Google Maps';
  map.referrerPolicy='no-referrer-when-downgrade';
  map.src='https://www.google.com/maps?q='+encodeURIComponent(address)+'&z=15&output=embed';
  let back=node('button','back-map','Close map');back.onclick=()=>{showVenue();$('.load-map').focus({preventScroll:true})};
  $('.artbox').replaceChildren(map,back);back.focus({preventScroll:true})
 };
 $('.artbox').replaceChildren(art,activate);
$('#copy').textContent='Copy address';
 if(!reduce.matches)$('.address').animate([{opacity:.5,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
}
showVenue();
$('#copy').onclick=async()=>{
 let value=address,success=false;
 try{await navigator.clipboard.writeText(value);success=true}catch{let temp=node('textarea');temp.value=value;temp.style='position:fixed;top:0;left:0;opacity:0';document.body.append(temp);temp.select();try{success=document.execCommand('copy')}catch{}temp.remove()}
 if(!success){let range=document.createRange();range.selectNodeContents($('#street'));getSelection().removeAllRanges();getSelection().addRange(range)}
 $('#copy').textContent=success?'Address copied':'Address selected';clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('#copy').textContent='Copy address',2800)
};

for(let j=1;j<=50;j++)$('#guests').add(new Option(String(j),j));
const picks=$$('#picks input');
$('#reply').onchange=()=>{$('#howmany').hidden=$('#choose').hidden=$('#reply').value==='no';$('#problem').textContent=''};
$('#all').onchange=()=>{picks.forEach(q=>q.checked=$('#all').checked);$('#problem').textContent=''};
$('#picks').onchange=()=>{
 $('#all').checked=picks.every(q=>q.checked);$('#all').indeterminate=!$('#all').checked&&picks.some(q=>q.checked);$('#problem').textContent=''
};
const sheetUrl=window.GAURITA_RSVP;
let previousReply,receiptId,saving=false;
if(sheetUrl){
 $('#form small').textContent='Your RSVP is saved to the hosts’ private guest list before WhatsApp opens. Tap Send there to share a copy.';
 $('#form button').textContent='Save RSVP & open WhatsApp ↗';
}
$('#form').onsubmit=async event=>{
 event.preventDefault();
 if(saving)return;
 const form=event.currentTarget;
 const guest=event.currentTarget.elements.guest.value.trim();
 const attending=$('#reply').value==='yes', total=Number($('#guests').value);
 const selected=picks.filter(box=>box.checked).map(box=>box.value);
 const status=$('#problem');
 if(!guest){status.textContent='Please enter your name.';return}
 if(attending&&!selected.length){status.textContent='Choose at least one celebration.';return}
 status.textContent='';
 const lines=['Dear Dr. Gaurav and Dr. Yogita,','Wedding RSVP · 2–3 February 2027','Name: '+guest];
 if(attending){
  lines.push('Joyfully attending','Guests including me: '+total,'Celebrations: '+selected.join(', '));
 }else{
  lines.push('I won’t be able to attend. Sending you both my love and best wishes!');
 }
 const chat='https://wa.me/'+window.GAURITA_WHATSAPP+'?text='+encodeURIComponent(lines.join('\n'));
 if(sheetUrl){
  const data=JSON.stringify({guest,reply:attending?'Attending':'Declined',total:attending?total:0,
   events:picks.map(box=>attending&&box.checked?'1':'0').join('')});
  if(data!==previousReply){
   receiptId=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   previousReply=data;
  }
  const controls=Array.from(form.elements);
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  saving=true;
  controls.forEach(el=>el.disabled=true);
  status.textContent='Saving your RSVP…';
  try{
   const response=await fetch(sheetUrl,{method:'POST',credentials:'omit',signal:controller.signal,
    body:new URLSearchParams({id:receiptId,data})});
   const result=await response.json();
   if(!response.ok||result.ok!==true||result.id!==receiptId)throw Error('Unconfirmed RSVP');
   status.textContent='RSVP saved. Opening WhatsApp…';
  }catch{
   const fallback=node('a','under','Open WhatsApp directly');
   fallback.href=chat;
   status.replaceChildren('We couldn’t confirm your RSVP. Please retry or ',fallback);
   return;
  }finally{
   clearTimeout(timer);
   controls.forEach(el=>el.disabled=false);
   saving=false;
  }
 }
 window.location.assign(chat);
};
let count=['Days','Hours','Minutes','Seconds'].map(name=>{let p=node('div'),n=node('span');p.append(n,node('small','',name));$('#clock').append(p);return n});
function countdown(){
 let left=Math.max(0,Math.floor((celebrations[2].start-Date.now())/1000));
 if(!left){$('#clock').hidden=true;$('#final-title').textContent='Thank you for celebrating with us';return}
 ;[86400,3600,60,1].forEach((d,i)=>{let a=String(Math.floor(left/d)).padStart(2,'0');if(count[i].textContent!==a)count[i].textContent=a;left%=d})
}
countdown();setInterval(countdown,1000);
function menu(show){$('#links').hidden=!show;$('#index').setAttribute('aria-expanded',show)}
$('#index').onclick=()=>menu($('#links').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('#index'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function drawFlag(t){
 flag.clearRect(0,0,200,126);
 let freq=t*4.1,curve=u=>11+u*10+u*12*sin(freq-6*u);
 let grad=flag.createLinearGradient(1,0,196,30);['#9a3106','#fd9818','#f36407','#b73506','#f78e15','#be3c04'].forEach((v,i)=>grad.addColorStop(i/5,v));
 flag.fillStyle=grad;flag.beginPath();
 for(let i=0;i<=190;i++)flag.lineTo(i,curve(i/190));
 flag.lineTo(144,curve(.76)+44);
 for(let i=190;i>=0;i--)flag.lineTo(i,curve(i/190)+89);
 flag.closePath();flag.fill();
 flag.font='bold 39px Tiro, serif';flag.fillStyle='#ffe98b';flag.fillText('श्री राम',16,curve(.35)+58)
}
function bird(x,y,s,t){
 g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.18+.09*cos(t*2));let beat=7*sin(t*8);
 g.fillStyle='#512c1c';g.beginPath();g.moveTo(-12,beat-4);g.quadraticCurveTo(-4,beat-5,0,-1);g.quadraticCurveTo(6,beat-7,13,beat-5);g.quadraticCurveTo(6,beat-4,1,2);g.lineTo(-1,2);g.quadraticCurveTo(-6,beat-4,-12,beat-4);g.fill();g.restore()
}
// The painted layers share one coordinate system, including on reverse scroll.
const scene=$('.vista'),sky=$('#petals'),g=sky.getContext('2d'),flag=$('#flag').getContext('2d');
const {sin,cos,PI}=Math, clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const progress=(a,b,x)=>smooth((x-a)/(b-a)),out=(a,b,x)=>1-(1-clamp((x-a)/(b-a)))**2;
const px=x=>x.toFixed(3)+'px', dy=y=>'translate3d(0,'+px(y)+',0)';
let W,H,scrollOffset=0,sized=[],queued=false,albumY=0,albumHeight=0,albumSpan=0,taleY=0,taleHeight=0,autoTravel=0,lastTime=0,slidePosition=0;
const names=$('.names'),letters=Array.from(names.children),mountains=$('.mountains'),glow=$('.glow'),mist=$('.mist'),toran=$('.toran'),ropes=$('.ropes'),shrine=$('.shrine'),banner=$('.banner'),chhatri=$('.chhatri'),bridge=$('.bridge');
const photos=$('.album'),ribbon=$('.ribbon'),letter=$('#tale'),meeting=$('.meet'),portrait=$('.portrait'),mandap=$('.mandap img');
const words=letter.textContent.trim().split(/\s+/).map(w=>node('span','',w+' '));
letter.replaceChildren(...words);
const snaps=$$('.snap');
for(let copy=0;copy<2;copy++)snaps.forEach((btn,i)=>{
 let clone=btn.cloneNode(true);clone.tabIndex=-1;clone.setAttribute('aria-hidden','true');
 clone.onclick=btn.onclick;photos.append(clone)
});
portrait.onclick=()=>snaps[2].click();
const paintedArch=$('.toran img'),cards=$$('.ticket');
const revealItems=$$('.reveal').map(el=>({el,sign:el.classList.contains('ticket')?(cards.indexOf(el)%2?1:-1):0}));
let hover=false,suspended=false;
ribbon.onpointerenter=e=>{if(e.pointerType==='mouse')hover=true};
ribbon.onpointerleave=()=>hover=false;
photos.addEventListener('focusin',e=>{
 if(!reduce.matches&&e.target.matches(':focus-visible')){
  suspended=true;photos.style.transform='none';
  e.target.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'})
 }
});
photos.addEventListener('focusout',()=>{suspended=false;ribbon.scrollLeft=0});
const pageTop=e=>e.getBoundingClientRect().top+scrollY;
let gardenY,mandapY;
function size(){
 W=scene.clientWidth;H=sky.clientHeight;
 const pxr=Math.min(devicePixelRatio||1,2);
 sky.width=Math.round(W*pxr);sky.height=Math.round(H*pxr);g.setTransform(pxr,0,0,pxr,0,0);
 for(let {el} of revealItems)el.style.transform='';
 sized=revealItems.map(r=>({...r,top:pageTop(r.el),height:r.el.offsetHeight}));
 gardenY=pageTop($('.garden-scene'));mandapY=pageTop($('.mandap'));
 albumY=pageTop(ribbon);albumHeight=ribbon.clientHeight;albumSpan=photos.offsetWidth/3;
 taleY=pageTop(letter);taleHeight=letter.offsetHeight;update()
}
function sunrise(t){
 const y=reduce.matches?0:Math.min(scrollOffset/W,1.45);
 const rise=1-out(.53,2.42,t),hill=1-out(.63,2.46,t),drop=1-out(.47,1.29,t);
 shrine.style.transform=dy(W*rise*1.43);
 mountains.style.transform=dy(W*(1.6*hill+.34*y));
 glow.style.transform=dy(W*(.27*(1-out(1.28,3.79,t))+.56*y));
 glow.style.opacity=.79*progress(1.91,3.75,t);
 mist.style.translate='0 '+px(W*y*.63);mist.style.opacity=.76*progress(.94,2.8,t);
 paintedArch.style.transform='scale('+(1+1.49*(1-out(.97,2.09,t)))+')';
 toran.style.opacity=progress(.42,.89,t);
 ropes.style.transform=dy(-W*.4*drop);
 banner.style.transform=dy(W*.215*(1-out(2.36,3.09,t)));
 banner.style.opacity=progress(2.46,2.72,t);
 names.style.transform=dy(W*.77*y);names.style.opacity=progress(2.2,2.91,t)*(1-progress(.32,.89,y));
 const arrival=out(2.05,3.92,t);
 letters[0].style.transform=dy(W*.16*(1-arrival))+' scale('+(.84+.16*arrival)+')';
}
function reveal(){
 const vh=innerHeight,top=scrollOffset,reduced=reduce.matches;
 for(let r of sized){
  const {el,sign,height}=r,dy0=r.top-top;
  let p=reduced?1:progress(vh*1.03,vh*.70-Math.min(.12*height,55),dy0);
  if(r.p===p)continue;
  r.p=p;let stay=1-p;
  el.style.opacity=el===meeting?p:Math.min(1,p*1.16);
  if(!stay){el.style.transform='none';continue}
  if(sign){
   el.style.transform='translate3d('+px(sign*stay*W*.12)+','+px(stay*W*.085)+',0) rotate('+sign*stay*12+'deg) scale('+(1-.065*stay)+')'
  }else if(el===meeting){
   el.style.transform=dy(Math.min(140,W*.3)*stay)+' scale('+(1+.3*stay)+')'
  }else{
   el.style.transform=dy(stay*Math.min(vh*.078,72))+' scale('+(1-stay*(el===portrait?.12:.045))+')'
  }
 }
 const q=reduced?1:progress(vh*.90,vh*.36-.33*taleHeight,taleY-top);
 if(q!==reveal.prev){
  words.forEach((w,i)=>w.style.opacity=(.135+.865*smooth((q*(words.length+6)-i)/7)).toFixed(3));reveal.prev=q
 }
 let gp=reduced?1:progress(vh+W*.39,-.43*W,gardenY-top);
 chhatri.style.transform=dy((1-gp)*W*.11);
 bridge.style.transform=dy((1-gp)*W*.038);
 let mp=reduced?1:progress(vh,-W*.56,mandapY-top);
 mandap.style.transformOrigin='50% 17%';mandap.style.transform='scale('+(1+.075*(1-mp))+')';
 let travel=(vh-albumY+top)/(vh+albumHeight);
 slidePosition=W*(.12+clamp(travel)*1.36);
 movePhotos();
}
function movePhotos(){
 if(suspended)return;
 photos.style.transform=reduce.matches?'none':'translate3d(-'+px((slidePosition+autoTravel)%(albumSpan||1))+',0,0)'
}
function update(){
 queued=false;if(!entered)return;
 scrollOffset=Math.max(0,scrollY);
 const atStart=scrollOffset<innerHeight*.65;
 $('#index').hidden=atStart;if(atStart)menu(false);
 if(scrollOffset<H+W*.7)sunrise(reduce.matches?10:(performance.now()-started)/1000);
 reveal();
 if(!raf&&!reduce.matches&&inMotion())raf=requestAnimationFrame(loop)
}
function inMotion(){return scrollOffset<H+25||(scrollOffset+innerHeight>=albumY&&scrollOffset<=albumY+albumHeight)}
function resetScene(){
 raf=0;autoTravel=0;lastTime=0;scrollOffset=0;sky.style.opacity=0;sunrise(0)
}
function loop(ms){
 raf=0;if(!entered)return;
 const t=Math.max(0,(ms-started)/1000),dt=Math.min(50,ms-lastTime);lastTime=ms;
 if(reduce.matches){drawFlag(0);g.clearRect(0,0,W,H);return}
 if(scrollOffset<H+25){
  if(t<5.5)sunrise(t);
  drawFlag(t);g.clearRect(0,0,W,H);
  let u=((t+.07)%12)/4.45;
  if(u<1.22){
   sky.style.opacity=progress(.48,1.14,t);
   for(let i=0;i<15;i++){
    const phase=i*2.399,dist=.5+.48*sin(phase*1.7),v=u*1.35-.19+sin(phase)*.13;
    g.globalAlpha=.59+.38*dist;
    bird(v*W,H*(.54-.28*u+.073*sin(phase*2+t)+.055*cos(phase+1.3*t)+.039*dist),(.22+.32*dist)*W/490,t*1.13+phase)
   }
  }
 }
 if(scrollOffset+innerHeight>=albumY&&scrollOffset<=albumY+albumHeight&&!hover&&!suspended&&!root.classList.contains('modal')){
  autoTravel+=W*dt*.000034;movePhotos()
 }
 if(inMotion())raf=requestAnimationFrame(loop)
}
window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true});
let resizeJob;
function resizeNext(){cancelAnimationFrame(resizeJob);resizeJob=requestAnimationFrame(size)}
window.addEventListener('resize',resizeNext);
new ResizeObserver(resizeNext).observe($('#invite'));
document.fonts.ready.then(resizeNext);
size();resetScene();

function renderSound(){
 let btn=$('#music');playing=!score.paused;btn.setAttribute('aria-pressed',playing);btn.setAttribute('aria-label',playing?'Mute music':'Play Milan – The Wedding Song');btn.title=btn.getAttribute('aria-label')
}
score.onpause=score.onplay=renderSound;
function playMusic(){
 score.volume=.66;
 try{score.play().catch(renderSound)}catch{renderSound()}
}
$('#music').onclick=()=>{if(score.paused)playMusic();else score.pause()};
function start(){
 if(entered)return;
 if($('#invite').hasAttribute('data-wait')){
  $('#invite').removeAttribute('data-wait');
  $$('[data-srcset]').forEach(source=>source.srcset=source.dataset.srcset);
  $$('[data-src]').forEach(img=>img.src=img.dataset.src);
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    entry.target.removeAttribute('data-defer');
    observer.unobserve(entry.target);
   }
  },{rootMargin:'1000px'});
  $$('[data-defer]').forEach(section=>observer.observe(section));
 }
 entered=true;window.scrollTo({top:0,behavior:'instant'});playMusic();root.classList.add('open');
 $('#invite').inert=false;$('#entry').inert=true;$('#tools').hidden=false;
 started=performance.now();size();if(!raf)raf=requestAnimationFrame(loop);
 unlock=setTimeout(()=>{root.classList.remove('closed');scene.focus({preventScroll:true});size()},reduce.matches?1:2650)
}
$('#entry').onclick=start;
$('#replay').onclick=()=>{
 clearTimeout(unlock);entered=false;score.pause();score.currentTime=0;cancelAnimationFrame(raf);
 root.classList.add('closed');root.classList.remove('open');
 $('#tools').hidden=true;$('#invite').inert=true;$('#entry').inert=false;
 window.scrollTo({top:0,behavior:'instant'});$('#enter').focus({preventScroll:true});scrollOffset=0;
 resetScene();
 g.clearRect(0,0,W,H);menu(false)
};
reduce.addEventListener?.('change',()=>{if(entered){cancelAnimationFrame(raf);raf=0;size();if(!raf)raf=requestAnimationFrame(loop)}});






