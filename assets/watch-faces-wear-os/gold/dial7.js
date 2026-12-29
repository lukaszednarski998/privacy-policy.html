const load=()=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./assets/gold-digital-clean.webp',import.meta.url).href});
const TAU=Math.PI*2;
function polygon(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function gold(ctx,w){const g=ctx.createLinearGradient(-w,0,w,0);for(const [v,c] of [[0,'#80501a'],[.12,'#c88a38'],[.30,'#f9d783'],[.48,'#fff6c4'],[.51,'#926124'],[.75,'#cd983f'],[.88,'#fff6b8'],[1,'#a36b22']])g.addColorStop(v,c);return g}
function angle(now){const sec=now.getSeconds()+now.getMilliseconds()/1000,min=now.getMinutes()+sec/60,hr=now.getHours()%12+min/60;return [hr*TAU/12,min*TAU/60,sec*TAU/60]}
function diamondPulse(ctx,points,t){
 ctx.save();ctx.globalCompositeOperation='screen';
 points.forEach(([x,y,r],i)=>{const a=t*.66+i*2.399,px=x+Math.sin(a)*r*.31,py=y+Math.cos(a*1.16)*r*.27;
 const p=Math.pow(Math.max(0,Math.sin(t*1.15+i*2.81)),5),rr=r*.63;
 const g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(255,255,255,'+(.15+.45*p)+')');g.addColorStop(.28,'rgba(255,244,215,'+(.07+.22*p)+')');g.addColorStop(1,'rgba(255,241,207,0)');
 ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);
 if(p>.34){const l=r*.62*p;ctx.strokeStyle='rgba(255,255,243,'+(.58*p)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(px-l,py);ctx.lineTo(px+l,py);ctx.moveTo(px,py-l);ctx.lineTo(px,py+l);ctx.stroke()}
 });
 ctx.restore();
}
function hub(ctx,x,y,r){ctx.save();ctx.translate(x,y);ctx.shadowColor='rgba(80,40,0,.7)';ctx.shadowBlur=6;ctx.shadowOffsetY=3;let g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#ffeeb1');g.addColorStop(.3,'#cf9541');g.addColorStop(.53,'#754313');g.addColorStop(.68,'#edc16c');g.addColorStop(1,'#9b6829');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffecac';ctx.lineWidth=2;ctx.stroke();
 const c=ctx.createRadialGradient(-r*.31,-r*.34,1,0,0,r*.78);c.addColorStop(0,'#fff4bf');c.addColorStop(.32,'#dfb361');c.addColorStop(.7,'#8f5a1d');c.addColorStop(.84,'#e1ae53');c.addColorStop(1,'#fff3bd');ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r*.73,0,TAU);ctx.fill();ctx.strokeStyle='#ab762e';ctx.stroke();ctx.restore()}
const gems=[[628,126,37],[876,191,36],[1064,381,36],[1130,619,36],[1055,863,36],[865,1048,36],[623,1115,37],[384,1047,36],[194,864,36],[119,619,36],[186,383,36],[381,190,36]];
function baton(ctx,x,y,a,L,w){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='rgba(24,16,6,.8)';ctx.shadowBlur=9;ctx.shadowOffsetX=4;ctx.shadowOffsetY=6;
 polygon(ctx,[[-w*.65,16],[-w,-L*.88],[-w*.68,-L], [w*.68,-L],[w,-L*.88],[w*.65,16]]);
 ctx.fillStyle=gold(ctx,w);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;ctx.strokeStyle='#ffe3a1';ctx.lineWidth=2.6;ctx.stroke();
 polygon(ctx,[[-w*.53,-L*.22],[-w*.53,-L*.90],[-w*.22,-L*.965],[w*.22,-L*.965],[w*.53,-L*.90],[w*.53,-L*.22]]);
 const g=ctx.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#b49e60');g.addColorStop(.3,'#f6ead0');g.addColorStop(.7,'#fff3ce');g.addColorStop(1,'#c0ab72');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#966b2d';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
const segs=[
 [[7,0],[39,0],[44,5],[39,10],[7,10],[2,5]],
 [[40,11],[45,6],[50,11],[50,40],[45,45],[40,40]],
 [[40,50],[45,45],[50,50],[50,79],[45,84],[40,79]],
 [[7,80],[39,80],[44,85],[39,90],[7,90],[2,85]],
 [[0,50],[5,45],[10,50],[10,79],[5,84],[0,79]],
 [[0,11],[5,6],[10,11],[10,40],[5,45],[0,40]],
 [[7,40],[39,40],[44,45],[39,50],[7,50],[2,45]],
];
const digits=['012345','12','01643','01623','5612','05623','054632','012','0123456','012356'];
function number(ctx,str,cx,cy,scale){
 const spacing=6,total=[...str].reduce((w,c)=>w+(c===':'?19:50)+spacing,0)-spacing;
 ctx.save();ctx.translate(cx-total*scale/2,cy-45*scale);ctx.scale(scale,scale);ctx.transform(1,0,-.12,1,5,0);
 for(const char of str){if(char===':'){ctx.fillStyle='#e7b749';ctx.fillRect(4,27,10,12);ctx.fillRect(4,57,10,12);ctx.translate(19+spacing,0);continue}
 const mask=digits[Number(char)]||'';
 for(let i=0;i<7;i++){polygon(ctx,segs[i]);if(mask.includes(String(i))){const g=ctx.createLinearGradient(0,0,0,90);g.addColorStop(0,'#ffe185');g.addColorStop(.35,'#c99332');g.addColorStop(.66,'#f1ba4d');g.addColorStop(1,'#dca03b');ctx.fillStyle=g;}else ctx.fillStyle='#191509';ctx.fill()}
 ctx.translate(50+spacing,0)}
 ctx.restore()
}
function weekday(ctx,n){
 const x=273,y=639,a=[-1.46,-1.10,-.66,.08,.56,1.03,1.49][n];ctx.save();ctx.translate(x,y);ctx.rotate(a);
 ctx.shadowColor='#543308a0';ctx.shadowBlur=5;ctx.shadowOffsetY=2;polygon(ctx,[[-13,-7],[6,-10],[108,0],[6,10],[-13,7]]);ctx.fillStyle=gold(ctx,10);ctx.fill();
 ctx.shadowBlur=0;polygon(ctx,[[20,-5],[97,0],[20,5]]);ctx.fillStyle='#251906';ctx.fill();ctx.restore();hub(ctx,x,y,18);
}
export async function setup(){
 const img=await load();
 function draw(ctx,t,now){
 ctx.drawImage(img,0,0,1254,1254);diamondPulse(ctx,gems,t);
 // Panels retain machined bezels: draw non-placeholder seven-segment time and calendar.
 ctx.save();polygon(ctx,[[687,674],[784,565],[1040,565],[1053,581],[1053,680],[1017,711],[716,711]]);ctx.clip();number(ctx,String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),910,636,.96);ctx.restore();
 ctx.save();polygon(ctx,[[486,899],[555,819],[686,819],[751,894],[687,946],[554,946]]);ctx.clip();number(ctx,String(now.getDate()).padStart(2,'0'),625,884,1.0);ctx.restore();
 weekday(ctx,now.getDay());const [h,m]=angle(now);baton(ctx,620,624,h,340,27);baton(ctx,620,624,m,488,23);hub(ctx,620,624,43);
 }
 return {draw,pivot:[620,624],handStyle:'gold',clock:false}
}
