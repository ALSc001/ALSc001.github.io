'use strict';

let inverseComparison=4;
// One-based coordinates in the published 96 × 48 replay images.
const inverseProbe={column:31,row:25};
const inverseCardState={index:48,difference:false};

function inverseCard(){
  const map=(plane,label)=>`<figure><figcaption data-wave-label="${plane}">${label}</figcaption><div class="p05-map"><img data-p05-plane="${plane}" loading="lazy" draggable="false" alt=""><span class="p05-map-state" hidden></span></div></figure>`;
  return `<section class="wave-card-lab" data-tile-interactive aria-label="${t('海浪反演实验','Wave inversion experiment')}">
    <div class="wave-runs" role="group" aria-label="${t('选择候选参数 · 频谱误差越低越接近参考','Choose a candidate · lower spectral error is closer to the reference')}">
      <p class="card-try">${t('选一组候选看回放。下方是 96 帧平均频谱误差，越低越接近参考。','Pick a candidate to replay. A lower 96-frame mean spectral error is closer to the reference.')}</p>
      ${records.map((r,n)=>`<button type="button" data-wave-run="${n}"><strong>${t('候选 ','Run ')}${n+1}</strong><span>${r[3].toFixed(2)}%</span></button>`).join('')}
    </div>
    <div class="wave-maps">${map(0,t('参考水面','Reference surface'))}${map(1,'')}</div>
    <div class="wave-layer"><span data-wave-scale></span><button type="button" data-wave-delta>${t('显示高度差','Show height difference')}</button></div>
    <div class="wave-spectrum"><div><span>${t('本帧频谱误差','Frame spectral error')}</span><strong data-wave-score></strong></div>
      <button type="button" data-wave-peak>${t('跳到误差峰值','Jump to peak error')} <span aria-hidden="true">↗</span></button></div>
    <div class="wave-transport"><button type="button" data-wave-play></button>
      <div class="p05-card-trace"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polygon></polygon><polyline></polyline></svg><i aria-hidden="true"></i>
      <input type="range" min="0" max="95" step="1" id="wave-card-frame" aria-label="${t('拖动误差曲线逐帧查看','Scrub the spectral error curve')}"></div>
      <output for="wave-card-frame"></output></div>
    </section>`;
}

function wireInverseCard(card){
  const find=s=>card.querySelector(s),images=[...card.querySelectorAll('[data-p05-plane]')];
  const runs=[...card.querySelectorAll('[data-wave-run]')],slider=find('#wave-card-frame');
  const delta=find('[data-wave-delta]'),play=find('[data-wave-play]'),trace=find('.p05-card-trace');
  const ceiling=Math.max(...inverseSpectrum.flat());
  let timer=null;
  function frame(){
    const i=inverseCardState.index,number=1097+2*i,stamp=t('帧 ','Frame ')+number;
    positionP05Maps(images,i,inverseCardState.difference);
    slider.value=i;slider.setAttribute('aria-valuetext',t('第 '+number+' 帧','Frame '+number));
    trace.style.setProperty('--cursor',(100*i/95)+'%');
    find('output').textContent=stamp;
    find('[data-wave-score]').textContent=(inverseSpectrum[miniState.inverse][i]/100).toFixed(2)+'%';
  }
  function show(){
    const n=miniState.inverse,diff=inverseCardState.difference;
    runs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
    loadP05Plane(images[0],'reference');loadP05Plane(images[1],'candidate-'+(n+1));
    find('[data-wave-label="1"]').textContent=t('候选 ','Run ')+(n+1)+' · '+(diff?t('候选 − 参考','candidate − reference'):t('候选水面','candidate surface'));
    find('[data-wave-scale]').textContent=diff?t('参考 ±0.30 / 高度差 ±0.10','Reference ±0.30 / difference ±0.10'):t('水面高度 ±0.30','Surface height ±0.30');
    delta.setAttribute('aria-pressed',String(diff));
    const points=inverseSpectrum[n].map((v,i)=>(100*i/95).toFixed(2)+','+(30-28*v/ceiling).toFixed(2)).join(' ');
    trace.querySelector('polyline').setAttribute('points',points);
    trace.querySelector('polygon').setAttribute('points','0,32 '+points+' 100,32');frame();
  }
  function playbackLabel(){
    play.textContent=timer===null?'▶':'Ⅱ';
    play.setAttribute('aria-label',timer===null?t('播放海浪回放','Play wave replay'):t('暂停海浪回放','Pause wave replay'));
  }
  function stop(){clearInterval(timer);timer=null;playbackLabel()}
  function pause(){stop();updateAddress()}
  play.onclick=()=>{
    if(timer!==null){pause();return}
    timer=setInterval(()=>{inverseCardState.index=(inverseCardState.index+1)%96;frame()},1000/12);playbackLabel();
  };
  runs.forEach((button,n)=>button.onclick=()=>{stop();miniState.inverse=n;show();updateAddress()});
  delta.onclick=()=>{inverseCardState.difference=!inverseCardState.difference;show();updateAddress()};
  slider.oninput=()=>{stop();inverseCardState.index=Number(slider.value);frame()};
  find('[data-wave-peak]').onclick=()=>{
    stop();const scores=inverseSpectrum[miniState.inverse];
    inverseCardState.index=scores.indexOf(Math.max(...scores));frame();updateAddress();
  };
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&timer!==null)pause()});
  const visibility=()=>{if(document.hidden&&timer!==null)pause()};
  observer.observe(card);document.addEventListener('visibilitychange',visibility);show();playbackLabel();
  return ()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility)};
}

function inverseContents(){
  return paperContents([
    ['inverse-overview',t('研究概览','Study overview')],
    ['wave-study',t('海浪','Ocean waves'),[
      ['wave-generation',t('生成数据与三项参数','Simulations and controls')],
      ['wave-network',t('神经网络流程','Neural network')],
      ['native-walkthrough',t('回到 Houdini','Back in Houdini')],
      ['wave-candidates',t('五组候选','Five candidate settings')],
      ['inverse-replay',t('同帧回放与误差','Replay and error')]]],
    ['milk-study',t('牛奶倾倒','Milk pours'),[
      ['milk-gallery',t('Houdini 生成与参数','Houdini simulations')],
      ['milk-field',t('装置与拍摄计划','Capture setup and plan')],
      ['milk-network',t('喷口位置模型','Nozzle position model')],
      ['milk-workflow',t('插件回放与结果','Plugin replay and results')]]],
    ['future-plan',t('未来计划','Future Plan')],
    ['inverse-materials',t('汇报与资料','Talks and materials')]
  ]);
}

function waveModel(){
  const steps=[
    [t('取样','Sample video'),t('我在 Houdini 里保存每次模拟的三个参数，再从固定机位的 RGB 成片取第 4 到 12 秒的 96 帧。画面大小为 960 × 540，模型读取其中同一块 66 × 16 像素的海面。31 次完整模拟中有 27 次用于训练，另外 4 次用于验证。','I save the three settings for each Houdini simulation and take 96 samples across seconds 4–12 from its rendered RGB clip. The camera stays fixed. The model reads the same 66 × 16 pixel patch in each 960 × 540 frame. I split the 31 complete simulations into 27 training runs and four validation runs.'),'96 RGB'],
    [t('编码单帧','Encode each frame'),t('同一个空间卷积网络逐帧读取这块海面。每张图变成 32 个特征值，96 帧的先后顺序保留下来。这样下一步既能看到波峰当时的外观，也能比较它前后怎样变化。','A shared spatial convolutional network encodes each patch into 32 features. Keeping all 96 sets in order lets the next stage compare how a crest looks from one frame to the next.'),'CNN · 32'],
    [t('读取运动','Read the motion'),t('六层时序卷积网络沿时间轴读取特征。随后对时间特征求均值和标准差，把整段浪的起伏汇总为一份描述。','A six-layer temporal convolutional network reads the ordered features. Their temporal means and standard deviations summarize how the water moves over the clip.'),'TCN × 6'],
    [t('预测三参','Predict controls'),t('最后一层为整段视频输出一组振幅、风速和风向。在四段没参与训练的验证视频上，三项的平均误差分别为 0.118、0.220 和 2.07°；四次风速估计都偏低。','The final layer returns one amplitude, wind speed and wind direction for the clip. On four validation clips held out from training, the mean errors were 0.118, 0.220 and 2.07°; wind speed came out low in all four.'),'A · U · θ'],
    [t('重新模拟','Simulate again'),t('这三个数可以直接填回 Houdini。我固定随机种子和取样时段，重新生成水面与参考逐帧比较。下面用一个有五组候选的插件案例展示这一步。','I put the three values back into Houdini, keep the seed and sampling window fixed, and simulate a fresh surface for frame-by-frame comparison. The plugin case below shows this step with five candidate settings.'),'Houdini']
  ];
  return `<div id="wave-network">${studyPipeline('inverse-pipeline',t('模型怎样从一段视频读出三个数？','How does a clip become three settings?'),steps)}</div>`;
}

function waveCandidateTable(){
  const names=[t('网络基准','Network estimate'),t('三项一起调整','Joint adjustment'),t('三项一起调整','Joint adjustment'),t('仅调振幅','Amplitude only'),t('仅调风速','Wind speed only')];
  const headings=[t('候选','Set'),t('与 C1 相比','Relative to C1'),t('振幅 A','Amplitude A'),t('风速 U','Wind U'),t('风向 θ','Direction θ'),t('频谱误差','Spectral error')];
  return `<section id="wave-candidates" class="paper-overview"><h2>${t('五套设置会生成怎样的浪？','What do the five settings produce?')}</h2>
    <p>${t('C1 是模型直接给出的参数，插件在它附近另留了四组设置：C4 只提高振幅，C5 只提高风速，适合看单个参数的影响。最后一列是频谱误差：把水面拆成大小不同的波，比较每种尺度的波有多强，算出和参考差了百分之几，再对 96 个采样帧取平均。越低越接近参考。','C1 is the model’s own estimate; the plugin keeps four nearby settings for comparison. C4 raises only amplitude and C5 raises only wind speed, so each isolates one change. The last column is spectral error: split the surface into waves of different sizes, compare how strong each size is against the reference, and express the gap as a percentage, averaged over 96 sampled frames. Lower is closer to the reference.')}</p>
    <div class="inv-records"><table><thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${records.map(([a,u,dir,err],i)=>`<tr><th scope="row"><button type="button" data-open-candidate="${i}" aria-label="${t('查看回放 C','Inspect replay C')+(i+1)}">C${i+1} ↓</button></th><td>${names[i]}</td><td>${a.toFixed(3)}</td><td>${u.toFixed(3)}</td><td>${dir.toFixed(2)}°</td><td>${err.toFixed(2)}%</td></tr>`).join('')}</tbody></table></div></section>`;
}

function inverseFuturePlan(){
  const id='future-plan', selected=studyStages.get(id)??0;
  const stages=[
    [t('当前原型','Current prototype'),t('从视频推荐参数','Recommend settings from video'),
      `<p>${t('我先让模型从参考视频给出一组可编辑的 Houdini 参数，再通过回放决定要不要用它。海浪案例可以比较五组设置。牛奶案例从 A 机估计喷口位置，再看 D 机里的奶流有没有落在参考的杯沿位置。','I start with editable Houdini settings estimated from a reference clip, then replay the simulation to decide which settings to keep. The wave case offers five sets to compare. For milk, I estimate the nozzle position from camera A and check where the stream meets the rim in camera D.')}</p>
       <div class="paper-overview-links"><a data-astro-reload href="#wave-candidates">${t('看五组海浪回放','Compare the five wave replays')} ↑</a><a data-astro-reload href="#milk-workflow">${t('看牛奶喷口验证','Watch the milk nozzle check')} ↑</a></div>`],
    [t('下一步','Next experiment'),t('按我的描述修改','Edit from an artist’s note'),
      `<blockquote>${t('“让浪峰再高一点，风向保持现在这样。”','“Raise the crests a little and keep the wind direction as it is.”')}</blockquote>
       <p>${t('我想先在海浪上测试这样的改动。插件会建议调高振幅，保留风向和风速，把准备修改的数值给我看。我确认后再重算，在同一帧检查浪峰有没有升高。','I want to test this kind of edit on waves first. The plugin would propose raising amplitude, hold wind direction and speed fixed, and show me the change before I approve a replay. I could then check the crest against the previous version at the same frame.')}</p>
       <p>${t('我会把它和手动调参放在一起比较，记录达到同一要求各要试几轮。','I’ll compare that workflow with editing the controls by hand and count the attempts needed to satisfy the same note.')}</p>`],
    [t('后续研究','Longer-term research'),t('根据参考迭代','Refine against the reference'),
      `<p>${t('我希望工具看完第一版回放后，能找出它和参考差在哪里，据此提出下一组参数。每一轮都保留用过的设置和对应画面，我可以挑回更合适的版本。','I’d like the tool to inspect its first replay, identify where it differs from the reference, and propose the next settings. Each pass would keep its settings and images together so I could return to an earlier version.')}</p>
       <ol class="plan-loop">${[t('对齐参考与回放','Align reference and replay'),t('量出差异','Measure the difference'),t('调整参数','Adjust settings'),t('重算并复查','Replay and check again')].map(s=>`<li>${s}</li>`).join('')}</ol>
       <p>${t('我会从同一组推荐参数出发，让手动调整和自动迭代各跑相同次数，再比较哪种更接近参考。海浪同时看片段频谱和局部波峰。牛奶用 A 机指导调整，最后用留出的 D 机检验。','Starting from the same recommendation, I’ll give manual and automatic edits the same number of simulation runs and compare how closely each matches the reference. For waves I’ll check both the spectrum and individual crests. For milk, only A would guide the edits. D would stay held out for the final check.')}</p>`]
  ];
  return `<section id="${id}" class="paper-overview inverse-plan" data-study-pipeline="${id}">
    <h2>${t('未来计划','Future Plan')}</h2>
    <p>${t('现在我可以用一段参考视频，在 Houdini 里得到第一版回放。如果浪峰偏低，我希望能直接告诉工具该怎么改。再往后，我想试试工具能不能自己对照参考，找出下一步要调的参数。','I can now turn a reference clip into a first replay in Houdini. If the crests look too low, I’d like to tell the tool how to change them. After that, could it find the next adjustment by looking at the reference itself?')}</p>
    <div class="plan-stages">${stages.map(([status,label,body],i)=>`<button type="button" data-stage="${i}" id="plan-choice-${i}" aria-controls="plan-detail-${i}" aria-pressed="${i===selected}"><small>${status}</small><span>${label}</span></button>
      <div id="plan-detail-${i}" class="chapter-note" role="region" aria-labelledby="plan-choice-${i}" ${i===selected?'':'hidden'}>${body}</div>`).join('')}</div>
    <div class="paper-overview-links"><a href="${archiveAsset('studies/artist-study.pdf')}#page=4" target="_blank" rel="noopener">${t('研究路线原图 · 汇报第 4 页','Original roadmap · presentation slide 4')} ↗</a></div>
  </section>`;
}

function inverseMaterials(){
  const papers=studyPapers([
    ['inverse-zh',t('海浪反演实验报告','Wave inference report'),'中文 · 7 pp.'],
    ['inverse-methods',t('水面频谱的计算与实验','Height spectra and replay experiments'),'中文 · 34 pp.'],
    ['artist-study',t('艺术家调参与 Studio B 拍摄设计','Artist tuning and Studio B capture design'),'EN · 8 pp.']
  ]);
  return `<div id="inverse-materials">${studyReader(t('汇报与研究资料','Presentations and research materials'),[], 'inverse-slides',10,papers)}</div>`;
}

function inverseIntro(){
  return `<header class="case-head ocean-head research-head inv-intro" id="inverse-overview">
    <div class="ocean-status"><span>${t('在研论文','Paper in progress')}</span>${paperResultsLink('inverse-replay')}</div>
    <h1>${t('从海浪与牛奶视频反推 Houdini 参数','Inferring Houdini settings from waves and milk pours')}</h1>
    <p>${t('做流体特效时，我常常手里有一段参考视频，却不知道该从哪个参数调起。我想让模型先看运动，给出一组能在 Houdini 里继续改的数值，再重新模拟，看看能不能找回参考里的那个浪峰，或是牛奶碰到杯沿的那个位置。','When I work from a fluid reference, the motion I want is right there in the footage. Choosing the first simulation setting to change is harder. I’m training models to suggest editable Houdini settings, then running the simulation again to see whether a crest forms in the same place or a stream of milk meets the same spot on a glass.')}</p>
    <div class="paper-contribution"><h2>${t('目前进展','Where the study stands')}</h2>
    <p>${t('海浪已经可以从视频估计三个参数，并逐帧比较五组候选回放。牛奶已在合成镜头中验证喷口位置，现在我正在接入真实牛奶倾倒视频。','For waves, I can estimate three controls and compare five replays frame by frame. For milk, I’ve tested nozzle placement on synthetic pours and am now integrating footage of real pours.')}</p>
    <p>${t('我做了 ','I built ')}<a href="${routes('tools')}">Fluid Parameter Lab</a>${t('，在同一个插件里看参考、挑参数、检查回放。',' to bring reference footage, editable settings and replay checks into one plugin.')}</p></div>
    </header>
    <nav class="inv-branches" aria-label="${t('选择实验','Choose an experiment')}">
      <a data-astro-reload href="#wave-study"><span class="inv-wave-thumb"><img width="160" height="90" alt="" src="${archiveAsset('parameter-lab/sweeps/A.webp')}"></span><span><strong>${t('海浪','Ocean waves')}</strong><small>${t('振幅、风速与风向','Amplitude, wind speed and direction')}</small></span><b aria-hidden="true">↓</b></a>
      <a data-astro-reload href="#milk-study"><img width="160" height="90" alt="" src="${archiveAsset('parameter-lab/milk-case/p04-A.webp')}"><span><strong>${t('牛奶倾倒','Milk pours')}</strong><small>${t('喷口位置与杯沿落点','Nozzle position and rim crossing')}</small></span><b aria-hidden="true">↓</b></a>
    </nav>`;
}

function waveStudy(){
  return `<section id="wave-study" class="paper-overview"><h2>${t('海浪 · 从参考里找回风和浪','Ocean waves · finding the wind in a reference')}</h2>
    <p>${t('对着同一段浪，加大振幅和提高风速都可能让人觉得海面更有力。我先在 Houdini 里每次只改一项，同时保存相机成片和水面高度。这样训练时知道每段浪是怎样生成的，回放时也能检查模型是否把不同的变化混在了一起。','Increasing amplitude and raising wind speed can both make the sea look rougher. I change one control at a time in Houdini and save both the rendered footage and the surface heights. That gives me labels for training and a reference for checking which kinds of change the model can tell apart.')}</p></section>
    <div id="wave-generation">${oceanSweepGallery()}</div>${waveModel()}${parameterGuide('ocean')}${waveCandidateTable()}`;
}

function milkCapture(){
  const phases=[
    [t('到场标定','Set up'),t('锁定杯子、灯光和四台相机。拍标定板、灰卡和同步信号，实测杯沿与喷口。','Lock the glass, lights and four cameras. Film the calibration board, gray card and sync event. Measure the rim and nozzle.'),t('毫米尺度、机位、曝光和共同时间点','Scale in millimeters, camera poses, exposure and a shared time reference')],
    [t('清水试拍','Rehearse with water'),t('喷口先居中，再右移，最后回到同一挡块。每条预装 60 mL，再倒入 80 mL。','Start centered, shift right, then return to the same stop. Start each take with 60 mL in the glass and add 80 mL.'),t('尺测行程、实际倒入量和回零偏差','Measured travel, delivered volume and return-to-zero error')],
    [t('正式倒奶','Film the milk'),t('换原味巴氏全脂牛奶，保持已校准的布置和取景。四机同步记录每次独立倾倒。','Switch to pasteurized whole milk and keep the calibrated framing and rig. Record each independent pour on all four cameras.'),t('每条的位置真值、温度、批次与密度','Measured nozzle position per take, milk temperature, batch and density')],
    [t('回放验证','Evaluate'),t('只用 A 机估计喷口位置，再分别用居中和预测位置重算。用保留的 D 机对齐同一时刻的杯沿。','Estimate position from A alone. Re-simulate both a centered baseline and the estimate, then align each replay with the held-out D view at the rim.'),t('每次倾倒的位置误差和杯沿落点误差','Position error and rim-crossing error for each pour')]
  ];
  return `<section id="milk-field" class="paper-overview milk-capture"><h2>${t('Studio B · 真实牛奶怎么拍','Studio B · filming a real pour')}</h2>
    <p>${t('我准备用同一套杯子和喷口，把在 Houdini 里做过的实验搬到摄影棚。实拍正在准备接入，计划窗口是 2026 年 12 月 9 日至 2027 年 1 月 15 日，具体日期待现场排期确认。','I’m preparing to repeat the Houdini experiment with a physical glass and nozzle in Studio B. The planned capture window is December 9, 2026 through January 15, 2027. The shoot date still depends on studio scheduling.')}</p>
    <div class="milk-rig-plates">${[
      ['rig',t('供液与平移夹具','Supply and translation rig'),t('储液桶供液，夹具固定喷口倾角。平移喷口时，杯子留在同一标记上。','The reservoir feeds a nozzle held at a fixed tilt. The glass stays on its mark as the nozzle moves sideways.')],
      ['floorplan',t('机位俯视图','Camera layout from above'),t('A 正面拍摄，B 检查前后偏移，C 检查杯沿遮挡，D 留作独立验证。','A gives the front view, B checks depth, C checks rim occlusion, and D is reserved for independent evaluation.')]
    ].map(([file,title,description])=>`<figure><a href="${archiveAsset('studies/milk-studio-'+file+'.webp')}" target="_blank" rel="noopener" aria-label="${t('放大','Enlarge')} · ${title}"><img loading="lazy" src="${archiveAsset('studies/milk-studio-'+file+'.webp')}" alt="${title}"></a><figcaption><strong>${title}</strong><span>${description}</span></figcaption></figure>`).join('')}</div>
    <p class="milk-figure-note">${t('两图来自同一版 Houdini 数字预演。机位和尺寸将在现场标定。','Both figures are from the same Houdini rehearsal. Camera poses and dimensions will be calibrated on set.')}</p>
    <table class="milk-capture-plan"><caption>${t('拍摄顺序与记录','Capture sequence and measurements')}</caption><thead><tr><th scope="col">${t('阶段','Stage')}</th><th scope="col">${t('怎么做','Procedure')}</th><th scope="col">${t('留下什么','What I record')}</th></tr></thead><tbody>${phases.map(([step,action,record])=>`<tr><th scope="row">${step}</th><td>${action}</td><td data-label="${t('记录','Record')}">${record}</td></tr>`).join('')}</tbody></table>
    <div class="paper-overview-links"><a href="${routes('labMilk')}#milk-field">${t('查看插件里的装置与机位','See the rig and camera layout in the plug-in')} →</a></div></section>`;
}

function milkNetwork(){
  const roi=`<span class="milk-model-input" role="img" aria-label="${t('合成 A 机第 1017 帧，四条水平色带标出模型实际读取的区域','Synthetic camera A, frame 1017, with the four horizontal input strips marked')}" style="background-image:url('${archiveAsset('parameter-lab/milk-case/input-frames.webp')}')"><span aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>`;
  return `<section id="milk-network">${studyPipeline('milk-model',t('牛奶位置模型怎样读一段视频？','How does the model locate the nozzle?'),[
    [t('选取输入','Select frames'),t('以留出的 p10 为例。输入是 A 机的一段 560 × 560 原速片。模型取第 1011、1013、1015、1017、1019 帧；同一次倾倒的 D 机片段一直留到回放时使用。','Take held-out pour p10. The input is a 560 × 560 clip from camera A at source speed. The model samples frames 1011, 1013, 1015, 1017 and 1019. Camera D from the same pour is set aside until replay.'),'A · 5 RGB'],
    [t('提取局部对比','Extract contrast'),t('图中四条窄带是模型在喷口附近实际读取的范围。每条带沿竖向平均 RGB，再与邻列比较亮度，得到 12 条沿水平方向变化的信号。','The four marked strips are the actual input region around the nozzle. RGB is averaged vertically within each strip. Comparing neighboring columns yields 12 horizontal local-contrast signals.')+roi,'4 × RGB'],
    [t('估计水平位置','Estimate position'),t('一维卷积网络给每个横向位置打分，把加权中心换算为毫米。这个牛奶专用模型有 1,231 个可训练参数。10 条独立轨迹按 6 条训练、2 条验证、2 条留出划分，同一条的所有帧和机位都在同一组。','A 1D convolutional network scores horizontal positions and converts their weighted center into millimeters. This milk-specific model has 1,231 trainable parameters. The ten independent trajectories were split six for training, two for validation and two held out, keeping all frames and views of each pour together.'),'1D CNN'],
    [t('合并五帧','Combine estimates'),t('确认 A 机视角、有效帧数和读数波动后，取有效位置的中位数。p10 的五帧全部有效，得到向右 +4.1158 mm。封存的真实模拟设定是 +4.1000 mm。','After checking the A view, valid frame count and spread, the model takes the median of the valid estimates. All five p10 frames qualified, giving +4.1158 mm to the right. The held-back simulation setting was +4.1000 mm.'),'X · mm'],
    [t('回填与验证','Replay and verify'),t('我把估计的 X 写回新的 Houdini 场景，重新运行 FLIP，渲染 D 机。在同一帧的杯沿量两条奶流中心的距离。这里检查的是画面里的落点，单位是像素。','I write the estimated X into a new Houdini scene, run FLIP again and render D. At matching frames I measure how far apart the two stream centers are at the rim. This checks the visible landing point in pixels.'),'FLIP → D']
  ])}</section>`;
}

function milkStudy(){
  return `<section class="paper-overview" id="milk-study"><h2>${t('牛奶 · 从杯沿找回喷口位置','Milk pours · locating the nozzle from the rim')}</h2>
    <p>${t('只把喷口挪几毫米，奶流就会碰到杯沿的另一个位置。我想知道，看一段正面视频，能不能估回这个位移，再从另一个机位认出同一次倾倒？我先用有位置真值的合成镜头做检验，再把相同的测量带到实拍。','Moving the nozzle just a few millimeters changes where the stream meets the glass. Can I recover that shift from a front-view clip and reproduce the pour from a second angle? I started with synthetic footage where I know the nozzle position. I’m now preparing to repeat the measurement on filmed pours.')}</p></section>
    ${milkPart('gallery')}
    <dl class="milk-solve-settings">${[
      [t('喷口倾角','Nozzle tilt'),'+8°'],[t('入口速度','Inlet speed'),'0.68 m/s'],[t('牛奶密度','Milk density'),'1,030 kg/m³'],[t('FLIP 粒子间距','FLIP particle separation'),'1.10 mm']
    ].map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    ${milkCapture()}${milkNetwork()}
    ${milkWalkthrough()}
    <p class="milk-result-note">${t('这两条留出合成轨迹上，喷口位置的平均绝对误差为 0.0330 mm。单看 p10，把估计值写回后，D 机杯沿偏差的中位绝对值从 7.41 px 降到 0.13 px。实拍会沿用这两种读数，现场结果仍待测量。','Across the two held-out synthetic pours, mean absolute nozzle-position error was 0.0330 mm. For p10, applying the estimate reduced median absolute rim-crossing error in camera D from 7.41 px to 0.13 px. I’ll use both measurements on filmed pours. Field results are pending.')}</p>
    <div class="paper-overview-links"><a data-fixed-view href="${routes('labMilk')}&amp;milkStep=4#milk-case">${t('在插件里拖动分隔线，对照 D 机回放','Compare the D replay with the wipe in the plugin')} →</a></div>
    <details class="inv-speed-check"><summary>${t('只改流速，模型还找得回同一个喷口吗？','If flow speed changes, does the model still locate the same nozzle?')}</summary>
    <p>${t('我把喷口固定在 +1.750 mm，只改注入速度。牛奶位置模型在三段合成 A 机视频上都略微估向右侧。三次估计相差最多 0.029 mm；这组对照只覆盖这一个喷口位置。','I fixed the nozzle at +1.750 mm and changed only the inlet speed. On all three synthetic camera A clips, the milk model placed it slightly too far right. Its estimates spanned 0.029 mm at this one nozzle position.')}</p>
    <table class="inv-table"><thead><tr><th scope="col">${t('流速','Flow speed')} (m/s)</th><th scope="col">${t('估计位置','Estimated X')} (mm)</th><th scope="col">${t('偏差','Offset error')} (mm)</th></tr></thead>
    <tbody>${[['0.51','1.764','+0.014'],['0.68','1.786','+0.036'],['0.85','1.757','+0.007']].map(([speed,x,error])=>`<tr><th scope="row">${speed}</th><td>${x}</td><td>${error}</td></tr>`).join('')}</tbody></table></details>`;
}

function inverseCase(){
  const names=[t('振幅','Amplitude'),t('风速','Wind speed'),t('风向','Wind angle')];
  const options=records.map((_,i)=>'<option value="'+i+'">C'+(i+1)+'</option>').join('');
  return `<div class="paper-layout inverse-paper">${inverseContents()}<div class="paper-body">
  ${inverseIntro()}${waveStudy()}
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('从第 1193 帧的标记处看起。切到「高度差」，观察 C3 和 C5 在这个位置分别比参考偏低还是偏高。','Start at the marker in frame 1193. Switch to Height difference to see which replay falls below the reference there and which rises above it.')}</li>
    <li>${t('点图可把三个标记移到同一位置。沿频谱曲线拖动时间轴，再比较当前帧与整段回放的评分。','Click any map to move all three markers together. Scrub the spectral curves and compare the score at that frame with the mean across the replay.')}</li>
  </ol></aside>
  <section class="case-demo inverse-lab" id="inverse-replay" data-inverse-lab tabindex="-1" aria-label="${t('参数反演的配对回放','Paired inverse simulation replays')}">
    <div class="inv-head"><h2>${t('同帧水面对照','Surfaces at the same frame')}</h2><div class="folio-modes" role="group" aria-label="${t('候选图层','Candidate layers')}"><button type="button" data-inv-view="height">${t('水面高度','Surface height')}</button><button type="button" data-inv-view="delta">${t('高度差','Height difference')}</button></div></div>
    <figure class="inv-surfaces">
      <figcaption>P05 <small data-inv-scale></small></figcaption>
      <div class="inv-maps">${['reference','a','b'].map((key,i)=>'<div><span data-map-name="'+i+'"></span><div class="p05-map" data-inv-map="'+key+'"><img data-inv-plane="'+i+'" alt="" draggable="false"><i aria-hidden="true"></i></div></div>').join('')}</div>
    </figure>
    <div class="inv-probe"><span>${t('点图定位 · 三图同步','Click a map to place all three markers')}</span>
      <div><label>${t('列','Column')} <input type="number" min="1" max="96" data-inv-column></label>
      <label>${t('行','Row')} <input type="number" min="1" max="48" data-inv-row></label></div></div>
    <div class="inv-head inv-time-head"><h3>${t('逐帧频谱误差','Spectral error over time')}</h3><div class="inv-transport"><button type="button" data-inv-play></button><span data-inv-clock></span></div></div>
    <div class="inv-trace"><div class="inv-axis" aria-hidden="true"><span>50%</span><span>25%</span><span>0%</span></div><div class="inv-plot">
      <svg viewBox="0 0 950 150" preserveAspectRatio="none" aria-hidden="true"><path class="inv-grid" d="M0 1H950 M0 75H950 M0 149H950"/><polyline data-line-b class="inv-line-b"/><polyline data-line-a class="inv-line-a"/><line class="inv-marker" y1="0" y2="150" data-inv-mark/></svg>
      <input type="range" min="0" max="95" step="1" data-inv-frame aria-label="${t('选择配对回放帧','Select paired replay frame')}">
    </div><div class="inv-ticks" aria-hidden="true"><span>4.00 s</span><span>8.00 s</span><span>11.92 s</span></div></div>
    <table class="inv-scores"><thead><tr><th scope="col">${t('候选','Candidate')}</th><th scope="col">${t('当前帧','Current frame')}</th><th scope="col">${t('96 帧均值','96-frame mean')}</th></tr></thead><tbody>
      ${['a','b'].map(key=>'<tr><th scope="row" data-score-candidate="'+key+'"></th><td data-key-'+key+'></td><td data-mean-'+key+'></td></tr>').join('')}</tbody></table>
    <div class="view-share"><button type="button" data-share-inverse>${t('复制对照链接','Copy comparison link')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('对照链接','Comparison link')}"></div>
    <div class="inv-head inv-settings"><h3>${t('候选参数','Candidate parameters')}</h3><small>${t('96 帧均值','96-frame means')}</small></div>
    <div class="inv-pick">${miniDemo('inverse',true)}</div>
    <div class="inv-compare-head"><h3>${t('两组参数的差别','Parameter comparison')}</h3><label>${t('对照候选','Compare with')} <select data-inv-compare>${options}</select></label></div>
    <table class="inv-table"><thead><tr><th scope="col">${t('参数','Setting')}</th><th scope="col" data-col-a></th><th scope="col" data-col-b></th></tr></thead><tbody>${names.map((name,i)=>'<tr><th scope="row">'+name+'</th><td data-va="'+i+'"></td><td data-vb="'+i+'"></td></tr>').join('')}</tbody></table>
    ${researchNext(routes('research',edition,'gaussian')+'#gs-compare',t('接着看烟雾与水体的高斯表示','Explore Gaussian representations of smoke and water'))}
  </section>
  <section class="ocean-notes inv-notes"><div><h2>${t('相近的分数能说明什么？','What does a similar score tell us?')}</h2>
    <p>${t('C3 与 C5 的平均频谱误差分别为 12.31% 和 12.38%。看第 1193 帧、第 31 列、第 25 行的高度差：C3 偏低，C5 偏高。频谱幅值描述各尺度的波动有多强，波峰落在哪里还要回到水面图上看。','C3 and C5 have mean spectral errors of 12.31% and 12.38%. At column 31, row 25 in frame 1193, C3 sits below the reference and C5 above it. Spectral magnitudes describe wave strength at each scale. The maps show where those waves actually crest.')}</p>
    <p>${t('两组候选同时改变了多个参数。要单独观察振幅或风速，可分别比较 C1 与 C4、C1 与 C5。','Several settings differ between C3 and C5. To isolate an amplitude change, compare C1 with C4. To isolate wind speed, compare C1 with C5.')}</p>
  </div><aside><h3>${t('回放条件','Replay conditions')}</h3>
    <p>${t('五组回放都对照同一段参考海浪 P05，随机种子固定。从第 4 秒起每秒取 12 帧，共 96 帧（到 11.92 秒）。曲线是每一帧的频谱误差，右侧均值是这 96 帧的平均。','All five replays are compared with the same reference wave, P05, using a fixed random seed. Sampling starts at 4 s and takes 12 frames per second, 96 in all (ending at 11.92 s). The curve shows each frame’s spectral error; the mean column averages those 96 frames.')}</p>
    <a data-fixed-view data-open-wave-case href="${routes('labOcean')}#p05-flow">${t('在插件里查看这组参数','Open this set in the plugin')} →</a></aside></section>
  ${milkStudy()}${inverseFuturePlan()}${inverseMaterials()}</div></div>`;
}

function wireInverseCase(lab){
  const find=selector=>lab.querySelector(selector);
  const compare=find('[data-inv-compare]'),slider=find('[data-inv-frame]');
  const images=Array.from(lab.querySelectorAll('[data-inv-plane]'));
  const play=find('[data-inv-play]'),column=find('[data-inv-column]'),row=find('[data-inv-row]');
  let first=miniState.inverse,preview=null,timer=null;
  const curve=values=>values.map((value,i)=>(i*10)+','+(150-value*.03).toFixed(2)).join(' ');
  function drawProbe(x=inverseProbe.column,y=inverseProbe.row){
    lab.style.setProperty('--inv-x',(x-.5)/96*100+'%');
    lab.style.setProperty('--inv-y',(y-.5)/48*100+'%');
    column.value=x;row.value=y;
  }
  function pinProbe(x,y){
    inverseProbe.column=x;inverseProbe.row=y;drawProbe();updateAddress();
  }
  for(const map of lab.querySelectorAll('[data-inv-map]')){
    function locate(e,pin){
      const rect=map.getBoundingClientRect();
      const x=Math.max(1,Math.min(96,1+Math.floor(96*(e.clientX-rect.left)/rect.width)));
      const y=Math.max(1,Math.min(48,1+Math.floor(48*(e.clientY-rect.top)/rect.height)));
      if(pin)pinProbe(x,y);else drawProbe(x,y);
    }
    map.onpointermove=e=>{if(e.pointerType==='mouse'&&!e.buttons)locate(e,false)};
    map.onpointerleave=map.onpointercancel=()=>drawProbe();
    map.onclick=e=>locate(e,true);
  }
  column.onchange=row.onchange=()=>{
    if(column.validity.valid&&row.validity.valid&&Number.isInteger(column.valueAsNumber)&&Number.isInteger(row.valueAsNumber))
      pinProbe(column.valueAsNumber,row.valueAsNumber);
    else drawProbe();
  };
  function drawFrame(){
    const i=preview??state.p05Index,frame=1097+2*i;
    const target=new URL(routes('labOcean'),location.href);
    target.searchParams.set('labFlowStep','4');target.searchParams.set('labFlowSet',String(first+1));
    target.searchParams.set('labFlowFrame',String(i));target.searchParams.set('labFlowLoaded','1');target.hash='p05-flow';
    openCase.href=target.href;
    const stamp=t('帧 ','Frame ')+frame+' · '+(4+i/12).toFixed(2)+' s';
    find('[data-inv-clock]').textContent=stamp;slider.value=i;slider.setAttribute('aria-valuetext',stamp);
    const marker=find('[data-inv-mark]');marker.setAttribute('x1',i*10);marker.setAttribute('x2',i*10);
    for(const [key,candidate] of [['a',first],['b',inverseComparison]]){
      find('[data-key-'+key+']').textContent=(inverseSpectrum[candidate][i]/100).toFixed(2)+'%';
    }
    positionP05Maps(images,i,p05Pair.difference);
    play.textContent=timer?'Ⅱ':'▶';play.setAttribute('aria-label',timer?t('暂停回放','Pause replay'):t('播放回放','Play replay'));
  }
  function showCandidate(n){
    first=n;compare.value=inverseComparison;
    for(const [key,candidate] of [['a',first],['b',inverseComparison]]){
      const code='C'+(candidate+1),index=key==='a'?1:2;
      find('[data-col-'+key+']').textContent=code;
      find('[data-score-candidate="'+key+'"]').textContent=code;
      find('[data-mean-'+key+']').textContent=records[candidate][3].toFixed(2)+'%';
      find('[data-map-name="'+index+'"]').textContent=code+' · '+(p05Pair.difference?t('候选 − 参考','candidate − reference'):t('水面高度','surface height'));
      const src=siteAsset('p05/candidate-'+(candidate+1)+'.png');
      if(images[index].getAttribute('src')!==src)images[index].src=src;
      find('[data-line-'+key+']').setAttribute('points',curve(inverseSpectrum[candidate]));
      records[candidate].slice(0,3).forEach((val,j)=>{
        find('[data-v'+key+'="'+j+'"]').textContent=val.toFixed(j<2?3:2)+(j===2?'°':'');
      });
    }
    drawFrame();
  }
  images[0].src=siteAsset('p05/reference.png');
  find('[data-map-name="0"]').textContent=t('参考水面高度','Reference height');
  function stop(){clearInterval(timer);timer=null}
  function pause(){stop();preview=null;drawFrame();updateAddress()}
  function showLayer(){
    lab.querySelectorAll('[data-inv-view]').forEach(btn=>btn.setAttribute('aria-pressed',String((btn.dataset.invView==='delta')===p05Pair.difference)));
    const scales=p05Pair.difference?t('参考 ±0.30 · 高度差 ±0.10','reference ±0.30 · differences ±0.10'):t('水面高度 ±0.30','height ±0.30');
    find('[data-inv-scale]').textContent=t('蓝负 · 白零 · 红正','Blue − · white 0 · red +')+'　'+scales;
    showCandidate(first);
  }
  lab.querySelectorAll('[data-inv-view]').forEach(btn=>btn.onclick=()=>{
    stop();preview=null;p05Pair.difference=btn.dataset.invView==='delta';showLayer();updateAddress();
  });
  play.onclick=()=>{
    if(timer){pause();return}
    preview=null;timer=setInterval(()=>{state.p05Index=(state.p05Index+1)%96;drawFrame()},1000/12);drawFrame();
  };
  compare.onchange=()=>{inverseComparison=Number(compare.value);showCandidate(first);updateAddress()};
  slider.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons||timer)return;
    const rect=slider.getBoundingClientRect();
    preview=Math.max(0,Math.min(95,Math.round((e.clientX-rect.left)/rect.width*95)));drawFrame();
  };
  const restore=()=>{if(preview!==null){preview=null;drawFrame()}};
  slider.onpointerleave=slider.onpointercancel=slider.onblur=slider.onkeydown=restore;
  const pin=()=>{stop();state.p05Index=Number(slider.value);preview=null;drawFrame();updateAddress()};
  slider.oninput=slider.onclick=pin;
  const disposeShare=wireViewCopy(lab,find('[data-share-inverse]'),'inverse-replay',()=>{pause();drawProbe()});
  const visibility=()=>{if(document.hidden&&timer)pause()};
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&timer)pause()});
  observer.observe(lab);document.addEventListener('visibilitychange',visibility);
  const openCase=root.querySelector('[data-open-wave-case]');
  for(const button of root.querySelectorAll('[data-open-candidate]')){
    button.onclick=()=>{
      const index=Number(button.dataset.openCandidate),range=find('[data-mini="inverse"] input');
      if(index===inverseComparison)inverseComparison=index===4?2:4;
      range.value=String(index+1);range.dispatchEvent(new Event('input',{bubbles:true}));
      updateAddress();location.hash='inverse-replay';lab.focus({preventScroll:true});lab.scrollIntoView({block:'start'});
    };
  }
  drawProbe();showLayer();
  return {showCandidate,dispose(){stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility);disposeShare()}};
}
