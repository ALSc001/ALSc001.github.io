'use strict';

const gsState = {medium:'smoke', camera:'c00', smoke:'raw', water:'gs', frame:0, view:'wipe', cut:50, cluster:null};
const gsCameras = ['027','029','030'];
const gsHdCameras = ['030-HD','R012'];
const gsFrameCount = 48;
const gsCardCoverFrame = 1079;
// Position within the available pan distance for a 3× crop, in percent.
const gsFocusDefaults={smoke:{x:28,y:68},water:{x:37,y:31}};
const gsFocus={smoke:{...gsFocusDefaults.smoke},water:{...gsFocusDefaults.water}};
const gsTimings={ref:['0.797','0.873'],gs:['1.518','1.762'],png:['0.420','0.446']};

function gaussianEvidence(compact){
  return `<div data-gs-evidence>
      <div class="gs-viewbar"><div class="gs-views" role="group" aria-label="${t('对照方式','Comparison layout')}">
        <button type="button" data-gs-view="solo">${t('渲染画面','Render')}</button><button type="button" data-gs-view="wipe">${t('拖动对照','Wipe')}</button>${compact?'':'<button type="button" data-gs-view="pair">'+t('并排查看','Side by side')+'</button>'}<button type="button" data-gs-view="detail">${t('局部放大 ×3','Detail ×3')}</button>
      </div><span class="gs-wipe-help" data-gs-help>${t('左右拖动 ↔','Drag to compare ↔')}</span></div>
      <div class="gs-plates">${['left','right'].map(side=>`<figure><figcaption data-gs-label="${side}"></figcaption><div class="gs-window"><div class="gs-crop-frame"><img data-gs-image="${side}" ${compact?'loading="lazy"':''} alt="" draggable="false"></div></div></figure>`).join('')}
        <span class="split-mark" aria-hidden="true"></span><input class="split-input" data-gs-cut type="range" min="0" max="100" step="1" aria-label="${t('左侧参考画面占比','Share of image showing the reference')}">
      </div>
      <div class="gs-detail-nav" data-gs-detail hidden>
        <button type="button" class="gs-locator" aria-describedby="gs-position-help"><img alt="" draggable="false"><i aria-hidden="true"></i></button>
        <div><strong>${t('取景范围','Crop position')}</strong><p id="gs-position-help">${compact?t('拖动小图中的框，检查放大后的细节。','Drag the box to inspect a detail in the render.'):t('点按或拖动框选细节，两图同步放大。方向键微调，回车复位。','Click or drag to inspect the same detail in both plates. Use arrow keys to adjust and Enter to reset.')}</p></div>
      </div>
      <div class="gs-settings"><div data-gs-cameras><div class="gs-camera-options" data-gs-archive><button type="button" data-gs-camera="c00">${t('首次拟合','First fit')} · c00</button></div>
        <div class="gs-camera-options" role="group" aria-label="${t('高清烟雾机位','HD smoke cameras')}"><span>HD</span>${gsHdCameras.map(n=>`<button type="button" data-gs-camera="${n}">${n==='030-HD'?'030':n}</button>`).join('')}</div>
        <div class="gs-camera-options" data-gs-archive role="group" aria-label="${t('早期烟雾机位','Earlier smoke cameras')}"><span>${t('早期','Earlier')}</span>${gsCameras.map(n=>`<button type="button" data-gs-camera="${n}">${n}</button>`).join('')}</div></div>
      <div data-gs-fixed><span>${t('机位','Camera')}</span><strong>048</strong></div>
        <label>${t('对照组合','Compare')} <select data-gs-layer></select></label>
      </div>
      <div class="gs-transport" data-gs-transport>
        <button type="button" data-gs-play></button><label><span class="visually-hidden">${t('水体源帧','Water source frame')}</span><input type="range" data-gs-frame min="1048" max="1095" step="1"></label><output data-gs-clock></output>
      </div>
      <p class="gs-caption" data-gs-caption></p>
      ${compact?'':`<div class="gs-timing" data-gs-timing hidden>
        <table><caption>${t('水体 · GPU 帧耗时','Water · GPU frame time')}</caption>
        <thead><tr><th scope="col">${t('整段测量','Sequence statistic')}</th><th scope="col">${t('水面网格','Water mesh')}</th><th scope="col" data-gs-timing-name></th></tr></thead>
        <tbody>${[t('中位数','Median'),t('第 95 百分位','95th percentile')].map((name,i)=>`<tr><th scope="row">${name}</th><td>${gsTimings.ref[i]} ms</td><td data-gs-time="${i}"></td></tr>`).join('')}</tbody></table>
        <p>${t('画面为 1920 × 1920 采集的新版。表中是早期 640 × 640 的 GPU 测量，每种表示独立运行四轮。高清版尚未重新计时。','The new plates were captured at 1920 × 1920. The GPU figures come from four separate runs per representation at 640 × 640. Timing the HD version is still pending.')}</p>
      </div>`}
    </div>`;
}

function gaussianCard(){
  return `<section class="gs-lab gs-card-demo" data-gs-card data-tile-interactive aria-label="${t('3D 高斯渲染预览','3D Gaussian render preview')}">
    <div class="gs-modes" role="group" aria-label="${t('选择介质','Select medium')}">
      <button type="button" data-gs-medium="water">${t('水体','Water')}</button><button type="button" data-gs-medium="smoke">${t('烟雾','Smoke')}</button>
    </div>${gaussianEvidence(true)}</section>`;
}

const gsRecording = {medium:'smoke',selected:{smoke:'smoke-hd',water:'water-hd'},zoom:false,times:{},playing:false,top:null};

function gaussianFilms(){
  const pilot=t('早期 32 帧实验，镜头依次距烟雾 40、80 和 120 米。三种表示分别录制。','The earlier 32-frame pilot at 40, 80 and 120 metres. Each representation was recorded separately.');
  return {
    smoke:[
      {id:'smoke-hd',name:t('48 帧 · 三路对照','48 frames · Three-way comparison'),caption:t('030 机位。从左到右是 Unreal 的 VDB、PNG 贴片和高斯。三路同步回放模拟帧 1201–1248。','Camera 030. From left to right, Unreal replays the VDB, PNG billboard and splats together over simulation frames 1201–1248.'),loop:true},
      {id:'smoke-hd-stats',name:t('Unreal · 性能录屏','Unreal · Performance recording'),caption:t('画面下方列出三种表示在独立 1920 × 1080 测量中的平均 FPS、GPU 帧耗时中位数和显存峰值。','Below each view are mean FPS, median GPU frame time and peak VRAM from its own 1920 × 1080 measurement.'),stats:true},
      {id:'smoke-hd-gs',name:t('030 · 高斯回放','030 · Splats only'),caption:t('稳定化后的 48 帧高斯序列，030 机位，每秒 24 帧。','The stabilized 48-frame splat sequence from camera 030 at 24 fps.'),loop:true},
      ...[['gs','Gaussian · Niagara'],['vdb','VDB · SVT'],['png','PNG']].map(([id,name])=>({id,name:t('早期测量','Earlier timings')+' · '+name,caption:pilot,stats:true,distance:true}))
    ],
    water:[
      {id:'water-hd',name:t('48 帧 · 四路高清对照','48 frames · Four-way HD comparison'),caption:t('上排是 Houdini 参考与更新透光材质的 UE 网格，下排是 UE 的高清 PNG 与高斯。048 机位逐帧以 1920 × 1920 采集，再用相同裁切并排。高斯沿用原来的 48 帧模型。','Top row: Houdini reference and UE mesh with updated refraction. Bottom row: UE HD billboard and splats. Each frame was captured at 1920 × 1920 from camera 048 and cropped identically. The splats use the original 48 models.'),loop:true},
      {id:'water-eight',name:t('8 帧实验 · 水面反光','8-frame study · Crest highlights'),caption:t('第 24–31 帧往返播放。从左到右对照 Houdini、已交付高斯和借助水面几何修正的实验结果。','Frames 24–31 play back and forth. From left to right: Houdini, the delivered splats and an experimental fit guided by the simulated surface.'),loop:true},
      {id:'water-eight-detail',name:t('8 帧实验 · 原尺寸细节','8-frame study · Native detail'),caption:t('同一组 8 帧的等比例局部。沿着浪脊比较三幅画面里分开的小亮斑。','A 1:1 crop of the same eight frames. Follow individual highlights along the crest across all three versions.'),loop:true},
      {id:'water',name:t('早期测量 · 三路录屏','Earlier timings · Three-way recording'),caption:t('从左到右是网格、高斯与 PNG。左上是早期 640 × 640 的独立测量，右侧是三路同屏时的实时读数。','Mesh, splats and PNG from left to right. The upper-left figures are the earlier separate 640 × 640 timings. The live counters at right cover the combined scene.'),stats:true}
    ]
  };
}

function gaussianRecordings(){
  return `<section class="chapter-player gs-recordings" id="smoke-capture" data-paper-stop aria-labelledby="gs-record-title">
    <div class="gs-record-head"><h2 id="gs-record-title">${t('Unreal 实录','Unreal recordings')}</h2>
      <div class="gs-modes" role="group" aria-label="${t('录屏介质','Recording subject')}">
        <button type="button" data-record-medium="smoke">${t('烟雾','Smoke')}</button>
        <button type="button" data-record-medium="water">${t('水体','Water')}</button>
      </div></div>
    <div class="gs-record-options"><label data-record-routes>${t('选择回放','Choose a recording')} <select></select></label>
      <button type="button" data-record-zoom>${t('放大性能读数','Enlarge performance stats')}</button>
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
    <div class="paper-overview-links" data-record-stills hidden>
      <a href="${siteAsset('gaussian/water-f1071-resolution.png')}" target="_blank" rel="noopener">${t('第 1071 帧 · PNG 三档分辨率','Frame 1071 · Three PNG resolutions')} ↗</a>
      <a href="${siteAsset('gaussian/water-f1071-transmission.png')}" target="_blank" rel="noopener">${t('第 1071 帧 · 网格透光对照','Frame 1071 · Mesh transmission test')} ↗</a>
    </div>
  </section>`;
}

function wireGaussianRecordings(section){
  const state=gsRecording, films=gaussianFilms(), find=s=>section.querySelector(s);
  const video=find('video'), screen=find('.gs-record-screen'), timeline=find('input'), play=find('[data-record-play]');
  const route=find('select'), zoom=find('[data-record-zoom]'), error=find('[data-record-error]');
  const clock=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
  let pendingTime=null;
  const time=()=>pendingTime??video.currentTime;
  const clip=()=>films[state.medium].find(f=>f.id===state.selected[state.medium]);
  const timeKey=()=>clip().distance?'smoke-distance':clip().id;
  const duration=()=>Number.isFinite(video.duration)?video.duration:0;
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
    const film=clip(), path=archiveAsset('studies/unreal-replays/'+film.id);
    section.dataset.recording=state.medium;
    section.dataset.clip=film.id;
    section.querySelectorAll('[data-record-medium]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.recordMedium===state.medium)));
    zoom.hidden=!film.stats;
    zoom.setAttribute('aria-pressed',String(state.zoom));screen.classList.toggle('gs-record-zoomed',Boolean(film.stats&&state.zoom));
    find('[data-record-distance]').hidden=!film.distance;
    find('[data-record-stills]').hidden=film.id!=='water-hd';
    route.replaceChildren(...films[state.medium].map(f=>new Option(f.name,f.id)));route.value=film.id;
    find('[data-record-caption]').textContent=film.caption;
    video.setAttribute('aria-label',film.name);video.loop=Boolean(film.loop);
    error.hidden=true;find('[data-record-file]').href=path+'.mp4';
    video.poster=path+'.webp';video.src=path+'.mp4';video.load();
    pendingTime=state.times[timeKey()]??0;timeline.max=0;transport();if(playing)resume();
  }
  function change(medium,key){
    const playing=!video.paused&&!video.ended;
    state.times[timeKey()]=time();state.medium=medium;state.selected[medium]=key;
    load(playing);
  }
  section.querySelectorAll('[data-record-medium]').forEach(b=>b.onclick=()=>{
    if(b.dataset.recordMedium!==state.medium)change(b.dataset.recordMedium,state.selected[b.dataset.recordMedium]);
  });
  route.onchange=()=>change(state.medium,route.value);
  zoom.onclick=()=>{state.zoom=!state.zoom;zoom.setAttribute('aria-pressed',String(state.zoom));screen.classList.toggle('gs-record-zoomed',state.zoom)};
  section.querySelectorAll('[data-record-jump]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.recordJump)));
  play.onclick=()=>{if(video.paused)resume();else video.pause()};
  video.onclick=play.onclick;
  timeline.oninput=()=>seek(Number(timeline.value));
  video.onloadedmetadata=()=>{
    section.style.setProperty('--record-aspect',video.videoWidth/video.videoHeight);
    timeline.max=duration();if(pendingTime!==null)seek(Math.min(duration(),pendingTime));
  };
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
    state.times[timeKey()]=time();state.playing=!video.paused&&!video.ended;
    video.onloadedmetadata=video.ontimeupdate=video.onplay=video.onpause=video.onended=video.onerror=null;
    video.pause();
  };
}
function gaussianIntro(project){
  const studyURL=routes('research',edition,'gaussian');
  return `<header class="case-head ocean-head research-head gs-intro" id="gaussian-overview">
    <div class="ocean-status"><span>${t('团队研究','Team study')}</span>${paperResultsLink('gaussian-conclusions')}</div>
    <h1>${project.title}</h1>
    <div class="gs-intro-copy">
      <p class="gs-question">${t('三维高斯是用大量半透明的小椭球拼出画面的一种表示，适合实时渲染。把一团烟、一道浪从 Houdini 带进 Unreal，逐帧换成三维高斯后，能保留多少细节，又能省下多少渲染时间？我们用同一段模拟生成不同版本，在同一机位看画面，再分别测量运行开销。','3D Gaussian splats build an image from many small, soft, semi-transparent ellipsoids, which makes them fast to render in real time. How much of a smoke plume or a wave crest survives when we render it this way, and how much render time do we save? We take the same Houdini simulation into Unreal, compare the versions from a matched camera, and time each one separately.')}</p>
      <div class="paper-contribution"><h2>${t('我的工作','My contribution')}</h2>
        <p>${t('我在 Houdini 里制作烟雾和水体的模拟素材，渲染同步的多机位参考图，并为水面保存对应的相机和遮罩。我也搭建并验证了早期的烟雾高斯训练流程。Unreal 里的画面对照和性能评估由团队共同完成。','I built the smoke and water simulation assets in Houdini, rendered synchronized reference views, and exported the matching cameras and masks for the water. I also built and tested the early smoke splat training workflow. We compared the Unreal renders and evaluated the results as a team.')}</p>
      </div>
    </div>
    <div class="gs-intro-studies">
      <section><div class="gs-intro-thumb"><img src="${siteAsset('gaussian/first-fit-f1175-c00-fit.webp')}" alt=""></div>
        <div><h2>${t('烟雾','Smoke')}</h2>
        <p>${t('我先用 30 个机位拟合一帧烟雾。新版从 030 机位同步回放 48 帧 VDB、PNG 和高斯，也能从 R012 看固定贴片换视角后的偏移。','I first fitted a single smoke frame from 30 views. The new replay compares 48 frames of VDB, billboards and splats from camera 030. At R012 you can see how the fixed billboard shifts when the view changes.')}</p>
        <a data-fixed-view data-astro-reload href="${studyURL}&amp;media=smoke#gs-compare">${t('看烟雾实验','Explore smoke')} <span aria-hidden="true">→</span></a></div>
      </section>
      <section><div class="gs-intro-thumb gs-intro-water"><img src="${siteAsset('gaussian/water-ref.webp')}" alt=""></div>
        <div><h2>${t('水体','Water')}</h2>
        <p>${t('我从同一机位重新渲染了 48 张高清水面贴片，也调整了网格材质的折射和吸收。沿着一道浪脊，能看到哪些反光在高斯回放里变柔。','I re-rendered all 48 billboards at higher resolution and adjusted refraction and absorption in the mesh material. Follow one crest to see which highlights soften in the splat replay.')}</p>
        <a data-fixed-view data-astro-reload href="${studyURL}&amp;media=water&amp;waterFrame=1071#gs-compare">${t('看水体实验','Explore water')} <span aria-hidden="true">→</span></a></div>
      </section>
    </div>
    <p class="gs-next-question">${t('接下来，我们想用模拟数据给高斯一个更好的初始位置，再测试让高斯点随流体运动，能否更稳定地保留细节。','Next, we want to use simulation data to place the initial splats and test whether moving them with the flow preserves detail more consistently over time.')}</p>
  </header>`;
}
function gaussianPipeline(){
  const id='gaussian-pipeline', selected=studyStages.get(id)??0;
  const image=(name)=>'studies/gaussian-pipeline/'+name+'.webp';
  const steps=[
    {
      name:t('源模拟','Source simulation'), title:t('在 Houdini 固定源帧','Freeze the source frame in Houdini'),
      action:t('先选一个模拟时刻，让相机围着同一份缓存拍摄。烟雾例子用镜头第 1175 帧，对应缓存第 1223 帧。水体序列从第 1048 帧开始。','Choose an instant in the simulation and photograph the same cache from every camera. Smoke shot frame 1175 reads cache frame 1223. The water sequence starts at frame 1048.'),
      input:t('烟雾体积缓存、水面模拟缓存','Smoke volume and water surface caches'),
      output:t('可从不同角度重复渲染的源帧','A source frame that can be rendered from any camera'),
      picture:image('sources'),caption:t('左为烟雾第 1175 帧，右为水体第 1048 帧。','Smoke shot frame 1175 on the left, water frame 1048 on the right.')
    },
    {
      name:t('多机位采集','Capture views'),title:t('从 30 个方向拍同一团烟','Capture one plume from 30 viewpoints'),
      action:t('固定烟雾，在三圈机位上用 Karma 渲染。侧面能看到的薄烟，在另一个方向可能完全叠进烟团里。','Hold the smoke still and render with Karma from three rings of cameras. A wisp visible from the side can disappear into the body of the plume from another angle.'),
      input:t('第 1175 帧的体积和 30 台标定相机','The volume at shot frame 1175 and 30 calibrated cameras'),
      output:t('同一时刻的 30 张 960 × 540 参考图','30 matched 960 × 540 reference views'),
      picture:image('smoke-views'),caption:t('同一帧的 c00、c12、c24 机位，从左到右。','Left to right, cameras c00, c12 and c24 at the same instant.')
    },
    {
      name:t('整理训练输入','Prepare inputs'),title:t('把薄烟的透明度交给模型','Keep the opacity of the wisps'),
      action:t('让每张图跟自己的相机参数成对，保留连续变化的透明度。把机位分成训练、验证和测试三组，拟合后再从留出的方向检查。','Pair each image with its camera and keep the continuous alpha values. Reserve separate camera views for validation and testing so the fit can be inspected from a direction it did not train on.'),
      input:t('Karma 的线性 RGBA 图像和相机标定','Linear RGBA renders and camera calibration'),
      output:t('按机位划分的图像、透明度和相机参数','Images, alpha and cameras split by viewpoint'),
      picture:image('smoke-input'),caption:t('c00 的颜色和对应的 Alpha。越亮的地方，烟越不透明。','Colour and alpha at c00. Brighter alpha means more opaque smoke.')
    },
    {
      name:t('拟合烟雾','Fit smoke'),title:t('用自训高斯重现一帧烟雾','Fit one smoke frame with gsplat'),
      action:t('我先在 Houdini 外用 Python 和 gsplat 拟合第 1175 帧的 20,000 个高斯点，再从相同机位回看。细看右上缘，能看到薄烟在拟合后留下多少。','In my first smoke test, I fitted 20,000 splats to frame 1175 outside Houdini using Python and gsplat. Compare the upper-right edge from the same camera to see how much of the wisp survives.'),
      input:t('多视角颜色、透明度和标定相机','Multi-view colour, alpha and calibrated cameras'),
      output:t('单帧高斯模型和同机位的回渲图','A single-frame splat model and a matched render'),
      picture:image('smoke-fit'),caption:t('左为原 VDB 参考，右为我用 gsplat 回渲的结果。两图均取自 c00。','The original VDB reference and my gsplat render, both from camera c00.')
    },
    {
      name:t('多机位采集','Capture views'),title:t('让水面停在同一个浪尖','Hold the wave crest still'),
      action:t('在 Solaris 里固定水面、材质和环境光，再轮换相机。这样从不同方向看到的高光都属于同一个水面形状。','Lock the water frame, material and environment light in Solaris, then cycle through the cameras. Highlights can change with viewpoint while the shape of the wave stays fixed.'),
      input:t('水面缓存、材质、灯光和相机阵列','Water cache, material, lighting and camera rig'),
      output:t('同一源帧在多个方向上的渲染图','Rendered views of the same water frame'),
      picture:image('water-views'),caption:t('水体第 1048 帧，依次为训练机位 000、021 和 042。','Water frame 1048 from training cameras 000, 021 and 042.')
    },
    {
      name:t('整理训练输入','Prepare inputs'),title:t('把水面、遮罩和相机对齐','Register the surface, mask and camera'),
      action:t('把每个机位的颜色图、对应遮罩和相机参数放进同一帧的数据包。遮罩划出水体占据的区域，机位编号让后续回渲可以找到原图。','Bundle the colour image, mask and camera parameters for each view by source frame. The mask identifies the water footprint. The camera ID links a later render back to its reference.'),
      input:t('同一帧、同一机位的渲染与遮罩','Render and mask from the same frame and camera'),
      output:t('按帧整理的图像、遮罩和标定相机','A per-frame set of images, masks and calibrated cameras'),
      picture:image('water-input'),caption:t('第 1048 帧，021 机位的训练图和实际使用的遮罩。','The training image and its mask at frame 1048, camera 021.')
    },
    {
      name:t('拟合水体','Fit water'),title:t('把 48 帧水面逐帧拟合','Fit the 48 water frames individually'),
      action:t('在 LichtFeld Studio 中为每一帧拟合一份模型。三阶球谐系数让颜色可以随观察方向变化。用留出的 048 机位回渲，可以检查浪尖的高光。','Fit a separate model for each frame in LichtFeld Studio. Third-order spherical harmonics let the colour vary with viewing direction. Render from held-out camera 048 to inspect the highlights on the crests.'),
      input:t('第 1048–1095 帧的多视角训练数据','Multi-view training sets for frames 1048–1095'),
      output:t('48 份 PLY，每帧 100,000 个高斯点','48 PLY files, each containing 100,000 splats'),
      picture:image('water-fit'),caption:t('第 1048 帧的高斯模型，从验证机位 048 回渲。','The fitted water at frame 1048, rendered from validation camera 048.')
    },
    {
      name:t('Unreal 回放','Unreal playback'),title:t('把三种表示放回同一台相机','Replay three representations from a matched camera'),
      action:t('烟雾在 Unreal 里回放体积、高斯和贴片。水体的三路是网格、高斯和贴片，按同一帧号在 048 机位循环两秒。先对上时间和视角，再观察轮廓和高光。','Replay the smoke as a volume, splats and a billboard in Unreal. For water, loop the mesh, splats and billboard for two seconds from camera 048. Match the time and viewpoint before inspecting silhouettes and highlights.'),
      input:t('模拟参考、高斯序列和按机位渲染的 PNG','Simulation reference, splat sequence and camera-specific PNGs'),
      output:t('可以在同一视角检查的三路回放','Three render variants to inspect from a matched view'),
      picture:'studies/unreal-replays/water-hd.webp',caption:t('048 机位四路对照。上排是 Houdini 参考和 UE 网格，下排是 UE 的 PNG 贴片和高斯。','Camera 048. Houdini reference and UE mesh above, UE billboard and splats below.')
    },
    {
      name:t('对照与测量','Compare & measure'),title:t('分开读画质和 GPU 耗时','Read image quality and GPU time separately'),
      action:t('在相同机位看薄烟边缘、浪尖反光和帧间变化。测水体性能时，每种表示单独跑四轮，记录 GPU 帧耗时。三路同屏时画面上的 FPS 反映整个场景。','Inspect wisps, crest highlights and frame-to-frame changes from a matched view. For water timings, run each representation on its own four times and record GPU frame time. The live FPS in the three-way view covers the whole scene.'),
      input:t('对齐的回放与各路线的独立测量','Matched replays and separate timing runs'),
      output:t('画质对照、GPU 中位数和第 95 百分位','Visual comparison, median and 95th-percentile GPU time'),
      picture:'studies/unreal-replays/gs.webp',caption:t('烟雾高斯单路运行时的 Unreal 读数。水体的独立测量见下方「表示对照」。','Live Unreal counters for the smoke splats alone. The water timings are in the representation study below.')
    }
  ];
  function node(i,branch=''){
    const step=steps[i], fullname=branch?branch+' · '+step.name:step.name;
    return `<button type="button" data-stage="${i}" aria-pressed="${i===selected}" aria-label="${fullname}" aria-controls="${id}-detail-${i}">${step.name}</button>`;
  }
  function lane(label,indices){
    return `<div class="gs-flow-lane"><h3>${label}</h3>${indices.map(i=>node(i,label)).join('')}</div>`;
  }
  return `<section id="${id}" class="gs-pipeline" data-study-pipeline="${id}" data-paper-stop aria-labelledby="${id}-title">
    <header><h2 id="${id}-title">${t('从 Houdini 到 Unreal','From Houdini to Unreal')}</h2>
      <p>${t('选一个节点，跟着一帧烟雾或水面，从源模拟走到 Unreal 里的测量结果。','Select a step to follow a smoke or water frame from its source simulation to the measurements in Unreal.')}</p></header>
    <div class="gs-flow-layout">
      <div class="gs-flow-map" role="group" aria-label="${t('烟雾和水体的制作流程','Smoke and water workflow')}">
        ${node(0)}
        <div class="gs-flow-branches">${lane(t('烟雾','Smoke'),[1,2,3])}${lane(t('水体','Water'),[4,5,6])}</div>
        ${node(7)}${node(8)}
      </div>
      <div class="gs-flow-detail">${steps.map((s,i)=>`<section class="chapter-note" tabindex="-1" id="${id}-detail-${i}" aria-labelledby="${id}-heading-${i}" ${i===selected?'':'hidden'}>
        <h3 id="${id}-heading-${i}">${s.title}</h3><p>${s.action}</p>
        <figure><img src="${archiveAsset(s.picture)}" loading="lazy" alt="${s.caption}"><figcaption aria-hidden="true">${s.caption}</figcaption></figure>
        <dl><div><dt>${t('输入','Input')}</dt><dd>${s.input}</dd></div><div><dt>${t('输出','Output')}</dt><dd>${s.output}</dd></div></dl>
      </section>`).join('')}<button type="button" class="gs-flow-return">${t('↑ 回到流程图','↑ Back to the workflow')}</button></div>
    </div></section>`;
}

function gaussianCase(project) {
  const modes = [['smoke',t('烟雾','Smoke')],['water',t('水体','Water')],['kernel',t('核宽示意','Kernel study')]];
  const contents=paperContents([
    ['gaussian-overview',t('研究概览','Study overview')],
    ['smoke-capture',t('Unreal 实录','Unreal recordings')],
    ['gaussian-pipeline',t('制作与评估流程','From simulation to evaluation')],
    ['houdini-training',t('Houdini 采集与训练','Capture and training'),[
      ['smoke-training',t('烟雾训练','Smoke training')],['water-training',t('水体训练','Water training')]]],
    ['gs-compare',t('表示对照','Compare representations')],
    ['gaussian-conclusions',t('画质与 GPU 耗时','Image quality and GPU time'),[
      ['gs-smoke-verdict',t('烟雾结论','Smoke findings')],['gs-water-verdict',t('水体结论','Water findings')]]],
    ['gs-materials',t('团队汇报','Team presentation')]
  ]);
  return `<div class="paper-layout gaussian-paper">${contents}<div class="paper-body">${gaussianIntro(project)}
  ${gaussianRecordings()}
  ${gaussianPipeline()}
  ${gaussianTrainingSection()}
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('拖动分隔线，比较我首次拟合的烟边和同帧体积参考。选「局部放大」可在两幅图上检查同一处薄烟。','Wipe across the first fit and its volume reference. Choose Detail ×3 to inspect the same wisp in both images.')}</li>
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
  </section>
  ${gaussianConclusions()}
  <div id="gs-materials">${studyReader(t('阶段汇报 · 22 页','Progress presentation · 22 slides'),[],'gaussian-slides',22)}</div></div></div>`;
}

function wireGaussianCase(lab) {
  const compact=lab.hasAttribute('data-gs-card');
  if(!compact){
    wireGaussianConclusions(root.querySelector('#gaussian-conclusions'));
    const diagram=root.querySelector('#gaussian-pipeline');
    const map=diagram.querySelector('.gs-flow-map'), detail=diagram.querySelector('.gs-flow-detail');
    map.addEventListener('click',event=>{
      if(!event.target.closest('[data-stage]')||!matchMedia('(max-width:720px)').matches)return;
      detail.querySelector('.chapter-note:not([hidden])').focus({preventScroll:true});
      detail.scrollIntoView({block:'start',behavior:'instant'});
    });
    diagram.querySelector('.gs-flow-return').onclick=()=>{
      map.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      diagram.scrollIntoView({block:'start',behavior:'instant'});
    };
  }
  const stopContents=compact?null:wirePaperContents(root.querySelector('.gaussian-paper .paper-toc'));
  const stopRecording=compact?null:wireGaussianRecordings(root.querySelector('.gs-recordings'));
  const trainingReplays=compact?[]:[...root.querySelectorAll('[data-training-study]')].map(wireTrainingReplay);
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
  let disposed=false, detailFrame=null, detailTimer=null;
  // Each card sheet has four aligned 1728 × 972 frames in a 2 × 2 grid.
  const waterSheets=new Map();
  function waterSheet(route,frame){
    return siteAsset('gaussian/water-hd/'+route+'-'+(1048+frame-frame%4)+'.webp');
  }
  function paintWaterCard(frame){
    for(const [side,route] of [['left','mesh'],['right',gsState.water]]){
      const img=find('[data-gs-image="'+side+'"]'), src=waterSheet(route,frame);
      if(img.getAttribute('src')!==src)img.src=src;
      if(side==='right'&&gsState.view==='detail'&&overview.getAttribute('src')!==src)overview.src=src;
    }
    lab.style.setProperty('--gs-x',-(frame%2)*50+'%');
    lab.style.setProperty('--gs-y',-Math.floor(frame%4/2)*50+'%');
  }
  function prepareWaterPlayback(frame){
    const routes=gsState.view==='solo'?[gsState.water]:['mesh',gsState.water];
    const wanted=new Set();
    let ready=true;
    for(const offset of [0,4]){
      for(const route of routes){
        const src=waterSheet(route,(frame+offset)%gsFrameCount);
        wanted.add(src);
        if(!waterSheets.has(src)){
          const image=new Image();
          const sheet={image,ready:false,failed:false};
          waterSheets.set(src,sheet);
          image.src=src;
          image.decode().then(()=>{sheet.ready=true},()=>{sheet.failed=true});
        }
        const sheet=waterSheets.get(src);
        if(offset===0&&sheet.failed){
          stop();
          find('[data-gs-caption]').textContent=t('这组水面帧加载失败，可重新播放。','These water frames could not load. Press play to retry.');
          return false;
        }
        if(offset===0&&!sheet.ready)ready=false;
      }
    }
    for(const src of waterSheets.keys())if(!wanted.has(src))waterSheets.delete(src);
    return ready;
  }
  // One on-demand sheet holds the matching mesh, GS and billboard crops.
  function syncWaterDetail(){
    if(!siteBuild||compact)return;
    const frame=!disposed&&gsState.medium==='water'&&gsState.view==='detail'&&playback===null?1048+gsState.frame:null;
    if(frame===detailFrame)return;
    detailFrame=frame;
    clearTimeout(detailTimer);
    plates.querySelectorAll('.gs-water-native').forEach(img=>img.remove());
    if(frame===null)return;
    detailTimer=setTimeout(async()=>{
      const img=new Image();
      img.className='gs-water-native';img.alt='';img.draggable=false;
      img.src=siteAsset('gaussian/water-detail/'+frame+'.webp');
      try {await img.decode()} catch {return}
      if(frame!==detailFrame||!plates.isConnected||plates.querySelector('.gs-water-native'))return;
      const [left,right]=plates.querySelectorAll('.gs-crop-frame');
      left.append(img);right.append(img.cloneNode());
    },100);
  }
  function leftLabel(key,camera=gsState.camera){
    if(gsState.medium==='water')return t('水面网格','Water mesh');
    if(gsHdCameras.includes(camera))return t('Houdini 参考','Houdini reference');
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
    const wipe=gsState.view==='wipe'||(compact&&gsState.medium==='water'&&gsState.view==='detail');
    plates.dataset.view=gsState.view;
    plates.toggleAttribute('data-divided',wipe);
    cut.hidden=plates.querySelector('.split-mark').hidden=find('[data-gs-help]').hidden=!wipe;
    find('[data-gs-detail]').hidden=gsState.view!=='detail';
    lab.querySelectorAll('[data-gs-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gsView===gsState.view)));
    paintCut();paintFocus();syncWaterDetail();
  }
  function paintFrame() {
    const i=gsState.frame, source=1048+i;
    if(compact&&gsState.medium==='water')paintWaterCard(i);
    else{
      lab.style.setProperty('--gs-x', -(i%8)*12.5+'%');
      lab.style.setProperty('--gs-y', -Math.floor(i/8)*100/6+'%');
    }
    slider.value=source;
    const stamp=t('源帧 ','Frame ')+source+' · '+(i+1)+'/48';
    find('[data-gs-clock]').textContent=stamp;
    slider.setAttribute('aria-valuetext',stamp);
    syncWaterDetail();
  }
  function paintPlates() {
    const smoke=gsState.medium==='smoke', camera=previewCamera||gsState.camera;
    const hd=smoke&&gsHdCameras.includes(camera);
    const options=hd?[['raw',t('高斯','Splats')],['vdb','VDB'],['png',t('PNG 贴片','PNG billboard')]]:choices[gsState.medium];
    const chosen=smoke?gsState.smoke:gsState.water;
    const right=options.some(([key])=>key===chosen)?chosen:options[0][0];
    // Matched crops of the c00 reference and fitted render from smoke-first.webp.
    // The lab's v004.4 single-frame fit uses shot 1175 (cache 1223).
    const firstFit=smoke&&camera==='c00';
    lab.querySelectorAll('[data-gs-archive]').forEach(group=>{group.hidden=compact&&gsHdCameras.includes(gsState.camera)});
    if(layer){
      layer.parentElement.hidden=firstFit;
      const group=hd?'hd':gsState.medium;
      if(layer.dataset.group!==group){
        layer.replaceChildren(...options.map(([key,label])=>new Option(leftLabel(key,camera)+' / '+label,key)));
        layer.dataset.group=group;
      }
      layer.value=right;
    }
    plates.dataset.waterPass=gsState.water;
    const gradedPair=smoke&&!firstFit&&right==='gradePair';
    const names=gradedPair?['raw','grade']:['ref',right];
    const labels=firstFit?[t('体积参考','Volume reference'),t('首次拟合','First fit')]:[leftLabel(right,camera),options.find(([key])=>key===right)[1]];
    ['left','right'].forEach((side,i)=>{
      const name=names[i], img=find('[data-gs-image="'+side+'"]');
      const stem=smoke?'smoke-'+camera+'-':'water-';
      const src=siteAsset('gaussian/'+(firstFit?'first-fit-f1175-c00-'+(i?'fit':'ref'):stem+name)+'.webp');
      if(!compact||smoke){
        if(img.getAttribute('src')!==src)img.src=src;
        if(i===(compact?1:0)&&gsState.view==='detail'&&overview.getAttribute('src')!==src)overview.src=src;
      }
      find('[data-gs-label="'+side+'"]').textContent=labels[i]+' · '+(smoke?camera:'048');
      img.alt=labels[i]+' · '+t('机位 ','Camera ')+(smoke?camera:'048');
    });
    if(compact&&!smoke)paintWaterCard(gsState.frame);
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
    if(compact&&!smoke)caption=t('048 机位 · 48 帧高清采集。网格上的细碎反光，在同帧的高斯水面上更柔和。','Camera 048 · 48 HD frames. The fine highlights on the mesh look softer on the Gaussian surface at the same instant.');
    if(compact&&!smoke&&gsState.view==='detail')caption=t('移动取景框，再拖动分隔线。左边网格上的细碎反光，在右边的高斯拟合中更柔和。','Move the crop, then drag the divider. The fine highlights on the mesh at left are softer in the Gaussian fit at right.');
    if(compact&&!smoke&&right==='png')caption=t('048 机位 · 24 fps。同帧对照更新透光材质的网格与高清 PNG 贴片。','Camera 048 · 24 fps. Compare the updated refractive mesh and the HD PNG billboard at the same instant.');
    if(firstFit)caption=t('第 1175 帧 · c00。用同一机位的体积参考，检查首次拟合保留了多少半透明烟边。','Frame 1175 · c00. Compare the translucent edge of my first fit with the Houdini volume from the same camera.');
    if(hd)caption=camera==='R012'
      ?t('第 24 帧 · R012 测试机位 · 1920 × 1080。从这个角度看烟团边缘，也能看到固定在 030 机位的贴片随视角产生的偏移。','Frame 24 · R012 test camera · 1920 × 1080. Inspect the plume edge from this angle. The billboard was made for camera 030, so its position shifts in this view.')
      :t('第 24 帧 · 030 机位 · 1920 × 1080。Houdini 参考和三种 Unreal 表示共用相机与显示变换。','Frame 24 · Camera 030 · 1920 × 1080. The Houdini reference and three Unreal representations share the same camera and display transform.');
    find('[data-gs-caption]').textContent=caption;
  }
  function playLabel() {
    play.textContent=playback===null?'▶ '+t('播放','Play'):'Ⅱ '+t('暂停','Pause');
    play.setAttribute('aria-pressed',String(playback!==null));
  }
  function stop() {
    if(playback!==null)cancelAnimationFrame(playback);
    playback=null;
    waterSheets.clear();
    playLabel();syncWaterDetail();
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
    stop();previewCamera=null;
    if(gsState.medium!=='smoke'&&b.dataset.gsMedium==='smoke'){
      gsState.camera=compact?'030-HD':'c00';
      if(compact)gsState.smoke='raw';
    }
    gsState.medium=b.dataset.gsMedium;sync();updateAddress();
  });
  lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
    b.onpointerenter=e=>{if(compact&&e.pointerType==='mouse'){previewCamera=b.dataset.gsCamera;paintPlates()}};
    b.onpointerleave=()=>{if(previewCamera){previewCamera=null;paintPlates()}};
    b.onclick=()=>{gsState.camera=b.dataset.gsCamera;previewCamera=null;paintPlates();updateAddress()};
  });
  if(layer)layer.onchange=()=>{gsState[gsState.medium]=layer.value;paintPlates();updateAddress()};
  slider.oninput=()=>{stop();gsState.frame=Number(slider.value)-1048;paintFrame()};
  play.onclick=()=>{
    if(playback!==null){stop();updateAddress();return}
    let start=performance.now(), first=gsState.frame;
    function tick(now) {
      const next=(first+Math.floor(Math.max(0,now-start)*24/1000))%gsFrameCount;
      if(compact&&!prepareWaterPlayback(next)){
        first=gsState.frame;start=now;
      }else if(next!==gsState.frame){gsState.frame=next;paintFrame()}
      if(playback!==null)playback=requestAnimationFrame(tick);
    }
    playback=requestAnimationFrame(tick);playLabel();syncWaterDetail();
  };
  const visibility=()=>{if(document.hidden&&playback!==null){stop();updateAddress()}};
  const share=find('[data-share-gs]');
  const disposeShare=share&&wireViewCopy(lab,share,'gs-compare',()=>{
    stop();previewCamera=null;if(gsState.medium!=='kernel')paintPlates();
  });
  document.addEventListener('visibilitychange',visibility);
  const observer=compact?new IntersectionObserver(entries=>{
    if(!entries[entries.length-1].isIntersecting&&playback!==null){stop();updateAddress()}
  }):null;
  observer?.observe(lab);
  if(compact){
    const link=lab.closest('#gaussian-card').querySelector('[data-gs-continue]');
    const refreshLink=()=>{
      const destination=new URL(link.href);
      destination.hash='gs-compare';
      link.href=visitURL(destination.href);
    };
    refreshLink();
    // Keep native copy/drag links in sync after edits. Navigation also samples
    // the current frame on activation if the water replay is still running.
    for(const type of ['click','input','keyup','lostpointercapture'])lab.addEventListener(type,refreshLink);
  }
  sync();
  return ()=>{disposed=true;stopContents?.();trainingReplays.forEach(dispose=>dispose());stopRecording?.();stop();disposeShare?.();observer?.disconnect();document.removeEventListener('visibilitychange',visibility)};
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
