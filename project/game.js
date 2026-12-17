// STARFALL v2 — dodge rocks & comets, catch stars, grab power-ups, survive. Pure JS + Canvas, no engine.
// Controls: mouse / touch drag, or ← → keys.  A = AUTOPILOT bot.  M = mute.  Tap / Space = start & retry.   ?seed=123 = repeatable run
const SEED=+new URLSearchParams(location.search).get('seed')||99;
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),W=390,H=844,SHIP_Y=716;
let seed=SEED;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;            // gameplay RNG
let bseed=7;const brnd=()=>(bseed=(bseed*16807)%2147483647)/2147483647;          // cosmetic RNG (never changes gameplay)
const S={state:'title',x:W/2,tx:W/2,vx:0,score:0,best:0,combo:0,comboT:0,lives:3,level:1,t:0,over:false,overT:0,auto:false,inv:0,shake:0,flash:0,hit:0,slow:0,shield:0,magnet:0,
 banner:0,bannerTxt:'',newBest:false,time:0,step:0,events:[],stars:[],rocks:[],comets:[],pups:[],parts:[],pops:[],rings:[],trail:[],bg:[],neb:[],mute:false};
try{S.best=+localStorage.getItem('starfall-best')||0}catch(e){}
const PUP={shield:{i:'🛡️',c:'#38bdf8',n:420},magnet:{i:'🧲',c:'#f472b6',n:480},slow:{i:'⏳',c:'#fbbf24',n:300}};
function log(type){S.events.push({step:S.step,type})}
function initBg(){bseed=7;S.bg=[];S.neb=[];for(let i=0;i<110;i++){const z=[.35,.7,1.2][i%3];S.bg.push({x:brnd()*W,y:brnd()*H,z,s:.6+z*.9})}
 for(let i=0;i<5;i++)S.neb.push({x:brnd()*W,y:brnd()*H,r:150+brnd()*130,h:[265,300,215,330,240][i],v:.15+brnd()*.2})}
function reset(){seed=SEED;initBg();Object.assign(S,{state:'play',x:W/2,tx:W/2,vx:0,score:0,combo:0,comboT:0,lives:3,level:1,t:0,over:false,overT:0,inv:0,shake:0,flash:0,hit:0,slow:0,shield:0,magnet:0,
  banner:0,newBest:false,time:0,step:0,events:[],stars:[],rocks:[],comets:[],pups:[],parts:[],pops:[],rings:[],trail:[]});
 for(let i=0;i<7;i++)S.stars.push({x:30+rnd()*(W-60),y:80+rnd()*540,v:speed()*.85,ph:rnd()*6});          // the field is alive on frame 1
 for(let i=0;i<4;i++)S.rocks.push(mkRock(-20+rnd()*340))}
function mkRock(y){const r=20+rnd()*18;return{x:34+rnd()*(W-68),y,r,rot:rnd()*6,vr:(rnd()-.5)*.08,v:speed()*(.9+rnd()*.5),sh:Array.from({length:10},()=>.8+brnd()*.3),cr:[brnd(),brnd()]}}
function speed(){return 2.5+S.t*.0014+S.level*.3}
function burst(x,y,c,n,sp=4){for(let i=0;i<n;i++){const a=brnd()*6.283,v=1+brnd()*sp;S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c,s:1.5+brnd()*2.5})}}
function pop(x,y,txt,c){S.pops.push({x,y,txt,c,l:1})}
// ---- the autopilot ("AI"): scores every x-position by danger vs reward ----
function autopilot(){
 let best=S.x,bs=-1e9;
 for(let x=28;x<=W-28;x+=6){
  let sc=-Math.abs(x-S.x)*.012;
  for(const r of S.rocks){const dy=SHIP_Y-r.y;if(dy>-34&&dy<280&&Math.abs(x-r.x)<r.r*.82+22+dy*.025*speed())sc-=(320-dy)*3}
  for(const c of S.comets)if(Math.abs(x-c.x)<36&&(c.warn>0||SHIP_Y-c.y>-30))sc-=900;
  for(const s of S.stars){const dy=SHIP_Y-s.y;if(dy>0&&dy<320)sc+=(320-dy)/(30+Math.abs(x-s.x))*1.4}
  for(const p of S.pups){const dy=SHIP_Y-p.y;if(dy>0&&dy<360)sc+=(360-dy)/(25+Math.abs(x-p.x))*2.6}
  if(sc>bs){bs=sc;best=x}}
 S.tx=best;
}
function onHit(o){
 o.hit=1;
 if(S.shield>0){S.shield=0;S.inv=45;S.shake=9;S.rings.push({x:S.x,y:SHIP_Y,r:20,l:1,c:'#38bdf8'});burst(S.x,SHIP_Y,'#38bdf8',22);log('shield');return}
 S.lives--;S.combo=0;S.comboT=0;S.inv=90;S.hit=6;S.shake=18;S.flash=.6;burst(S.x,SHIP_Y,'#ff3b4e',30,6);log('hit');
 if(S.lives<=0){S.over=true;S.overT=0;S.newBest=S.score>S.best;S.best=Math.max(S.best,S.score);try{localStorage.setItem('starfall-best',S.best)}catch(e){}burst(S.x,SHIP_Y,'#ffffff',70,7);log('over')}
}
function step(){
 S.step++;S.time++;
 for(const b of S.bg){b.y+=b.z*(S.state==='play'?1+S.level*.12:.5)*1.4;if(b.y>H){b.y=-4;b.x=brnd()*W}}
 for(const n of S.neb){n.y+=n.v;if(n.y>H+n.r)n.y=-n.r}
 if(S.state==='title')return;
 for(const p of S.parts){p.x+=p.vx;p.y+=p.vy;p.vx*=.98;p.vy*=.98;p.l-=.028}S.parts=S.parts.filter(p=>p.l>0);
 for(const p of S.pops){p.y-=1.1;p.l-=.02}S.pops=S.pops.filter(p=>p.l>0);
 for(const r of S.rings){r.r+=3.2;r.l-=.045}S.rings=S.rings.filter(r=>r.l>0);
 S.flash*=.9;if(S.shake>0)S.shake--;
 if(S.over){S.overT++;return}
 if(S.hit>0){S.hit--;return}                                  // hit-stop: the game freezes for a beat
 const d=S.slow>0?.45:1;if(S.slow>0)S.slow--;
 S.t++;const lv=1+Math.floor(S.t/480);if(lv>S.level){S.level=lv;S.banner=110;S.bannerTxt='LEVEL '+lv;S.flash=.45;log('level')}
 if(S.auto)autopilot();
 const mv=Math.max(-9,Math.min(9,(S.tx-S.x)*.35));S.x+=mv;S.vx+=(mv-S.vx)*.3;
 S.trail.push({x:S.x,y:SHIP_Y+18,l:1});if(S.trail.length>14)S.trail.shift();
 if(rnd()<(.02+S.t*.00004)*d)S.rocks.push(mkRock(-40));
 if(rnd()<.05*d)S.stars.push({x:30+rnd()*(W-60),y:-20,v:speed()*.85,ph:rnd()*6});
 if(S.level>=2&&rnd()<.0045*d)S.comets.push({x:34+rnd()*(W-68),y:-70,warn:58,v:speed()*2.8});
 if(rnd()<.0014*d){const k=['shield','magnet','slow'][Math.floor(rnd()*3)];S.pups.push({x:40+rnd()*(W-80),y:-30,v:speed()*.8,k,ph:0})}
 for(const r of S.rocks){r.y+=r.v*d;r.rot+=r.vr*d;if(S.inv<=0&&!r.hit&&Math.hypot(r.x-S.x,r.y-SHIP_Y)<r.r*.82+13)onHit(r)}
 for(const c of S.comets){if(c.warn>0)c.warn-=d;else c.y+=c.v*d;if(S.inv<=0&&!c.hit&&c.warn<=0&&Math.abs(c.x-S.x)<17&&Math.abs(c.y-SHIP_Y)<34)onHit(c)}
 for(const s of S.stars){if(S.magnet>0){const dx=S.x-s.x,dy=SHIP_Y-s.y,m=Math.hypot(dx,dy);if(m<200){s.x+=dx/m*6*d;s.y+=dy/m*6*d}}
  s.y+=s.v*d;s.ph+=.15;if(Math.hypot(s.x-S.x,s.y-SHIP_Y)<32){s.got=1;S.combo++;S.comboT=180;const pts=10*Math.min(S.combo,10);S.score+=pts;burst(s.x,s.y,'#67e8f9',12);S.rings.push({x:s.x,y:s.y,r:8,l:.8,c:'#67e8f9'});pop(s.x,s.y-10,'+'+pts,S.combo>=5?'#ff7b8a':'#67e8f9');log('star')}}
 for(const p of S.pups){p.y+=p.v*d;p.ph+=.1;if(Math.hypot(p.x-S.x,p.y-SHIP_Y)<36){p.got=1;S[p.k]=PUP[p.k].n;burst(p.x,p.y,PUP[p.k].c,24);S.rings.push({x:S.x,y:SHIP_Y,r:10,l:1,c:PUP[p.k].c});pop(p.x,p.y-14,p.k.toUpperCase()+'!',PUP[p.k].c);log('pup:'+p.k)}}
 S.rocks=S.rocks.filter(r=>!r.hit&&r.y<H+60);S.comets=S.comets.filter(c=>!c.hit&&c.y<H+80);S.stars=S.stars.filter(s=>!s.got&&s.y<H+30);S.pups=S.pups.filter(p=>!p.got&&p.y<H+40);
 if(S.comboT>0&&--S.comboT===0)S.combo=0;
 if(S.inv>0)S.inv--;if(S.shield>0)S.shield--;if(S.magnet>0)S.magnet--;if(S.banner>0)S.banner--;
}
// ---------------- drawing ----------------
const RR=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r)};
function txt(t,x,y,font,col,al='left',glow){ctx.font=font;ctx.textAlign=al;ctx.fillStyle=col;if(glow){ctx.shadowColor=glow;ctx.shadowBlur=14}ctx.fillText(t,x,y);ctx.shadowBlur=0}
function drawRock(r){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.rot);ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,k=r.sh[i];ctx[i?'lineTo':'moveTo'](Math.cos(a)*r.r*k,Math.sin(a)*r.r*k)}ctx.closePath();
 const g=ctx.createRadialGradient(-r.r*.3,-r.r*.3,2,0,0,r.r*1.1);g.addColorStop(0,'#5a2236');g.addColorStop(1,'#1c0713');ctx.fillStyle=g;ctx.shadowColor='#ff3b4e';ctx.shadowBlur=18;ctx.fill();
 ctx.shadowBlur=0;ctx.strokeStyle='#ff4d63';ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle='rgba(0,0,0,.35)';
 ctx.beginPath();ctx.arc(r.r*(r.cr[0]-.5)*.9,r.r*(r.cr[1]-.5)*.9,r.r*.2,0,7);ctx.fill();ctx.beginPath();ctx.arc(-r.r*.25,r.r*.3,r.r*.12,0,7);ctx.fill();ctx.restore()}
function drawShip(){const x=S.x,y=SHIP_Y,tilt=S.vx*.03;ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
 const fl=10+Math.sin(S.time*.9)*4+Math.abs(S.vx);ctx.fillStyle='#38bdf8';ctx.shadowColor='#38bdf8';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(-6,18);ctx.lineTo(0,18+fl+8);ctx.lineTo(6,18);ctx.fill();
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(-3,18);ctx.lineTo(0,18+fl*.6);ctx.lineTo(3,18);ctx.fill();
 ctx.shadowColor='#a78bfa';ctx.shadowBlur=22;ctx.fillStyle='#e9e3ff';ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(10,-4);ctx.lineTo(24,22);ctx.lineTo(8,15);ctx.lineTo(0,22);ctx.lineTo(-8,15);ctx.lineTo(-24,22);ctx.lineTo(-10,-4);ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.fillStyle='#7c3aed';ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(5,6);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.ellipse(0,-4,3.2,6,0,0,7);ctx.fill();
 if(S.shield>0){const a=S.shield<90&&Math.floor(S.shield/6)%2?.25:.9;ctx.strokeStyle=`rgba(56,189,248,${a})`;ctx.lineWidth=3;ctx.shadowColor='#38bdf8';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(0,0,38,0,7);ctx.stroke();ctx.fillStyle=`rgba(56,189,248,${a*.12})`;ctx.fill()}
 if(S.magnet>0){ctx.strokeStyle='rgba(244,114,182,.35)';ctx.lineWidth=2;ctx.setLineDash([6,8]);ctx.lineDashOffset=-S.time;ctx.beginPath();ctx.arc(0,0,120+Math.sin(S.time*.1)*6,0,7);ctx.stroke();ctx.setLineDash([])}
 ctx.restore()}
function draw(){
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 const sx=S.shake>0?Math.sin(S.time*7.7)*S.shake*.55:0,sy=S.shake>0?Math.cos(S.time*9.1)*S.shake*.4:0;ctx.translate(sx,sy);
 const bgG=ctx.createLinearGradient(0,0,0,H);bgG.addColorStop(0,'#0c0626');bgG.addColorStop(.6,'#150a36');bgG.addColorStop(1,'#07030f');ctx.fillStyle=bgG;ctx.fillRect(-30,-30,W+60,H+60);
 for(const n of S.neb){const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,n.r);g.addColorStop(0,`hsla(${n.h},80%,55%,.16)`);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(n.x-n.r,n.y-n.r,n.r*2,n.r*2)}
 ctx.fillStyle='#fff';for(const b of S.bg){ctx.globalAlpha=.2+b.z*.35;const len=S.state==='play'&&S.level>=3?b.s*(1+b.z*4):b.s;ctx.fillRect(b.x,b.y,b.s*.9,len)}ctx.globalAlpha=1;
 if(S.state!=='title'){
  for(const c of S.comets){if(c.warn>0){const a=.5+.5*Math.sin(S.time*.6);ctx.fillStyle=`rgba(255,59,78,${.12+.1*a})`;ctx.fillRect(c.x-22,0,44,H);txt('⚠',c.x,64+0,'800 30px sans-serif',`rgba(255,${120+a*100|0},90,1)`,'center','#ff3b4e')}
   else{const g=ctx.createLinearGradient(0,c.y-170,0,c.y);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(255,120,60,.95)');ctx.fillStyle=g;ctx.fillRect(c.x-9,c.y-170,18,170);ctx.shadowColor='#ff7b3b';ctx.shadowBlur=24;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(c.x,c.y,12,0,7);ctx.fill();ctx.shadowBlur=0}}
  for(const s of S.stars){ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.ph);ctx.shadowColor='#22d3ee';ctx.shadowBlur=20;ctx.fillStyle='#67e8f9';ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,k=i%2?6:15;ctx[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,3.2,0,7);ctx.fill();ctx.restore()}
  for(const r of S.rocks)drawRock(r);
  for(const p of S.pups){const P=PUP[p.k],b=Math.sin(p.ph)*3;ctx.save();ctx.translate(p.x,p.y+b);ctx.shadowColor=P.c;ctx.shadowBlur=24;ctx.fillStyle='rgba(10,8,30,.85)';ctx.strokeStyle=P.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.font='24px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(P.i,0,2);ctx.restore()}
  ctx.textBaseline='alphabetic';
  S.trail.forEach((t,i)=>{ctx.globalAlpha=i/S.trail.length*.35;ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.arc(t.x,t.y+ (S.trail.length-i)*4,5*i/S.trail.length+1,0,7);ctx.fill()});ctx.globalAlpha=1;
  if(!S.over&&!(S.inv>0&&Math.floor(S.inv/4)%2&&!S.shield))drawShip();
  for(const r of S.rings){ctx.globalAlpha=Math.max(0,r.l);ctx.strokeStyle=r.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.stroke()}ctx.globalAlpha=1;
  for(const p of S.parts){ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,p.s,p.s)}ctx.globalAlpha=1;
  for(const p of S.pops){ctx.globalAlpha=Math.min(1,p.l*2);txt(p.txt,p.x,p.y,'900 20px Inter,sans-serif',p.c,'center',p.c)}ctx.globalAlpha=1;
  // HUD (shifted down so it clears phone notches)
  ctx.save();ctx.translate(0,24);
  txt(String(S.score).padStart(5,'0'),20,54,'900 38px Inter,sans-serif','#fff');txt('BEST '+Math.max(S.best,S.score),20,74,'700 12px Inter,sans-serif','#8f89b8');
  ctx.fillStyle='rgba(124,58,237,.35)';RR(W/2-48,30,96,26,13);ctx.fill();txt('LEVEL '+S.level,W/2,48,'800 14px Inter,sans-serif','#e9e3ff','center');
  ctx.fillStyle='rgba(255,255,255,.15)';RR(W/2-48,62,96,5,3);ctx.fill();ctx.fillStyle='#a78bfa';RR(W/2-48,62,96*((S.t%480)/480),5,3);ctx.fill();
  for(let i=0;i<3;i++)txt('♥',W-24-i*28,52,'30px sans-serif',i<S.lives?'#ff3b4e':'#2a1d3f','right',i<S.lives?'#ff3b4e':null);
  if(S.combo>=2){const hot=S.combo>=5;txt('COMBO x'+Math.min(S.combo,10),W/2,108,'900 24px Inter,sans-serif',hot?'#ff5a6e':'#67e8f9','center',hot?'#ff3b4e':'#22d3ee');ctx.fillStyle='rgba(255,255,255,.15)';RR(W/2-60,116,120,5,3);ctx.fill();ctx.fillStyle=hot?'#ff5a6e':'#67e8f9';RR(W/2-60,116,120*(S.comboT/180),5,3);ctx.fill()}
  ctx.restore();
  let py=H-52;for(const k of['shield','magnet','slow']){const v=k==='slow'?S.slow:S[k];if(v>0){const P=PUP[k];ctx.fillStyle='rgba(10,8,30,.8)';RR(16,py-18,110,26,13);ctx.fill();ctx.font='15px sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(P.i,24,py);ctx.fillStyle='rgba(255,255,255,.15)';RR(48,py-8,68,6,3);ctx.fill();ctx.fillStyle=P.c;RR(48,py-8,68*v/P.n,6,3);ctx.fill();py-=32}}
  if(S.auto&&!S.over)txt('🤖 AUTOPILOT',W-18,H-30,'800 12px Inter,sans-serif','#67e8f9','right');
  if(S.banner>0){const u=Math.min(1,S.banner/25,(110-S.banner)/12);ctx.globalAlpha=u;txt(S.bannerTxt,W/2,H*.4,'900 58px Inter,sans-serif','#fff','center','#a78bfa');txt('FASTER · HARDER',W/2,H*.4+34,'700 15px Inter,sans-serif','#c4b5fd','center');ctx.globalAlpha=1}
  if(S.slow>0){ctx.fillStyle='rgba(251,191,36,.07)';ctx.fillRect(0,0,W,H)}
 }
 const vg=ctx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);vg.addColorStop(0,'transparent');vg.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=vg;ctx.fillRect(-30,-30,W+60,H+60);
 if(S.flash>.02){ctx.fillStyle=`rgba(255,${S.lives<3?80:255},${S.lives<3?90:255},${S.flash*.5})`;ctx.fillRect(-30,-30,W+60,H+60)}
 if(S.state==='title'){
  ctx.fillStyle='rgba(5,3,12,.45)';ctx.fillRect(0,0,W,H);const bob=Math.sin(S.time*.05)*8;
  ctx.save();ctx.translate(W/2,430+bob);ctx.scale(2.2,2.2);ctx.shadowColor='#a78bfa';ctx.shadowBlur=22;ctx.fillStyle='#e9e3ff';ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(10,-4);ctx.lineTo(24,22);ctx.lineTo(8,15);ctx.lineTo(0,22);ctx.lineTo(-8,15);ctx.lineTo(-24,22);ctx.lineTo(-10,-4);ctx.closePath();ctx.fill();ctx.restore();
  txt('STARFALL',W/2,236,'900 62px Inter,sans-serif','#fff','center','#7c3aed');txt('DODGE · COLLECT · SURVIVE',W/2,268,'700 14px Inter,sans-serif','#67e8f9','center');
  ctx.globalAlpha=.6+.4*Math.sin(S.time*.1);ctx.fillStyle='rgba(124,58,237,.9)';RR(85,590,220,60,30);ctx.fill();txt('TAP TO PLAY',W/2,628,'800 20px Inter,sans-serif','#fff','center');ctx.globalAlpha=1;
  txt('BEST '+S.best,W/2,700,'800 16px Inter,sans-serif','#c4b5fd','center');txt('A = 🤖 AUTOPILOT   ·   M = SOUND',W/2,740,'600 12px Inter,sans-serif','#8f89b8','center')}
 if(S.over){const u=Math.min(1,S.overT/20),cnt=Math.min(S.score,Math.floor(S.score*Math.min(1,S.overT/50)));ctx.fillStyle=`rgba(5,3,12,${.8*u})`;ctx.fillRect(-30,-30,W+60,H+60);ctx.globalAlpha=u;
  txt('GAME OVER',W/2,300,'900 50px Inter,sans-serif','#ff3b4e','center','#ff3b4e');txt(String(cnt),W/2,410,'900 84px Inter,sans-serif','#fff','center');txt('YOUR SCORE',W/2,438,'700 14px Inter,sans-serif','#8f89b8','center');
  if(S.newBest)txt('★ NEW BEST ★',W/2,480,'900 22px Inter,sans-serif','#fbbf24','center','#f59e0b');else txt('BEST '+S.best,W/2,480,'700 16px Inter,sans-serif','#c4b5fd','center');
  txt('CAN YOU BEAT IT?',W/2,530,'800 20px Inter,sans-serif','#67e8f9','center');ctx.fillStyle='rgba(124,58,237,.95)';RR(95,575,200,58,29);ctx.fill();txt('TAP TO RETRY',W/2,611,'800 18px Inter,sans-serif','#fff','center');ctx.globalAlpha=1}
 ctx.restore();
}
// ---------------- sound (live play only; the reel has its own soundtrack) ----------------
let AC=null;function sfx(kind){if(S.mute||window.__manual)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);const t=AC.currentTime;
 const P={star:[880,1320,.12,'sine',.15],hit:[160,50,.35,'sawtooth',.25],pup:[520,1040,.25,'triangle',.2],level:[440,880,.4,'square',.12],over:[300,40,.9,'sawtooth',.25]}[kind];o.type=P[3];o.frequency.setValueAtTime(P[0],t);o.frequency.exponentialRampToValueAtTime(P[1],t+P[2]);g.gain.setValueAtTime(P[4],t);g.gain.exponentialRampToValueAtTime(.001,t+P[2]);o.start(t);o.stop(t+P[2])}catch(e){}}
const _log=log;log=function(type){_log(type);sfx(type.startsWith('pup')?'pup':type==='shield'?'pup':type)};
// ---------------- input ----------------
function setX(cx){const r=cv.getBoundingClientRect();S.tx=Math.max(24,Math.min(W-24,(cx-r.left)*W/r.width));S.auto=false}
function startOrRetry(){if(S.state==='title'||S.over){const a=S.auto;reset();S.auto=a;S.state='play'}}
cv.addEventListener('pointermove',e=>setX(e.clientX));cv.addEventListener('pointerdown',e=>{if(S.state==='title'||S.over){startOrRetry();return}setX(e.clientX)});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){S.tx=Math.max(24,S.tx-70);S.auto=false}if(e.key==='ArrowRight'){S.tx=Math.min(W-24,S.tx+70);S.auto=false}
 if(e.key==='a'||e.key==='A'){S.auto=!S.auto;if(S.state==='title')startOrRetry()}if(e.key==='m'||e.key==='M')S.mute=!S.mute;if(e.key===' '||e.key==='Enter')startOrRetry()});
let last=performance.now(),acc=0;(function loop(n){if(!window.__manual){acc+=Math.min(50,n-last);while(acc>=16.667){step();acc-=16.667}draw()}last=n;requestAnimationFrame(loop)})(last);
reset();S.state='title';
window.G={step,draw,S,reset,manual:()=>window.__manual=true};
