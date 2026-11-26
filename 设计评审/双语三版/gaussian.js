'use strict';

const gsState = {medium:'smoke', camera:'029', smoke:'raw', water:'gs', frame:0, view:'wipe', cut:50, cluster:null};
const gsCameras = ['027','029','030'];
const gsFrameCount = 48;

function gaussianCase(project) {
  const modes = [['smoke',t('烟雾','Smoke')],['water',t('水体','Water')],['kernel',t('核宽示意','Kernel study')]];
  return `<header class="case-head ocean-head research-head gs-intro">
    <div class="ocean-status"><span>${t('研究进行中','Research in progress')}</span></div>
    <h1>${project.title}</h1>
    <p>${t('一缕烟的边缘、一道浪的反光，换一种表示还能留下多少？用 Unreal 的三个烟雾机位和一段两秒的水体回放，观察高斯表示如何呈现这些细节。','How much of a smoke plume’s edge or a wave’s reflection survives a change of representation? Examine Gaussian splats across three smoke views and a two-second water sequence captured in Unreal.')}</p>
  </header>
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('把画面上的分隔线拖过烟团边缘，比较同一位置的 VDB 和高斯。换个机位，再看薄烟是否清晰。','Drag the divider across the plume’s edge to compare the VDB and splats at the same spot. Try another camera and look for the thin smoke.')}</li>
    <li>${t('切到水体，暂停在一处浪峰，拖动分隔线检查反光。在「核宽示意」里，还可以亲手移动一簇粒子。','In Water, pause on a crest and slide the divider across its reflection. Open Kernel study to move a cluster of particles yourself.')}</li>
  </ol></aside>
  <section class="case-demo gs-lab" id="gs-compare" data-gs-lab style="view-transition-name:project-gaussian" aria-label="${t('高斯表示实验','Gaussian representation study')}">
    <header class="gs-toolbar"><h2>${t('表示对照','Representation study')}</h2>
      <div class="gs-modes" role="group" aria-label="${t('选择实验','Select experiment')}">${modes.map(([key,label])=>`<button type="button" data-gs-medium="${key}">${label}</button>`).join('')}</div></header>
    <div data-gs-evidence>
      <div class="gs-viewbar"><div class="gs-views" role="group" aria-label="${t('对照方式','Comparison layout')}">
        <button type="button" data-gs-view="wipe">${t('拖动对照','Wipe')}</button><button type="button" data-gs-view="pair">${t('并排查看','Side by side')}</button>
      </div><span class="gs-wipe-help" data-gs-help>${t('左右拖动 ↔','Drag to compare ↔')}</span></div>
      <div class="gs-plates">${['left','right'].map(side=>`<figure><figcaption data-gs-label="${side}"></figcaption><div class="gs-window"><img data-gs-image="${side}" alt="" draggable="false"></div></figure>`).join('')}
        <span class="split-mark" aria-hidden="true"></span><input class="split-input" data-gs-cut type="range" min="0" max="100" step="1" aria-label="${t('左侧参考画面占比','Share of image showing the reference')}">
      </div>
      <div class="gs-settings"><div data-gs-cameras><span>${t('机位','Camera')}</span>
        <div class="gs-camera-options" role="group" aria-label="${t('烟雾机位','Smoke camera')}">${gsCameras.map(n=>`<button type="button" data-gs-camera="${n}">${n}</button>`).join('')}</div></div>
        <div data-gs-fixed><span>${t('机位','Camera')}</span><strong>048</strong></div>
        <label>${t('右图表示','Right plate')} <select data-gs-layer></select></label>
      </div>
      <div class="gs-transport" data-gs-transport>
        <button type="button" data-gs-play></button><label><span class="visually-hidden">${t('水体源帧','Water source frame')}</span><input type="range" data-gs-frame min="1048" max="1095" step="1"></label><output data-gs-clock></output>
      </div>
      <p class="gs-caption" data-gs-caption></p>
    </div>
    <div class="gs-kernel" data-gs-kernel hidden>${miniDemo('gaussian',true)}
      <div class="gs-brush-bar"><p class="gs-caption" id="gs-brush-help">${t('点按左图放入一簇粒子，拖动它，观察右图的密度变化。键盘可用回车放置，方向键移动。','Tap the left plate to place a cluster. Drag it and watch the density change on the right. With a keyboard, press Enter to place and use the arrow keys to move.')}</p>
        <button type="button" data-gs-clear>${t('清除粒子簇','Clear cluster')}</button></div>
    </div>
  </section>
  <section class="ocean-notes gs-notes"><div><h2>${t('同机位能比较什么？','What can a matched view tell us?')}</h2>
    <p>${t('烟雾以 VDB 体积为参照。两个高斯版本共用同一份几何，只改变固定的 RGB 调色。三个机位都能看到轮廓与明暗分布，用来检查调色怎样影响薄烟的可见度。高斯样本与 VDB 的源时间仍待核对。','The smoke reference is a VDB volume. Both splat versions share the same geometry and differ only by a fixed RGB grade. Use the three views to inspect how that grade affects the visibility of thin smoke. The source-time correspondence between the splats and the VDB remains open.')}</p>
    <p>${t('水体在机位 048 对齐了 48 个源帧。网格接受场景光照。每帧独立的高斯模型和 PNG 贴片保留了源画面的光照。贴片针对这个机位制作。','For water, all 48 source frames align at camera 048. The mesh responds to scene lighting. The per-frame splat models and the PNG billboard retain lighting from their source images. The billboard was made for this viewpoint.')}</p>
    <p class="gs-credit">${t('画面取自团队在 Unreal Engine 5.5.4 中的实验记录。','Image plates are cropped from the team’s Unreal Engine 5.5.4 study captures.')}</p>
  </div><aside><h3>${t('水体 · GPU 帧耗时','Water · GPU frame time')}</h3>
    <dl>${[[t('网格','Mesh'),'0.797'],[t('高斯','Splats'),'1.518'],[t('PNG 贴片','PNG billboard'),'0.420']].map(([n,v])=>`<div><dt>${n}</dt><dd>${v} ms</dd></div>`).join('')}</dl>
    <p>${t('UE 5.5.4，RTX 4080 SUPER，640 × 640。每种表示单独测量 1,536 次，表中为中位数。','UE 5.5.4 on an RTX 4080 SUPER at 640 × 640. Each value is the median of 1,536 isolated measurements for that representation.')}</p>
  </aside></section>`;
}

function wireGaussianCase(lab) {
  const find = selector => lab.querySelector(selector);
  const layer = find('[data-gs-layer]'), slider = find('[data-gs-frame]'), play = find('[data-gs-play]');
  const plates = find('.gs-plates');
  const cut = find('[data-gs-cut]');
  const choices = {
    smoke:[['raw',t('原色高斯','Original splats')],['grade',t('调色高斯','Graded splats')],['png',t('PNG 贴片','PNG billboard')]],
    water:[['gs',t('高斯','Gaussian splats')],['png',t('PNG 贴片','PNG billboard')]]
  };
  let previewCamera = null, playback = null;
  function paintCut() {
    const n=gsState.cut;
    cut.value=n;
    cut.setAttribute('aria-valuetext',t('参考画面占 ','Reference covers ')+n+'%');
    plates.style.setProperty('--cut',n+'%');
  }
  function paintView() {
    const wipe=gsState.view==='wipe';
    plates.dataset.view=gsState.view;
    cut.hidden=plates.querySelector('.split-mark').hidden=find('[data-gs-help]').hidden=!wipe;
    lab.querySelectorAll('[data-gs-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gsView===gsState.view)));
    paintCut();
  }
  function paintFrame() {
    const i=gsState.frame, source=1048+i;
    plates.style.setProperty('--gs-x', -(i%8)*12.5+'%');
    plates.style.setProperty('--gs-y', -Math.floor(i/8)*100/6+'%');
    slider.value=source;
    const stamp=t('源帧 ','Frame ')+source+' · '+(i+1)+'/48';
    find('[data-gs-clock]').textContent=stamp;
    slider.setAttribute('aria-valuetext',stamp);
  }
  function paintPlates() {
    const smoke=gsState.medium==='smoke', camera=previewCamera||gsState.camera;
    const right=smoke?gsState.smoke:gsState.water;
    const labels=[smoke?t('VDB 体积','VDB volume'):t('水面网格','Water mesh'),choices[gsState.medium].find(([key])=>key===right)[1]];
    ['left','right'].forEach((side,i)=>{
      const name=i?right:'ref', img=find('[data-gs-image="'+side+'"]');
      const stem=smoke?'smoke-'+camera+'-':'water-';
      const src=siteAsset('gaussian/'+stem+name+'.webp');
      if(img.getAttribute('src')!==src)img.src=src;
      find('[data-gs-label="'+side+'"]').textContent=labels[i]+' · '+(smoke?camera:'048');
      img.alt=labels[i]+' · '+t('机位 ','Camera ')+(smoke?camera:'048');
    });
    lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.gsCamera===gsState.camera));
      b.toggleAttribute('data-preview',b.dataset.gsCamera===previewCamera);
    });
  }
  function playLabel() {
    play.textContent=playback===null?'▶ '+t('播放','Play'):'Ⅱ '+t('暂停','Pause');
    play.setAttribute('aria-pressed',String(playback!==null));
  }
  function stop() {
    if(playback!==null)cancelAnimationFrame(playback);
    playback=null;
    playLabel();
  }
  function sync() {
    const mode=gsState.medium, smoke=mode==='smoke', kernel=mode==='kernel';
    lab.dataset.medium=mode;
    lab.querySelectorAll('[data-gs-medium]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gsMedium===mode)));
    find('[data-gs-evidence]').hidden=kernel;
    find('[data-gs-kernel]').hidden=!kernel;
    if(kernel)return;
    find('[data-gs-cameras]').hidden=!smoke;
    find('[data-gs-fixed]').hidden=smoke;
    find('[data-gs-transport]').hidden=smoke;
    layer.replaceChildren(...choices[mode].map(([key,label])=>new Option(label,key)));
    layer.value=gsState[mode];
    find('[data-gs-caption]').textContent=smoke
      ?t('两幅画面取自同一机位，以相同范围裁切。VDB 为候选缓存 1049，高斯为静态样本 0001。','Both plates use the same camera and crop. The VDB is candidate cache 1049. The splats are static sample 0001.')
      :t('同一机位、同一源帧。以每秒 24 帧循环回放 Houdini 源帧 1048 至 1095。','Both plates show the same camera and source frame. The loop runs through Houdini frames 1048–1095 at 24 fps.');
    paintPlates();paintFrame();paintView();playLabel();
  }
  lab.querySelectorAll('[data-gs-view]').forEach(b=>b.onclick=()=>{
    gsState.view=b.dataset.gsView;paintView();updateAddress();
  });
  cut.oninput=()=>{gsState.cut=Number(cut.value);paintCut()};
  lab.querySelectorAll('[data-gs-medium]').forEach(b=>b.onclick=()=>{
    stop();previewCamera=null;gsState.medium=b.dataset.gsMedium;sync();updateAddress();
  });
  lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){previewCamera=b.dataset.gsCamera;paintPlates()}};
    b.onpointerleave=()=>{if(previewCamera){previewCamera=null;paintPlates()}};
    b.onclick=()=>{gsState.camera=b.dataset.gsCamera;previewCamera=null;paintPlates();updateAddress()};
  });
  layer.onchange=()=>{gsState[gsState.medium]=layer.value;paintPlates();updateAddress()};
  slider.oninput=()=>{stop();gsState.frame=Number(slider.value)-1048;paintFrame()};
  play.onclick=()=>{
    if(playback!==null){stop();updateAddress();return}
    const start=performance.now(), first=gsState.frame;
    function tick(now) {
      const next=(first+Math.floor(Math.max(0,now-start)*24/1000))%gsFrameCount;
      if(next!==gsState.frame){gsState.frame=next;paintFrame()}
      playback=requestAnimationFrame(tick);
    }
    playback=requestAnimationFrame(tick);playLabel();
  };
  const visibility=()=>{if(document.hidden&&playback!==null){stop();updateAddress()}};
  document.addEventListener('visibilitychange',visibility);
  sync();
  return ()=>{stop();document.removeEventListener('visibilitychange',visibility)};
}

function wireGaussianBrush(kernel, drawBoth) {
  const pad=document.createElement('button'), clear=kernel.querySelector('[data-gs-clear]');
  pad.type='button';
  pad.setAttribute('aria-describedby','gs-brush-help');
  kernel.querySelector('.point-plate canvas').setAttribute('aria-label',t('二维粒子位置','2D particle positions'));
  kernel.querySelector('.point-plate').append(pad);
  let raf=0, pointer=null;
  function sync() {
    const point=gsState.cluster;
    pad.toggleAttribute('data-placed',Boolean(point));
    clear.disabled=!point;
    pad.setAttribute('aria-label',t('放置或移动粒子簇','Place or move particle cluster')+(point?` · x ${point.x}%, y ${point.y}%`:''));
    if(point){
      pad.style.setProperty('--cluster-x',point.x+'%');
      pad.style.setProperty('--cluster-y',point.y+'%');
    }
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawBoth()});
  }
  const bound=n=>Math.min(100,Math.max(0,Math.round(n)));
  function move(x,y) {
    gsState.cluster={x:bound(x),y:bound(y)};sync();
  }
  function placeAt(event) {
    const rect=pad.getBoundingClientRect();
    move(100*(event.clientX-rect.left)/rect.width,100*(event.clientY-rect.top)/rect.height);
  }
  pad.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer=e.pointerId;pad.setPointerCapture(pointer);placeAt(e);
  };
  pad.onpointermove=e=>{if(e.pointerId===pointer)placeAt(e)};
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===pointer){pointer=null;updateAddress()}
  };
  pad.onclick=e=>{if(e.detail===0&&!gsState.cluster){move(50,50);updateAddress()}};
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  pad.onkeydown=e=>{
    const step=directions[e.key];if(!step)return;
    e.preventDefault();
    const point=gsState.cluster||{x:50,y:50}, distance=e.shiftKey?5:1;
    move(point.x+step[0]*distance,point.y+step[1]*distance);updateAddress();
  };
  clear.onclick=()=>{gsState.cluster=null;sync();updateAddress();pad.focus({preventScroll:true})};
  sync();
  return ()=>cancelAnimationFrame(raf);
}
