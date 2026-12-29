const load=n=>new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/'+n,import.meta.url).href});
const TAU=Math.PI*2;
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function hand(ctx,x,y,a,L,w,tail=12,style='main'){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowBlur=6;ctx.shadowOffsetX=3;ctx.shadowOffsetY=3;ctx.shadowColor='rgba(62,34,8,.7)';
 const g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#704209');g.addColorStop(.15,'#af792d');g.addColorStop(.34,'#fff9ce');g.addColorStop(.53,'#e1ba54');g.addColorStop(.8,'#fff0ab');g.addColorStop(1,'#80500c');
 poly(ctx,[[-w,tail],[-w,-L*.43],[-w*.38,-L*.88],[0,-L],[w*.45,-L*.88],[w,-L*.43],[w,tail]]);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#6b4218';ctx.lineWidth=1.6;ctx.stroke();
 if(style==='main'){poly(ctx,[[-w*.57,-L*.26],[-w*.57,-L*.46],[0,-L*.93],[w*.57,-L*.46],[w*.57,-L*.26]]);ctx.fillStyle='#fffcde';ctx.fill();ctx.strokeStyle='#f8eab1';ctx.lineWidth=1;ctx.stroke()}
 ctx.restore()
}
function hub(ctx,x,y,r){ctx.save();ctx.shadowBlur=5;ctx.shadowColor='#38200b';ctx.shadowOffsetY=2;const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);g.addColorStop(0,'#fff7c0');g.addColorStop(.43,'#e5b64f');g.addColorStop(.81,'#9b6823');g.addColorStop(1,'#503208');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#ffefb0';ctx.lineWidth=Math.max(1,r*.07);ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.28,0,TAU);ctx.fillStyle='#6b460e';ctx.fill();ctx.restore()}
function glint(ctx,x,y,t,i){const z=Math.pow(Math.max(0,Math.sin(t*.84+i*1.67)),18);if(z<.025)return;ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(x,y,0,x,y,23);g.addColorStop(0,'rgba(255,255,255,'+.8*z+')');g.addColorStop(.15,'rgba(255,252,205,'+.60*z+')');g.addColorStop(1,'rgba(255,247,205,0)');ctx.fillStyle=g;ctx.fillRect(x-23,y-23,46,46);ctx.strokeStyle='rgba(255,255,238,'+.7*z+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-14,y);ctx.lineTo(x+14,y);ctx.moveTo(x,y-14);ctx.lineTo(x,y+14);ctx.stroke();ctx.restore()}
export async function setup(){
 const base=await load('gold01-base.webp');
 return {pivot:[627,610],handStyle:'gold',clock:false,draw(ctx,t,now){
  ctx.drawImage(base,0,0,1254,1254);
  const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
  // 30-minute elapsed-time register, running seconds, and 12-hour totalizer. Real local time drives all registers.
  for(const [x,y,a,l] of [[363,618,m/30*TAU,82],[899,621,s/60*TAU,103],[627,868,h/12*TAU,82]]){hand(ctx,x,y,a,l,5,9,'sub');hub(ctx,x,y,15)}
  ctx.save();ctx.fillStyle='#eee2bd';ctx.fillRect(850,840,68,54);ctx.fillStyle='#17120e';ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),884,867,64);ctx.restore();
  hand(ctx,627,610,h/12*TAU,267,20,20);hand(ctx,627,610,m/60*TAU,380,14,24);hand(ctx,627,610,s/60*TAU,489,3.8,94,'seconds');hub(ctx,627,610,29);hub(ctx,627,610,12);
  for(let i=0;i<12;i++){const a=i*TAU/12-Math.PI/2;glint(ctx,627+465*Math.cos(a),626+465*Math.sin(a),t,i)}
 }}
}
