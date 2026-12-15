'use strict';
const E=window.MoniEngine,Core=window.MoniNeuralCore,canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const count=document.querySelector('#count'),dots=document.querySelector('#nodes'),status=document.querySelector('#status'),toast=document.querySelector('#toast'),overlay=document.querySelector('#overlay'),title=document.querySelector('#overlay-title'),detail=document.querySelector('#overlay-text'),resume=document.querySelector('#resume'),pauseBtn=document.querySelector('#pause');
for(let i=0;i<E.signals.length;i++)dots.append(document.createElement('i'));
const sprite=new Image();sprite.src='assets/moni-neuron.webp';
const held=new Set(),touch=new Map();let state=E.create(),paused=false,camera=0,viewW=960,viewH=480,last=0,acc=0,toastUntil=4,lastCount=-1,lastEvent='';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const boot=document.querySelector('#boot'),bootCanvas=document.querySelector('#boot-canvas'),bootCtx=bootCanvas.getContext('2d'),bootStart=document.querySelector('#boot-start');
const introParticles=Core.makeParticles(290),portalParticles=Core.makeParticles(64);
let introActive=true,introTime=null,bootFrame=0;
const gameButtons=[...document.querySelectorAll('.control'),pauseBtn,document.querySelector('#restart')];
function drawBoot(now){
 if(!introActive)return;
 if(introTime===null)introTime=now;
 const t=reduced?2.8:(now-introTime)/1000,r=bootCanvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);
 if(r.width>0&&r.height>0){
 const w=r.width,h=r.height;
 if(bootCanvas.width!==Math.round(w*d)||bootCanvas.height!==Math.round(h*d)){bootCanvas.width=Math.round(w*d);bootCanvas.height=Math.round(h*d);}
 bootCtx.setTransform(d,0,0,d,0,0);bootCtx.fillStyle='#020204';bootCtx.fillRect(0,0,w,h);
 const radius=Math.min(w*.31,h*.29),cx=w/2,cy=h*.34;
 Core.draw(bootCtx,introParticles,t,cx,cy,radius,Math.min(1,.12+t/1.6));
 // A single smooth travelling spark, not a strobe.
 if(!reduced&&t<2.8){const perimeter=2*(w+h);function edge(v){v=((v%perimeter)+perimeter)%perimeter;if(v<w)return[v,3];v-=w;if(v<h)return[w-3,v];v-=h;if(v<w)return[w-v,h-3];return[3,h-(v-w)];}
 bootCtx.save();bootCtx.shadowColor='#ffc04c';bootCtx.shadowBlur=9;bootCtx.lineWidth=1.5;
 for(let i=0;i<42;i++){const a=edge(t*perimeter/1.8-i*3),b=edge(t*perimeter/1.8-i*3-3);bootCtx.strokeStyle='rgba(255,193,78,'+((1-i/42)*Math.min(.7,(2.8-t)*.6))+')';bootCtx.beginPath();bootCtx.moveTo(...a);bootCtx.lineTo(...b);bootCtx.stroke();}bootCtx.restore();}
 }
 if(!reduced)bootFrame=requestAnimationFrame(drawBoot);
}
function beginGame(){
 if(!introActive)return;introActive=false;cancelAnimationFrame(bootFrame);boot.hidden=true;
 for(const button of gameButtons)button.disabled=false;
 release();last=0;acc=0;notify('Recoge las seis señales y alcanza el núcleo.');canvas.focus();
}
bootStart.addEventListener('click',beginGame);canvas.tabIndex=-1;
bootStart.focus({preventScroll:true});bootFrame=requestAnimationFrame(drawBoot);
if(reduced)new ResizeObserver(()=>{if(introActive)drawBoot(performance.now());}).observe(bootCanvas);
const keys={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'jump',w:'jump',W:'jump',' ':'jump'};
function input(){const all=[...held,...touch.values()];return {left:all.includes('left'),right:all.includes('right'),jump:all.includes('jump')};}
function release(){held.clear();touch.clear();for(const b of document.querySelectorAll('.control'))b.classList.remove('active');}
function notify(text){toast.textContent=text;toastUntil=state.time+3;status.textContent=text;}
function hud(){const n=E.count(state);if(n!==lastCount){count.textContent=n;[...dots.children].forEach((el,i)=>el.classList.toggle('on',i<n));lastCount=n;}}
function setPause(value){paused=value;release();pauseBtn.textContent=value?'▶':'Ⅱ';pauseBtn.setAttribute('aria-label',value?'Continuar juego':'Pausar juego');overlay.hidden=!value&&!state.finished;if(value){title.textContent='Pausa';detail.textContent='Tu misión está guardada en esta partida.';resume.textContent='Continuar';resume.focus();}}
function restart(){state=E.create();camera=0;acc=0;last=0;lastCount=-1;lastEvent='';setPause(false);notify('Recoge las seis señales y alcanza el núcleo.');hud();}
function win(){release();overlay.hidden=false;title.textContent='¡Núcleo activado!';detail.textContent='Has conectado las seis neuronas. MONI ha despertado.';resume.textContent='Jugar otra vez';resume.focus();status.textContent=title.textContent;}
pauseBtn.addEventListener('click',()=>{if(!state.finished)setPause(!paused);});document.querySelector('#restart').addEventListener('click',restart);resume.addEventListener('click',()=>{if(state.finished)restart();else {setPause(false);pauseBtn.focus();}});
document.addEventListener('keydown',e=>{if(introActive)return;if(e.key==='p'||e.key==='P'||e.key==='Escape'){if(!e.repeat&&!state.finished)setPause(!paused);return;}const action=keys[e.key];if(!action||paused||state.finished||(e.key===' '&&e.target instanceof HTMLButtonElement))return;e.preventDefault();held.add(action);});
document.addEventListener('keyup',e=>{if(keys[e.key])held.delete(keys[e.key]);});
for(const button of document.querySelectorAll('.control')){
 function clear(e){touch.delete(e.pointerId);if(![...touch.values()].includes(button.dataset.action))button.classList.remove('active');}
 button.addEventListener('pointerdown',e=>{if(paused||state.finished)return;e.preventDefault();button.setPointerCapture(e.pointerId);touch.set(e.pointerId,button.dataset.action);button.classList.add('active');});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,clear);
}
window.addEventListener('blur',()=>{release();if(!introActive&&!state.finished&&!paused)setPause(true);});
document.addEventListener('visibilitychange',()=>{if(!introActive&&document.hidden&&!state.finished&&!paused)setPause(true);});
function size(){const r=canvas.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,2);viewH=480;viewW=Math.max(280,r.width/r.height*viewH);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);}
new ResizeObserver(size).observe(canvas);size();
function circle(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function line(x1,y1,x2,y2,color,width=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function glow(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#0000');circle(x,y,r,g);}
let seed=197;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const stars=Array.from({length:180},()=>({x:random()*2900,y:random()*410,r:random()*1.7+.3}));
const neural=Array.from({length:31},(_,i)=>({x:i*105+random()*70,y:45+random()*240}));
function render(){
 ctx.setTransform(canvas.width/viewW,0,0,canvas.height/viewH,0,0);const bg=ctx.createLinearGradient(0,0,0,480);bg.addColorStop(0,'#171423');bg.addColorStop(.58,'#151326');bg.addColorStop(1,'#080710');ctx.fillStyle=bg;ctx.fillRect(0,0,viewW,480);
 const target=Math.max(0,Math.min(E.WIDTH-viewW,state.p.x-viewW*.3));camera=reduced?target:camera+(target-camera)*.13;
 ctx.save();ctx.translate(-camera*.25,0);
 for(const star of stars)circle(star.x,star.y,star.r,'#8eabd56b');
 for(let i=1;i<neural.length;i++){const a=neural[i-1],b=neural[i];line(a.x,a.y,b.x,b.y,'#b98a473b');glow(b.x,b.y,14,'#d3984149');circle(b.x,b.y,2.4,'#e8c175');}
 ctx.restore();
 ctx.save();ctx.translate(-camera,0);
 for(let i=0;i<E.platforms.length;i++){const p=E.platforms[i];if(p.x+p.w<camera||p.x>camera+viewW)continue;const grad=ctx.createLinearGradient(0,p.y,0,p.y+p.h);grad.addColorStop(0,'#34445c');grad.addColorStop(1,'#141c2c');ctx.fillStyle=grad;ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#d5a45f';ctx.fillRect(p.x,p.y,p.w,3);ctx.fillStyle='#61a9cf';ctx.fillRect(p.x+5,p.y+5,p.w-10,1);for(let x=p.x+22;x<p.x+p.w-5;x+=58){line(x,p.y+10,x+12,p.y+22,'#64789243');circle(x+12,p.y+22,2,'#7596a751');}}
 for(let i=1;i<E.checkpoints.length;i++){const cp=E.checkpoints[i];ctx.strokeStyle=i<=state.checkpoint?'#7ddebc':'#4a6382';ctx.lineWidth=2;ctx.strokeRect(cp.x-6,367,12,23);circle(cp.x,368,4,i<=state.checkpoint?'#7ddebc':'#4a6382');}
 for(let i=0;i<E.signals.length;i++){const n=E.signals[i];if(state.collected[i]){circle(n.x,n.y,5,'#79d7b3');continue;}const bounce=reduced?0:Math.sin(state.time*2.7+i)*4;glow(n.x,n.y+bounce,32,'#ffc35c66');ctx.save();ctx.translate(n.x,n.y+bounce);ctx.rotate(Math.PI/4);ctx.fillStyle='#f8c46a';ctx.fillRect(-9,-9,18,18);ctx.strokeStyle='#ffedbd';ctx.lineWidth=2;ctx.strokeRect(-9,-9,18,18);ctx.restore();circle(n.x,n.y+bounce,3,'#fff7d5');}
 const portal=E.portal,ready=E.count(state)===E.signals.length;
 glow(portal.x,portal.y,66,ready?'#ffcd7788':'#526b9e66');Core.draw(ctx,portalParticles,reduced?2.8:state.time,portal.x,portal.y,31,1,.28+.72*E.count(state)/E.signals.length);ctx.lineWidth=4;ctx.strokeStyle=ready?'#ffd477':'#7a8dbb';ctx.beginPath();ctx.ellipse(portal.x,portal.y,34,48,0,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(portal.x,portal.y,27,39,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle=ready?'#ffe6ac':'#a9b5ce';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('NÚCLEO',portal.x,portal.y-59);
 const p=state.p;glow(p.x+p.w/2,p.y+p.h/2,36,'#ffb74750');
 if(sprite.complete&&sprite.naturalWidth){ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(p.x+p.w/2,p.y+p.h-28);ctx.scale(p.facing,1);ctx.drawImage(sprite,-36,-36,72,72);ctx.restore();}
 else {circle(p.x+p.w/2,p.y+p.h/2,18,'#ffb84d');circle(p.x+10,p.y+16,3,'#211624');circle(p.x+20,p.y+16,3,'#211624');}
 ctx.restore();
 const progress=Math.min(1,(state.p.x+30)/E.WIDTH);ctx.fillStyle='#1d2942';ctx.fillRect(0,0,viewW,3);ctx.fillStyle='#ffc45d';ctx.fillRect(0,0,viewW*progress,3);
 toast.style.opacity=state.time<toastUntil?'1':'0';
}
function frame(now){if(!last)last=now;const elapsed=Math.min(.1,(now-last)/1000);last=now;if(!introActive&&!paused&&!state.finished){acc+=elapsed;while(acc>=E.STEP){E.advance(state,input());acc-=E.STEP;if(state.event==='signal'){hud();notify('¡Conexión neural '+E.count(state)+' de 6!');}else if(state.event==='checkpoint')notify('MONI vuelve al último punto seguro.');else if(state.event==='locked'&&lastEvent!=='locked')notify('Faltan señales; puedes volver a buscarlas.');else if(state.event==='win'){hud();win();break;}lastEvent=state.event;}}if(!introActive)render();requestAnimationFrame(frame);}
hud();requestAnimationFrame(frame);
