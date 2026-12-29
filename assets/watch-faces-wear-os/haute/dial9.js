const TAU=Math.PI*2,X=622,Y=628;
const load=(f)=>new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./assets/'+f,import.meta.url).href});
function makeCanvas(){const c=document.createElement('canvas');c.width=c.height=1254;return c}
function circ(q,x,y,r){q.beginPath();q.arc(x,y,r,0,TAU);q.closePath()}
function holes(q){
 // Five exact openings in the forged rim, traced around the rounded internal edges.
 q.beginPath();
 q.moveTo(342,359);q.bezierCurveTo(322,337,328,322,350,306);q.bezierCurveTo(415,250,509,214,594,204);q.bezierCurveTo(631,200,651,198,646,229);q.bezierCurveTo(642,252,605,332,582,391);q.bezierCurveTo(565,438,560,482,540,497);q.bezierCurveTo(507,521,475,491,443,461);q.closePath();
 q.moveTo(759,234);q.bezierCurveTo(780,222,808,234,844,251);q.bezierCurveTo(915,288,977,349,1006,430);q.bezierCurveTo(1017,458,1015,474,1000,486);q.bezierCurveTo(985,498,955,499,910,503);q.lineTo(734,508);q.bezierCurveTo(699,507,675,491,663,467);q.bezierCurveTo(648,435,656,401,675,357);q.bezierCurveTo(698,300,731,250,759,234);q.closePath();
 q.moveTo(1007,549);q.bezierCurveTo(1030,547,1044,556,1051,579);q.bezierCurveTo(1068,643,1046,735,1013,801);q.bezierCurveTo(987,856,982,870,955,847);q.bezierCurveTo(917,816,871,762,832,718);q.bezierCurveTo(800,681,794,656,807,616);q.bezierCurveTo(821,575,892,552,964,549);q.closePath();
 q.moveTo(583,1027);q.bezierCurveTo(600,986,631,941,649,891);q.bezierCurveTo(668,837,678,800,701,786);q.bezierCurveTo(729,760,759,774,787,793);q.bezierCurveTo(832,827,878,866,911,909);q.bezierCurveTo(927,930,922,951,898,972);q.bezierCurveTo(827,1038,699,1077,614,1069);q.bezierCurveTo(582,1067,570,1055,583,1027);q.closePath();
 q.moveTo(254,786);q.bezierCurveTo(284,772,346,761,411,758);q.bezierCurveTo(461,757,505,771,532,809);q.bezierCurveTo(562,843,562,878,543,932);q.bezierCurveTo(530,969,508,1021,484,1038);q.bezierCurveTo(466,1050,439,1028,416,1014);q.bezierCurveTo(348,965,292,903,255,834);q.bezierCurveTo(240,810,240,793,254,786);q.closePath();
 q.moveTo(211,711);q.bezierCurveTo(191,686,190,645,200,579);q.bezierCurveTo(207,527,226,466,253,445);q.bezierCurveTo(276,426,301,426,321,441);q.bezierCurveTo(350,463,387,520,409,574);q.bezierCurveTo(434,632,438,649,416,660);q.bezierCurveTo(367,683,244,718,215,719);q.closePath()
}
function caliper(q){
 q.beginPath();q.moveTo(884,315);q.bezierCurveTo(914,307,945,328,963,364);q.bezierCurveTo(1001,397,1019,446,1031,495);q.bezierCurveTo(1049,557,1060,607,1053,661);q.bezierCurveTo(1043,737,1029,796,1000,830);q.bezierCurveTo(967,868,932,905,910,947);q.bezierCurveTo(891,979,854,984,828,961);q.bezierCurveTo(824,923,835,868,842,820);q.bezierCurveTo(833,778,849,730,848,682);q.bezierCurveTo(850,614,855,558,844,528);q.bezierCurveTo(844,492,846,449,848,403);q.bezierCurveTo(848,369,850,338,884,315);q.closePath()
}
function plaque(q){q.beginPath();q.moveTo(411,87);q.quadraticCurveTo(617,23,837,83);q.lineTo(780,179);q.quadraticCurveTo(766,199,734,202);q.lineTo(510,202);q.quadraticCurveTo(479,198,464,181);q.closePath()}
function rotating(q,img,a){q.save();q.translate(X,Y);q.rotate(a);q.drawImage(img,-X,-Y);q.restore()}
function prep(clean,under){
 const rotor=makeCanvas(),r=rotor.getContext('2d');r.save();circ(r,X,Y,464);r.clip();r.drawImage(under,0,0);r.save();r.beginPath();r.rect(X,0,1254-X,1254);r.clip();r.translate(2*X,0);r.scale(-1,1);r.drawImage(under,0,0);r.restore();r.restore();
 const wheel=makeCanvas(),w=wheel.getContext('2d');w.save();circ(w,X,Y,470);w.clip();w.drawImage(clean,0,0);
 // A tiny section under the badge has no exposed rim in the source; use the corresponding forged section rotated one spoke pitch.
 w.save();w.beginPath();w.rect(418,0,417,204);w.clip();rotating(w,clean,TAU/5);w.restore();w.globalCompositeOperation='destination-out';holes(w);w.fillStyle='#000';w.fill();w.restore();
 // The stationary red caliper is composited separately. Remove residual red edge
 // pixels from the rotating forged-wheel sprite so no false caliper fragments move.
 const mask=w.getImageData(0,0,1254,1254),px=mask.data;
 for(let i=0;i<px.length;i+=4){const r=px[i],g=px[i+1],b=px[i+2];if(r>55&&r-g>18&&r-b>14){px[i+3]=0}}
 w.putImageData(mask,0,0);
 return {rotor,wheel}
}
function hand(q,a,L,width,seconds=false){q.save();q.translate(X,Y);q.rotate(a);q.shadowColor='#080a0cdd';q.shadowBlur=6;q.shadowOffsetX=3;q.shadowOffsetY=3;
 if(seconds){q.beginPath();q.moveTo(0,39);q.lineTo(-2,-L*.72);q.lineTo(-16,-L*.84);q.lineTo(0,-L);q.lineTo(16,-L*.84);q.lineTo(2,-L*.72);q.lineTo(0,39);q.closePath()}
 else{q.beginPath();q.moveTo(-5,9);q.lineTo(-6,-L*.11);q.lineTo(-width*.73,-L*.21);q.lineTo(-width,-L*.85);q.lineTo(0,-L);q.lineTo(width,-L*.85);q.lineTo(width*.73,-L*.21);q.lineTo(6,-L*.11);q.lineTo(5,9);q.closePath()}
 let g=q.createLinearGradient(-width,0,width,0);g.addColorStop(0,'#92030a');g.addColorStop(.24,'#ed182c');g.addColorStop(.46,'#ffb5b4');g.addColorStop(.56,'#fe1929');g.addColorStop(1,'#a3000b');q.fillStyle=g;q.fill();q.shadowBlur=0;q.shadowOffsetX=q.shadowOffsetY=0;q.strokeStyle='#7d050d';q.lineWidth=1.5;q.stroke();
 q.beginPath();if(seconds){q.moveTo(0,-L+9);q.lineTo(-10,-L*.84);q.lineTo(0,-L*.74);q.lineTo(10,-L*.84)}else{q.moveTo(0,-L+16);q.lineTo(-width+6,-L*.84);q.lineTo(-width*.56,-L*.23);q.lineTo(width*.56,-L*.23);q.lineTo(width-6,-L*.84)}q.closePath();g=q.createLinearGradient(-width,0,width,0);g.addColorStop(0,'#aaaeb1');g.addColorStop(.27,'#fefefe');g.addColorStop(.48,'#d7e0e8');g.addColorStop(.57,'#fff');g.addColorStop(1,'#abb2b7');q.fillStyle=g;q.fill();q.strokeStyle='#f8cfd1';q.lineWidth=1;q.stroke();q.restore()
}
function hub(q){q.save();q.shadowColor='#000b';q.shadowBlur=4;q.shadowOffsetY=3;let g=q.createRadialGradient(X-8,Y-9,1,X,Y,30);g.addColorStop(0,'#b4bbc1');g.addColorStop(.34,'#676b70');g.addColorStop(.78,'#222629');g.addColorStop(1,'#05080b');circ(q,X,Y,29);q.fillStyle=g;q.fill();q.shadowBlur=0;q.shadowOffsetY=0;q.strokeStyle='#555a5f';q.lineWidth=2;q.stroke();circ(q,X,Y,9);q.fillStyle='#111518';q.fill();q.restore()}
export async function setup(){const [clean,under]=await Promise.all([load('haute-09-clean.webp'),load('haute-09-under-clean.webp')]);const {rotor,wheel}=prep(clean,under);return{clock:false,pivot:[X,Y],handStyle:'red',draw(q,t,now){
 q.drawImage(under,0,0,1254,1254);
 // Both mechanical parts turn together as on a real road wheel; caliper remains fixed.
 const a=t*.84+.18*Math.sin(t*.56);rotating(q,rotor,a);q.save();caliper(q);q.clip();q.drawImage(under,0,0);q.restore();rotating(q,wheel,a);q.save();plaque(q);q.clip();q.drawImage(under,0,0);q.restore();
 const s=now.getSeconds()+now.getMilliseconds()/1000,m=now.getMinutes()+s/60,h=now.getHours()%12+m/60;hand(q,h*TAU/12,361,22);hand(q,m*TAU/60,489,20);hand(q,s*TAU/60,498,8,true);hub(q)
 }}}
