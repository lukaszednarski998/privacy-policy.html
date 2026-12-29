const load=n=>new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/'+n,import.meta.url).href});
const TAU=Math.PI*2;
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function spin(ctx,im,x,y,r,a,windows){ctx.save();ctx.beginPath();for(const z of windows){if(z.length===4){ctx.moveTo(z[0],z[1]);ctx.arc(z[0],z[1],z[2],0,TAU)}else{z.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath()}}ctx.clip();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(im,-x,-y,1254,1254);ctx.restore()}
function hand(ctx,x,y,a,L,w,tail=20,lume=true){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowBlur=8;ctx.shadowOffsetX=3;ctx.shadowOffsetY=5;ctx.shadowColor='rgba(0,0,0,.8)';
 let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#775013');g.addColorStop(.13,'#fff1a1');g.addColorStop(.28,'#b7832c');g.addColorStop(.56,'#ffe9a4');g.addColorStop(.82,'#e4ad43');g.addColorStop(1,'#71420a');
 poly(ctx,[[-w,tail],[-w,-L*.30],[-w*.8,-L*.82],[0,-L],[w*.8,-L*.82],[w,-L*.3],[w,tail]]);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#6f4414';ctx.lineWidth=1.8;ctx.stroke();
 if(lume){poly(ctx,[[-w*.55,-L*.28],[-w*.48,-L*.82],[0,-L*.92],[w*.48,-L*.82],[w*.55,-L*.28]]);ctx.fillStyle='#f7f0d7';ctx.fill();ctx.strokeStyle='#fff9e8';ctx.lineWidth=1.5;ctx.stroke()}ctx.restore()
}
function center(ctx,x,y,r){ctx.save();ctx.shadowBlur=9;ctx.shadowColor='#000';ctx.shadowOffsetY=3;ctx.beginPath();ctx.arc(x,y,r,0,TAU);const g=ctx.createConicGradient?ctx.createConicGradient(0,x,y):ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);for(const [p,c] of [[0,'#ba7c29'],[.2,'#fff3b3'],[.38,'#9a5914'],[.62,'#edc879'],[.8,'#6e4213'],[1,'#ba7c29']])g.addColorStop(p,c);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#ffe2a1';ctx.lineWidth=3;ctx.stroke();ctx.restore()}
function gear(ctx,x,y,r,teeth,a,windows){ctx.save();ctx.beginPath();for(const p of windows){p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}ctx.clip();ctx.translate(x,y);ctx.rotate(a);let g=ctx.createRadialGradient(0,0,r*.5,0,0,r);g.addColorStop(0,'#483426');g.addColorStop(.58,'#b57e28');g.addColorStop(.84,'#e6b958');g.addColorStop(.94,'#fcdf85');g.addColorStop(1,'#7d4a0b');ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<teeth*4;i++){let q=i/teeth/4*TAU,rr=r*(i%4===0||i%4===3?.89:1);ctx.lineTo(Math.cos(q)*rr,Math.sin(q)*rr)}ctx.closePath();ctx.arc(0,0,r*.72,0,TAU,true);ctx.fill('evenodd');ctx.restore()}
function sparkle(ctx,x,y,t,i,r=19){let z=Math.pow(Math.max(0,Math.sin(t*.72+i*1.77)),24);if(z<.035)return;ctx.save();ctx.globalCompositeOperation='screen';let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,'+.78*z+')');g.addColorStop(.15,'rgba(255,246,218,'+.46*z+')');g.addColorStop(1,'rgba(255,232,180,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.strokeStyle='rgba(255,255,255,'+.62*z+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-r*.65,y);ctx.lineTo(x+r*.65,y);ctx.moveTo(x,y-r*.65);ctx.lineTo(x,y+r*.65);ctx.stroke();ctx.restore()}
export async function setup(){
 const base=await load('gold08-base.webp');
 const gearL=[[[251,502],[323,486],[384,511],[399,537],[352,567],[315,554],[266,567]],[[242,690],[300,709],[350,713],[435,670],[466,652],[443,711],[394,754],[318,772],[255,741]]];
 const gearR=[[[687,452],[737,411],[807,397],[852,415],[810,448],[752,471]],[[716,647],[775,661],[834,646],[864,670],[839,711],[773,723],[711,685]]];
 const balance=[[[491,802],[560,770],[630,767],[713,788],[751,835],[721,860],[666,833],[625,829],[566,858],[520,862]],[[492,909],[547,933],[579,934],[600,987],[561,982],[525,957]],[[673,933],[716,913],[749,910],[727,966],[671,997],[658,980]]];
 return {pivot:[625,617],handStyle:'gold',clock:false,draw(ctx,t,now){
   ctx.drawImage(base,0,0,1254,1254);
   // Partial mechanical gear teeth animate in visible windows, while original bridges and rubies stay fixed.
   gear(ctx,327,626,151,35,-t*.58,gearL);gear(ctx,780,548,133,31,t*.68,gearR);
   // Balance wheel: rotate only behind the fixed bridge, with realistic alternating motion.
   spin(ctx,base,626,871,160,Math.sin(t*7.9)*.35,balance);
   for(let i=0;i<12;i++){const a=i*TAU/12-Math.PI/2;sparkle(ctx,627+525*Math.cos(a),627+525*Math.sin(a),t,i,21);for(let n=0;n<3;n++){let q=a+.08*(n-1);sparkle(ctx,627+600*Math.cos(q),627+600*Math.sin(q),t,i*3+n,10)}}
   const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
   hand(ctx,625,617,h/12*TAU,322,25,24);hand(ctx,625,617,m/60*TAU,459,19,25);hand(ctx,625,617,s/60*TAU,493,4,91,false);center(ctx,625,617,35);center(ctx,625,617,23)
 }}
}
