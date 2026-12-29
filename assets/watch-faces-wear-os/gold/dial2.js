const load=()=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./assets/regalia-clean.webp',import.meta.url).href});
const TAU=Math.PI*2;
function polygon(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function gold(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(const [v,c] of [[0,'#80501a'],[.12,'#c88a38'],[.30,'#f9d783'],[.48,'#fff6c4'],[.51,'#926124'],[.75,'#cd983f'],[.88,'#fff6b8'],[1,'#a36b22']])g.addColorStop(v,c);return g}
function angle(now){const sec=now.getSeconds()+now.getMilliseconds()/1000,min=now.getMinutes()+sec/60,hr=now.getHours()%12+min/60;return [hr*TAU/12,min*TAU/60,sec*TAU/60]}
function diamondPulse(ctx,points,t){
 ctx.save();ctx.globalCompositeOperation='screen';
 points.forEach(([x,y,r],i)=>{const a=t*.66+i*2.399,px=x+Math.sin(a)*r*.31,py=y+Math.cos(a*1.16)*r*.27;
 const p=Math.pow(Math.max(0,Math.sin(t*1.15+i*2.81)),5),rr=r*.63;
 const g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(255,255,255,'+(.15+.45*p)+')');g.addColorStop(.28,'rgba(255,244,215,'+(.07+.22*p)+')');g.addColorStop(1,'rgba(255,241,207,0)');
 ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);
 if(p>.34){const l=r*.62*p;ctx.strokeStyle='rgba(255,255,243,'+(.58*p)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px-l,py);ctx.lineTo(px+l,py);ctx.moveTo(px,py-l);ctx.lineTo(px,py+l);ctx.stroke()}
 });
 ctx.restore();
}
function hub(ctx,x,y,r){ctx.save();ctx.translate(x,y);ctx.shadowColor='rgba(80,40,0,.7)';ctx.shadowBlur=6;ctx.shadowOffsetY=3;let g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ffeeb1');g.addColorStop(.3,'#cf9541');g.addColorStop(.53,'#754313');g.addColorStop(.68,'#edc16c');g.addColorStop(1,'#9b6829');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffecac';ctx.lineWidth=2;ctx.stroke();
 const c=ctx.createRadialGradient(-r*.31,-r*.34,1,0,0,r*.78);c.addColorStop(0,'#fff4bf');c.addColorStop(.32,'#dfb361');c.addColorStop(.7,'#8f5a1d');c.addColorStop(.84,'#e1ae53');c.addColorStop(1,'#fff3bd');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r*.73,0,TAU);ctx.fill();ctx.strokeStyle='#ab762e';ctx.stroke();ctx.restore()}
const gems=[[627,169,44],[841,232,44],[1000,399,43],[1000,827,43],[842,987,42],[627,1041,42],[405,987,43],[245,826,44],[188,621,46],[247,400,43],[410,233,45]];
function dauphine(ctx,x,y,a,L,w){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='rgba(71,38,7,.6)';ctx.shadowOffsetX=4;ctx.shadowOffsetY=6;ctx.shadowBlur=8;
 polygon(ctx,[[-w*.38,10],[-w,-L*.42],[0,-L],[w,-L*.42],[w*.38,10]]);
 ctx.fillStyle=gold(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.lineWidth=2.2;ctx.strokeStyle='#ffeab0';ctx.stroke();
 ctx.strokeStyle='#fff0c3';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(0,-L);ctx.lineTo(0,2);ctx.stroke();ctx.restore()
}
export async function setup(){
 const img=await load();
 function draw(ctx,t,now){
 ctx.drawImage(img,0,0,1254,1254);diamondPulse(ctx,gems,t);
 // Calendar window retains its original golden bezel and cream interior.
 ctx.save();ctx.beginPath();ctx.roundRect(978,581,102,83,8);ctx.clip();ctx.font='500 73px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#1f130d';ctx.fillText(String(now.getDate()).padStart(2,'0'),1029,627);ctx.restore();
 const [h,m,s]=angle(now),x=620,y=621;
 dauphine(ctx,x,y,h,330,24);dauphine(ctx,x,y,m,475,14);hub(ctx,x,y,43);
 ctx.save();ctx.translate(x,y);ctx.rotate(s);ctx.shadowColor='#70451688';ctx.shadowBlur=3;ctx.shadowOffsetY=3;
 ctx.lineWidth=5;ctx.lineCap='round';ctx.strokeStyle='#aa6f24';ctx.beginPath();ctx.moveTo(0,106);ctx.lineTo(0,-500);ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=1.8;ctx.strokeStyle='#fff3b7';ctx.stroke();ctx.restore();hub(ctx,x,y,22);
 }
 return {draw,pivot:[620,621],handStyle:'gold',clock:false}
}
