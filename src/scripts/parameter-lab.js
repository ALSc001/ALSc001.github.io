const labNames = { ocean: ['海洋', 'Ocean'], milk: ['牛奶', 'Milk'] };
const labPages = { ocean: 'labOcean', milk: 'labMilk' };
const labName = medium => t(...labNames[medium]);
const labAsset = file => archiveAsset('parameter-lab/' + file);

function parameterLabHub() {
  const cards = [
    ['ocean', 'parameter-lab/ocean-v005-reference.webp', t('从海面运动估计振幅、风速和风向，再用同一帧检验五组回放。','Estimate amplitude, wind speed and direction from moving water, then compare five replays at the same instant.')],
    ['milk', 'parameter-lab/milk-panel.webp', t('从 A 机估计喷口偏移，再用独立的 D 机检查奶流落在杯沿的哪里。','Estimate nozzle offset from camera A, then use camera D to check where the stream meets the rim.')]
  ];
  const stages = [
    [t('现阶段','Now'),t('推荐参数，由人验证','Suggest settings for review'),t('我把模型给出的候选参数放回 Houdini。艺术家对照回放和参考，决定保留哪一组。','I bring the model’s estimates back into Houdini. The artist compares the replay with the reference and decides which settings to keep.')],
    [t('下一步','Next'),t('根据反馈提出修改','Turn feedback into an edit'),t('我想让艺术家或视效指导直接说出「波峰再低一点」，由工具建议先改哪个参数，再交给艺术家试。','I want an artist or supervisor to be able to say “lower the crests a little” and get a specific parameter change to try.')],
    [t('远期目标','Longer term'),t('围绕参考反复调参','Refine against the reference'),t('目标是让工具对照参考视频，自行调整参数、运行模拟并检查回放，直到运动更接近目标。','The goal is for the tool to adjust settings, run a simulation and compare its motion with the reference video over successive trials.')]
  ];
  return toolLayout([
    ['lab-overview',t('工具简介','Overview')],['lab-experiments',t('选择实验','Experiments')],['lab-stages',t('开发计划','Development plan')],['panel-demo',t('面板演示','Panel demo')]
  ],`<header class="case-head ocean-head lab-hub-head" id="lab-overview"><h1 translate="no">Fluid Parameter Lab</h1><p>${t('看一段流体运动，能推回哪些模拟参数？在这项在研论文里，我们从海浪的起伏估计振幅、风速和风向，也从牛奶倾倒的画面估计喷口的位置。','Which simulation settings can we recover by watching a fluid move? In our ongoing study, we estimate amplitude, wind speed and direction from waves, and the nozzle position from a milk pour.')}</p>
    <p>${t('我为这项研究开发了 Houdini 插件。做特效镜头时，艺术家可以从一段参考视频出发，试用模型推荐的参数，把模拟回放和参考放在同一帧检查。','I built this Houdini plug-in for the study. An effects artist can start with reference footage, try the suggested settings, and check the simulated motion against the same frame in the reference.')}</p>
    <a class="case-next" href="${routes('research',edition,'inverse')}">${t('阅读流体参数反演研究','Read the fluid parameter inference study')} →</a></header>
    <nav id="lab-experiments" class="lab-options" aria-label="${t('选择材料与实验','Choose a material and experiment')}">${cards.map(([key,image,description])=>
      `<a href="${routes(labPages[key])}"><img src="${archiveAsset(image)}" alt="" width="640" height="350"><h2>${labName(key)} <span aria-hidden="true">→</span></h2><p>${description}</p></a>`).join('')}</nav>
    <section id="lab-stages" class="lab-stages"><h2>${t('从推荐参数到自动调参','From suggested settings to automatic refinement')}</h2>
    <ol>${stages.map(([when,title,body])=>`<li><small>${when}</small><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol></section>${panelFilm('panel-demo')}`);
}

function milkPart(part) {
  const titles = {
    gallery:['喷口位置怎样改变落点？','Where does the stream land?'],
    case:['跟做一次喷口位置反演','Work through a nozzle estimate'],
    field:['实拍视频 · 准备接入','Filmed pours · planned integration']
  };
  const intro = {
    case:['以留出案例 p10 为例，从 A 机读出喷口位置，再用独立 D 机检验这次判断。','Follow held-out case p10 from an estimate in camera A to a separate check in camera D.'],
    field:['Studio B 的实拍方案已完成设计。下面是计划中的拍摄顺序，以及用于检查片段的本机预览。','The Studio B capture plan is ready. Explore the planned takes and inspect your own footage below.']
  };
  return `<section class="p05-workflow ${part==='case'?'ocean-steps-entry':'milk-section'}" id="milk-${part}"><h2>${t(...titles[part])}</h2>${intro[part]?`<p>${t(...intro[part])}</p>`:''}
    <milk-lab-part data-part="${part}" data-base="${labAsset('milk-case/')}" lang="${lang}"></milk-lab-part></section>`;
}
function parameterBranch(medium) {
  const ocean=medium==='ocean', other=ocean?'milk':'ocean';
  const question=ocean?t('从海浪视频反推海况','Inferring sea state from waves'):t('从倾倒视频定位喷口','Locating a nozzle from a pour');
  const intro=ocean?t('这项研究把海面视频转换为可编辑的 Houdini 参数。模型估计振幅、风速与风向，艺术家可以逐帧检查重放是否保留了参考波形。','This study turns a moving sea surface into editable Houdini settings. The model estimates amplitude, wind speed and direction. An artist can inspect the replay frame by frame against the reference.'):
    t('牛奶实验（Studio B）固定杯子形状、倾角和流速，只用一台相机的视频，估计喷口偏离杯沿中心多少。把估计值写回 Houdini 重新模拟，再用另一台相机检查奶流落在哪里。','The milk study (Studio B) fixes the glass, tilt and flow rate, and estimates from a single camera how far the nozzle sits from the center of the rim. The estimate goes back into Houdini for a new simulation, and a second camera checks where the stream lands.');
  const progress=ocean?t('现在可以把模型推荐的海浪参数放回 Houdini，逐帧对照参考与回放，再用整段误差检查这组参数是否值得保留。','I can now replay the suggested wave settings in Houdini, compare individual crests at the same frame, and check the error over the full clip before keeping a candidate.'):
    t('当前版本（v005）基于十次独立的 FLIP 模拟：六次训练、两次验证、两次完全留出不用。在两次留出的模拟上，喷口位置平均只差 0.0330 mm。其中 p10 已重新模拟，并从另一台相机（D 机）检查过；真实拍摄的倾倒还没有测试。','The current version (v005) is built on ten independent FLIP simulations: six for training, two for validation and two held out entirely. On the two held-out simulations, the nozzle position was off by 0.0330 mm on average. One of them, p10, was re-simulated and checked from a second camera (D); filmed pours have not been tested yet.');
  const chapters=[
    ['lab-overview',t('实验简介','Overview')],
    ['lab-progress',t('研究进度','Research progress')],
    ocean?['ocean-data',t('海浪参数对照','Wave settings')]:['milk-gallery',t('喷口位置对照','Nozzle positions')],
    [ocean?'native-walkthrough':'milk-workflow',t('面板导览','Panel tour')],
    [ocean?'p05-flow':'milk-case',t('八步案例','Guided case')]
  ];
  if(!ocean)chapters.push(['milk-field',t('实拍准备','Filmed pours')]);
  return `<nav class="lab-breadcrumb"><a href="${routes('tools')}">← Fluid Parameter Lab</a><a href="${routes(labPages[other])}">${labName(other)} →</a></nav>`+toolLayout(chapters,
    `<header id="lab-overview" class="case-head ocean-head lab-head"><h1>${labName(medium)}</h1><h2>${question}</h2><p>${intro}</p></header>
    <section id="lab-progress" class="lab-status"><div><h2>${t('所属研究','Research')}</h2><p>${t('海洋与牛奶参数反演','Ocean and milk parameter inference')}</p><a href="${routes('research',edition,'inverse')+(ocean?'#inverse-replay':'#milk-study')}">${t('查看在研论文与实验','Read the research and experiments')} →</a>${ocean?'':`<a href="${archiveAsset('studies/artist-study.pdf')}" target="_blank" rel="noopener">${t('艺术家调参与 Studio B 实验设计 · 英文 PDF','Artist tuning and Studio B study design · English PDF')} ↗</a>`}</div>
    <div><h2>${t('目前进度','Current progress')}</h2><p>${progress}</p></div></section>
    ${ocean?oceanSweepGallery():milkPart('gallery')}
    ${parameterGuide(medium)}
    ${ocean?`<section id="p05-flow" class="p05-workflow ocean-steps-entry"><h2>${t('跟做一次海浪参数反演','Work through a sea-state estimate')}</h2><p>${t('用 P05 的参考海面回答一个问题：哪组 Houdini 参数值得保留？从载入样本开始，比较同一处波峰，最后把你的判断存成一份案例记录。','Which Houdini settings would you keep for P05? Load the reference, compare a crest at the same instant, and save your choice with the measurements that support it.')}</p><p05-case-flow lang="${lang}" data-base="${archiveAsset('')}" data-records='${JSON.stringify(records)}' data-spectrum='${JSON.stringify(inverseSpectrum)}'><a data-fixed-view href="${routes('home')}#p05-replay">${t('查看 P05 配对回放','Open the P05 replay viewer')} →</a></p05-case-flow></section>`:''}
    ${ocean?'':milkPart('case')+milkPart('field')}
    <nav class="case-path-links"><a ${ocean?'':'class="case-next"'} href="${routes(labPages[other])}">${labName(other)} →</a>${ocean?`<a data-fixed-view href="${routes('home')}#p05-replay">${t('自由对照回放','Explore replays')} →</a><a class="case-next" data-fixed-shot href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">Sci-Fi Gun · 00:29 →</a>`:''}<a href="${routes('cv')}">CV →</a></nav>`);
}

function guideFigure(medium, step) {
  if(medium==='milk'){
    if(step===2) return `<div class="lab-rims">${[t('居中基线','Centered'),t('模型回放','Predicted'),t('参考','Reference')].map((label,i)=>`<figure><img src="${labAsset('milk-rim-'+i+'.webp')}" alt=""><figcaption>${label}</figcaption></figure>`).join('')}</div><small>${t('D 机 · F1017 · 杯沿局部','Camera D · F1017 · rim detail')}</small>`;
    if(step===0) return `<figure><img src="${archiveAsset('studies/milk-rig.webp')}" alt="${t('相机、杯子与喷口的实验布置','Experimental camera, glass and nozzle layout')}"><figcaption>${t('A 机用于估计，D 机留给验证。','A supplies the estimate. D checks the replay.')}</figcaption></figure>`;
    return `<div class="lab-reading"><span>${t('p10 · 喷口水平偏移','p10 · horizontal offset')}</span><strong>+4.1158 mm</strong><small>${t('已知位置 +4.1000 mm · 5/5 个有效时刻','Known offset +4.1000 mm · 5/5 valid samples')}</small></div>`;
  }
  if(step===0) return `<figure class="lab-wave-pair">${['reference','candidate-1'].map((sheet,i)=>`<div><div class="p05-map"><img data-guide-sheet="${sheet}" alt="" draggable="false"><span class="p05-map-state" hidden></span></div><small>${i?'C1':t('参考','Reference')}</small></div>`).join('')}<figcaption>${t('F1193 · 配对高度图，共用色标。','F1193 · paired height maps on the same scale.')}</figcaption></figure>`;
  if(step===1)return `<table class="lab-settings"><thead><tr><th>${t('设置','Setting')}</th><th>C3</th><th>C5</th></tr></thead><tbody>${[t('振幅','Amplitude'),t('风速','Wind speed'),t('风向','Direction')].map((label,i)=>`<tr><th>${label}</th><td>${records[2][i].toFixed(i===2?2:3)}${i===2?'°':''}</td><td>${records[4][i].toFixed(i===2?2:3)}${i===2?'°':''}</td></tr>`).join('')}</tbody></table>`;
  const poly=n=>inverseSpectrum[n].map((v,i)=>i+','+(54-50*v/Math.max(...inverseSpectrum[2],...inverseSpectrum[4]))).join(' ');
  return `<figure class="lab-lines"><svg viewBox="0 0 95 56" preserveAspectRatio="none" role="img" aria-label="${t('C3 和 C5 的逐帧频谱误差','Framewise spectral error of C3 and C5')}"><polyline points="${poly(2)}"/><polyline points="${poly(4)}"/></svg><figcaption>${t('96 帧频谱误差 · 蓝色 C3，虚线 C5','Spectral error over 96 frames · blue C3, dashed C5')}</figcaption></figure>`;
}

function panelSteps(tour){
  // The ocean excerpt starts at 00:11 in the v005 master. The full tour uses master time.
  const media = tour === 'ocean' ? ['ocean'] : Object.keys(labChapters);
  return media.flatMap(medium => labChapters[medium].map((step,index) => ({
    ...step, medium, index, time: tour === 'ocean' ? Math.max(0, step.time - 11) : step.time
  })));
}
function parameterGuide(medium) {
  const ocean=medium==='ocean', steps=panelSteps(medium);
  const film=ocean?panelFilmPath+'-ocean':panelFilmPath;
  const panel=ocean?labAsset(steps[0].still):labAsset('milk-panel.webp');
  return `<section class="lab-demo" id="${ocean?'native-walkthrough':'milk-workflow'}" data-lab-guide="${medium}"><h2>${t('面板导览','Panel walkthrough')}</h2><p class="lab-version">${ocean?t('v005 · 海洋实录 · 1:44 · 英文配音，可选中英文字幕','v005 · Ocean walkthrough · 1:44 · English narration with Chinese and English captions'):t('v005 · 海洋与牛奶 · 3 分钟 · 英文配音','v005 · Ocean and milk · 3 minutes · English narration')}</p><div class="lab-guide-grid"><div>
    <video controls playsinline preload="metadata" data-playback-key="houdini-${ocean?'native':'milk'}" aria-label="${labName(medium)+' · '+t('面板演示','panel walkthrough')}" poster="${ocean?panel:archiveAsset(panelFilmPath+'-milk.webp')}" src="${archiveAsset(film+'.mp4')}">${panelTracks(film)}</video>
    <details class="lab-panel-image"><summary>${t('查看原生面板','Inspect the native panel')}</summary><img loading="lazy" src="${panel}" alt="${labName(medium)+' · Houdini'}"><a href="${panel}" target="_blank" rel="noopener">${t('查看全尺寸面板','Open full-size panel')} ↗</a></details></div>
    <aside><div class="lab-chapters" role="group" aria-label="${t('选择演示步骤','Choose walkthrough step')}">${steps.map((s,i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===0}">${ocean?`<small>${guideClock(s.time)}</small> `:''}${t(...s.name)}</button>`).join('')}</div>
    ${steps.map((s,i)=>`<div data-phase-content="${i}" ${i?'hidden':''}><div class="lab-diagram">${guideFigure(s.medium,s.index)}</div><p>${t(...s.text)}</p></div>`).join('')}
    <label class="lab-audio">${t('听本步讲解','Listen to this step')}<audio controls preload="none" aria-label="${t('本步骤语音讲解','Step narration')}"></audio></label></aside></div></section>`;
}

function wireParameterGuide() {
  const section=root.querySelector('[data-lab-guide]');
  const medium=section.dataset.labGuide,steps=panelSteps(medium),video=section.querySelector('video'),audio=section.querySelector('audio');
  const buttons=[...section.querySelectorAll('[data-phase]')],panels=section.querySelectorAll('[data-phase-content]');
  const still=section.querySelector('.lab-panel-image img'), fullSize=section.querySelector('.lab-panel-image a');
  let active=-1;
  function show(i){
    if(active===i)return;
    active=i;
    buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));panels[j].hidden=i!==j});
    if(medium==='ocean'){
      const step=steps[i];
      still.src=labAsset(step.still);
      still.alt=labName(medium)+' · Houdini · '+t(...step.name);
      fullSize.href=still.src;
    }
    audio.pause();audio.src=labAsset(steps[i].medium+'-'+lang+'-'+steps[i].index+'.mp3');
  }
  const sync=()=>show(Math.max(0,steps.findLastIndex(s=>video.currentTime+.03>=s.time)));
  const hear=()=>video.pause(),watch=()=>audio.pause();
  for(const [i,button] of buttons.entries())button.onclick=()=>{video.currentTime=steps[i].time;show(i)};
  const planes=[...section.querySelectorAll('[data-guide-sheet]')];
  planes.forEach(img=>loadP05Plane(img,img.dataset.guideSheet));
  positionP05Maps(planes,48,false);
  video.addEventListener('timeupdate',sync);video.addEventListener('seeked',sync);
  video.addEventListener('play',watch);audio.addEventListener('play',hear);
  if(medium==='milk'&&caseVideoPlayback?.src!==video.dataset.playbackKey)video.currentTime=milkPanelStart;
  const stopVideo=wireCaseVideo(video);
  sync();
  return ()=>{audio.pause();video.removeEventListener('timeupdate',sync);video.removeEventListener('seeked',sync);video.removeEventListener('play',watch);audio.removeEventListener('play',hear);stopVideo()};
}
