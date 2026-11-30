// The nine plates follow the order of the original F1160 character gallery.
const f1160Plates=[
  ['人形机器人 · 灰模三视图','Humanoid · clay model, three views'],
  ['人形机器人 · 暗背景材质测试','Humanoid · material study on black'],
  ['人形机器人 · 正面机械结构','Humanoid · exposed mechanisms, front view'],
  ['人形机器人 · 背部装甲','Humanoid · back armor'],
  ['人形机器人 · 正面装甲','Humanoid · front armor'],
  ['履带机器人 · 后侧','Tracked robot · rear three-quarter view'],
  ['履带机器人 · 正面','Tracked robot · front view'],
  ['履带机器人 · 侧面','Tracked robot · side view'],
  ['人形机器人 · 三向结构图','Humanoid · structure from three angles']
];
let f1160StripPosition=0;

function characterPlate(index,thumb=false){
  const number=String(index+1).padStart(2,'0');
  return fxMedia('f1160-characters/'+number+(thumb?'-thumb':'')+'.webp');
}

function f1160Characters(){
  const galleryTitle=t('角色图集','Character gallery');
  const arrow=(attr,direction,label)=>`<button type="button" class="character-arrow" ${attr}="${direction}" aria-label="${label}"><span aria-hidden="true">${direction<0?'←':'→'}</span></button>`;
  return `<section id="character-design" class="film-characters" data-paper-stop aria-labelledby="character-title">
    <h2 id="character-title">${t('角色设计与材质','Character design and materials')}</h2>
    <div class="character-feature">
      <div class="character-notes">
        <h3>${t('建模与贴图','Modeling &amp; texturing')}</h3>
        <p>${t('我在 Blender 里制作了两台机器人，再用 Substance 3D Painter 绘制贴图。人形机器人露出细长的关节，矮小的履带机器人则用黄色外壳包住底盘。','I modeled both robots in Blender and textured them in Substance 3D Painter. The humanoid exposes its slender joints. The smaller tracked robot has a yellow shell around its chassis.')}</p>
        <h3>${t('材质与灯光','Look development')}</h3>
        <p>${t('我用 Blender Cycles 检查材质。黄色漆面边缘露出的金属会接住亮光，下方的深色履带则让轮廓沉下来。','I checked the materials in Blender Cycles. Bare metal catches the light along the edges of the yellow paint, while the dark treads give the base a heavier silhouette.')}</p>
      </div>
      <img class="character-portrait" src="${fxMedia('f1160-characters/hero.webp')}" width="1200" height="2007" alt="${t('黄色履带机器人，方形显示屏和带磨痕的金属外壳','Yellow tracked robot with a square display and worn metal housing')}" loading="lazy">
    </div>
    <div class="character-gallery">
      <header><h3>${galleryTitle}</h3><span>${t('9 张','9 images')}</span></header>
      <div class="character-strip-wrap">
        ${arrow('data-strip-step',-1,t('向前翻图集','Scroll gallery back'))}
        <div class="character-strip">
          ${f1160Plates.map((plate,i)=>`<button type="button" class="character-thumb" data-plate="${i}" aria-haspopup="dialog" aria-label="${t('查看','Open')} ${i+1} / 9 · ${t(...plate)}"><img src="${characterPlate(i,true)}" width="220" height="510" alt="" loading="lazy"></button>`).join('')}
        </div>
        ${arrow('data-strip-step',1,t('向后翻图集','Scroll gallery forward'))}
      </div>
    </div>
    <dialog class="character-lightbox" aria-label="${galleryTitle}">
      <div class="character-lightbox-head"><strong>${galleryTitle}</strong><button type="button" class="character-close" autofocus>${t('关闭','Close')} <span aria-hidden="true">×</span></button></div>
      <div class="character-stage"><img alt="" draggable="false"></div>
      <footer>${arrow('data-plate-step',-1,t('上一张','Previous image'))}<p aria-live="polite" aria-atomic="true"></p>${arrow('data-plate-step',1,t('下一张','Next image'))}</footer>
    </dialog>
  </section>`;
}

function wireF1160Characters(section){
  const strip=section.querySelector('.character-strip'),thumbs=[...strip.children];
  const [back,forward]=section.querySelectorAll('[data-strip-step]');
  const dialog=section.querySelector('dialog'),stage=dialog.querySelector('.character-stage');
  const image=stage.querySelector('img'),caption=dialog.querySelector('footer p');
  let index=0,swipe=null;
  function updateArrows(){
    back.disabled=strip.scrollLeft<2;
    forward.disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2;
  }
  function scrollStrip(direction){
    const stride=thumbs[1].offsetLeft-thumbs[0].offsetLeft;
    const step=Math.max(1,Math.floor(strip.clientWidth/stride));
    strip.scrollBy({left:direction*step*stride,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  function show(number){
    index=(number+thumbs.length)%thumbs.length;
    const title=t(...f1160Plates[index]);
    image.src=characterPlate(index);
    image.alt=title;
    caption.textContent=(index+1)+' / '+thumbs.length+' · '+title;
  }
  strip.scrollLeft=f1160StripPosition;
  updateArrows();
  strip.onscroll=updateArrows;
  const resize=new ResizeObserver(updateArrows);
  resize.observe(strip);
  back.onclick=()=>scrollStrip(-1);
  forward.onclick=()=>scrollStrip(1);
  for(const button of thumbs)button.onclick=()=>{
    show(Number(button.dataset.plate));
    dialog.showModal();
  };
  for(const button of dialog.querySelectorAll('[data-plate-step]'))button.onclick=()=>show(index+Number(button.dataset.plateStep));
  dialog.querySelector('.character-close').onclick=()=>dialog.close();
  dialog.onkeydown=event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();
      show(index+(event.key==='ArrowLeft'?-1:1));
    }
  };
  stage.ontouchstart=event=>{
    swipe=event.touches.length===1?event.touches[0]:null;
  };
  stage.addEventListener('touchmove',event=>{
    if(!swipe||event.touches.length!==1)return;
    const finger=event.touches[0];
    if(Math.abs(finger.clientX-swipe.clientX)>Math.abs(finger.clientY-swipe.clientY)&&event.cancelable)event.preventDefault();
  },{passive:false});
  stage.ontouchend=event=>{
    if(!swipe)return;
    const finger=event.changedTouches[0];
    const dx=finger.clientX-swipe.clientX,dy=finger.clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)show(index+(dx<0?1:-1));
  };
  stage.ontouchcancel=()=>{swipe=null};
  dialog.onclose=()=>{
    const current=thumbs[index];
    const offset=current.getBoundingClientRect().left-strip.getBoundingClientRect().left;
    if(offset<0||offset+current.offsetWidth>strip.clientWidth)strip.scrollBy({left:offset-(strip.clientWidth-current.offsetWidth)/2,behavior:'instant'});
    current.focus({preventScroll:true});
  };
  return ()=>{
    f1160StripPosition=strip.scrollLeft;
    resize.disconnect();
    dialog.onclose=null;
    if(dialog.open)dialog.close();
  };
}
