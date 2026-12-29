const TAU=Math.PI*2;
const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href;});
function poly(ctx,p){ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}
function gold(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(const [v,c] of [[0,'#6a4308'],[.12,'#d3a847'],[.24,'#fff3ca'],[.40,'#edc668'],[.57,'#ad7420'],[.78,'#fce5a4'],[1,'#825713']])g.addColorStop(v,c);return g}
function hand(ctx,x,y,angle,len,w,tail,kind){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.shadowColor='rgba(20,12,4,.65)';ctx.shadowBlur=5;ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;
 const shape=kind==='sec'?[[0,-len],[-w,-len*.92],[-w,tail-8],[0,tail],[w,tail-8],[w,-len*.92]]:[[0,-len],[-w,-len+14],[-w,-len*.80],[-w*.84,tail-10],[-w*.55,tail],[w*.55,tail],[w*.85,tail-10],[w,-len*.80],[w,-len+14]];
 poly(ctx,shape);ctx.fillStyle=gold(ctx,w);ctx.fill();ctx.strokeStyle='#f4deb2';ctx.lineWidth=1.1;ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;
 if(kind!=='sub'){
  const iw=w*(kind==='sec'?.48:.52);
  poly(ctx,[[0,-len+17],[-iw,-len+24],[-iw,-len*.32],[iw,-len*.32],[iw,-len+24]]);ctx.fillStyle='#111211';ctx.fill();ctx.strokeStyle='#907038';ctx.lineWidth=1.5;ctx.stroke();
 }
 ctx.restore();
}
const markers=[[627,187],[844,255],[1001,410],[1072,624],[994,834],[846,992],[625,1072],[408,992],[255,831],[180,623],[256,410],[408,256]];
function gems(ctx,t){
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<markers.length;i++){
  const q=(t*.38+i*.291)%1,a=Math.pow(Math.max(0,1-Math.abs(q-.5)*9),2)*.68;
  if(a<.025)continue;
  const x=markers[i][0]+Math.sin(i*2.7)*11,y=markers[i][1]+Math.cos(i*3.8)*14,r=22;
  ctx.globalAlpha=a;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffef1');g.addColorStop(.18,'rgba(255,247,205,.88)');g.addColorStop(1,'rgba(255,231,173,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.strokeStyle='#fffef1';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-17,y);ctx.lineTo(x+17,y);ctx.moveTo(x,y-13);ctx.lineTo(x,y+13);ctx.stroke();
 }
 ctx.restore();
}
function hub(ctx,x,y){
 ctx.save();const r=54,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#1a1b19');g.addColorStop(.60,'#10100f');g.addColorStop(.62,'#81601a');g.addColorStop(.73,'#f5d894');g.addColorStop(.77,'#8e601e');g.addColorStop(.86,'#fff0c0');g.addColorStop(.91,'#b3832e');g.addColorStop(1,'#70450c');ctx.shadowColor='rgba(68,35,3,.32)';ctx.shadowBlur=5;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.restore();
}
function metallicDial(ctx,t){
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.10;
 for(const [x,y,r,p] of [[374,622,135,.4],[886,625,135,2],[626,882,137,3.8]]){
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.translate(x,y);ctx.rotate(t*.15+p);
  const g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,'rgba(255,220,150,0)');g.addColorStop(.48,'rgba(255,221,167,.21)');g.addColorStop(.52,'rgba(255,250,231,.45)');g.addColorStop(1,'rgba(255,220,150,0)');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
 }
 ctx.restore();
}
export async function setup(){
 const clean=await load('./assets/gold-racing-clean.webp');
 let start=null;
 return {pivot:[625,619],handStyle:'gold',clock:false,draw(ctx,t,now){
   now=now instanceof Date?now:new Date();if(start===null)start=t;
   const elapsed=Math.max(0,t-start),s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
   ctx.drawImage(clean,0,0,1254,1254);metallicDial(ctx,t);gems(ctx,t);
   // Three live elapsed-time chronograph counters: seconds, half-hour, twelve-hour.
   for(const [x,y,a,l] of [[374,622,elapsed*TAU/60,103],[886,625,elapsed*TAU/1800,102],[626,882,elapsed*TAU/43200,109]]){
     hand(ctx,x,y,a,l,7,4,'sub');ctx.save();ctx.beginPath();ctx.arc(x,y,17,0,TAU);ctx.clip();ctx.drawImage(clean,0,0,1254,1254);ctx.restore();
   }
   hub(ctx,625,619);hand(ctx,625,619,h*TAU/12,323,24,94,'hour');hand(ctx,625,619,m*TAU/60,455,21,94,'minute');hand(ctx,625,619,s*TAU/60,492,5,131,'sec');
   ctx.save();ctx.beginPath();ctx.arc(625,619,23,0,TAU);ctx.clip();ctx.drawImage(clean,0,0,1254,1254);ctx.restore();
 }};
}
