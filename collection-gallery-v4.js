/* Collection photo controls keep product links available. */
(function(){
'use strict';
const sets={
 redgirl:{root:'images/red-scarf-girl/',files:["01-front.jpg","02-packaging-view.jpg","03-angle.jpg","04-face.jpg","05-scarf.jpg","06-skirt-legs.jpg","07-pin-back.jpg","08-full-back.jpg"],ko:['정면 모습','두 번째 전체 모습','측면 전체 모습','얼굴 디테일','목도리 디테일','스커트와 다리 디테일','뒷면 핀 장식','뒷면 전체 모습'],en:['Front view','Second view','Angled view','Face detail','Scarf detail','Skirt and legs detail','Back pin detail','Full back view']},
 floral:{root:'images/floral-pillow/',files:['01-floral.webp','02-detail.webp'],ko:['분홍꽃무늬 목베개','꽃무늬와 매듭 디테일'],en:['Pink floral Korean neck pillow','Floral pattern and tie detail']},
 umbrella:{root:'images/dancheong-umbrella/',files:['02-canopy.webp','01-open.webp','03-border.webp','04-ribs.webp','05-folded.webp','06-snap.webp'],ko:['우산 상단','펼친 우산','단청 문양','우산살','접은 우산','고정 단추'],en:['Canopy','Open umbrella','Dancheong border','Frame','Folded umbrella','Fastening']},
 pillow:{root:'images/korean-pillow/',files:['01-striped-pair.webp','04-side.webp','02-ties.webp','03-seam.webp','05-cover-detail.webp'],ko:['줄무늬 목베개','커버와 매듭','매듭과 줄무늬 끝단','끝단과 봉제선','커버 디테일'],en:['Striped neck pillows','Cover and ties','Ties and striped ends','End seam','Cover detail']}
};
const lang=document.documentElement.lang==='ko'?'ko':'en';
document.querySelectorAll('[data-card-gallery]').forEach(stage=>{
 const set=sets[stage.dataset.cardGallery];if(!set)return;
 const img=stage.querySelector('img'),status=stage.querySelector('[data-card-count]');let index=0;
 function step(delta){index=(index+delta+set.files.length)%set.files.length;img.src=set.root+set.files[index];img.alt=set[lang][index];status.textContent=(index+1)+' / '+set.files.length;}
 stage.querySelector('[data-card-prev]').addEventListener('click',()=>step(-1));
 stage.querySelector('[data-card-next]').addEventListener('click',()=>step(1));
});
})();