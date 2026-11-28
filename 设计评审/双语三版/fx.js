'use strict';

const fxState={shot:'water',pass:'mesh',frame:0};
const homeFxShot='f1160-shot2';
const homeFxFrame=51;

function fxShots(){
  return [
    {id:'f1160-shot2',title:t('SHOT2 · 抬头','SHOT2 · Looking up'),project:'F1160',ratio:1920/818,start:1,count:101,fps:24,
      context:t('前景的机器人移开后，后方角色抬起头。把时间轴拖到抬头的中段，切换成片和白模，对照眼窝的轮廓与金属表面的反光。','As the foreground robot moves away, the figure behind it lifts its head. Scrub to the middle of the movement and switch passes to compare the eye socket’s silhouette with the reflections on the metal.'),
      credit:t('Scout Liao · 个人毕业短片《F1160》，负责全流程制作。','Scout Liao · F1160, a graduation film. Responsible for all aspects of production.'),
      passes:[
        ['final',t('成片','Final render'),t('留意脸部的磨损、反光和背景，它们怎样勾出头部转动的弧线。','Follow the worn metal, highlights and background as the head turns.')],
        ['clay',t('白模','Clay render'),t('沿着眼窝和下颌观察模型轮廓。长按对照按钮查看成片，松开回到白模。','Trace the eye socket and jawline. Hold the comparison button to see the final render at this frame.')]
      ]},
    {id:'f1160-shot5',title:t('SHOT5 · 肩甲与磨损','SHOT5 · Weathered armor'),project:'F1160',ratio:1920/818,start:1,count:66,fps:24,
      context:t('拖到第 33 帧，看画面左侧的肩甲。白模能看清几块面板怎样叠在一起，成片里红漆磨损的位置则勾出了面板边缘。','Scrub to frame 33 and look at the shoulder on the left of the image. The clay render shows how the plates overlap. In the final render, worn red paint picks out their edges.'),
      credit:t('Scout Liao · 个人毕业短片《F1160》，负责全流程制作。','Scout Liao · F1160, a graduation film. Responsible for all aspects of production.'),
      passes:[
        ['final',t('成片','Final render'),t('从红色肩甲沿外缘看向前臂，观察漆面的划痕和露出的金属。','Follow the outer edge of the red shoulder plate toward the forearm. Look for scratches in the paint and patches of exposed metal.')],
        ['clay',t('白模','Clay render'),t('观察肩甲的轮廓和层间阴影。长按对照按钮查看同一帧的成片，松开回到白模。','Look at the shoulder silhouette and the shadows between the plates. Hold to compare the final render at this frame, then release to return to clay.')]
      ]},
    {id:'water',title:t('浪尖反光','Crest reflections'),project:'OceanBox',camera:'048',start:1048,count:48,fps:24,
      context:t('固定机位下对齐三种水面表示。沿时间轴找到一处亮斑，再切换制作层，看反光的边界如何变化。','Three water representations share a fixed camera. Find a bright patch on the timeline, then switch passes to inspect its edge.'),
      credit:t('团队水体研究 · Houdini / Unreal Engine','Team water study · Houdini / Unreal Engine'),
      passes:[
        ['mesh',t('网格渲染','Mesh render'),t('以场景光照下的水面网格为参照，留意浪尖上连续移动的亮斑。','The mesh is lit by the scene. Follow the moving highlights along the crest.')],
        ['gs',t('高斯表示','Gaussian splats'),t('每个源帧使用独立的高斯模型。暂停在浪尖，观察细小反光的宽度。','Each source frame uses its own splat model. Pause on a crest and inspect the width of the smaller highlights.')],
        ['png',t('相机贴片','Billboard'),t('从机位 048 渲染的透明贴片保留了源画面中的光照。','The transparent billboard was rendered for camera 048 and carries the source lighting.')]
      ]},
    {id:'smoke',title:t('烟羽边缘','Plume edges'),project:t('体积烟雾','Volume study'),camera:'029',start:1,count:1,
      context:t('同一份烟雾几何，在相同的机位和裁切下分别查看原色与调色。观察变化最明显的薄烟边缘。','Inspect the same smoke geometry with original and graded colour at a fixed camera and crop. Look for the difference in the thinnest edges.'),
      credit:t('团队烟雾研究 · Unreal Engine','Team smoke study · Unreal Engine'),
      passes:[
        ['graded',t('调色画面','Graded render'),t('固定的 RGB 调色改变了烟羽的明暗。留意右侧薄烟与黑底的交界。','A fixed RGB grade changes the brightness of the plume. Inspect the thin right edge against black.')],
        ['raw',t('原色高斯','Original splats'),t('这是同一静态样本调色前的外观。颗粒的位置与机位均相同。','This is the same static sample before grading, with identical splat positions and camera.')]
      ]}
  ];
}

function fxCase(){
  const shots=fxShots();
  return `<header class="case-head ocean-head fx-head"><h1>${t('FX 作品集','FX Portfolio')}${inkDot}</h1>
    <p>${t('从毕业短片《F1160》的角色镜头，到水体与烟雾的团队研究。选一个镜头，拖到想看的画面，再切换制作层。','Explore character shots from my graduation film F1160 and team studies of water and smoke. Pick a shot, scrub to a frame and switch passes.')}</p></header>
    <div class="fx-desk" id="breakdown" data-fx-desk>
      <aside class="fx-index"><h2>${t('镜头目录','Shot list')}</h2>
        <div class="fx-picks" role="group" aria-label="${t('选择镜头','Select a shot')}">${shots.map(s=>`<button type="button" data-fx-shot="${s.id}">
          <img src="${siteAsset('fx/'+s.id+'-thumb.webp')}" alt="" width="160" height="90">
          <span><small>${s.project}</small><strong>${s.title}</strong></span></button>`).join('')}</div>
      </aside>
      <section class="fx-shot" aria-labelledby="fx-title"><header class="fx-shot-head"><h2 id="fx-title" data-fx-title></h2><span data-fx-spec></span></header>
        <div class="fx-viewer" style="view-transition-name:project-reel">
          <div class="fx-screen" role="img" data-fx-screen><div class="fx-film" data-fx-film></div><span class="fx-corner" data-fx-corner></span></div>
          <div class="fx-transport">
            <button type="button" data-fx-play></button>
            <button type="button" data-fx-step="-1" aria-label="${t('上一帧','Previous frame')}">‹</button>
            <input data-fx-frame type="range" min="0" step="1" aria-label="${t('镜头帧','Shot frame')}">
            <button type="button" data-fx-step="1" aria-label="${t('下一帧','Next frame')}">›</button>
            <output data-fx-readout></output><button type="button" data-fx-expand>${t('放大','Expand')}</button>
          </div>
          <div class="fx-passbar"><h3>${t('制作层','Breakdown passes')}</h3><div class="fx-passes" data-fx-passes role="group" aria-label="${t('选择制作层','Select pass')}"></div><button type="button" data-fx-hold></button></div>
          <p class="fx-pass-note" data-fx-pass-note aria-live="polite"></p>
        </div>
        <section class="fx-notes"><div><h3>${t('镜头笔记','Shot notes')}</h3><p data-fx-note></p></div>
          <aside><h3>${t('制作来源','Credits')}</h3><p data-fx-credit></p></aside></section>
      </section>
    </div>`;
}

// A blob keeps short clips seekable even on a host without byte-range support.
function attachFxClip(media,src){
  const request=new AbortController();
  let clipURL='';
  async function load(){
    if(location.protocol==='file:'){media.src=src;return}
    try{
      const response=await fetch(src,{signal:request.signal});
      if(!response.ok)throw new Error('Clip unavailable');
      const blob=await response.blob();
      if(request.signal.aborted)return;
      clipURL=URL.createObjectURL(blob);media.src=clipURL;
    }catch(error){if(!request.signal.aborted)media.src=src}
  }
  load();
  return ()=>{
    request.abort();media.pause();media.removeAttribute('src');media.load();
    if(clipURL)URL.revokeObjectURL(clipURL);
  };
}

function fxPreview(shot){
  const buttons=shot.passes.map(([key,label])=>`<button type="button" data-preview-pass="${key}" aria-label="${label}" aria-pressed="${fxState.pass===key}">${t(label,key==='final'?'Final':'Clay')}</button>`).join('');
  return `<div class="mini-demo" data-mini="reel"><div class="shot-stage"><div class="fx-screen" role="img"><div class="fx-film" style="--fx-rows:${shot.passes.length}"><video muted playsinline preload="none" poster="${fxMedia(shot.id+'-frame51.webp')}"></video></div></div><span class="shot-status" role="status"></span></div>
    <div class="mini-buttons" role="group" aria-label="${t('制作层','Breakdown passes')}">${buttons}</div>
    <label class="mini-slider shot-timeline"><span>${t('帧','Frame')}</span><input type="range" min="${shot.start}" max="${shot.start+shot.count-1}" value="${shot.start+fxState.frame}" step="1" aria-label="${t('SHOT2 时间轴','SHOT2 timeline')}"><output></output></label></div>`;
}

function fxMedia(name){return siteBuild?siteAsset('fx/'+name):'../../public/fx/'+name}

function wireFxPreview(el){
  const shot=fxShots().find(s=>s.id===homeFxShot);
  const video=el.querySelector('video'), film=el.querySelector('.fx-film'), range=el.querySelector('input');
  const links=el.closest('article').querySelectorAll('a[href]');
  const status=el.querySelector('.shot-status');
  let detach=null;
  function seek(){
    if(video.readyState>=1)video.currentTime=(fxState.frame+.25)/shot.fps;
  }
  function draw(){
    const frame=shot.start+fxState.frame;
    const passIndex=shot.passes.findIndex(p=>p[0]===fxState.pass);
    range.value=frame;
    range.setAttribute('aria-valuetext',t('第 '+frame+' 帧','Frame '+frame));
    el.querySelector('output').textContent=frame+' / '+shot.count;
    film.style.setProperty('--fx-offset',(-100*passIndex/shot.passes.length)+'%');
    el.querySelector('.fx-screen').setAttribute('aria-label',shot.title+' · '+shot.passes[passIndex][1]+' · '+range.getAttribute('aria-valuetext'));
    el.querySelectorAll('[data-preview-pass]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.previewPass===fxState.pass)));
    links.forEach(a=>a.href=visitURL(a.href));
  }
  function showFrame(){
    if(!detach&&shot.start+fxState.frame!==homeFxFrame){
      video.style.visibility='hidden';
      status.textContent=t('正在载入镜头…','Loading shot…');
      video.onloadedmetadata=seek;
      video.onseeked=()=>{video.style.visibility='';status.textContent=''};
      video.onerror=()=>{
        status.textContent=t('载入失败，拖动时间轴重试。','Clip unavailable. Scrub again to retry.');
        detach?.();detach=null;
      };
      detach=attachFxClip(video,fxMedia(shot.id+'.mp4'));
    }else if(!detach){
      video.style.visibility='';status.textContent='';
    }
    seek();draw();
  }
  range.oninput=()=>{fxState.frame=Number(range.value)-shot.start;showFrame()};
  el.querySelector('.mini-buttons').onclick=e=>{
    const b=e.target.closest('[data-preview-pass]');if(!b)return;
    fxState.pass=b.dataset.previewPass;draw();updateAddress();
  };
  showFrame();
  return ()=>{video.onloadedmetadata=video.onseeked=video.onerror=null;detach?.()};
}

function wireFxCase(desk){
  const shots=fxShots(),find=s=>desk.querySelector(s);
  const film=find('[data-fx-film]'),viewer=find('.fx-viewer'),screen=find('[data-fx-screen]');
  const range=find('[data-fx-frame]'),play=find('[data-fx-play]'),expand=find('[data-fx-expand]');
  const hold=find('[data-fx-hold]');
  const prev=find('[data-fx-step="-1"]'),next=find('[data-fx-step="1"]');
  let shot,video,animation=0,expanded=false,detach=null;
  function drawFrame(){
    range.value=fxState.frame;
    const stamp=t('帧 ','Frame ')+(shot.start+fxState.frame);
    find('[data-fx-readout]').textContent=shot.count===1?t('静帧','Still'):stamp;
    range.setAttribute('aria-valuetext',stamp);
    prev.disabled=fxState.frame===0;next.disabled=fxState.frame===shot.count-1;
  }
  function playLabel(){
    const playing=Boolean(video&&!video.paused);
    play.textContent=playing?'Ⅱ '+t('暂停','Pause'):'▶ '+t('播放','Play');
    play.setAttribute('aria-pressed',String(playing));
  }
  function trackFrame(){
    if(!video||video.paused)return;
    const index=Math.min(shot.count-1,Math.floor(video.currentTime*shot.fps));
    if(fxState.frame!==index){fxState.frame=index;drawFrame()}
    animation=requestAnimationFrame(trackFrame);
  }
  function seek(frame){
    video?.pause();fxState.frame=frame;
    if(video&&video.readyState>=1)video.currentTime=(frame+.25)/shot.fps;
    drawFrame();
  }
  function showPass(holding=false){
    const selected=shot.passes.findIndex(p=>p[0]===fxState.pass);
    const index=holding?0:selected, pass=shot.passes[index];
    film.style.setProperty('--fx-offset',(-100*index/shot.passes.length)+'%');
    find('[data-fx-corner]').textContent=pass[1];
    screen.setAttribute('aria-label',shot.title+' · '+pass[1]);
    find('[data-fx-pass-note]').textContent=pass[2];
    hold.disabled=selected===0;hold.setAttribute('aria-pressed',String(holding));
    hold.textContent=t('按住看','Hold for ')+shot.passes[0][1];
    desk.querySelectorAll('[data-fx-pass]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fxPass===pass[0])));
  }
  function detachVideo(){
    cancelAnimationFrame(animation);
    if(video){
      video.onloadedmetadata=video.onplay=video.onpause=video.onerror=null;
      detach?.();detach=null;video=null;
    }
  }
  function selectShot(){
    detachVideo();
    shot=shots.find(s=>s.id===fxState.shot);
    const moving=shot.count>1;
    desk.querySelectorAll('[data-fx-shot]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fxShot===shot.id)));
    find('[data-fx-title]').textContent=shot.title;
    const shotInfo=shot.camera?t('机位 ','CAM ')+shot.camera:shot.count+t(' 帧',' frames');
    find('[data-fx-spec]').textContent=shot.project+' · '+shotInfo+(moving?' · '+shot.fps+' fps':'');
    viewer.style.setProperty('--fx-aspect',shot.ratio||16/9);
    viewer.style.setProperty('--fx-ratio',shot.ratio||16/9);
    find('[data-fx-note]').textContent=shot.context;find('[data-fx-credit]').textContent=shot.credit;
    for(const control of [play,prev,next,range])control.hidden=!moving;
    range.max=shot.count-1;
    const stem=fxMedia(shot.id);
    const media=document.createElement(moving?'video':'img');
    film.style.setProperty('--fx-rows',shot.passes.length);
    film.replaceChildren(media);
    if(moving){
      video=media;video.muted=true;video.playsInline=true;video.loop=true;
      video.poster=stem+'-passes.webp';video.preload='auto';
      play.disabled=true;
      video.onloadedmetadata=()=>{play.disabled=false;if(fxState.frame)seek(fxState.frame)};
      video.onplay=()=>{cancelAnimationFrame(animation);trackFrame();playLabel()};
      video.onpause=()=>{cancelAnimationFrame(animation);playLabel()};
      video.onerror=()=>{find('[data-fx-readout]').textContent=t('录像载入失败','Clip unavailable')};
      detach=attachFxClip(video,stem+'.mp4');
    }else{media.src=stem+'-passes.webp';media.alt=''}
    find('[data-fx-passes]').innerHTML=shot.passes.map(([key,label])=>`<button type="button" data-fx-pass="${key}">${label}</button>`).join('');
    drawFrame();playLabel();showPass();
  }
  desk.querySelectorAll('[data-fx-shot]').forEach(b=>b.onclick=()=>{
    if(b.dataset.fxShot===fxState.shot)return;
    const selected=shots.find(s=>s.id===b.dataset.fxShot);
    fxState.shot=selected.id;fxState.pass=selected.passes[0][0];fxState.frame=0;
    selectShot();updateAddress();
  });
  find('[data-fx-passes]').onclick=e=>{
    const b=e.target.closest('[data-fx-pass]');if(!b)return;
    fxState.pass=b.dataset.fxPass;showPass();updateAddress();
  };
  hold.onpointerdown=e=>{if(e.isPrimary&&e.button===0){hold.setPointerCapture(e.pointerId);showPass(true)}};
  hold.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)showPass(true)}};
  hold.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();showPass()}};
  hold.onlostpointercapture=hold.onblur=()=>{if(hold.getAttribute('aria-pressed')==='true')showPass()};
  play.onclick=async()=>{
    if(!video)return;
    if(!video.paused){video.pause();updateAddress();return}
    try{await video.play()}catch(error){if(error.name!=='AbortError')find('[data-fx-readout]').textContent=t('录像无法播放','Playback unavailable')}
  };
  range.oninput=()=>seek(Number(range.value));
  for(const b of [prev,next])b.onclick=()=>{seek(Math.max(0,Math.min(shot.count-1,fxState.frame+Number(b.dataset.fxStep))));updateAddress()};
  const dialog=document.createElement('dialog');dialog.className='fx-lightbox';dialog.setAttribute('aria-labelledby','fx-dialog-title');
  dialog.innerHTML='<h2 id="fx-dialog-title" class="visually-hidden">'+t('放大镜头拆解','Expanded shot breakdown')+'</h2>';
  desk.append(dialog);
  function toggleExpanded(open){
    const wasPlaying=Boolean(video&&!video.paused);
    if(open){dialog.showModal();dialog.append(viewer)}
    else{find('.fx-notes').before(viewer);dialog.close()}
    expanded=open;expand.textContent=open?t('收起','Collapse'):t('放大','Expand');expand.setAttribute('aria-expanded',String(open));
    if(wasPlaying)video.play().catch(()=>{});
    expand.focus({preventScroll:true});
  }
  expand.setAttribute('aria-expanded','false');expand.onclick=()=>toggleExpanded(!expanded);
  dialog.oncancel=e=>{e.preventDefault();toggleExpanded(false)};
  const visibility=()=>{if(document.hidden&&video&&!video.paused){video.pause();updateAddress()}};
  document.addEventListener('visibilitychange',visibility);
  selectShot();
  return ()=>{detachVideo();document.removeEventListener('visibilitychange',visibility);if(dialog.open)dialog.close()};
}
