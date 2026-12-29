const load=()=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./assets/abyss-tourbillon-clean.webp',import.meta.url).href});
const TAU=Math.PI*2;
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function silver(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(const [v,c] of [[0,'#444a4d'],[.12,'#858a8d'],[.32,'#d7dcdf'],[.48,'#fafbfc'],[.51,'#8e9497'],[.7,'#c7c9cc'],[.89,'#f1f3f5'],[1,'#51575a']])g.addColorStop(v,c);return g}
function angle(now){const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;return [h*TAU/12,m*TAU/60,s*TAU/60]}
function hub(ctx,x,y,r){ctx.save();ctx.translate(x,y);ctx.shadowColor='#080a0b99';ctx.shadowBlur=6;ctx.shadowOffsetY=3;let g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#f8fafc');g.addColorStop(.31,'#b2b5b8');g.addColorStop(.53,'#56595d');g.addColorStop(.65,'#d8dcde');g.addColorStop(1,'#555b60');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=2;ctx.strokeStyle='#e3e7ea';ctx.stroke();const c=ctx.createRadialGradient(-r*.31,-r*.34,1,0,0,r*.78);c.addColorStop(0,'#f5f7fa');c.addColorStop(.32,'#b2b7bc');c.addColorStop(.7,'#555b5e');c.addColorStop(.84,'#e1e3e5');c.addColorStop(1,'#f3f3f4');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r*.73,0,TAU);ctx.fill();ctx.strokeStyle='#888b90';ctx.stroke();ctx.restore()}
function seconds(ctx,x,y,a,L,w=3){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#0009';ctx.shadowBlur=2;ctx.shadowOffsetY=2;ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle='#b8bfc5';ctx.beginPath();ctx.moveTo(0,75);ctx.lineTo(0,-L);ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=1;ctx.strokeStyle='#eff3f5';ctx.stroke();ctx.restore()}
function sparkle(ctx,points,t,amp=1){ctx.save();ctx.globalCompositeOperation='screen';points.forEach(([x,y,r],i)=>{const a=t*.66+i*2.399,px=x+Math.sin(a)*r*.35,py=y+Math.cos(a*1.16)*r*.27,p=Math.pow(Math.max(0,Math.sin(t*1.03+i*2.81)),7),rr=r*.78;const g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(250,252,255,'+((.08+.36*p)*amp)+')');g.addColorStop(.2,'rgba(220,229,255,'+((.04+.18*p)*amp)+')');g.addColorStop(1,'rgba(232,239,255,0)');ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);if(p>.68){const l=r*.5*p;ctx.strokeStyle='rgba(248,250,255,'+(.55*p*amp)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px-l,py);ctx.lineTo(px+l,py);ctx.moveTo(px,py-l);ctx.lineTo(px,py+l);ctx.stroke()}});ctx.restore()}
function spin(ctx,img,x,y,r,theta,ry=r){ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(r,ry);ctx.rotate(theta);ctx.scale(1/r,1/ry);ctx.drawImage(img,-x,-y,1254,1254);ctx.restore()}
function preserve(ctx,img,p){ctx.save();poly(ctx,p);ctx.clip();ctx.drawImage(img,0,0,1254,1254);ctx.restore()}
function baton(ctx,x,y,a,L,w){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#0009';ctx.shadowBlur=8;ctx.shadowOffsetX=4;ctx.shadowOffsetY=6;poly(ctx,[[-w*.55,12],[-w,-L*.68],[0,-L],[w,-L*.68],[w*.55,12]]);ctx.fillStyle=silver(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#d5dfe2';ctx.lineWidth=2;ctx.stroke();
 poly(ctx,[[-w*.48,-L*.29],[-w*.54,-L*.78],[0,-L*.97],[w*.54,-L*.78],[w*.48,-L*.29]]);let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#007d7d');g.addColorStop(.43,'#47cebf');g.addColorStop(.75,'#68e2d3');g.addColorStop(1,'#0a7976');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#9af1df';ctx.lineWidth=1.25;ctx.stroke();ctx.restore()}
function gearSprite(img,x,y,r,start){
 const c=document.createElement('canvas');c.width=c.height=r*2+2;const q=c.getContext('2d'),R=r+1,part=TAU/5;
 for(let i=0;i<5;i++){q.save();q.translate(R,R);q.rotate(i*part);q.beginPath();q.moveTo(0,0);q.arc(0,0,r,start-.008,start+part+.008);q.closePath();q.clip();q.drawImage(img,-x,-y,1254,1254);q.restore()}
 return c
}
function gear(ctx,s,x,y,r,a){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(s,-r-1,-r-1);ctx.restore()}
export async function setup(){const img=await load();const left=gearSprite(img,278,427,139,-2.02),right=gearSprite(img,968,740,128,.94);function draw(ctx,t,now){ctx.drawImage(img,0,0,1254,1254);
 // Individually driven gears; restore static bridges above them as exact original pixels.
 gear(ctx,left,278,427,139,t*.26);
 preserve(ctx,img,[[294,333],[327,323],[378,326],[395,350],[393,390],[370,426],[340,470],[303,523],[271,620],[246,615],[252,563],[271,499],[291,441],[303,403]]);
 preserve(ctx,img,[[119,342],[140,338],[220,379],[219,400],[204,410],[117,368]]);
 preserve(ctx,img,[[322,455],[365,460],[414,494],[461,528],[445,548],[401,532],[357,509],[321,514]]);
 gear(ctx,right,968,740,128,-t*.30);
 preserve(ctx,img,[[1025,559],[1065,542],[1116,525],[1133,551],[1082,579],[1034,609],[1003,638],[983,711],[972,750],[942,785],[899,801],[850,818],[834,792],[865,762],[916,744],[947,721],[963,668],[987,608],[1004,577]]);
 preserve(ctx,img,[[1034,850],[1054,836],[1136,881],[1141,900],[1117,911],[1030,867]]);
 // Lower tourbillon cage rotates slowly; gold oscillating balance beneath turns alternately.
 spin(ctx,img,623,898,164,t*.19);spin(ctx,img,623,898,128,Math.sin(t*7.4)*.26);
 const [h,m,s]=angle(now);baton(ctx,625,622,h,365,25);baton(ctx,625,622,m,495,22);seconds(ctx,625,622,s,475,3.8);hub(ctx,625,622,38);
 }return {draw,pivot:[625,622],clock:false}}
