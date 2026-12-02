// Smoke uses three separate profiling runs at each camera stop. Water uses
// GPU percentiles over four runs, shared with the frame-by-frame viewer.
const gsConclusionSelection = {
  smoke: {route:'splats', setting:0},
  water: {route:'splats', setting:0}
};

function gaussianConclusionStudy(smoke){
  const splats=t('高斯','Splats'), billboard=t('PNG 贴片','PNG billboard');
  if(smoke)return {
    medium:'smoke', title:t('烟雾','Smoke'),
    takeaway:t('保住烟团的体积感，代价是薄烟变软','The plume keeps its volume, but the wisps soften'),
    decision:t('要绕着烟团移动相机，又要留出实时渲染预算，我会用高斯。镜头需要重新打光时，VDB 仍然保留了烟雾密度。机位和光照都锁定时，PNG 最接近原渲染。','I would use splats for a moving camera on a tight GPU budget. For a shot that needs new lighting, VDB retains the smoke density. With a locked camera and lighting, the PNG comes closest to the original render.'),
    stamp:t('机位 c00 · 实验帧 1016','Camera c00 · test frame 1016'),
    reference:t('Karma 体积参考','Karma volume reference'), settingLabel:t('测量距离','Benchmark distance'),
    settings:['40 m','80 m','120 m'], statistic:t('GPU 平均耗时','Mean GPU time'), scale:100,
    qualityScope:t('画面取自 32 帧对照实验。前景 RGB 平均绝对误差（MAE）取两个机位共 64 张图的均值，在线性 ACEScg 中与 Karma 比较。越小越接近参考。','Images are from the 32-frame study. Foreground RGB mean absolute error (MAE) is averaged over 64 images from two cameras, measured against Karma in linear ACEScg. Smaller is closer.'),
    timingScope:t('960 × 540 · 每条路线独立运行三轮。距离选择只改变计时读数，画质对照始终用同一帧。','960 × 540 · Three independent runs per route. Distance changes the timing readout. The image comparison stays on the same frame.'),
    routes:[
      {key:'volume',name:t('VDB 体积','VDB volume'),times:[95.907,94.819,95.642],fps:[10.3,10.4,10.3],mae:'0.047918',
       observation:t('看烟团内部的亮暗层次。Unreal 重新照亮密度场，内部阴影与 Karma 有差别，颜色误差也包含这部分光照差异。','Look inside the plume. Unreal relights the density field, which changes the interior shadows. Its colour error includes that lighting difference.')},
      {key:'splats',name:splats,times:[1.317,1.245,1.203],fps:[170.2,172.9,169.8],mae:'0.013234',
       observation:t('跟着烟团上缘看，主体翻卷还在，最细的烟丝变软。高斯保留了训练视图里的明暗。','Follow the top edge. The large curls remain visible, while the finest wisps soften. The splats retain shading from the training views.')},
      {key:'png',name:billboard,times:[0.967,0.989,0.982],fps:[215.1,209.8,212.4],mae:'0.000688',
       observation:t('这张贴片直接来自这个机位的 Karma 渲染，连薄烟的明暗也很接近。相机绕开时，需要另一套对应机位的贴图。','This billboard comes from the Karma render for this camera, down to the shading in the wisps. Moving around the plume calls for another camera-specific image sequence.')}
    ]
  };
  return {
    medium:'water', title:t('水体','Water'),
    takeaway:t('这段水面回放里，网格比高斯更省时','In this water shot, the mesh costs less than splats'),
    decision:t('这段两秒的回放里，网格耗时更低，也能随场景光照产生新的反光。高斯保留了浪形，但细反光变软。固定机位、固定光照的镜头可以用 PNG，三条路线中它耗时最低。','For this two-second shot, the mesh costs less than splats and can respond to new scene lighting. Splats keep the wave shape, but narrow highlights soften. For a locked camera and lighting, the PNG has the lowest GPU cost of the three.'),
    stamp:t('机位 048 · 源帧 1071','Camera 048 · source frame 1071'),
    reference:t('Houdini 水面参考','Houdini surface reference'),settingLabel:t('GPU 统计量','GPU statistic'),
    settings:[t('中位数','Median'),'P95'], statistic:t('GPU 帧耗时','GPU frame time'), scale:2,
    qualityScope:t('画面均为机位 048 的第 1071 帧，使用相同裁切。可以沿着同一道浪脊，比较细小反光的形状。','All images use the same crop at frame 1071 from camera 048. Follow one crest to compare the shape of its narrow highlights.'),
    timingScope:t('640 × 640 · 每条路线独立运行四轮，共 1,536 个样本。中位数给出典型耗时，P95 表示 95% 的样本耗时在该值及以下。','640 × 640 · Four separate runs per route, 1,536 samples per route. The median describes a typical frame. At P95, 95% of samples took that long or less.'),
    routes:[
      {key:'mesh',name:t('水面网格','Water mesh'),times:gsTimings.ref,
       observation:t('看靠近左侧的亮纹。网格保留了浪面几何，亮纹在 Unreal 的灯光下变得更亮、更宽。','Look at the bright streaks on the left. The mesh retains the surface geometry, and Unreal lighting makes the highlights brighter and broader.')},
      {key:'splats',name:splats,times:gsTimings.gs,
       observation:t('沿浪脊对照两图。大起伏仍可辨认，参考图里几道窄反光在高斯回放里变宽、变淡。','Trace the crest across the two images. The broad wave remains legible, but several thin reflections in the reference become wider and fainter in the splat render.')},
      {key:'png',name:billboard,times:gsTimings.png,
       observation:t('细亮纹的位置跟着参考走。这些反光已经烘焙进相机 048 的贴图，换光或绕到另一侧时需要新的画面。','The thin highlights stay aligned with the reference. Those reflections are baked into the texture for camera 048. Moving the light or looking from the other side calls for a new image.')}
    ]
  };
}

function gaussianConclusionPlate(study,route){
  return archiveAsset('gaussian/conclusions/'+study.medium+'-'+route+'.webp');
}

function gaussianConclusionArticle(study){
  const {medium,settings,reference}=study;
  const state=gsConclusionSelection[medium], active=study.routes.find(r=>r.key===state.route);
  return `<article class="gs-verdict" id="gs-${medium}-verdict" data-verdict="${medium}">
    <header><p>${study.title}</p><h3>${study.takeaway}</h3></header>
    <div class="gs-verdict-body">
      <div><h4>${t('同帧画面对照','Matched-frame comparison')}</h4>
        <div class="gs-verdict-plates">${[['reference',reference],[active.key,active.name]].map(([key,name],i)=>`<figure><img ${i?'data-verdict-image':''} loading="lazy" src="${gaussianConclusionPlate(study,key)}" alt="${name} · ${study.stamp}"><figcaption ${i?'data-verdict-name':''}>${name}</figcaption></figure>`).join('')}</div>
        <p class="gs-verdict-stamp">${study.stamp}</p>
        <p class="gs-verdict-observation" aria-live="polite" data-verdict-observation></p>
        ${medium==='smoke'?'<p class="gs-verdict-stamp" data-verdict-metrics></p>':''}
      </div>
      <div><h4>${study.statistic}</h4>
        <div class="gs-verdict-options" role="group" aria-label="${study.settingLabel}">${settings.map((s,i)=>`<button type="button" data-verdict-setting="${i}" aria-pressed="${i===state.setting}">${s}</button>`).join('')}</div>
        <div class="gs-verdict-bars" role="group" aria-label="${t('选择要对照的表示','Choose a representation to compare')}">${study.routes.map(r=>`<button type="button" data-verdict-route="${r.key}"><span>${r.name}</span><span class="gs-verdict-track" aria-hidden="true"><i></i></span><strong></strong></button>`).join('')}</div>
        <p class="gs-verdict-scope">${t('点选一行可看对应画面。','Select a row to inspect its render.')} ${study.timingScope}</p>
      </div>
    </div>
    <p class="gs-verdict-decision">${study.decision}</p>
    <details><summary>${t('画面与读数来源','Image and measurement notes')}</summary><p>${study.qualityScope}</p><p>${medium==='smoke'?t('画面与 MAE 来自烟雾同机位对照记录；耗时来自另行采集的 Unreal GPU 记录。期末汇报第 26 页列出的是相同距离下的整帧 FPS。','Images and MAE come from the matched-camera smoke study. GPU time comes from separate Unreal profiling runs. Slide 26 of the final presentation gives whole-frame FPS at the same distances.'):t('画面来自水体 48 帧交付序列及 Unreal 同帧采集。耗时来自网格、高斯和 PNG 三路线的独立性能记录。','Images come from the 48-frame water sequence and matched Unreal captures. Timings come from the separate mesh, splat and PNG performance runs.')}</p></details>
  </article>`;
}

function gaussianConclusions(){
  return `<section class="gs-conclusions" id="gaussian-conclusions" data-paper-stop aria-labelledby="gs-conclusions-title">
    <h2 id="gs-conclusions-title">${t('结论 · 画质与 GPU 耗时','Conclusions · Image quality and GPU time')}</h2>
    <p class="gs-verdict-method">${t('我们沿用团队成员 Wesley 在期末汇报里的评估方法，先锁定机位和源帧看画质，再单独跑每种表示，测量每帧的开销。两组实验都在 Unreal 5.5.4 和 RTX 4080 SUPER 上完成，各组内比较。','Following teammate Wesley’s evaluation method from the final presentation, we compare images at a fixed camera and source frame, then profile each representation in a separate run. Both studies used Unreal 5.5.4 and an RTX 4080 SUPER. Each comparison is within its own study.')}</p>
    <details><summary>${t('Wesley 怎样评估画质与性能？','How did Wesley evaluate quality and performance?')}</summary>
      <p>${t('期末汇报第 28 页把画质分成三类：像素差多少、结构像不像、人眼看着像不像。这里用烟雾前景的颜色平均误差（MAE）衡量颜色偏差，再用同帧画面检查薄烟、浪脊和反光。','Slide 28 of the final presentation distinguishes pixel error, image structure and perceived quality. Here the measured smoke foreground MAE quantifies colour differences. The matched images show where wisps, crests and highlights change.')}</p>
      <p>${t('第 29 页区分整帧时间和 GPU 时间。FPS 表示整个应用每秒完成的帧数，GPU 毫秒只计图形处理器的工作。水体同时报告典型帧和较慢帧。','Slide 29 separates total frame time from GPU time. FPS counts frames completed by the whole application. GPU milliseconds measure work on the graphics processor. The water study reports both typical and slower frames.')}</p></details>
    ${[true,false].map(smoke=>gaussianConclusionArticle(gaussianConclusionStudy(smoke))).join('')}
  </section>`;
}

function wireGaussianConclusions(section){
  for(const article of section.querySelectorAll('[data-verdict]')){
    const study=gaussianConclusionStudy(article.dataset.verdict==='smoke');
    const state=gsConclusionSelection[study.medium];
    function paint(){
      const active=study.routes.find(r=>r.key===state.route);
      const image=article.querySelector('[data-verdict-image]');
      const src=gaussianConclusionPlate(study,state.route);
      if(image.getAttribute('src')!==src)image.src=src;
      image.alt=active.name+' · '+study.stamp;
      article.querySelector('[data-verdict-name]').textContent=active.name;
      article.querySelector('[data-verdict-observation]').textContent=active.observation;
      if(active.mae)article.querySelector('[data-verdict-metrics]').textContent=t('前景 RGB MAE ','Foreground RGB MAE ')+active.mae+' · '+study.settings[state.setting]+' · '+t('整帧 ','Whole frame ')+active.fps[state.setting].toFixed(1)+' FPS';
      for(const b of article.querySelectorAll('[data-verdict-setting]'))b.setAttribute('aria-pressed',String(Number(b.dataset.verdictSetting)===state.setting));
      for(const b of article.querySelectorAll('[data-verdict-route]')){
        const r=study.routes.find(r=>r.key===b.dataset.verdictRoute),ms=Number(r.times[state.setting]);
        b.setAttribute('aria-pressed',String(r.key===state.route));
        b.querySelector('strong').textContent=ms.toFixed(3)+' ms';
        b.querySelector('i').style.width=(100*ms/study.scale)+'%';
      }
    }
    article.addEventListener('click',event=>{
      const b=event.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-verdict-setting'))state.setting=Number(b.dataset.verdictSetting);
      else if(b.hasAttribute('data-verdict-route'))state.route=b.dataset.verdictRoute;
      else return;
      paint();
    });
    paint();
  }
}
