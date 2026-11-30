'use strict';

const gsState = {medium:'smoke', camera:'029', smoke:'raw', water:'gs', frame:0, view:'wipe', cut:50, cluster:null};
const gsCameras = ['027','029','030'];
const gsFrameCount = 48;
// Position within the available pan distance for a 3× crop, in percent.
const gsFocusDefaults={smoke:{x:28,y:68},water:{x:37,y:31}};
const gsFocus={smoke:{...gsFocusDefaults.smoke},water:{...gsFocusDefaults.water}};
const gsTimings={ref:['0.797','0.873'],gs:['1.518','1.762'],png:['0.420','0.446']};

function gaussianEvidence(compact){
  return `<div data-gs-evidence>
      <div class="gs-viewbar"><div class="gs-views" role="group" aria-label="${t('对照方式','Comparison layout')}">
        <button type="button" data-gs-view="solo">${t('渲染画面','Render')}</button><button type="button" data-gs-view="wipe">${t('拖动对照','Wipe')}</button>${compact?'':'<button type="button" data-gs-view="pair">'+t('并排查看','Side by side')+'</button>'}<button type="button" data-gs-view="detail">${t('局部放大 ×3','Detail ×3')}</button>
      </div><span class="gs-wipe-help" data-gs-help>${t('左右拖动 ↔','Drag to compare ↔')}</span></div>
      <div class="gs-plates">${['left','right'].map(side=>`<figure><figcaption data-gs-label="${side}"></figcaption><div class="gs-window"><div class="gs-crop-frame"><img data-gs-image="${side}" alt="" draggable="false"></div></div></figure>`).join('')}
        <span class="split-mark" aria-hidden="true"></span><input class="split-input" data-gs-cut type="range" min="0" max="100" step="1" aria-label="${t('左侧参考画面占比','Share of image showing the reference')}">
      </div>
      <div class="gs-detail-nav" data-gs-detail hidden>
        <button type="button" class="gs-locator" aria-describedby="gs-position-help"><img alt="" draggable="false"><i aria-hidden="true"></i></button>
        <div><strong>${t('取景范围','Crop position')}</strong><p id="gs-position-help">${compact?t('拖动小图中的框，检查放大后的细节。','Drag the box to inspect a detail in the render.'):t('点按或拖动框选细节，两图同步放大。方向键微调，回车复位。','Click or drag to inspect the same detail in both plates. Use arrow keys to adjust and Enter to reset.')}</p></div>
      </div>
      <div class="gs-settings"><div data-gs-cameras><span>${t('机位','Camera')}</span>
        <div class="gs-camera-options" role="group" aria-label="${t('烟雾机位','Smoke camera')}">${gsCameras.map(n=>`<button type="button" data-gs-camera="${n}">${n}</button>`).join('')}</div></div>
        <div data-gs-fixed><span>${t('机位','Camera')}</span><strong>048</strong></div>
        ${compact?'':'<label>'+t('对照组合','Compare')+' <select data-gs-layer></select></label>'}
      </div>
      <div class="gs-transport" data-gs-transport>
        <button type="button" data-gs-play></button><label><span class="visually-hidden">${t('水体源帧','Water source frame')}</span><input type="range" data-gs-frame min="1048" max="1095" step="1"></label><output data-gs-clock></output>
      </div>
      <p class="gs-caption" data-gs-caption></p>
      ${compact?'':`<div class="gs-timing" data-gs-timing hidden>
        <table><caption>${t('水体 · GPU 帧耗时','Water · GPU frame time')}</caption>
        <thead><tr><th scope="col">${t('整段测量','Sequence statistic')}</th><th scope="col">${t('水面网格','Water mesh')}</th><th scope="col" data-gs-timing-name></th></tr></thead>
        <tbody>${[t('中位数','Median'),t('第 95 百分位','95th percentile')].map((name,i)=>`<tr><th scope="row">${name}</th><td>${gsTimings.ref[i]} ms</td><td data-gs-time="${i}"></td></tr>`).join('')}</tbody></table>
        <p>${t('UE 5.5.4 · RTX 4080 SUPER · 640 × 640。每种表示单独运行四轮，共 1,536 个样本。','UE 5.5.4 · RTX 4080 SUPER · 640 × 640. Each representation ran separately for four runs and 1,536 samples in total.')}</p>
      </div>`}
    </div>`;
}

function gaussianCard(){
  return `<section class="gs-lab gs-card-demo" data-gs-card data-tile-interactive aria-label="${t('3D 高斯渲染预览','3D Gaussian render preview')}">
    <div class="gs-modes" role="group" aria-label="${t('选择介质','Select medium')}">
      <button type="button" data-gs-medium="smoke">${t('烟雾','Smoke')}</button><button type="button" data-gs-medium="water">${t('水体','Water')}</button>
    </div>${gaussianEvidence(true)}</section>`;
}

const gsRecording = {medium:'smoke',route:'gs',zoom:false,times:{smoke:0,water:0},playing:false,top:null};

function gaussianRecordings(){
  return `<section class="chapter-player gs-recordings" id="smoke-capture" data-paper-stop aria-labelledby="gs-record-title">
    <div class="gs-record-head"><h2 id="gs-record-title">${t('Unreal 实录','Unreal recordings')}</h2>
      <div class="gs-modes" role="group" aria-label="${t('录屏介质','Recording subject')}">
        <button type="button" data-record-medium="smoke">${t('烟雾','Smoke')}</button>
        <button type="button" data-record-medium="water">${t('水体','Water')}</button>
      </div></div>
    <div class="gs-record-options"><label data-record-routes>${t('烟雾表示','Smoke representation')}
      <select><option value="gs">Gaussian · Niagara</option><option value="vdb">VDB · SVT</option><option value="png">${t('PNG 贴片','PNG billboard')}</option></select></label>
      <span data-water-order>${t('从左到右　网格 / 高斯 / PNG 贴片','Left to right　Mesh / Splats / PNG billboard')}</span>
      <button type="button" data-record-zoom>${t('放大实时读数','Enlarge live stats')}</button>
    </div>
    <div class="gs-record-player"><div class="gs-record-screen"><video playsinline muted preload="metadata"></video></div>
      <div class="gs-record-transport"><button type="button" data-record-play></button>
        <input type="range" min="0" step="0.05" aria-label="${t('录屏时间轴','Recording timeline')}">
        <output aria-live="off"></output><button type="button" data-record-full aria-label="${t('全屏','Fullscreen')}">⛶</button>
      </div></div>
    <p data-record-error role="status" hidden>${t('播放器无法打开这段视频。','This video could not be played.')} <a data-record-file>${t('打开 MP4','Open MP4')} ↗</a></p>
    <div class="gs-record-distance" data-record-distance role="group" aria-label="${t('跳至相机距离','Jump to camera distance')}">
      <span>${t('跳至机位','Jump to distance')}</span>
      ${[[0,40],[12,80],[24,120]].map(([time,d])=>`<button type="button" data-record-jump="${time}">${d} m</button>`).join('')}
    </div>
    <p class="gs-caption" data-record-caption></p>
  </section>`;
}

function wireGaussianRecordings(section){
  const state=gsRecording, find=s=>section.querySelector(s);
  const video=find('video'), screen=find('.gs-record-screen'), timeline=find('input'), play=find('[data-record-play]');
  const route=find('select'), zoom=find('[data-record-zoom]'), error=find('[data-record-error]');
  const clock=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
  let pendingTime=null;
  const time=()=>pendingTime??video.currentTime;
  const duration=()=>state.medium==='smoke'?30:24;
  function transport(){
    const position=Math.min(duration(),time());
    timeline.value=position;timeline.setAttribute('aria-valuetext',clock(position));
    find('output').textContent=clock(position)+' / '+clock(duration());
    play.textContent=video.paused?'▶':'Ⅱ';
    play.setAttribute('aria-label',video.paused?t('播放','Play'):t('暂停','Pause'));
  }
  function seek(position){
    if(video.readyState>=1){video.currentTime=position;pendingTime=null}
    else pendingTime=position;
    transport();
  }
  function resume(){video.play().catch(()=>transport())}
  function load(playing){
    const smoke=state.medium==='smoke', key=smoke?state.route:'water';
    const path=archiveAsset('studies/unreal-replays/'+key);
    section.dataset.recording=state.medium;
    section.querySelectorAll('[data-record-medium]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.recordMedium===state.medium)));
    zoom.setAttribute('aria-pressed',String(state.zoom));screen.classList.toggle('gs-record-zoomed',state.zoom);
    find('[data-record-routes]').hidden=find('[data-record-distance]').hidden=!smoke;
    find('[data-water-order]').hidden=smoke;route.value=state.route;
    find('[data-record-caption]').textContent=smoke
      ?t('32 帧烟雾循环回放，相机从 40 米退到 120 米。切换表示会停留在相同的录屏时间，右侧数字是各次录制时 Unreal 的实时读数。','A 32-frame smoke loop plays as the camera moves from 40 to 120 metres. Switching representations keeps the same point in each recording. The counters on the right were recorded live in Unreal.')
      :t('048 机位的 48 帧水面每两秒循环一次。左上角是每种表示单独运行时的测量，右侧是三路同屏时的实时 FPS 和帧耗时。','The 48 water frames at camera 048 repeat every two seconds. The upper-left figures come from timing each version separately. The live FPS and frame times on the right cover the combined view.');
    video.setAttribute('aria-label',smoke?t('Unreal 烟雾实录','Unreal smoke recording')+' · '+route.selectedOptions[0].textContent:t('Unreal 水体三路对照实录','Unreal water comparison recording'));
    error.hidden=true;find('[data-record-file]').href=path+'.mp4';
    video.poster=path+'.webp';video.src=path+'.mp4';video.load();
    timeline.max=duration();seek(state.times[state.medium]);if(playing)resume();
  }
  function change(medium,key){
    const playing=!video.paused&&!video.ended;
    state.times[state.medium]=time();state.medium=medium;state.route=key;
    load(playing);
  }
  section.querySelectorAll('[data-record-medium]').forEach(b=>b.onclick=()=>{
    if(b.dataset.recordMedium!==state.medium)change(b.dataset.recordMedium,state.route);
  });
  route.onchange=()=>change('smoke',route.value);
  zoom.onclick=()=>{state.zoom=!state.zoom;zoom.setAttribute('aria-pressed',String(state.zoom));screen.classList.toggle('gs-record-zoomed',state.zoom)};
  section.querySelectorAll('[data-record-jump]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.recordJump)));
  play.onclick=()=>{if(video.paused)resume();else video.pause()};
  video.onclick=play.onclick;
  timeline.oninput=()=>seek(Number(timeline.value));
  video.onloadedmetadata=()=>{if(pendingTime!==null)seek(pendingTime)};
  video.ontimeupdate=video.onplay=video.onpause=video.onended=transport;
  video.onerror=()=>{error.hidden=false;transport()};
  const player=find('.gs-record-player'),full=find('[data-record-full]');
  full.hidden=!player.requestFullscreen&&!video.webkitEnterFullscreen;
  full.onclick=()=>{
    if(document.fullscreenElement)document.exitFullscreen();
    else if(player.requestFullscreen)player.requestFullscreen().catch(()=>video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen();
  };
  load(state.playing);
  if(state.top!==null){window.scrollBy({top:player.getBoundingClientRect().top-state.top,behavior:'instant'});state.top=null}
  return ()=>{
    const rect=player.getBoundingClientRect();
    state.top=rect.bottom>65&&rect.top<innerHeight?rect.top:null;
    state.times[state.medium]=time();state.playing=!video.paused&&!video.ended;
    video.onloadedmetadata=video.ontimeupdate=video.onplay=video.onpause=video.onended=video.onerror=null;
    video.pause();
  };
}
function gaussianIntro(project){
  const studyURL=routes('research',edition,'gaussian');
  return `<header class="case-head ocean-head research-head gs-intro">
    <div class="ocean-status"><span>${t('在研论文','Research in progress')}</span></div>
    <h1>${project.title}</h1>
    <div class="gs-intro-copy">
      <p class="gs-question">${t('把一团烟、一道浪从 Houdini 带进 Unreal，换成逐帧的三维高斯，能保留多少细节，又能省下多少渲染时间？我们用同一段模拟生成不同版本，在同一机位看画面，再分别测量运行开销。','How much of a smoke plume or a wave crest survives when we render it with 3D Gaussian splats, and how much render time do we save? We take the same Houdini simulation into Unreal, compare the versions from a matched camera, and time each one separately.')}</p>
      <div class="paper-contribution"><h2>${t('我的工作','My contribution')}</h2>
        <p>${t('我在 Houdini 里制作烟雾和水体的模拟素材，渲染同步的多机位参考图，并为水面保存对应的相机和遮罩。我也搭建并验证了早期的烟雾高斯训练流程。Unreal 里的画面对照和性能评估由团队共同完成。','I built the smoke and water simulation assets in Houdini, rendered synchronized reference views, and exported the matching cameras and masks for the water. I also built and tested the early smoke splat training workflow. We compared the Unreal renders and evaluated the results as a team.')}</p>
      </div>
    </div>
    <div class="gs-intro-studies">
      <section><div class="gs-intro-thumb"><img src="${siteAsset('gaussian/smoke-029-ref.webp')}" alt=""></div>
        <div><h2>${t('烟雾','Smoke')}</h2>
        <p>${t('32 帧自训片段里，高斯跟住了烟团翻卷的轮廓，边缘的薄烟和内部褶皱仍比体积参考柔和。','In our 32-frame pilot, the splats follow the rolling outline of the plume. Wisps and folds inside the smoke look softer than in the volume reference.')}</p>
        <a data-fixed-view data-astro-reload href="${studyURL}&amp;media=smoke#gs-compare">${t('看烟雾实验','Explore smoke')} <span aria-hidden="true">→</span></a></div>
      </section>
      <section><div class="gs-intro-thumb gs-intro-water"><img src="${siteAsset('gaussian/water-ref.webp')}" alt=""></div>
        <div><h2>${t('水体','Water')}</h2>
        <p>${t('这个两秒镜头里，网格每帧占用的 GPU 时间少于高斯，中位数分别为 0.797 和 1.518 ms。PNG 贴片最省时，为 0.420 ms。','In this two-second shot, the mesh took less GPU time per frame than splats. The medians were 0.797 and 1.518 ms. The PNG billboard was fastest at 0.420 ms.')}</p>
        <a data-fixed-view data-astro-reload href="${studyURL}&amp;media=water&amp;waterFrame=1071#gs-compare">${t('看水体实验','Explore water')} <span aria-hidden="true">→</span></a></div>
      </section>
    </div>
    <p class="gs-next-question">${t('接下来，我们想用模拟数据给高斯一个更好的初始位置，再测试让高斯点随流体运动，能否更稳定地保留细节。','Next, we want to use simulation data to place the initial splats and test whether moving them with the flow preserves detail more consistently over time.')}</p>
  </header>`;
}
function gaussianCase(project) {
  const modes = [['smoke',t('烟雾','Smoke')],['water',t('水体','Water')],['kernel',t('核宽示意','Kernel study')]];
  return `${gaussianIntro(project)}
  ${gaussianRecordings()}
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('选「局部放大」，把取景框移到薄烟边缘。选「原色高斯 / 调色高斯」可以在相同几何上检查调色效果。','Choose Detail ×3 and move the crop to the thin edge of the plume. Select Original / graded splats to inspect the colour change on the same geometry.')}</li>
    <li>${t('切到水体，拖到一帧有反光的画面，再切换高斯和 PNG 贴片。取景框留在原位，下方列出对应表示的实测 GPU 耗时。','Switch to Water and scrub to a reflection. Change between splats and the PNG billboard. The crop stays in place and the GPU table follows the selected representation.')}</li>
  </ol></aside>
  <section class="case-demo gs-lab" id="gs-compare" data-gs-lab tabindex="-1" style="view-transition-name:project-gaussian" aria-label="${t('高斯表示实验','Gaussian representation study')}">
    <header class="gs-toolbar"><h2>${t('表示对照','Representation study')}</h2>
      <div class="gs-modes" role="group" aria-label="${t('选择实验','Select experiment')}">${modes.map(([key,label])=>`<button type="button" data-gs-medium="${key}">${label}</button>`).join('')}</div></header>
    ${gaussianEvidence(false)}
    <div class="gs-kernel" data-gs-kernel hidden>${miniDemo('gaussian',true)}
      <div class="gs-brush-bar"><p class="gs-caption" id="gs-brush-help">${t('点按左图放入一簇粒子，拖动它，观察右图的密度变化。键盘可用回车放置，方向键移动。','Tap the left plate to place a cluster. Drag it and watch the density change on the right. With a keyboard, press Enter to place and use the arrow keys to move.')}</p>
        <button type="button" data-gs-clear>${t('清除粒子簇','Clear cluster')}</button></div>
    </div>
    <div class="view-share"><button type="button" data-share-gs>${t('复制此视图链接','Copy link to this view')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}"></div>
    ${researchNext(routes('cv'),t('查看个人履历（CV）','View CV'))}
  </section>
  <section class="ocean-notes gs-notes"><div><h2>${t('同机位能比较什么？','What can a matched view tell us?')}</h2>
    <p>${t('烟雾以 VDB 体积为参照。两个高斯版本共用同一份几何，只改变固定的 RGB 调色。三个机位都能看到轮廓与明暗分布，用来检查调色怎样影响薄烟的可见度。高斯样本与 VDB 的源时间仍待核对。','The smoke reference is a VDB volume. Both splat versions share the same geometry and differ only by a fixed RGB grade. Use the three views to inspect how that grade affects the visibility of thin smoke. The source-time correspondence between the splats and the VDB remains open.')}</p>
    <p>${t('水体在机位 048 对齐了 48 个源帧。网格接受场景光照。每帧独立的高斯模型和 PNG 贴片保留了源画面的光照。贴片针对这个机位制作。','For water, all 48 source frames align at camera 048. The mesh responds to scene lighting. The per-frame splat models and the PNG billboard retain lighting from their source images. The billboard was made for this viewpoint.')}</p>
    <p class="gs-credit">${t('画面取自团队在 Unreal Engine 5.5.4 中的实验记录。','Image plates are cropped from the team’s Unreal Engine 5.5.4 study captures.')}</p>
  </div><aside><h3>${t('怎样读 GPU 耗时？','Reading the GPU timings')}</h3>
    <p>${t('中位数描述一次典型测量。第 95 百分位给出较慢端的耗时，约 95% 的测量值处于该值及以下。画面可逐帧比较，两项耗时都来自独立的 Unreal 测量。','The median describes a typical measurement. The 95th percentile shows the slower end, with about 95% of measurements at or below that value. The visual comparison is frame by frame. Both timing statistics come from separate Unreal runs.')}</p>
  </aside></section>
  ${studyReader(t('团队汇报','Team presentation'),[],'gaussian-slides',22)}`;
}

function wireGaussianCase(lab) {
  const compact=lab.hasAttribute('data-gs-card');
  const stopRecording=compact?null:wireGaussianRecordings(root.querySelector('.gs-recordings'));
  const find = selector => lab.querySelector(selector);
  const layer = find('[data-gs-layer]'), slider = find('[data-gs-frame]'), play = find('[data-gs-play]');
  const plates = find('.gs-plates');
  const cut = find('[data-gs-cut]');
  const locator=find('.gs-locator'),overview=locator.querySelector('img');
  const choices = {
    smoke:[['raw',t('原色高斯','Original splats')],['grade',t('调色高斯','Graded splats')],['gradePair',t('调色高斯','Graded splats')],['png',t('PNG 贴片','PNG billboard')]],
    water:[['gs',t('高斯','Gaussian splats')],['png',t('PNG 贴片','PNG billboard')]]
  };
  let previewCamera = null, playback = null;
  function leftLabel(key){
    if(gsState.medium==='water')return t('水面网格','Water mesh');
    return key==='gradePair'?t('原色高斯','Original splats'):t('VDB 体积','VDB volume');
  }
  function paintFocus(){
    const {x,y}=gsFocus[gsState.medium];
    lab.style.setProperty('--gs-left',(-2*x)+'%');lab.style.setProperty('--gs-top',(-2*y)+'%');
    locator.style.setProperty('--gs-box-x',(2*x/3)+'%');locator.style.setProperty('--gs-box-y',(2*y/3)+'%');
    const center=[x,y].map(n=>Math.round((50+2*n)/3)+'%').join(', ');
    locator.setAttribute('aria-label',t('移动取景框，中心 ','Move crop, centre ')+center);
  }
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
    find('[data-gs-detail]').hidden=gsState.view!=='detail';
    lab.querySelectorAll('[data-gs-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gsView===gsState.view)));
    paintCut();paintFocus();
  }
  function paintFrame() {
    const i=gsState.frame, source=1048+i;
    lab.style.setProperty('--gs-x', -(i%8)*12.5+'%');
    lab.style.setProperty('--gs-y', -Math.floor(i/8)*100/6+'%');
    slider.value=source;
    const stamp=t('源帧 ','Frame ')+source+' · '+(i+1)+'/48';
    find('[data-gs-clock]').textContent=stamp;
    slider.setAttribute('aria-valuetext',stamp);
  }
  function paintPlates() {
    const smoke=gsState.medium==='smoke', camera=previewCamera||gsState.camera;
    const right=smoke?gsState.smoke:gsState.water;
    const gradedPair=smoke&&right==='gradePair';
    const names=gradedPair?['raw','grade']:['ref',right];
    const labels=[leftLabel(right),choices[gsState.medium].find(([key])=>key===right)[1]];
    ['left','right'].forEach((side,i)=>{
      const name=names[i], img=find('[data-gs-image="'+side+'"]');
      const stem=smoke?'smoke-'+camera+'-':'water-';
      const src=siteAsset('gaussian/'+stem+name+'.webp');
      if(img.getAttribute('src')!==src)img.src=src;
      if(i===(compact?1:0)&&gsState.view==='detail'&&overview.getAttribute('src')!==src)overview.src=src;
      find('[data-gs-label="'+side+'"]').textContent=labels[i]+' · '+(smoke?camera:'048');
      img.alt=labels[i]+' · '+t('机位 ','Camera ')+(smoke?camera:'048');
    });
    lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.gsCamera===gsState.camera));
      b.toggleAttribute('data-preview',b.dataset.gsCamera===previewCamera);
    });
    if(!smoke&&!compact){
      find('[data-gs-timing-name]').textContent=labels[1];
      gsTimings[right].forEach((v,i)=>find('[data-gs-time="'+i+'"]').textContent=v+' ms');
    }
    let caption=t('同一机位与裁切范围。VDB 为候选缓存 1049，高斯为静态样本 0001，两者的源时间对应关系仍待核对。','Camera and crop match. The VDB uses candidate cache 1049 and the splats use static sample 0001. Their source-time correspondence remains unverified.');
    if(smoke&&right==='png')caption=t('同一机位与裁切范围，左图为 VDB 候选缓存 1049，右图为 PNG 贴片。','The VDB candidate cache 1049 and the PNG billboard are shown with the same camera and crop.');
    if(gradedPair)caption=t('同一机位、同一份静态高斯几何。两图只改变固定 RGB 调色，可以直接比较薄烟边缘的明暗。','Same camera and static splat geometry. Only the fixed RGB grade changes, so you can compare brightness along the plume edge directly.');
    if(!smoke)caption=t('同一机位、同一源帧。以每秒 24 帧循环回放 Houdini 源帧 1048 至 1095。','Both plates show the same camera and source frame. The loop runs through Houdini frames 1048–1095 at 24 fps.');
    if(compact)caption=smoke?t('三个机位拍摄同一团烟雾。拖动对照可查看调色前后薄烟边缘的明暗。','Three cameras show the same plume. Wipe between the original and graded splats to inspect the wispy edges.'):t('机位 048 · 24 fps。停在一处反光，拖动对照可比较同帧的网格与高斯水面。','Camera 048 · 24 fps. Pause on a reflection and wipe between the mesh and splats at the same frame.');
    find('[data-gs-caption]').textContent=caption;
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
    if(!compact)find('[data-gs-kernel]').hidden=!kernel;
    if(kernel)return;
    find('[data-gs-cameras]').hidden=!smoke;
    find('[data-gs-fixed]').hidden=smoke;
    find('[data-gs-transport]').hidden=smoke;
    if(!compact){
      find('[data-gs-timing]').hidden=smoke;
      layer.replaceChildren(...choices[mode].map(([key,label])=>new Option(leftLabel(key)+' / '+label,key)));
      layer.value=gsState[mode];
    }
    paintPlates();paintFrame();paintView();playLabel();
  }
  lab.querySelectorAll('[data-gs-view]').forEach(b=>b.onclick=()=>{
    gsState.view=b.dataset.gsView;paintPlates();paintView();updateAddress();
  });
  const bound=n=>Math.min(100,Math.max(0,Math.round(n)));
  let drag=null;
  function moveCrop(e){
    const rect=locator.getBoundingClientRect();
    gsFocus[gsState.medium]={x:bound(150*(e.clientX-rect.left)/rect.width-25),y:bound(150*(e.clientY-rect.top)/rect.height-25)};
    paintFocus();
  }
  locator.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag=e.pointerId;locator.setPointerCapture(drag);moveCrop(e);
  };
  locator.onpointermove=e=>{if(drag===e.pointerId)moveCrop(e)};
  locator.onlostpointercapture=()=>{if(drag!==null){drag=null;updateAddress()}};
  locator.onclick=e=>{if(e.detail===0){gsFocus[gsState.medium]={...gsFocusDefaults[gsState.medium]};paintFocus();updateAddress()}};
  locator.onkeydown=e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    const point=gsFocus[gsState.medium],step=e.shiftKey?5:1;
    point.x=bound(point.x+step*delta[0]);point.y=bound(point.y+step*delta[1]);paintFocus();updateAddress();
  };
  cut.oninput=()=>{gsState.cut=Number(cut.value);paintCut()};
  lab.querySelectorAll('[data-gs-medium]').forEach(b=>b.onclick=()=>{
    stop();previewCamera=null;gsState.medium=b.dataset.gsMedium;sync();updateAddress();
  });
  lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){previewCamera=b.dataset.gsCamera;paintPlates()}};
    b.onpointerleave=()=>{if(previewCamera){previewCamera=null;paintPlates()}};
    b.onclick=()=>{gsState.camera=b.dataset.gsCamera;previewCamera=null;paintPlates();updateAddress()};
  });
  if(layer)layer.onchange=()=>{gsState[gsState.medium]=layer.value;paintPlates();updateAddress()};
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
  const share=find('[data-share-gs]');
  const disposeShare=share&&wireViewCopy(lab,share,'gs-compare',()=>{
    stop();previewCamera=null;if(gsState.medium!=='kernel')paintPlates();
  });
  document.addEventListener('visibilitychange',visibility);
  const observer=compact?new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&playback!==null){stop();updateAddress()}}):null;
  observer?.observe(lab);
  sync();
  return ()=>{stopRecording?.();stop();disposeShare?.();observer?.disconnect();document.removeEventListener('visibilitychange',visibility)};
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
