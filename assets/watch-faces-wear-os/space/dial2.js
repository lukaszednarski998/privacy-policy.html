const TAU=Math.PI*2;
const plate=(f)=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=new URL('./assets/'+f,import.meta.url)});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function polygon(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function sphere(base,x,y,r,ring=null){
 const d=Math.round(2*r);const c=canvas(d,d),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(base,x-r,y-r,2*r,2*r,0,0,d,d);
 if(ring){ // Clear the front ring from the animated texture; it is composited back from the pristine plate after sphere rotation.
   const img=ctx.getImageData(0,0,d,d),orig=new Uint8ClampedArray(img.data);
   for(let i=0;i<d;i++){let px=x-r+i;
    let mid=ring.y+ring.slope*(px-x);
    for(let j=0;j<d;j++){let py=y-r+j;if(Math.abs(py-mid)>ring.h)continue;
     let top=Math.max(0,Math.floor(mid-y+r-ring.h-3)),btm=Math.min(d-1,Math.ceil(mid-y+r+ring.h+3));
     let a=Math.max(0,Math.min(1,(j-top)/(btm-top)));
     let k=(j*d+i)*4,k0=(top*d+i)*4,k1=(btm*d+i)*4;
     for(let q=0;q<3;q++)img.data[k+q]=orig[k0+q]*(1-a)+orig[k1+q]*a
    }
   }ctx.putImageData(img,0,0)
 }
 return {c,x,y,r,d,ring}
}
function drawSphere(ctx,base,s,t,speed,phase=0){
 const {c,x,y,r,ring}=s;
 // Rotate only the original sharp photographic crop. A modest axial rocking
 // angle keeps each sphere seated in its holder without fabricating a hidden
 // hemisphere. The planet's outline, holder, and dial remain stationary.
 const a=Math.sin(t*speed+phase)*(ring?.095:.29);
 ctx.save();ctx.beginPath();ctx.arc(x,y,r-3,0,TAU);ctx.clip();
 ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(c,-r,-r,r*2,r*2);ctx.restore();
 if(ring){ctx.save();ctx.beginPath();ctx.arc(x,y,r+1,0,TAU);ctx.clip();ctx.beginPath();ctx.moveTo(x-r-3,ring.y-ring.slope*r-ring.h);ctx.lineTo(x+r+3,ring.y+ring.slope*r-ring.h);ctx.lineTo(x+r+3,ring.y+ring.slope*r+ring.h);ctx.lineTo(x-r-3,ring.y-ring.slope*r+ring.h);ctx.closePath();ctx.clip();ctx.drawImage(base,0,0,1254,1254);ctx.restore()}
}
function spinDisk(ctx,base,x,y,r,angle,clip=null,sy=1){
 ctx.save();if(clip){polygon(ctx,clip);ctx.clip()}ctx.beginPath();ctx.ellipse(x,y,r,r*sy,0,0,TAU);ctx.clip();
 ctx.translate(x,y);ctx.scale(1,sy);ctx.rotate(angle);ctx.scale(1,1/sy);ctx.translate(-x,-y);
 ctx.drawImage(base,0,0,1254,1254);ctx.restore()
}
function gearSprite(base,x,y,r,wedges=5,angle=-Math.PI*.6,sy=1){
 const n=Math.ceil(r*2+4),c=canvas(n,n),gc=c.getContext('2d'),m=n/2;
 // Build a detailed circular gear from the original visible sculpted sector.
 for(let i=0;i<wedges;i++){gc.save();gc.translate(m,m);gc.rotate(i*TAU/wedges);gc.beginPath();gc.moveTo(0,0);gc.arc(0,0,r,angle-.018,angle+TAU/wedges+.018);gc.closePath();gc.clip();gc.scale(1,1/sy);gc.drawImage(base,-x,-y,1254,1254);gc.restore()}
 return c
}
function drawGear(ctx,g,x,y,r,a,clip,sy=1){
 ctx.save();if(clip){polygon(ctx,clip);ctx.clip()}ctx.beginPath();ctx.ellipse(x,y,r,r*sy,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(1,sy);ctx.rotate(a);ctx.drawImage(g,-r,-r,r*2,r*2);ctx.restore()
}
export async function setup(){
 const base=await plate('blue-orbit-clean.webp');
 const earth=sphere(base,235,607,111),moon=sphere(base,895,289,57),saturn=sphere(base,1023,620,79,{y:645,slope:-.52,h:17}),globe=sphere(base,626,604,130);
 const gear=gearSprite(base,336,308,90,6,Math.PI*.07);
 return {pivot:[627,612],handStyle:'blue',draw(ctx,t,now){
  ctx.drawImage(base,0,0,1254,1254);
  // Upper regulator's inner brass wheel and spokes rotate inside fixed polished cage.
  spinDisk(ctx,base,337,307,98,t*.68);
  // Exposed brass gears beneath the structural ribs use the original photographed gear texture;
  // individual windows leave every silver bridge stationary.
  drawGear(ctx,gear,622,900,117,-t*.58,[[509,930],[566,909],[626,922],[688,917],[749,939],[715,984],[674,1013],[579,1007],[533,987]],.94);
  drawGear(ctx,gear,463,582,72,t*.8,[[409,513],[451,508],[484,526],[466,550],[465,586],[420,580]],1);
  drawGear(ctx,gear,931,830,55,-t*.67,[[897,779],[921,763],[949,775],[966,808],[950,865],[931,870],[911,834]],1);
  drawSphere(ctx,base,earth,t,.65);
  drawSphere(ctx,base,moon,t,.51);
  drawSphere(ctx,base,saturn,t,.40);
  drawSphere(ctx,base,globe,t,.31);
 }}
}
