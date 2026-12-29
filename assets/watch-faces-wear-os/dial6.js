const load=(url)=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=new URL(url,import.meta.url).href;});
function rotateRotor(ctx,img,x,y,r,theta){
  ctx.save();
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
  ctx.translate(x,y);ctx.rotate(theta);
  ctx.drawImage(img,-x,-y);
  ctx.restore();
}

function dateDisplay(ctx,now){
 let d=now instanceof Date?now.getDate():new Date().getDate(),x=627,y=926,w=70,h=54;
 ctx.save();ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,4);ctx.clip();
 const g=ctx.createLinearGradient(0,y-h/2,0,y+h/2); g.addColorStop(0,'#020202');g.addColorStop(.55,'#151616');g.addColorStop(1,'#030303');
 ctx.fillStyle=g;ctx.fillRect(x-w/2,y-h/2,w,h);ctx.font='500 52px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#eee';ctx.fillText(String(d).padStart(2,'0'),x,y+1);ctx.restore();
}

export async function setup(){
 const [orig,clean]=await Promise.all([load('6.webp'),load('dial6-clean.webp')]);
 return {pivot:[628,598],handStyle:'silver',draw(ctx,t,now){
   ctx.drawImage(clean,0,0,1254,1254);
   rotateRotor(ctx,orig,335,788,76,t*Math.PI*2*0.94);
   rotateRotor(ctx,orig,919,787,76,-t*Math.PI*2*1.04);
   dateDisplay(ctx,now);
 }};
}
