const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../neural-core.js');
test('boot uses 290 repeatable, finite independent particles',()=>{
 const p=C.makeParticles();assert.equal(p.length,290);assert.deepEqual(p,C.makeParticles());assert.notEqual(p[0].v,p[1].v);
 const a=C.project(p,0,200,100,80),b=C.project(p,2,200,100,80);
 assert.ok(a.every(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.s)&&q.s>0));
 assert.ok(a.every((q,i)=>Math.hypot(q.x-b[i].x,q.y-b[i].y)>0));
});
test('projection starts at the centre when fade is zero',()=>{
 const p=C.project(C.makeParticles(),0,200,100,80,0);assert.ok(p.every(q=>q.x===200&&q.y===100));
});
test('gameplay core uses a smaller reusable particle set',()=>{assert.equal(C.makeParticles(64).length,64);});
