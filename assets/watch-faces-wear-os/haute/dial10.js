const TAU=Math.PI*2;
const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href;});
function poly(ctx,p){ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.closePath();}
function silver(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(let [x,c] of [[0,'#444a4f'],[.12,'#8e9193'],[.27,'#f8f8ed'],[.43,'#c7c7c3'],[.53,'#64696b'],[.74,'#e1e3df'],[1,'#6b6d6c']])g.addColorStop(x,c);return g}
function hand(ctx,x,y,theta,len,w,sec=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.shadowColor='rgba(0,0,0,.68)';ctx.shadowBlur=6;ctx.shadowOffsetX=4;ctx.shadowOffsetY=4;
 if(sec){poly(ctx,[[0,-len],[-3.4,-len+8],[-3.4,64],[-10,84],[10,84],[3.4,64],[3.4,-len+8]]);let g=ctx.createLinearGradient(-10,0,10,0);g.addColorStop(0,'#7a090b');g.addColorStop(.35,'#eb2824');g.addColorStop(.52,'#ffb6a8');g.addColorStop(.66,'#cc1517');g.addColorStop(1,'#650806');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ff7772';ctx.lineWidth=.9;ctx.stroke();ctx.restore();return;}
 poly(ctx,[[0,-len],[-w,-len+30],[-w,-len*.60],[-w*.57,-len*.15],[-w*.38,8],[w*.38,8],[w*.57,-len*.15],[w,-len*.60],[w,-len+30]]);ctx.fillStyle=silver(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.lineWidth=1.5;ctx.strokeStyle='#e7e7e2';ctx.stroke();
 poly(ctx,[[0,-len+21],[-w*.53,-len+43],[-w*.53,-len*.60],[-w*.35,-len*.29],[w*.35,-len*.29],[w*.53,-len*.60],[w*.53,-len+43]]);ctx.fillStyle='#f0ecdd';ctx.fill();ctx.strokeStyle='#7d807e';ctx.lineWidth=2;ctx.stroke();ctx.restore();
}
function createMask(img,blue){
 const c=document.createElement('canvas');c.width=c.height=1254;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(img,0,0,1254,1254);let d=q.getImageData(0,0,1254,1254),v=d.data;
 for(let y=0;y<1254;y++)for(let x=0;x<1254;x++){
 let i=(y*1254+x)*4,r=v[i],g=v[i+1],b=v[i+2],rad=Math.hypot(x-623,y-625),sat=(Math.max(r,g,b)-Math.min(r,g,b))/Math.max(1,Math.max(r,g,b));
 const inside=rad<435&&rad>58&&y>326&&!(x>478&&x<775&&y<366),a=inside?(blue?Math.max(0,Math.min(1,(b-r*1.28-12)/65)):Math.max(0,Math.min(1,(.34-sat)*4))*Math.min(1,(Math.max(r,g,b)-42)/90)):0;
 v[i]=v[i+1]=v[i+2]=255;v[i+3]=Math.round(255*Math.max(0,a));
 }
 q.putImageData(d,0,0);return c;
}
function reflect(ctx,mask,surface,t,blue){
 const q=surface.getContext('2d');q.clearRect(0,0,1254,1254);
 let a=t*.22+(blue?1:0),cx=623+Math.cos(a)*400,cy=625+Math.sin(a)*400;
 const g=q.createRadialGradient(cx,cy,18,cx,cy,400);g.addColorStop(0,blue?'rgba(130,192,255,.30)':'rgba(255,244,221,.46)');g.addColorStop(.33,blue?'rgba(61,131,244,.14)':'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,1254,1254);q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0);q.globalCompositeOperation='source-over';ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(surface,0,0);ctx.restore();
}
export async function setup(){
 const clean=await load('./assets/haute10-clean.webp'),metal=createMask(clean,false),ocean=createMask(clean,true),surface=document.createElement('canvas');surface.width=surface.height=1254;
 return {pivot:[623,626],clock:false,draw(ctx,t,now){now=now instanceof Date?now:new Date();ctx.drawImage(clean,0,0,1254,1254);
 reflect(ctx,ocean,surface,t,true);reflect(ctx,metal,surface,t,false);
 const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
 hand(ctx,623,626,h*TAU/12,357,21);hand(ctx,623,626,m*TAU/60,507,18);hand(ctx,623,626,s*TAU/60,529,4,true);
 ctx.save();ctx.beginPath();ctx.arc(623,626,15,0,TAU);ctx.clip();ctx.drawImage(clean,0,0,1254,1254);ctx.restore();
 }};
}
