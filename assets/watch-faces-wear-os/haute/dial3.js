const TAU=Math.PI*2;
const load=n=>new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/'+n,import.meta.url).href});
function path(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function hand(ctx,x,y,a,L,w,tail=16,style='main'){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowBlur=8;ctx.shadowOffsetX=3;ctx.shadowOffsetY=5;ctx.shadowColor='rgba(0,0,0,.8)';
 let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#755018');g.addColorStop(.14,'#ffe6a0');g.addColorStop(.33,'#bb812c');g.addColorStop(.58,'#fff4c2');g.addColorStop(.84,'#e5af51');g.addColorStop(1,'#73400d');
 path(ctx,[[-w,tail],[-w,-L*.30],[-w*.7,-L*.81],[0,-L],[w*.7,-L*.81],[w,-L*.30],[w,tail]]);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#795016';ctx.lineWidth=1.6;ctx.stroke();
 if(style==='main'){path(ctx,[[-w*.54,-L*.22],[-w*.49,-L*.52],[0,-L*.91],[w*.49,-L*.52],[w*.54,-L*.22]]);ctx.fillStyle='#090d12';ctx.fill();ctx.strokeStyle='#393938';ctx.lineWidth=1;ctx.stroke()}ctx.restore()
}
function hub(ctx,x,y,r){ctx.save();ctx.shadowBlur=7;ctx.shadowColor='#000';ctx.shadowOffsetY=3;const g=ctx.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);g.addColorStop(0,'#fff2bb');g.addColorStop(.45,'#bd8e39');g.addColorStop(.75,'#f5cb6b');g.addColorStop(1,'#754712');ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#f6d17a';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
function clip(ctx,windows){ctx.beginPath();for(const p of windows){p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}ctx.clip()}
function spin(ctx,im,x,y,a,windows){ctx.save();clip(ctx,windows);ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(im,-x,-y,1254,1254);ctx.restore()}
function flare(ctx,x,y,t,i){const z=Math.pow(Math.max(0,Math.sin(t*.89+i*1.77)),16);if(z<.035)return;ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(x,y,0,x,y,24);g.addColorStop(0,'rgba(255,241,191,'+.7*z+')');g.addColorStop(.18,'rgba(255,226,151,'+.40*z+')');g.addColorStop(1,'rgba(255,221,150,0)');ctx.fillStyle=g;ctx.fillRect(x-24,y-24,48,48);ctx.restore()}
function gear(ctx,x,y,r,teeth,a,windows,silver=false){ctx.save();clip(ctx,windows);ctx.translate(x,y);ctx.rotate(a);let g=ctx.createRadialGradient(0,0,r*.56,0,0,r);g.addColorStop(0,silver?'#323b43':'#5f4020');g.addColorStop(.62,silver?'#667075':'#b67d29');g.addColorStop(.85,silver?'#a1a7a9':'#f0c868');g.addColorStop(.95,silver?'#d0d1cb':'#fff0ae');g.addColorStop(1,silver?'#5e6770':'#94601e');ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<teeth*4;i++){let q=i/teeth/4*TAU,rr=r*(i%4===0||i%4===3?.92:1);ctx.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}ctx.closePath();ctx.arc(0,0,r*.82,0,TAU,true);ctx.fill('evenodd');ctx.restore()}
export async function setup(){
 const base=await load('haute03-clean.webp');
 // Fixed structural bridges are never rotated; only visible tooth-track windows and balance aperture move.
 const gearTop=[[[890,257],[955,260],[1017,297],[1055,345],[1041,379],[1003,356],[978,330],[924,307],[880,314]],[[1074,427],[1098,465],[1090,522],[1056,562],[1014,577],[980,556],[1001,529],[1034,512],[1048,472]],[[735,429],[756,398],[787,387],[799,419],[791,446],[770,476],[759,512],[729,492]]];
 const gearSilver=[[[887,944],[926,918],[970,887],[998,872],[991,922],[960,973],[916,1014],[859,1042],[818,1042],[835,1014]],[[714,990],[759,1034],[791,1044],[786,1080],[734,1060],[687,1032]]];
 const balance=[[[247,758],[293,727],[355,712],[411,735],[450,765],[464,809],[435,821],[398,778],[355,760],[313,768],[280,788]],[[219,845],[249,851],[259,902],[279,948],[314,973],[306,1003],[268,981],[236,941]],[[370,965],[417,937],[447,889],[476,876],[477,925],[445,967],[395,1004],[370,1000]]];
 return {pivot:[627,636],handStyle:'gold',clock:false,draw(ctx,t,now){
 ctx.drawImage(base,0,0,1254,1254);
 gear(ctx,912,441,178,42,t*.52,gearTop);gear(ctx,801,898,181,48,-t*.47,gearSilver,true);
 spin(ctx,base,359,857,Math.sin(t*7.6)*.32,balance);
 for(const [x,y,i] of [[256,535,1],[326,663,2],[870,396,3],[805,806,4],[359,858,5]])flare(ctx,x,y,t,i);
 for(let i=0;i<12;i++){let a=i*TAU/12-Math.PI/2;flare(ctx,627+557*Math.cos(a),627+557*Math.sin(a),t,i+5)}
 const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
 hand(ctx,627,636,h/12*TAU,361,26,22);hand(ctx,627,636,m/60*TAU,491,20,23);hand(ctx,627,636,s/60*TAU,525,3.6,100,'seconds');hub(ctx,627,636,39);hub(ctx,627,636,22)
 }}
}
