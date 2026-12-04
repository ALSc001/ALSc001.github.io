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
    takeaway:t('高斯保留了烟团轮廓，薄烟边缘变软','Splats retain the plume silhouette and soften its wisps'),
    decision:t('这次测试里，高斯用更少的 GPU 时间保住了烟团的大轮廓，适合需要移动机位的回放。要重新打光，我会保留 VDB 的密度场；机位和光照都固定时，对应机位的 PNG 最接近 Karma。三种表示的光照与画质仍有差异。','For this pilot, splats kept the plume silhouette at a lower GPU cost than VDB, making them a useful option for a moving camera. I would keep the VDB density field for relighting or use the camera-specific PNG for a locked shot. The three routes differ in lighting and image quality.'),
    stamp:t('团队 32 帧实验 · c00 · F1016','Team 32-frame pilot · c00 · F1016'),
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
    stamp:t('团队 48 帧水体回放 · 048 · F1071','Team 48-frame water replay · 048 · F1071'),
    reference:t('Houdini 水面参考','Houdini surface reference'),settingLabel:t('GPU 统计量','GPU statistic'),
    settings:[t('中位数','Median'),'P95'], statistic:t('GPU 帧耗时','GPU frame time'), scale:2,
    qualityScope:t('画面均为机位 048 的第 1071 帧，使用相同裁切。可以沿着同一道浪脊，比较细小反光的形状。','All images use the same crop at frame 1071 from camera 048. Follow one crest to compare the shape of its narrow highlights.'),
    timingScope:t('画面采用新版高清采集。这里的计时来自早期 640 × 640 基准，每条路线独立运行四轮，共 1,536 个样本。高清版尚未重新计时。','The plates use the new HD captures. These timings come from the earlier 640 × 640 benchmark, with four runs and 1,536 samples per route. HD timings are still pending.'),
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
    <header><p>${study.title}</p><h3>${study.takeaway}</h3><p class="gs-verdict-stamp">${study.stamp}</p></header>
    <div class="gs-verdict-body">
      <div><h4>${t('同帧画面对照','Matched-frame comparison')}</h4>
        <div class="gs-verdict-plates">${[['reference',reference],[active.key,active.name]].map(([key,name],i)=>`<figure><img ${i?'data-verdict-image':''} loading="lazy" src="${gaussianConclusionPlate(study,key)}" alt="${name} · ${study.stamp}"><figcaption ${i?'data-verdict-name':''}>${name}</figcaption></figure>`).join('')}</div>

        <p class="gs-verdict-observation" aria-live="polite" data-verdict-observation></p>
        ${medium==='smoke'?'<p class="gs-verdict-stamp" data-verdict-metrics></p>':''}
      </div>
      <div><h4>${study.statistic}</h4>
        <div class="gs-verdict-options" role="group" aria-label="${study.settingLabel}">${settings.map((s,i)=>`<button type="button" data-verdict-setting="${i}" aria-pressed="${i===state.setting}">${s}</button>`).join('')}</div>
        <div class="gs-verdict-bars" role="group" aria-label="${t('选择要对照的表示','Choose a representation to compare')}">${study.routes.map(r=>`<button type="button" data-verdict-route="${r.key}"><span>${r.name}</span><span class="gs-verdict-track" aria-hidden="true"><i></i></span><strong></strong></button>`).join('')}</div>
        ${medium==='smoke'?'<p class="gs-verdict-stamp" data-verdict-fps></p>':''}
        <p class="gs-verdict-scope">${t('点选一行可看对应画面。','Select a row to inspect its render.')} ${study.timingScope}</p>
      </div>
    </div>
    <p class="gs-verdict-decision">${study.decision}</p>
    <details><summary>${t('画面与读数来源','Image and measurement notes')}</summary><p>${study.qualityScope}</p>
      <p>${medium==='smoke'
        ?t('烟雾 v005.3 在 c00、c07 各采集 32 帧，计算相对 Karma 的颜色误差。GPU 毫秒来自另行运行的 Unreal CSV Profiler；期末汇报第 26 页列的是同距离下的整帧 FPS。上方第 1175 帧的首次个人拟合是另一次实验。','Smoke v005.3 compares 32 frames from each of c00 and c07 with Karma. GPU milliseconds come from separate Unreal CSV Profiler runs. Slide 26 reports whole-frame FPS at the same distances. My first fit at frame 1175 belongs to a separate experiment.')
        :t('水体数据来自 2026 年 11 月 24 日的 OceanBox 48 帧交付测试。三种表示使用同一个 640 × 640 视口。画质观察对应机位 048 的同帧裁切；耗时统计覆盖整段序列。','The water figures come from the 24 November 2026 OceanBox 48-frame benchmark. All three routes used a 640 × 640 viewport. The visual comparison uses a matched crop from camera 048; timings cover the sequence.')}</p>
      <a class="gs-source-link" href="${medium==='smoke'?finalGaussianDeck:archiveAsset('gaussian/conclusions/water-performance.csv')}"${medium==='smoke'?' target="_blank" rel="noopener"':' download'}>${medium==='smoke'?t('查阅期末汇报 · 第 24–29 页','Read the final presentation · pp. 24–29'):t('下载三种水体表示的原始汇总表 · CSV','Download the original three-route water summary · CSV')} ↗</a></details>
  </article>`;
}

const finalGaussianDeck='https://docs.google.com/presentation/d/1VrSQOPJBPIk2uk6yGwzAJp8-NfykC_OC3NlM7u9AEfY/view';

function gaussianConclusions(){
  return `<section class="gs-conclusions" id="gaussian-conclusions" data-paper-stop aria-labelledby="gs-conclusions-title">
    <h2 id="gs-conclusions-title">${t('结论 · 画质与 GPU 耗时','Conclusions · Image quality and GPU time')}</h2>
    <p class="gs-verdict-method">${t('我们沿用团队成员 Wesley 在期末汇报里的评估方法，先锁定机位和源帧看画质，再单独跑每种表示，测量每帧的开销。两组实验都在 Unreal 5.5.4 和 RTX 4080 SUPER 上完成，各组内比较。','Following teammate Wesley’s evaluation method from the final presentation, we compare images at a fixed camera and source frame, then profile each representation in a separate run. Both studies used Unreal 5.5.4 and an RTX 4080 SUPER. Each comparison is within its own study.')}</p>
    <details><summary>${t('Wesley 怎样评估画质与性能？','How did Wesley evaluate quality and performance?')}</summary>
      <p><a class="gs-source-link" href="${finalGaussianDeck}" target="_blank" rel="noopener">${t('团队期末汇报 · 2026 年 11 月 19 日更新','Team final presentation · updated 19 November 2026')} ↗</a></p>
      <p>${t('期末汇报第 28 页把画质分成三类：像素差多少、结构像不像、人眼看着像不像。这里用烟雾前景的颜色平均误差（MAE）衡量颜色偏差，再用同帧画面检查薄烟、浪脊和反光。','Slide 28 of the final presentation distinguishes pixel error, image structure and perceived quality. Here the measured smoke foreground MAE quantifies colour differences. The matched images show where wisps, crests and highlights change.')}</p>
      <p>${t('第 29 页区分整帧时间和 GPU 时间。FPS 表示整个应用每秒完成的帧数，GPU 毫秒只计图形处理器的工作。本页水体的中位数和 P95 取自后续独立测试。','Slide 29 separates total frame time from GPU time. FPS counts frames completed by the whole application. GPU milliseconds measure work on the graphics processor. The water median and P95 shown here come from the later, independent benchmark.')}</p></details>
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
      if(active.mae)article.querySelector('[data-verdict-metrics]').textContent=t('64 张图的前景 RGB MAE · ','Foreground RGB MAE across 64 images · ')+active.mae;
      if(active.fps)article.querySelector('[data-verdict-fps]').textContent=active.name+' · '+study.settings[state.setting]+' · '+t('整帧平均 ','Whole-frame mean ')+active.fps[state.setting].toFixed(1)+' FPS';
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
