const TAU=Math.PI*2;
const load=n=>new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/'+n,import.meta.url).href});
function path(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function hand(ctx,x,y,a,L,w,tail=12,style='main'){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowBlur=7;ctx.shadowOffsetX=3;ctx.shadowOffsetY=4;ctx.shadowColor='rgba(0,0,0,.7)';
 const g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#68463b');g.addColorStop(.14,'#f3d0bb');g.addColorStop(.37,'#a8755c');g.addColorStop(.56,'#ffe5cf');g.addColorStop(.79,'#d39775');g.addColorStop(1,'#674139');
 path(ctx,[[-w,tail],[-w,-L*.42],[-w*.36,-L*.87],[0,-L],[w*.42,-L*.87],[w,-L*.42],[w,tail]]);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#cfa58f';ctx.lineWidth=1.5;ctx.stroke();
 if(style==='main'){path(ctx,[[-w*.62,-L*.22],[-w*.55,-L*.49],[0,-L*.91],[w*.55,-L*.49],[w*.62,-L*.22]]);ctx.fillStyle='#242528';ctx.fill();ctx.strokeStyle='#4e4c4a';ctx.lineWidth=1;ctx.stroke()}ctx.restore()
}
function hub(ctx,x,y,r){ctx.save();ctx.shadowBlur=6;ctx.shadowColor='#080509';ctx.shadowOffsetY=3;const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.06,x,y,r);g.addColorStop(0,'#ffe8d9');g.addColorStop(.45,'#bc8b70');g.addColorStop(.79,'#f2c9b2');g.addColorStop(1,'#724334');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#e7c3ac';ctx.lineWidth=Math.max(1,r*.07);ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.2,0,TAU);ctx.fillStyle='#492b23';ctx.fill();ctx.restore()}
function flare(ctx,x,y,t,i){const z=Math.pow(Math.max(0,Math.sin(t*.85+i*1.83)),16);if(z<.03)return;ctx.save();ctx.globalCompositeOperation='screen';let g=ctx.createRadialGradient(x,y,0,x,y,21);g.addColorStop(0,'rgba(255,235,209,'+.54*z+')');g.addColorStop(.18,'rgba(255,221,193,'+.34*z+')');g.addColorStop(1,'rgba(255,224,205,0)');ctx.fillStyle=g;ctx.fillRect(x-21,y-21,42,42);ctx.restore()}
function moonPhase(ctx,now,t){
 const epoch=Date.UTC(2000,0,6,18,14),cycle=29.530588853*86400000,phase=((now.getTime()-epoch)%cycle+cycle)%cycle/cycle;
 const cx=627,cy=964,r=89,k=Math.cos(phase*TAU),wax=phase<.5;
 ctx.save();ctx.beginPath();ctx.moveTo(537,972);ctx.bezierCurveTo(538,906,572,871,624,871);ctx.bezierCurveTo(681,872,715,909,716,972);ctx.bezierCurveTo(658,958,593,958,537,972);ctx.closePath();ctx.clip();
 ctx.fillStyle='rgba(11,10,14,.86)';for(let y=Math.floor(cy-r);y<cy+r;y++){let d=Math.abs(y-cy),w=Math.sqrt(Math.max(0,r*r-d*d));if(wax){let x=cx+k*w;ctx.fillRect(cx-w-1,y,x-(cx-w)+1,1.3)}else{let x=cx-k*w;ctx.fillRect(x,y,cx+w-x+1,1.3)}}ctx.restore();
 for(const [x,y,i] of [[626,850,1],[507,924,2],[742,927,3]])flare(ctx,x,y,t*.5,i)
}
export async function setup(){
 const base=await load('haute01-clean.webp');
 return {pivot:[624,634],handStyle:'gold',clock:false,draw(ctx,t,now){
   ctx.drawImage(base,0,0,1254,1254);
   const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
   // Actual local weekday, date, and month. Month retrograde uses the original engraved arc.
   const days=[0,51,103,154,206,257,309];
   hand(ctx,314,637,days[now.getDay()]*Math.PI/180,116,7,10,'sub');hub(ctx,314,637,17);
   hand(ctx,930,640,(now.getDate()-.5)/31*TAU,127,7,10,'sub');hub(ctx,930,640,17);
   hand(ctx,340,371,-Math.PI*.48+(now.getMonth()/11)*Math.PI*.93,93,5,8,'sub');hub(ctx,340,371,13);
   moonPhase(ctx,now,t);
   hand(ctx,624,634,h/12*TAU,350,20,20);hand(ctx,624,634,m/60*TAU,490,15,20);hand(ctx,624,634,s/60*TAU,540,3.8,130,'seconds');hub(ctx,624,634,34);hub(ctx,624,634,16);
   for(let i=0;i<12;i++){let a=i*TAU/12-Math.PI/2;flare(ctx,627+547*Math.cos(a),627+547*Math.sin(a),t,i)}
 }}
}
