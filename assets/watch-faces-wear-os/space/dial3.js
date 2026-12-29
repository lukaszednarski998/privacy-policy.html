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
 const base=await plate('red-nebula-clean.webp');
 const earth=sphere(base,254,610,105),mars=sphere(base,980,737,92),saturn=sphere(base,634,925,59,{y:940,slope:-.24,h:9});
 const gear=gearSprite(base,349,315,93,6,Math.PI*.12);
 return {pivot:[627,608],handStyle:'red',draw(ctx,t,now){
  ctx.drawImage(base,0,0,1254,1254);
  spinDisk(ctx,base,350,319,92,t*.74);
  // Independent wheel in the upper-right opening behind the steel orbital arm.
  drawGear(ctx,gear,890,420,91,-t*.53,[[805,353],[841,332],[889,329],[932,354],[963,399],[971,483],[917,466],[881,431],[838,408],[800,390]],1);
  // Gyroscope hub and lower brass wheels move within separate visible openings.
  spinDisk(ctx,base,625,607,68,t*.61,null,1);
  drawGear(ctx,gear,495,874,60,-t*.65,[[431,859],[472,843],[494,831],[539,853],[531,880],[493,915],[460,921],[427,898]],.68);
  drawGear(ctx,gear,761,877,57,t*.82,[[716,853],[751,842],[793,846],[813,877],[789,916],[745,917],[720,891]],.78);
  drawSphere(ctx,base,earth,t,.57);
  drawSphere(ctx,base,mars,t,.44);
  drawSphere(ctx,base,saturn,t,.72);
 }}
}
