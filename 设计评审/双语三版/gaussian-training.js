'use strict';

const gsTrainingClips={
  'smoke-first':{count:9,rate:1.5,views:['c00','c02','c07','c10','c12','c17','c20','c22','c27']},
  'smoke-motion':{count:8,rate:2,first:1153},
  'water-motion':{count:48,rate:24,first:1048}
};
const gsTrainingState={
  smoke:{clip:'smoke-first',times:{},playing:false,zoom:false},
  water:{clip:'water-motion',times:{},playing:false,zoom:false}
};

function gaussianTrainingStudy(medium){
  const smoke=medium==='smoke', id=medium+'-training';
  const sectionTitle=smoke?t('烟雾 · 我的第一次高斯拟合','Smoke · My first Gaussian fit'):t('水体 · 逐帧拟合一道浪','Water · Fitting a wave frame by frame');
  const intro=smoke
    ?t('我把第 1175 帧的烟雾停在半空，从不同方向拍它。我想看高斯能留下多少半透明的烟边。','I froze the plume at frame 1175 and photographed it from different directions. For my first fit, I wanted to see how much of its translucent edge the splats could hold.')
    :t('水面一转角度，高光就会移位。我让整套相机在 48 帧里保持原位，再从同一验证机位检查高斯能否跟住浪尖的反光。','A highlight moves as the viewing angle changes. I kept the rig fixed across 48 water frames, then used one validation view to check how the fitted highlights moved along the crest.');
  const label=[t('采集','Capture'),t('导出','Export'),t('外部训练','External fit')];
  const steps=smoke?[
    {title:t('冻结体积，只换机位','Freeze the volume and change the camera'),
      sequence:['density VDB','/World/Cameras/capture','Karma XPU'],
      body:t('镜头第 1175 帧读取缓存 1223。灯光、体积和曝光固定，三圈相机分别以 −10°、20° 和 50° 拍摄，共得到 30 个同步视角。','Shot frame 1175 reads cache frame 1223. With lighting, volume and exposure fixed, three camera rings at −10°, 20° and 50° give 30 views of that instant.'),
      image:'gaussian-training/smoke-rig',cap:t('按工程相机坐标绘制，连线标出 c00。','Drawn from the calibrated camera positions. The line marks c00.')},
    {title:t('给每张参考图配上透明度和相机','Keep each image, its opacity and its camera together'),
      sequence:['c00.s1175.exr','RGBA','K + pose'],
      body:t('每张 960 × 540 的线性 ACEScg EXR 保存预乘颜色和连续 Alpha。相机清单记录内参、姿态和帧号。24 个机位参与训练，3 个用于挑选模型，另 3 个留到模型冻结后测试。','Each 960 × 540 linear ACEScg EXR stores premultiplied colour and continuous alpha. A manifest records camera intrinsics, pose and frame number. I fitted on 24 views, selected the model on three validation views and opened the three test views after freezing it.'),
      image:'gaussian-pipeline/smoke-input',cap:t('c00 的颜色与 Alpha。灰色过渡保留了烟边的透明度。','Colour and alpha at c00. The grey transition records the opacity of the wisps.')},
    {title:t('用密度给 20,000 个高斯点选起点','Seed 20,000 splats from the smoke density'),
      sequence:['VDB density','Python · gsplat','PLY'],
      body:t('我按密度的平方根采样，让薄烟也分到初始点。在 Houdini 外用 gsplat 拟合位置、形状、颜色和透明度，先用半分辨率，再回到原分辨率，共优化 4,000 步。','I sampled by the square root of density so that wisps also received seed points. Outside Houdini, I fitted position, shape, colour and opacity in gsplat, starting at half resolution and finishing at full resolution over 4,000 steps.'),
      image:'gaussian-training/smoke-first',cap:t('第 1175 帧的 c00。左侧是体积参考，右侧是第一次自训的冻结模型。','Frame 1175, camera c00. Volume reference on the left, my first frozen fit on the right.')}
  ]:[
    {title:t('锁住水面，轮换 64 个机位','Lock the water frame and cycle through 64 cameras'),
      sequence:['CAPTURE_CONTROL','SELECT_DATASET_VIEW','RENDER_CURRENT_VIEW'],
      body:t('在 Solaris 的 CAPTURE_CONTROL 选 Water Frame，关掉 Animate Water，再切换 View。64 个机位沿用同一世界坐标。48 个用于训练，8 个用于验证，另 8 个预留作最终测试。','In Solaris, set Water Frame in CAPTURE_CONTROL, turn Animate Water off and change View. All 64 cameras keep their world coordinates. We used 48 views for training and eight for validation, with another eight reserved for final testing.'),
      image:'gaussian-training/water-rig',cap:t('按工程相机坐标绘制，连线标出验证机位 048。','Drawn from the rig in the project. The line marks validation camera 048.')},
    {title:t('每一帧单独打包','Build a separate dataset for every frame'),
      sequence:['Karma EXR','RGB + mask','COLMAP'],
      body:t('从 640 × 640 的 EXR 导出黑底颜色图和独立的灰度遮罩。相机姿态写成 COLMAP 格式，按源帧打包。验证图单独保存，之后才能从 048 机位把结果与原图对齐。','Export a black-background colour image and a separate greyscale mask from each 640 × 640 EXR. Write the known camera poses in COLMAP format and group the files by source frame. Set validation images aside for the matched comparison at camera 048.'),
      image:'gaussian-pipeline/water-input',cap:t('第 1048 帧，训练机位 021 的颜色图与遮罩。','Frame 1048. Colour and mask from training camera 021.')},
    {title:t('为每一帧保存一份高斯模型','Save a fitted splat model for every frame'),
      sequence:['COLMAP','LichtFeld Studio','SH3 PLY'],
      body:t('从当前水面几何采点，在 LichtFeld Studio 中逐帧拟合。第 1048 帧从 20,000 个表面点起步，优化 5,000 步。最终 48 帧各有一份 100,000 点的 PLY，三阶球谐系数保存与视角有关的颜色。','Sample seed points from the source surface and fit each frame in LichtFeld Studio. Frame 1048 started with 20,000 surface points and ran for 5,000 iterations. Each of the 48 PLY files contains 100,000 splats with third-order spherical harmonics for view-dependent colour.'),
      image:'gaussian-pipeline/water-fit',cap:t('在留出的 048 机位回渲第 1048 帧的训练结果。','The fit at frame 1048 rendered from held-out camera 048.')}
  ];
  const selected=studyStages.get(id)??0;
  return `<article class="gs-training-study" id="${id}" data-paper-stop data-training-study="${medium}" aria-labelledby="${id}-title">
    <h3 id="${id}-title">${sectionTitle}</h3><p class="gs-training-lead">${intro}</p>
    <div class="gs-training-desk"><section data-study-pipeline="${id}" aria-label="${t('工程设置','Project setup')}">
      <div class="gs-training-steps" role="group" aria-label="${t('制作步骤','Setup steps')}">${label.map((name,i)=>`<button type="button" data-stage="${i}" aria-pressed="${selected===i}" aria-controls="${id}-${i}">${name}</button>`).join('')}</div>
      ${steps.map((step,i)=>`<section class="chapter-note" id="${id}-${i}" ${i===selected?'':'hidden'}>
        <h4>${step.title}</h4><ol class="gs-training-trace">${step.sequence.map(part=>`<li>${part}</li>`).join('')}</ol>
        <figure><img src="${archiveAsset('studies/'+step.image+'.webp')}" alt="${step.cap}" loading="lazy"><figcaption>${step.cap}</figcaption></figure>
        ${i===0?`<div class="gs-rig-legend"><span>● ${t('训练','Train')}</span><span>△ ${t('验证','Validation')}</span><span>□ ${t('留出测试','Held-out test')}</span></div>`:''}
        <p>${step.body}</p></section>`).join('')}
    </section><section class="gs-training-result" aria-label="${t('训练结果回放','Training result playback')}">
      <div class="gs-training-result-head"><h4>${t('结果回放','Result playback')}</h4>${smoke?`<label><span class="visually-hidden">${t('选择烟雾回放','Select smoke replay')}</span><select data-training-clip>
        <option value="smoke-first">${t('首次拟合 · 9 个机位','First fit · 9 views')}</option><option value="smoke-motion">${t('后续实验 · 8 帧运动','Follow-up · 8 moving frames')}</option></select></label>`:''}</div>
      <div class="gs-training-player"><div class="gs-training-plates"><span>${t('Houdini 参考','Houdini reference')}</span><span>${smoke?'gsplat':'LichtFeld · SH3'}</span></div>
        <div class="gs-training-screen"><video playsinline muted loop preload="metadata" aria-label="${sectionTitle}"></video></div>
        <div class="gs-training-transport"><button type="button" data-training-play></button><input type="range" min="0" step="1">
        <output></output><button type="button" data-training-full aria-label="${t('全屏','Fullscreen')}">⛶</button></div></div>
      <button type="button" class="gs-training-zoom" aria-pressed="false">${t('放大高斯结果','Enlarge splat result')}</button>
      <p class="gs-training-caption" data-training-caption></p>
      <p data-training-error role="status" hidden>${t('视频暂时无法播放。','This video could not be played.')} <a data-training-file>${t('打开视频','Open video')} ↗</a></p>
    </section></div></article>`;
}

function gaussianTrainingSection(){
  return `<section id="houdini-training" class="gs-training" data-paper-stop aria-labelledby="gs-training-title">
    <header><h2 id="gs-training-title">${t('Houdini 采集与外部训练','Houdini capture and external training')}</h2>
    <nav aria-label="${t('跳转到训练实验','Jump to training setup')}"><a href="#smoke-training">${t('烟雾','Smoke')} ↓</a><a href="#water-training">${t('水体','Water')} ↓</a></nav></header>
    ${gaussianTrainingStudy('smoke')}${gaussianTrainingStudy('water')}
  </section>`;
}

function wireTrainingReplay(study){
  const state=gsTrainingState[study.dataset.trainingStudy];
  const player=study.querySelector('.gs-training-player'), video=player.querySelector('video');
  const range=player.querySelector('input'), output=player.querySelector('output');
  const play=player.querySelector('[data-training-play]'), full=player.querySelector('[data-training-full]');
  const select=study.querySelector('[data-training-clip]'), error=study.querySelector('[data-training-error]');
  const zoom=study.querySelector('.gs-training-zoom');
  function applyZoom(){
    player.classList.toggle('gs-training-enlarged',state.zoom);
    zoom.setAttribute('aria-pressed',String(state.zoom));
  }
  zoom.onclick=()=>{state.zoom=!state.zoom;applyZoom()};
  applyZoom();
  let pending=null, tick=null;
  function paint(){
    const clip=gsTrainingClips[state.clip];
    const index=Math.min(clip.count-1,Math.floor((pending??video.currentTime)*clip.rate+.0001));
    const stamp=clip.views?clip.views[index]:'F'+(clip.first+index);
    range.value=index;output.textContent=stamp;
    range.setAttribute('aria-valuetext',clip.views?t('机位 ','Camera ')+stamp:t('源帧 ','Source frame ')+(clip.first+index));
    play.textContent=video.paused?'▶':'Ⅱ';
    play.setAttribute('aria-label',video.paused?t('播放','Play'):t('暂停','Pause'));
  }
  function animate(){paint();tick=video.paused?null:requestAnimationFrame(animate)}
  function halt(){cancelAnimationFrame(tick);tick=null;paint()}
  function seek(time){
    if(video.readyState>=1){video.currentTime=time;pending=null}
    else pending=time;
    paint();
  }
  function resume(){video.play().catch(()=>paint())}
  function load(playing){
    const key=state.clip, clip=gsTrainingClips[key], url=archiveAsset('studies/gaussian-training/'+key);
    cancelAnimationFrame(tick);tick=null;
    if(select)select.value=key;
    error.hidden=true;study.querySelector('[data-training-file]').href=url+'.mp4';
    range.max=clip.count-1;
    range.setAttribute('aria-label',clip.views?t('审阅机位','Review camera'):t('回放源帧','Replay source frame'));
    const caption=key==='smoke-first'
      ?t('固定第 1175 帧，依次看 9 个实测机位。左右两边跟着同一台相机换角度，可以停下比较薄烟的边缘。','Frame 1175 stays fixed as the replay cycles through nine recorded views. Both sides use the same camera. Pause to compare the wisps.')
      :key==='smoke-motion'
      ?t('第一段运动实验沿用这套方法，逐帧独立拟合。c00 机位固定，镜头第 1153–1160 帧以每秒两帧慢放，方便检查翻卷是否连续。','My first motion test used the same method to fit each frame independently. Camera c00 stays fixed. Shot frames 1153–1160 play at two frames per second so you can follow the rolling edge.')
      :t('048 验证机位，第 1048–1095 帧以 24 fps 循环，两秒一轮。停在明亮的浪脊上，可以看到高斯保留了哪些反光，哪些细小波纹变柔了。','Validation camera 048, frames 1048–1095 at 24 fps, on a two-second loop. Pause on a bright crest to see which reflections carry over and where the small ripples soften.');
    study.querySelector('[data-training-caption]').textContent=caption;
    video.poster=url+'.webp';video.src=url+'.mp4';video.load();
    seek(state.times[key]??0);
    if(playing)resume();
  }
  video.onloadedmetadata=()=>{if(pending!==null)seek(pending)};
  video.onplay=()=>{cancelAnimationFrame(tick);animate()};
  video.onpause=video.onended=halt;video.onseeked=paint;
  video.onerror=()=>{error.hidden=false;halt()};
  play.onclick=()=>{if(video.paused)resume();else video.pause()};
  video.onclick=play.onclick;
  range.oninput=()=>{video.pause();seek(Number(range.value)/gsTrainingClips[state.clip].rate)};
  if(select)select.onchange=()=>{
    state.times[state.clip]=pending??video.currentTime;
    const playing=!video.paused;
    state.clip=select.value;load(playing);
  };
  full.hidden=!player.requestFullscreen&&!video.webkitEnterFullscreen;
  full.onclick=()=>{
    if(document.fullscreenElement)document.exitFullscreen();
    else if(player.requestFullscreen)player.requestFullscreen().catch(()=>video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen();
  };
  load(state.playing);
  return ()=>{
    state.times[state.clip]=pending??video.currentTime;state.playing=!video.paused&&!video.ended;
    cancelAnimationFrame(tick);
    video.onloadedmetadata=video.onpause=video.onended=video.onplay=video.onseeked=video.onerror=null;
    video.pause();
  };
}
