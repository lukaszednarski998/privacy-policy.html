const load=(name)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL('./assets/solaris-clean.webp',import.meta.url).href});
const TAU=Math.PI*2;
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU)}
function spin(ctx,im,x,y,r,a,ry=r){
  ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(r,ry);ctx.rotate(a);ctx.scale(1/r,1/ry);ctx.drawImage(im,-x,-y,1254,1254);ctx.restore()
}
function sprite(im,x,y,r,edit){
 const c=document.createElement('canvas');c.width=c.height=Math.round(r*2);
 const q=c.getContext('2d');q.drawImage(im,x-r,y-r,r*2,r*2,0,0,c.width,c.height);if(edit)edit(q,c);return c;
}
function spinSprite(ctx,s,x,y,r,a,ry=r){
 ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(r,ry);ctx.rotate(a);ctx.drawImage(s,-1,-1,2,2);ctx.restore()
}
function shade(ctx,x,y,r,strength=.24){
 ctx.save();circle(ctx,x,y,r);ctx.clip();
 const shade=ctx.createRadialGradient(x-.32*r,y-.38*r,r*.12,x+.16*r,y+.20*r,r*1.25);
 shade.addColorStop(0,'rgba(255,244,218,.04)');shade.addColorStop(.64,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(0,0,0,'+strength+')');
 ctx.fillStyle=shade;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
}
function sunGlow(ctx,x,y,r,t) {
 const amp=.2+.08*Math.sin(t*2.7)+.035*Math.sin(t*7.3);
 ctx.save();ctx.globalCompositeOperation='screen';
 const g=ctx.createRadialGradient(x,y,r*.58,x,y,r*1.26);
 g.addColorStop(0,'rgba(255,187,15,0)');g.addColorStop(.42,'rgba(255,167,5,'+(amp*.75)+')');g.addColorStop(.67,'rgba(255,108,0,'+(amp*.34)+')');g.addColorStop(1,'rgba(255,147,0,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r*1.3,y-r*1.3,r*2.6,r*2.6);
 // Short moving solar prominences around the existing rim.
 for(let k=0;k<8;k++){const a=t*.22+k*TAU/8,phase=.5+.5*Math.sin(t*2.1+k*2.39),cx=x+Math.cos(a)*r*.94,cy=y+Math.sin(a)*r*.94,rr=r*(.07+.08*phase);let h=ctx.createRadialGradient(cx,cy,0,cx,cy,rr);h.addColorStop(0,'rgba(255,219,78,'+(.35*phase)+')');h.addColorStop(1,'rgba(255,138,0,0)');ctx.fillStyle=h;ctx.fillRect(cx-rr,cy-rr,rr*2,rr*2)}
 ctx.restore()
}
function preserve(ctx,img,p){
 ctx.save();ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.drawImage(img,0,0,1254,1254);ctx.restore()
}
// Small independent indicator jewels on gears/rings, using specular sweep instead of recoloring whole plate.
function glint(ctx,x,y,r,t){
 let a=t*.9;ctx.save();ctx.globalCompositeOperation='screen';const cx=x+Math.cos(a)*r*.34,cy=y+Math.sin(a)*r*.34;
 const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r*.64);g.addColorStop(0,'rgba(255,205,126,.19)');g.addColorStop(1,'rgba(255,165,33,0)');ctx.fillStyle=g;ctx.fillRect(cx-r,cy-r,r*2,r*2);ctx.restore()
}
export async function setup(){
 const img=await load('solaris-clean.webp');
 function draw(ctx,t,now){
   ctx.drawImage(img,0,0,1254,1254);
   // Surface rotations use only each individual sphere's exact image.
   spin(ctx,img,628,229,109,t*.20);shade(ctx,628,229,109);
   spin(ctx,img,920,288,50,-t*.11);
   spin(ctx,img,964,719,71,t*.19);shade(ctx,964,719,71);
   // The front moon/planet pivot pins are fixed to the orbital system.
   preserve(ctx,img,[[931,319],[952,315],[968,326],[974,343],[956,361],[932,356],[926,338]]);
   preserve(ctx,img,[[894,771],[912,768],[932,786],[926,805],[905,813],[886,798]]);
   // Left balance escapement and underlay cog turn independently while surrounding bridge is fixed.
   spin(ctx,img,305,594,176,t*.37);
   spin(ctx,img,305,594,104,-t*.94);
   // Separate small center cog rotates within the fixed black supporting bridge.
   spin(ctx,img,628,610,37,t*.62);
   // Sun's texture and flame rim rotate and flicker rather than the dial or logo.
   spin(ctx,img,623,996,109,-t*.18);sunGlow(ctx,623,996,110,t);glint(ctx,305,594,25,t);
 }
 return {draw,pivot:[628,605],handStyle:'gold'}
}
