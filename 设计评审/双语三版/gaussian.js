'use strict';

const gsState = {medium:'smoke', camera:'029', smoke:'raw', water:'gs', frame:0};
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
    <li>${t('在烟雾机位上悬停预览，点按固定视角。把右图从原色切到调色，观察烟团边缘。','Hover over a smoke camera to preview it, or select it to hold the view. Switch the right plate from original to graded splats and inspect the plume’s edge.')}</li>
    <li>${t('切到水体，把时间轴拖到一处浪峰；保持这一帧，比较高斯和贴片的反光。','Switch to water and scrub to a crest. Hold that frame and compare its glints in the splats and the billboard.')}</li>
  </ol></aside>
  <section class="case-demo gs-lab" data-gs-lab style="view-transition-name:project-gaussian" aria-label="${t('高斯表示实验','Gaussian representation study')}">
    <header class="gs-toolbar"><h2>${t('表示对照','Representation study')}</h2>
      <div class="gs-modes" role="group" aria-label="${t('选择实验','Select experiment')}">${modes.map(([key,label])=>`<button type="button" data-gs-medium="${key}">${label}</button>`).join('')}</div></header>
    <div data-gs-evidence>
      <div class="gs-plates">${['left','right'].map(side=>`<figure><figcaption data-gs-label="${side}"></figcaption><div class="gs-window"><img data-gs-image="${side}" alt="" draggable="false"></div></figure>`).join('')}</div>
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
      <p class="gs-caption">${t('左图固定 900 个粒子的位置，右图把同一组粒子的二维高斯核相加。拖大核宽 σ，观察原本分开的点在哪里连成一片。','The left plate holds 900 points fixed. The right sums a 2D Gaussian kernel at each of those points. Increase the kernel width σ and watch where separate clusters begin to merge.')}</p>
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
  const choices = {
    smoke:[['raw',t('原色高斯','Original splats')],['grade',t('调色高斯','Graded splats')],['png',t('PNG 贴片','PNG billboard')]],
    water:[['gs',t('高斯','Gaussian splats')],['png',t('PNG 贴片','PNG billboard')]]
  };
  let previewCamera = null, playback = null;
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
    paintPlates();paintFrame();playLabel();
  }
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
