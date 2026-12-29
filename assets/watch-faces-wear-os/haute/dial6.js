const load=()=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./assets/violet-celestial-clean.webp',import.meta.url).href});
const TAU=Math.PI*2;
function poly(ctx,p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function silver(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(const [v,c] of [[0,'#444a4d'],[.12,'#858a8d'],[.32,'#d7dcdf'],[.48,'#fafbfc'],[.51,'#8e9497'],[.7,'#c7c9cc'],[.89,'#f1f3f5'],[1,'#51575a']])g.addColorStop(v,c);return g}
function angle(now){const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;return [h*TAU/12,m*TAU/60,s*TAU/60]}
function hub(ctx,x,y,r){ctx.save();ctx.translate(x,y);ctx.shadowColor='#080a0b99';ctx.shadowBlur=6;ctx.shadowOffsetY=3;let g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#f8fafc');g.addColorStop(.31,'#b2b5b8');g.addColorStop(.53,'#56595d');g.addColorStop(.65,'#d8dcde');g.addColorStop(1,'#555b60');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=2;ctx.strokeStyle='#e3e7ea';ctx.stroke();const c=ctx.createRadialGradient(-r*.31,-r*.34,1,0,0,r*.78);c.addColorStop(0,'#f5f7fa');c.addColorStop(.32,'#b2b7bc');c.addColorStop(.7,'#555b5e');c.addColorStop(.84,'#e1e3e5');c.addColorStop(1,'#f3f3f4');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r*.73,0,TAU);ctx.fill();ctx.strokeStyle='#888b90';ctx.stroke();ctx.restore()}
function seconds(ctx,x,y,a,L,w=3){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#0009';ctx.shadowBlur=2;ctx.shadowOffsetY=2;ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle='#b8bfc5';ctx.beginPath();ctx.moveTo(0,75);ctx.lineTo(0,-L);ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.lineWidth=1;ctx.strokeStyle='#eff3f5';ctx.stroke();ctx.restore()}
function sparkle(ctx,points,t,amp=1){ctx.save();ctx.globalCompositeOperation='screen';points.forEach(([x,y,r],i)=>{const a=t*.66+i*2.399,px=x+Math.sin(a)*r*.35,py=y+Math.cos(a*1.16)*r*.27,p=Math.pow(Math.max(0,Math.sin(t*1.03+i*2.81)),7),rr=r*.78;const g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(250,252,255,'+((.08+.36*p)*amp)+')');g.addColorStop(.2,'rgba(220,229,255,'+((.04+.18*p)*amp)+')');g.addColorStop(1,'rgba(232,239,255,0)');ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);if(p>.68){const l=r*.5*p;ctx.strokeStyle='rgba(248,250,255,'+(.55*p*amp)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px-l,py);ctx.lineTo(px+l,py);ctx.moveTo(px,py-l);ctx.lineTo(px,py+l);ctx.stroke()}});ctx.restore()}
function spin(ctx,img,x,y,r,theta,ry=r){ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.clip();ctx.translate(x,y);ctx.scale(r,ry);ctx.rotate(theta);ctx.scale(1/r,1/ry);ctx.drawImage(img,-x,-y,1254,1254);ctx.restore()}
function preserve(ctx,img,p){ctx.save();poly(ctx,p);ctx.clip();ctx.drawImage(img,0,0,1254,1254);ctx.restore()}
const stars=[[321,280,10],[443,257,14],[805,170,11],[553,473,12],[344,568,10],[234,682,13],[310,649,9],[390,715,9],[1071,460,10],[959,547,9],[874,570,13],[831,630,9],[926,759,16],[573,938,10],[264,1007,12]];
function skeleton(ctx,x,y,a,L,w){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#000b';ctx.shadowBlur=7;ctx.shadowOffsetX=4;ctx.shadowOffsetY=5;
 // Openworked blade with true translucent cutouts through which the guilloché remains visible.
 ctx.beginPath();ctx.moveTo(-w*.50,10);ctx.lineTo(-w,-L*.42);ctx.lineTo(0,-L);ctx.lineTo(w,-L*.42);ctx.lineTo(w*.50,10);ctx.closePath();
 const hole=(y0,y1,ww)=>{ctx.moveTo(-ww,y0);ctx.quadraticCurveTo(-ww,y0-7,0,y0-7);ctx.quadraticCurveTo(ww,y0-7,ww,y0);ctx.lineTo(ww*.88,y1);ctx.quadraticCurveTo(0,y1-9,-ww*.88,y1);ctx.closePath()};
 hole(-L*.15,-L*.39,w*.48);hole(-L*.50,-L*.78,w*.44);
 ctx.fillStyle=silver(ctx,w);ctx.fill('evenodd');ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#dce2e7';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
function glancingMetal(ctx,t){
 ctx.save();ctx.beginPath();ctx.arc(627,627,525,0,TAU);ctx.clip();ctx.globalCompositeOperation='screen';
 const x=627+Math.cos(t*.32)*310,y=627+Math.sin(t*.32)*260,r=280;
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(199,133,255,.13)');g.addColorStop(.37,'rgba(159,92,245,.075)');g.addColorStop(1,'rgba(173,112,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()
}
export async function setup(){const img=await load();function draw(ctx,t,now){ctx.drawImage(img,0,0,1254,1254);glancingMetal(ctx,t);sparkle(ctx,stars,t,1.3);
 const [h,m,s]=angle(now);skeleton(ctx,625,623,h,390,24);skeleton(ctx,625,623,m,510,20);seconds(ctx,625,623,s,465,4.5);hub(ctx,625,623,39)
 }return {draw,pivot:[625,623],clock:false}}
