(()=>{'use strict';
  const payload=JSON.parse(document.getElementById('catalog-index').textContent),index=payload.products;
  Object.values(index).forEach(item=>{item.labels=payload.labels;item.languages=payload.languages;});
  const locale=document.documentElement.lang.toLowerCase();
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pending=new Map();let sequence=0;
  openProduct=async id=>{
    const item=index[id];if(!item)return;
    const ticket=++sequence;
    document.getElementById('productTitle').textContent=item.name;
    document.getElementById('productEyebrow').textContent=item.platforms.join(' · ');
    document.getElementById('productSubtitle').textContent=item.short;
    productCopy.textContent='…';galleryStrip.innerHTML='';galleryMain.removeAttribute('src');
    productModal.classList.add('open');document.body.classList.add('modal-open');document.getElementById('productClose').focus();
    try{
      if(!pending.has(id))pending.set(id,fetch('assets/catalog-20261219/'+id+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}));
      const source=await pending.get(id);if(ticket!==sequence)return;
      const copy={},subtitle={};
      for(const [lang,d] of Object.entries(source.descriptions)){
        const label=item.labels[lang]||item.labels.en;
        subtitle[lang]=d.short;
        copy[lang]=(source.store?'<p><a class="store-button" href="'+escape(source.store)+'" target="_blank" rel="noopener noreferrer">Google Play ↗</a></p>':'')+d.html+'<p><a class="store-button" href="apps/'+id+(lang==='en'?'':'-'+lang)+'.html">'+escape(label)+'</a></p>';
      }
      productData[id]={title:source.name,icon:source.cover,copy,subtitle,languages:item.languages,gallery:source.gallery};
      currentProduct=id;currentLang=copy[locale]?locale:'en';
      const icon=document.getElementById('productIcon');icon.src=source.cover;icon.alt=source.name;icon.style.display='block';document.querySelector('.product-head').classList.remove('no-image');
      renderProductLanguages(productData[id]);setProductLang(currentLang);await buildGallery(productData[id]);
    }catch(error){pending.delete(id);productCopy.innerHTML='<a href="apps/'+escape(id)+(locale==='en'?'':'-'+locale)+'.html">'+escape(item.labels[locale]||item.labels.en)+'</a>';}
  };
  buildGallery=async data=>{
    const video=document.getElementById('galleryVideo');video.preload='none';
    const show=i=>{
      const item=data.gallery[i];video.pause();video.removeAttribute('src');
      const isVideo=item.type==='video';galleryMain.style.display=isVideo?'none':'block';video.style.display=isVideo?'block':'none';
      if(isVideo){video.src=item.src;if(item.thumb)video.poster=item.thumb;video.load();}
      else {galleryMain.src=item.src;galleryMain.alt=item.alt;}
      galleryStrip.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',i===j));
    };
    galleryStrip.innerHTML=data.gallery.map((item,i)=>'<button class="gallery-thumb" type="button" aria-label="'+escape(item.alt)+' '+(i+1)+'"><img src="'+escape(item.thumb||item.src)+'" alt="" loading="lazy">'+(item.type==='video'?'<span class="media-play">▶</span>':'')+'</button>').join('');
    galleryStrip.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>show(i)));
    galleryMain.parentElement.classList.remove('empty-gallery');show(0);
  };
  const originalClose=closeModal;closeModal=m=>{if(m===productModal){sequence++;document.getElementById('galleryVideo').pause();}originalClose(m);};
  document.querySelectorAll('article[data-product]').forEach(card=>{
    card.addEventListener('click',event=>{if(!event.target.closest('a,button'))openProduct(card.dataset.product);});
    card.addEventListener('keydown',event=>{if(event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();openProduct(card.dataset.product);}});
  });
})();
