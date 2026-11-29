'use strict';

let inverseComparison=4;
// One-based coordinates in the published 96 × 48 replay images.
const inverseProbe={column:31,row:25};
const inverseCardState={index:48,difference:false};

function inverseCard(){
  const map=(plane,label)=>`<figure><figcaption data-wave-label="${plane}">${label}</figcaption><div class="p05-map"><img data-p05-plane="${plane}" loading="lazy" draggable="false" alt=""><span class="p05-map-state" hidden></span></div></figure>`;
  return `<section class="wave-card-lab" data-tile-interactive aria-label="${t('海浪反演实验','Wave inversion experiment')}">
    <div class="wave-runs" role="group" aria-label="${t('选择候选 · 96 帧平均频谱误差','Choose a candidate · mean spectral error over 96 frames')}">
      <p>${t('候选海况 · 96 帧平均频谱误差','Candidates · mean spectral error over 96 frames')}</p>
      ${records.map((r,n)=>`<button type="button" data-wave-run="${n}"><strong>C${n+1}</strong><span>${r[3].toFixed(2)}%</span></button>`).join('')}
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
    const i=inverseCardState.index,number=1097+2*i,stamp=t('帧 ','F ')+number;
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
    find('[data-wave-label="1"]').textContent='C'+(n+1)+' · '+(diff?t('候选 − 参考','candidate − reference'):t('候选水面','candidate surface'));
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

function inverseMethods(){
  const pipeline=studyPipeline('inverse-pipeline',t('从参考视频到一组可编辑的参数','From a reference clip to editable controls'),[
    [t('准备观测','Prepare input'),t('海洋模型读取一段同步的 RGB 序列；牛奶实验固定杯子和流量，从 A 机位观察喷口相对杯沿的位置。','The wave model reads an RGB sequence. The milk study fixes the glass and flow rate and uses camera A to observe the nozzle position relative to the rim.')],
    [t('估计参数','Infer settings'),t('海洋分支将逐帧 CNN 特征输入时序网络，预测振幅、风速与风向。当前牛奶实验估计喷口位置。','For waves, a temporal network reads framewise CNN features and predicts amplitude, wind speed and direction. The current milk experiment estimates nozzle position.')],
    [t('返回 Houdini','Replay in Houdini'),t('把估计值还原为可编辑的场景参数，重新模拟。海浪案例保留五套候选，便于艺术家逐帧比较。','Translate estimates into editable scene controls and simulate again. Five wave candidates are available for an artist to compare frame by frame.')],
    [t('评价回放','Evaluate replay'),t('海洋比较 96 帧的频谱误差；牛奶把 D 机位留作评估，比较合成轨迹的回放与参考。','Score wave spectra across 96 frames. For milk, reserve camera D to compare replay and reference on held-out synthetic trajectories.')]
  ]);
  const papers=studyPapers([
    ['inverse-zh',t('海浪反演 · 数据、网络与频谱误差','Wave inference · dataset, network and spectral error'),'中文 · 7 pp.'],
    ['inverse-methods',t('FFT 方法与实验详解','FFT method and experiments in depth'),'中文 · 34 pp.'],
    ['artist-study',t('艺术家调参与 Studio B 实验设计','Artist tuning and Studio B study design'),'EN · 8 pp.']
  ]);

  const ocean=chapterPlayer('wave-generation',t('海面训练数据 · 三档风速','Ocean training data · three wind speeds'),'generation/wind_speed',[
    [0,t('固定输入','Hold inputs fixed'),t('同一时间、相机和光照下同时观察三档风速，记录模拟标签和 RGB 帧。','Compare three wind settings at matched times, camera and lighting. Save the simulation labels alongside the RGB frames.')],
    [4,t('观察波形','Inspect the waves'),t('在同一时刻横向比较三列，观察起伏幅度、细节与前进方向。','Read across the three columns at the same instant and compare wave strength, small features and direction.')],
    [8,t('生成回放','Generate a replay'),t('模型给出可回填的参数，Houdini 重算后比较网格和频谱。下方实验可切换 C1–C5。','The model supplies editable settings. Re-simulate in Houdini, then compare grids and spectra in the C1–C5 experiment below.')]
  ]);
  return pipeline+studyReader(t('从参考视频反推模拟参数','Inferring simulation settings from video'),[
    [t('海洋 · 参数、数据与网络','Ocean · parameters, data and network'),t('五组候选是五套可回放的设置。11 月的 RGB 模型估计三个量：振幅 A、风速 U、风向 θ。31 个有效工况按整次模拟拆为 27 个训练、4 个已观察验证。每例取第 4–12 秒的 96 帧；空间 CNN 将每帧编码为 32 维，六层 TCN 汇总时间特征后回归三个参数。','C1–C5 are five editable candidate settings. The November RGB model predicts three quantities: amplitude A, wind speed U and direction θ. Of 31 usable simulations, 27 were used for training and four for observed validation. Each supplies 96 frames from seconds 4–12. A spatial CNN encodes each frame in 32 dimensions; a six-layer TCN aggregates the sequence and regresses the three parameters.')],
    [t('海洋 · 参数误差与海面误差','Ocean · parameter and replay errors'),t('四个验证工况上的参数 MAE 为 A 0.118、U 0.220、θ 2.07°。离线比较重算后的高度频谱、起伏强度和局部波峰。P05 的 96 帧实验可在下方逐帧复核。','Across the four validation cases, parameter MAE was 0.118 for A, 0.220 for U and 2.07° for θ. Offline replay checks compare height spectra, amplitude and local crest placement. Inspect all 96 P05 samples in the lab below.')],
    [t('牛奶 · 数据生成与盲测','Milk · generation and held-out testing'),t('v005 固定梨形杯、+8° 倾角和 0.68 m/s 流速，改变喷口水平位置。10 次独立 FLIP、20 段 A/D 成片按求解分为 6/2/2。1,231 参数的一维 CNN 从 A 机局部 RGB 对比预测 X。两条合成测试轨迹平均绝对误差 0.0330 mm。真实视频迁移仍待独立检验。','v005 fixes the pear-shaped glass, +8° tilt and 0.68 m/s flow while varying horizontal nozzle position. Ten FLIP simulations produced 20 A/D clips, split 6/2/2 by simulation. A 1,231-parameter 1D CNN predicts X from local RGB contrast in A. Mean absolute error was 0.0330 mm on two held-out synthetic trajectories. Transfer to real footage awaits independent evaluation.')],
    [t('Studio B · 实拍装置','Studio B · planned physical capture'),t('A 机用于估计喷口位置；D 机保留给回放评价。固定杯、光源、相机、喷口倾角和流速，记录相对于杯沿中心的毫米偏移。下图是数字预演布局。','Use camera A for inference and reserve D for replay evaluation. Fix the glass, light, cameras, tilt and flow rate. Log the nozzle offset from the rim center in millimeters. The diagram shows the digital rehearsal.')+'<img loading="lazy" style="display:block;width:100%;max-width:650px" src="'+archiveAsset('studies/milk-rig.webp')+'" alt="'+t('Studio B 数字装置布局','Studio B digital rig layout')+'">']
  ],'inverse-slides',10,papers)+ocean+'<div id="milk-study">'+milkWalkthrough()+'</div>';
}
function inverseCase(project){
  const names=[t('振幅','Amplitude'),t('风速','Wind speed'),t('风向','Wind angle')];
  const options=records.map((_,i)=>'<option value="'+i+'">C'+(i+1)+'</option>').join('');
  return `<header class="case-head ocean-head research-head inv-intro">
    <div class="ocean-status"><span>${t('研究进行中','Research in progress')}</span></div>
    <h1>${t('<span>从海浪与牛奶视频</span><span>反推 Houdini 参数</span>','Ocean and milk parameter inference')}</h1>
    <p>${t('给定一段海浪，哪些振幅、风速和风向能重现它的起伏？在 P05 实验中，五组参数各自生成一段水面，逐帧与同一参考比较。','Which amplitude, wind speed and wind angle reproduce a reference wave? In experiment P05, five parameter sets generate five surfaces. Each replay is compared with the same reference, frame by frame.')}</p>
  </header>
  ${inverseMethods()}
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
    <div class="inv-head inv-settings"><h3>${t('候选参数','Candidate parameters')}</h3><small>P05 · ${t('96 帧均值','96-frame means')}</small></div>
    <div class="inv-pick">${miniDemo('inverse',true)}</div>
    <div class="inv-compare-head"><h3>${t('两组参数的差别','Parameter comparison')}</h3><label>${t('对照候选','Compare with')} <select data-inv-compare>${options}</select></label></div>
    <table class="inv-table"><thead><tr><th scope="col">${t('参数','Setting')}</th><th scope="col" data-col-a></th><th scope="col" data-col-b></th></tr></thead><tbody>${names.map((name,i)=>'<tr><th scope="row">'+name+'</th><td data-va="'+i+'"></td><td data-vb="'+i+'"></td></tr>').join('')}</tbody></table>
    ${researchNext(routes('research',edition,'gaussian')+'#gs-compare',t('接着看烟雾与水体的高斯表示','Explore Gaussian representations of smoke and water'))}
  </section>
  <section class="ocean-notes inv-notes"><div><h2>${t('相近的分数能说明什么？','What does a similar score tell us?')}</h2>
    <p>${t('C3 与 C5 的平均频谱误差分别为 12.31% 和 12.38%。看第 1193 帧、第 31 列、第 25 行的高度差：C3 偏低，C5 偏高。频谱幅值描述各尺度的波动有多强，波峰落在哪里还要回到水面图上看。','C3 and C5 have mean spectral errors of 12.31% and 12.38%. At column 31, row 25 in frame 1193, C3 sits below the reference and C5 above it. Spectral magnitudes describe wave strength at each scale. The maps show where those waves actually crest.')}</p>
    <p>${t('两组候选同时改变了多个参数。要单独观察振幅或风速，可分别比较 C1 与 C4、C1 与 C5。','Several settings differ between C3 and C5. To isolate an amplitude change, compare C1 with C4. To isolate wind speed, compare C1 with C5.')}</p>
  </div><aside><h3>${t('回放条件','Replay conditions')}</h3>
    <p>${t('五组回放使用同一份 P05 参考和固定种子。从第 4 秒起每秒采样 12 次，共 96 帧，最后一次采样在 11.92 秒。曲线显示各帧的频谱误差，右侧均值列取同一候选全部 96 次评分的算术平均。','All five runs use the same P05 reference and a fixed seed. Sampling starts at 4 seconds and runs at 12 samples per second for 96 frames, ending at 11.92 seconds. Each curve shows one score per frame. The mean column averages all 96 scores for that candidate.')}</p>
    <a href="${routes('tools')}">${t('在 Houdini 插件页查看当前候选','Inspect this candidate on the Houdini plugin page')} →</a></aside></section>`;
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
  drawProbe();showLayer();
  return {showCandidate,dispose(){stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility);disposeShare()}};
}
