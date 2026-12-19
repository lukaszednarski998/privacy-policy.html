(()=>{'use strict';const dialog=document.querySelector('#lightbox');if(!dialog)return;
 const image=dialog.querySelector('img');const links=[...document.querySelectorAll('.media-gallery a[data-image]')];let current=0;let previous;
 const show=i=>{current=(i+links.length)%links.length;image.src=links[current].href;image.alt=links[current].querySelector('img').alt;};
 links.forEach((link,i)=>link.addEventListener('click',e=>{e.preventDefault();previous=link;show(i);dialog.showModal();}));
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelector('[data-prev]').onclick=()=>show(current-1);dialog.querySelector('[data-next]').onclick=()=>show(current+1);
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>previous?.focus());
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1);});
})();
