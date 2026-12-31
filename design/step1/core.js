// One small simulation. The art files only draw; nothing here knows about colours.
{
 const $=i=>document.getElementById(i),H=document.documentElement,A=window.ART,RATE=.06;
 const s={rain:true,L:true,R:false,level:.55,show:false,run:0},hist=[];let last=0,tick=0,ac;
 const flows=()=>{const i=s.rain?1:0,w=(s.L?1:0)+(s.R?1:0);return{i,w,out:s.level>.002?w:Math.min(w,i)}};
 const words=()=>{const{i,w}=flows(),n=['None','One','Two'];
  if(s.level<=.002&&w>i)return i?'Not enough water!':'No more water!';
  if(s.level>=.998&&i>w)return 'Too full! It spills.';
  return `${n[i]} in, ${n[w].toLowerCase()} out. ${i>w?'Up!':i<w?'Down!':'Same!'}`};
 const note=(f,d=.5,v=.12)=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
 function paint(){
  const{i,w,out}=flows(),on=(c,b)=>H.classList.toggle(c,b),wet=s.level>.002;
  on('rain',s.rain);on('oL',s.L);on('oR',s.R);on('fL',s.L&&(wet||i>0));on('fR',s.R&&(wet||i>0));
  on('thin',!wet&&w>i);on('spill',s.level>=.998&&i>out);
  // happy only when the water is enough, not when it just trickles
  const poor=!wet&&w>i;on('hL',s.L&&wet||s.L&&i>0&&!poor);on('hR',s.R&&wet||s.R&&i>0&&!poor);
  $('bloom').style.transform=H.classList.contains('hR')?A.bloomUp:A.bloomDown;
  for(const k of['L','R'])$('tap'+k).setAttribute('aria-pressed',s[k]);$('tapC').setAttribute('aria-pressed',s.rain)}
 function draw(t){
  const y=A.top+(A.bottom-A.top)*(1-s.level*.94);
  $('water').setAttribute('transform',`translate(0 ${y.toFixed(1)})`);
  $('duck').setAttribute('transform',`translate(${A.duckX} ${(y+4+(s.show?0:Math.sin(t/620)*3)).toFixed(1)}) rotate(${s.show?0:(Math.sin(t/800)*3).toFixed(1)}) scale(.95)`)}
 function line(){const b=A.board,n=60;let d='';hist.slice(-n).forEach((v,k)=>d+=(k?'L':'M')+(b.x+k*b.w/(n-1)).toFixed(1)+' '+(b.y+b.h*(1-v)).toFixed(1));
  $('line').setAttribute('d',d);const v=hist[hist.length-1],k=Math.min(hist.length,n)-1;$('dot').setAttribute('transform',`translate(${b.x+k*b.w/(n-1)} ${b.y+b.h*(1-v)})`)}
 function loop(t){const dt=Math.min(.05,(t-last)/1e3||0);last=t;
  if(!s.show){const{i,out}=flows(),was=s.level;s.level=Math.max(0,Math.min(1,s.level+(i-out)*RATE*dt));
   if((s.level===0||s.level===1)&&was!==s.level||was===0||was===1)paint();
   if(t-tick>200){tick=t;hist.push(s.level);if(hist.length>60)hist.shift();line()}}
  draw(t);requestAnimationFrame(loop)}
 const home=()=>{$('kislap').style.transition='transform .8s ease-in-out';$('kislap').style.transform=`translate(${A.home[0]}px,${A.home[1]}px)`};
 const say=t=>{try{const v=speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(!v)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=v;u.lang=v.lang;u.rate=.8;speechSynthesis.speak(u)}catch{}};
 const clear=()=>{try{speechSynthesis.cancel()}catch{}s.run++;s.show=false;H.classList.remove('show','told');document.querySelectorAll('.trail').forEach(e=>e.classList.remove('on'))};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function fly(id,ms,run){const g=$(id),ps=[...g.querySelectorAll('path')],L=ps[0].getTotalLength(),k=$('kislap');k.style.transition='none';
  ps.forEach(p=>{p.style.strokeDasharray=L;p.style.strokeDashoffset=L});g.classList.add('on');
  return new Promise(done=>{let t0;const f=t=>{if(run!==s.run)return done();t0??=t;const q=Math.min(1,(t-t0)/ms),e=q<.5?2*q*q:1-(2-2*q)**2/2,p=ps[0].getPointAtLength(L*e);
   ps.forEach(x=>x.style.strokeDashoffset=L*(1-e));k.style.transform=`translate(${p.x}px,${p.y-20}px)`;q<1?requestAnimationFrame(f):done()};requestAnimationFrame(f)})}
 async function explain(){if(s.show&&!H.classList.contains('told'))return;clear(); // mashing must not restart it
  const run=s.run;s.show=true;H.classList.add('show');
  const c=H.classList,q=[['t0',c.contains('rain'),523,'drum'],['t1',c.contains('fL'),659,'cara'],['t2',c.contains('fR'),784,'flor']].filter(x=>x[1]);
  for(const[id,,f,hit]of q){await fly(id,1250,run);if(run!==s.run)return;note(f,1.1,.16);const e=$(hit);e.classList.remove('pulse');void e.getBoundingClientRect();e.classList.add('pulse');await wait(260)}
  if(run!==s.run)return;{const{i,w}=flows();$('words').textContent=words();$('pic').innerHTML=WORD.sentence(A.icons,i,w,s.level>=.998&&i>w?'spill':i>w?'up':i<w?'down':'same')}H.classList.add('told');say(words());home();await wait(3800);if(run===s.run){clear();}}
 const act={L(){s.L=!s.L;note(s.L?440:330,.25)},R(){s.R=!s.R;note(s.R?494:370,.25)},C(){s.rain=!s.rain;note(s.rain?587:294,.3)}};
 // Small hands: a finger may slide, press long, tap twice, or rest elsewhere. All of these must count as one tap.
 let quiet=performance.now();
 const press=(id,f)=>{const e=$(id),down=new Map();let last=-1e3;const go=()=>{const n=performance.now();if(n-last<380)return;last=n;f()};
  e.addEventListener('pointerdown',x=>down.set(x.pointerId,[x.clientX,x.clientY]));
  addEventListener('pointerup',x=>{const d=down.get(x.pointerId);if(!d)return;down.delete(x.pointerId);if(Math.hypot(x.clientX-d[0],x.clientY-d[1])<90)go()});
  addEventListener('pointercancel',x=>down.delete(x.pointerId));
  e.addEventListener('click',x=>{if(x.detail===0)go()});
  e.addEventListener('keydown',x=>{if(x.key==='Enter'||x.key===' '){x.preventDefault();go()}})};
 const play=(id,c)=>{const e=$(id);e.classList.remove('hop','wiggle','call');void e.getBoundingClientRect();e.classList.add(c)};
 addEventListener('pointerdown',()=>quiet=performance.now(),true);addEventListener('contextmenu',e=>e.preventDefault());
 for(const k of['L','R','C'])press('tap'+k,()=>{clear();home();act[k]();paint()});
 press('tapK',explain);
 // Poking a friend gets a hop. A thirsty friend also makes the part it needs wiggle.
 const poke=(id,who,f,need)=>press(id,()=>{if(s.show)return;play(who,'hop');note(f,.18,.08);const n=need?.();if(n)play(n,'wiggle')});
 const thirsty=k=>()=>H.classList.contains('h'+k)?null:!s[k]?'wheel'+k:s.rain?null:'cloudIn';
 poke('pokeD','duckIn',880);poke('pokeA','cara',196,thirsty('L'));poke('pokeF','flor',698,thirsty('R'));poke('pokeY','kid',587);
 // After 8 quiet seconds Kislap waves once, then only every 20 seconds.
 setInterval(()=>{if(!s.show&&!document.hidden&&performance.now()-quiet>8000){quiet=performance.now()+12000;play('kbtn','call')}},500);
 $('kislap').style.transform=`translate(${A.home[0]}px,${A.home[1]}px)`;
 for(let i=0;i<14;i++)hist.push(s.level);
 paint();line();requestAnimationFrame(loop);
 if(window.name!=='embed'){H.classList.add('full');const b=$('plan');let h; // grown-ups hold it, so a stray tap never leaves
  b.addEventListener('pointerdown',()=>{b.classList.add('held');h=setTimeout(()=>location.href='index.html',2000)});for(const x of['pointerup','pointerleave','pointercancel'])b.addEventListener(x,()=>{clearTimeout(h);b.classList.remove('held')});
  b.addEventListener('keydown',x=>{if(x.key==='Enter')location.href='index.html'})}
 window.DEMO={s,paint,explain}; // used by the screenshot checks
}
