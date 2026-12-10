const sweepParameters = [
  {key:'A', symbol:'A', name:['振幅','Amplitude'], values:['1.5','2','2.5'],
    note:['缩放风浪的振幅。跟着同一处波峰，比较它与波谷之间的落差。','Scales the wind waves. Follow a crest and compare its height above the trough.']},
  {key:'U', symbol:'U', name:['风速','Wind speed'], values:['4','5','6'],
    note:['风速改变海浪频谱的能量分布。观察波峰的间距和起伏如何一起变化。','Wind speed changes how energy is distributed across the wave spectrum. Watch the spacing and relief of the crests.']},
  {key:'theta', symbol:'θ', name:['风向','Wind direction'], values:['−30°','0°','+30°'],
    note:['风向是相对 X 轴的角度。播放三组画面，观察波峰向哪个方向移动。','Wind direction is measured from the X axis. Play the three runs and follow the direction of the moving crests.']}
];
const sweepState = {parameter:0, level:3, frame:48};
const fluidCardState = {panel:'sweep', view:'render'};

function fluidCardDemo(){
  const replay=fluidCardState.panel==='replay';
  const controls=[['sweep',t('参数实验','Wave settings')],['replay',t('候选对照','Compare replays')]];
  return `<div class="fluid-modes" role="group" aria-label="${t('演示模式','Demo mode')}" data-tile-interactive>
    ${controls.map(([key,label])=>`<button type="button" data-fluid-mode="${key}" aria-controls="fluid-${key}" aria-pressed="${key===fluidCardState.panel}">${label}</button>`).join('')}</div>
    <p class="card-try">${t('调一项海浪参数，再切到候选对照，看同一帧的差异。','Tune one wave setting, then compare two candidate runs at the same frame.')}</p>
    <div class="tool-workbench fluid-workbench">
      <div id="fluid-sweep" ${replay?'hidden':''}>${compactSweep()}</div>
      <div id="fluid-replay" ${replay?'':'hidden'}>${oceanReplayLab(true)}</div>
    </div>`;
}

function sweepParameterChoices(){
  return `<div class="sweep-choices" role="group" aria-label="${t('选择参数','Select a parameter')}">${sweepParameters.map((v,i)=>`<button type="button" data-sweep-param="${i}"><b>${v.symbol}</b> ${t(...v.name)}</button>`).join('')}</div>`;
}

function sweepTransport(){
  return `<div class="sweep-transport"><button type="button" data-sweep-play>▶</button><input type="range" min="0" max="95" step="1" value="${sweepState.frame}" aria-label="${t('模拟采样帧','Simulation frame')}"><output data-sweep-clock></output></div>`;
}

function compactSweep(){
  const p=sweepParameters[sweepState.parameter];
  return `<section id="ocean-data" class="ocean-sweep compact-sweep" data-card-sweep data-tile-interactive aria-label="${t('海浪参数实验','Wave settings')}">
    <div class="sweep-bench">
      <div class="sweep-player"><div class="sweep-screen"><div class="sweep-viewport"><video muted playsinline loop preload="none" poster="${labAsset('sweeps/'+p.key+'.webp')}" aria-label="${t('海浪模拟回放','Wave simulation replay')}"></video><span class="sweep-overlay" data-sweep-readout></span></div></div>
        ${sweepTransport()}</div>
      <div class="sweep-run-picker"><div class="sweep-strip-label"><span>${t('选择模拟组','Select a run')}</span><small>${t('白模预览 · 第 1193 帧','Clay previews · frame 1193')}</small></div>
        <div class="sweep-strip" role="group" aria-label="${t('模拟组','Simulation level')}">${[0,1,2].map(i=>`<button type="button" data-sweep-run="${i}"><span class="sweep-still" aria-hidden="true"></span><span data-run-label></span></button>`).join('')}</div></div>
    </div>
    <div class="sweep-settings">
      ${sweepParameterChoices()}
      <div class="sweep-view-choices" role="group" aria-label="${t('画面','View')}">${[['render',t('渲染','Render')],['clay',t('白模','Clay')],['pair',t('同帧并排','Side by side')]].map(([key,label])=>`<button type="button" data-sweep-view="${key}">${label}</button>`).join('')}</div>
    </div>
    <p class="sweep-note" data-sweep-note></p>
    <div class="sweep-strip-foot"><small class="sweep-held" data-sweep-fixed></small><a data-fixed-view data-sweep-all href="${routes('labOcean')}#ocean-data">${t('三组同看','Compare all runs')} →</a></div>
    <span role="status" data-sweep-status></span>
    </section>`;
}

function wireFluidCard(card){
  const buttons=[...card.querySelectorAll('[data-fluid-mode]')];
  let dispose;
  function show(panel){
    dispose?.();
    fluidCardState.panel=panel;
    for(const button of buttons){
      const active=button.dataset.fluidMode===panel;
      button.setAttribute('aria-pressed',String(active));
      card.querySelector('#'+button.getAttribute('aria-controls')).hidden=!active;
    }
    dispose=panel==='sweep'?wireOceanSweep(card.querySelector('[data-card-sweep]')):wireHoudiniCase(card.querySelector('[data-p05-lab]'));
  }
  for(const button of buttons)button.onclick=()=>{
    if(button.dataset.fluidMode===fluidCardState.panel)return;
    show(button.dataset.fluidMode);
    if(['#p05-replay','#ocean-data'].includes(location.hash))history.replaceState(history.state,'','#houdini-card');
    updateAddress();
  };
  show(fluidCardState.panel);
  return ()=>dispose?.();
}
function oceanSweepGallery(){
  const p=sweepParameters[sweepState.parameter];
  const base=labAsset('sweeps/'+p.key);
  return `<section id="ocean-data" class="ocean-sweep" data-ocean-sweep data-tile-interactive aria-labelledby="sweep-title">
    <h2 id="sweep-title">${t('三个参数怎样改变海面？','How do three settings shape the sea?')}</h2>
    <p>${t('振幅 A 控制风浪的起伏，风速 U 改变海浪的频谱，风向 θ 决定风吹向哪里。七组模拟共用一组基准，每次只改一个参数。','Amplitude A scales wave height, wind speed U shapes the wave spectrum, and wind direction θ sets the heading. Seven simulations share one baseline. Each variation changes one setting.')}</p>
    ${sweepParameterChoices()}
    <p class="sweep-note" data-sweep-note></p>
    <div class="sweep-levels"><label>${t('模拟组','Simulation')} <select data-sweep-level></select></label><span data-sweep-fixed></span></div>
    <div class="sweep-captions"><span>${t('水面白模','Clay surface')}</span><span>${t('相机渲染','Camera render')}</span></div>
    <div class="sweep-viewport"><video muted playsinline loop preload="none" poster="${base}.webp" aria-label="${t('同步播放的白模和 RGB 渲染','Synchronized clay and RGB renders')}"></video><div data-sweep-rows aria-hidden="true"></div></div>
    ${sweepTransport()}
    <p class="sweep-credit">${t('白模由同帧采样的水面高度重绘，RGB 取自原始相机渲染。两种视角共用帧号。','The clay view is drawn from each frame’s sampled surface heights. RGB comes from the original camera render. The two viewpoints share frame numbers.')}</p>
    <details class="sweep-originals"><summary>${t('原始 RGB 影片','Original RGB clips')} · 960 × 540</summary><div data-sweep-originals></div></details>
    <span role="status" data-sweep-status></span></section>`;
}
function wireOceanSweep(section){
  const find=q=>section.querySelector(q), video=find('video'), levels=find('select');
  const slider=find('input'), play=find('[data-sweep-play]'), viewport=find('.sweep-viewport');
  const buttons=[...section.querySelectorAll('[data-sweep-param]')];
  const runs=[...section.querySelectorAll('[data-sweep-run]')];
  const views=[...section.querySelectorAll('[data-sweep-view]')];
  const allRuns=find('[data-sweep-all]');
  const labels=[t('低值','Low'),t('基准','Baseline'),t('高值','High'),t('三组同看','All three')];
  let wanted=false, pending=null, request=0, disposed=false;
  const selected=()=>sweepParameters[sweepState.parameter];
  function linkAllRuns(){
    const url=new URL(routes('labOcean'),location.href);
    url.searchParams.set('sweep',selected().key);
    url.searchParams.set('sweepLevel','3');
    url.searchParams.set('sweepSample',sweepState.frame);
    url.hash='ocean-data';
    allRuns.href=url.href;
  }
  function controls(){
    slider.value=sweepState.frame;
    const frame=t('第 '+(1097+2*sweepState.frame)+' 帧','Frame '+(1097+2*sweepState.frame));
    slider.setAttribute('aria-valuetext',frame);find('[data-sweep-clock]').textContent=frame;
    play.textContent=wanted?'Ⅱ':'▶';play.setAttribute('aria-label',wanted?t('暂停模拟','Pause simulations'):t('播放模拟','Play simulations'));
  }
  function level(){
    const p=selected();
    if(runs.length){
      viewport.dataset.view=fluidCardState.view;
      viewport.style.setProperty('--crop',(-100*sweepState.level)+'%');
      views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sweepView===fluidCardState.view)));
      runs.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===sweepState.level));
        b.querySelector('[data-run-label]').textContent=labels[i]+' · '+p.symbol+' '+p.values[i];
      });
      find('[data-sweep-readout]').textContent=p.symbol+' '+p.values[sweepState.level]+(fluidCardState.view==='pair'?t(' · 白模 / 渲染',' · Clay / render'):'');
      return;
    }
    const all=sweepState.level===3;
    levels.value=sweepState.level;viewport.classList.toggle('sweep-all',all);
    viewport.style.setProperty('--crop',all?'0%':(-100*sweepState.level)+'%');
    find('[data-sweep-rows]').innerHTML=all?p.values.map((v,i)=>`<span>${labels[i]} · ${p.symbol} ${v}</span>`).join(''):'';
  }
  function describe(){
    const p=selected();
    if(allRuns)linkAllRuns();
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sweepState.parameter)));
    find('[data-sweep-note]').textContent=t(...p.note);
    // the other two settings in words, not symbols: "Others held: wind speed 5 · wind direction 0°"
    find('[data-sweep-fixed]').textContent=t('其余固定：','Others held: ')+sweepParameters.filter(v=>v!==p).map(v=>t(v.name[0],v.name[1].toLowerCase())+' '+v.values[1]).join(' · ');
    if(runs.length)section.style.setProperty('--sweep-sheet','url("'+labAsset('sweeps/'+p.key+'.webp')+'")');
    if(levels)levels.innerHTML=labels.map((l,i)=>`<option value="${i}">${l}${i<3?' · '+p.symbol+' '+p.values[i]:''}</option>`).join('');
    const originals=find('[data-sweep-originals]');
    if(originals)originals.innerHTML=[p.key+'_low','base',p.key+'_high'].map((key,i)=>
      `<a data-fixed-view href="${labAsset('sweeps/original/'+key+'.mp4')}" target="_blank" rel="noopener">${labels[i]} · ${p.symbol} ${p.values[i]} ↗</a>`
    ).join('');
    level();controls();
  }
  function source(){return labAsset('sweeps/'+selected().key+'.mp4')}
  function loadFrame(){
    pending=sweepState.frame;
    if(video.src!==source()){video.src=source();video.load()}
    else if(video.readyState>=1)ready();
  }
  function start(){
    video.play().catch(()=>{if(!disposed && video.readyState>=1 && video.paused){wanted=false;controls()}});
  }
  function ready(){
    if(disposed||video.readyState<1||video.currentSrc!==source())return;
    if(pending!==null){video.currentTime=pending/12;pending=null}
    if(wanted)start();
  }
  function tick(){
    if(!wanted||disposed)return;
    if(!video.paused&&!video.seeking&&pending===null){
      sweepState.frame=Math.min(95,Math.floor(video.currentTime*12+0.0001));controls();
    }
    request=requestAnimationFrame(tick);
  }
  function pause(){
    wanted=false;video.pause();cancelAnimationFrame(request);controls();
  }
  buttons.forEach((b,i)=>b.onclick=()=>{
    if(i===sweepState.parameter)return;
    sweepState.parameter=i;video.poster=labAsset('sweeps/'+selected().key+'.webp');
    find('[data-sweep-status]').textContent='';describe();loadFrame();updateAddress();
  });
  if(levels)levels.onchange=()=>{sweepState.level=Number(levels.value);level();updateAddress()};
  runs.forEach((b,i)=>b.onclick=()=>{sweepState.level=i;level();updateAddress()});
  views.forEach(b=>b.onclick=()=>{fluidCardState.view=b.dataset.sweepView;level();updateAddress()});
  if(allRuns)allRuns.onfocus=allRuns.onpointerdown=allRuns.onclick=linkAllRuns;
  slider.oninput=()=>{const frame=Number(slider.value);pause();sweepState.frame=frame;controls();loadFrame()};
  slider.onchange=updateAddress;
  play.onclick=()=>{
    if(wanted){pause();updateAddress();return}
    wanted=true;loadFrame();controls();tick();
  };
  video.onloadedmetadata=ready;
  video.onerror=()=>{pause();find('[data-sweep-status]').textContent=t('影片未能载入。再次点播放可重试。','The clip could not load. Press play to retry.');video.removeAttribute('src');};
  const hide=()=>{if(document.hidden)pause()};
  const seen=new IntersectionObserver(([e])=>{if(!e.isIntersecting&&wanted)pause()});seen.observe(section);
  document.addEventListener('visibilitychange',hide);
  describe();if(sweepState.frame!==48)loadFrame();
  return ()=>{disposed=true;pause();seen.disconnect();document.removeEventListener('visibilitychange',hide);video.onloadedmetadata=video.onerror=null;video.removeAttribute('src');video.load()};
}
