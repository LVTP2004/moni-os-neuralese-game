const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine.js');
function ticks(s,input,n){for(let i=0;i<n;i++)E.advance(s,input);return s;}
test('initial state and bounded movement',()=>{const s=E.create();assert.equal(E.count(s),0);ticks(s,{left:true},60);assert.equal(s.p.x,0);assert.equal(s.p.grounded,true);});
test('jump lands and cannot repeat while held',()=>{const s=E.create();ticks(s,{jump:true},12);assert.ok(s.p.y<300);ticks(s,{jump:true},90);assert.equal(s.p.y,350);assert.equal(s.p.grounded,true);});
test('six signals are reachable with jumps and gate requires all six',()=>{const s=E.create();for(const n of E.signals){s.p.x=n.x-15;s.p.y=350;s.p.vy=0;s.p.grounded=true;s.jumpWasDown=false;ticks(s,{jump:true},24);}assert.equal(E.count(s),6);s.p.x=E.portal.x-15;s.p.y=350;s.p.grounded=true;E.advance(s);assert.equal(s.finished,true);const locked=E.create();locked.p.x=E.portal.x-15;E.advance(locked);assert.equal(locked.finished,false);assert.equal(locked.event,'locked');});
test('checkpoint recovery keeps collected signals',()=>{const s=E.create();s.collected[0]=true;s.checkpoint=1;s.p.y=600;E.advance(s);assert.equal(s.p.x,E.checkpoints[1].x);assert.equal(E.count(s),1);assert.equal(s.falls,1);assert.equal(s.event,'checkpoint');});
test('a normal running jump crosses each gap',()=>{for(const p of E.platforms.slice(0,5)){const s=E.create();s.p.x=p.x+p.w-40;ticks(s,{right:true,jump:true},48);assert.ok(s.p.x>p.x+p.w+60);assert.ok(s.p.y<=350);assert.equal(s.falls,0);}});
test('complete level from start using only movement and jump inputs',()=>{
 const s=E.create();
 function moveTo(x){const dir=x>s.p.x?'right':'left';const frames=Math.round(Math.abs(x-s.p.x)/(240/60));ticks(s,{[dir]:true},frames);}
 for(let i=0;i<5;i++){
   moveTo(E.signals[i].x-15);ticks(s,{jump:true},55);ticks(s,{},1);
   assert.equal(E.count(s),i+1);
   moveTo(E.platforms[i].x+E.platforms[i].w-36);ticks(s,{},35);assert.equal(s.p.grounded,true);
   ticks(s,{right:true,jump:true},48);ticks(s,{},1);assert.equal(s.falls,0);
 }
 moveTo(E.signals[5].x-15);assert.equal(E.count(s),6);moveTo(E.portal.x-15);assert.equal(s.finished,true);
});
