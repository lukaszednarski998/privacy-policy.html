const TAU=Math.PI*2;
const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href;});
function poly(ctx,p){ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}
function gold(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#614006');g.addColorStop(.24,'#ad761c');g.addColorStop(.45,'#f8e6ab');g.addColorStop(.52,'#fff6d8');g.addColorStop(.56,'#9b6822');g.addColorStop(.82,'#e7bb55');g.addColorStop(1,'#674409');return g}
function hand(ctx,x,y,theta,len,w,kind){
 ctx.save();ctx.translate(x,y);ctx.rotate(theta);
 ctx.shadowColor='rgba(67,34,10,.48)';ctx.shadowBlur=6;ctx.shadowOffsetX=4;ctx.shadowOffsetY=3;
 const outline=kind==='hour'?[[0,-len],[-w,-len*.53],[-w*.47,-len*.2],[-w*.23,5],[w*.23,5],[w*.48,-len*.2],[w,-len*.53]]:[[0,-len],[-w,-len*.24],[-w*.43,5],[w*.43,5],[w,-len*.24]];
 poly(ctx,outline);ctx.fillStyle=gold(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#b88b43';ctx.lineWidth=1.5;ctx.stroke();
 ctx.beginPath();ctx.moveTo(0,-len+5);ctx.lineTo(0,0);ctx.strokeStyle='#f7e9ae';ctx.lineWidth=1.2;ctx.stroke();
 ctx.restore();
}
const diamonds=[[628,118],[875,183],[1067,366],[1142,607],[1095,865],[879,1064],[628,1138],[373,1065],[155,866],[108,609],[189,368],[380,183]];
function gems(ctx,t){
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<diamonds.length;i++){
  const p=diamonds[i],q=(t*.33+i*.267)%1,a=Math.pow(Math.max(0,1-Math.abs(q-.5)*8),2)*.75;
  if(a<.03)continue;
  const x=p[0]+Math.sin(i*4.2)*12,y=p[1]+Math.cos(i*3.1)*12,r=26;
  ctx.globalAlpha=a;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffef1');g.addColorStop(.24,'rgba(255,244,204,.66)');g.addColorStop(1,'rgba(255,225,171,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  ctx.strokeStyle='#fffef5';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x-16,y);ctx.lineTo(x+16,y);ctx.moveTo(x,y-19);ctx.lineTo(x,y+19);ctx.stroke();
 }
 ctx.restore();
}
function shine(ctx,p,t,phase,width=4){
 ctx.save();ctx.globalCompositeOperation='screen';
 ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);
 const x=230+(t*67+phase)%1000;const g=ctx.createLinearGradient(x-105,0,x+105,0);g.addColorStop(0,'rgba(255,244,192,0)');g.addColorStop(.46,'rgba(255,239,207,.58)');g.addColorStop(.54,'rgba(255,255,255,.82)');g.addColorStop(1,'rgba(255,244,192,0)');ctx.strokeStyle=g;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.restore();
}
function sails(ctx,t){
 // Slide a metallic sheen over the carved relief, never displace the ship.
 ctx.save();poly(ctx,[[249,398],[329,354],[366,425],[403,494],[472,568],[547,675],[704,779],[746,811],[654,928],[580,973],[205,978],[176,882],[146,797],[127,747],[189,672],[205,547],[257,490]]);ctx.clip();
 ctx.globalCompositeOperation='screen';ctx.globalAlpha=.16;const a=1200-(t*88%1450);
 const g=ctx.createLinearGradient(a-100,300,a+80,420);g.addColorStop(0,'rgba(255,226,164,0)');g.addColorStop(.5,'rgba(255,246,220,.61)');g.addColorStop(1,'rgba(255,226,164,0)');ctx.fillStyle=g;ctx.fillRect(100,300,700,700);ctx.restore();
}
function water(ctx,t){
 shine(ctx,[[224,957],[247,969],[277,979],[318,973],[349,966],[382,957],[411,971],[452,978],[480,971],[506,959],[540,961],[571,976],[614,981],[654,963],[690,963],[731,978],[769,954],[804,939]],t,0,4);
 shine(ctx,[[300,1015],[342,1004],[369,997],[407,1011],[452,1024],[482,1018],[520,1007],[560,994],[591,1001],[629,1021],[677,1029],[727,1015],[773,996],[822,988],[854,1001],[891,1009],[930,994],[967,976],[1018,965]],t,280,3.8);
 shine(ctx,[[415,1076],[448,1061],[487,1056],[529,1063],[567,1078],[610,1084],[654,1068],[694,1053],[736,1038],[778,1039],[817,1045]],t,600,3.2);
}
function compass(ctx,img,t,now){
 // A live rotating compass-rose ornament marks seconds; the bezel remains stationary.
 const x=879,y=735,r=121;
 const sec=now.getSeconds()+now.getMilliseconds()/1000;
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.translate(x,y);ctx.rotate(sec*TAU/60);ctx.drawImage(img,-x,-y);ctx.restore();
 // A small blue highlight identifies the active long tip.
 ctx.save();ctx.translate(x,y);ctx.rotate(sec*TAU/60);ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(0,-97,0,0,-97,9);g.addColorStop(0,'#7cdaff');g.addColorStop(1,'rgba(65,118,255,0)');ctx.fillStyle=g;ctx.fillRect(-10,-107,20,20);ctx.restore();
}
export async function setup(){
 const clean=await load('./assets/gold-ocean-clean.webp');
 return {pivot:[630,599],handStyle:'gold',clock:false,draw(ctx,t,now){
   now=now instanceof Date?now:new Date();
   ctx.drawImage(clean,0,0,1254,1254);sails(ctx,t);water(ctx,t);compass(ctx,clean,t,now);gems(ctx,t);
   const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
   hand(ctx,630,599,h*TAU/12,318,27,'hour');hand(ctx,630,599,m*TAU/60,515,17,'minute');
   ctx.save();ctx.beginPath();ctx.arc(630,599,28,0,TAU);ctx.clip();ctx.drawImage(clean,0,0,1254,1254);ctx.restore();
 }};
}
