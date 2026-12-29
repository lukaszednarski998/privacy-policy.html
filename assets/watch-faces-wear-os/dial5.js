const load=(url)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=new URL(url,import.meta.url).href;});
function path(ctx,points){ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();}
function gearSprite(size,teeth,spokes){
 const c=document.createElement('canvas');c.width=c.height=size*2+16;
 const x=c.getContext('2d'),R=size,P=size+8;
 x.translate(P,P);
 const brushed=x.createLinearGradient(-R,-R,R,R);
 for(let [p,col] of [[0,'#444443'],[.12,'#8c8d89'],[.31,'#eceae6'],[.46,'#9b9996'],[.62,'#393939'],[.77,'#bbbcb9'],[1,'#686664']])brushed.addColorStop(p,col);
 x.beginPath();
 for(let i=0;i<teeth;i++){
  for(let j=0;j<4;j++){
   const a=(i+j/4)*Math.PI*2/teeth,rr=(j===1||j===2)?R:R*.925;
   x.lineTo(rr*Math.cos(a),rr*Math.sin(a));
  }
 }
 x.closePath(); x.fillStyle=brushed;x.fill();x.strokeStyle='#e2e0db';x.lineWidth=1.5;x.stroke();
 x.globalCompositeOperation='destination-out'; x.beginPath();x.arc(0,0,R*.77,0,Math.PI*2);x.fill();x.globalCompositeOperation='source-over';
 x.strokeStyle='#363635';x.lineWidth=3;x.beginPath();x.arc(0,0,R*.79,0,Math.PI*2);x.stroke();
 x.strokeStyle='#d2d1cc';x.lineWidth=1;x.beginPath();x.arc(0,0,R*.82,0,Math.PI*2);x.stroke();
 for(let i=0;i<spokes;i++){
  x.save();x.rotate(i*2*Math.PI/spokes);
  const g=x.createLinearGradient(-R*.1,0,R*.14,0);
  g.addColorStop(0,'#3b3c3b');g.addColorStop(.28,'#b1b1ad');g.addColorStop(.55,'#eeece7');g.addColorStop(1,'#777773');
  path(x,[[-R*.16,R*.25],[-R*.095,R*.82],[R*.115,R*.82],[R*.17,R*.25]]);
  x.fillStyle=g;x.fill();x.strokeStyle='#b9b8b2';x.lineWidth=1;x.stroke(); x.restore();
 }
 const g=x.createRadialGradient(-R*.04,-R*.06,1,0,0,R*.31);
 g.addColorStop(0,'#dcdad4');g.addColorStop(.54,'#777');g.addColorStop(.66,'#c7c7c3');g.addColorStop(.82,'#333');g.addColorStop(1,'#a4a19d');
 x.beginPath();x.arc(0,0,R*.31,0,Math.PI*2);x.fillStyle=g;x.fill();
 return c;
}
function sourceGear(img,x,y,r,sectors,a){
 const c=document.createElement('canvas');c.width=c.height=(r+8)*2;
 const q=c.getContext('2d'),p=r+8; q.translate(p,p);
 const width=2*Math.PI/sectors;
 for(let i=0;i<sectors;i++){
   q.save();q.rotate(i*width);
   q.beginPath();q.moveTo(0,0);q.arc(0,0,r,a-width/2-.012,a+width/2+.012);q.closePath();q.clip();
   q.drawImage(img,-x,-y);
   q.restore();
 }
 return c;
}
function drawGear(ctx,img,sprite,x,y,r,theta,visible,hubRadius){
 ctx.save();
 path(ctx,visible);ctx.clip();
 ctx.beginPath();ctx.arc(x,y,r+2,0,Math.PI*2);ctx.clip();
 const bg=ctx.createRadialGradient(x,y,0,x,y,r);
 bg.addColorStop(0,'#282826');bg.addColorStop(1,'#10100f');
 ctx.beginPath();ctx.arc(x,y,r+1,0,2*Math.PI);ctx.fillStyle=bg;ctx.fill();
 ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.drawImage(sprite,-sprite.width/2,-sprite.height/2);ctx.restore();
 ctx.beginPath();ctx.arc(x,y,hubRadius,0,Math.PI*2);ctx.clip();ctx.drawImage(img,0,0);ctx.restore();
}

function dateDisplay(ctx,now){
 let d=now instanceof Date?now.getDate():new Date().getDate(),x=627,y=1026,w=84,h=55;
 ctx.save();ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,4);ctx.clip();
 const g=ctx.createLinearGradient(0,y-h/2,0,y+h/2); g.addColorStop(0,'#020202');g.addColorStop(.55,'#151616');g.addColorStop(1,'#030303');
 ctx.fillStyle=g;ctx.fillRect(x-w/2,y-h/2,w,h);ctx.font='500 52px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#eee';ctx.fillText(String(d).padStart(2,'0'),x,y+1);ctx.restore();
}

export async function setup(){
 const [orig,clean]=await Promise.all([load('5.webp'),load('dial5-clean.webp')]);
 const gears=[sourceGear(orig,512,885,117,6,-Math.PI*0.36),sourceGear(orig,752,930,88,6,Math.PI*.2),gearSprite(38,18,5)];
 return {pivot:[625,615],handStyle:'silver',draw(ctx,t,now){
  ctx.drawImage(clean,0,0,1254,1254);
  drawGear(ctx,orig,gears[0],512,885,117,t*1.6,[[386,900],[421,861],[445,837],[477,806],[507,775],[548,760],[583,775],[609,800],[621,842],[602,859],[587,906],[552,934],[500,960],[471,990],[453,1008],[418,1010],[386,981]],32);
  drawGear(ctx,orig,gears[1],752,930,88,-t*2.15,[[716,972],[761,931],[796,880],[817,871],[843,899],[845,964],[822,1000],[782,1024],[744,1019],[704,994]],27);
  drawGear(ctx,orig,gears[2],666,774,38,-t*2.67,[[627,734],[675,729],[700,747],[692,767],[664,793],[641,805],[628,779]],17);
   dateDisplay(ctx,now);
 }};
}
