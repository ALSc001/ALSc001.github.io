'use strict';

let folioMeasured=false;
let oceanModeChosen=false;
let introSeen=false;
function folioModes(){
  return '<div class="folio-modes" role="group" aria-label="'+t('海面来源','Surface source')+'">'+
    [t('示意','Schematic'),t('公开采样','Samples')].map((s,i)=>'<button type="button" data-folio-mode="'+i+'" aria-pressed="'+(folioMeasured===Boolean(i))+'">'+s+'</button>').join('')+'</div>';
}
function wireFolioModes(){
  root.querySelectorAll('[data-folio-mode]').forEach(b=>b.onclick=()=>{
    const measured=b.dataset.folioMode==='1';oceanModeChosen=true;
    if(measured===folioMeasured){updateAddress();return}
    state.playing=false;folioMeasured=measured;updateAddress();render();
    root.querySelector('[data-folio-mode="'+Number(measured)+'"]').focus({preventScroll:true});
  });
}
const githubProfile='https://github.com/ALSc001';
const oceanRepo=githubProfile+'/oceanscope-demo-v2';
const portfolioArchive='https://www.scoutl.com/';
const studioEmail='scoutalchemist001@gmail.com';
const homeAnchor=id=>(page==='home'?'':routes('home'))+'#'+id;
const inkDot='<span class="ink-dot" aria-hidden="true">.</span>';
function folioHeader(){
  return '<header class="mast folio-mast" data-astro-transition-persist="folio-nav"><div class="folio-bar"><a class="folio-signature" href="'+routes('home')+'" aria-label="'+t('ALSc001 首页','ALSc001 home')+'">als'+inkDot+'</a>'+
    '<nav aria-label="'+t('主导航','Main navigation')+'"><a href="'+homeAnchor('work')+'">'+t('作品','work')+'</a><a href="'+routes('cv')+'" '+(page==='cv'?'aria-current="page"':'')+'>'+t('关于','about')+'</a>'+
    '<a href="'+githubProfile+'" target="_blank" rel="noopener">GitHub</a><a class="nav-contact" href="'+homeAnchor('contact')+'">'+t('联系','say hi')+'</a></nav>'+
    '<button class="language" data-language aria-label="'+t('Switch to English','切换到中文')+'"><span lang="zh-CN" class="'+(lang==='zh'?'selected':'')+'">中</span> / <span lang="en" class="'+(lang==='en'?'selected':'')+'">EN</span></button></div></header>';
}
function folioFooter(){
  return '<footer class="folio-colophon"><span>ALSc001</span><nav aria-label="'+t('页脚','Footer')+'"><a href="'+routes('projects')+'">'+t('项目目录','Project index')+'</a><a href="'+routes('cv')+'">CV</a><a href="'+githubProfile+'">GitHub ↗</a></nav></footer>';
}
function folioHero(){
  const name=[...'ALSc001'].map((c,i)=>'<span style="--order:'+i+'">'+c+'</span>').join('');
  const entrance=introSeen?'':' enter';introSeen=true;
  return '<section class="artist-intro'+entrance+'" aria-labelledby="artist-name"><p class="artist-role">'+t('FX 艺术家 · 图形学研究者','FX artist · graphics researcher')+'</p>'+
    '<h1 id="artist-name" aria-label="ALSc001" translate="no"><span aria-hidden="true">'+name+'</span></h1>'+
    '<p class="artist-bio">'+t('我是 Scout Liao。我用 Houdini 做特效，也做动态图形设计，现在研究海浪的重建与控制。','I’m Scout Liao. I make effects in Houdini, design motion graphics and study how ocean surfaces can be reconstructed and controlled.')+'</p>'+
    '<div class="artist-actions"><span class="artist-status"><i aria-hidden="true"></i>'+t('三项研究进行中','Three studies in progress')+'</span>'+
    '<a href="#contact">'+t('项目交流','Get in touch')+'</a><a href="'+routes('cv')+'">'+t('个人履历','View CV')+' →</a>'+
    '<a href="'+githubProfile+'" target="_blank" rel="noopener">GitHub ↗</a><a href="#archive">'+t('往期作品','Portfolio archive')+' ↓</a></div>'+
    '<a class="scroll-cue" href="#work">'+t('向下浏览','Scroll')+' <span aria-hidden="true">↓</span></a></section>';
}

function archiveCard(){
  const cover=siteBuild?siteAsset('fx/f1160-cover.webp'):'../../public/fx/f1160-cover.webp';
  return `<section id="archive" class="archive-card" tabindex="-1" aria-labelledby="archive-heading">
    <div class="archive-lead"><figure><img src="${cover}" width="760" height="681" loading="lazy" alt="${t('《F1160》中两个机器人在雪地相遇。','Two robots meet in the snow in F1160.')}"><figcaption>F1160 · ${t('毕业作品','Graduation film')}</figcaption></figure>
    <div class="archive-copy"><p class="artist-role">Scout Liao / scoutl.com</p>
    <h2 id="archive-heading">${t('往期作品','Portfolio archive')}${inkDot}</h2>
    <p>${t('从毕业短片《F1160》到商业广告与动画片头。旧站收录了我的特效、CG 综合制作和动态图形作品。','From my graduation film F1160 to commercials and animated titles. Explore my FX, CG generalist and motion design reels on the original portfolio.')}</p>
    <div class="archive-actions"><button type="button" data-archive-toggle aria-expanded="false" aria-controls="archive-view">${t('在本页浏览','Browse here')} ↓</button>
    <a href="${portfolioArchive}" target="_blank" rel="noopener">${t('打开原站','Open original site')} ↗</a></div></div></div>
    <div id="archive-view" hidden></div>
    <article id="archive-rbd" class="archive-project" aria-labelledby="archive-rbd-title">
      <div><p class="artist-role" translate="no">Houdini RBD · 24 fps</p>
      <h3 id="archive-rbd-title">${t('《失控玩家》镜头复现','Free Guy shot recreation')}</h3>
      <p>${t('59 帧左右对照。第 30 帧附近，留意红车周围碎片的轮廓。','A 59-frame side-by-side study. Around frame 30, look at the shapes of the fragments around the red car.')}</p></div>
      <div class="archive-actions">
        <a data-fixed-shot href="${routes('fx')}&amp;shot=free-guy-rbd&amp;shotFrame=30#breakdown">${t('从第 30 帧看对照','Compare from frame 30')} →</a>
        <a href="https://www.scoutl.com/raylux-2-1" target="_blank" rel="noopener">${t('看旧站制作过程','See the original breakdown')} ↗</a>
      </div>
    </article></section>`;
}

function profileTiles(){
  return '<div class="profile-tiles"><article data-profile-link><h2>'+t('关于我','About')+inkDot+'</h2><p>'+t('从特效镜头到水面重建，我关注模拟中的运动怎样变成画面。','From effects shots to ocean reconstruction, I study how simulated motion translates to images.')+'</p><a class="tile-link" href="'+routes('cv')+'">'+t('关于与履历','About & CV')+' →</a></article>'+
    '<article><h2>'+t('近况','Now')+inkDot+'</h2><p>'+t('正在 Houdini 中比较海浪参数回放，同时整理三项流体研究。','I’m comparing wave-parameter replays in Houdini and documenting three fluid research projects.')+'</p><a href="'+routes('tools')+'">Ocean Parameter Lab →</a></article>'+
    '<article><h2>GitHub'+inkDot+'</h2><p>'+t('OceanScope 的公开演示与水面样本。','The public OceanScope demo and sampled water surfaces.')+'</p><a href="'+oceanRepo+'" target="_blank" rel="noopener">oceanscope-demo-v2 ↗</a></article>'+
    '<article id="contact" tabindex="-1"><h2>'+t('项目交流','Get in touch')+inkDot+'</h2><p>'+t('聊特效镜头、动态图形或流体研究，欢迎给我写信。','For FX shots, motion design or fluid research, send me an email.')+'</p><a href="mailto:'+studioEmail+'">'+studioEmail+'</a> <a href="'+oceanRepo+'/issues" target="_blank" rel="noopener">OceanScope Issues ↗</a></article></div>';
}

function oceanErrorChart(){
  const samples=window.oceanFrameErrors();
  const ceiling=Math.ceil(Math.max(...samples.map(s=>s.mean||0))/.005)*.005||.005;
  const bars=samples.map(s=>'<span style="--height:'+(100*(s.mean||0)/ceiling)+'%"><i></i><small>'+s.frame+'</small></span>').join('');
  return '<figure class="ocean-error"><figcaption>'+t('两幅水面的平均绝对高度差','Mean absolute height difference')+'</figcaption>'+
    '<div class="error-plot-row"><p><strong data-error-value></strong><small>'+t('源数据单位','source units')+'</small></p>'+
    '<div class="error-bars" data-inspect-errors tabindex="0" role="slider" aria-label="'+t('按采样帧查看高度差','Inspect height difference by frame')+'" aria-valuemin="0" aria-valuemax="'+(samples.length-1)+'">'+bars+'</div></div></figure>';
}

const oceanProbe={row:22,column:57};

function oceanTransectSection(){
  return `<section class="paper-section ocean-profile" data-ocean-transect aria-labelledby="transect-title">
    <div class="paper-section-title"><h3 id="transect-title">${t('沿剖线读数','Height along the transect')}</h3>
      <label class="ocean-row-control"><span>${t('剖线行','Transect row')}</span>
        <input data-ocean-row type="range" min="1" max="${window.oceanSamples.height}" value="${oceanProbe.row+1}"><output></output>
      </label>
    </div>
    ${transectChart()}
    <div class="ocean-profile-foot"><span>${t('源高度单位 · 高度差 = 重建 − 参考','Source height units · difference = reconstruction − reference')}</span>
      <button type="button" data-share-transect>${t('复制此视图链接','Copy link to this view')}</button>
      <span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}">
    </div></section>`;
}

function wireOceanTransect(section,canvas,redraw,pause){
  const overlay=canvas.parentElement.querySelector('.ocean-transect-overlay');
  const rowControl=section.querySelector('[data-ocean-row]'),rowLabel=section.querySelector('output');
  const chart=section.querySelector('.paper-profile canvas'),probe=section.querySelector('.paper-profile input');
  const label=section.querySelector('[data-col-label]');
  const reads=['a','b','d'].map(key=>section.querySelector('[data-read-'+key+']'));
  const share=section.querySelector('[data-share-transect]'),status=section.querySelector('[data-share-status]'),link=section.querySelector('[data-share-url]');
  const {width:nx,height:nz}=window.oceanSamples;
  let points=[],surfaceKey='',hoverColumn=null,notice=0;
  function draw(index,layer){
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const key=[box.width,box.height,devicePixelRatio,index,layer].join('/');
    if(key!==surfaceKey){
      points=window.drawSurface(canvas,{mode:'measured',index,layer,fitGrid:true});
      overlay.width=canvas.width;overlay.height=canvas.height;surfaceKey=key;
    }
    const row=oceanProbe.row,col=hoverColumn??oceanProbe.column,offset=row*nx;
    const ctx=overlay.getContext('2d');
    ctx.setTransform(overlay.width/box.width,0,0,overlay.height/box.height,0,0);
    ctx.clearRect(0,0,box.width,box.height);ctx.beginPath();
    for(let i=0;i<nx;i++){
      const point=points[offset+i];if(!point)continue;
      if(i&&points[offset+i-1])ctx.lineTo(point.x,point.y);else ctx.moveTo(point.x,point.y);
    }
    ctx.strokeStyle='#102b4a';ctx.lineWidth=4;ctx.stroke();
    ctx.strokeStyle='#98edff';ctx.lineWidth=2;ctx.stroke();
    const point=points[offset+col];
    if(point){
      ctx.beginPath();ctx.arc(point.x,point.y,5,0,2*Math.PI);
      ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#164bc4';ctx.lineWidth=2;ctx.stroke();
    }
    const a=window.oceanHeightGrid(index,'heightA')[offset+col],b=window.oceanHeightGrid(index,'heightB')[offset+col];
    const valid=Number.isFinite(a)&&Number.isFinite(b);
    [a,b,b-a].forEach((v,i)=>{reads[i].textContent=valid?(v>0?'+':'')+v.toFixed(3).replace('-','−'):'—'});
    const position=t('第 '+(row+1)+' 行 · 第 '+(col+1)+' 列','Row '+(row+1)+' · column '+(col+1));
    label.textContent=position+(valid?'':t(' · 无配对数据',' · No paired data'));
    rowControl.value=row+1;rowLabel.textContent=(row+1)+' / '+nz;
    probe.value=col+1;probe.setAttribute('aria-valuetext',label.textContent);
    drawHeightProfile(chart,index,row,col);
  }
  // Pick on the projected mesh, including perspective and the active layer's height.
  function pickRow(e){
    const rect=overlay.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    let best=Infinity,row=oceanProbe.row;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const p=points[j*nx+i];if(!p)continue;
      const q=(i+1<nx&&points[j*nx+i+1])||p;
      const dx=q.x-p.x,dy=q.y-p.y;
      const along=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1)));
      const distance=(p.x+along*dx-x)**2+(p.y+along*dy-y)**2;
      if(distance<best){best=distance;row=j}
    }
    if(row!==oceanProbe.row){oceanProbe.row=row;redraw()}
  }
  function columnAt(e){
    const box=probe.getBoundingClientRect();
    return Math.max(0,Math.min(nx-1,Math.round((e.clientX-box.left)/box.width*(nx-1))));
  }
  function pinColumn(e){hoverColumn=null;oceanProbe.column=columnAt(e);redraw()}
  for(const control of [overlay,probe]){
    const move=control===overlay?pickRow:pinColumn;
    control.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.preventDefault();control.setPointerCapture(e.pointerId);if(control===probe)probe.focus({preventScroll:true});
      pause();hoverColumn=null;move(e);
    };
    control.onpointermove=e=>{
      if(control.hasPointerCapture(e.pointerId)){move(e);return}
      if(control===probe&&e.pointerType==='mouse'&&!e.buttons){
        const col=columnAt(e);if(hoverColumn!==col){hoverColumn=col;redraw()}
      }
    };
    control.onlostpointercapture=()=>updateAddress();
  }
  probe.onpointerleave=probe.onblur=()=>{if(hoverColumn!==null){hoverColumn=null;redraw()}};
  probe.onkeydown=()=>{if(hoverColumn!==null){hoverColumn=null;redraw()}};
  probe.oninput=()=>{oceanProbe.column=Number(probe.value)-1;hoverColumn=null;pause()};
  rowControl.oninput=()=>{oceanProbe.row=Number(rowControl.value)-1;hoverColumn=null;pause()};
  share.onclick=async()=>{
    pause();updateAddress();
    const viewURL=new URL(location.href);viewURL.hash='ocean-viewer';
    const url=viewURL.href;
    clearTimeout(notice);link.hidden=true;
    try{await navigator.clipboard.writeText(url);status.textContent=t('已复制','Copied')}
    catch{link.value=url;link.hidden=false;link.select();status.textContent=t('请选择并复制链接','Select and copy the link')}
    if(section.isConnected)notice=setTimeout(()=>{status.textContent=''},2400);
  };
  return {draw,dispose:()=>clearTimeout(notice)};
}

function oceanCase(){
  const status=t('公开演示','Public demo');
  const lead=t('同一片海面，重建保留了哪些波峰？逐帧对照参考水面与重建结果。','Which crests survive reconstruction? Compare the reference and reconstructed surfaces, one frame at a time.');
  const steps=folioMeasured?[
    t('在水面上拖动亮线，选择一行。下方两条曲线显示这条剖线上的参考高度和重建高度。','Drag the highlighted line on the water to choose a row. The two curves below trace the reference and reconstructed heights along that row.'),
    t('沿曲线移动可预览，点按固定读数点。换一帧，观察同一格的高度差。','Hover over the curves to preview a point. Click or tap to pin it, then change frames to compare the same grid cell.')
  ]:[
    t('在水面上左右移动或轻触预览，拖动时间轴锁定一帧。','Move across the surface or tap to preview. Scrub the timeline to hold a frame.'),
    t('在「公开采样」中点选一根误差柱，再切换「参考水面」与「重建水面」看同一处波峰。','In Samples, select an error bar, then switch between Reference and Reconstruction to inspect the same crest.')
  ];
  return '<header class="case-head ocean-head"><div class="ocean-status"><span>'+status+'</span><a href="'+oceanRepo+'" target="_blank" rel="noopener">GitHub ↗</a></div>'+
    '<h1 translate="no">OceanScope</h1><p>'+lead+'</p><ul class="ocean-stack" aria-label="'+t('演示技术','Demo technology')+'"><li>JavaScript</li><li>Canvas 2D</li></ul></header>'+
    '<aside class="try-demo ocean-hint"><h2><span aria-hidden="true">▸</span> '+t('试一试','Try the demo')+'</h2><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol></aside>'+
    '<section id="ocean-viewer" class="case-demo ocean-demo" aria-label="'+t('交互式水面查看器','Interactive surface viewer')+'" style="view-transition-name:project-ocean">'+
    '<div class="ocean-toolbar">'+folioModes()+'<span>'+(folioMeasured?'Gentle / Best_1027':t('30 秒循环','30 s loop'))+'</span></div>'+
    viewer(folioMeasured)+(folioMeasured?oceanTransectSection()+oceanErrorChart():'')+'</section>'+
    '<section class="ocean-notes"><div><h2>'+t('如何读这片海面','Reading the surface')+'</h2>'+
    '<p>'+t('先记住一处波峰，再切换图层。两幅网格共用机位与垂直比例，波峰的位置和宽度可以直接对照。高度经过纵向放大，方便观察细小起伏。','Pick a crest before switching layers. Both grids share a camera and vertical scale, so you can compare the position and width of that crest. Height is exaggerated to reveal subtle changes.')+'</p>'+
    '<p>'+t('每根柱代表一个公开采样帧。柱高是该帧两幅水面在共同有效格点上的平均绝对高度差，按采样网格计算。','Each bar represents one published sample. Its height is the mean absolute difference between the two sampled surfaces, using only grid points valid in both.')+'</p>'+
    '<a href="'+actualDemo()+'" target="_blank" rel="noopener">'+t('打开完整 OceanScope 演示','Open the full OceanScope demo')+' ↗</a></div>'+
    '<aside><h3>'+t('采样记录','Sample record')+'</h3><dl>'+
    [[t('参考工况','Reference case'),'Gentle'],[t('重建模型','Reconstruction'),'Best_1027'],[t('显示网格','Display grid'),'75 × 43'],[t('采样范围','Frame range'),'1001–1096']].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></aside></section>';
}

function p05Scores(){
  const row=records[state.candidate];
  const fields=[
    [t('频谱误差','Spectral error'),row[3].toFixed(2)+'%'],
    [t('起伏强度比','Amplitude ratio'),row[4].toFixed(3)],
    [t('居中逐点误差','Centered pointwise error'),row[5].toFixed(3)]
  ];
  return '<h3>'+t('96 帧平均评分','Mean scores over 96 frames')+'</h3><dl>'+fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
}

function houdiniCase(){
  const maps=[t('参考水面','Reference surface'),t('候选回放','Candidate replay'),t('高度差','Height difference')];
  const native=siteAsset('p05-native.jpg');
  return '<header class="case-head ocean-head houdini-head"><div class="ocean-status"><span>'+t('开发中','In development')+'</span></div>'+
    '<h1 translate="no">Ocean Parameter Lab</h1><p>'+t('从一段海浪参考视频出发，AI 推荐振幅、风速和风向。在 Houdini 中回放候选参数，逐帧检查波峰的位置与强度。','Starting with a reference clip, the AI proposes amplitude, wind speed and wind direction. Houdini replays each candidate so you can compare the position and strength of the crests.')+'</p>'+
    '<ul class="ocean-stack" aria-label="'+t('插件技术','Plugin technology')+'"><li>Houdini FX</li><li>Python Panel</li></ul></header>'+
    '<aside class="try-demo ocean-hint"><h2>▸ '+t('试一试','Try the demo')+'</h2><ol><li>'+t('从候选 1 切到候选 3，比较风向和整段回放的频谱误差。','Switch from candidate 1 to 3. Compare their wind angles and mean spectral errors.')+'</li>'+
    '<li>'+t('拖动时间轴或播放回放，同时观察参考水面、候选水面和两者的高度差。','Scrub the timeline or play the replay to follow the reference, candidate and height difference together.')+'</li></ol></aside>'+
    '<section class="case-demo p05-lab" data-p05-lab aria-label="'+t('P05 候选回放比较','P05 candidate replay comparison')+'" style="view-transition-name:project-houdini">'+
    '<div class="instrument">'+candidateSelector()+'<div id="values">'+readings()+'</div></div>'+
    '<div class="p05-plate"><div class="p05-plate-head"><h2>'+t('同帧水面对照','Matched surface frames')+'</h2><span>P05 / <b data-p05-candidate></b></span></div>'+
    '<div class="p05-maps">'+maps.map((name,i)=>'<figure><figcaption>'+name+'</figcaption><div class="p05-map"><img data-p05-plane="'+i+'" alt="'+name+'" draggable="false"></div></figure>').join('')+'</div>'+
    '<div class="p05-legend"><i aria-hidden="true"></i><span>'+t('蓝负 · 白零 · 红正','Blue − · white 0 · red +')+'</span><span>'+t('水面 ±0.30　高度差 ±0.10','Surface ±0.30 · difference ±0.10')+'</span></div></div>'+
    '<div class="p05-transport"><button type="button" data-p05-play></button><label for="p05-frame">'+t('回放帧','Replay frame')+'</label><input id="p05-frame" type="range" min="0" max="95" value="'+state.p05Index+'"><output for="p05-frame" data-p05-clock></output></div>'+
    '<div id="result" class="p05-scores" aria-live="polite">'+p05Scores()+'</div></section>'+
    '<section class="p05-notes"><div><h2>'+t('如何判断一次回放','How to read a replay')+'</h2><p>'+t('比较同一处波峰：高度差取候选减参考，蓝色表示偏低，红色表示偏高。五组候选使用同一套色标，超出色标的数值显示为端点颜色。','Follow one crest across the three panels. Difference is candidate minus reference: blue is lower and red is higher. Every candidate uses the same color scales, with values beyond each limit shown in the endpoint color.')+'</p>'+
    '<p>'+t('评分取 96 帧的平均值。频谱误差和逐点误差越小越好，起伏强度比越接近 1，两幅水面的起伏越相近。','The scores average all 96 frames. Smaller spectral and pointwise errors indicate a closer match. An amplitude ratio near 1 means the two surfaces have similar wave intensity.')+'</p></div>'+
    '<figure><a href="'+native+'" target="_blank" rel="noopener" aria-label="'+t('放大原始推荐的 Houdini 窗口','Enlarge the original recommendation in Houdini')+'"><img src="'+native+'" width="744" height="694" loading="lazy" alt="'+t('Houdini 中 P05 原始推荐的参数、评分与水面对照','P05 original recommendation, scores and surface comparison in Houdini')+'"></a><figcaption><span>'+t('Houdini 原始推荐窗口','Original Houdini recommendation')+'</span><a href="'+native+'" target="_blank" rel="noopener">'+t('查看原图','Full image')+' ↗</a></figcaption></figure></section>';
}

function wireHoudiniCase(lab){
  const slider=lab.querySelector('#p05-frame'),play=lab.querySelector('[data-p05-play]');
  const clock=lab.querySelector('[data-p05-clock]'),candidate=lab.querySelector('[data-p05-candidate]');
  const images=Array.from(lab.querySelectorAll('[data-p05-plane]'));
  let timer=null;
  function draw(){
    const i=state.p05Index, row=Math.floor(i/12),column=i%12;
    const frame=1097+i*2, seconds=(4+i/12).toFixed(2);
    images.forEach((img,plane)=>{
      const src=siteAsset('p05/'+(plane?'candidate-'+(state.candidate+1):'reference')+'.png');
      if(img.getAttribute('src')!==src){
        img.style.visibility='hidden';
        img.onload=()=>{img.style.visibility='visible'};
        img.onerror=()=>{img.style.visibility='visible'};
        img.setAttribute('src',src);
      }
      img.style.left=(-100*column)+'%';
      img.style.top=(-100*(plane?2*row+plane-1:row))+'%';
    });
    slider.value=i;slider.setAttribute('aria-valuetext',t('帧 ','Frame ')+frame+' · '+seconds+' s');
    clock.textContent=frame+' / '+seconds+' s';candidate.textContent='C'+(state.candidate+1);
    play.textContent=timer?'Ⅱ':'▶';play.setAttribute('aria-label',timer?t('暂停回放','Pause replay'):t('播放回放','Play replay'));
  }
  function stop(){
    if(timer!==null){clearInterval(timer);timer=null}
  }
  play.onclick=()=>{
    if(timer!==null){stop();updateAddress()}
    else timer=setInterval(()=>{state.p05Index=(state.p05Index+1)%96;draw()},1000/12);
    draw();
  };
  slider.oninput=()=>{stop();state.p05Index=Number(slider.value);draw()};
  lab.onchange=e=>{if(e.target.matches('.candidate-options input')){stop();draw()}};
  function pause(){if(timer!==null){stop();draw();updateAddress()}}
  const visibility=()=>{if(document.hidden)pause()};
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause()});
  observer.observe(lab);
  document.addEventListener('visibilitychange',visibility);draw();
  return ()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility)};
}

function folioDetail(){
  const all=wallProjects();
  const fromFxCard=page==='fx'&&query.get('from')==='fx-card';
  const back='<a class="back-wall" href="'+visitURL(routes('home')+(fromFxCard?'#fx-shot2':'#work'))+'">← '+(fromFxCard?t('返回首页 FX 卡','Back to FX card'):t('返回作品墙','Back to all projects'))+'</a>';
  if(page==='projects'){
    return back+'<header class="case-head"><h1>'+names().projects+inkDot+'</h1></header><div class="folio-index">'+all.map(p=>
      '<article><p class="folio-kind">'+p.label+'</p><h2><a href="'+p.href+'">'+p.title+'</a></h2><p>'+p.summary+'</p></article>').join('')+'</div>';
  }
  if(page==='cv')return back+cvPage();
  const id=page==='research'?study:({ocean:'ocean',tools:'houdini',fx:'reel'})[page];
  const current=all.find(p=>p.id===id);
  document.title=current.title+' · ALSc001';
  const relatedIds=({ocean:['reconstruction','houdini','inverse','gaussian','reel'],houdini:['inverse','ocean','reconstruction','gaussian','reel'],reel:['ocean','gaussian'],reconstruction:['inverse','gaussian','ocean'],inverse:['reconstruction','gaussian','houdini'],gaussian:['reconstruction','inverse','reel']})[id];
  const related=relatedIds.map(k=>all.find(p=>p.id===k));
  const cases={ocean:oceanCase,houdini:houdiniCase,reel:fxCase,reconstruction:reconstructionCase,inverse:inverseCase,gaussian:gaussianCase};
  const content=cases[id](current);
  return back+content+
    '<nav class="case-related" aria-label="'+t('相关项目','More projects')+'"><h2>'+t('相关项目','More projects')+inkDot+'</h2><a class="all-projects" href="'+routes('projects')+'">'+t('全部项目','All projects')+' →</a><div class="related-grid">'+related.map(p=>'<a href="'+p.href+'"><strong>'+compactTitle(p)+'</strong><span>'+p.summary+'</span></a>').join('')+'</div></nav>';
}

function folioWall(){
  const entries=wallProjects();
  const showGroup=group=>category==='all'||category===group?'':' hidden';
  const open=(url,label)=>'<a class="folio-link" tabindex="-1" href="'+url+'">'+label+' <span aria-hidden="true">→</span></a>';
  const mast=(kind,record,project)=>{
    const entry=project?'<a class="plate-route" tabindex="-1" href="'+project.href+'" aria-label="'+compactTitle(project)+'">'+record+' <b aria-hidden="true">→</b></a>':'<span>'+record+'</span>';
    return '<div class="plate-mast"><span class="folio-kind">'+kind+'</span>'+entry+'</div>';
  };
  const intro=(project,title,caption,extra='')=>'<div class="folio-intro"><h2><a class="tile-link" href="'+project.href+'">'+title+'</a></h2><p class="mini-caption">'+caption+'</p>'+extra+'</div>';
  const footer=(left,right)=>'<footer class="folio-foot">'+left+right+'</footer>';
  const ocean='<article class="folio-card folio-large folio-ocean" data-project-tile="ocean" style="view-transition-name:project-ocean" data-section="tools"'+showGroup('tools')+'>'+
    mast(t('浏览器工具','Browser tool'),'OceanScope v2')+
    intro(entries[0],'OceanScope',t('探索海面高度场，逐帧查看参考与重建水面。','Explore a moving height field and compare reference and reconstructed surfaces, frame by frame.'))+
    viewer(folioMeasured)+footer(folioModes(),open(entries[0].href,t('进入项目','View project')))+'</article>';
  const model='<figure class="folio-model"><canvas id="folio-model" role="img" aria-label="'+t('海面高度场原理示意','Schematic ocean height field')+'"></canvas>'+
    '<figcaption><em>h(x, y)</em><span>'+t('网格的纵向起伏表示各处的水面高度。','The mesh rises and falls with the height of the water surface.')+'</span></figcaption></figure>';
  const tool='<article class="folio-card folio-large folio-tool" data-project-tile="houdini" style="view-transition-name:project-houdini" data-section="tools"'+showGroup('tools')+'>'+
    mast(entries[1].label,t('候选回放','Candidate replays'))+
    intro(entries[1],'Ocean Parameter Lab',entries[1].summary)+
    '<div class="folio-instrument">'+candidateSelector()+'<div id="values">'+readings()+'</div></div>'+model+
    footer('<div id="result" aria-live="polite">'+resultNote()+'</div>',open(entries[1].href,t('进入工具','View tool')))+'</article>';
  const recordsById={reel:t('看拆解','View breakdown'),reconstruction:'Gentle / Best_1027',inverse:'P05',gaussian:t('二维核密度','2D kernel density')};
  const captions={reel:t('沿时间轴看机器人抬头，切换成片与白模。','Scrub the head turn and compare the final and clay renders.'),gaussian:t('保持粒子位置不变，观察核宽怎样改变密度分布。','Keep the particles fixed and vary the kernel width to see how their density changes.')};
  const small=entries.slice(2).map(p=>{
    const reel=p.id==='reel';
    if(reel)p={...p,href:visitURL(p.href+'&from=fx-card#breakdown')};
    const frame=p.id==='reconstruction'?'<p class="frame-imprint"><span>'+t('采样帧','Sample frame')+'</span><strong>1049</strong></p>':'';
    const title=reel?'F1160 · SHOT2':p.id==='reconstruction'&&lang==='zh'?'<span class="title-phrase">海洋重建</span><span class="title-phrase">与预测</span>':compactTitle(p);
    const transition=['reconstruction','inverse'].includes(p.id)?'':' style="view-transition-name:project-'+p.id+'"';
    return '<article class="folio-card folio-small" data-project-tile="'+p.id+'"'+(reel?' id="fx-shot2" tabindex="-1"':'')+transition+' data-section="'+p.group+'"'+showGroup(p.group)+'>'+
      mast(p.label,recordsById[p.id],p)+intro(p,title,captions[p.id]||p.summary,frame)+miniDemo(p.id,true)+'</article>';
  }).join('');
  return folioHero()+'<section id="work" tabindex="-1" aria-labelledby="work-title"><header class="folio-directory"><h2 id="work-title">'+t('作品','Work')+inkDot+'</h2><span>'+t('可在卡片内直接操作','Interactive project demos')+'</span></header><div role="group" class="folio-filter" aria-label="'+t('筛选项目','Filter projects')+'">'+
    Object.entries(filterLabels()).map(([key,label])=>'<button type="button" data-folio-filter="'+key+'" aria-pressed="'+(category===key)+'">'+label+'</button>').join('')+
    '</div><div class="folio-grid">'+ocean+tool+small+'</div><p class="visually-hidden" role="status" id="folio-status"></p></section>'+archiveCard()+profileTiles();
}

function wireFolio(){
  // The ocean card uses the same player and frame data as the project page.
  wireViewer();
  const stopViewer=release;
  const model=root.querySelector('#folio-model');
  const draw=()=>window.drawSurface(model,{mode:'diagram'});
  const observer=new ResizeObserver(draw);
  observer.observe(model.parentElement);
  draw();
  wireFolioModes();
  const archiveToggle=root.querySelector('[data-archive-toggle]');
  const archiveView=root.querySelector('#archive-view');
  archiveToggle.onclick=()=>{
    const open=archiveView.hidden;
    archiveView.hidden=!open;
    archiveToggle.setAttribute('aria-expanded',String(open));
    archiveToggle.textContent=open?t('收起旧站 ↑','Close archive ↑'):t('在本页浏览 ↓','Browse here ↓');
    if(open){
      const frame=document.createElement('iframe');
      frame.title=t('Scout Liao 旧版作品集','Scout Liao’s original portfolio');
      frame.src=portfolioArchive;
      frame.allowFullscreen=true;
      frame.referrerPolicy='strict-origin-when-cross-origin';
      archiveView.append(frame);
    }else{
      archiveView.replaceChildren();
    }
  };
  root.querySelectorAll('[data-folio-filter]').forEach(button=>button.onclick=()=>{
    category=button.dataset.folioFilter;
    if(state.playing&&category!=='all'&&category!=='tools')root.querySelector('#play').click();
    let count=0;
    root.querySelectorAll('[data-section]').forEach(c=>{
      c.hidden=category!=='all'&&c.dataset.section!==category;
      if(!c.hidden)count++;
    });
    root.querySelectorAll('[data-folio-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    root.querySelector('#folio-status').textContent=t('显示 '+count+' 个项目',count+' projects shown');
    updateAddress();
  });
  return ()=>{stopViewer();observer.disconnect()};
}
