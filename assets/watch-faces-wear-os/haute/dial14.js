const TAU=Math.PI*2;
const load=(url)=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL(url,import.meta.url).href});
function rng(seed){return()=>{seed=(seed*1664525+1013904223)|0;return(seed>>>0)/4294967296}}
function poly(ctx,p){ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);ctx.closePath()}
function chamber(ctx,cmds){
 ctx.beginPath();
 for(const [op,...a] of cmds)ctx[op](...a);
 ctx.closePath();
}
const clamp=v=>Math.max(0,Math.min(1,v));
function smooth(v){v=clamp(v);return v*v*(3-2*v)}
function stage(t){let p=((t%36)+36)%36;return {f:clamp(p/34.6),reset:smooth((p-34.6)/1.4)}}
function noiseTexture(cyan){
 const c=document.createElement('canvas');c.width=c.height=256;
 const x=c.getContext('2d'),rnd=rng(cyan?397:3762);
 x.fillStyle=cyan?'#006a8d':'#ac762e';x.fillRect(0,0,256,256);
 const colors=cyan?['#003e57','#007a9d','#05b8dd','#29dafa','#6cffff','#b0ffff','#0d97c9']:['#795116','#ad792e','#c8913e','#dba551','#f2ca78','#ffe7a7','#fae2a2','#a87228'];
 for(let i=0;i<(cyan?15500:29000);i++){
  let px=rnd()*256,py=rnd()*256,r=(cyan?.70:.4)+rnd()*(cyan?1.55:1.13),col=colors[Math.floor(rnd()*colors.length)];
  x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();
  if(rnd()>(cyan?.48:.73)){x.fillStyle=cyan?'rgba(181,255,255,.75)':'rgba(255,239,188,.63)';x.beginPath();x.arc(px-r*.36,py-r*.38,cyan?.6:.42,0,TAU);x.fill()}
 }
 return c;
}
function sandPolygon(ctx,cfg,top,f,t){
 const [x0,x1,y0,y1]=top?cfg.topBox:cfg.bottomBox;
 if(top){
  // The tapered chamber loses equal volumes of sand, so the surface falls faster near the narrow neck.
  const dep=cfg.upperDepth*Math.sqrt(Math.max(.004,1-f));
  const y=cfg.upperNeck-dep;
  ctx.beginPath();ctx.moveTo(x0-8,y+7);
  for(let px=x0-8;px<=x1+8;px+=2.5){let v=(px-x0)/(x1-x0);ctx.lineTo(px,y+9*(.5-v)+2.2*Math.sin(v*TAU*1.5)+.72*Math.sin(px*1.71)+.5*Math.sin(px*.45))}
  ctx.lineTo(x1+15,y1+12);ctx.lineTo(x0-15,y1+12);ctx.closePath();
 }else{
  // The lower chamber receives a widening conical pile, with a physically stable sloping silhouette.
  const h=cfg.lowerHeight*Math.sqrt(Math.max(.004,f*.94+.06));
  const y=cfg.lowerFloor-h;
  const w=Math.min((x1-x0)*.62, h*1.35+15);
  ctx.beginPath();ctx.moveTo(cfg.x-w,cfg.lowerFloor+8);
  for(let dx=-w;dx<=w;dx+=2.5){let q=Math.abs(dx)/w;ctx.lineTo(cfg.x+dx,y+h*(Math.sqrt(q*q+.015)-Math.sqrt(.015))/(Math.sqrt(1.015)-Math.sqrt(.015))+1.2*Math.sin(dx*.22)+.72*Math.sin(dx*1.27)+1.2*Math.sin(dx*.055))}
  ctx.lineTo(x1+20,y1+12);ctx.lineTo(x0-20,y1+12);ctx.closePath();
 }
}
function sand(ctx,cfg,base,texture,top,f,t,alpha){
 if(alpha<.001)return;
 const [x0,x1,y0,y1]=top?cfg.topBox:cfg.bottomBox;
 ctx.save();ctx.globalAlpha*=alpha;
 chamber(ctx,top?cfg.upper:cfg.lower);ctx.clip();
 sandPolygon(ctx,cfg,top,f,t);ctx.clip();
 ctx.fillStyle=ctx.createPattern(texture,'repeat');ctx.fillRect(x0-10,y0-10,x1-x0+20,y1-y0+20);
 // Volumetric light: brighter at the exposed grain surface, deeper gold/blue at the lower edges.
 const yy=top?cfg.upperNeck-cfg.upperDepth*Math.sqrt(Math.max(.004,1-f)):cfg.lowerFloor-cfg.lowerHeight*Math.sqrt(Math.max(.004,f*.94+.06));
 const g=ctx.createLinearGradient(0,yy,0,top?cfg.upperNeck:cfg.lowerFloor);
 if(cfg.cyan){g.addColorStop(0,'rgba(188,255,255,.62)');g.addColorStop(.21,'rgba(57,238,255,.12)');g.addColorStop(.45,'rgba(0,18,55,0)');g.addColorStop(1,'rgba(0,15,34,.64)')}
 else {g.addColorStop(0,'rgba(255,238,175,.75)');g.addColorStop(.23,'rgba(255,219,129,.13)');g.addColorStop(.55,'rgba(124,65,13,0)');g.addColorStop(1,'rgba(70,31,3,.44)')}
 ctx.fillStyle=g;ctx.fillRect(x0-10,y0-10,x1-x0+20,y1-y0+20);
 // Soft refractions from the original empty glass texture, fixed to the chamber.
 ctx.globalCompositeOperation='screen';ctx.globalAlpha*=.25;ctx.drawImage(base,0,0,1254,1254);
 ctx.restore();
 // Fine surface glitter follows the authentic exposed top/pile ridge.
 ctx.save();ctx.globalAlpha=alpha;chamber(ctx,top?cfg.upper:cfg.lower);ctx.clip();
 sandPolygon(ctx,cfg,top,f,t);ctx.clip();ctx.globalCompositeOperation='screen';
 const a=cfg.cyan?'.65':'.55',r=cfg.cyan?2.1:1,span=top?Math.max(20,(1-f)**.45*(x1-x0)*.48):Math.max(12,(f+.06)**.45*(x1-x0)*.40);
 for(let i=0;i<38;i++){
  const q=(i*.61803398875+t*.026)%1,dx=(q-.5)*span*2;
  const y=yy+(top?6+Math.sin(i*2.7)*3:Math.abs(dx)*.66+10)+Math.sin(i*4.31+t*3.1)*2;
  const l=.2+.8*Math.pow(Math.max(0,Math.sin(t*2.1+i*3.9)),6);
  ctx.globalAlpha=alpha*l;
  ctx.fillStyle=cfg.cyan?'rgba(190,255,255,'+a+')':'rgba(255,239,198,'+a+')';
  ctx.beginPath();ctx.arc(cfg.x+dx,y,r*(.5+.7*((i*.73)%1)),0,TAU);ctx.fill();
 }
 ctx.restore();
}
function flowing(ctx,cfg,f,t,alpha){
 if(alpha<.01)return;
 ctx.save();
 chamber(ctx,cfg.lower);ctx.clip();
 let y0=cfg.streamStart, yEnd=cfg.lowerFloor-cfg.lowerHeight*Math.sqrt(Math.max(.004,f*.94+.06))+8;
 const d=Math.max(16,yEnd-y0),trav=cfg.cyan?1.30:1.16,N=cfg.cyan?26:152;
 // Grains accelerate as they fall; late grains settle into the growing bottom pile.
 for(let i=0;i<N;i++){
  let p=((t*(1/trav)+i/N+.13*Math.sin(i*5.31))%1+1)%1;
  let y=y0+d*p*p,spread=cfg.cyan?2.3+2*p:2.4+3.2*p;
  let x=cfg.x+Math.sin(i*31.7+t*.7)*spread+(cfg.cyan?Math.sin(i*2.1)*p*1.6:0);
  let r=(cfg.cyan?1.7:.6)+(cfg.cyan?1.4:1.05)*((i*.1937)%1);
  ctx.globalAlpha=alpha*(.54+.46*((i*.67)%1));
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  ctx.fillStyle=cfg.cyan?((i%3===0)?'#afffff':'#06d9ff'):((i%3===0)?'#fff5bc':'#dfaa5b');
  if(cfg.cyan){ctx.shadowColor='#08dfff';ctx.shadowBlur=6;}
  ctx.fill();ctx.shadowBlur=0;
  if(cfg.cyan){ctx.fillStyle='#ccffff';ctx.fillRect(x-r*.55,y-r*.55,1.05,1.05)}
 }
 // Tiny settling sparkles spread sideways down the pile from each impact.
 for(let i=0;i<(cfg.cyan?13:24);i++){
  const q=((t*1.7+i*.101)%1+1)%1,dir=i%2?1:-1,dx=dir*q*(9+((i*.73)%1)*22);
  let x=cfg.x+dx,y=yEnd+q*9-Math.sin(q*Math.PI)*8;
  ctx.globalAlpha=alpha*(1-q)*.8;
  ctx.fillStyle=cfg.cyan?'#84f7ff':'#ffe6aa';ctx.beginPath();ctx.arc(x,y,cfg.cyan?1.4:.8,0,TAU);ctx.fill()
 }
 ctx.restore()
}
function runSand(ctx,cfg,base,texture,t){
 const {f,reset}=stage(t);
 const a=1-reset;
 sand(ctx,cfg,base,texture,true,f,t,a);sand(ctx,cfg,base,texture,false,f,t,a);
 if(reset>.001){sand(ctx,cfg,base,texture,true,0,t,reset);sand(ctx,cfg,base,texture,false,0,t,reset)}
 const flowAlpha=clamp((1-f)*10)*a+reset;
 flowing(ctx,cfg,f,t,flowAlpha);
}
function gearSpin(ctx,im,x,y,r,a,windows,hub){
 // Re-render the source wheel through only its own aperture, preserving all surrounding metal.
 ctx.save();
 if(windows){ctx.beginPath();for(const p of windows){ctx.moveTo(p[0][0],p[0][1]);for(let j=1;j<p.length;j++)ctx.lineTo(p[j][0],p[j][1]);ctx.closePath()}}
 else {ctx.beginPath();ctx.arc(x,y,r,0,TAU)}
 ctx.clip();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(im,-x,-y,1254,1254);ctx.restore();
 if(hub){ctx.save();ctx.beginPath();ctx.arc(x,y,hub,0,TAU);ctx.clip();ctx.drawImage(im,0,0,1254,1254);ctx.restore()}
}
function metalGlint(ctx,x,y,r,t,i,c){
 let q=Math.pow(Math.max(0,Math.sin(t*.91+i*1.62)),14);
 if(q<.025)return;ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba('+c+','+.50*q+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()
}
function hand(ctx,x,y,a,L,w,cyan,minute=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=8;ctx.shadowOffsetX=4;ctx.shadowOffsetY=6;
 const col=ctx.createLinearGradient(-w,0,w,0);
 const stops=cyan?[[0,'#1c1e1e'],[.11,'#e3e3df'],[.27,'#7c7d7a'],[.46,'#f9f8f2'],[.53,'#b7b7b5'],[.77,'#ffffff'],[1,'#565754']]:[[0,'#87561b'],[.15,'#f1de99'],[.34,'#a97b37'],[.48,'#ffecaa'],[.63,'#f2cd72'],[.85,'#d59d48'],[1,'#76501c']];
 for(const [s,v] of stops)col.addColorStop(s,v);
 if(cyan){
  poly(ctx,[[-w,17],[-w,-L*.20],[-w*.70,-L*.86],[0,-L],[w*.73,-L*.86],[w,-L*.20],[w,17]]);
  ctx.fillStyle=col;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#c1c3c0';ctx.lineWidth=1.5;ctx.stroke();
  poly(ctx,[[-w*.60,-L*.28],[-w*.42,-L*.85],[0,-L*.95],[w*.42,-L*.85],[w*.60,-L*.28]]);
  let lum=ctx.createLinearGradient(-w*.6,0,w*.6,0);lum.addColorStop(0,'#999d98');lum.addColorStop(.32,'#f6f7ed');lum.addColorStop(.60,'#fffef7');lum.addColorStop(1,'#c7c9c4');ctx.fillStyle=lum;ctx.fill();
 }else{
  poly(ctx,[[0,-L],[-w,-L*(minute?.58:.62)],[-w*.52,-L*.15],[-w*.26,12],[w*.26,12],[w*.52,-L*.15],[w,-L*(minute?.58:.62)]]);
  ctx.fillStyle=col;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#c19445';ctx.lineWidth=1.35;ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-L+4);ctx.lineTo(0,1);ctx.strokeStyle='#fff0c1';ctx.lineWidth=1.35;ctx.stroke();
 }
 ctx.restore()
}
function hub(ctx,cfg){
 const [x,y]=cfg.pivot,r=cfg.hub;
 ctx.save();ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=8;ctx.shadowOffsetY=4;
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);
 let gr=ctx.createConicGradient(.35,x,y);const stops=cfg.cyan?[[0,'#262929'],[.12,'#dadcd7'],[.28,'#74736f'],[.48,'#202321'],[.64,'#b5b7b1'],[.82,'#edefe6'],[1,'#262929']]:[[0,'#935721'],[.12,'#fff0c2'],[.25,'#bb8135'],[.48,'#573210'],[.64,'#c58c38'],[.82,'#ffe8a6'],[1,'#935721']];
 for(const [p,c] of stops)gr.addColorStop(p,c);ctx.fillStyle=gr;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=cfg.cyan?'#9ca5a3':'#f1d081';ctx.lineWidth=2;ctx.stroke();
 ctx.beginPath();ctx.arc(x,y,r*.79,0,TAU);ctx.strokeStyle=cfg.cyan?'#161c1d':'#654112';ctx.lineWidth=2.2;ctx.stroke();
 if(cfg.cyan){ctx.beginPath();ctx.arc(x,y,r*.96,.14,Math.PI*.89);ctx.strokeStyle='#29d4f0';ctx.shadowColor='#00e9ff';ctx.shadowBlur=8;ctx.lineWidth=2.3;ctx.stroke()}
 else {ctx.beginPath();ctx.arc(x,y,r*.59,0,TAU);ctx.strokeStyle='#ffe2a0';ctx.lineWidth=1.2;ctx.stroke()}
 ctx.restore()
}
function clocks(ctx,cfg,now){
 now=now instanceof Date?now:new Date();const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
 const [x,y]=cfg.pivot;
 hand(ctx,x,y,h*TAU/12,cfg.hourLen,cfg.hourWidth,cfg.cyan,false);
 hand(ctx,x,y,m*TAU/60,cfg.minuteLen,cfg.minuteWidth,cfg.cyan,true);
 // The independent looping hourglass is decorative; original design has two main hands and both give current local time.
 hub(ctx,cfg)
}
const cfg={
 cyan:true,x:628,pivot:[628,635],hub:45,hourLen:385,hourWidth:22,minuteLen:497,minuteWidth:19,
 topBox:[503,753,382,638],bottomBox:[503,753,644,928],
 upperNeck:622,upperDepth:170,lowerFloor:926,lowerHeight:155,streamStart:665,
 upper:[
 ['moveTo',522,387],['bezierCurveTo',510,408,506,436,512,466],
 ['bezierCurveTo',517,514,560,550,590,587],['bezierCurveTo',612,611,619,628,628,630],
 ['bezierCurveTo',638,628,643,610,666,585],['bezierCurveTo',699,548,738,512,742,465],
 ['bezierCurveTo',747,436,740,406,728,387]
 ],
 lower:[
 ['moveTo',628,645],['bezierCurveTo',621,677,590,711,564,744],
 ['bezierCurveTo',528,785,508,826,513,870],['bezierCurveTo',514,893,526,914,550,922],
 ['lineTo',706,922],['bezierCurveTo',730,914,742,895,743,871],
 ['bezierCurveTo',748,828,721,785,689,744],['bezierCurveTo',662,710,635,677,628,645]
 ]
};
export async function setup(){
 const base=await load('./assets/haute14-chronos-base.webp'),texture=noiseTexture(true);
 const left=[[ [178,664],[205,665],[212,684],[226,692],[230,716],[208,715],[176,694] ],
 [[250,672],[275,662],[307,654],[312,668],[296,700],[262,716],[246,708] ],
 [[177,604],[187,586],[211,575],[231,575],[226,590],[212,603],[196,613] ]];
 const right=[[ [958,666],[982,654],[999,666],[1013,683],[1014,722],[989,721],[963,703] ],
 [[1042,675],[1061,665],[1086,666],[1092,683],[1074,712],[1048,723],[1036,714] ]];
 return {pivot:cfg.pivot,handStyle:'silver',clock:false,draw(ctx,t,now){
   ctx.drawImage(base,0,0,1254,1254);
   gearSpin(ctx,base,235,635,80,t*.44,left,0);
   gearSpin(ctx,base,1025,635,82,-t*.47,right,0);
   const p=(.20+.13*Math.sin(t*2.7)),g=ctx.createRadialGradient(628,333,2,628,333,95);
   g.addColorStop(0,'rgba(63,220,255,'+p+')');g.addColorStop(1,'rgba(25,160,235,0)');
   ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(531,310,194,44);ctx.restore();
   metalGlint(ctx,628,977,70,t,3,'48,210,255');metalGlint(ctx,236,546,34,t,2,'130,255,255');
   metalGlint(ctx,1082,576,31,t,1,'90,243,255');
   runSand(ctx,cfg,base,texture,t);clocks(ctx,cfg,now)
 }};
}
