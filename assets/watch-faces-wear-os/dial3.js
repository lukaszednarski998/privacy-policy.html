const img=()=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=new URL('./dial3-base.webp',import.meta.url)});
const cylinders=[[555,496,45,0],[700,496,45,Math.PI],[547,666,46,2],[718,666,46,5.14],[547,830,47,4],[718,830,47,7.14]];
function shape(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x-r,y-16);ctx.bezierCurveTo(x-r,y-40,x+r,y-40,x+r,y-16);ctx.lineTo(x+r,y+18);ctx.bezierCurveTo(x+r,y+47,x-r,y+47,x-r,y+18);ctx.closePath()}
function piston(ctx,base,t,[x,y,r,p]){
 const d=Math.sin(t*7.2+p)*13, dy=y+d;
 ctx.save();ctx.beginPath();ctx.roundRect(x-r-2,y-45,r*2+4,100,16);ctx.clip();
 // Dark interior of the transparent cylinder, lit by metal reflections.
 const g=ctx.createLinearGradient(x-r,0,x+r,0);g.addColorStop(0,'#2b2424');g.addColorStop(.12,'#665957');g.addColorStop(.22,'#1c1a19');g.addColorStop(.48,'#342b29');g.addColorStop(.74,'#141515');g.addColorStop(.9,'#817371');g.addColorStop(1,'#39302d');
 ctx.fillStyle=g;ctx.fillRect(x-r-4,y-45,2*r+8,104);
 // The original machined piston head, only its isolated silhouette is translated.
 ctx.save();shape(ctx,x,dy,r);ctx.clip();ctx.drawImage(base,0,d,1254,1254);ctx.restore();
 ctx.strokeStyle='rgba(204,182,168,.32)';ctx.lineWidth=2;ctx.strokeRect(x-r+4,y-39,2*r-8,90);
 ctx.restore();
}
const pipeL=[[322,678],[306,725],[278,763],[233,794],[196,824],[190,857],[209,886],[218,933]];
const pipeR=pipeL.map(([x,y])=>[1254-x,y]);
function fluid(ctx,t,points){
 ctx.save();
 // The illuminated liquid follows its glass pipe; translucent travelling pulses
 // leave the original metallic reflections and transparent glass visible.
 function path(){ctx.beginPath();ctx.moveTo(...points[0]);ctx.bezierCurveTo(...points[1],...points[2],...points[3]);ctx.bezierCurveTo(...points[4],...points[5],...points[6]);ctx.quadraticCurveTo(points[7][0]-8,points[7][1]-22,...points[7]);}
 ctx.lineCap='round';ctx.lineJoin='round';path();ctx.lineWidth=10;ctx.strokeStyle='rgba(144,0,9,.40)';ctx.stroke();
 path();ctx.setLineDash([12,36]);ctx.lineDashOffset=-t*155;ctx.lineWidth=6;ctx.strokeStyle='rgba(255,24,31,.64)';ctx.shadowColor='rgba(255,26,32,.8)';ctx.shadowBlur=12;ctx.stroke();ctx.shadowBlur=0;
 path();ctx.setLineDash([4,44]);ctx.lineDashOffset=-t*155;ctx.lineWidth=2.7;ctx.strokeStyle='rgba(255,160,130,.85)';ctx.stroke();ctx.restore()
}
export async function setup(){const base=await img();return {pivot:[627,598],handStyle:'silver',draw(ctx,t,now){ctx.drawImage(base,0,0,1254,1254);for(const c of cylinders)piston(ctx,base,t,c);fluid(ctx,t,pipeL);fluid(ctx,t,pipeR);ctx.save();ctx.fillStyle='#111418';ctx.fillRect(585,995,84,54);ctx.fillStyle='#f8f6f1';ctx.font='52px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),627,1023);ctx.restore()}}}
