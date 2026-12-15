/* Adapted from the MONI OS Neuralese boot animation (2026-12-11).
   Original golden 290-particle identity, reusable at different scales. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MoniNeuralCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function makeParticles(n=290){
 let seed=341;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
 return Array.from({length:n},(_,i)=>{const z=1-2*(i+.5)/n,a=i*2.399963,xy=Math.sqrt(1-z*z);return {x:xy*Math.cos(a),y:xy*Math.sin(a),z,p:rnd()*6.28,q:rnd()*6.28,v:.3+rnd()*2.2,u:.3+rnd()*1.8,m:.04+rnd()*.25,s:.45+rnd()*1.15};});
}
function project(particles,t,cx,cy,r,fade=1){
 const a=t*.16,co=Math.cos(a),si=Math.sin(a);
 return particles.map(o=>{const x=o.x+Math.sin(t*o.v+o.p)*o.m,y=o.y+Math.cos(t*o.u+o.q)*o.m,z=o.z+Math.sin(t*(o.u+o.v)*.7+o.q)*o.m,X=x*co+z*si,Z=z*co-x*si,s=2.8/(3.5-Z);return {x:cx+X*r*s*fade,y:cy+y*r*s*fade,z:Z,s,o};});
}
function draw(ctx,particles,t,cx,cy,r,fade=1,energy=1){
 ctx.save();const p=project(particles,t,cx,cy,r,fade);
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.65);glow.addColorStop(0,'rgba(200,143,45,'+(.18*energy)+')');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(cx-r*1.65,cy-r*1.65,r*3.3,r*3.3);
 const reach=r*.23,reach2=reach*reach;ctx.lineWidth=Math.max(.35,r*.003);
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
  const a=p[i],b=p[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
  if(d2<reach2&&d2>1&&Math.abs(a.z-b.z)<.38){ctx.strokeStyle='rgba(236,177,73,'+(fade*.34*energy*(1-Math.sqrt(d2)/reach))+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
 }
 ctx.globalCompositeOperation='lighter';ctx.shadowColor='#d6a144';ctx.shadowBlur=Math.max(2,r*.035);
 for(const a of p){const alpha=(.3+.6*(.5+.5*Math.sin(t*a.o.v+a.o.p)))*fade*energy;ctx.fillStyle='rgba(255,204,107,'+alpha+')';ctx.beginPath();ctx.arc(a.x,a.y,Math.max(.45,a.o.s*a.s*r/120),0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
return {makeParticles,project,draw};
});
