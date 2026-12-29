const TAU=Math.PI*2;
const load=()=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=new URL('./assets/haute15-ruby-clean.webp',import.meta.url).href});
function path(ctx,points){ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}
function rnd(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function makeRubySprites(){
 const r=rnd(16515),arr=[];
 for(let i=0;i<18;i++){
  const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.translate(32,32);q.rotate(r()*TAU);
  const pts=Array.from({length:7},(_,k)=>{let a=k*TAU/7,rad=24+5*r();return [Math.cos(a)*rad,Math.sin(a)*rad]});
  const pal=['#640820','#840025','#a40236','#cf164e','#ec5476','#ffb3c2','#f075a0','#300016','#7c1339','#dd396d'];
  const g=q.createRadialGradient(-12,-14,0,1,1,32);g.addColorStop(0,'#ffb3c9');g.addColorStop(.28,'#d72c61');g.addColorStop(.68,'#99032d');g.addColorStop(1,'#340012');path(q,pts);q.fillStyle=g;q.fill();
  const cx=-5+r()*10,cy=-5+r()*10;
  pts.forEach((v,j)=>{path(q,[[cx,cy],v,pts[(j+1)%7]]);q.fillStyle=pal[(i*3+j*5+Math.floor(r()*4))%pal.length];q.fill()});
  q.strokeStyle='rgba(255,195,211,.48)';q.lineWidth=1.4;path(q,pts);q.stroke();
  path(q,[[cx,cy],pts[4],pts[5]]);q.fillStyle='rgba(255,255,255,.55)';q.fill();arr.push(c)
 }
 return arr
}
function texture(sprites,seed){
 const c=document.createElement('canvas');c.width=280;c.height=270;const q=c.getContext('2d'),r=rnd(seed);q.fillStyle='#750324';q.fillRect(0,0,280,270);
 for(let y=-6;y<280;y+=9)for(let x=-7;x<287;x+=11){const d=9+r()*12; q.globalAlpha=.89+r()*.11;q.drawImage(sprites[Math.floor(r()*sprites.length)],x+(r()-.5)*8,y+(r()-.5)*7,d,d*.83)}
 q.globalAlpha=1;
 return c
}
// The bowl clips deliberately lie INSIDE the actual curved crystal walls; no moving pixels outside the chamber.
function upperGlass(ctx){ctx.beginPath();ctx.moveTo(554,469);ctx.bezierCurveTo(517,479,503,518,512,557);ctx.bezierCurveTo(519,602,547,642,590,676);ctx.bezierCurveTo(606,690,617,699,620,709);ctx.lineTo(635,709);ctx.bezierCurveTo(638,692,653,680,669,665);ctx.bezierCurveTo(709,635,739,595,744,554);ctx.bezierCurveTo(751,514,738,480,702,469);ctx.bezierCurveTo(657,453,599,454,554,469);ctx.closePath()}
function lowerGlass(ctx){ctx.beginPath();ctx.moveTo(620,706);ctx.bezierCurveTo(618,737,577,772,553,804);ctx.bezierCurveTo(519,848,510,884,521,914);ctx.bezierCurveTo(530,934,556,941,627,941);ctx.bezierCurveTo(698,941,723,936,734,914);ctx.bezierCurveTo(745,884,736,848,703,803);ctx.bezierCurveTo(679,772,637,737,635,706);ctx.closePath()}
function grainPiles(ctx,t,upperTex,lowerTex,sprites){
 const cycle=42,raw=((t%cycle)+cycle)%cycle;
 const p=Math.min(1,raw/(cycle-1.6));const restore=Math.max(0,(raw-(cycle-1.6))/1.6);
 const f=restore>0?1-restore*restore*(3-2*restore):p; // reset via quick, smooth refill
 const top=526+157*Math.pow(f,.92),base=925,peak=base-(17+103*Math.pow(f,.8)),span=35+72*Math.sqrt(f);
 ctx.save();upperGlass(ctx);ctx.clip();
 // Shallow, irregular free surface with the natural granular funnel toward the neck.
 ctx.beginPath();ctx.moveTo(496,top+2);for(let x=500;x<=760;x+=6){const y=top+3*Math.sin(x*.31)+2.5*Math.sin(x*.91)+1.2*Math.sin(x*1.72);ctx.lineTo(x,y)}ctx.lineTo(760,714);ctx.lineTo(496,714);ctx.closePath();ctx.clip();
 ctx.drawImage(upperTex,488,top-12,280,270);
 let g=ctx.createLinearGradient(510,0,747,0);g.addColorStop(0,'rgba(48,0,17,.47)');g.addColorStop(.2,'rgba(48,0,17,.07)');g.addColorStop(.48,'rgba(255,190,210,.08)');g.addColorStop(.8,'rgba(50,0,20,.02)');g.addColorStop(1,'rgba(48,0,17,.45)');ctx.fillStyle=g;ctx.fillRect(490,top-20,280,190);ctx.restore();
 ctx.save();lowerGlass(ctx);ctx.clip();
 // Cone growing upward while the first bulb drains. The pile gets wider toward the glass floor.
 ctx.beginPath();ctx.moveTo(627-span,base);for(let j=0;j<=32;j++){const v=j/32*2-1,x=627+v*span,y=peak+(base-peak)*Math.pow(Math.abs(v),.86)+Math.sin(j*2.35)*2.1+Math.sin(j*.83)*2.5;ctx.lineTo(x,y)}ctx.quadraticCurveTo(627+span*.8,943,627,943);ctx.quadraticCurveTo(627-span*.8,943,627-span,base);ctx.closePath();ctx.clip();ctx.save();ctx.translate(1254,0);ctx.scale(-1,1);ctx.drawImage(lowerTex,488,690,280,270);ctx.restore();
 g=ctx.createLinearGradient(0,peak,0,943);g.addColorStop(0,'rgba(255,164,203,.13)');g.addColorStop(.35,'rgba(43,0,15,.03)');g.addColorStop(1,'rgba(46,0,12,.50)');ctx.fillStyle=g;ctx.fillRect(510,peak-2,237,970-peak);ctx.restore();
 // Individual cut rubies fall through a single neck, then scatter a little onto the growing pile.
 ctx.save();lowerGlass(ctx);ctx.clip();const dist=Math.max(15,peak-707),vel=81;for(let i=0;i<20;i++){const a=i*0.19;const elapsed=((t+a)%3.8+3.8)%3.8;const drop=vel*elapsed+53*elapsed*elapsed;if(drop>dist+6)continue;const q=drop/dist,x=627+Math.sin(i*12.73+t*2.7)*Math.min(3+q*7,8),y=707+drop,d=8.5+3.3*(.5+.5*Math.sin(i*7.1+t*4));ctx.save();ctx.translate(x,y);ctx.rotate(i*.3+elapsed*2.4);ctx.drawImage(sprites[i%sprites.length],-d/2,-d/2,d,d);ctx.restore()}
 ctx.restore()
}
const gems=[[627,66,21],[359,156,22],[890,155,22],[1088,355,23],[1165,627,23],[1089,875,22],[908,1071,22],[627,1155,22],[350,1076,22],[168,884,22],[86,627,22],[167,355,22],[627,424,29],[627,975,29]];
function glints(ctx,t){
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<gems.length;i++){const [x,y,r]=gems[i],p=Math.pow(Math.max(0,Math.sin(t*.85+i*2.39)),24);if(p<.02)continue;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,'+.78*p+')');g.addColorStop(.3,'rgba(255,238,249,'+.32*p+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);if(p>.6){ctx.strokeStyle='rgba(250,248,255,'+.55*p+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-r*.68,y);ctx.lineTo(x+r*.68,y);ctx.moveTo(x,y-r*.68);ctx.lineTo(x,y+r*.68);ctx.stroke()}}
 ctx.restore()
}
function hand(ctx,x,y,a,L,w,leaf){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='rgba(22,28,47,.65)';ctx.shadowBlur=5;ctx.shadowOffsetX=2.7;ctx.shadowOffsetY=3.8;ctx.beginPath();ctx.moveTo(-w*.6,5);
 if(leaf){ctx.bezierCurveTo(-w*.8,-L*.20,-w*.22,-L*.43,-w*.88,-L*.53);ctx.bezierCurveTo(-w*1.1,-L*.72,-w*.37,-L*.84,0,-L);ctx.bezierCurveTo(w*.37,-L*.84,w*1.1,-L*.72,w*.88,-L*.53);ctx.bezierCurveTo(w*.22,-L*.43,w*.8,-L*.20,w*.6,5)}
 else {ctx.lineTo(-w,-L*.25);ctx.lineTo(-w*.57,-L*.74);ctx.lineTo(0,-L);ctx.lineTo(w*.57,-L*.74);ctx.lineTo(w,-L*.25);ctx.lineTo(w*.6,5)}
 ctx.closePath();let g=ctx.createLinearGradient(-w,0,w,0);[[0,'#071323'],[.18,'#123052'],[.38,'#3f638d'],[.49,'#b4d2ec'],[.55,'#1b4573'],[.78,'#0b2443'],[1,'#001323']].forEach(([z,c])=>g.addColorStop(z,c));ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#071b32';ctx.lineWidth=1.3;ctx.stroke();ctx.restore()
}
function hub(ctx,img,x,y){
 ctx.save();ctx.shadowColor='#17202f88';ctx.shadowBlur=7;ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;let g=ctx.createLinearGradient(x-34,y-34,x+34,y+34);g.addColorStop(0,'#e1e9ee');g.addColorStop(.22,'#697c91');g.addColorStop(.44,'#e8e4de');g.addColorStop(.67,'#bfb3a7');g.addColorStop(1,'#434951');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,33,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#06294d';ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.arc(x,y,26,0,TAU);ctx.clip();ctx.drawImage(img,x-27,y-27,54,54);ctx.restore()
}
export async function setup(){
 const [img,original,macro]=await Promise.all([load(),new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/haute15-ruby-hub.webp',import.meta.url).href}),new Promise((yes,no)=>{const a=new Image();a.onload=()=>yes(a);a.onerror=no;a.src=new URL('./assets/haute15-ruby-texture.webp',import.meta.url).href})]);const sprites=makeRubySprites(),upperTex=macro,lowerTex=macro;
 function draw(ctx,t,now){ctx.drawImage(img,0,0,1254,1254);grainPiles(ctx,t,upperTex,lowerTex,sprites);glints(ctx,t);
 // Ruby-red crystal date aperture: actual local calendar day.
 ctx.save();ctx.beginPath();ctx.arc(954,629,46.5,0,TAU);ctx.clip();ctx.fillStyle='#fff9f6';ctx.shadowBlur=2.8;ctx.shadowColor='#4b001f';ctx.shadowOffsetY=2;ctx.font='500 70px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),954,633);ctx.restore();
 const x=627,y=628,s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;
 hand(ctx,x,y,h*TAU/12,361,22,true);hand(ctx,x,y,m*TAU/60,479,12,false);
 ctx.save();ctx.translate(x,y);ctx.rotate(s*TAU/60);ctx.shadowColor='rgba(59,15,37,.55)';ctx.shadowBlur=2.5;ctx.shadowOffsetY=2;ctx.strokeStyle='#73142f';ctx.lineWidth=2.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,51);ctx.lineTo(0,-498);ctx.stroke();ctx.restore();
 hub(ctx,original,x,y)
 }
 return {draw,clock:false,pivot:[627,628],handStyle:'blue'};
}
