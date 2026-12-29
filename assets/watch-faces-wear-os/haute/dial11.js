const TAU=Math.PI*2;
const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href;});
function poly(ctx,p){ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}
function hand(ctx,x,y,a,len,w,small=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=5;ctx.shadowOffsetX=3;ctx.shadowOffsetY=3;
 poly(ctx,[[0,-len],[-w,-len+18],[-w,-len*.64],[-w*.45,5],[w*.45,5],[w,-len*.64],[w,-len+18]]);let g=ctx.createLinearGradient(-w,0,w,0);for(let [v,c] of [[0,'#333b40'],[.18,'#c6cfd0'],[.40,'#ffffff'],[.54,'#73787b'],[.78,'#d7e0e2'],[1,'#424b51']])g.addColorStop(v,c);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#f7f8f8';ctx.lineWidth=.9;ctx.stroke();
 ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;
 poly(ctx,[[0,-len+14],[-w*.55,-len+25],[-w*.55,-len*.67],[-w*.29,-len*.19],[w*.29,-len*.19],[w*.55,-len*.67],[w*.55,-len+25]]);let blue=ctx.createLinearGradient(-w,0,w,0);blue.addColorStop(0,'#09284d');blue.addColorStop(.32,'#004eda');blue.addColorStop(.57,'#55b6ff');blue.addColorStop(1,'#063477');ctx.fillStyle=blue;ctx.fill();ctx.strokeStyle='#1f4776';ctx.lineWidth=1;ctx.stroke();ctx.restore();
}
function localPatch(img,x,y,rx,ry,angle){
 // Soft-edged local source-pixel layer: only piston metal inside its transparent cylinder translates.
 const pad=Math.ceil(Math.max(rx,ry)+25),d=pad*2,mask=document.createElement('canvas'),layer=document.createElement('canvas');mask.width=mask.height=layer.width=layer.height=d;
 const q=mask.getContext('2d');q.translate(pad,pad);q.rotate(angle);q.scale(rx,ry);
 const g=q.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(.60,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(-1,-1,2,2);
 return {x,y,pad,d,mask,layer,angle,img};
}
function move(ctx,p,amount){
 const q=p.layer.getContext('2d');q.clearRect(0,0,p.d,p.d);const dx=Math.cos(p.angle)*amount,dy=Math.sin(p.angle)*amount;
 q.drawImage(p.img,p.x-p.pad-dx,p.y-p.pad-dy,p.d,p.d,0,0,p.d,p.d);q.globalCompositeOperation='destination-in';q.drawImage(p.mask,0,0);q.globalCompositeOperation='source-over';ctx.drawImage(p.layer,p.x-p.pad,p.y-p.pad);
}
function gearFromSector(img,x,y,r,inner,angle,repeat){
 const c=document.createElement('canvas');c.width=c.height=2*r+4;let q=c.getContext('2d'),o=r+2,d=TAU/repeat;q.translate(o,o);
 for(let i=0;i<repeat;i++){q.save();q.rotate(i*d);q.beginPath();q.arc(0,0,r,angle-d/2-.012,angle+d/2+.012);q.arc(0,0,inner,angle+d/2+.012,angle-d/2-.012,true);q.closePath();q.clip();q.drawImage(img,-x,-y);q.restore();}
 return c;
}
function spinGear(ctx,img,x,y,a,p){
 ctx.save();poly(ctx,p);ctx.clip();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
}
function spinBalance(ctx,spring,outer,t,x,y){
 const windows=[
 [[290,319],[328,325],[357,345],[380,379],[380,404],[292,403]],
 [[168,379],[185,349],[216,325],[260,318],[260,402],[171,404]],
 [[170,435],[258,435],[258,518],[217,509],[185,484],[169,453]],
 [[292,435],[380,435],[380,454],[360,485],[327,511],[291,518]]
 ];
 for(const win of windows){
   spinGear(ctx,outer,x,y,t*1.1,win);
   spinGear(ctx,spring,x,y,.36*Math.sin(t*7),win);
 }
}
export async function setup(){
 const clean=await load('./assets/haute11-clean.webp'),pistons=[
 localPatch(clean,438,753,116,53,.66),localPatch(clean,389,858,112,51,.66),localPatch(clean,815,750,116,53,Math.PI-.66),localPatch(clean,866,858,112,51,Math.PI-.66)
 ],cams=[730,788,846,913,974].map(y=>localPatch(clean,627,y,58,27,0)),bottom=gearFromSector(clean,628,1100,82,60,Math.PI/2,12),balanceSpring=gearFromSector(clean,275,417,85,40,-Math.PI*.23,12),balanceOuter=gearFromSector(clean,275,417,109,91,-Math.PI*.23,12);
 return {pivot:[628,261],clock:false,draw(ctx,t,now){now=now instanceof Date?now:new Date();ctx.drawImage(clean,0,0,1254,1254);
  spinBalance(ctx,balanceSpring,balanceOuter,t,275,417);
  let p=t*8;[0,Math.PI,Math.PI/2,Math.PI*1.5].forEach((phase,i)=>move(ctx,pistons[i],Math.sin(p+phase)*12));
  cams.forEach((c,i)=>move(ctx,c,Math.sin(p+i*1.35)*5));
  spinGear(ctx,bottom,628,1100,t*2.7,[[543,1114],[558,1141],[590,1170],[628,1184],[664,1170],[697,1144],[711,1112],[701,1103],[554,1103]]);
  const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
  hand(ctx,628,261,h*TAU/12,125,17);hand(ctx,628,261,m*TAU/60,196,13);hand(ctx,979,412,s*TAU/60,102,9,true);
  for(const [x,y,r] of [[628,261,21],[979,412,17]]){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.drawImage(clean,0,0,1254,1254);ctx.restore();}
 }};
}
