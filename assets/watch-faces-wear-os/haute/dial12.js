const TAU=Math.PI*2;
const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href;});
function poly(ctx,p){ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}
function hand(ctx,x,y,a,len,w,sec=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='rgba(0,0,0,.67)';ctx.shadowBlur=5;ctx.shadowOffsetX=3;ctx.shadowOffsetY=3;
 if(sec){poly(ctx,[[0,-len],[-3.5,-len+8],[-4,70],[-7,77],[7,77],[4,70],[3.5,-len+8]]);let g=ctx.createLinearGradient(-7,0,7,0);g.addColorStop(0,'#052854');g.addColorStop(.35,'#075fd4');g.addColorStop(.53,'#67c7ff');g.addColorStop(.7,'#0c5fb9');g.addColorStop(1,'#07294d');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#7fc8ff';ctx.lineWidth=.8;ctx.stroke();ctx.restore();return;}
 poly(ctx,[[0,-len],[-w,-len+23],[-w,-len*.54],[-w*.60,-len*.14],[-w*.4,4],[w*.4,4],[w*.6,-len*.14],[w,-len*.54],[w,-len+23]]);let g=ctx.createLinearGradient(-w,0,w,0);for(let [v,c] of [[0,'#32383a'],[.15,'#cbcdcc'],[.35,'#fafaf5'],[.52,'#686d6e'],[.79,'#e4e6e2'],[1,'#3b4142']])g.addColorStop(v,c);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#e8e8e7';ctx.lineWidth=1.1;ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;
 poly(ctx,[[0,-len+13],[-w*.73,-len+29],[-w*.73,-len*.52],[-w*.43,-len*.2],[w*.43,-len*.2],[w*.73,-len*.52],[w*.73,-len+29]]);ctx.fillStyle='#090b0c';ctx.fill();
 poly(ctx,[[0,-len+25],[-w*.48,-len+38],[-w*.48,-len*.52],[-w*.25,-len*.30],[w*.25,-len*.30],[w*.48,-len*.52],[w*.48,-len+38]]);ctx.fillStyle='#f8f8f0';ctx.fill();ctx.restore();
}
function sourceRing(img,x,y,r,inner,a,sectors){
 const c=document.createElement('canvas');c.width=c.height=2*r+4;let q=c.getContext('2d'),p=r+2,d=TAU/sectors;q.translate(p,p);
 for(let i=0;i<sectors;i++){q.save();q.rotate(i*d);q.beginPath();q.arc(0,0,r,a-d/2-.012,a+d/2+.012);q.arc(0,0,inner,a+d/2+.012,a-d/2-.012,true);q.closePath();q.clip();q.drawImage(img,-x,-y);q.restore();}
 return c;
}
function gear(ctx,s,x,y,r,a,windows){
 ctx.save();ctx.beginPath();for(const p of windows){ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}ctx.clip();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(s,-s.width/2,-s.height/2);ctx.restore();
}
function glint(ctx,x,y,t,i){let q=(t*.24+i*.137)%1,a=Math.pow(Math.max(0,1-Math.abs(q-.5)*8),2)*.46;if(a<.03)return;ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;const r=27,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.22,'rgba(192,225,255,.56)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
export async function setup(){
 const img=await load('./assets/haute12-clean.webp');
 // Sample exact engraved gear annuli, leaving structural sapphire bridges and fixed ruby bearings stationary.
 const top=sourceRing(img,628,623,188,168,-Math.PI/2,18),bottom=sourceRing(img,629,884,145,116,Math.PI*.35,12),small=sourceRing(img,856,658,78,50,Math.PI*.14,12);
 const topWin=[[[507,513],[532,476],[565,449],[598,437],[626,430],[655,436],[694,447],[724,469],[747,503],[732,531],[687,540],[667,560],[645,574],[611,574],[584,560],[555,540],[524,532]]];
 const bottomWin=[[[505,838],[525,795],[553,772],[588,757],[610,755],[610,821],[580,844]],[[649,755],[681,763],[716,787],[742,817],[754,847],[695,845],[652,822]],[[499,924],[540,916],[576,915],[610,936],[611,1030],[589,1026],[550,1004],[524,973]],[[649,936],[684,915],[718,916],[760,924],[741,969],[713,1001],[680,1023],[649,1030]]];
 return {clock:false,pivot:[628,623],draw(ctx,t,now){now=now instanceof Date?now:new Date();ctx.drawImage(img,0,0,1254,1254);
 gear(ctx,top,628,623,188,t*.52,topWin);gear(ctx,bottom,629,884,145,-t*.83,bottomWin);
 gear(ctx,small,856,658,78,t*.78,[[[822,636],[845,620],[866,614],[889,628],[897,652],[889,679],[865,692],[843,685],[831,664]]]);
 // Delicate refractive glints on sapphire facets and metal frame.
 [[343,125],[129,346],[56,627],[128,902],[342,1115],[630,1200],[919,1115],[1125,901],[1197,625],[1124,349],[909,123],[486,267],[770,267],[333,756],[925,758]].forEach(([x,y],i)=>glint(ctx,x,y,t,i));
 const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
 hand(ctx,628,623,h*TAU/12,351,26);hand(ctx,628,623,m*TAU/60,494,21);hand(ctx,628,623,s*TAU/60,507,4,true);
 ctx.save();ctx.beginPath();ctx.arc(628,623,17,0,TAU);ctx.clip();ctx.drawImage(img,0,0,1254,1254);ctx.restore();
 }};
}
