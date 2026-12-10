// The nine plates follow the order of the original F1160 character gallery.
const f1160Plates=[
  ['人形机器人 · 灰模三视图','Humanoid · clay model, three views',603],
  ['人形机器人 · 暗背景材质测试','Humanoid · material study on black',259],
  ['人形机器人 · 正面机械结构','Humanoid · exposed mechanisms, front view',214],
  ['人形机器人 · 背部装甲','Humanoid · back armor',259],
  ['人形机器人 · 正面装甲','Humanoid · front armor',259],
  ['履带机器人 · 后侧','Tracked robot · rear three-quarter view',268],
  ['履带机器人 · 正面','Tracked robot · front view',268],
  ['履带机器人 · 侧面','Tracked robot · side view',259],
  ['人形机器人 · 三向结构图','Humanoid · structure from three angles',588]
];
let f1160StripPosition=0;
let characterRigPlayback=null;

function characterPlate(index,thumb=false){
  const number=String(index+1).padStart(2,'0');
  return fxMedia('f1160-characters/'+number+(thumb?'-thumb':'')+'.webp');
}

function f1160Characters(){
  const galleryTitle=t('角色图集','Character gallery');
  const parts=f1160RigCues().filter(cue=>cue[3]);
  function partButtons(pin){
    return parts.map(([time,title,,part,short=title])=>`<button type="button" class="${pin?'rig-pin':'rig-chapter'}" data-part="${part}" aria-expanded="false" aria-controls="character-rig-player" aria-label="${t('看绑定演示','Watch the rig')} · ${title} · ${guideClock(time)}"><span>${short}</span>${pin?'':`<small>${guideClock(time)}</small>`}</button>`).join('');
  }
  const arrow=(attr,direction,label)=>`<button type="button" class="character-arrow" ${attr}="${direction}" aria-label="${label}"><span aria-hidden="true">${direction<0?'←':'→'}</span></button>`;
  return `<section id="character-design" class="film-characters" data-paper-stop aria-labelledby="character-title">
    <h2 id="character-title">${t('角色设计与材质','Character design and materials')}</h2>
    <div class="character-feature">
      <div class="character-notes">
        <div><h3>${t('建模与贴图','Modeling &amp; texturing')}</h3>
        <p>${t('我在 Blender 里制作了两台机器人，再用 Substance 3D Painter 绘制贴图。人形机器人露出细长的关节，矮小的履带机器人则用黄色外壳包住底盘。','I modeled both robots in Blender and textured them in Substance 3D Painter. The humanoid exposes its slender joints. The smaller tracked robot has a yellow shell around its chassis.')}</p>
        </div><div><h3>${t('材质与灯光','Look development')}</h3>
        <p>${t('我用 Blender Cycles 检查材质。黄色漆面边缘露出的金属会接住亮光，下方的深色履带则让轮廓沉下来。','I checked the materials in Blender Cycles. Bare metal catches the light along the edges of the yellow paint, while the dark treads give the base a heavier silhouette.')}</p>
        </div>
      </div>
      <figure class="character-study">
        <div class="character-frame">
          <img class="character-portrait" src="${fxMedia('f1160-characters/hero.webp')}" width="1200" height="2007" alt="${t('黄色履带机器人，方形显示屏和带磨痕的金属外壳','Yellow tracked robot with a square display and worn metal housing')}" loading="lazy">
          ${partButtons(true)}
          <div id="character-rig-player" class="character-rig-player" hidden>
            <header><h3 id="character-rig-title"></h3><button type="button" data-rig-back>← ${t('返回角色图','Back to character')}</button></header>
            <video controls playsinline preload="none" width="832" height="624" aria-labelledby="character-rig-title"></video>
            <p></p>
          </div>
        </div>
        <figcaption><span>${t('Maya 绑定','Maya rig')}</span><div role="group" aria-label="${t('选择绑定部件','Choose a rig part')}">${partButtons(false)}</div></figcaption>
      </figure>
    </div>
    <div class="character-gallery">
      <header><h3>${galleryTitle}</h3><div class="character-gallery-tools"><span>${t('9 张','9 images')}</span>
        ${arrow('data-strip-step',-1,t('向前翻图集','Scroll gallery back'))}
        ${arrow('data-strip-step',1,t('向后翻图集','Scroll gallery forward'))}
      </div></header>
      <div class="character-strip">
        ${f1160Plates.map(([zh,en,width],i)=>`<button type="button" class="character-thumb" data-plate="${i}" aria-haspopup="dialog" aria-label="${t('查看','Open')} ${i+1} / 9 · ${t(zh,en)}" title="${t(zh,en)}"><img src="${characterPlate(i,true)}" width="${width}" height="460" alt="" loading="lazy"></button>`).join('')}
      </div>
    </div>
    <dialog class="character-lightbox" aria-label="${galleryTitle}">
      <div class="character-lightbox-head"><strong>${galleryTitle}</strong><button type="button" class="character-close" autofocus>${t('关闭','Close')} <span aria-hidden="true">×</span></button></div>
      <div class="character-stage"><img alt="" draggable="false"></div>
      <footer>${arrow('data-plate-step',-1,t('上一张','Previous image'))}<p aria-live="polite" aria-atomic="true"></p>${arrow('data-plate-step',1,t('下一张','Next image'))}</footer>
    </dialog>
  </section>`;
}

function wireCharacterRig(figure){
  const buttons=[...figure.querySelectorAll('button[data-part]')];
  const player=figure.querySelector('.character-rig-player'),video=player.querySelector('video');
  const portrait=figure.querySelector('.character-portrait');
  const cues=f1160RigCues();
  let launcher=null;
  function display(part){
    player.hidden=!part;
    portrait.style.visibility=part?'hidden':'';
    for(const button of buttons){
      if(button.classList.contains('rig-pin'))button.hidden=!!part;
      button.setAttribute('aria-expanded',String(button.dataset.part===part));
    }
  }
  function open(button,savedTime,playing=true){
    launcher=button;
    const part=button.dataset.part;
    const [cue,title,note]=cues.find(row=>row[3]===part);
    const time=savedTime??cue;
    player.querySelector('h3').textContent=title;
    player.querySelector('p').textContent=note;
    display(part);
    if(!video.hasAttribute('src'))video.src=fxMedia('f1160-maya-rig.mp4');
    video.preload='metadata';
    if(!video.readyState)video.onloadedmetadata=()=>{
      video.onloadedmetadata=null;
      if(Math.abs(video.currentTime-time)>0.5)video.currentTime=time;
    };
    video.currentTime=time;
    if(playing)video.play().catch(()=>{});else video.pause();
  }
  function close(){
    video.onloadedmetadata=null;
    video.pause();
    characterRigPlayback=null;
    display(null);
    launcher.focus({preventScroll:true});
    figure.scrollIntoView({block:'nearest',behavior:'instant'});
    launcher=null;
  }
  for(const button of buttons)button.onclick=()=>{
    open(button);
    if(button.classList.contains('rig-pin'))video.focus({preventScroll:true});
    player.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  player.querySelector('[data-rig-back]').onclick=close;
  figure.onkeydown=event=>{
    if(event.key==='Escape'&&!event.defaultPrevented&&!player.hidden&&!document.fullscreenElement){
      event.preventDefault();close();
    }
  };
  if(characterRigPlayback){
    const {part,fromPin,time,playing}=characterRigPlayback;
    const button=buttons.find(b=>b.dataset.part===part&&b.classList.contains('rig-pin')===fromPin);
    open(button,time,playing);
  }
  return ()=>{
    if(launcher)characterRigPlayback={part:launcher.dataset.part,fromPin:launcher.classList.contains('rig-pin'),time:video.currentTime,playing:!video.paused&&!video.ended};
    video.onloadedmetadata=null;
    video.pause();
  };
}

function wireF1160Characters(section){
  const stopRig=wireCharacterRig(section.querySelector('.character-study'));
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
    strip.scrollBy({left:direction*strip.clientWidth*.9,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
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
    stopRig();
    f1160StripPosition=strip.scrollLeft;
    resize.disconnect();
    dialog.onclose=null;
    if(dialog.open)dialog.close();
  };
}
