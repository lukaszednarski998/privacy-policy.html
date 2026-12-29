const load=(name)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL('./assets/celestial-clean.webp',import.meta.url).href});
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
 const img=await load('celestial-clean.webp');
 // Preserve the armillary front crossbars by reconstructing only the hidden surface strip
 // from adjacent bands of the same original planet before compositing animation frames.
 const solaris=await new Promise((resolve,reject)=>{let a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL('./assets/solaris-clean.webp',import.meta.url).href});
 const e=sprite(solaris,628,229,109);
 const sat=sprite(img,1015,628,74);
 function draw(ctx,t,now){
   ctx.drawImage(img,0,0,1254,1254);
   spin(ctx,img,380,315,43,-t*.12);
   spin(ctx,img,839,342,34,t*.16);
   spin(ctx,img,292,607,94,t*.18);shade(ctx,292,607,94);
   spin(ctx,img,325,913,39,-t*.20);shade(ctx,325,913,39);
   spin(ctx,img,939,865,46,t*.23);shade(ctx,939,865,46);
   spinSprite(ctx,e,626,424,77,t*.19);shade(ctx,626,424,77);
   preserve(ctx,img,[[541,432],[559,441],[594,449],[627,451],[659,450],[692,441],[711,431],[717,440],[696,453],[663,461],[627,463],[589,461],[553,453],[535,442]]);
   preserve(ctx,img,[[615,471],[634,471],[642,491],[634,505],[618,505],[610,491]]);
   spinSprite(ctx,sat,1015,628,74,Math.sin(t*.63)*.095);shade(ctx,1015,628,74);
   // Saturn's physical ring passes IN FRONT of the sphere; composite the fixed visible ring.
   preserve(ctx,img,[[926,640],[951,647],[991,633],[1020,623],[1051,610],[1091,589],[1102,629],[1068,648],[1035,660],[1001,677],[969,688],[930,692]]);
   // Mechanical cogs rotate separately beneath the static armillary and bridge.
   spin(ctx,img,627,637,54,-t*.72);
   spin(ctx,img,848,810,29,t*.95);
   spin(ctx,img,414,808,25,-t*.83);
   // Original central solar orb glows, with orbit crossbars left in front.
   spin(ctx,img,627,889,46,t*.36);
   sunGlow(ctx,627,889,48,t);
   glint(ctx,416,809,22,t);glint(ctx,848,804,22,-t);
 }
 return {draw,pivot:[625,625],handStyle:'gold'}
}
