'use strict';

function studyNotes() {
  return [
    {
      id:'reconstruction', title:t('海洋重建与预测','Ocean reconstruction and forecasting'),
      summary:t('用同帧对照检查多视角水面重建。','Inspect a reconstructed sea surface against a matched reference frame.'),
      question:t('从多个机位观察同一片海面，能恢复出多少水面形状？','How much of a moving surface can we recover from several views?'),
      evidence:t('Gentle 案例有九个公开采样帧。选定一帧后，可以在同一机位切换参考与重建水面。预测是下一阶段的研究方向。','Nine sampled frames are available for the Gentle case. Compare the reference and reconstruction from the same viewpoint. Forecasting is a subsequent research direction.'),
      artwork:'study-contours.webp'
    },
    {
      id:'inverse', title:t('从参考海浪反推 Houdini 参数','Inferring Houdini parameters from waves'),
      summary:t('比较五组候选海况的回放与频谱误差。','Compare the replays and spectral errors of five candidate sea states.'),
      question:t('给定参考海浪，哪组 Houdini 参数能产生接近目标的海况？','Which Houdini settings produce a sea state close to the reference?'),
      evidence:t('P05 的五组候选均有回放记录与复算评分。可以逐组比较振幅、风速、风向与频谱误差。','Five P05 candidates have recorded replays and recomputed scores. Inspect amplitude, wind speed, wind direction and spectral error for each one.')
    },
    {
      id:'gaussian', title:t('烟雾与水体的高斯表示','Gaussian representations of smoke and water'),
      summary:t('研究体积效果在不同机位下的外观。','Study the appearance of volumetric effects across camera views.'),
      question:t('把烟雾和水体换成高斯表示后，从不同机位还能看到哪些细节？','Which details remain visible from different viewpoints in a Gaussian representation?'),
      evidence:t('研究涉及烟雾与水体，以及 Unreal 中的同机位烟雾对照。当前封面为点云示意，正式页将展示配对镜头与采集条件。','The study covers smoke and water and matched-view smoke comparisons in Unreal. The cover is a point-cloud illustration. Paired shots and capture conditions are planned for the full page.'),
      artwork:'study-smoke.webp'
    }
  ];
}

function errorPlot() {
  const points = records.map((r,i)=>[50+i*64,105-(r[3]-12)*30]);
  const ticks = [12,13,14,15];
  const grid = ticks.map((value,i)=>'<path d="M40 '+(105-i*30)+'H325"/><text x="32" y="'+(109-i*30)+'" text-anchor="end">'+value+'%</text>').join('');
  const dots = points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3.5"/><text x="'+x+'" y="126" text-anchor="middle">C'+(i+1)+'</text>').join('');
  return '<svg class="error-plot" viewBox="0 0 348 138" role="img" aria-label="'+t('P05 五组候选的频谱误差','Spectral errors of the five P05 candidates')+'">'+grid+
    '<polyline points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+dots+'</svg>';
}

function filterLabels() {
  return {all:t('全部','All'),tools:t('工具','Tools'),research:t('研究','Research'),fx:t('特效','FX')};
}

function wallProjects() {
  const wave='<canvas class="cover-wave" aria-label="'+t('蓝色线框海面示意','Blue wireframe ocean illustration')+'" role="img"></canvas>';
  const picture=(src,alt)=>'<img src="'+src+'" alt="'+alt+'">';
  const papers=studyNotes().map(p=>({
    group:'research', id:p.id, label:t('在研论文','Ongoing study'), title:p.title, summary:p.summary, href:routes('research','b',p.id),
    media:p.artwork?picture(p.artwork,t('课题示意封面','Illustrative study cover')):errorPlot()
  }));
  return [
    {group:'tools',id:'ocean',label:t('浏览器 Demo','Web demo'),title:'OceanScope',summary:t('逐帧对照参考海面与重建结果。','Compare reference and reconstructed surfaces frame by frame.'),href:routes('ocean','b'),media:wave},
    {group:'tools',id:'houdini',label:t('Houdini AI 插件','Houdini AI plug-in'),title:'Ocean Parameter Lab',summary:t('从参考海浪反推参数，回看五组候选海况。','Infer sea-state parameters and inspect five recorded candidates.'),href:routes('tools','a'),media:picture('p05-native.jpg',t('Houdini 原生回放窗口','Native Houdini replay panel'))},
    {group:'fx',id:'reel',label:t('特效 · 片单筹备中','FX · Reel in preparation'),title:t('FX 作品集','FX Portfolio'),summary:t('成片、模拟层与镜头制作拆解。','Final shots, simulation passes and shot breakdowns.'),href:routes('fx','c'),media:picture('reel-cover.webp',t('FX Reel 设计封面','FX reel cover study'))},
    ...papers
  ];
}

function projectWall() {
  const projects=wallProjects();
  const labels=filterLabels();
  return '<div class="wall-head"><h1>'+t('作品与研究','Work &amp; Research')+'</h1><div class="wall-rule"></div><div class="wall-filters" role="group" aria-label="'+t('筛选项目','Filter projects')+'">'+
    Object.entries(labels).map(([key,value])=>'<button type="button" data-filter="'+key+'" aria-pressed="'+(category===key)+'">'+value+'</button>').join('')+'</div></div>'+
    '<div class="wall-grid">'+projects.map(p=>'<article class="wall-card" id="card-'+p.id+'" data-group="'+p.group+'" '+(category!=='all'&&category!==p.group?'hidden':'')+'>'+
      '<div class="cover">'+p.media+(p.id==='ocean'?'<button type="button" class="cover-play" aria-pressed="false"></button>':'')+'</div>'+
      '<div class="card-kind">'+p.label+'</div><h2><a href="'+p.href+'">'+p.title+'</a></h2><div class="card-foot"><p>'+p.summary+'</p><span aria-hidden="true">→</span></div></article>').join('')+
    '</div><p class="visually-hidden" role="status" id="wall-status"></p>';
}

let coverTime=0,coverPlaying=false;
function wireWall() {
  const canvas=root.querySelector('.cover-wave');
  const button=root.querySelector('.cover-play');
  let frame=0,previous=0,lastPaint=0;
  function paint() {window.drawSurface(canvas,{mode:'wave',phase:coverTime*Math.PI/15});}
  function updateButton(){
    button.textContent=coverPlaying?t('Ⅱ　暂停','Ⅱ　Pause'):t('▷　播放示意','▷　Play preview');
    button.setAttribute('aria-pressed',String(coverPlaying));
  }
  function tick(now){
    if(!coverPlaying)return;
    if(previous)coverTime=(coverTime+Math.min(now-previous,100)/1000)%30;
    previous=now;
    if(now-lastPaint>75){paint();lastPaint=now;}
    frame=requestAnimationFrame(tick);
  }
  function playback(on){
    coverPlaying=on;cancelAnimationFrame(frame);previous=0;updateButton();
    if(on)frame=requestAnimationFrame(tick);
  }
  function applyFilter(key) {
    category=key;
    const buttons=root.querySelectorAll('[data-filter]');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
    let count=0;
    root.querySelectorAll('.wall-card').forEach(card=>{
      card.hidden=key!=='all'&&card.dataset.group!==key;
      if(!card.hidden)count++;
    });
    if(key!=='all'&&key!=='tools')playback(false);
    root.querySelector('#wall-status').textContent=t('显示 '+count+' 个项目',count+' projects shown');
    updateAddress();
  }
  root.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>applyFilter(b.dataset.filter));
  button.onclick=()=>playback(!coverPlaying);
  const observer=new ResizeObserver(paint);observer.observe(canvas.parentElement);
  const visibility=()=>{if(document.hidden)playback(false);};
  document.addEventListener('visibilitychange',visibility);
  paint();playback(coverPlaying);
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);};
}
