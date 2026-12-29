const TAU=Math.PI*2;
const plate=f=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=new URL('./assets/'+f,import.meta.url)});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function disk(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU)}
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function silver(ctx,w){let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#61666b');g.addColorStop(.15,'#b0b4b8');g.addColorStop(.38,'#f8f6f1');g.addColorStop(.5,'#c9cbce');g.addColorStop(.64,'#fcfcfa');g.addColorStop(1,'#51575c');return g}
function hand(ctx,x,y,a,L,w,red=false,accent=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 if(red){ctx.shadowColor='#600b06';ctx.shadowBlur=6;ctx.strokeStyle='#7d1108';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,35);ctx.lineTo(0,-L+15);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#fa301c';ctx.lineWidth=4;ctx.stroke();poly(ctx,[[-9,-L+42],[0,-L],[9,-L+42],[0,-L+32]]);ctx.fillStyle='#ff4026';ctx.fill();ctx.restore();return;}
 poly(ctx,[[-w*.36,12],[-w,-L*.38],[-w*.69,-L+22],[0,-L],[w*.69,-L+22],[w,-L*.38],[w*.36,12]]);
 ctx.shadowColor='#0009';ctx.shadowBlur=5;ctx.shadowOffsetY=3;ctx.fillStyle=silver(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=accent?'#e82d28':'#f3f5f6';ctx.lineWidth=accent?4:1.2;ctx.stroke();
 if(accent){poly(ctx,[[-w*.48,-L*.25],[-w*.45,-L+32],[0,-L+12],[w*.45,-L+32],[w*.48,-L*.25],[0,-L*.15]]);ctx.fillStyle='#f8f8f0';ctx.fill()}
 ctx.restore()
}
function hub(ctx,x,y,r,dark=false){
 ctx.save();disk(ctx,x,y,r);let g=ctx.createRadialGradient(x-r*.29,y-r*.29,0,x,y,r);g.addColorStop(0,dark?'#6a6d70':'#fff');g.addColorStop(.45,dark?'#252729':'#a0a5ac');g.addColorStop(.77,dark?'#505458':'#f3f3f2');g.addColorStop(1,'#3b3e40');ctx.fillStyle=g;ctx.fill();disk(ctx,x,y,r*.75);ctx.strokeStyle=dark?'#888':'#f7f7f4';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()
}
function clocks(ctx,now,x,y,h,m,s,opts={}){
 const sec=now.getSeconds()+now.getMilliseconds()/1000,min=(opts.utc?now.getUTCMinutes():now.getMinutes())+sec/60,hr=(opts.utc?now.getUTCHours():now.getHours())%12+min/60;
 hand(ctx,x,y,hr*TAU/12,h,opts.w||24,false,opts.accent);hand(ctx,x,y,min*TAU/60,m,(opts.w||24)*.78,false,opts.accent);
 if(s)hand(ctx,x,y,sec*TAU/60,s,8,true);hub(ctx,x,y,opts.r||23,opts.dark)
}
function light(ctx,x,y,rx,ry,col,alpha){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+col+','+alpha+')');g.addColorStop(.3,'rgba('+col+','+alpha*.52+')');g.addColorStop(1,'rgba('+col+',0)');ctx.fillStyle=g;ctx.globalCompositeOperation='screen';ctx.fillRect(-1,-1,2,2);ctx.restore()}
function regulator(ctx,b,x,y,t,phase){
 // Circular balance weights oscillate on the axis while its fixed polished bridge remains unchanged.
 let a=Math.sin(t*7.7+phase)*.28;
 ctx.save();disk(ctx,x,y,105);ctx.clip();ctx.translate(x,y);ctx.rotate(a);ctx.translate(-x,-y);
 ctx.drawImage(b,0,0,1254,1254);ctx.restore();
 // Retain original stationary arms, screws and ruby endstone over oscillating balance.
 ctx.save();disk(ctx,x,y,106);ctx.clip();
 const sign=x<625?1:-1;for(const ang of [-2.57,-.56,2.1]){ctx.save();ctx.translate(x,y);ctx.rotate(sign===1?ang:Math.PI-ang);ctx.beginPath();ctx.roundRect(-8,-14,116,29,12);ctx.clip();ctx.rotate(-(sign===1?ang:Math.PI-ang));ctx.translate(-x,-y);ctx.drawImage(b,0,0,1254,1254);ctx.restore()}
 disk(ctx,x,y,39);ctx.clip();ctx.drawImage(b,0,0,1254,1254);ctx.restore();
}
export async function setup(){const b=await plate('haute-07-clean.webp');return {clock:false,pivot:[361,698],draw(ctx,t,now){
 ctx.drawImage(b,0,0,1254,1254);
 regulator(ctx,b,370,341,t,0);regulator(ctx,b,882,343,t,Math.PI);
 // Lower balance wheel pivots continuously behind the central bridge.
 ctx.save();disk(ctx,627,970,108);ctx.clip();ctx.translate(627,970);ctx.rotate(t*.68);ctx.translate(-627,-970);ctx.drawImage(b,0,0,1254,1254);ctx.restore();
 // Fixed bridge and jewel sit above the animated wheel.
 ctx.save();poly(ctx,[[597,874],[657,874],[651,928],[660,975],[676,1015],[699,1047],[627,1090],[554,1046],[577,1016],[592,976],[597,927]]);ctx.clip();ctx.drawImage(b,0,0,1254,1254);ctx.restore();
 // Local and UTC regulator faces each tell actual time. Small engraved zone labels.
 ctx.save();ctx.fillStyle='#375969';ctx.font='500 22px Arial,sans-serif';ctx.textAlign='center';ctx.fillText('LOCAL',361,801);ctx.fillText('UTC',894,801);ctx.restore();
 clocks(ctx,now,361,698,145,194,0,{w:17,r:22});clocks(ctx,now,894,698,145,194,0,{w:17,r:22,utc:true});
 }}}
