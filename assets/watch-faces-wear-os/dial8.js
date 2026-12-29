const img=(name)=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL(name,import.meta.url)});
export async function setup(){
 const [orig,clean]=await Promise.all([img('8.webp'),img('8-clean.webp')]);
 const base=document.createElement('canvas');base.width=base.height=1254;const b=base.getContext('2d');b.drawImage(orig,0,0,1254,1254);
 // Restore only the diagonal hand footprints, with softly blended edges. The remainder is the supplied original.
 const repair=document.createElement('canvas');repair.width=repair.height=1254;const r=repair.getContext('2d');r.drawImage(clean,0,0,1254,1254);
 const mask=document.createElement('canvas');mask.width=mask.height=1254;const m=mask.getContext('2d');m.filter='blur(8px)';m.fillStyle='white';
 const poly=pts=>{m.beginPath();pts.forEach(([x,y],i)=>i?m.lineTo(x,y):m.moveTo(x,y));m.closePath();m.fill()};
 poly([[274,356],[349,367],[626,544],[668,585],[650,641],[593,643],[540,596],[298,449]]);
 poly([[583,559],[1000,313],[1074,306],[1066,376],[682,622],[653,653],[594,639]]);
 m.beginPath();m.arc(626,609,70,0,Math.PI*2);m.fill();
 r.globalCompositeOperation='destination-in';r.drawImage(mask,0,0);b.drawImage(repair,0,0);
 const fan=(ctx,x,y,r,angle)=>{ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();ctx.rotate(angle);ctx.drawImage(orig,-x,-y,1254,1254);ctx.restore()};
 return {pivot:[626,609],handStyle:'red',draw(ctx,t,now){ctx.drawImage(base,0,0);fan(ctx,285,863,72,t*10.4);fan(ctx,970,863,72,-t*11.2);ctx.save();ctx.fillStyle='#f0eeee';ctx.fillRect(601,416,51,54);ctx.fillStyle='#08090b';ctx.font='bold 51px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),627,444,51);ctx.restore()}};
}
