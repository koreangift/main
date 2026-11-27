/* Pointer-based image navigation: touch, pen and mouse; vertical scrolling remains native. */
(function(){
'use strict';
window.KGSwipe=function(surface,onStep){
 let gesture=null,suppressClickUntil=0;
 const reset=()=>{gesture=null;surface.classList.remove('is-dragging');surface.style.removeProperty('--swipe-offset')};
 surface.classList.add('swipe-surface');
 surface.addEventListener('dragstart',event=>event.preventDefault());
 surface.addEventListener('pointerdown',event=>{
  if(!event.isPrimary){reset();return}
  if(event.pointerType==='mouse'&&event.button!==0)return;
  suppressClickUntil=0;
  gesture={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,axis:null,width:surface.getBoundingClientRect().width};
  try{surface.setPointerCapture(event.pointerId)}catch{}
 });
 surface.addEventListener('pointermove',event=>{
  if(!gesture||event.pointerId!==gesture.id)return;
  const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
  if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=10){
   gesture.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';
  }
  if(gesture.axis!=='x')return;
  gesture.dx=dx;surface.classList.add('is-dragging');
  surface.style.setProperty('--swipe-offset',Math.max(-32,Math.min(32,dx/5))+'px');
  if(event.cancelable)event.preventDefault();
 },{passive:false});
 surface.addEventListener('pointerup',event=>{
  if(!gesture||event.pointerId!==gesture.id)return;
  const g=gesture,dx=event.clientX-g.x,dy=event.clientY-g.y;
  const horizontal=g.axis==='x'&&Math.abs(dx)>Math.abs(dy)*1.2;
  const change=horizontal&&Math.abs(dx)>=Math.max(36,Math.min(80,g.width*.08));
  if(horizontal&&Math.abs(dx)>10)suppressClickUntil=Date.now()+500;
  reset();
  if(change)onStep(dx<0?1:-1);
 });
 surface.addEventListener('pointercancel',reset);
 surface.addEventListener('lostpointercapture',reset);
 surface.addEventListener('click',event=>{
  if(Date.now()<suppressClickUntil){event.preventDefault();event.stopImmediatePropagation()}
 },true);
 return {cancel:reset};
};
})();
