const load=src=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL(src,import.meta.url).href});
export async function setup() {
 const img=await load('./7-clean.webp'), cx=628,cy=949,r=106;
 // Construct the hidden lower sector of the wheel from the upper half to let the full wheel turn,
 // while the front cooling grille remains in its exact position.
 const rotor=document.createElement('canvas');rotor.width=rotor.height=2*r;const rc=rotor.getContext('2d');
 rc.beginPath();rc.arc(r,r,r,0,Math.PI*2);rc.clip();
 rc.drawImage(img,cx-r,cy-r,r*2,r,r*0,0,r*2,r);
 rc.save();rc.translate(0,r*2);rc.scale(1,-1);rc.drawImage(img,cx-r,cy-r,r*2,r,0,0,r*2,r);rc.restore();
 const outlets=[[245,337,-1],[218,450,-1],[191,562,-1],[165,676,-1],[1006,338,1],[1034,449,1],[1059,562,1],[1086,674,1]];
 function smoke(ctx,t){
   ctx.save();ctx.beginPath();ctx.arc(627,627,575,0,Math.PI*2);ctx.clip();
   for(let j=0;j<outlets.length;j++){
     let [x,y,dir]=outlets[j];
     for(let k=0;k<8;k++){
       let age=((t*.72+k/8+j*.083)%1);
       let sway=Math.sin(t*2.7+j*3+k*.8+age*7)*age*12;
       let px=x+dir*age*74+sway,py=y-age*73+Math.sin(k*2+j)*age*15;
       let rad=6+age*25,alpha=.42*Math.sin(age*Math.PI)*Math.pow(1-age,.45);
       let grad=ctx.createRadialGradient(px,py,0,px,py,rad);
       grad.addColorStop(0,'rgba(215,218,224,'+alpha+')');grad.addColorStop(.42,'rgba(171,179,187,'+(alpha*.62)+')');grad.addColorStop(1,'rgba(178,184,190,0)');
       ctx.fillStyle=grad;ctx.fillRect(px-rad,py-rad,rad*2,rad*2);
     }
   }
   ctx.restore();
 }
 function draw(ctx,t,now){
   ctx.drawImage(img,0,0,1254,1254);
   ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();ctx.beginPath();ctx.rect(cx-r,cy-r,r*2,r+57);ctx.clip();
   ctx.translate(cx,cy);ctx.rotate(t*2.35);ctx.drawImage(rotor,-r,-r);ctx.restore();
   smoke(ctx,t);
   // calendar number is live, not baked in the concept.
   ctx.save();ctx.fillStyle='#151515';ctx.fillRect(599,392,53,55);ctx.fillStyle='#eee';ctx.font='bold 49px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(now.getDate()).padStart(2,'0'),625.5,421);ctx.restore();
 }
 return {draw,pivot:[629,611],handStyle:'red'};
}
