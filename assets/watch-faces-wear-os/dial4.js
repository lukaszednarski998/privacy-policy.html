const img=()=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=new URL('./dial4-base.webp',import.meta.url)});
const TAU=Math.PI*2;
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function clip(ctx,p){poly(ctx,p);ctx.clip()}
function gearPath(ctx,r,n,root=r*.89){
 ctx.beginPath();for(let i=0;i<n;i++){for(let j=0;j<4;j++){const a=(i+j/4)*TAU/n,rr=j===0||j===3?root:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}}ctx.closePath()
}
function makeGearTexture(base){
 const c=document.createElement('canvas');c.width=c.height=220;const x=c.getContext('2d');const r=108, cx=936,cy=962;
 for(let i=0;i<5;i++){
  x.save();x.translate(110,110);x.rotate(i*TAU/5);x.beginPath();x.moveTo(0,0);x.arc(0,0,r,-1.16,.135);x.closePath();x.clip();x.drawImage(base,-cx,-cy,1254,1254);x.restore()
 }return c
}
function gear(ctx,x,y,r,n,ang,vis,spokes=5){
 ctx.save();clip(ctx,vis);ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.translate(x,y);
 ctx.fillStyle='#24201e';ctx.fillRect(-r,-r,r*2,r*2);ctx.rotate(ang);
 ctx.drawImage(gearTexture,-r,-r,r*2,r*2);ctx.restore()
}
let gearTexture;
// Fixed housings remain stationary; animated toothed sectors move only in
// the machined opening, with separately turning internal pinion and axles.
function bevel(ctx,base,t,x,y,rx,ry,p,visible){
 ctx.save();clip(ctx,visible);ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(rx,ry);ctx.rotate(t+p);ctx.scale(1/rx,1/ry);ctx.translate(-x,-y);ctx.drawImage(base,0,0,1254,1254);ctx.restore()
}
function hubRoll(ctx,t,x,y,w,h,sign){
 ctx.save();ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,5);ctx.clip();
 const g=ctx.createLinearGradient(x,y-h/2,x,y+h/2);g.addColorStop(0,'#514d47');g.addColorStop(.2,'#b6b0a5');g.addColorStop(.45,'#eee8d8');g.addColorStop(.7,'#6a665f');g.addColorStop(1,'#252321');ctx.fillStyle=g;ctx.fillRect(x-w/2,y-h/2,w,h);ctx.lineWidth=2;
 for(let i=0;i<14;i++){const yy=y-h/2+((i*12+sign*t*28)%h+h)%h;ctx.strokeStyle='rgba(16,12,10,.5)';ctx.beginPath();ctx.moveTo(x-w/2,yy);ctx.lineTo(x+w/2,yy+4);ctx.stroke()}ctx.restore()
}
export async function setup(){const base=await img();gearTexture=makeGearTexture(base);return {pivot:[627,610],handStyle:'silver',draw(ctx,t,now){ctx.drawImage(base,0,0,1254,1254);
 // The gears beneath the blue chassis have distinct angular velocities.
 gear(ctx,198,830,53,24,t*2.6,[[133,773],[211,773],[222,823],[262,856],[245,887],[195,866],[156,893],[123,849]],5);
 gear(ctx,315,905,96,39,-t*1.35,[[220,835],[255,848],[324,846],[374,877],[409,926],[391,961],[360,968],[294,995],[240,978],[214,925]],5);
 gear(ctx,406,1008,100,41,t*1.25,[[316,912],[381,927],[447,955],[493,991],[498,1034],[486,1087],[433,1112],[385,1102],[351,1071],[308,1028],[302,965]],5);
 gear(ctx,626,1067,105,43,-t*.96,[[524,971],[558,947],[601,953],[628,1008],[683,998],[704,1030],[735,1066],[701,1138],[630,1164],[553,1142],[522,1090]],6);
 gear(ctx,936,962,110,44,t*1.1,[[848,854],[905,847],[964,840],[1025,895],[1041,965],[1013,1033],[951,1072],[887,1059],[839,1028],[826,958]],5);
 // Keep the purple jewel bearing caps exactly from the original, in front of gears.
 for(const [x,y,r] of [[198,830,18],[315,905,26],[406,1008,24],[626,1067,32],[936,962,31]]){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.drawImage(base,0,0,1254,1254);ctx.restore()}
 // Teeth of the differential follow the ring's axis, while the cage remains fixed.
 bevel(ctx,base,t*2.0,533,743,62,133,0,[[488,621],[549,642],[562,677],[539,716],[531,778],[549,807],[554,843],[509,871],[477,824],[468,726]]);
 bevel(ctx,base,-t*2.0,730,743,62,133,0,[[700,642],[757,620],[789,661],[797,755],[773,831],[740,866],[702,844],[706,815],[729,783],[722,723],[698,677]]);
 hubRoll(ctx,t,626,735,41,85,1);hubRoll(ctx,t,290,731,30,118,-1);hubRoll(ctx,t,960,731,30,118,1);
 ctx.save();ctx.fillStyle='#141617';ctx.fillRect(605,403,46,55);ctx.fillStyle='#f4f3ef';ctx.font='50px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),628,430);ctx.restore()
 }}}
