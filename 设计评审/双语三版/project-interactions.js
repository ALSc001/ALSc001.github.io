'use strict';

// Canonical links remain ordinary anchors. Only unoccupied card surfaces
// forward a click; form controls, selectable text and demo gestures stay local.
const interactiveInTile='a,button,input,textarea,select,label,summary,.viewer.expanded,[role="button"],[contenteditable="true"],[data-tile-interactive]';
const miniState={reconstruction:50,inverse:0,gaussian:3,houdini:50,reel:50};
const projectIds={cg:'cg-demo-reel',ocean:'oceanscope',tools:'ocean-parameter-lab',fx:'fx-work',commercial:'oneplus-pad',kia:'kia',procedural:'sci-fi-gun',
  reconstruction:'ocean-reconstruction',inverse:'inverse-waves',gaussian:'gaussian-media'};

function compactTitle(project){
  if(project.id==='inverse')return t('海洋与牛奶参数反演','Ocean and milk parameter inference');
  if(project.id==='gaussian')return t('烟雾与水体的高斯表示','Gaussian smoke & water');
  if(project.id==='reconstruction')return t('海洋重建与预测','Ocean reconstruction');
  return project.title;
}
function demoHint(id){
  return ({
    ocean:t('在海面上左右移动以预览时间，拖动下方时间轴可锁定一帧。切到「研究样本」可对比参考与重建。','Move across the surface to preview time. Scrub the timeline to hold a frame. Switch to Study data to compare reference and reconstruction.'),
    houdini:t('选择 P05 的候选 1 和候选 3，比较风向与频谱误差。','Compare P05 candidates 1 and 3 to inspect the wind angle and spectral error.'),
    reel:t('拖动镜头 2 时间轴，切换成片与白模；进入详情可以接着看这一帧。','Scrub Shot 2 and switch passes. Open the breakdown to continue at this frame.'),
    reconstruction:t('拖动分隔线，对照第 1049 帧的参考和重建。','Move the divider to compare reference and reconstruction at frame 1049.'),
    inverse:t('指向或点选数据点，或用方向键比较五组回放评分。','Point to a sample, tap it, or use the arrow keys to compare five replay scores.'),
    gaussian:t('调整二维高斯核宽度，观察同一组粒子从点变成连续密度。','Change the 2D Gaussian kernel width to see a fixed set of points blend into a continuous density.')
  })[id];
}
function miniDemo(id,plate=false){
  const n=miniState[id];
  if(id==='reel')return fxPreview(fxShots().find(s=>s.id===homeFxShot));
  if(id==='inverse'){
    const readout=plate?'<div class="score-readout"><span>'+t('频谱误差','Spectral error')+'</span><output for="plate-candidate"></output><small data-choice></small></div>':'';
    return '<div class="mini-demo" data-mini="'+id+'">'+readout+'<div class="mini-picture score-plot" data-tile-interactive>'+errorPlot()+'</div>'+
      '<label class="mini-slider"><span>'+t('候选','Candidate')+'</span><input '+(plate?'id="plate-candidate" ':'')+'type="range" min="1" max="5" value="'+(n+1)+'">'+(plate?'':'<output></output>')+'</label></div>';
  }
  if(plate)return '<div class="mini-demo" data-mini="gaussian"><div class="kernel-pair">'+
    '<figure><div class="mini-picture point-plate"><canvas role="img" aria-label="'+t('固定粒子位置','Fixed particle positions')+'"></canvas></div><figcaption>'+t('粒子位置','Particle positions')+'</figcaption></figure>'+
    '<figure><div class="mini-picture density-plate"><canvas role="img" aria-label="'+t('二维高斯核叠加示意','Illustrative 2D Gaussian density')+'"></canvas></div><figcaption>'+t('核密度','Kernel density')+'</figcaption></figure></div>'+
    '<label class="mini-slider"><span>'+t('核宽','Kernel width')+'</span><input type="range" min="1" max="12" value="'+n+'"><output>σ '+n+'</output></label></div>';
  return '<div class="mini-demo" data-mini="gaussian"><div class="mini-picture density-plate"><canvas role="img" aria-label="'+t('二维高斯核叠加示意','Illustrative 2D Gaussian density')+'"></canvas></div>'+
    '<label class="mini-slider"><span>'+t('核宽','Kernel width')+'</span><input type="range" min="1" max="12" value="'+n+'"><output>σ '+n+'</output></label></div>';
}

function paintDensity(canvas,sigma,cluster=null){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  const dpr=Math.min(window.devicePixelRatio||1,2),w=r.width,h=r.height;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  const pointsOnly=sigma===0;
  c.fillStyle=pointsOnly?'#eeede6':'#111c36';c.fillRect(0,0,w,h);
  const scale=Math.min(w/280,h/96),radius=(1.2+sigma)*scale;
  const stamp=document.createElement('canvas');stamp.width=stamp.height=60;
  const pen=stamp.getContext('2d'),g=pen.createRadialGradient(30,30,0,30,30,30);
  if(pointsOnly)c.fillStyle='#1b385bb3';
  else{
    for(const u of [0,.25,.5,.75,1])g.addColorStop(u,'rgba(155,186,255,'+(u===1?0:Math.exp(-4.5*u*u)*Math.min(.7,1.8/sigma))+')');
    pen.fillStyle=g;pen.fillRect(0,0,60,60);c.globalCompositeOperation='lighter';
  }
  let seed=1049;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return (seed+.5)/4294967296}
  function drawPoint(x,y){
    if(pointsOnly)c.fillRect(x,y,1.2*scale,1.2*scale);
    else c.drawImage(stamp,x-radius,y-radius,radius*2,radius*2);
  }
  for(let i=0;i<900;i++){
    const u=random(), a=random()*Math.PI*2,z=Math.sqrt(-2*Math.log(random())),spread=Math.sin(u*Math.PI)*.085+.022;
    const x=w*(.13+.73*u+Math.cos(a)*z*spread);
    const y=h*(.63-.23*u+.17*Math.sin(u*9.2)+Math.sin(a)*z*spread*1.8);
    drawPoint(x,y);
  }
  if(cluster){
    for(let i=0;i<48;i++){
      const angle=random()*2*Math.PI, dist=Math.sqrt(-2*Math.log(random()));
      drawPoint(w*(cluster.x/100+.013*dist*Math.cos(angle)),h*(cluster.y/100+.026*dist*Math.sin(angle)));
    }
  }
  c.globalCompositeOperation='source-over';
}

function wireMiniDemos(showInverseCandidate){
  const clean=[];
  root.querySelectorAll('[data-mini]').forEach(el=>{
    const id=el.dataset.mini,range=el.querySelector('input');
    if(id==='reel'){
      clean.push(wireFxPreview(el));
    }else if(id==='inverse'){
      const svg=el.querySelector('svg'),choice=el.querySelector('[data-choice]');
      function display(n){
        range.value=n+1;
        const error=records[n][3].toFixed(2)+'%',label='C'+(n+1)+' · '+error;
        el.querySelector('output').textContent=choice?error:label;
        if(choice)choice.textContent=t('候选 ','Candidate ')+(n+1)+' / 5';
        range.setAttribute('aria-valuetext',label);
        svg.querySelectorAll('circle').forEach((dot,i)=>{dot.classList.toggle('active',i===n);dot.setAttribute('r',i===n?'6':'3.5')});
        showInverseCandidate?.(n);
      }
      const inspect=(e,pin)=>{
        const m=svg.getScreenCTM();if(!m)return;
        const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
        const next=Math.max(0,Math.min(4,Math.round((point.x-50)/64)));
        if(Number(range.value)!==next+1)display(next);
        if(pin&&miniState[id]!==next){miniState[id]=next;updateAddress()}
      };
      svg.onpointermove=e=>{if(e.pointerType==='mouse')inspect(e,!showInverseCandidate)};
      if(showInverseCandidate)svg.onpointerleave=()=>display(miniState[id]);
      svg.onclick=e=>inspect(e,true);
      range.oninput=()=>{miniState[id]=Number(range.value)-1;display(miniState[id])};display(miniState[id]);
    }else{
      const canvas=el.querySelector('.density-plate canvas'),points=el.querySelector('.point-plate canvas');
      const kernel=el.closest('[data-gs-kernel]');
      let visible=false;const draw=()=>{if(visible)paintDensity(canvas,miniState[id],kernel?gsState.cluster:null)};
      const drawBoth=()=>{if(visible&&points)paintDensity(points,0,kernel?gsState.cluster:null);draw()};
      if(kernel)clean.push(wireGaussianBrush(kernel,drawBoth));
      const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;drawBoth()},{rootMargin:'200px'});io.observe(el);
      const ro=new ResizeObserver(drawBoth);ro.observe(el);
      range.oninput=()=>{miniState[id]=Number(range.value);el.querySelector('output').textContent='σ '+range.value;draw()};
      clean.push(()=>{ro.disconnect();io.disconnect()});
    }
  });return ()=>clean.forEach(fn=>fn());
}

function loadFolioState(){
  if(page==='commercial'||page==='kia'){
    const excerpts=page==='kia'?kiaState:padState;
    excerpts.selected=Math.max(0,excerpts.cuts.indexOf(query.get(excerpts.param)));
    if(page==='kia'){
      if(routeURL.hash==='#city-film'||routeURL.hash==='#forest-film')kiaState.selected=Number(routeURL.hash==='#forest-film');
      const chapter=routeURL.hash.slice(1);
      if(['kia-overview','kia-credits',kiaState.anchor].includes(chapter))kiaState.section=chapter;
      else if(!chapter)kiaState.section=query.has('t')?kiaState.anchor:'kia-overview';
      const seconds=Number(query.get('t'));
      if(kiaState.section===kiaState.anchor&&Number.isFinite(seconds)&&seconds>=0)kiaState.times[kiaState.selected]=seconds;
    }
    if(page==='commercial'){
      const time=Number(query.get('t')),clip=padBreakdownClips()[padState.selected];
      if(Number.isFinite(time))padState.times[padState.selected]=Math.max(0,Math.min(time,(clip.count-.5)/padFPS));
    }
  }
  if((onCardWall||(page==='research'&&study==='reconstruction'))&&gentleCameras.some(c=>c[0]===query.get('inputCamera')))paperState.camera=query.get('inputCamera');
  cvFocus=({film:'film',fx:'film',tools:'research',research:'research'})[query.get('cvFocus')]||'all';
  // A copied project URL starts at the exact interaction shown on its card.
  const bounded=(key,lo,hi,fallback)=>{
    if(!query.has(key))return fallback;
    const value=Number(query.get(key));return Number.isInteger(value)&&value>=lo&&value<=hi?value:fallback;
  };
  if(page==='procedural'){
    modelState.frame=bounded('hdaFrame',0,modelClip.count-1,modelClip.cover);
    const view=query.get('view');
    modelState.view=modelState.frame>=modelClip.comparison&&['model','panel'].includes(view)?view:'full';
  }
  oceanModeChosen=['samples','schematic'].includes(query.get('mode'));
  folioMeasured=query.get('mode')==='samples'||((page==='ocean'||onCardWall)&&!oceanModeChosen&&!query.has('time'));
  state.index=bounded('frame',0,8,state.index);state.time=bounded('time',0,300,0)/10;
  state.candidate=bounded('candidate',1,5,1)-1;state.layer=query.get('layer')==='b'?'heightB':'heightA';
  const inversePage=page==='research'&&study==='inverse';
  const fromFilmTile=page==='f1160'&&query.get('from')==='archive-f1160';
  if((page==='tools'||page==='labOcean')||inversePage||onCardWall)p05Pair.difference=query.get('p05Map')==='delta';
  if(onCardWall){
    if(siteBuild && currentWallVisit){
      Object.assign(archiveChoice,currentWallVisit.choices);
      filmPreviewMode=currentWallVisit.filmMode;
      filmLoopTime=currentWallVisit.loopTime || 0;
      filmLoopPaused=Boolean(currentWallVisit.loopPaused);
    }
    miniState.houdini=bounded('p05Wipe',0,100,50);
    inverseCardState.index=bounded('waveIndex',0,95,48);
    inverseCardState.difference=query.get('waveView')==='delta';
    archiveFrames.rbd=bounded('rbdFrame',1,59,30);
    archiveCuts.rbd=bounded('rbdCut',0,100,50);
  }
  if(page==='home'||fromFilmTile){
    const entryFrame=fromFilmTile?bounded('shotFrame',1,101,13):13;
    archiveFrames.f1160=bounded('filmFrame',1,101,entryFrame);
    archiveCuts.f1160=bounded('filmCut',0,100,50);
  }
  if(siteBuild && (onCardWall||page==='labOcean')){
    sweepState.parameter=Math.max(0,sweepParameters.findIndex(p=>p.key===query.get('sweep')));
    sweepState.level=onCardWall?bounded('sweepLevel',0,2,1):bounded('sweepLevel',0,3,3);
    sweepState.frame=bounded('sweepSample',0,95,48);
    if(onCardWall){
      fluidCardState.panel=routeURL.hash==='#p05-replay'||query.get('labDemo')==='replay'?'replay':'sweep';
      fluidCardState.view=['clay','pair'].includes(query.get('sweepView'))?query.get('sweepView'):'render';
    }
  }
  if(onCardWall||page==='tools'||page==='labOcean'){
    p05Pair.other=bounded('versus',1,5,5)-1;
    if(p05Pair.other===state.candidate)p05Pair.other=state.candidate===4?0:4;
    p05Pair.side=query.get('p05Side')==='b'?'b':'a';
  }
  const frame=bounded('p05Frame',1097,1287,1193);
  state.p05Index=frame%2===1?(frame-1097)/2:48;
  const sample=window.oceanSamples.frames.findIndex(f=>f.id===Number(query.get('sample')));
  if(page==='ocean'||onCardWall){
    if(page==='ocean'&&sample>=0)state.index=sample;
    oceanProbe.row=bounded('row',1,window.oceanSamples.height,23)-1;
    oceanProbe.column=bounded('column',1,window.oceanSamples.width,58)-1;
  }
  paperState.frame=sample<0?4:sample;paperState.column=bounded(onCardWall?'paperColumn':'column',1,window.oceanSamples.width,58)-1;
  paperState.mode=['reference','reconstruction','delta','plan'].includes(query.get('map'))?query.get('map'):'split';
  paperState.panel=['camera','profile'].includes(query.get('paperPanel'))?query.get('paperPanel'):'surface';
  miniState.reconstruction=bounded('split',0,100,50);
  miniState.inverse=bounded('point',0,4,inversePage?2:0);miniState.gaussian=bounded('sigma',1,12,3);
  inverseComparison=bounded('versus',1,5,5)-1;
  inverseProbe.column=bounded('invCol',1,96,31);inverseProbe.row=bounded('invRow',1,48,25);
  const onHome=onCardWall;
  const requestedMedium=query.get('media');
  const smokeLink=['c00',...gsCameras,...gsHdCameras].includes(query.get('cam'))||query.has('smoke');
  const legacySmokeView=['compare','wipe','gsX','gsY'].some(key=>query.has(key))&&!query.has('waterFrame');
  gsState.medium=(onHome?['smoke','water']:['smoke','water','kernel']).includes(requestedMedium)
    ?requestedMedium:(onHome&&!smokeLink&&!legacySmokeView?'water':'smoke');
  // Older study links specified an Unreal comparison layer with an implicit camera 029.
  gsState.camera=['c00',...gsCameras,...gsHdCameras].includes(query.get('cam'))?query.get('cam'):(query.has('smoke')?'029':onHome?'030-HD':'c00');
  gsState.smoke=['grade','gradePair','png','vdb'].includes(query.get('smoke'))?query.get('smoke'):(onHome&&gsCameras.includes(gsState.camera)?'gradePair':'raw');
  gsState.water=query.get('water')==='png'?'png':'gs';
  // A previously shared media=water link without a frame played from 1048.
  gsState.frame=bounded('waterFrame',1048,1095,onHome&&requestedMedium!=='water'?gsCardCoverFrame:1048)-1048;
  const views=onHome?['wipe']:['wipe','pair','detail','solo'];
  gsState.view=views.includes(query.get('compare'))?query.get('compare'):views[0];
  if(gsState.medium!=='kernel'){
    const start=gsFocusDefaults[gsState.medium];
    gsFocus[gsState.medium]={x:bounded('gsX',0,100,start.x),y:bounded('gsY',0,100,start.y)};
  }
  gsState.cut=bounded('wipe',0,100,50);
  const cx=bounded('cx',0,100,-1),cy=bounded('cy',0,100,-1);
  gsState.cluster=cx>=0&&cy>=0?{x:cx,y:cy}:null;
  // The team studies entry on the CV opens its original OceanBox breakdown.
  if(page==='cv'&&!query.has('shot'))return;
  const shots=projectShots();
  const chapterShot=page==='f1160'&&shots.find(s=>'#'+s.id===routeURL.hash);
  if(chapterShot){
    Object.assign(fxState,filmShotState(chapterShot,routeURL));
    return;
  }
  const selected=shots.find(s=>s.id===(page==='home'?homeFxShot:query.get('shot')))||shots[0];
  fxState.shot=selected.id;
  fxState.pass=(selected.passes.find(p=>p[0]===query.get('pass'))||selected.passes[0])[0];
  if(page==='home'||query.get('from')==='fx-card')miniState.reel=bounded('fxWipe',0,100,fxState.pass==='clay'?100:50);
  fxState.frame=bounded('shotFrame',selected.start,selected.start+selected.count-1,page==='home'||(page==='f1160'&&selected.id===homeFxShot)?homeFxFrame:(selected.entryFrame??selected.start))-selected.start;
}
function visitURL(href){
  const url=new URL(href,location.href);
  if(url.origin!==location.origin||(!siteBuild&&url.searchParams.get('layout')!=='folio'))return url.href;
  const pluginURL=siteBuild?/\/(?:ocean-parameter-lab|parameter-lab-ocean)(?:-zh)?\.html$/.test(url.pathname):url.searchParams.get('p')==='tools';
  const oceanURL=siteBuild?/\/oceanscope(?:-en)?\.html$/.test(url.pathname):url.searchParams.get('p')==='ocean';
  if(oceanURL&&page==='ocean'){
    const current=new URL(location.href).searchParams;
    for(const key of ['flowStep','flowBranch','flowProbe','flowAxis','flowLayer','flowInput','flowMetric','flowScreen','flowOverlay','flowFrame','flowCut','flowThreshold']){
      if(current.has(key))url.searchParams.set(key,current.get(key));
    }
  }
  if (page==='labOcean' && /parameter-lab-ocean(?:-zh)?\.html$/.test(url.pathname)) {
    for (const [key, value] of new URL(location.href).searchParams) {
      if (key.startsWith('labFlow')) url.searchParams.set(key, value);
    }
  }
  if(page==='labMilk' && /parameter-lab-milk(?:-zh)?\.html$/.test(url.pathname)){
    for(const [key,value] of new URL(location.href).searchParams){
      if(key.startsWith('milk'))url.searchParams.set(key,value);
    }
  }
  const inverseURL=siteBuild?/\/inverse-waves(?:-zh)?\.html$/.test(url.pathname):url.searchParams.get('p')==='research'&&url.searchParams.get('study')==='inverse';
  if(inverseURL&&page==='research'&&study==='inverse'){
    const current=new URL(location.href);
    for(const key of ['milkCamera','milkPosition','milkClipFrame']){
      if(current.searchParams.has(key))url.searchParams.set(key,current.searchParams.get(key));
    }
  }
  const gaussianURL=siteBuild?/\/gaussian-media(?:-zh)?\.html$/.test(url.pathname):url.searchParams.get('p')==='research'&&url.searchParams.get('study')==='gaussian';
  const fxURL=siteBuild?/\/(?:fx-work|shot2-(?:en|zh))\.html$/.test(url.pathname):url.searchParams.get('p')==='fx';
  const cvURL=siteBuild?/\/cv(?:-zh)?\.html$/.test(url.pathname):url.searchParams.get('p')==='cv';
  const homeURL=siteBuild?url.pathname===new URL(routes('home'),location.href).pathname:url.searchParams.get('p')==='home';
  const wallURL=homeURL||(siteBuild&&url.pathname===new URL(routes('researchTools')).pathname);
  const homePreview=homeURL&&(page==='home'||url.hash==='#fx-shot2')&&fxState.shot===homeFxShot;
  const filmPage=(page==='f1160'||page==='rbd')&&url.pathname===new URL(routes(page),location.href).pathname;
  const fxShot=fxURL||homePreview||filmPage?fxShots().find(s=>s.id===fxState.shot):null;
  const gaussianMode=gsState.medium;
  const gaussianHome=wallURL&&onCardWall;
  const keepGaussian=gaussianURL||gaussianHome;
  const defaultWaterCard=gaussianHome&&gaussianMode==='water'&&1048+gsState.frame===gsCardCoverFrame&&gsState.cut===50;
  const includeSmokeCamera=gaussianHome||gsState.camera!=='c00'||(gaussianURL&&gsState.smoke!=='raw');
  const onInverse=page==='research'&&study==='inverse';
  const wallState=onCardWall&&wallURL,fromWaveCard=onCardWall&&inverseURL;
  let paperCandidate=2;
  if(onInverse||onCardWall)paperCandidate=miniState.inverse;
  if(page==='tools'||page==='labOcean')paperCandidate=state.candidate;
  const pluginCandidate=pluginURL&&onInverse?miniState.inverse:state.candidate;
  const otherCandidate=onInverse?inverseComparison:p05Pair.other;
  const pluginOther=otherCandidate!==pluginCandidate?otherCandidate:pluginCandidate===4?0:4;
  const keepSketch=(oceanURL||wallURL)&&(oceanModeChosen||page==='ocean'||state.time>0||(oceanURL&&onCardWall));
  const values={mode:folioMeasured?'samples':keepSketch?'schematic':null,frame:!oceanURL&&state.index!==4?state.index:null,
    cvFocus:cvURL&&cvFocus!=='all'?cvFocus:null,
    shot:fxShot?fxShot.id:null,pass:fxShot?fxState.pass:null,shotFrame:fxShot?fxShot.start+fxState.frame:null,
    fxWipe:(homePreview||(fxURL&&url.searchParams.get('from')==='fx-card'))&&miniState.reel!==50?miniState.reel:null,
    from:fxURL&&(url.searchParams.get('from')==='fx-card'||(page==='fx'&&query.get('from')==='fx-card'))?'fx-card':null,
    media:gaussianHome?(defaultWaterCard?null:gaussianMode):(gaussianURL&&gaussianMode!=='smoke'?gaussianMode:null),cam:keepGaussian&&gaussianMode==='smoke'&&includeSmokeCamera?gsState.camera:null,
    smoke:keepGaussian&&gaussianMode==='smoke'&&gsState.smoke!=='raw'?gsState.smoke:null,water:keepGaussian&&gaussianMode==='water'&&gsState.water!=='gs'?gsState.water:null,
    waterFrame:keepGaussian&&!defaultWaterCard&&gsState.frame?1048+gsState.frame:null,
    compare:gaussianURL&&gsState.view!=='wipe'?gsState.view:null,wipe:keepGaussian&&gsState.cut!==50?gsState.cut:null,
    gsX:keepGaussian&&gaussianMode!=='kernel'&&gsState.view==='detail'?gsFocus[gaussianMode].x:null,
    gsY:keepGaussian&&gaussianMode!=='kernel'&&gsState.view==='detail'?gsFocus[gaussianMode].y:null,
    cx:gaussianURL&&gsState.cluster?gsState.cluster.x:null,cy:gaussianURL&&gsState.cluster?gsState.cluster.y:null,
    filmFrame:wallState&&archiveFrames.f1160!==13?archiveFrames.f1160:null,rbdFrame:wallState&&archiveFrames.rbd!==30?archiveFrames.rbd:null,
    filmCut:wallState&&archiveCuts.f1160!==50?archiveCuts.f1160:null,rbdCut:wallState&&archiveCuts.rbd!==50?archiveCuts.rbd:null,
    waveIndex:wallState&&inverseCardState.index!==48?inverseCardState.index:null,waveView:wallState&&inverseCardState.difference?'delta':null,
    p05Frame:fromWaveCard?1097+2*inverseCardState.index:pluginURL||inverseURL||(wallURL&&onCardWall&&state.p05Index!==48)?1097+state.p05Index*2:null,
    p05Wipe:wallURL&&onCardWall&&miniState.houdini!==50?miniState.houdini:null,
    versus:fromWaveCard?(paperCandidate===4?3:5):pluginURL||wallState?pluginOther+1:inverseURL?((page==='tools'||page==='labOcean')?p05Pair.other:inverseComparison)+1:null,
    p05Map:(fromWaveCard?inverseCardState.difference:(pluginURL||inverseURL||wallState)&&p05Pair.difference)?'delta':null,p05Side:(pluginURL||wallState)&&p05Pair.side==='b'?'b':null,
    invCol:inverseURL?inverseProbe.column:null,invRow:inverseURL?inverseProbe.row:null,
    sample:oceanURL&&(folioMeasured||page==='ocean')?window.oceanSamples.frames[state.index].id:wallState&&paperState.frame!==4?window.oceanSamples.frames[paperState.frame].id:null,
    row:(oceanURL||wallURL)&&oceanProbe.row!==22?oceanProbe.row+1:null,
    column:(oceanURL||wallURL)&&oceanProbe.column!==57?oceanProbe.column+1:null,
    map:wallState&&paperState.mode!=='split'?paperState.mode:null,
    paperPanel:wallState&&paperState.panel!=='surface'?paperState.panel:null,
    paperColumn:wallState&&paperState.column!==57?paperState.column+1:null,
    inputCamera:wallState&&paperState.camera!=='29'?paperState.camera:null,
    time:state.time?Math.round(state.time*10):null,candidate:pluginURL||pluginCandidate?pluginCandidate+1:null,
    layer:state.layer==='heightB'?'b':null,split:miniState.reconstruction!==50?miniState.reconstruction:null,
    point:inverseURL?paperCandidate:miniState.inverse||null,
    sigma:miniState.gaussian!==3?miniState.gaussian:null,filter:category!=='all'?category:null};
  if(siteBuild && (onCardWall||page==='labOcean')&&(wallURL||pluginURL)){
    values.sweep=sweepState.parameter?sweepParameters[sweepState.parameter].key:null;
    values.sweepLevel=sweepState.level!==(wallURL?1:3)?sweepState.level:null;
    values.sweepSample=sweepState.frame!==48?sweepState.frame:null;
    if(onCardWall&&wallURL){
      values.labDemo=fluidCardState.panel==='replay'?'replay':null;
      values.sweepView=fluidCardState.view==='render'?null:fluidCardState.view;
    }
  }
  Object.entries(values).forEach(([k,v])=>{if(v===null)url.searchParams.delete(k);else url.searchParams.set(k,v)});
  if(page==='f1160'&&query.get('from')==='archive-f1160'&&(filmPage||(homeURL&&url.hash==='#archive-f1160'))){
    if(filmPage)url.searchParams.set('from','archive-f1160');
    let frame=archiveFrames.f1160,cut=archiveCuts.f1160;
    if(fxState.shot===homeFxShot){
      frame=fxState.frame+1;
      if(fxState.pass==='clay'&&cut>=50)cut=Math.min(49,100-cut);
      if(fxState.pass==='final'&&cut<50)cut=100-cut;
      archiveFrames.f1160=frame;archiveCuts.f1160=cut;
    }
    url.searchParams.set('filmFrame',frame);
    url.searchParams.set('filmCut',cut);
  }
  if(page==='procedural'&&(/\/sci-fi-gun(?:-zh)?\.html$/.test(url.pathname)||url.searchParams.get('p')==='procedural')){
    if(modelState.frame!==modelClip.cover)url.searchParams.set('hdaFrame',modelState.frame);
    if(modelState.view!=='full')url.searchParams.set('view',modelState.view);
  }
  if(siteBuild&&fxURL)url.pathname=new URL(fxShot?.id===homeFxShot?'projects/shot2-'+lang+'.html':'projects/fx-work.html',siteBase).pathname;
  return url.href;
}
function wireFolioNavigation(){
  const save=()=>{if(location.protocol!=='file:')updateAddress()};
  // Rebuild the wall link in the current language using the home entry's
  // own settings. Some detail pages also have a separate route back to a tool.
  let wallBack;
  function wallBackURL(){
    const home=new URL(routes(currentWallVisit.origin==='researchTools'?'researchTools':'home'),location.href);
    home.search=currentWallVisit.search;
    home.searchParams.set('lang',lang);
    home.hash=currentWallVisit.card;
    if(page==='f1160'&&currentWallVisit.card==='archive-f1160'&&query.get('from')==='archive-f1160'){
      const shotReturn=new URL(visitURL(home.href));
      for(const key of ['filmCut','filmFrame'])home.searchParams.set(key,shotReturn.searchParams.get(key));
    }
    return home.href;
  }
  if(siteBuild&&!onCardWall&&currentWallVisit){
    const homePath=new URL(routes('home'),location.href).pathname;
    wallBack=[...root.querySelectorAll('.back-wall')].find(link=>link.pathname===homePath);
    if(!wallBack){
      wallBack=document.createElement('a');
      wallBack.className='back-wall';
      root.querySelector('main').prepend(wallBack);
    }
    wallBack.textContent='← '+t('返回原作品卡','Back to the project card');
    wallBack.href=wallBackURL();
  }
  const prepare=e=>{
    const a=e.target.closest('a[href]');
    if(!a||a.getAttribute('href').startsWith('#')||a.origin!==location.origin)return;
    if((siteBuild&&a.search)||a.search.includes('layout=folio')){
      save();
      if(a===wallBack)a.href=wallBackURL();
      else if(!a.matches('[data-fixed-shot], [data-fixed-view]'))a.href=visitURL(a.href);
      if(!siteBuild||e.type!=='click'||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||
          a.hasAttribute('download')||a.target&&a.target!=='_self'||a.pathname===location.pathname)return;
      if(a===wallBack){
        handOffWallVisit(a.href,currentWallVisit,true);
      }else if(onCardWall){
        const card=a.closest('[data-project-tile], [data-archive-project]');
        const title=card?.querySelector('h2 a, h3 a');
        if(!title){
          history.replaceState({...history.state,wallVisit:null},'');
          return;
        }
        const keepHeading=card.id==='archive-f1160'&&location.hash==='#selected-work'&&Boolean(a.closest('h3'));
        const visit={origin:page,card:card.id,search:location.search,top:title.getBoundingClientRect().top,
          keyboard:e.detail===0 && document.activeElement===a,keepHeading,choices:{...archiveChoice},
          filmMode:filmPreviewMode,loopTime:root.querySelector('[data-loop-screen] video')?.currentTime,loopPaused:filmLoopPaused};
        history.replaceState({...history.state,wallVisit:visit},'',location.search+(keepHeading?'#selected-work':'#'+card.id));
        handOffWallVisit(a.href,visit,false);
      }
    }
  };
  function go(e){
    const anchor=e.target.closest('a[href]');
    if(anchor&&e.type==='click'&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&
      anchor.origin===location.origin&&anchor.pathname===location.pathname&&anchor.search===location.search&&
      ['#work','#contact','#archive'].includes(anchor.hash)){
      const target=document.getElementById(anchor.hash.slice(1));
      if(target){
        e.preventDefault();
        if(location.protocol!=='file:')history.replaceState(history.state,'',anchor.href);
        target.focus({preventScroll:true});
        // A long glide to the footer wakes every video and 3D card along the way.
        const jumpToFooter=anchor.hash==='#contact'&&target.getBoundingClientRect().top>2*innerHeight;
        const instant=jumpToFooter||matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({behavior:instant?'instant':'smooth',block:'start'});
        return;
      }
    }
    if(e.type==='click'&&e.target.closest('[data-layer],#play')){save();return}
    const tile=e.target.closest('[data-project-tile]');
    if(!tile||e.defaultPrevented||e.target.closest(interactiveInTile)||window.getSelection()?.toString())return;
    if(e.type==='click'&&e.button!==0||e.type==='auxclick'&&e.button!==1)return;
    save();const link=tile.querySelector('.tile-link');
    link.href=visitURL(link.href);
    e.preventDefault();
    if(e.button===1||e.ctrlKey||e.shiftKey||e.metaKey)window.open(link.href,'_blank','noopener');
    else link.click();
  }
  function suppressAutoScroll(e){
    if(e.button===1&&e.target.closest('[data-project-tile]')&&!e.target.closest(interactiveInTile))e.preventDefault();
  }
  // Capture native link activations too, including keyboard and middle click.
  ['pointerdown','click','auxclick','contextmenu','keydown'].forEach(name=>root.addEventListener(name,prepare,true));
  root.addEventListener('mousedown',suppressAutoScroll);
  root.addEventListener('click',go);root.addEventListener('auxclick',go);
  root.addEventListener('change',save);
  return ()=>{['pointerdown','click','auxclick','contextmenu','keydown'].forEach(name=>root.removeEventListener(name,prepare,true));root.removeEventListener('mousedown',suppressAutoScroll);root.removeEventListener('click',go);root.removeEventListener('auxclick',go);root.removeEventListener('change',save)};
}
