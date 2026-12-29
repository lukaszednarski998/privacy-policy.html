const TAU=Math.PI*2;
const plate=f=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=new URL('./assets/'+f,import.meta.url)});
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function disk(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU)}
function poly(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function goldGradient(ctx,w){const gr=ctx.createLinearGradient(-w,0,w,0);gr.addColorStop(0,'#80501a');gr.addColorStop(.14,'#e6b55e');gr.addColorStop(.36,'#fff1c8');gr.addColorStop(.50,'#c89436');gr.addColorStop(.66,'#ffe7a4');gr.addColorStop(1,'#67410a');return gr}
function hand(ctx,x,y,a,L,w,skull=false,red=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 if(red){
  ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=6;ctx.strokeStyle='#7d1107';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,42);ctx.lineTo(0,-L+25);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#ed3c26';ctx.lineWidth=4;ctx.stroke();poly(ctx,[[-10,-L+36],[0,-L],[10,-L+36],[0,-L+25]]);ctx.fillStyle=goldGradient(ctx,13);ctx.fill();poly(ctx,[[-6,-L+30],[0,-L+8],[6,-L+30],[0,-L+24]]);ctx.fillStyle='#be170d';ctx.fill();ctx.restore();return
 }
 const pts=skull?[[-w*.35,18],[-w*.53,-L*.61],[-w*.53,-L+57],[-w,-L+58],[0,-L],[w,-L+58],[w*.53,-L+57],[w*.53,-L*.61],[w*.35,18]]:[[-w*.38,14],[-w,-L*.23],[-w*.45,-L*.78],[0,-L],[w*.45,-L*.78],[w,-L*.23],[w*.38,14]];
 poly(ctx,pts);
 if(skull){const hole=(a,b)=>{ctx.moveTo(-w*.26,a);ctx.lineTo(w*.26,a);ctx.lineTo(w*.26,b);ctx.lineTo(-w*.26,b);ctx.closePath()};hole(-L*.65,-L+68);hole(-L*.12,-L*.59)}
 ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=8;ctx.shadowOffsetY=3;ctx.fillStyle=goldGradient(ctx,w);ctx.fill('evenodd');ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle='#ffebae';ctx.lineWidth=1.6;ctx.stroke();ctx.restore()
}
function hub(ctx,x,y,r,diamond=false){
 ctx.save();disk(ctx,x,y,r);let g=ctx.createRadialGradient(x-r*.35,y-r*.35,r*.05,x,y,r);g.addColorStop(0,'#fff7d4');g.addColorStop(.3,'#e7c477');g.addColorStop(.65,'#967034');g.addColorStop(.85,'#ffe5a0');g.addColorStop(1,'#71420c');ctx.fillStyle=g;ctx.fill();disk(ctx,x,y,r*.76);ctx.strokeStyle='#fff0bb';ctx.lineWidth=1.5;ctx.stroke();
 if(diamond){disk(ctx,x,y,r*.61);g=ctx.createRadialGradient(x-r*.25,y-r*.3,1,x,y,r*.65);g.addColorStop(0,'#fff');g.addColorStop(.47,'#dcdbe0');g.addColorStop(1,'#5d616b');ctx.fillStyle=g;ctx.fill();for(let i=0;i<8;i++){let a=i*TAU/8;poly(ctx,[[x,y],[x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58],[x+Math.cos(a+.54)*r*.58,y+Math.sin(a+.54)*r*.58]]);ctx.fillStyle=i%2?'#ffffff66':'#7a829966';ctx.fill()}}
 ctx.restore()
}
function clocks(ctx,now,x,y,h,m,s,skull=false){
 const sec=now.getSeconds()+now.getMilliseconds()/1000,min=now.getMinutes()+sec/60,hr=now.getHours()%12+min/60;
 hand(ctx,x,y,hr*TAU/12,h,skull?34:27,skull);hand(ctx,x,y,min*TAU/60,m,skull?32:22,skull);
 hand(ctx,x,y,sec*TAU/60,s,8,false,true);hub(ctx,x,y,skull?31:29,skull)
}
function diamonds(ctx,t,points){ctx.save();ctx.globalCompositeOperation='screen';points.forEach(([x,y,r],i)=>{let p=Math.pow(Math.max(0,Math.sin(t*.87+i*1.63)),20)*.87;if(p<.02)return;let gr=ctx.createRadialGradient(x,y,0,x,y,r*1.15);gr.addColorStop(0,'rgba(255,255,255,'+p+')');gr.addColorStop(.22,'rgba(255,244,218,'+p*.48+')');gr.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gr;ctx.fillRect(x-r*1.15,y-r*1.15,r*2.3,r*2.3);ctx.strokeStyle='rgba(255,255,255,'+p*.66+')';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x-r*.72,y);ctx.lineTo(x+r*.72,y);ctx.moveTo(x,y-r*.72);ctx.lineTo(x,y+r*.72);ctx.stroke()});ctx.restore()}
function goldMask(base,box){
 const [x,y,w,h]=box,c=canvas(w,h),cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(base,x,y,w,h,0,0,w,h);let im=cx.getImageData(0,0,w,h);
 for(let i=0;i<im.data.length;i+=4){const r=im.data[i],g=im.data[i+1],b=im.data[i+2];const m=Math.max(0,Math.min(1,(r-b-18)/55))*Math.max(0,Math.min(1,(r-75)/100));im.data[i]=255;im.data[i+1]=225;im.data[i+2]=128;im.data[i+3]=Math.round(m*165)}cx.putImageData(im,0,0);return {c,x,y,w,h,layer:canvas(w,h)}
}
function reflect(ctx,t,o,speed=.18){
 const {c,x,y,w,h,layer}=o,lc=layer.getContext('2d');lc.globalCompositeOperation='source-over';lc.clearRect(0,0,w,h);const k=((t*speed)%1)*(w+h)-h*.5;
 let gr=lc.createLinearGradient(k-160,-60,k+160,h*.5);gr.addColorStop(0,'#ffffff00');gr.addColorStop(.42,'#ffffff00');gr.addColorStop(.5,'#fff6d985');gr.addColorStop(.58,'#ffffff00');gr.addColorStop(1,'#ffffff00');lc.fillStyle=gr;lc.fillRect(0,0,w,h);lc.globalCompositeOperation='destination-in';lc.drawImage(c,0,0);ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(layer,x,y);ctx.restore()
}
const jawPts=[[403,758],[439,761],[456,792],[472,829],[492,848],[516,843],[546,872],[553,905],[578,917],[626,922],[675,913],[702,879],[716,850],[739,849],[770,824],[785,791],[798,762],[829,757],[827,802],[809,835],[805,914],[777,952],[713,1026],[675,1053],[581,1057],[524,1022],[477,970],[439,925],[426,844],[408,800]];
function jawLayer(base){
 const c=canvas(450,320),cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(base,400,745,450,320,0,0,450,320);let im=cx.getImageData(0,0,450,320);
 for(let i=0;i<im.data.length;i+=4){const r=im.data[i],g=im.data[i+1],b=im.data[i+2];let a=Math.max(0,Math.min(1,(r-b-12)/32))*Math.max(0,Math.min(1,(r-25)/35));im.data[i+3]=Math.round(a*255)}cx.putImageData(im,0,0);
 return c
}
function drawJaw(ctx,c,t){
 const dy=-11*(1-Math.cos(t*2.1))*.5;if(Math.abs(dy)<.2)return;
 // The lower sculpture is mechanically separate. Raise it fractionally, maintaining jaw shape.
 ctx.save();poly(ctx,jawPts);ctx.clip();const g=ctx.createRadialGradient(623,904,12,620,905,250);g.addColorStop(0,'#121011');g.addColorStop(1,'#111012');ctx.fillStyle=g;ctx.fillRect(400,745,450,320);ctx.restore();
 ctx.save();ctx.translate(0,dy);poly(ctx,jawPts);ctx.clip();ctx.drawImage(c,400,745);ctx.restore()
}
export async function setup(){
 const base=await plate('golden-skull-clean.webp'),skull=goldMask(base,[361,319,530,738]);
 const gems=[[627,68,32],[891,140,31],[1089,336,32],[1166,614,34],[1095,882,31],[894,1084,32],[625,1161,33],[348,1082,32],[151,884,31],[76,614,32],[157,336,30],[363,143,31]];
 const ring=Array.from({length:28},(_,i)=>{const a=i*TAU/28;return [624+488*Math.sin(a),616+488*Math.cos(a),8]});
 return {pivot:[625,613],handStyle:'gold',clock:false,draw(ctx,t,now){
  ctx.drawImage(base,0,0,1254,1254);reflect(ctx,t,skull,.085);diamonds(ctx,t,gems);diamonds(ctx,t*.7+2,ring);
  clocks(ctx,now,625,613,350,460,433,true)
 }}
}
