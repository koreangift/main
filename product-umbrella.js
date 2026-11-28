(function(){
'use strict';
const root=document.querySelector('[data-product-gallery]');if(!root)return;
const thumbs=[...root.querySelectorAll('[data-photo]')],main=root.querySelector('#product-photo'),caption=root.querySelector('#photo-caption'),count=root.querySelector('#photo-count');
const modal=document.querySelector('#product-lightbox'),zoom=modal.querySelector('img'),zoomCaption=modal.querySelector('.lightbox-caption');let selected=0;
function select(index,focus=false){
 selected=(index+thumbs.length)%thumbs.length;const active=thumbs[selected],img=active.querySelector('img');
 main.src=active.dataset.full;main.alt=img.alt;caption.textContent=img.alt;count.textContent=(selected+1)+' / '+thumbs.length;
 zoom.src=active.dataset.full;zoom.alt=img.alt;if(zoomCaption)zoomCaption.textContent=img.alt+' · '+count.textContent;
 thumbs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
 if(focus)active.focus();
}
thumbs.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
root.querySelector('[data-previous]').addEventListener('click',()=>select(selected-1));
root.querySelector('[data-next]').addEventListener('click',()=>select(selected+1));
root.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1),e.target.closest('[data-photo]')!==null)}});
root.querySelector('[data-open]').addEventListener('click',()=>{select(selected);modal.showModal()});
modal.querySelector('.modal-close').addEventListener('click',()=>modal.close());
modal.querySelector('[data-previous]')?.addEventListener('click',()=>select(selected-1));
modal.querySelector('[data-next]')?.addEventListener('click',()=>select(selected+1));
modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1))}else if(e.target===zoom&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(selected+1)}});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
window.KGSwipe(root.querySelector('[data-open]'),step=>select(selected+step));
window.KGSwipe(zoom,step=>select(selected+step));
let zoomInputType='mouse';
zoom.addEventListener('pointerdown',event=>{zoomInputType=event.pointerType||'mouse'});
zoom.addEventListener('click',event=>{if((event.pointerType||zoomInputType)==='mouse')select(selected+1)});
zoom.tabIndex=0;
zoom.setAttribute('role','button');
zoom.setAttribute('aria-label',document.documentElement.lang==='en'?'View next photo; use left and right arrow keys to browse':'클릭하면 다음 사진으로 이동합니다. 좌우 방향키로도 넘길 수 있습니다.');
main.draggable=false;zoom.draggable=false;
count.parentElement.setAttribute('aria-live','polite');
count.parentElement.setAttribute('aria-atomic','true');
select(0);
})();
