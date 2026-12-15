/* Original deterministic, dependency-free platform simulation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MoniEngine=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const WIDTH=2580,HEIGHT=480,STEP=1/60,SPEED=240,GRAVITY=1300,JUMP=520;
const platforms=[
{x:0,y:390,w:420,h:100},{x:475,y:390,w:365,h:100},{x:900,y:390,w:365,h:100},{x:1325,y:390,w:395,h:100},{x:1780,y:390,w:385,h:100},{x:2225,y:390,w:355,h:100},
{x:218,y:315,w:128,h:16},{x:565,y:315,w:150,h:16},{x:990,y:315,w:155,h:16},{x:1450,y:315,w:150,h:16},{x:1870,y:315,w:150,h:16}
];
const signals=[{x:285,y:278},{x:640,y:278},{x:1065,y:278},{x:1525,y:278},{x:1945,y:278},{x:2370,y:345}];
const checkpoints=[{x:70,y:350},{x:505,y:350},{x:930,y:350},{x:1355,y:350},{x:1810,y:350},{x:2255,y:350}];
const portal={x:2485,y:335,r:42};
function create(){return {p:{x:70,y:350,w:30,h:40,vx:0,vy:0,grounded:true,facing:1},collected:signals.map(()=>false),checkpoint:0,time:0,finished:false,falls:0,jumpWasDown:false,event:''};}
function count(s){return s.collected.filter(Boolean).length;}
function respawn(s){Object.assign(s.p,checkpoints[s.checkpoint],{vx:0,vy:0,grounded:true});s.falls++;s.event='checkpoint';}
function advance(s,input={},dt=STEP){
 if(s.finished)return s; dt=Math.max(0,Math.min(dt,STEP));if(!dt)return s;
 s.event='';s.time+=dt;const p=s.p,dir=Number(Boolean(input.right))-Number(Boolean(input.left));
 p.vx=dir*SPEED;if(dir)p.facing=dir;
 if(input.jump&&!s.jumpWasDown&&p.grounded){p.vy=-JUMP;p.grounded=false;}
 s.jumpWasDown=Boolean(input.jump);
 p.x=Math.max(0,Math.min(WIDTH-p.w,p.x+p.vx*dt));
 const oldBottom=p.y+p.h;p.vy+=GRAVITY*dt;p.y+=p.vy*dt;p.grounded=false;
 if(p.vy>=0)for(const platform of platforms){
 if(p.x+p.w>platform.x&&p.x<platform.x+platform.w&&oldBottom<=platform.y+0.001&&p.y+p.h>=platform.y){p.y=platform.y-p.h;p.vy=0;p.grounded=true;break;}
 }
 if(p.y>HEIGHT+70){respawn(s);return s;}
 if(p.grounded)for(let i=s.checkpoint+1;i<checkpoints.length;i++){if(p.x>=checkpoints[i].x&&p.y+p.h<=391)s.checkpoint=i;}
 for(let i=0;i<signals.length;i++){const n=signals[i];if(!s.collected[i]&&Math.hypot(p.x+p.w/2-n.x,p.y+p.h/2-n.y)<39){s.collected[i]=true;s.event='signal';}}
 if(Math.hypot(p.x+p.w/2-portal.x,p.y+p.h/2-portal.y)<portal.r){
 if(count(s)===signals.length){s.finished=true;s.event='win';}else s.event='locked';
 }
 return s;
}
return {WIDTH,HEIGHT,STEP,platforms,signals,portal,checkpoints,create,count,advance};
});
