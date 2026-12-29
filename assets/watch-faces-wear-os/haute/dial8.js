const load=()=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./assets/haute-08-clean.webp',import.meta.url).href});
const TAU=Math.PI*2;
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function silver(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(const [v,c] of [[0,'#444a4d'],[.12,'#858a8d'],[.32,'#d7dcdf'],[.48,'#fafbfc'],[.51,'#8e9497'],[.7,'#c7c9cc'],[.89,'#f1f3f5'],[1,'#51575a']])g.addColorStop(v,c);return g}
function angle(now){const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;return [h*TAU/12,m*TAU/60,s*TAU/60]}
function hub(ctx,x,y,r){ctx.save();ctx.translate(x,y);ctx.shadowColor='#080a0b99';ctx.shadowBlur=6;ctx.shadowOffsetY=3;let g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#f8fafc');g.addColorStop(.31,'#b2b5b8');g.addColorStop(.53,'#56595d');g.addColorStop(.65,'#d8dcde');g.addColorStop(1,'#555b60');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=2;ctx.strokeStyle='#e3e7ea';ctx.stroke();const c=ctx.createRadialGradient(-r*.31,-r*.34,1,0,0,r*.78);c.addColorStop(0,'#f5f7fa');c.addColorStop(.32,'#b2b7bc');c.addColorStop(.7,'#555b5e');c.addColorStop(.84,'#e1e3e5');c.addColorStop(1,'#f3f3f4');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r*.73,0,TAU);ctx.fill();ctx.strokeStyle='#888b90';ctx.stroke();ctx.restore()}
function seconds(ctx,x,y,a,L,w=3){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#0009';ctx.shadowBlur=2;ctx.shadowOffsetY=2;ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle='#b8bfc5';ctx.beginPath();ctx.moveTo(0,75);ctx.lineTo(0,-L);ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=1;ctx.strokeStyle='#eff3f5';ctx.stroke();ctx.restore()}
function sparkle(ctx,points,t,amp=1){ctx.save();ctx.globalCompositeOperation='screen';points.forEach(([x,y,r],i)=>{const a=t*.66+i*2.399,px=x+Math.sin(a)*r*.35,py=y+Math.cos(a*1.16)*r*.27,p=Math.pow(Math.max(0,Math.sin(t*1.03+i*2.81)),7),rr=r*.78;const g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(250,252,255,'+((.08+.36*p)*amp)+')');g.addColorStop(.2,'rgba(220,229,255,'+((.04+.18*p)*amp)+')');g.addColorStop(1,'rgba(232,239,255,0)');ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);if(p>.68){const l=r*.5*p;ctx.strokeStyle='rgba(248,250,255,'+(.55*p*amp)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px-l,py);ctx.lineTo(px+l,py);ctx.moveTo(px,py-l);ctx.lineTo(px,py+l);ctx.stroke()}});ctx.restore()}
function spin(ctx,img,x,y,r,theta,ry=r){ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(r,ry);ctx.rotate(theta);ctx.scale(1/r,1/ry);ctx.drawImage(img,-x,-y,1254,1254);ctx.restore()}
function preserve(ctx,img,p){ctx.save();poly(ctx,p);ctx.clip();ctx.drawImage(img,0,0,1254,1254);ctx.restore()}
const nixie=[
'M40 5 C12 5 5 33 5 60 C5 93 15 118 40 118 C66 118 75 92 75 60 C75 30 65 5 40 5 Z',
'M25 23 L42 5 L42 118',
'M6 27 C13 1 43 -1 61 11 C83 26 71 50 53 73 L7 115 L75 115',
'M8 18 C24 -1 57 1 66 16 C81 37 65 54 43 59 C73 61 83 91 63 110 C46 124 17 120 6 104',
'M59 7 L7 80 L77 80 M61 7 L61 118',
'M70 7 L13 7 L8 55 C29 42 57 43 70 62 C91 96 61 124 31 117 C19 114 10 108 5 101',
'M64 9 C45 -3 21 5 10 30 C0 56 1 102 24 115 C47 128 74 111 75 86 C77 60 51 46 27 59 L5 76',
'M5 7 L75 7 L30 118',
'M39 5 C15 5 5 21 8 39 C10 54 27 59 40 60 C59 64 75 69 75 90 C75 107 62 119 40 119 C16 119 4 108 4 90 C4 72 22 64 40 60 C58 55 72 47 72 30 C72 14 57 5 39 5 Z',
'M73 60 C59 77 25 77 13 57 C-5 25 13 1 37 5 C68 3 80 36 73 66 C65 105 53 120 21 117'
].map(p=>new Path2D(p));
function digit(ctx,n,cx,t){ctx.save();ctx.translate(cx-40,746);ctx.scale(1.0,1.0);ctx.lineJoin='round';ctx.lineCap='round';const p=nixie[n];const pulse=.96+.022*Math.sin(t*7.9+cx)+.014*Math.sin(t*19.4+cx*.2);
 // Orange neon gas illuminates the surrounding physical mesh and glass.
 const g=ctx.createRadialGradient(40,60,10,40,60,77);g.addColorStop(0,'rgba(255,73,4,.075)');g.addColorStop(.52,'rgba(255,93,0,.065)');g.addColorStop(1,'rgba(255,98,1,0)');ctx.fillStyle=g;ctx.globalCompositeOperation='screen';ctx.fillRect(-42,-20,164,168);
 ctx.globalAlpha=pulse;ctx.shadowColor='#ff6c08';ctx.shadowBlur=15;ctx.strokeStyle='#ff5a05';ctx.lineWidth=7;ctx.stroke(p);ctx.shadowBlur=7;ctx.strokeStyle='#ffb022';ctx.lineWidth=4.8;ctx.stroke(p);ctx.shadowBlur=1.5;ctx.strokeStyle='#fff096';ctx.lineWidth=2.2;ctx.stroke(p);ctx.restore()}
function coil(ctx,x,t,i){ctx.save();ctx.globalCompositeOperation='screen';ctx.beginPath();ctx.roundRect(x-48,370,96,191,19);ctx.clip();const f=.58+.16*Math.sin(t*3.1+i*2.7)+.035*Math.sin(t*19.3+i);
 for(let j=0;j<16;j++){let y=381+j*11.3,a=.18+f*.08+.14*Math.pow(Math.max(0,Math.sin(t*2.1+j*.67+i)),3);const g=ctx.createRadialGradient(x,y,1,x,y,40);g.addColorStop(0,'rgba(80,255,233,'+a+')');g.addColorStop(.6,'rgba(0,220,210,'+a*.32+')');g.addColorStop(1,'rgba(0,255,220,0)');ctx.fillStyle=g;ctx.fillRect(x-44,y-14,88,28)}ctx.restore()}
function baton(ctx,x,y,a,L,w){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#000b';ctx.shadowBlur=9;ctx.shadowOffsetX=4;ctx.shadowOffsetY=6;poly(ctx,[[-w*.38,12],[-w,-L*.42],[-w*.65,-L*.96],[0,-L],[w*.65,-L*.96],[w,-L*.42],[w*.38,12]]);ctx.fillStyle=silver(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#e7e8e7';ctx.lineWidth=2;ctx.stroke();poly(ctx,[[-w*.37,-L*.34],[-w*.40,-L*.89],[0,-L*.955],[w*.40,-L*.89],[w*.37,-L*.34]]);let g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#a4b0ab');g.addColorStop(.28,'#edf5e6');g.addColorStop(.7,'#f8ffed');g.addColorStop(1,'#a3b2a8');ctx.fillStyle=g;ctx.fill();ctx.restore()}
export async function setup(){const img=await load();function draw(ctx,t,now){ctx.drawImage(img,0,0,1254,1254);coil(ctx,294,t,0);coil(ctx,959,t,1);
 const v=String(now.getHours()).padStart(2,'0')+String(now.getMinutes()).padStart(2,'0');[358,523,736,900].forEach((cx,i)=>digit(ctx,Number(v[i]),cx,t));
 ctx.save();ctx.globalCompositeOperation='screen';for(const cy of [779,839]){let g=ctx.createRadialGradient(627,cy,1,627,cy,26);g.addColorStop(0,'rgba(255,207,54,'+(.22+.16*Math.sin(t*4.2)**2)+')');g.addColorStop(1,'rgba(255,100,10,0)');ctx.fillStyle=g;ctx.fillRect(601,cy-26,52,52)}ctx.restore();
 const [h,m,s]=angle(now),x=626,y=592;baton(ctx,x,y,h,330,23);baton(ctx,x,y,m,463,16);hub(ctx,x,y,42);
 ctx.save();ctx.translate(x,y);ctx.rotate(s);ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.shadowOffsetY=2;ctx.strokeStyle='#800912';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,107);ctx.lineTo(0,-485);ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=3.8;ctx.strokeStyle='#fa1729';ctx.stroke();ctx.restore();hub(ctx,x,y,25)
 }return {draw,pivot:[626,592],clock:false}}
