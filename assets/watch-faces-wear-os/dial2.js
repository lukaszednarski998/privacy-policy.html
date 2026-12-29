const load=src=>new Promise((resolve,reject)=>{let i=new Image;i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL(src,import.meta.url).href});
export async function setup() {
  const img=await load('./2-clean.webp');
  const CX=632,CY=695,RX=244,RY=244;
  function draw(ctx,t,now){
    ctx.drawImage(img,0,0,1254,1254);
    ctx.save();ctx.beginPath();ctx.ellipse(CX,CY,RX,RY,0,0,Math.PI*2);ctx.clip();
    ctx.translate(CX,CY);ctx.scale(RX,RY);ctx.rotate(t*Math.PI*1.35);ctx.scale(1/RX,1/RY);
    ctx.drawImage(img,-CX,-CY,1254,1254);
    ctx.restore();
    // Display true date within the original calendar window.
    ctx.save();ctx.fillStyle='#eee9e1';ctx.fillRect(595,984,65,56);ctx.font='bold 49px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#222';ctx.fillText(String(now.getDate()).padStart(2,'0'),627.5,1014);ctx.restore();
  }
  return {draw,pivot:[628,630],handStyle:'red'};
}
