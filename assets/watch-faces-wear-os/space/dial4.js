const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href;});
const TAU=Math.PI*2;
function path(ctx,p){ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}
function sphereAtlas(src,p){
 const {x,y,r,sat,limit}=p;
 const n=48,d=Math.ceil(r*2),atlas=document.createElement('canvas');
 atlas.width=d*8;atlas.height=d*6;
 const out=atlas.getContext('2d');const im=src.data,w=src.width,h=src.height;
 function ringAt(px,py){const line=448-(px-270)*.38;return py>line-3&&py<line+18;}
 function tex(px,py,c){let xi=Math.max(0,Math.min(w-2,Math.floor(px))),yi=Math.max(0,Math.min(h-2,Math.floor(py))),a=px-xi,b=py-yi;
  let j=(yi*w+xi)*4+c;
  return (im[j]*(1-a)+im[j+4]*a)*(1-b)+(im[j+w*4]*(1-a)+im[j+w*4+4]*a)*b;
 }
 for(let k=0;k<n;k++){
   const data=out.createImageData(d,d),a=data.data,phase=k*TAU/n;
   for(let j=0;j<d;j++)for(let i=0;i<d;i++){
      const u=(i+.5-d/2)/r,v=(j+.5-d/2)/r,z2=1-u*u-v*v;
      if(z2<0)continue;
      const py=y+v*r,px=x+u*r;
      if(limit!==undefined&&py>=limit)continue;
      if(sat&&ringAt(px,py))continue;
      const lat=Math.sqrt(Math.max(0,1-v*v)),lon=Math.asin(Math.max(-1,Math.min(1,u/lat)));
      const turn=lon+.48*Math.sin(phase)*Math.cos(lon)**2; const us=lat*Math.sin(turn), zs=Math.sqrt(Math.max(0,1-us*us-v*v));
      let sx=x+us*r,sy=py;
      if(sat){sx=x+lat*Math.sin(lon+.26*Math.sin(phase))*r;sy=py;}
      if(sat&&ringAt(sx,sy)){
        sx=px;sy=py;
      }
      if(limit!==undefined&&sy>=limit-1)sy=limit-1;
      // Preserve source's directional illumination rather than rotating the light with the texture.
      const zo=Math.sqrt(z2),light=(z,q)=>.45+.55*Math.max(0,.82*z-.26*q-.17*v);
      let fac=sat?1:Math.max(.78,Math.min(1.28,light(zo,u)/light(zs,us)));
      const idx=(j*d+i)*4;
      for(let c=0;c<3;c++)a[idx+c]=Math.min(255,tex(sx,sy,c)*fac);
      a[idx+3]=Math.min(255,Math.max(0,(r-Math.hypot(i+.5-d/2,j+.5-d/2))*255));
   }
   out.putImageData(data,(k%8)*d,Math.floor(k/8)*d);
 }
 return {...p,atlas,d,n};
}
function drawSphere(ctx,p,t){
 const index=((Math.floor(t*p.speed*p.n)%p.n)+p.n)%p.n;
 ctx.drawImage(p.atlas,(index%8)*p.d,Math.floor(index/8)*p.d,p.d,p.d,p.x-p.d/2,p.y-p.d/2,p.d,p.d);
}
function wheel(ctx,img,x,y,r,t){
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();ctx.translate(x,y);ctx.rotate(t);ctx.drawImage(img,-x,-y);ctx.restore();
}
function glow(ctx,x,y,rot,color,t,phase,half=52,width=15){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);
 const pulse=.5+.5*Math.sin(t*2.7+phase)+.1*Math.sin(t*9+phase);
 ctx.globalCompositeOperation='screen';
 const a=.1+.13*pulse;
 ctx.globalAlpha=a;
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(.33,color);g.addColorStop(1,'rgba(0,0,0,0)');
 ctx.save();ctx.scale(width,half);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 // Traveling filament glow remains confined to the existing glass tube.
 ctx.globalAlpha=.10+.13*pulse;
 const f=ctx.createLinearGradient(0,-half,0,half);
 const travel=(t*.33+phase*.6)%1;
 f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(Math.max(.001,travel-.18),'rgba(0,0,0,0)');f.addColorStop(Math.max(.002,Math.min(.998,travel)),color);f.addColorStop(Math.min(.999,travel+.18),'rgba(0,0,0,0)');f.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=f;ctx.fillRect(-width*.55,-half,width*1.1,half*2);
 ctx.restore();
}
function date(ctx,now){
 const d=now instanceof Date?now.getDate():new Date().getDate();
 ctx.save();path(ctx,[[572,1041],[587,1023],[671,1023],[684,1040],[684,1078],[670,1094],[587,1094],[572,1078]]);ctx.clip();
 const bg=ctx.createRadialGradient(628,1058,3,628,1058,59);bg.addColorStop(0,'#2c1203');bg.addColorStop(1,'#0e0603');ctx.fillStyle=bg;ctx.fillRect(565,1015,127,85);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='300 66px Arial, sans-serif';ctx.fillStyle='rgba(255,87,0,.38)';ctx.shadowBlur=12;ctx.shadowColor='#ff5a00';ctx.fillText(String(d).padStart(2,'0'),628,1058,85);
 ctx.shadowBlur=6;ctx.strokeStyle='#ffa936';ctx.lineWidth=2;ctx.strokeText(String(d).padStart(2,'0'),628,1058,85);ctx.shadowBlur=0;ctx.strokeStyle='#fff0a0';ctx.lineWidth=1.2;ctx.setLineDash([1.2,2.1]);ctx.strokeText(String(d).padStart(2,'0'),628,1058,85);ctx.restore();
}
export async function setup(){
 const clean=await load('assets/lunar-clean.webp');
 const c=document.createElement('canvas');c.width=c.height=1254;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(clean,0,0,1254,1254);let source=ctx.getImageData(0,0,1254,1254);
 const planets=[
  {x:633,y:437,r:96,speed:.022,limit:507},
  {x:845,y:344,r:59,speed:-.018},
  {x:324,y:430,r:55,speed:.038,sat:true},
  {x:302,y:648,r:41,speed:.022},
  {x:440,y:728,r:33,speed:-.018},
  {x:932,y:640,r:84,speed:.025,limit:721},
 ].map(x=>sphereAtlas(source,x));
 return {pivot:[627,627],handStyle:'gold',draw(ctx,t,now){
    ctx.drawImage(clean,0,0,1254,1254);
    // Balance wheel spins under its fixed circular frame.
    wheel(ctx,clean,628,874,111,t*.9);
    for(const p of planets)drawSphere(ctx,p,t);
    glow(ctx,303,272,Math.PI*.23,'#ff7608',t,.5,59,15);
    glow(ctx,958,270,-Math.PI*.23,'#ff7b12',t,1.9,59,15);
    glow(ctx,141,603,0,'#ff7414',t,2.5,73,11);
    glow(ctx,1117,603,0,'#ff7414',t,4,73,11);
    glow(ctx,258,892,-Math.PI*.22,'#07ffec',t,5,62,20);
    glow(ctx,999,897,Math.PI*.22,'#05ffe9',t,3,62,20);
    date(ctx,now);
 }};
}
