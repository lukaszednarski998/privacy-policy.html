(()=>{'use strict';const dialog=document.querySelector('#lightbox');if(!dialog)return;
 const image=dialog.querySelector('img');const links=[...document.querySelectorAll('.media-gallery a[data-image]')];let current=0;let previous;
 const show=i=>{current=(i+links.length)%links.length;image.src=links[current].href;image.alt=links[current].querySelector('img').alt;};
 links.forEach((link,i)=>link.addEventListener('click',e=>{e.preventDefault();previous=link;show(i);dialog.showModal();}));
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.querySelector('[data-prev]').onclick=()=>show(current-1);dialog.querySelector('[data-next]').onclick=()=>show(current+1);
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>previous?.focus());
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1);});
})();

/* Studio share: every available detail page shares its exact Google Play listing, not the catalogue URL. */
(()=>{
 'use strict';
 const status=document.querySelector('.intro .available[role="status"]');
 const store=document.querySelector('.intro .actions a.primary[href*="play.google.com/store/apps/details"]');
 if(!status||!store||document.getElementById('gameStoreShare'))return;
 const target=new URL(store.href);
 if(target.protocol!=='https:'||target.hostname!=='play.google.com'||target.pathname!=='/store/apps/details'||!target.searchParams.get('id'))return;
 const url=target.href,title=(document.querySelector('.intro h1')?.textContent||document.title).trim();
 const words={en:['Share','Copy link','More apps','Copied','Close'],pl:['Udostępnij','Kopiuj link','Więcej aplikacji','Skopiowano','Zamknij'],de:['Teilen','Link kopieren','Weitere Apps','Kopiert','Schließen'],fr:['Partager','Copier le lien','Autres applications','Copié','Fermer'],es:['Compartir','Copiar enlace','Más aplicaciones','Copiado','Cerrar'],it:['Condividi','Copia link','Altre app','Copiato','Chiudi'],pt:['Compartilhar','Copiar link','Mais aplicativos','Copiado','Fechar'],ja:['共有','リンクをコピー','その他のアプリ','コピーしました','閉じる'],ko:['공유','링크 복사','다른 앱','복사됨','닫기'],zh:['分享','复制链接','更多应用','已复制','关闭'],tr:['Paylaş','Bağlantıyı kopyala','Diğer uygulamalar','Kopyalandı','Kapat'],id:['Bagikan','Salin tautan','Aplikasi lainnya','Disalin','Tutup'],ru:['Поделиться','Копировать ссылку','Другие приложения','Скопировано','Закрыть'],uk:['Поділитися','Копіювати посилання','Інші додатки','Скопійовано','Закрити']};
 const [share,copy,more,copied,close]=words[(document.documentElement.lang||'en').toLowerCase().split('-')[0]]||words.en;
 const style=document.createElement('style');style.textContent=`
 .intro .game-share-status{display:flex;align-items:center;gap:12px;margin:1em 0;min-width:0}
 .intro .game-share-status .available{flex:1;min-width:0;margin:0;padding:3px 8px;overflow-wrap:anywhere}
 #gameStoreShare{display:inline-grid;place-items:center;flex:0 0 auto;width:40px;height:40px;padding:0;border:1px solid #ff5555;border-radius:10px;background:linear-gradient(145deg,#aaa,#333 25%,#111 70%,#777);cursor:pointer;animation:gameSharePulse 2.4s infinite}
 #gameStoreShare svg{width:33px;height:33px;display:block}#gameStoreShare:hover{filter:brightness(1.35);transform:scale(1.06)}#gameStoreShare:focus-visible{outline:2px solid white;outline-offset:3px}
 @keyframes gameSharePulse{0%,100%{box-shadow:0 0 3px #f33}50%{box-shadow:0 0 12px #f33,inset 0 0 5px #f33}}
 #gameShareDialog{box-sizing:border-box;width:min(92vw,440px);max-width:92vw;max-height:85vh;overflow:auto;background:#171313;color:#fff;border:1px solid #e44;border-radius:16px;padding:20px;box-shadow:0 0 24px #a22;margin:auto;position:fixed;inset:0}
 #gameShareDialog::backdrop{background:#000b}#gameShareDialog .share-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:16px}
 #gameShareDialog button,#gameShareDialog a{position:static;display:block;font:inherit;color:#fff;background:#302525;border:1px solid #754040;border-radius:8px;padding:11px 8px;min-height:44px;text-align:center;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
 #gameShareDialog button:hover,#gameShareDialog a:hover{background:#5b2027;border-color:#e44}
 #gameShareDialog h2{margin:0;color:#fff;font-size:clamp(18px,5vw,25px)}#gameShareDialog input{display:block;width:100%;box-sizing:border-box;margin-top:12px;padding:10px;color:#fff;background:#222;border:1px solid #777;font-size:14px;border-radius:6px}
 #gameShareDialog .share-close{margin-top:12px;width:100%;background:#a60912}
 @media(prefers-reduced-motion:reduce){#gameStoreShare{animation:none}}@media(max-width:420px){#gameStoreShare{width:38px;height:38px}#gameStoreShare svg{width:31px;height:31px}#gameShareDialog{padding:14px}}
 `;document.head.append(style);
 const button=document.createElement('button');button.id='gameStoreShare';button.type='button';button.title=share+' · Google Play';button.setAttribute('aria-label',button.title);button.setAttribute('aria-haspopup','dialog');
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40"><defs><radialGradient id="gameStoreShareRed" cx=".3" cy=".2"><stop stop-color="#ffcccc"/><stop offset=".45" stop-color="#ff4444"/><stop offset="1" stop-color="#a00000"/></radialGradient></defs><rect x="1" y="1" width="38" height="38" rx="8" fill="#171717" stroke="#777"/><path d="M12 20L28 10M12 20L28 30" stroke="#ff5555" stroke-width="4" stroke-linecap="round"/><g fill="url(#gameStoreShareRed)" stroke="#ffaaaa"><circle cx="12" cy="20" r="5.5"/><circle cx="28" cy="10" r="5.5"/><circle cx="28" cy="30" r="5.5"/></g></svg>';
 const row=document.createElement('div');row.className='game-share-status';status.before(row);row.append(status,button);
 const dialog=document.createElement('dialog');dialog.id='gameShareDialog';dialog.setAttribute('aria-labelledby','gameShareTitle');document.body.append(dialog);
 const heading=document.createElement('h2');heading.id='gameShareTitle';heading.textContent=share+' · Google Play';dialog.append(heading);
 const input=document.createElement('input');input.type='url';input.readOnly=true;input.value=url;input.setAttribute('aria-label',copy+' · Google Play');dialog.append(input);
 const grid=document.createElement('div');grid.className='share-grid';dialog.append(grid);
 const u=encodeURIComponent(url),t=encodeURIComponent(title),message=encodeURIComponent(title+' '+url);
 function link(name,href,external=true){const a=document.createElement('a');a.textContent=name;a.href=href;if(external){a.target='_blank';a.rel='noopener noreferrer'}grid.append(a)}
 function action(name,fn){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>fn(b);grid.append(b);return b}
 if(navigator.share)action(more,async()=>{try{await navigator.share({title,url});dialog.close()}catch(e){if(e.name!=='AbortError')input.select()}});
 const copyButton=action(copy,async b=>{try{await navigator.clipboard.writeText(url);b.textContent=copied}catch(e){input.focus();input.select();try{if(document.execCommand('copy'))b.textContent=copied}catch(_){}}});
 link('Facebook','https://www.facebook.com/sharer/sharer.php?u='+u);
 link('WhatsApp','https://wa.me/?text='+message);
 link('Telegram','https://t.me/share/url?url='+u+'&text='+t);
 link('X','https://twitter.com/intent/tweet?url='+u+'&text='+t);
 link('Reddit','https://www.reddit.com/submit?url='+u+'&title='+t);
 link('LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u);
 link('E-mail','mailto:?subject='+t+'&body='+u,false);
 link('SMS','sms:'+(/iPhone|iPad|iPod/i.test(navigator.userAgent)?'&':'?')+'body='+u,false);
 const closer=document.createElement('button');closer.type='button';closer.className='share-close';closer.textContent=close;closer.onclick=()=>dialog.close();dialog.append(closer);
 button.onclick=()=>{copyButton.textContent=copy;dialog.showModal()};dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>button.focus());
})();
