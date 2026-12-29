const TAU=Math.PI*2;
const load=n=>new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/'+n,import.meta.url).href});
function path(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function hand(ctx,x,y,a,L,w,tail=15,style='main'){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowBlur=7;ctx.shadowOffsetX=2;ctx.shadowOffsetY=4;ctx.shadowColor='rgba(63,40,12,.8)';
 let g=ctx.createLinearGradient(-w,0,w,0);
 if(style==='seconds'){g.addColorStop(0,'#071e32');g.addColorStop(.35,'#15577e');g.addColorStop(.7,'#09253e');g.addColorStop(1,'#081622')}
 else {g.addColorStop(0,'#6d4111');g.addColorStop(.15,'#fde1a4');g.addColorStop(.37,'#b88336');g.addColorStop(.62,'#fff6cf');g.addColorStop(.82,'#e3b46b');g.addColorStop(1,'#98622a')}
 path(ctx,[[-w,tail],[-w,-L*.32],[-w*.6,-L*.82],[0,-L],[w*.60,-L*.82],[w,-L*.32],[w,tail]]);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle=style==='seconds'?'#103c68':'#ad7b39';ctx.lineWidth=1.2;ctx.stroke();
 if(style==='main'){path(ctx,[[-w*.53,-L*.22],[-w*.49,-L*.52],[0,-L*.91],[w*.49,-L*.52],[w*.53,-L*.22]]);ctx.fillStyle='#082f53';ctx.fill();ctx.strokeStyle='#1b4769';ctx.lineWidth=1;ctx.stroke()}ctx.restore()
}
function hub(ctx,x,y,r,navy=false){ctx.save();ctx.shadowBlur=5;ctx.shadowColor='#513310';ctx.shadowOffsetY=3;const g=ctx.createRadialGradient(x-r*.33,y-r*.42,r*.04,x,y,r);g.addColorStop(0,'#ffecbe');g.addColorStop(.43,'#dea954');g.addColorStop(.78,'#f6d395');g.addColorStop(1,'#714618');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#ffd992';ctx.lineWidth=1.4;ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.62,0,TAU);ctx.fillStyle=navy?'#0c294d':'#bb8330';ctx.fill();ctx.beginPath();ctx.arc(x,y,r*.21,0,TAU);ctx.fillStyle='#ffe0a6';ctx.fill();ctx.restore()}
function flare(ctx,x,y,t,i){const z=Math.pow(Math.max(0,Math.sin(t*.9+i*1.63)),17);if(z<.03)return;ctx.save();ctx.globalCompositeOperation='screen';let g=ctx.createRadialGradient(x,y,0,x,y,24);g.addColorStop(0,'rgba(255,245,206,'+.68*z+')');g.addColorStop(.18,'rgba(255,229,168,'+.33*z+')');g.addColorStop(1,'rgba(255,224,175,0)');ctx.fillStyle=g;ctx.fillRect(x-24,y-24,48,48);ctx.restore()}
function sheen(ctx,x,y,r,t,i){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.translate(x,y);ctx.rotate(t*.14+i*2.7);const g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,'rgba(160,194,228,0)');g.addColorStop(.45,'rgba(161,201,239,0)');g.addColorStop(.51,'rgba(178,215,255,.085)');g.addColorStop(.57,'rgba(161,201,239,0)');g.addColorStop(1,'rgba(160,194,228,0)');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()}
export async function setup(){
 const base=await load('haute02-clean.webp');
 return {pivot:[626,623],handStyle:'gold',clock:false,draw(ctx,t,now){
 ctx.drawImage(base,0,0,1254,1254);
 const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
 // Running seconds, 30-minute register and 12-hour register set by local time.
 for(const [x,y,a,l,i] of [[318,623,s/60*TAU,126,0],[934,623,m/30*TAU,126,1],[626,913,h/12*TAU,126,2]]){sheen(ctx,x,y,147,t,i);hand(ctx,x,y,a,l,7,10,'sub');hub(ctx,x,y,17)}
 ctx.save();ctx.fillStyle='#f9e4b7';ctx.fillRect(859,858,67,48);ctx.fillStyle='#0a233a';ctx.font='bold 53px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),893,882,62);ctx.restore();
 hand(ctx,626,623,h/12*TAU,360,24,17);hand(ctx,626,623,m/60*TAU,500,18,22);hand(ctx,626,623,s/60*TAU,550,3.7,125,'seconds');hub(ctx,626,623,33,true);hub(ctx,626,623,12,true);
 for(let i=0;i<12;i++){let a=i*TAU/12-Math.PI/2;flare(ctx,627+545*Math.cos(a),627+545*Math.sin(a),t,i)}
 }}
}
