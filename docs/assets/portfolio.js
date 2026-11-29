(() => {
  const labChapters = {"ocean":[{"time":0,"name":["载入参考","Load reference"],"text":["P05 的参考水面和候选回放共用帧号和色标。先看同一时刻的波峰，再看高度差图。蓝色表示候选在这里偏低，红色表示偏高。","The P05 reference and replay use the same frame and color scale. Find a crest in both surfaces, then read the difference map. Blue means the replay is lower at that point. Red means it is higher."]},{"time":7,"name":["选择候选","Choose a candidate"],"text":["每组候选都包含振幅、风速和风向。选 C3，再选 C5，观察面板中哪些设置一起变化。要单独比较风速，可以在下方选 C1 和 C5。","Each candidate has an amplitude, a wind speed and a wind direction. Switch from C3 to C5 and see which settings change together. To isolate wind speed, compare C1 and C5 in the viewer below."]},{"time":15,"name":["检验回放","Evaluate replay"],"text":["C3 和 C5 在九十六帧上的平均频谱误差接近。频谱记录不同尺度的起伏强弱。要判断某一处波峰是否偏移，还要回到同一帧的高度差图。","C3 and C5 have similar mean spectral errors over ninety-six frames. The spectrum measures wave strength at different scales. To check whether a particular crest moved, inspect the height difference at the same frame."]}],"milk":[{"time":0,"name":["观察 A 机","Observe camera A"],"text":["固定梨形杯、喷口倾角和流速，只改变喷口的水平位置。A 机拍到的奶流与杯沿，是模型估计位置的输入。D 机留给之后的独立验证。","Keep the pear-shaped glass, nozzle angle and flow rate fixed. Vary only the horizontal nozzle position. The model reads the stream and rim in camera A. Camera D is reserved for a separate check."]},{"time":4,"name":["估计位置","Estimate position"],"text":["在 p10 的五个有效时刻，面板估计喷口向右偏移约四点一二毫米。合成场景设定的偏移是四点一毫米。面板把估计交给 Houdini，用这个位置重新模拟奶流。","Five valid samples from p10 place the nozzle about four point one two millimeters to the right. The synthetic setup specifies four point one millimeters. Houdini uses the estimate to simulate the stream again."]},{"time":8,"name":["用 D 机验证","Verify in camera D"],"text":["在留出的 D 机画面里，沿杯沿比较流束中心。五个有效时刻的绝对偏差中位数，从居中基线的七点四一像素降到零点一三像素。这是固定合成布景中的一次验证。","Compare the stream center at the rim in the held-out D view. Across five valid samples, median absolute offset drops from seven point four one pixels for the centered baseline to zero point one three pixels for the predicted replay. This result is for the fixed synthetic setup."]}]};
  const localizedSharePaths = {"f1160":"projects/f1160","rbd":"projects/free-guy","vfx":"vfx-artist","motion":"projects/motion-graphics","cv":"cv","reconstruction":"projects/ocean-reconstruction","tools":"projects/ocean-parameter-lab","labOcean":"projects/parameter-lab-ocean","labMilk":"projects/parameter-lab-milk"};
  const oceanResearchFigures = [{"img":"cam29","title":["从多视角观察海面","Observe the same wave"],"text":["同步相机记录同一时刻的波形，模拟器同时给出参考水面。图中是 Gentle 第 1049 帧的 29 号相机视图。","Synchronized cameras record the wave while the simulator supplies its reference geometry. This is camera 29 on Gentle frame 1049."]},{"img":"overlay-figure","title":["重建与预测水面","Reconstruct and forecast"],"text":["重建从观测恢复此刻的海面，预测从较早时刻估计后续变化。图中叠合的是这个案例的参考与重建水面。","Reconstruction recovers the observed surface. Forecasting estimates a later surface from earlier observations. The image overlays the reference and reconstruction for this case."]},{"img":"height-figure","title":["用 OceanScope 检查结果","Evaluate in OceanScope"],"text":["把同一帧对齐，逐点计算重建减参考的高度差。先找出偏高或偏低的区域，再用剖面追踪误差经过哪一段波峰。","Align the pair by frame and subtract the reference height from the reconstructed height. Locate areas of over- or underestimation, then trace the error across a crest."]}];
  const oceanCaseSteps = [{"image":"start","module":"results","time":3,"name":["选样本","Choose data"],"title":["从同一帧的两张水面开始","Start with two surfaces from the same frame"],"action":["在结果库选择 Gentle GT 和 Best_1027，定位第 1049 帧。这里既有高度图，也有两者的三维体数据。","In the results library, open Gentle GT and Best_1027 at frame 1049. This frame has both height maps and the two 3D volumes."],"finding":["A 是模拟参考，B 是模型重建。后面所有测量都沿用这对数据。","A is the simulation reference and B is the reconstruction. Every measurement below uses this pair."],"value":"F1049"},{"image":"overlay","module":"space","time":14,"name":["叠合水面","Overlay"],"title":["从一个视角看两条波峰","Compare the crests from one viewpoint"],"action":["在 3D 空间分析中显示 SDF = 0 的水面。先联动旋转，再从并排切换到叠合。","In 3D spatial analysis, show the SDF = 0 surfaces. Rotate the views together, then switch from side-by-side to overlay."],"finding":["蓝色是参考水面，橙色是重建。两种颜色分开的地方值得进一步测量。","Blue marks the reference and orange the reconstruction. Where the colors separate, inspect the height difference."],"value":"SDF = 0"},{"image":"difference","module":"height","time":27,"name":["看差值","Read error"],"title":["找出偏高或偏低的区域","Find where the surface is too high or low"],"action":["打开高度与 ROI，依次查看参考高度、重建高度和 B − A 高度差图。","Open Height & ROI and read the reference, reconstruction and B − A height maps."],"finding":["红色表示重建偏高，蓝色表示偏低。选一处差异明显的波峰，继续追踪。","Red means the reconstruction is higher and blue means it is lower. Pick a crest where the difference is visible."],"value":"B − A"},{"image":"probe","module":"height","time":39,"name":["定测点","Place probe"],"title":["把波峰定位到一个可复查的测点","Pin the crest to a reproducible location"],"action":["把测点放在 X = −1.10 m、Z = 0.60 m。记录世界坐标与原始网格位置。","Place the probe at X = −1.10 m, Z = 0.60 m. Record both the world coordinates and the native grid position."],"finding":["这次测量落在网格 (171, 63)。两张表面在同一点上取样。","The probe lands at grid index (171, 63). Both surfaces are sampled at that location."],"value":"(171, 63)"},{"image":"profile","module":"height","time":51,"name":["读剖面","Trace profiles"],"title":["沿两个方向看误差怎样经过波峰","Trace the crest in two directions"],"action":["固定 Z 沿 X 取一条剖面，再固定 X 沿 Z 取另一条。对照蓝色参考线、橙色重建线与紫色差值线。","Fix Z for the profile along X, then fix X for the profile along Z. Follow the blue reference, orange reconstruction and purple difference."],"finding":["剖面把单点放回附近的波形中。阴影标出剖面与所选区域相交的范围。","The profiles place the probe in the surrounding wave shape. Shading marks the intersection with the region of interest."],"value":"X / Z"},{"image":"measure","module":"height","time":65,"name":["读数值","Measure"],"title":["区分一个点的偏差和一条剖面的平均误差","Distinguish the probe error from the profile average"],"action":["在第 1049 帧读取测点的 B − A 高度差，再查看所选剖面的配对统计。","Read B − A at the probe on frame 1049, then inspect the paired statistics for the selected profile."],"finding":["测点处重建高出 33.26 cm。所选剖面的 203 个配对样本，平均绝对误差为 2.24 cm。","The reconstruction is 33.26 cm higher at the probe. Across 203 paired profile samples, the mean absolute error is 2.24 cm."],"value":"+33.26 cm"},{"image":"export","module":"report","time":77,"name":["导出","Export"],"title":["把读数、画面和分析状态带走","Export the measurements, view and state"],"action":["进入报告与恢复。用 CSV 保存测量值，用 PNG 留下画面，用 JSON 保存可以恢复的分析状态。","Open Report & restore. Save measurements as CSV, the visual report as PNG, and the restorable analysis state as JSON."],"finding":["把状态文件和测量表一起保存，下一次复查时就能找到同一处波峰。","Keep the state file alongside the measurements so the next reviewer can find the same crest."],"value":"CSV / JSON / PNG"},{"image":"restore","module":"report","time":88,"name":["恢复","Restore"],"title":["恢复同一帧、同一测点","Reopen the same frame and probe"],"action":["导入上一步的分析 JSON，核对恢复的帧号、X/Z 坐标和两条剖面。","Import the saved analysis JSON. Check the restored frame number, X/Z coordinates and the two profiles."],"finding":["再次打开的是第 1049 帧，X = −1.10 m、Z = 0.60 m。从这里可以继续查验刚才的读数。","The case reopens at frame 1049, X = −1.10 m, Z = 0.60 m. The saved measurements can be checked from the same location."],"value":"F1049"}];
  function portfolioLanguage(requested, entry, defaultLanguage) {
  for (const language of [requested, entry]) {
    if (language === 'en' || language === 'zh') return language;
  }
  try {
    const saved = localStorage.getItem('als-design-language');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {}
  return defaultLanguage;
}

  'use strict';

// Both scientific plates and the schematic use the same camera for a given view.
// Measured grids retain their common mask. The analytic sketch has no physical units.
window.drawSurface = (() => {
  const cache = new Map();
  function readFrame(index, layer) {
    const key = index + layer;
    if (cache.has(key)) return cache.get(key);
    const encoded = window.oceanSamples.frames[index][layer];
    const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    const source = new DataView(bytes.buffer);
    const data = Array.from({ length: bytes.length / 2 }, (_, i) => {
      const n = source.getInt16(i * 2, true);
      return n === -32768 ? NaN : n / 1000;
    });
    cache.set(key, data);
    return data;
  }

  window.oceanHeightGrid = readFrame;
  let sampleErrors;
  window.oceanFrameErrors = () => {
    if (sampleErrors) return sampleErrors;
    sampleErrors = window.oceanSamples.frames.map((frame, index) => {
      const reference = readFrame(index, 'heightA');
      const reconstructed = readFrame(index, 'heightB');
      let count = 0, sum = 0;
      for (let i = 0; i < reference.length; i++) {
        if (!Number.isFinite(reference[i]) || !Number.isFinite(reconstructed[i])) continue;
        sum += Math.abs(reference[i] - reconstructed[i]);
        count++;
      }
      return {frame: frame.id, count, mean: count ? sum / count : null};
    });
    return sampleErrors;
  };

  const wireColors=['#293d66','#34548b','#4369a9','#527fce','#6b97f0','#97b9ff','#bad1ff','#e3eeff'];
  function wave(x, z, phase) {
    const a = Math.sin(1.55*x + 1.45*z - phase + 1.08*Math.sin(1.25*z-.18*x));
    const b = Math.sin(1.92*x - 2.18*z + phase*.71 + .75*Math.cos(1.1*x));
    const c = Math.cos(3.28*x + 1.84*z - phase*.46 + .62*Math.sin(z));
    const d = Math.sin(4.48*x - 2.36*z + phase*.23);
    return .43*a + .30*b + .19*c + .08*d;
  }

  return function draw(canvas, options) {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const w = box.width, h = box.height, dpr = Math.min(devicePixelRatio, 1.75);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const diagram = options.mode === 'diagram', measured = options.mode === 'measured';
    ctx.clearRect(0,0,w,h);
    if (!diagram) {
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#0f1724');sky.addColorStop(.52,'#131e31');sky.addColorStop(1,'#0a1221');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    }
    const sampleGrid=measured||options.profileGrid;
    const grid=options.grid;
    const nx=grid?grid.x.length:diagram?18:sampleGrid?window.oceanSamples.width:119;
    const nz=grid?grid.z.length:diagram?13:sampleGrid?window.oceanSamples.height:61;
    const data=grid?grid.values:measured?readFrame(options.index,options.layer):null;
    const points=[];
    const phase=options.phase||0;
    for(let j=0;j<nz;j++){
      const z=grid?grid.z[j]:j/(nz-1), depth=.5+.5*z;
      for(let i=0;i<nx;i++){
        const x=grid?grid.x[i]:i/(nx-1);
        const v=data?data[j*nx+i]:diagram?wave((x-.5)*3,(z-.25)*2.2,phase):(options.amplitude??1)*wave((x-.5)*13,(z-.25)*8.5,phase);
        if(!Number.isFinite(v)){points.push(null);continue;}
        if(diagram){
          points.push({x:w*(.13+.56*x+.23*(1-z)),y:h*(.47+.34*z-.20*x-v*.16),v});
        }else if(options.profileGrid){
          points.push({x:w*(.5+(x-.5)*(.88+.10*z)),y:h*(.25+.53*z*z+.01*x-v*.22*depth),v});
        }else if(options.fitGrid){
          points.push({x:w*(.50+(x-.5)*(.70+.19*z)+.032*(z-.5)),
            y:h*(.24+.56*z*z+.01*x-v*.32*depth),v});
        }else{
          points.push({x:w*(.50+(x-.5)*(1.12+.38*z)+.07*(z-.5)),
            y:h*(.33+.78*z*z+.025*x - v*(measured?.45:.23)*depth),v});
        }
      }
    }
    if(diagram){
      ctx.strokeStyle='#565960';ctx.lineWidth=1;ctx.beginPath();
      const baseX=w*.18,baseY=h*.79;
      for(const [x,y] of [[w*.93,baseY],[baseX,h*.12],[w*.08,h*.90]]){
        ctx.moveTo(baseX,baseY);ctx.lineTo(x,y);
        const a=Math.atan2(y-baseY,x-baseX);
        ctx.moveTo(x-7*Math.cos(a-.45),y-7*Math.sin(a-.45));ctx.lineTo(x,y);
        ctx.lineTo(x-7*Math.cos(a+.45),y-7*Math.sin(a+.45));
      }
      ctx.stroke();ctx.font='italic 15px Georgia';ctx.fillStyle='#262c37';
      ctx.fillText('h(x,y)',baseX+7,h*.15);ctx.fillText('x',w*.06,h*.94);ctx.fillText('y',w*.95,baseY+2);
    }
    for(let j=0;j<nz-1;j++){
      const row=points.slice(j*nx,(j+1)*nx), next=points.slice((j+1)*nx,(j+2)*nx);
      if(!diagram){
        // Draw each strip over more distant rows so near crests occlude the wireframe.
        const faces=Array.from({length:8},()=>new Path2D());
        for(let i=0;i<nx-1;i++){
          if(!row[i]||!row[i+1]||!next[i+1]||!next[i])continue;
          const light=Math.min(7,Math.max(0,Math.floor(2.4+4.7*row[i].v+(row[i].v-next[i].v)*2.1)));
          const face=faces[light];
          face.moveTo(row[i].x,row[i].y);face.lineTo(row[i+1].x,row[i+1].y);
          face.lineTo(next[i+1].x,next[i+1].y);face.lineTo(next[i].x,next[i].y);face.closePath();
        }
        faces.forEach((path,level)=>{ctx.fillStyle='hsl(221 64% '+(8+level*level*.62)+'%)';ctx.fill(path);});
      }
      // Group segments by light level to keep animated drawings inexpensive.
      const paths=Array.from({length:8},()=>new Path2D());
      for(let i=0;i<nx;i++){
        if(!row[i])continue;
        const p=row[i], shade=Math.min(7,Math.max(0,Math.floor(3.3+4.6*p.v)));
        const path=paths[shade];
        if(row[i+1]){path.moveTo(p.x,p.y);path.lineTo(row[i+1].x,row[i+1].y);}
        if(next[i]){path.moveTo(p.x,p.y);path.lineTo(next[i].x,next[i].y);}
      }
      paths.forEach((path,shade)=>{
        ctx.strokeStyle=diagram?'#2836df':wireColors[shade];
        ctx.lineWidth=diagram?.85:.56+shade*.065;ctx.stroke(path);
      });
    }
    if(options.fitGrid||options.profileGrid)return points;
  };
})();

  function mountPortfolio() {
    'use strict';

function studyNotes() {
  return [
    {
      id:'reconstruction', title:t('海洋重建与预测','Ocean reconstruction and forecasting'),
      summary:t('用同帧对照检查多视角水面重建。','Inspect a reconstructed sea surface against a matched reference frame.'),
      question:t('从多个机位观察同一片海面，能恢复出多少水面形状？','How much of a moving surface can we recover from several views?'),
      evidence:t('Gentle 案例有九个公开采样帧。选定一帧后，可以在同一机位切换参考与重建水面。研究页另有未来帧预测对照。','Nine sampled frames are available for the Gentle case. Compare the reference and reconstruction from the same viewpoint. The study also evaluates forecasts against future reference frames.'),
      artwork:'study-contours.webp'
    },
    {
      id:'inverse', title:t('海洋与牛奶参数反演','Ocean and milk parameter inference'),
      summary:t('比较候选海况的频谱误差与合成牛奶倾倒的参数回放。','Compare wave replays and spectral errors, then inspect inference from a synthetic milk pour.'),
      question:t('给定参考海浪，哪组 Houdini 参数能产生接近目标的海况？','Which Houdini settings produce a sea state close to the reference?'),
      evidence:t('P05 的五组候选均有回放记录与复算评分。可以逐组比较振幅、风速、风向与频谱误差。','Five P05 candidates have recorded replays and recomputed scores. Inspect amplitude, wind speed, wind direction and spectral error for each one.')
    },
    {
      id:'gaussian', title:t('烟雾与水体的高斯表示','Gaussian representations of smoke and water'),
      summary:t('从三个机位观察烟雾，逐帧比较水体的网格、高斯与贴片。','Inspect smoke from three cameras and compare mesh, splats and billboard water frame by frame.'),
      question:t('把烟雾和水体换成高斯表示后，从不同机位还能看到哪些细节？','Which details remain visible from different viewpoints in a Gaussian representation?'),
      evidence:t('对照 Unreal 中三个固定机位的静态烟雾，或拖动 48 帧水体回放，检查同帧外观。','Compare static smoke at three fixed Unreal viewpoints or scrub 48 aligned water frames to inspect their appearance.'),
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
  return {all:t('全部','All'),tools:t('工具','Tools'),research:t('研究','Research'),fx:t('视觉特效（VFX）','VFX')};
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
    {group:'tools',id:'houdini',label:t('Houdini AI 插件','Houdini AI plug-in'),title:'Fluid Parameter Lab',summary:t('从参考海浪反推参数，回看五组候选海况。','Infer sea-state parameters and inspect five recorded candidates.'),href:routes('tools','a'),media:picture('parameter-lab/ocean-panel.webp',t('Houdini 原生回放窗口','Native Houdini replay panel'))},
    {group:'fx',id:'reel',label:t('特效 · 镜头拆解','FX · Shot breakdowns'),title:t('FX 作品集','FX Portfolio'),summary:t('选择镜头，切换制作层，查看同一画面的细节。','Select a shot and switch passes to inspect the same image in detail.'),href:routes('fx','c'),media:picture('reel-cover.webp',t('FX Reel 设计封面','FX reel cover study'))},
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

;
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
function researchNext(href,label){
  return `<nav class="case-path-links" aria-label="${t('研究演示路线','Research demo route')}"><a class="case-next" data-fixed-view href="${href}">${label} →</a></nav>`;
}
function folioHeader(){
  return '<header class="mast folio-mast" data-astro-transition-persist="folio-nav"><div class="folio-bar"><a class="folio-signature" href="'+routes('home')+'" aria-label="'+t('ALSc001 首页','ALSc001 home')+'">als'+inkDot+'</a>'+
    '<nav aria-label="'+t('主导航','Main navigation')+'"><a href="'+homeAnchor('work')+'">'+t('作品','work')+'</a><a href="'+routes('cv')+'" '+(page==='cv'?'aria-current="page"':'')+'>'+t('关于','about')+'</a>'+
    (page==='home'?'':'<a href="'+githubProfile+'" target="_blank" rel="noopener">GitHub</a>')+'<a class="nav-contact" href="'+homeAnchor('contact')+'">'+t('联系','say hi')+'</a></nav>'+
    '<button class="language" data-language aria-label="'+t('Switch to English','切换到中文')+'"><span lang="zh-CN" class="'+(lang==='zh'?'selected':'')+'">中</span> / <span lang="en" class="'+(lang==='en'?'selected':'')+'">EN</span></button></div></header>';
}
function folioFooter(){
  return '<footer class="folio-colophon"><span>ALSc001</span><nav aria-label="'+t('页脚','Footer')+'"><a href="'+routes('projects')+'">'+t('项目目录','Project index')+'</a><a href="'+routes('cv')+'">CV</a>'+(page==='home'?'':'<a href="'+githubProfile+'">GitHub ↗</a>')+'</nav></footer>';
}
function folioHero(){
  const name=[...'ALSc001'].map((c,i)=>'<span style="--order:'+i+'">'+c+'</span>').join('');
  const entrance=introSeen?'':' enter';introSeen=true;
  return '<section class="artist-intro'+entrance+'" aria-labelledby="artist-name"><p class="artist-role">'+t('VFX 艺术家 · 图形学学习者','VFX Artist · Computer Graphics Student')+'</p>'+
    '<h1 id="artist-name" aria-label="ALSc001" translate="no"><span aria-hidden="true">'+name+'</span></h1>'+
    '<p class="artist-bio">'+t('我是 Scout Liao，一名 VFX Artist，目前在 Texas A&amp;M University 攻读可视化硕士学位。','I’m Scout Liao, a VFX Artist currently pursuing a master’s in Visualization at Texas A&amp;M University.')+'</p>'+
    '<div class="artist-actions"><span class="artist-status"><i aria-hidden="true"></i>'+t('三项研究进行中','Three studies in progress')+'</span>'+
    '<a href="#contact">'+t('项目交流','Get in touch')+'</a><a href="'+routes('cv')+'">'+t('个人履历','View CV')+' →</a>'+
    '<a href="#archive">'+t('往期作品','Portfolio archive')+' ↓</a></div>'+
    '<nav class="application-paths" aria-label="'+t('按岗位浏览','Browse by role')+'">'+
    '<a class="vfx-entry" data-fixed-view href="'+routes('vfx')+'"><strong>VFX Artist</strong><span>'+t('CG、特效与动态图形','CG, FX &amp; motion graphics')+' →</span></a>'+
    '<div class="application-research"><a href="'+routes('tools')+'"><strong>Technical Artist / Research</strong><span>'+t('Houdini AI 插件演示','Houdini AI plug-in demo')+' →</span></a>'+
    '<a class="research-demos" href="'+routes('research',edition,'reconstruction')+'#parameter-comparison">'+t('看研究演示','Research demos')+' <i aria-hidden="true">→</i></a></div></nav>'+
    '<a class="scroll-cue" href="#work">'+t('向下浏览','Scroll')+' <span aria-hidden="true">↓</span></a></section>';
}

function archiveCard(){
  const cover=siteBuild?siteAsset('fx/f1160-cover.webp'):'../../public/fx/f1160-cover.webp';
  return `<section id="archive" class="archive-card" tabindex="-1" aria-labelledby="archive-heading">
    <div class="archive-lead"><figure><img src="${cover}" width="760" height="681" loading="lazy" alt="${t('《F1160》中两个机器人在雪地相遇。','Two robots meet in the snow in F1160.')}"><figcaption>F1160 · ${t('毕业作品','Graduation film')}</figcaption></figure>
    <div class="archive-copy"><p class="artist-role">Scout Liao / scoutl.com</p>
    <h2 id="archive-heading">${t('往期作品','Portfolio archive')}${inkDot}</h2>
      <p>${t('从我独立完成的毕业短片《F1160》，到产品广告和动画片名。选一支 Reel 连续观看，或在下方六个项目里挑一个镜头，细看它的制作过程。','From my solo graduation film F1160 to product commercials and animated titles. Watch a reel, or explore the shots and production notes in the six projects below.')}</p>
    <div class="archive-actions"><button type="button" data-archive-toggle aria-expanded="false" aria-controls="archive-view">${t('在本页浏览','Browse here')} ↓</button>
    <a href="${portfolioArchive}" target="_blank" rel="noopener">${t('打开原站','Open original site')} ↗</a></div>
      <nav id="archive-reels" class="case-path-links archive-reels" aria-label="${t('三支作品集','Demo reels')}"><a data-fixed-view href="${routes('fx')}#fx-reel">FX Demo Reel <small>1:52</small> →</a><a data-fixed-view href="${cgReelURL()}">CG Generalist Demo Reel <small>2:24</small> →</a><a data-fixed-view href="${routes('motion')}#motion-reel">Motion Graphics Demo Reel <small>1:20</small> →</a></nav></div></div>
    <div id="archive-view" hidden></div>
      <div class="archive-grid">${archiveProjects().map(archiveTile).join('')}</div></section>`;
}

function archiveProjects(){
  return [
    {id:'f1160',title:'F1160',shot:'f1160-shot2',wipeLeft:0,kind:t('毕业短片 · SHOT2','Graduation film · SHOT2'),
      note:t('拖动时间轴，看机器人抬头。把中线移过眼窝，观察额头划痕怎样接住光。','Scrub through the head turn, then pull the divider across the eye socket to see the scratches on the forehead catch the light.'),
      views:[{name:t('成片','Final'),image:'fx/f1160-shot2-frame51.webp',crop:'upper',query:'&shot=f1160-shot2&pass=final'},
        {name:t('白模','Clay'),image:'fx/f1160-shot2-frame51.webp',crop:'lower',query:'&shot=f1160-shot2&pass=clay'}]},
    {id:'rbd',title:t('《失控玩家》镜头复现','Free Guy shot recreation'),shot:'free-guy-rbd',wipeLeft:0,kind:t('个人练习 · Houdini RBD','Personal study · Houdini RBD'),
      note:t('从第 30 帧拖到第 45 帧，看红车冲出墙面。把中线停在前轮，对照碎片经过车轮的时刻。','Scrub from frame 30 to 45 as the car breaks through. Leave the divider over the front wheel to compare when the debris crosses it.'),
      views:[{name:t('左幅','Left panel'),image:'archive/free-guy-f30.webp',crop:'left',query:'&pass=left'},
        {name:t('右幅','Right panel'),image:'archive/free-guy-f30.webp',crop:'right',query:'&pass=right'}]},
    {id:'procedural',title:'Sci-Fi Gun',kind:t('程序化建模 · Houdini HDA','Procedural modeling · Houdini HDA'),
      note:t('先看最终材质，再看 00:29 的 HDA 界面，对照参数和模型外观。工具、贴图与 Arnold 渲染均由我完成。','Start with the textured render, then inspect the model beside its HDA controls at 00:29. I built the tool, textured the model and rendered it in Arnold.'),
      views:[{name:t('最终材质','Final look'),image:'sci-fi-gun/cover.jpg',query:'&hdaFrame=54'},
        {name:t('参数对照','HDA comparison'),image:'archive/hda-29.webp',query:'&hdaFrame=72'}]},
    {id:'commercial',title:'OnePlus Pad',kind:t('产品广告 · The Mill','Product film · The Mill'),
      note:t('切换机身刻字和笔尖倒影，观察高光怎样描出产品边缘。我在 The Mill 动态设计团队负责这两段的灯光、动画与合成。','Switch between the engraved chassis and the stylus reflection. On The Mill’s motion design team, I handled lighting, animation and compositing for these two shots.'),
      views:[{name:t('机身刻字','Engraving'),image:'oneplus-pad/clip-1.webp',query:'&padClip=1'},
        {name:t('笔尖倒影','Stylus reflection'),image:'oneplus-pad/clip-2.webp',query:'&padClip=2'}]},
    {id:'kia',title:'KIA',kind:t('汽车广告','Automotive campaign'),
      note:t('从蓝色路面反光切到林间车灯。我负责所示镜头的贴图、灯光、动画与特效合成。','Switch from blue reflections on the road to headlights in the forest. My work on the featured shots included texturing, lighting, animation and FX compositing.'),
      views:[{name:t('城市篇','City'),image:'kia/city.webp',query:'&cut=city'},
        {name:t('森林篇','Forest'),image:'kia/forest.webp',query:'&cut=forest'}]},
    {id:'motion',title:t('动态图形','Motion Graphics'),kind:t('个人作品集 · 2022–2025','Showreel · 2022–2025'),
      note:t('在 1 分 20 秒里看我的动态图形作品，再逐拍看《凸变英雄X》的片名如何成形。','Watch 80 seconds of my motion design work, then see how the To Be Hero X title comes together beat by beat.'),
      views:[{name:'Motion Showreel',image:'motion-graphics/showreel.webp'}]}
  ];
}

const archiveChoice={};
const archiveCuts={f1160:50,rbd:50};
const archiveFrames={f1160:51,rbd:30};
function archiveAsset(file){return (siteBuild?siteBase:'../../public/')+file}
function archiveWipe(project,shot){
  const left=project.views[project.wipeLeft],right=project.views[1-project.wipeLeft],cut=archiveCuts[project.id];
  const plane=view=>`<span class="archive-plane"><img loading="lazy" draggable="false" alt="" src="${archiveAsset(view.image)}" data-crop="${view.crop}"><canvas hidden aria-hidden="true" data-crop="${view.crop}"></canvas></span>`;
  return `<div class="archive-screen archive-wipe" style="--cut:${cut}%">
    ${plane(right)}${plane(left)}
    <span class="archive-divider" aria-hidden="true"></span>
    <div class="archive-handle" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${cut}" aria-label="${project.title} · ${t('拖动分隔线对照画面','Drag to compare the two views')}" aria-describedby="archive-note-${project.id}"><span aria-hidden="true">↔</span></div>
    <small class="archive-frame-status" role="status"></small></div>
    <label class="archive-time"><span>${t('帧','Frame')}</span><input type="range" min="${shot.start}" max="${shot.start+shot.count-1}" value="${archiveFrames[project.id]}" step="1" aria-label="${project.title} · ${t('镜头时间轴','Shot timeline')}"><output></output></label>`;
}
function archiveBreakdown(project,index){
  const anchor={commercial:'#pad-shots',kia:'#kia-shots',procedural:'#hda-comparison',motion:'#motion-reel'}[project.id]||'';
  return routes(project.id)+(project.views[index].query||'')+anchor;
}
function archiveTile(project){
  const {id,title,kind,note,views}=project;
  const selected=archiveChoice[id]||0;
  const href=archiveBreakdown(project,selected);
  const image=views[selected];
  let preview;
  if(project.wipeLeft!==undefined){
    preview=archiveWipe(project,fxShots().find(s=>s.id===project.shot));
  }else if(id==='motion'){
    preview=`<div class="archive-screen"><a data-fixed-view href="${href}" aria-label="${t('观看动态图形作品集，1 分 20 秒','Watch the Motion Showreel, 1 minute 20 seconds')}"><img loading="lazy" src="${archiveAsset(image.image)}" alt=""><span class="archive-reel-duration" aria-hidden="true">▶  1:20</span></a></div>`;
  }else{
    preview=`<div class="archive-screen"><a data-fixed-view href="${href}" tabindex="-1"><img loading="lazy" src="${archiveAsset(image.image)}" alt="${title} · ${image.name}"></a></div>
      <div class="archive-choices" role="group" aria-label="${title} · ${t('选择预览','Select preview')}">${views.map((v,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===selected}">${v.name}</button>`).join('')}</div>`;
  }
  return `<article class="archive-tile" id="archive-${id}" data-archive-project="${id}">
    <header><p class="artist-role">${kind}</p><h3><a data-fixed-view href="${href}">${title}</a></h3></header>
    <div class="archive-body">${preview}<p class="archive-note" id="archive-note-${id}">${note}</p>
    <div class="archive-links"><a class="archive-open" data-fixed-view href="${href}">${id==='motion'?t('观看作品集','Watch showreel'):t('看拆解','Breakdown')} <span aria-hidden="true">→</span></a><a class="archive-film-link" href="${routes(id)}${id==='motion'?'#title-animation':'#full-film'}">${id==='motion'?t('片名拆解','Title breakdown'):t('看全片','Full film')} →</a></div></div></article>`;
}

function wireArchiveWipe(tile,project){
  const stage=tile.querySelector('.archive-wipe'),handle=stage.querySelector('.archive-handle');
  const shot=fxShots().find(s=>s.id===project.shot),timeline=tile.querySelector('.archive-time input');
  const video=document.createElement('video'),planes=[...stage.querySelectorAll('canvas')];
  const status=stage.querySelector('.archive-frame-status'),posterFrame=shot.entryFrame??homeFxFrame;
  video.muted=true;video.playsInline=true;video.preload='auto';
  let detach=null;
  function updateLinks(){
    const url=routes(project.id)+project.views[archiveChoice[project.id]||0].query+'&shotFrame='+archiveFrames[project.id]+'#breakdown';
    for(const link of tile.querySelectorAll('[data-fixed-view]'))link.href=url;
  }
  function seek(){
    if(video.readyState>=1)video.currentTime=(archiveFrames[project.id]-shot.start+.25)/shot.fps;
  }
  video.onloadedmetadata=seek;
  video.onseeked=()=>{
    if(video.seeking||video.readyState<2)return;
    const w=video.videoWidth/(shot.paired?2:1),h=video.videoHeight/(shot.paired?1:2);
    for(const canvas of planes){
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      const crop=canvas.dataset.crop;
      canvas.getContext('2d').drawImage(video,crop==='right'?w:0,crop==='lower'?h:0,w,h,0,0,w,h);
      canvas.hidden=false;
    }
    status.textContent='';
  };
  video.onerror=()=>{
    detach?.();detach=null;
    status.textContent=t('未能载入，拖动时间轴重试','Couldn’t load the shot. Scrub to retry.');
  };
  function frame(){
    const n=archiveFrames[project.id]=Number(timeline.value);
    tile.querySelector('.archive-time output').textContent=n+' / '+shot.count;
    timeline.setAttribute('aria-valuetext',t('第 '+n+' 帧，共 '+shot.count+' 帧','Frame '+n+' of '+shot.count));
    updateLinks();
    if(!detach&&n===posterFrame)return;
    if(!detach){
      status.textContent=t('正在载入镜头…','Loading shot…');
      detach=attachFxClip(video,fxMedia(shot.id+'.mp4'));
    }
    seek();
  }
  timeline.oninput=frame;
  const left=project.wipeLeft,right=1-left;
  function reveal(value){
    const cut=Math.max(0,Math.min(100,Math.round(value)));
    archiveCuts[project.id]=cut;
    stage.style.setProperty('--cut',cut+'%');
    handle.setAttribute('aria-valuenow',String(cut));
    handle.setAttribute('aria-valuetext',project.views[left].name+' '+cut+'%, '+project.views[right].name+' '+(100-cut)+'%');
    const selected=cut===50?0:cut>50?left:right;
    if(selected!==archiveChoice[project.id]){
      archiveChoice[project.id]=selected;
      updateLinks();
    }
  }
  let drag;
  handle.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const rect=stage.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,cut:archiveCuts[project.id],rect};
    handle.setPointerCapture(e.pointerId);
    handle.focus({preventScroll:true});
  };
  handle.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(e.clientX<=drag.rect.left)reveal(0);
    else if(e.clientX>=drag.rect.right)reveal(100);
    else reveal(drag.cut+100*(e.clientX-drag.x)/drag.rect.width);
  };
  handle.onlostpointercapture=()=>{drag=null};
  handle.onkeydown=e=>{
    const cut=archiveCuts[project.id];
    const next={Home:0,End:100,ArrowLeft:cut-1,ArrowDown:cut-1,ArrowRight:cut+1,ArrowUp:cut+1,PageDown:cut-10,PageUp:cut+10};
    if(!Object.hasOwn(next,e.key))return;
    e.preventDefault();reveal(next[e.key]);
  };
  reveal(archiveCuts[project.id]);frame();
  return ()=>{video.onloadedmetadata=video.onseeked=video.onerror=null;detach?.()};
}

function wireArchiveTiles(){
  const dispose=[];
  for(const project of archiveProjects()){
    const tile=root.querySelector('[data-archive-project="'+project.id+'"]');
    if(project.id==='motion')continue;
    if(project.wipeLeft!==undefined){dispose.push(wireArchiveWipe(tile,project));continue}
    const buttons=tile.querySelectorAll('[data-choice]'),img=tile.querySelector('.archive-screen img');
    function show(index){
      const view=project.views[index];
      img.src=archiveAsset(view.image);img.alt=project.title+' · '+view.name;img.dataset.crop=view.crop||'full';
    }
    for(const [i,button] of buttons.entries()){
      button.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
      button.onpointerleave=()=>show(archiveChoice[project.id]||0);
      button.onclick=()=>{
        archiveChoice[project.id]=i;show(i);
        for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
        for(const link of tile.querySelectorAll('[data-fixed-view]'))link.href=archiveBreakdown(project,i);
      };
    }
  }
  return ()=>dispose.forEach(stop=>stop());
}

function profileTiles(){
  return '<div class="profile-tiles"><article data-profile-link><h2>'+t('关于我','About')+inkDot+'</h2><p>'+t('从特效镜头到水面重建，我关注模拟中的运动怎样变成画面。','From effects shots to ocean reconstruction, I study how simulated motion translates to images.')+'</p><a class="tile-link" href="'+routes('cv')+'">'+t('关于与履历','About & CV')+' →</a></article>'+
    '<article><h2>'+t('近况','Now')+inkDot+'</h2><p>'+t('正在 Houdini 中比较海浪参数回放，同时整理三项流体研究。','I’m comparing wave-parameter replays in Houdini and documenting three fluid research projects.')+'</p><a href="'+routes('tools')+'">Fluid Parameter Lab →</a></article>'+
    '<article id="contact" tabindex="-1"><h2>'+t('项目交流','Get in touch')+inkDot+'</h2><p>'+t('聊特效镜头、动态图形或流体研究，欢迎给我写信。','For FX shots, motion design or fluid research, send me an email.')+'</p><a href="mailto:'+studioEmail+'">'+studioEmail+'</a></article></div>';
}

function oceanErrorChart(){
  const samples=window.oceanFrameErrors();
  const ceiling=Math.ceil(Math.max(...samples.map(s=>s.mean||0))/.005)*.005||.005;
  const bars=samples.map(s=>'<span style="--height:'+(100*(s.mean||0)/ceiling)+'%"><i></i><small>'+s.frame+'</small></span>').join('');
  return '<figure class="ocean-error" data-tile-interactive><figcaption>'+t('两幅水面的平均绝对高度差','Mean absolute height difference')+'</figcaption>'+
    '<div class="error-plot-row"><p><strong data-error-value></strong><small>'+t('源数据单位','source units')+'</small></p>'+
    '<div class="error-bars" data-inspect-errors tabindex="0" role="slider" aria-label="'+t('按采样帧查看高度差','Inspect height difference by frame')+'" aria-valuemin="0" aria-valuemax="'+(samples.length-1)+'">'+bars+'</div></div></figure>';
}

const oceanProbe={row:22,column:57};

function oceanCardProfile(){
  const labels=folioMeasured?[t('参考高度','Reference'),t('重建高度','Reconstruction'),t('高度差','Difference')]:[t('探针高度','Probe height'),t('剖线波峰','Highest crest'),t('剖线波谷','Lowest trough')];
  return `<section class="ocean-card-profile" data-ocean-transect data-card-profile data-tile-interactive aria-labelledby="card-profile-title">
    <header><h3 id="card-profile-title">${t('沿剖线读数','Height along the transect')}</h3>
      <label class="ocean-row-control"><span>${t('剖线行','Row')}</span><input data-ocean-row type="range" min="1" max="${window.oceanSamples.height}" value="${oceanProbe.row+1}"><output></output></label></header>
    <div class="paper-profile"><canvas aria-hidden="true"></canvas><input type="range" min="1" max="${window.oceanSamples.width}" aria-label="${t('沿剖面移动探针','Move probe along the profile')}"></div>
    <div class="ocean-trace-caption">${folioMeasured?'<div class="paper-profile-key"><span>'+t('参考','Reference')+'</span><span>'+t('重建','Reconstruction')+'</span></div>':'<span>'+t('示意高度 · 无量纲','Schematic · unitless height')+'</span>'}<span data-col-label></span></div>
    <dl class="ocean-card-reads">${['a','b','d'].map((key,i)=>'<div><dt>'+labels[i]+'</dt><dd data-read-'+key+'>—</dd></div>').join('')}</dl>
    <div class="view-share"><button type="button" data-share-transect>${t('复制此视图链接','Copy link to this view')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}"></div>
  </section>`;
}

function wireOceanTransect(section,canvas,redraw,pause){
  const card=section.hasAttribute('data-card-profile'),schematic=canvas.dataset.surface==='wave';
  const overlay=canvas.parentElement.querySelector('.ocean-transect-overlay');
  const rowControl=section.querySelector('[data-ocean-row]'),rowLabel=section.querySelector('output');
  const chart=section.querySelector('.paper-profile canvas'),probe=section.querySelector('.paper-profile input');
  const label=section.querySelector('[data-col-label]');
  const reads=['a','b','d'].map(key=>section.querySelector('[data-read-'+key+']'));
  const {width:nx,height:nz}=window.oceanSamples;
  let points=[],surfaceKey='',hoverColumn=null;
  function draw(index,layer,time){
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const key=[box.width,box.height,devicePixelRatio,index,layer,schematic?time:0].join('/');
    if(key!==surfaceKey){
      points=window.drawSurface(canvas,{mode:schematic?'wave':'measured',index,layer,phase:time*Math.PI/15,fitGrid:!schematic,profileGrid:schematic});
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
    const wave=schematic?points.slice(offset,offset+nx).map(p=>p.v):null;
    const a=schematic?wave[col]:window.oceanHeightGrid(index,'heightA')[offset+col],b=schematic?a:window.oceanHeightGrid(index,'heightB')[offset+col];
    const valid=Number.isFinite(a)&&Number.isFinite(b);
    const values=schematic?[a,Math.max(...wave),Math.min(...wave)]:[a,b,b-a];
    values.forEach((v,i)=>{reads[i].textContent=valid?(v>0?'+':'')+v.toFixed(3).replace('-','−'):'—'});
    const position=t('第 '+(row+1)+' 行 · 第 '+(col+1)+' 列','Row '+(row+1)+' · column '+(col+1));
    label.textContent=position+(valid?'':t(' · 无配对数据',' · No paired data'));
    rowControl.value=row+1;rowLabel.textContent=(row+1)+' / '+nz;
    probe.value=col+1;probe.setAttribute('aria-valuetext',label.textContent);
    drawHeightProfile(chart,index,row,col,wave);
  }
  // Pick on the projected mesh, including perspective and the active layer's height.
  function pickRow(e){
    const rect=overlay.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    let best=Infinity,row=oceanProbe.row,column=oceanProbe.column;
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const p=points[j*nx+i];if(!p)continue;
      const q=(i+1<nx&&points[j*nx+i+1])||p;
      const dx=q.x-p.x,dy=q.y-p.y;
      const along=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1)));
      const distance=(p.x+along*dx-x)**2+(p.y+along*dy-y)**2;
      if(distance<best){best=distance;row=j;column=along>.5&&q!==p?i+1:i}
    }
    if(row!==oceanProbe.row||(card&&column!==oceanProbe.column)){oceanProbe.row=row;if(card)oceanProbe.column=column;redraw()}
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
  const share=section.querySelector('[data-share-transect]');
  return {draw,dispose:share?wireViewCopy(section,share,'oceanscope-card',pause):()=>{}};
}

function wireViewCopy(section,share,anchor,pause){
  const status=section.querySelector('[data-share-status]'),link=section.querySelector('[data-share-url]');
  let notice=0;
  share.onclick=async()=>{
    pause?.();updateAddress();
    const viewURL=new URL(location.href);viewURL.hash=anchor;
    const url=viewURL.href;
    clearTimeout(notice);link.hidden=true;
    try{await navigator.clipboard.writeText(url);status.textContent=t('已复制','Copied')}
    catch{link.value=url;link.hidden=false;link.select();status.textContent=t('请选择并复制链接','Select and copy the link')}
    if(section.isConnected)notice=setTimeout(()=>{status.textContent=''},2400);
  };
  return ()=>clearTimeout(notice);
}

function studyPipeline(id,title,steps){
  return `<section class="study-pipeline" data-study-pipeline aria-label="${title}"><h2>${title}</h2>
    <div class="chapter-steps" role="group" aria-label="${t('选择流程阶段','Select a pipeline stage')}">${steps.map(([name],i)=>`<button type="button" data-stage="${i}" aria-controls="${id}-${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
    ${steps.map(([name,detail],i)=>`<div id="${id}-${i}" class="chapter-note" ${i?'hidden':''}><h3>${name}</h3><p>${detail}</p></div>`).join('')}</section>`;
}
function studyPapers(items){
  return '<section class="study-references"><h3>'+t('相关汇报与图解','Related presentations')+'</h3><ul>'+items.map(([file,title,info])=>'<li><a href="'+archiveAsset('studies/'+file+'.pdf')+'" target="_blank" rel="noopener">'+title+' ↗</a><small>'+info+'</small></li>').join('')+'</ul></section>';
}
function studyReader(title,items,deck,count,extra=''){
  return `<section class="study-reader"><h2>${title}</h2>${items.map(([label,body],i)=>`<details ${i===0?'open':''}><summary>${label}</summary><p>${body}</p></details>`).join('')}${extra}
    ${deck?`<details class="report-deck"><summary>${t('翻阅课堂汇报','Browse the class presentation')} · ${count}</summary>
    <img loading="lazy" data-deck="${deck}" src="${archiveAsset('studies/'+deck+'/1.webp')}" alt="${t('汇报第 1 页','Presentation slide 1')}">
    <label class="archive-time"><span>${t('页','Slide')}</span><input type="range" min="1" max="${count}" value="1" step="1"><output>1 / ${count}</output></label>
    <a href="${archiveAsset('studies/'+deck+'.pdf')}" download>${t('下载完整原版 PDF','Download the original PDF')} ↓</a></details>` : ''}</section>`;
}
function wireStudyReaders(){
  for(const diagram of root.querySelectorAll('[data-study-pipeline]')){
    const buttons=diagram.querySelectorAll('[data-stage]'),notes=diagram.querySelectorAll('.chapter-note');
    buttons.forEach((button,i)=>button.onclick=()=>buttons.forEach((item,j)=>{item.setAttribute('aria-pressed',String(i===j));notes[j].hidden=i!==j}));
  }
  root.querySelectorAll('.report-deck').forEach(section=>{
    const img=section.querySelector('img'),slider=section.querySelector('input');
    slider.oninput=()=>{img.src=archiveAsset('studies/'+img.dataset.deck+'/'+slider.value+'.webp');img.alt=t('汇报第 ','Presentation slide ')+slider.value;section.querySelector('output').textContent=slider.value+' / '+slider.max};
  });
  const model=root.querySelector('.solver-wave');
  if(model){
    const time=model.querySelector('input'),direction=model.querySelector('select');
    function draw(){const dt=Number(time.value)/100,k=Math.PI,omega=Math.sqrt(9.81*k*Math.tanh(k*.8)),dx=Number(direction.value)*dt*omega/k;
      const pts=Array.from({length:241},(_,i)=>i+','+(30-20*Math.cos(k*(i/60-dx))).toFixed(2)).join(' ');
      model.querySelector('polyline').setAttribute('points',pts);model.querySelector('output').textContent=dt.toFixed(2)+' s · Δx '+(dx*100).toFixed(2)+' cm'}
    time.oninput=direction.onchange=draw;draw();
  }
}
const guideMemory=new Map();
function chapterPlayer(id,title,file,chapters,poster=file+'.webp'){
  const memory=guideMemory.get(id),selected=memory?.index??0;
  return `<section class="chapter-player" id="${id}" data-guide aria-label="${title}">
    <h2>${title}</h2><video controls playsinline preload="metadata" poster="${archiveAsset(poster)}" src="${archiveAsset(file+'.mp4')}" aria-label="${title}"></video>
    <div class="chapter-steps" role="group" aria-label="${t('选择步骤','Select a step')}">${chapters.map(([time,label],i)=>`<button type="button" data-time="${time}" aria-pressed="${i===selected}"><small>${Math.floor(time/60)}:${String(time%60).padStart(2,'0')}</small>${label}</button>`).join('')}</div>
    ${chapters.map(([,label,body],i)=>`<div class="chapter-note" ${i===selected?'':'hidden'}><h3>${label}</h3><p>${body}</p></div>`).join('')}</section>`;
}
function wireChapterPlayers(){
  const releases=[];
  root.querySelectorAll('[data-guide]').forEach(section=>{
    const video=section.querySelector('video'),buttons=[...section.querySelectorAll('[data-time]')],notes=section.querySelectorAll('.chapter-note');
    const nativeMemory=page==='motion'&&section.id==='title-animation';
    const prior=nativeMemory?null:guideMemory.get(section.id);
    function display(index){
      buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));notes[i].hidden=i!==index});
    }
    const indexAt=time=>Math.max(0,buttons.findLastIndex(b=>time+.04>=Number(b.dataset.time)));
    const sync=()=>display(indexAt(video.currentTime));
    buttons.forEach((b,i)=>b.onclick=()=>{video.currentTime=Number(b.dataset.time);display(i)});
    if(prior?.time){video.currentTime=prior.time;if(prior.playing)video.play().catch(()=>{})}
    video.ontimeupdate=video.onseeked=sync;
    releases.push(()=>{video.ontimeupdate=video.onseeked=null;if(nativeMemory)return;guideMemory.set(section.id,{time:video.currentTime,index:indexAt(video.currentTime),playing:!video.paused&&!video.ended});video.pause()});
  });
  return ()=>releases.forEach(fn=>fn());
}
function oceanCase(){
  const status=t('公开演示','Public demo');
  const lead=t('同一片海面，重建保留了哪些波峰？逐帧对照参考水面与重建结果。','Which crests survive reconstruction? Compare the reference and reconstructed surfaces, one frame at a time.');
  return '<header class="case-head ocean-head"><div class="ocean-status"><span>'+status+'</span><a href="'+oceanRepo+'" target="_blank" rel="noopener">GitHub ↗</a></div>'+
    '<h1 translate="no">OceanScope</h1><p>'+lead+'</p><p>'+t('OceanScope 是我为海洋重建与预测研究开发的浏览器分析工具。我们从同步的多视角图像研究动态海面，并尝试用较早时刻的观测预测后续变化。Houdini 模拟给出参考几何。我把参考水面和模型输出对齐到同一帧、同一坐标，在工具中量出波峰的高度差，再保存测点，让其他人也能复查。','I built OceanScope to evaluate model outputs in our ocean reconstruction and forecasting research. We investigate how to recover a moving sea surface from synchronized camera views and predict its later shape. A Houdini simulation supplies reference geometry. OceanScope compares the reference and model output at the same frame and coordinates, measures how far a crest is off, and saves the probe so another reviewer can reproduce the comparison.')+'</p><div class="case-path-links"><a href="'+actualDemo()+'">'+t('启动 OceanScope','Launch OceanScope')+' ↗</a><a href="'+routes('research',edition,'reconstruction')+'">'+t('关联研究','Related study')+' →</a><a href="'+oceanRepo+'/issues">'+t('提交反馈','Send feedback')+' ↗</a></div></header>'+
    (typeof oceanResearchFigures==='undefined'?'':'<section class="ocean-research-figures"><h2>'+t('从观测到误差','From observation to error')+'</h2><div>'+oceanResearchFigures.map(f=>'<figure><img src="'+archiveAsset('oceanscope-guide/'+f.img+'.webp')+'" alt="'+t(...f.title)+'"><figcaption><h3>'+t(...f.title)+'</h3><p>'+t(...f.text)+'</p></figcaption></figure>').join('')+'</div></section>')+
    chapterPlayer('ocean-workflow',t('OceanScope 工具演示 · 1:34','OceanScope tool demo · 1:34'),'oceanscope-guide/tool-demo',
      typeof oceanCaseSteps==='undefined'?[[0,'Gentle · F1049',lead]]:oceanCaseSteps.map((s,i)=>[i===0?0:s.time,t(...s.name),t(...s.finding)]),'oceanscope-guide/start.webp')+
    (siteBuild?'<section id="ocean-flow" class="ocean-steps-entry"><h2>'+t('波峰测量流程','Crest measurement workflow')+'</h2><ocean-case-flow lang="'+lang+'" data-media="'+archiveAsset('oceanscope-guide/')+'"><a href="'+siteAsset('oceanscope-review/'+lang+'.html')+'#step-0">'+t('打开逐步图解','Open the illustrated walkthrough')+' →</a></ocean-case-flow></section>':'');
}

const p05Pair={other:4,difference:false,side:'a'};

function positionP05Maps(images,index,difference){
  const row=Math.floor(index/12),column=index%12;
  images.forEach((img,plane)=>{
    img.style.left=(-100*column)+'%';
    img.style.top=(-100*(plane?2*row+Number(difference):row))+'%';
  });
}

function loadP05Plane(img,sheet){
  const src=siteAsset('p05/'+sheet+'.png');
  if(img.getAttribute('src')===src)return;
  const message=img.parentElement.querySelector('.p05-map-state');
  img.style.visibility='hidden';message.hidden=false;message.textContent=t('正在载入…','Loading…');
  img.onload=()=>{img.style.visibility='visible';message.hidden=true};
  img.onerror=()=>{message.textContent=t('画面未能载入','Image unavailable')};
  img.src=src;
}

function p05CardPreview(){
  const plane=i=>`<div class="p05-card-layer"><div class="p05-map"><img data-p05-plane="${i}" loading="lazy" alt="" draggable="false"><span class="p05-map-state" hidden></span></div></div>`;
  return `<section class="p05-card-preview" data-tile-interactive aria-label="${t('P05 同帧回放','P05 matched replay')}">
    <div class="p05-card-labels"><span>${t('参考海面','Reference surface')}</span><span data-replay-label></span></div>
    <div class="p05-card-wipe" style="--cut:${miniState.houdini}%">
      ${plane(1)}${plane(0)}<span class="split-mark" aria-hidden="true"></span>
      <input class="split-input" type="range" min="0" max="100" value="${miniState.houdini}" aria-label="${t('拖动对比参考和候选','Drag to compare reference and candidate')}">
    </div>
    <div class="p05-card-score"><span>${t('逐帧频谱误差','Frame spectral error')} <strong data-replay-score></strong></span>
      <button type="button" data-replay-delta>${t('高度差','Height difference')}</button></div>
    <div class="p05-card-transport">
      <button type="button" data-replay-play></button>
      <div class="p05-card-trace"><svg viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polygon></polygon><polyline></polyline></svg><i aria-hidden="true"></i>
        <input type="range" min="0" max="95" step="1" id="card-p05-frame" aria-label="${t('沿误差曲线选择回放帧','Scrub the error curve to select a frame')}"></div>
      <output for="card-p05-frame"></output>
    </div></section>`;
}

function wireP05Card(card){
  const find=s=>card.querySelector(s),wipe=find('.p05-card-wipe'),slider=find('#card-p05-frame');
  const play=find('[data-replay-play]'),delta=find('[data-replay-delta]'),trace=find('.p05-card-trace');
  const images=[find('[data-p05-plane="0"]'),find('[data-p05-plane="1"]')];
  const max=Math.max(...inverseSpectrum.flat());
  let timer=null;
  function frame(){
    const i=state.p05Index,number=1097+2*i;
    positionP05Maps(images,i,p05Pair.difference);
    slider.value=i;slider.setAttribute('aria-valuetext',t('第 '+number+' 帧','Frame '+number));
    trace.style.setProperty('--cursor',100*i/95+'%');
    find('output').textContent=t('帧 ','F ')+number;
    find('[data-replay-score]').textContent=(inverseSpectrum[state.candidate][i]/100).toFixed(2)+'%';
  }
  function show(){
    const n=state.candidate;
    loadP05Plane(images[0],'reference');loadP05Plane(images[1],'candidate-'+(n+1));
    find('[data-replay-label]').textContent=p05Pair.difference?'C'+(n+1)+' − '+t('参考','reference')+' · ±0.10':'C'+(n+1)+' · '+t('候选海面','Replay surface');
    delta.setAttribute('aria-pressed',String(p05Pair.difference));
    const points=inverseSpectrum[n].map((v,i)=>(100*i/95).toFixed(2)+','+(30-28*v/max).toFixed(2)).join(' ');
    find('polyline').setAttribute('points',points);find('polygon').setAttribute('points','0,32 '+points+' 100,32');
    frame();
  }
  function playLabel(){
    play.textContent=timer===null?'▶':'Ⅱ';
    play.setAttribute('aria-label',timer===null?t('播放回放','Play replay'):t('暂停回放','Pause replay'));
  }
  function stop(){clearInterval(timer);timer=null;playLabel()}
  function suspend(){if(timer!==null){stop();updateAddress()}}
  play.onclick=()=>{
    if(timer!==null){suspend();return}
    timer=setInterval(()=>{state.p05Index=(state.p05Index+1)%96;frame()},1000/12);playLabel();
  };
  slider.oninput=()=>{stop();state.p05Index=Number(slider.value);frame()};
  delta.onclick=()=>{p05Pair.difference=!p05Pair.difference;show();updateAddress()};
  find('.candidate-options').onchange=show;
  wireSurfaceDivider(wipe,'houdini');
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)suspend()});
  const onVisibility=()=>{if(document.hidden)suspend()};
  observer.observe(card);document.addEventListener('visibilitychange',onVisibility);show();playLabel();
  return ()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',onVisibility)};
}

function p05Tables(){
  const a=records[state.candidate],b=records[p05Pair.other];
  const labels=[t('振幅','Amplitude'),t('风速','Wind speed'),t('风向','Wind direction'),t('频谱误差','Spectral error'),t('起伏强度比','Amplitude ratio'),t('居中逐点误差','Centered pointwise error')];
  const precision=[3,3,2,2,3,3];
  const format=(v,i)=>v.toFixed(precision[i])+(i===2?'°':i===3?'%':'');
  function table(title,indices){
    return `<table><caption>${title}</caption><thead><tr><th scope="col"><span class="visually-hidden">${title}</span></th><th scope="col">C${state.candidate+1}</th><th scope="col">C${p05Pair.other+1}</th></tr></thead><tbody>${indices.map(i=>{
      const changed=i<3&&a[i]!==b[i];
      return `<tr${changed?' class="p05-changed"':''}><th scope="row">${labels[i]}${changed?' <small>'+t('已变更','Changed')+'</small>':''}</th><td>${format(a[i],i)}</td><td>${format(b[i],i)}</td></tr>`;
    }).join('')}</tbody></table>`;
  }
  return table(t('回放参数','Replay settings'),[0,1,2])+table(t('96 帧平均评分','Mean scores over 96 frames'),[3,4,5]);
}

function milkWalkthrough(){
  return chapterPlayer('milk-workflow',t('牛奶分支 · 从 A 机到独立 D 机','Milk branch · from camera A to an independent D replay'),'parameter-lab/milk-v002',[
    [0,t('输入 A 机','Input from A'),t('固定梨形杯和喷口倾角，载入 p10 的 16 帧 A 机合成片。画面以原速重复，便于检查奶流与杯沿的位置关系。','Load the 16-frame synthetic A clip for p10. Cup and nozzle angle are fixed. The short clip repeats at source speed so you can inspect the stream against the rim.')],
    [4,t('估计喷口位置','Estimate nozzle X'),t('选择牛奶位置模型 v1。面板从 5 个有效时刻估计 X = +4.1158 mm。正数代表从 A 机看向右，已知真值为 +4.1000 mm。','Select the v1 milk position model. Five valid samples give X = +4.1158 mm, to camera A’s right. The known synthetic position is +4.1000 mm.')],
    [8,t('独立回放验证','Verify from D'),t('将预测写入 Houdini，重新解算，从保留的 D 机比较。此例的杯沿处中位绝对偏移由居中基线的 7.41 px 降到 0.13 px。','Write the prediction to Houdini and re-simulate. At the rim in the held-out D view, median absolute offset falls from 7.41 px for the centered baseline to 0.13 px in this case.')]
  ],'parameter-lab/milk-panel.webp')+'<p>'+t('这个工具把视频测量转换为艺术家可以复查、修改和回放的参数。牛奶分支已验证固定合成布景中的位置插值；实拍迁移和面向艺术家的用户研究仍在筹备。','The tool turns video measurements into settings artists can inspect, edit and replay. The milk branch has been evaluated on position interpolation in a fixed synthetic setup. Transfer to filmed pours and an artist user study are planned.')+'</p>'+ (page==='tools'?'<nav class="case-path-links"><a href="'+routes('research',edition,'inverse')+'#milk-study">'+t('查看海洋与牛奶参数反演研究','Read the ocean and milk inversion study')+' →</a></nav>':'');
}
function oceanReplayLab(){
  const native=archiveAsset('parameter-lab/ocean-panel.webp');
  const options=records.map((_,i)=>`<option value="${i}">C${i+1}</option>`).join('');
  return `    <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol><li>${t('从 C1 和 C5 开始。两组只改了风速，先在第 1193 帧选一处波峰，再切到「高度差」看它在两组回放中偏高还是偏低。','Start with C1 and C5. Only wind speed changes. Pick a crest in frame 1193, then switch to Height difference to see where each replay rises above or falls below the reference.')}</li>
    <li>${t('拖动时间轴看这处差异如何变化，再用下方的 96 帧均值比较整段回放。','Scrub to follow the difference through time, then compare the 96-frame means below the viewer.')}</li></ol></aside>
    <section class="case-demo p05-lab" id="p05-replay" data-p05-lab data-tile-interactive aria-labelledby="p05-title">
      <div class="p05-pair-head"><h2 id="p05-title">${t('候选回放对照','Compare replays')}</h2><div class="p05-selects">
      ${['a','b'].map(s=>`<label>${t('候选 ','Candidate ')+s.toUpperCase()} <select data-p05-select="${s}">${options}</select></label>`).join('')}</div></div>
      <div class="p05-plate"><div class="p05-plate-head"><h3>${t('同帧水面','Matched surfaces')}</h3><div role="group" class="p05-tabs" aria-label="${t('对照视图','Comparison view')}">
        <button type="button" data-p05-view="height">${t('水面高度','Surface height')}</button><button type="button" data-p05-view="difference">${t('高度差','Height difference')}</button></div></div>
      <div class="p05-mobile-tabs p05-tabs" role="group" aria-label="${t('显示候选','Visible candidate')}"><button type="button" data-p05-side="a"></button><button type="button" data-p05-side="b"></button></div>
      <div class="p05-maps">${['reference','a','b'].map((s,i)=>`<figure data-p05-panel="${s}"><figcaption></figcaption><div class="p05-map"><img data-p05-plane="${i}" alt="" draggable="false"><span class="p05-map-state" hidden></span></div></figure>`).join('')}</div>
      <div class="p05-legend"><i aria-hidden="true"></i><span>${t('蓝负 · 白零 · 红正','Blue − · white 0 · red +')}</span><span data-p05-scale></span></div></div>
      <div class="p05-transport"><button type="button" data-p05-play></button><label for="p05-frame">${t('当前帧','Current frame')}</label><input id="p05-frame" type="range" min="0" max="95" step="1" value="${state.p05Index}"><output for="p05-frame" data-p05-clock></output></div>
      <p class="p05-frame-score"><span>${t('当前帧频谱误差','Spectral error at this frame')}</span> <strong data-frame-score></strong></p>
      <div class="p05-tables" data-p05-tables></div>
      <div class="view-share"><button type="button" data-p05-share>${t('复制对照链接','Copy comparison link')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('对照链接','Comparison link')}"></div>
    </section>`+(page==='home'?'':`
    <section class="p05-notes"><div><h2>${t('只改风速，会看见什么？','What changes with wind speed?')}</h2><p>${t('C1 与 C5 的振幅和风向相同。风速从 4.997 调到 5.077，平均频谱误差从 12.73% 降到 12.38%，但 C1 的起伏强度比 1.005 更接近参考值 1。','C1 and C5 share the same amplitude and wind direction. Increasing wind speed from 4.997 to 5.077 brings mean spectral error down from 12.73% to 12.38%. C1’s amplitude ratio of 1.005 is closer to the reference value of 1.')}</p>
    <p>${t('高度差取候选减参考。选中一处波峰，看它在连续几帧中是否总偏高或偏低。五组回放共用色标，超出色标的数值显示为端点颜色。','Height difference is candidate minus reference. Follow one crest through a few frames and watch whether it stays too high or too low. All five replays share the same scales, with values outside the range shown in the endpoint colors.')}</p></div>
    <figure><a href="${native}" target="_blank" rel="noopener"><img src="${native}" width="1920" height="1080" loading="lazy" alt="${t('Houdini 中 P05 候选 C3 的参数、评分与同帧高度图','P05 candidate C3, scores and matched height maps in Houdini')}"></a><figcaption><span>${t('Houdini · P05 候选 C3','Houdini · P05 candidate C3')}</span><a href="${native}" target="_blank" rel="noopener">${t('查看原图','Full image')} ↗</a></figcaption></figure></section>`);
}
function houdiniCase(){
  const clip=(siteBuild?siteAsset('p05/'):'../../public/p05/')+'walkthrough-'+lang;
  return `<header class="case-head ocean-head houdini-head"><div class="ocean-status"><span>${t('开发中','In development')}</span></div>
    <h1 translate="no">Ocean Parameter Lab</h1><p>${t('从一段海浪参考视频出发，AI 推荐振幅、风速和风向。把两组已记录的 Houdini 回放对齐到同一帧，检查哪组参数更接近参考海面。','Starting with a reference clip, the AI proposes amplitude, wind speed and wind direction. Compare two recorded Houdini replays at the same frame to see which settings better match the reference surface.')}</p>
    <ul class="ocean-stack" aria-label="${t('插件技术','Plugin technology')}"><li>Houdini FX</li><li>Python Panel</li></ul></header>
    <section id="native-walkthrough"><h2>${t('在插件里选一组海浪参数','Choosing wave parameters in the plug-in')}</h2><p>${t('22 秒原生面板操作回放。载入 P05 已核验的记录，从 AI 基准进入五组候选，选择 C3、拖动帧号，再切到 C5 比较频谱误差。','A 22-second walkthrough of the native panel using verified P05 replay data. Open the five candidates from the AI baseline, select C3, scrub the frames, then switch to C5 to compare spectral error.')}</p>
    <video data-playback-key="houdini-native" controls playsinline preload="none" width="844" height="800" aria-label="${t('P05 原生面板操作回放','P05 native panel walkthrough')}" poster="${clip}.webp" src="${clip}.mp4"></video>
    <nav class="case-path-links"><a data-fixed-shot href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">${t('接着看 Sci-Fi Gun · 00:29 参数对照','Next: Sci-Fi Gun · HDA comparison at 00:29')} →</a></nav></section>
    ${milkWalkthrough()}
    ${oceanReplayLab()}
    <nav class="case-path-links"><a data-fixed-shot href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">${t('Sci-Fi Gun · 00:29 参数对照','Sci-Fi Gun · HDA comparison at 00:29')} →</a><a href="${routes('research',edition,'reconstruction')}#paper-evidence">${t('从输入机位看水面重建','Trace camera inputs to a reconstruction')} →</a><a href="${routes('ocean')}#ocean-flow">OceanScope →</a><a href="${routes('cv')}">CV →</a></nav>`;
}

let caseVideoPlayback;
function wireCaseVideo(video){
  const mast=root.querySelector('.mast');
  const visibleTop=()=>Math.max(0,mast?.getBoundingClientRect().bottom??0);
  const playbackKey=video.dataset.playbackKey||video.src;
  if(caseVideoPlayback?.src===playbackKey){
    const {time,playing,rate,top}=caseVideoPlayback;
    video.playbackRate=rate;
    if(time>0){
      video.preload='auto';
      // Before metadata arrives, currentTime sets the new clip's starting position.
      video.currentTime=time;
    }
    if(playing)video.play().catch(()=>{});
    if(top!==null){
      const rect=video.getBoundingClientRect();
      const target=Math.max(visibleTop()+8,Math.min(top,innerHeight-rect.height-8));
      window.scrollBy({top:rect.top-target,behavior:'instant'});
    }
  }
  return ()=>{
    const rect=video.getBoundingClientRect();
    const visible=rect.bottom>visibleTop()&&rect.top<innerHeight;
    caseVideoPlayback={src:playbackKey,time:video.currentTime,playing:!video.paused&&!video.ended,
      rate:video.playbackRate,top:visible?rect.top:null};
    video.pause();
  };
}

function wireHoudiniCase(lab){
  const find=selector=>lab.querySelector(selector);
  const slider=find('#p05-frame'),play=find('[data-p05-play]'),clock=find('[data-p05-clock]'),score=find('[data-frame-score]');
  const figures=Array.from(lab.querySelectorAll('[data-p05-panel]'));
  const images=figures.map(f=>f.querySelector('img'));
  const first=find('[data-p05-select=a]'),second=find('[data-p05-select=b]');
  const sides=lab.querySelectorAll('[data-p05-side]'),views=lab.querySelectorAll('[data-p05-view]');
  let timer=null;
  function drawFrame(){
    const i=state.p05Index;
    const stamp=(1097+i*2)+' / '+(4+i/12).toFixed(2)+' s';
    positionP05Maps(images,i,p05Pair.difference);
    slider.value=i;slider.setAttribute('aria-valuetext',t('帧 ','Frame ')+stamp);clock.textContent=stamp;
    score.textContent=[state.candidate,p05Pair.other].map(n=>'C'+(n+1)+'　'+(inverseSpectrum[n][i]/100).toFixed(2)+'%').join('　·　');
    play.textContent=timer?'Ⅱ':'▶';play.setAttribute('aria-label',timer?t('暂停回放','Pause replay'):t('播放回放','Play replay'));
  }
  function showPair(){
    const candidates=[state.candidate,p05Pair.other];
    first.value=candidates[0];second.value=candidates[1];
    lab.dataset.side=p05Pair.side;
    figures.forEach((fig,plane)=>{
      const code=plane?'C'+(candidates[plane-1]+1):'';
      const title=plane?code+' · '+(p05Pair.difference?t('高度差','Difference'):t('水面高度','Height')):t('参考水面','Reference height');
      fig.querySelector('figcaption').textContent=title;
      loadP05Plane(images[plane],plane?'candidate-'+(candidates[plane-1]+1):'reference');
    });
    sides.forEach((btn,i)=>{btn.textContent='C'+(candidates[i]+1);btn.setAttribute('aria-pressed',String(btn.dataset.p05Side===p05Pair.side))});
    views.forEach(btn=>btn.setAttribute('aria-pressed',String((btn.dataset.p05View==='difference')===p05Pair.difference)));
    find('[data-p05-scale]').textContent=p05Pair.difference?t('参考 ±0.30　高度差 ±0.10','Reference ±0.30 · differences ±0.10'):t('水面高度 ±0.30','Surface height ±0.30');
    find('[data-p05-tables]').innerHTML=p05Tables();drawFrame();
  }
  function stop(){if(timer!==null){clearInterval(timer);timer=null}}
  function pause(){stop();drawFrame();updateAddress()}
  first.onchange=second.onchange=e=>{
    stop();
    const n=Number(e.target.value);
    if(e.target===first){
      if(n===p05Pair.other)p05Pair.other=state.candidate;
      state.candidate=n;
    }else{
      if(n===state.candidate)state.candidate=p05Pair.other;
      p05Pair.other=n;
    }
    p05Pair.side=e.target===first?'a':'b';showPair();updateAddress();
  };
  views.forEach(btn=>btn.onclick=()=>{
    stop();p05Pair.difference=btn.dataset.p05View==='difference';showPair();updateAddress();
  });
  sides.forEach(btn=>btn.onclick=()=>{
    stop();p05Pair.side=btn.dataset.p05Side;showPair();updateAddress();
  });
  play.onclick=()=>{
    if(timer!==null){pause();return}
    timer=setInterval(()=>{state.p05Index=(state.p05Index+1)%96;drawFrame()},1000/12);drawFrame();
  };
  slider.oninput=()=>{stop();state.p05Index=Number(slider.value);drawFrame()};
  slider.onchange=updateAddress;
  const disposeShare=wireViewCopy(lab,find('[data-p05-share]'),'p05-replay',()=>{stop();drawFrame()});
  const visibility=()=>{if(document.hidden&&timer!==null)pause()};
  const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&timer!==null)pause()});
  observer.observe(lab);document.addEventListener('visibilitychange',visibility);showPair();
  const walkthrough=root.querySelector('#native-walkthrough video');
  const stopWalkthrough=walkthrough?wireCaseVideo(walkthrough):null;
  return ()=>{stopWalkthrough?.();stop();disposeShare();observer.disconnect();document.removeEventListener('visibilitychange',visibility)};
}

function vfxArtistRoutes(){
  const media=siteBuild?siteBase:'../../public/';
  return `<a class="back-wall" href="${routes('home')}">← ${t('返回首页','Back to home')}</a>
    <header class="case-head"><h1>VFX Artist${inkDot}</h1></header>
    <nav class="vfx-routes" aria-label="${t('VFX 作品路线','VFX portfolio paths')}">
      <a data-fixed-view href="${cgReelURL()}">
        <div class="vfx-route-preview">
          <span class="vfx-frame-pair"><img src="${media}fx/f1160-shot2-frame51.webp" width="960" height="818" alt="${t('《F1160》SHOT2 中抬起头的机器人','The robot looking up in F1160, SHOT2')}"></span>
          <img src="${media}kia/city.webp" width="1280" height="682" alt="${t('KIA 城市篇的夜景汽车镜头','A car at night in the KIA city film')}">
        </div>
        <h2>CG Generalist <span aria-hidden="true">→</span></h2>
        <p>${t('先看 2 分 24 秒的 CG Demo Reel，再看 OnePlus Pad 和 KIA 的广告镜头。','Watch the 2:24 CG Demo Reel, then explore commercial shots for OnePlus Pad and KIA.')}</p>
      </a>
      <a data-fixed-shot href="${shot2BreakdownURL()}">
        <div class="vfx-route-preview">
          <img src="${media}fx/explosion-passes.webp" width="1280" height="720" alt="${t('《Explosion》中向上翻卷的火球','The rising fireball in Explosion')}">
          <img src="${media}fx/free-guy-rbd-cover.webp" width="800" height="544" alt="${t('《失控玩家》RBD 镜头复现中冲出碎墙的红车','A red car breaking through a wall in the Free Guy RBD study')}">
        </div>
        <h2>FX Artist <span aria-hidden="true">→</span></h2>
        <p>${t('从《F1160》SHOT2 的第 51 帧开始，逐帧对照成片与白模。','Start at frame 51 of F1160 · SHOT2 and compare the final render with the clay pass.')}</p>
      </a>
      <a class="vfx-motion-entry" data-fixed-view href="${routes('motion')}#motion-reel">
        <div class="vfx-route-preview">
          <img src="${media}motion-graphics/showreel.webp" width="1280" height="720" alt="${t('动态图形作品集中的产品画面','Product imagery from the motion graphics showreel')}">
          <img src="${media}motion-graphics/to-be-hero-x-title.webp" width="1280" height="720" alt="${t('《凸变英雄X》片名动画','To Be Hero X animated title')}">
        </div>
        <div><h2>Motion Graphics <span aria-hidden="true">→</span></h2>
        <p>${t('观看动态图形 Showreel、《凸变英雄X》的片名动画和 OnePlus Pad 产品广告。','Explore the motion graphics showreel, title animation for To Be Hero X and product shots for OnePlus Pad.')}</p></div>
      </a>
    </nav>`;
}

function motionGraphics(){
  return `<a class="back-wall" href="${routes('vfx')}">← ${t('返回 VFX Artist','Back to VFX Artist')}</a>
    <header class="case-head"><h1>${t('动态图形','Motion Graphics')}${inkDot}</h1></header>
    <figure class="full-film" id="motion-reel">
      <figcaption><strong>${t('动态图形作品集','Motion Showreel')} · 1:20</strong><a href="https://vimeo.com/1137571589" target="_blank" rel="noopener">Vimeo ↗</a></figcaption>
      <iframe title="${t('Scout Liao 的动态图形作品集','Motion Showreel by Scout Liao')} · 2022–2025" src="https://player.vimeo.com/video/1137571589?autopause=1&amp;playsinline=1" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>
    </figure>
    ${fullFilm(t('《凸变英雄X》· 完整动态设计作品','To Be Hero X · Full motion design film'),'films/to-be-hero-x.mp4','motion-graphics/to-be-hero-x-title.webp','https://www.scoutl.com/raylux-1-1-2')}
    ${chapterPlayer('title-animation',t('逐拍看片名动画','Break down the title animation'),'motion-graphics/to-be-hero-x-title',[
      [0,t('字形入场','Letter reveal'),t('红色笔画分段出现。把时间轴往回拖，可以看到横条如何组成字形。','Scrub through the opening to see strips of red type assemble the letterforms.')],
      [1,t('色彩反转','Palette reversal'),t('绿色字标与红色底面把轮廓推到前景。','A green wordmark against red brings the silhouette forward.')],
      [2,t('错位','Horizontal offset'),t('水平色块短暂错开，把字标拆成数条。','Horizontal strips slide out of register and break the wordmark apart.')],
      [3,t('定版','Final lockup'),t('色块归位，白色片名与红色 X 落在黑底上。','The pieces settle into a white title and a red X against black.')]
    ])}
    <nav class="case-path-links" aria-label="${t('相关项目','Related work')}"><a class="case-next" href="${routes('commercial')}">${t('看 OnePlus Pad 的灯光、动画与合成','See lighting, animation and compositing for OnePlus Pad')} →</a><a href="${routes('cv')}">CV →</a></nav>`;
}

function folioDetail(){
  if(page==='f1160'||page==='rbd')return archiveFilmCase();
  if(page==='vfx')return vfxArtistRoutes();
  if(page==='motion')return motionGraphics();
  const all=wallProjects();
  const fromFxCard=page==='fx'&&query.get('from')==='fx-card';
  const back='<a class="back-wall" href="'+visitURL(routes('home')+(fromFxCard?'#fx-shot2':'#work'))+'">← '+(fromFxCard?t('返回首页 FX 卡','Back to FX card'):t('返回作品墙','Back to all projects'))+'</a>';
  if(siteBuild && page==='tools')return back+parameterLabHub();
  if(siteBuild && (page==='labOcean'||page==='labMilk'))return parameterBranch(page==='labOcean'?'ocean':'milk');
  if(page==='projects'){
    all.push({label:t('商业动态图形','Commercial motion design'),title:'OnePlus Pad',href:routes('commercial'),summary:t('两段产品广告镜头的灯光、动画与合成。','Lighting, animation and compositing on two product shots.')});
    all.push({label:t('动态图形','Motion design'),title:'Motion Graphics',href:routes('motion'),summary:t('个人 Showreel 与《凸变英雄X》片名动画。','The motion graphics showreel and title animation for To Be Hero X.')});
    all.push({label:t('商业广告','Commercial'),title:'KIA',href:routes('kia'),summary:t('城市与森林两段汽车广告镜头的贴图、灯光、动画与特效合成。','Texturing, lighting, animation and FX compositing for the City and Forest excerpts.')});
    all.push({label:t('程序化建模','Procedural modeling'),title:'Sci-Fi Gun',href:routes('procedural'),summary:t('逐帧对照 Houdini HDA 参数与模型外观。','Scrub the Houdini HDA demonstration to compare its controls and the resulting model.')});
    return back+'<header class="case-head"><h1>'+names().projects+inkDot+'</h1></header><div class="folio-index">'+all.map(p=>
      '<article><p class="folio-kind">'+p.label+'</p><h2><a href="'+p.href+'">'+p.title+'</a></h2><p>'+p.summary+'</p></article>').join('')+'</div>';
  }
  if(page==='cg')return back+portfolioReels();
  if(page==='cv')return back+cvPage();
  if(page==='commercial')return back+padCase();
  if(page==='kia')return back+kiaCase();
  if(page==='procedural')return back+modelCase();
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
    const entry=project?'<a class="plate-route" '+(project.id==='reel'?'':'tabindex="-1" ')+'href="'+project.href+'" aria-label="'+(project.id==='reel'?record:compactTitle(project))+'">'+record+' <b aria-hidden="true">→</b></a>':'<span>'+record+'</span>';
    return '<div class="plate-mast"><span class="folio-kind">'+kind+'</span>'+entry+'</div>';
  };
  const intro=(project,title,caption,extra='')=>'<div class="folio-intro"><h2><a class="tile-link" href="'+project.href+'">'+title+'</a></h2><p class="mini-caption">'+caption+'</p>'+extra+'</div>';
  const footer=(left,right)=>'<footer class="folio-foot">'+left+right+'</footer>';
  const oceanProject={...entries[0],href:entries[0].href+'#ocean-flow'};
  const ocean='<article id="oceanscope-card" class="folio-card folio-large folio-ocean" data-project-tile="ocean" style="view-transition-name:project-ocean" data-section="tools"'+showGroup('tools')+'>'+
    mast(t('浏览器工具','Browser tool'),'OceanScope v2')+
    intro(oceanProject,'OceanScope',t('点选海面上的一处波峰，沿下方剖面拖动，读取同一位置的高度。','Pick a crest on the surface, then trace its height along the profile below.'))+
    '<div class="ocean-card-modes">'+folioModes()+'</div>'+viewer(folioMeasured)+oceanCardProfile()+(folioMeasured?oceanErrorChart():'')+
    footer('<span class="ocean-card-source">'+(folioMeasured?'Gentle / Best_1027':t('解析波场 · 30 秒','Analytic waves · 30 s'))+'</span>',open(entries[0].href+'#ocean-flow',t('流程演示','Walkthrough')))+'</article>';
  const plugin={...entries[1],href:siteBuild?entries[1].href:entries[1].href+'#p05-replay'};
  const tool='<article id="houdini-card" class="folio-card folio-large folio-tool" data-project-tile="houdini" style="view-transition-name:project-houdini" data-section="tools"'+showGroup('tools')+'>'+
    mast(entries[1].label,t('候选回放','Candidate replays'))+
    intro(plugin,'Fluid Parameter Lab',siteBuild?t('先看三个参数怎样改变海面，再用同帧回放检验反推的参数。','See how three settings shape a wave, then test the inferred settings against a reference.'): t('选一组候选，拖动分隔线对照海面，再沿误差曲线逐帧查看。','Pick a replay, drag the divider across the water, then scrub the error curve to inspect a frame.'))+
    (siteBuild?oceanSweepGallery()+oceanReplayLab():('<div class="folio-instrument">'+candidateSelector()+'<div id="values">'+readings()+'</div></div>'+p05CardPreview()))+
    footer(siteBuild?'<a class="folio-link" href="'+routes('labOcean')+'#p05-flow">'+t('海洋流程','Ocean workflow')+' →</a><a class="folio-link" href="'+routes('labMilk')+'#milk-case">'+t('牛奶流程','Milk workflow')+' →</a>':'<div id="result" aria-live="polite">'+resultNote()+'</div>',open(entries[1].href,t('选择实验','Choose a lab')))+'</article>';
  const recordsById={reel:t('SHOT2 镜头拆解','SHOT2 breakdown'),reconstruction:'Gentle / Best_1027',inverse:'P05'};
  const captions={reel:t('我独立完成的毕业短片。从机器人抬头切到雪地全景，再看肩甲近景。选「SHOT2 同帧对照」可拖动中线，比较白模与成片。','My solo graduation film. The robot looks up, the view opens onto the snow, then cuts to the weathered armor. Select SHOT2 comparison to reveal the clay and final renders at the same frame.')};
  const small=entries.filter(p=>p.group==='research').concat(entries.filter(p=>p.group==='fx')).map(p=>{
    if(p.id==='inverse'){
      const project={...p,href:p.href+'#inverse-replay'};
      const caption=t('哪组参数能重现参考海浪？选一组候选，在同一帧比较水面，再沿误差曲线找到偏差最大的时刻。研究页还收录了牛奶倾倒实验。','Which settings reproduce the reference waves? Pick a candidate, compare both surfaces at the same instant, then find the frame where their spectra diverge most. The study also covers milk pours.');
      return '<article id="inverse-card" class="folio-card folio-small" data-project-tile="inverse" data-section="research"'+showGroup('research')+'>'+
        mast(p.label,'P05',project)+intro(project,compactTitle(p),caption)+inverseCard()+
        footer('<span>'+t('P05 · 96 帧','P05 · 96 frames')+'</span>',open(project.href,t('进入研究','Open study')))+'</article>';
    }
    if(p.id==='gaussian'){
      const project={...p,href:p.href+'#gs-compare'};
      const caption=t('一缕薄烟、一片浪尖的反光，高斯表示能保留多少细节？切换下方两组渲染，找一处放大看。','How much detail do splats retain at the edge of a plume or in a wave’s reflection? Switch between the renders and zoom in on a detail.');
      return '<article id="gaussian-card" class="folio-card folio-small" data-project-tile="gaussian" style="view-transition-name:project-gaussian" data-section="research"'+showGroup('research')+'>'+
        mast(p.label,'3D Gaussian Splatting',project)+intro(project,p.title,caption)+gaussianCard()+
        footer('<span>'+t('团队实验 · Unreal Engine 5.5.4','Team study · Unreal Engine 5.5.4')+'</span>',open(project.href,t('进入研究','Open study')))+'</article>';
    }
    if(p.id==='reconstruction'){
      const project={...p,href:p.href+'#paper-evidence'};
      const caption=t('我们用 12 个机位同步观察 Gentle 海况，从多个视角重建海面高度。这里选取九帧，对照参考水面，找出被抬高或压低的波峰。进入研究页，可比较从已有观测外推波形的基线。','We reconstruct a moving sea surface from 12 synchronized camera views. Nine frames show where the recovered crests rise above or fall below the reference. Open the study to compare baselines for forecasting from earlier observations.');
      return '<article id="reconstruction-card" class="folio-card folio-small" data-project-tile="reconstruction" data-section="research"'+showGroup('research')+'>'+
        mast(p.label,recordsById[p.id],project)+intro(project,p.title,caption,reconstructionInput())+miniDemo(p.id,true)+'</article>';
    }
    const reel=p.id==='reel';
    if(reel)p={...p,href:visitURL(p.href+'&from=fx-card#breakdown')};
    const title=reel?'F1160':compactTitle(p);
    const transition=' style="view-transition-name:project-'+p.id+'"';
    return '<article class="folio-card folio-small" data-project-tile="'+p.id+'"'+(reel?' id="fx-shot2" tabindex="-1"':'')+transition+' data-section="'+p.group+'"'+showGroup(p.group)+'>'+
      mast(reel?t('VFX · 毕业短片','VFX · Graduation film'):p.label,recordsById[p.id],p)+intro(reel?{href:routes('f1160')+'#full-film'}:p,title,captions[p.id]||p.summary)+miniDemo(p.id,true)+
      (reel?'<a class="f1160-project" href="'+routes('f1160')+'#full-film">'+t('看完整短片与镜头拆解','Full film and shot breakdowns')+' · 03:14 →</a>':'')+'</article>';
  }).join('');
  return folioHero()+'<section id="work" tabindex="-1" aria-labelledby="work-title"><header class="folio-directory"><h2 id="work-title">'+t('作品','Work')+inkDot+'</h2><span>'+t('可在卡片内直接操作','Interactive project demos')+'</span></header><div role="group" class="folio-filter" aria-label="'+t('筛选项目','Filter projects')+'">'+
    Object.entries(filterLabels()).map(([key,label])=>'<button type="button" data-folio-filter="'+key+'" aria-pressed="'+(category===key)+'">'+label+'</button>').join('')+
    '</div><div class="folio-grid">'+ocean+tool+small+'</div><p class="visually-hidden" role="status" id="folio-status"></p></section>'+archiveCard()+profileTiles();
}

function wireFolio(){
  wireViewer();
  const stopViewer=release;
  const stopCard=siteBuild?wireHoudiniCase(root.querySelector('[data-p05-lab]')):wireP05Card(root.querySelector('#houdini-card'));
  const stopGaussian=wireGaussianCase(root.querySelector('[data-gs-card]'));
  const stopInverse=wireInverseCard(root.querySelector('#inverse-card'));
  const stopArchive=wireArchiveTiles();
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
  return ()=>{stopViewer();stopCard();stopInverse();stopGaussian();stopArchive()};
}

;
const labNames = { ocean: ['海洋', 'Ocean'], milk: ['牛奶', 'Milk'] };
const labPages = { ocean: 'labOcean', milk: 'labMilk' };
const labName = medium => t(...labNames[medium]);
const labAsset = file => archiveAsset('parameter-lab/' + file);

function parameterLabHub() {
  const cards = [
    ['ocean', 'parameter-lab/ocean-panel.webp', t('从海面运动估计振幅、风速和风向，再用同一帧检验五组回放。','Estimate amplitude, wind speed and direction from moving water, then compare five replays at the same instant.')],
    ['milk', 'parameter-lab/milk-panel.webp', t('从 A 机估计喷口偏移，再用独立的 D 机检查奶流落在杯沿的哪里。','Estimate nozzle offset from camera A, then use camera D to check where the stream meets the rim.')]
  ];
  return `<header class="case-head ocean-head"><h1 translate="no">Fluid Parameter Lab</h1><p>${t('同一个 Houdini 面板，两种反推模拟参数的实验。选择一种流体开始。','Two experiments in one Houdini panel. Choose a fluid to trace how video becomes simulation settings.')}</p></header>
    <nav class="lab-options" aria-label="${t('选择材料与实验','Choose a material and experiment')}">${cards.map(([key,image,description])=>
      `<a href="${routes(labPages[key])}"><img src="${archiveAsset(image)}" alt="" width="640" height="350"><h2>${labName(key)} <span aria-hidden="true">→</span></h2><p>${description}</p></a>`).join('')}</nav>`;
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
    t('Studio B 研究固定杯型、倾角和流速，从单机位视频估计喷口相对杯沿中心的水平偏移。把估计写回 Houdini 后，用另一个机位检验重新模拟的奶流。','Studio B fixes the glass, tilt and flow rate and estimates horizontal nozzle offset from a single camera. Houdini re-simulates the pour, and a second camera checks the result against the reference.');
  const progress=ocean?t('P05 已记录五组可回放参数，每组有 96 个配对采样。C3 与 C5 的平均频谱误差为 12.31% 和 12.38%。目前可逐帧复查局部波峰与整段评分。','P05 has five recorded settings with 96 paired samples each. C3 and C5 have mean spectral errors of 12.31% and 12.38%. The viewer exposes both local crest differences and scores over the full sequence.'):
    t('v005 已完成十次独立 FLIP 模拟，按模拟划分为六组训练、两组验证、两组留出。两个留出位置的平均绝对误差为 0.0330 mm。p10 已独立重算并从 D 机检验，实拍迁移仍待验证。','Version 005 has ten independent FLIP solves, split by simulation into six training, two validation and two held-out cases. Mean absolute position error on the two held-out cases was 0.0330 mm. The p10 replay was independently simulated and checked in camera D. Evaluation on filmed pours is pending.');
  const pdf=ocean?'inverse-zh.pdf':'artist-study.pdf';
  return `<nav class="lab-breadcrumb"><a href="${routes('tools')}">← Fluid Parameter Lab</a><a href="${routes(labPages[other])}">${labName(other)} →</a></nav>
    <header class="case-head ocean-head lab-head"><h1>${labName(medium)}</h1><h2>${question}</h2><p>${intro}</p></header>
    ${ocean?`<nav class="lab-contents" aria-label="${t('本页导航','On this page')}"><a href="#ocean-data">${t('看参数与海面','View the parameter footage')}</a><a href="#p05-flow">${t('进入分步案例','Open the guided case')} ↓</a><a href="#native-walkthrough">${t('看面板导览','Watch the panel tour')}</a><a data-fixed-view href="${routes('home')}#p05-replay">${t('自由对照回放','Explore replays')}</a></nav>`:`<nav class="lab-contents" aria-label="${t('本页导航','On this page')}"><a href="#milk-gallery">${t('看位置对照','Compare nozzle positions')}</a><a href="#milk-workflow">${t('看面板导览','Watch the panel tour')}</a><a href="#milk-case">${t('进入八步案例','Open the eight-step case')}</a><a href="#milk-field">${t('实拍准备','Filmed takes')}</a></nav>`}
    <section class="lab-status"><div><h2>${t('所属研究','Research')}</h2><p>${t('海洋与牛奶参数反演','Ocean and milk parameter inference')}</p><a href="${routes('research',edition,'inverse')+(ocean?'#inverse-replay':'#milk-study')}">${t('查看在研论文与实验','Read the research and experiments')} →</a><a href="${archiveAsset('studies/'+pdf)}" target="_blank" rel="noopener">${ocean?t('海浪参数反演报告 · 中文 PDF','Wave inference report · Chinese PDF'):t('艺术家调参与 Studio B 实验设计 · 英文 PDF','Artist tuning and Studio B study design · English PDF')} ↗</a></div>
    <div><h2>${t('目前进度','Current progress')}</h2><p>${progress}</p></div></section>
    ${ocean?oceanSweepGallery():milkPart('gallery')}
    ${parameterGuide(medium)}
    ${ocean?`<section id="p05-flow" class="p05-workflow ocean-steps-entry"><h2>${t('跟做一次海浪参数反演','Work through a sea-state estimate')}</h2><p>${t('用 P05 的参考海面回答一个问题：哪组 Houdini 参数值得保留？从载入样本开始，比较同一处波峰，最后把你的判断存成一份案例记录。','Which Houdini settings would you keep for P05? Load the reference, compare a crest at the same instant, and save your choice with the measurements that support it.')}</p><p05-case-flow lang="${lang}" data-base="${archiveAsset('')}" data-records='${JSON.stringify(records)}' data-spectrum='${JSON.stringify(inverseSpectrum)}'><a data-fixed-view href="${routes('home')}#p05-replay">${t('查看 P05 配对回放','Open the P05 replay viewer')} →</a></p05-case-flow></section>`:''}
    ${ocean?'':milkPart('case')+milkPart('field')}
    <nav class="case-path-links"><a href="${routes(labPages[other])}">${labName(other)} →</a>${ocean?`<a data-fixed-shot href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">Sci-Fi Gun · 00:29 →</a>`:''}<a href="${routes('cv')}">CV →</a></nav>`;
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

function parameterGuide(medium) {
  const ocean=medium==='ocean', steps=labChapters[medium];
  const video=labAsset(medium+'-v002.mp4'), panel=labAsset(medium+'-panel.webp');
  return `<section class="lab-demo" id="${ocean?'native-walkthrough':'milk-workflow'}" data-lab-guide="${medium}"><h2>${t('面板导览','Panel walkthrough')}</h2><p class="lab-version">${t('2026.11.29 · Houdini 实机画面 · 英文宽屏版 v002','Nov 29, 2026 · Native Houdini captures · English widescreen v002')}</p><div class="lab-guide-grid"><div>
    <video controls playsinline preload="metadata" data-playback-key="houdini-${ocean?'native':'milk'}" aria-label="${labName(medium)+' · '+t('面板演示','panel walkthrough')}" poster="${panel}" src="${video}"></video>
    <details class="lab-panel-image"><summary>${t('查看原生面板','Inspect the native panel')}</summary><img loading="lazy" src="${panel}" alt="${labName(medium)+' · Houdini'}"><a href="${panel}" target="_blank" rel="noopener">${t('查看全尺寸面板','Open full-size panel')} ↗</a></details></div>
    <aside><div class="lab-chapters" role="group" aria-label="${t('选择演示步骤','Choose walkthrough step')}">${steps.map((s,i)=>`<button type="button" data-phase="${i}" aria-pressed="${i===0}">${t(...s.name)}</button>`).join('')}</div>
    ${steps.map((s,i)=>`<div data-phase-content="${i}" ${i?'hidden':''}><div class="lab-diagram">${guideFigure(medium,i)}</div><p>${t(...s.text)}</p></div>`).join('')}
    <label class="lab-audio">${t('听本步讲解','Listen to this step')}<audio controls preload="none" aria-label="${t('本步骤语音讲解','Step narration')}"></audio></label></aside></div></section>`;
}

function wireParameterGuide() {
  const section=root.querySelector('[data-lab-guide]');
  const medium=section.dataset.labGuide,steps=labChapters[medium],video=section.querySelector('video'),audio=section.querySelector('audio');
  const buttons=[...section.querySelectorAll('[data-phase]')],panels=section.querySelectorAll('[data-phase-content]');
  let active=-1;
  function show(i){
    if(active===i)return;
    active=i;
    buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));panels[j].hidden=i!==j});
    audio.pause();audio.src=labAsset(medium+'-'+lang+'-'+i+'.mp3');
  }
  const sync=()=>show(Math.max(0,steps.findLastIndex(s=>video.currentTime+.03>=s.time)));
  const hear=()=>video.pause(),watch=()=>audio.pause();
  for(const [i,button] of buttons.entries())button.onclick=()=>{video.currentTime=steps[i].time;show(i)};
  const planes=[...section.querySelectorAll('[data-guide-sheet]')];
  planes.forEach(img=>loadP05Plane(img,img.dataset.guideSheet));
  positionP05Maps(planes,48,false);
  video.addEventListener('timeupdate',sync);video.addEventListener('seeked',sync);
  video.addEventListener('play',watch);audio.addEventListener('play',hear);
  const stopVideo=wireCaseVideo(video);
  sync();
  return ()=>{audio.pause();video.removeEventListener('timeupdate',sync);video.removeEventListener('seeked',sync);video.removeEventListener('play',watch);audio.removeEventListener('play',hear);stopVideo()};
}

;
const sweepParameters = [
  {key:'A', symbol:'A', name:['振幅','Amplitude'], values:['1.5','2','2.5'],
    note:['缩放风浪的振幅。跟着同一处波峰，比较它与波谷之间的落差。','Scales the wind waves. Follow a crest and compare its height above the trough.']},
  {key:'U', symbol:'U', name:['风速','Wind speed'], values:['4','5','6'],
    note:['风速改变海浪频谱的能量分布。观察波峰的间距和起伏如何一起变化。','Wind speed changes how energy is distributed across the wave spectrum. Watch the spacing and relief of the crests.']},
  {key:'theta', symbol:'θ', name:['风向','Wind direction'], values:['−30°','0°','+30°'],
    note:['风向是相对 X 轴的角度。播放三组画面，观察波峰向哪个方向移动。','Wind direction is measured from the X axis. Play the three runs and follow the direction of the moving crests.']}
];
const sweepState = {parameter:0, level:3, frame:48};
function oceanSweepGallery(){
  const p=sweepParameters[sweepState.parameter];
  const base=labAsset('sweeps/'+p.key);
  return `<section id="ocean-data" class="ocean-sweep" data-ocean-sweep data-tile-interactive aria-labelledby="sweep-title">
    <h2 id="sweep-title">${t('三个参数怎样改变海面？','How do three settings shape the sea?')}</h2>
    <p>${t('振幅 A 控制风浪的起伏，风速 U 改变海浪的频谱，风向 θ 决定风吹向哪里。七组模拟共用一组基准，每次只改一个参数。','Amplitude A scales wave height, wind speed U shapes the wave spectrum, and wind direction θ sets the heading. Seven simulations share one baseline. Each variation changes one setting.')}</p>
    <div class="sweep-choices" role="group" aria-label="${t('选择参数','Select a parameter')}">${sweepParameters.map((v,i)=>`<button type="button" data-sweep-param="${i}"><b>${v.symbol}</b> ${t(...v.name)}</button>`).join('')}</div>
    <p class="sweep-note" data-sweep-note></p>
    <div class="sweep-levels"><label>${t('模拟组','Simulation')} <select data-sweep-level></select></label><span data-sweep-fixed></span></div>
    <div class="sweep-captions"><span>${t('水面白模','Clay surface')}</span><span>${t('相机渲染','Camera render')}</span></div>
    <div class="sweep-viewport"><video muted playsinline loop preload="none" poster="${base}.webp" aria-label="${t('同步播放的白模和 RGB 渲染','Synchronized clay and RGB renders')}"></video><div data-sweep-rows aria-hidden="true"></div></div>
    <div class="sweep-transport"><button type="button" data-sweep-play>▶</button><input type="range" min="0" max="95" step="1" value="${sweepState.frame}" aria-label="${t('模拟采样帧','Simulation frame')}"><output data-sweep-clock></output></div>
    <p class="sweep-credit">${t('白模由同帧采样的水面高度重绘，RGB 取自原始相机渲染。两种视角共用帧号。','The clay view is drawn from each frame’s sampled surface heights. RGB comes from the original camera render. The two viewpoints share frame numbers.')}</p>
    <details class="sweep-originals"><summary>${t('原始 RGB 影片','Original RGB clips')} · 960 × 540</summary><div data-sweep-originals></div></details>
    <span role="status" data-sweep-status></span></section>`;
}
function wireOceanSweep(section){
  const find=q=>section.querySelector(q), video=find('video'), levels=find('select');
  const slider=find('input'), play=find('[data-sweep-play]'), viewport=find('.sweep-viewport');
  const buttons=[...section.querySelectorAll('[data-sweep-param]')];
  const labels=[t('低值','Low'),t('基准','Baseline'),t('高值','High'),t('三组同看','All three')];
  let wanted=false, pending=null, request=0, disposed=false;
  const selected=()=>sweepParameters[sweepState.parameter];
  function controls(){
    slider.value=sweepState.frame;
    const frame='F'+(1097+2*sweepState.frame);
    slider.setAttribute('aria-valuetext',frame);find('[data-sweep-clock]').textContent=frame;
    play.textContent=wanted?'Ⅱ':'▶';play.setAttribute('aria-label',wanted?t('暂停模拟','Pause simulations'):t('播放模拟','Play simulations'));
  }
  function level(){
    const all=sweepState.level===3;
    levels.value=sweepState.level;viewport.classList.toggle('sweep-all',all);
    viewport.style.setProperty('--crop',all?'0%':(-100*sweepState.level)+'%');
    const p=selected();
    find('[data-sweep-rows]').innerHTML=all?p.values.map((v,i)=>`<span>${labels[i]} · ${p.symbol} ${v}</span>`).join(''):'';
  }
  function describe(){
    const p=selected();
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sweepState.parameter)));
    find('[data-sweep-note]').textContent=t(...p.note);
    find('[data-sweep-fixed]').textContent=t('固定 ','Held at ')+sweepParameters.filter(v=>v!==p).map(v=>v.symbol+' = '+v.values[1]).join(' · ');
    levels.innerHTML=labels.map((l,i)=>`<option value="${i}">${l}${i<3?' · '+p.symbol+' '+p.values[i]:''}</option>`).join('');
    find('[data-sweep-originals]').innerHTML=[p.key+'_low','base',p.key+'_high'].map((key,i)=>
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
  levels.onchange=()=>{sweepState.level=Number(levels.value);level();updateAddress()};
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

;
'use strict';

const paperState={frame:4,column:57,mode:'split',camera:'29'};
// Calibrated camera centres in the Gentle capture's Y-up world (X, Z).
// All twelve entries have the same height and focal length in the source rig.
const gentleCameras=[['29',3.29,1.62],['32',1.65,5.14],['35',-1.53,7.36],['02',-5.40,7.70],['05',-8.92,6.06],['08',-11.15,2.88],['11',-11.49,-.99],['14',-9.85,-4.51],['17',-6.67,-6.73],['20',-2.80,-7.07],['23',.72,-5.43],['26',2.95,-2.25]];
const sectionRow=22;

function gentleView(image,id,index){
  const dir=siteBuild?siteAsset('gentle-views/'):'../../public/gentle-views/';
  image.style.backgroundImage='url("'+dir+'camera'+id+'.webp")';
  image.style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*50)+'%';
  const label='Gentle · camera'+id+' · F'+window.oceanSamples.frames[index].id;
  image.setAttribute('aria-label',label);
  return label;
}

function reconstructionInput(){
  return `<figure class="card-camera" data-tile-interactive><figcaption><label>${t('同步相机输入','Camera input')}
    <select data-card-camera>${gentleCameras.map(([id])=>'<option value="'+id+'" '+(id===paperState.camera?'selected':'')+'>Cam '+id+'</option>').join('')}</select>
    </label></figcaption><div class="gentle-picture" role="img" data-card-photo></div></figure>`;
}

function reconstructionPreview(){
  return `<div class="mini-demo reconstruction-preview" data-mini="reconstruction" data-tile-interactive>
    <div class="folio-modes" role="group" aria-label="${t('水面视图','Surface view')}"><button type="button" data-card-map="split">${t('线框对照','Wireframe wipe')}</button><button type="button" data-card-map="delta">${t('高度差','Height difference')}</button></div>
    <div class="water-split paper-map" role="group" aria-label="${t('同帧参考与重建水面','Matched reference and reconstructed surfaces')}">
      <canvas data-main-map aria-hidden="true"></canvas><canvas class="reference" data-reference-map aria-hidden="true"></canvas><i class="paper-point" hidden aria-hidden="true"></i>
      <span class="split-mark" aria-hidden="true"></span><input class="split-input" type="range" min="0" max="100" aria-label="${t('参考水面占比','Reference surface share')}">
    </div><p class="reconstruction-key" data-card-key></p>
    <div class="reconstruction-transport"><label><span>${t('采样帧','Sample frame')}</span><output data-card-frame></output>
      <input data-card-seek type="range" min="0" max="${window.oceanSamples.frames.length-1}" aria-label="${t('选择采样帧','Select a sample frame')}"></label>
      <span>1001 – 1096</span></div>
    <div class="reconstruction-readout"><span>${t('第 23 行 · 第 58 列','Row 23 · Column 58')}</span><span>${t('重建 − 参考','Reconstruction − reference')} <strong data-card-delta></strong></span></div>
  </div>`;
}

function wireReconstructionPreview(el){
  const card=el.closest('article'),camera=card.querySelector('[data-card-camera]'),photo=card.querySelector('[data-card-photo]');
  const stage=el.querySelector('.paper-map'),base=stage.querySelector('[data-main-map]');
  const wipeControls=stage.querySelectorAll('[data-reference-map],.split-mark,.split-input');
  const modes=el.querySelectorAll('[data-card-map]'),frame=el.querySelector('[data-card-seek]');
  const restoreSplit=wireSurfaceDivider(stage);
  let lastPaint='';
  function draw(){
    const i=paperState.frame,id=window.oceanSamples.frames[i].id,delta=paperState.mode==='delta';
    stage.dataset.mode=delta?'delta':'split';
    const box=stage.getBoundingClientRect(),key=[i,delta,box.width,box.height,devicePixelRatio].join('/');
    if(box.width&&box.height&&lastPaint!==key){
      if(delta)paperTexture(base,i,'delta');else drawPaperSurfaces(stage,i);
      lastPaint=key;
    }
    for(const node of wipeControls)node.hidden=delta;
    stage.querySelector('.paper-point').hidden=!delta;
    if(!delta)restoreSplit();
    for(const button of modes)button.setAttribute('aria-pressed',String(button.dataset.cardMap===stage.dataset.mode));
    el.querySelector('[data-card-key]').textContent=delta?t('俯视高度差 · 蓝色偏低，红色偏高 · 色标 ±0.12','Top view · blue lower, red higher · scale ±0.12'):t('拖动分隔线 · 左为参考，右为重建','Drag the divider · reference left, reconstruction right');
    frame.value=i;frame.setAttribute('aria-valuetext',t('第 '+id+' 帧','Frame '+id));el.querySelector('[data-card-frame]').textContent=id;
    const at=sectionRow*window.oceanSamples.width+57,d=window.oceanHeightGrid(i,'heightB')[at]-window.oceanHeightGrid(i,'heightA')[at];
    el.querySelector('[data-card-delta]').textContent=Number.isFinite(d)?(d>0?'+':'')+d.toFixed(3).replace('-','−'):'—';
    gentleView(photo,paperState.camera,i);
  }
  camera.onchange=()=>{paperState.camera=camera.value;draw();updateAddress()};
  frame.oninput=()=>{paperState.frame=Number(frame.value);draw()};
  for(const button of modes)button.onclick=()=>{paperState.mode=button.dataset.cardMap;draw();updateAddress()};
  const observer=new ResizeObserver(draw);observer.observe(stage);draw();
  return ()=>observer.disconnect();
}

function drawPaperSurfaces(stage,index){
  for(const [selector,layer] of [['[data-main-map]','heightB'],['[data-reference-map]','heightA']]){
    const canvas=stage.querySelector(selector);
    window.drawSurface(canvas,{mode:'measured',index,layer});
    delete canvas.dataset.texture;
  }
}

function wireSurfaceDivider(stage,key='reconstruction'){
  const slider=stage.querySelector('.split-input');
  function show(value){
    stage.style.setProperty('--cut',value+'%');slider.value=value;
    slider.setAttribute('aria-valuetext',value+'%');
  }
  const restore=()=>show(miniState[key]);
  const pin=()=>{miniState[key]=Number(slider.value);restore()};
  slider.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    const rect=stage.getBoundingClientRect();
    show(Math.max(0,Math.min(100,Math.round(100*(e.clientX-rect.left)/rect.width))));
  };
  slider.onpointerleave=e=>{if(!e.buttons)restore()};
  slider.onblur=slider.onpointercancel=restore;
  slider.onkeydown=restore;
  slider.oninput=pin;
  slider.onclick=()=>{pin();updateAddress()};
  restore();return restore;
}

const modelView={lane:0,steps:[0,0,0],scene:'mean',checkpoint:'120'};

function waterModelLanes(){
  return [
    {name:t('观测帧重建','Observed-frame reconstruction'),tag:t('重建','Reconstruction'),steps:[
      [t('同步观测','Align views'),t('三个采样时刻，各 12 个标定视角。','Twelve calibrated views at each of three sampled instants.'),t('以第 1048 帧为例，使用第 1046、1048、1050 帧的相机画面。SAM 3.1 标出可见水面，让不同机位观察到的同一波峰能在下一步对应起来。','For the frame-1048 example, the cameras supply frames 1046, 1048 and 1050. SAM 3.1 marks visible water so the same crest can be matched across views.'),t('36 张图像与水面掩码，目标是中间时刻。','36 images and their masks, with the middle instant as the target.')],
      [t('估计深度','Estimate depth'),t('掩码内的颜色、相机射线和各视角的时间偏移。','Masked RGB, camera rays and relative observation times.'),t('团队的 VGGT-Ω 前端结合多视角信息，为目标帧的水面像素估计沿相机轴的深度和置信度。反光或遮挡会让不同视角的估计产生分歧。','The team’s adapted VGGT-Ω combines the views to estimate camera-axis depth and confidence for water pixels at the target time. Reflections and occlusion can make views disagree.'),t('目标时刻 12 个机位的深度图与置信度图。','Twelve depth and confidence maps at the target time.')],
      [t('汇入俯视网格','Pool in 3D'),t('逐像素深度、置信度和相机内外参。','Per-pixel depth and confidence, camera intrinsics and poses.'),t('沿标定相机的射线把观测点放回同一三维坐标系，再按水平位置归入同一个俯视格。这样，来自不同方向的观测可以共同描述一小块水面。','Back-project each observation along its calibrated ray, then group samples by their horizontal position. Several views can now contribute evidence about the same patch of water.'),t('水平网格上每格 13 个特征通道。','13 evidence channels per horizontal grid cell.')],
      [t('恢复水面','Recover surface'),t('13 通道俯视特征。','The 13-channel evidence grid.'),t('U-Net 为每个格子估计水面高度及干湿状态。训练用模拟几何监督高度，并给较陡的区域更高权重。研究报告选用了深度与高度模块联合微调的第 3,000 步。','A U-Net predicts height and wet/dry status per cell. Simulated geometry supervises height, with extra weight on steep slopes. The report uses step 3,000 of joint depth and height tuning.'),t('已观测时刻的水面高度图与有效水域，可与参考水面逐格比较。','A height map and wet region at the observed instant, ready for cell-by-cell comparison.')]
    ]},
    {name:t('E3 · 预测未来一秒','E3 · forecast the next second'),tag:t('预测 E3','Forecast E3'),steps:[
      [t('过去九帧','Past nine'),t('按 12 fps 采样的最近九次观测。','The last nine observations sampled at 12 fps.'),t('将过去观测的深度投影到间距 0.05 m 的水平网格，并记录哪些位置有相机证据。最晚的一帧就是本次预测的起报时刻。','Project past depths onto a horizontal grid at 0.05 m spacing and mark where cameras supplied evidence. The latest observation is the time at which the forecast is issued.'),t('六个观测特征通道和一个覆盖标记。','Six evidence channels and a coverage flag.')],
      [t('补全近三帧','Recover last three'),t('带覆盖标记的历史观测网格。','Past evidence grids with coverage flags.'),t('冻结的变分自编码器（VAE）重建最后三个观测时刻的水面，也为被浪尖或礁石遮挡的位置估计高度。','A frozen variational autoencoder (VAE) reconstructs the last three observed surfaces, including height estimates for cells hidden behind a crest or rock.'),t('三张对齐的历史水面。','Three aligned historical surfaces.')],
      [t('估计初态','Infer initial state'),t('过去的水面变化与观测证据。','Recent surface motion and observed evidence.'),t('第二个编码器–解码器估计起始高度、速度势和水深。高度描述波形，速度势提供运动信息，因此形状相近的波峰也可能朝不同方向传播。','A second encoder–decoder estimates initial height, velocity potential and water depth. Height describes shape. Potential carries motion information, so similar-looking crests can travel in different directions.'),t('可交给波浪求解器的初始状态。','An initial state for the wave solver.')],
      [t('推进与修正','Advance and correct'),t('初始高度、速度势和水深。','Initial height, velocity potential and water depth.'),t('可微谱波浪求解器以 1/48 秒为步长向前推进，学习到的残差再修正预测高度。在 COAST12 的同一目标时刻，对照提前半秒和一秒发出的预测，可以看到细窄浪脊随时距变宽。','A differentiable spectral wave solver advances in 1/48-second steps, and a learned residual corrects the heights. At one COAST12 target instant, compare forecasts issued half a second and one second earlier to see the narrow crest broaden.'),t('未来一秒内的水面预测及近水面速度估计。','Forecast surface heights up to one second ahead and near-surface velocity estimates.')]
    ]},
    {name:t('U-kd · 统一重建与预测','U-kd · unified reconstruction and forecast'),tag:t('统一版 U-kd','Unified U-kd'),steps:[
      [t('教师蒸馏','Distill teacher'),t('训练时的历史观测和冻结重建 VAE 的输出。','Past observations and outputs from the frozen reconstruction VAE during training.'),t('训练时，冻结模型给出重建目标，统一网络学习复现这些水面。部署时，同一个网络承担重建和预测。','During training the frozen model supplies surface targets for the unified network to reproduce. At inference one network handles reconstruction and forecasting.'),t('一个用于推理的统一网络。','One unified inference network.')],
      [t('恢复近五帧','Recover last five'),t('起报时刻及此前的观测。','Observations up to the forecast origin.'),t('统一网络恢复最后五个已观测时刻的水面，并在最后一次观测的前两个时间步初始化求解器。','The unified network reconstructs the last five observed surfaces and initializes the solver two time steps before the last observation.'),t('五张历史水面，以及位于观测窗口内的求解初态。','Five reconstructed surfaces and a solver state initialized inside the observation window.')],
      [t('连续推演','Roll forward'),t('窗口内的求解初态。','The state initialized inside the observation window.'),t('同一条轨迹先推进到最后一次观测，再继续向未来推进一秒。这样可以沿时间轴检查历史重建与未来预测如何衔接。','One trajectory advances to the last observation and then continues one second into the future. The transition from reconstruction to forecasting can be inspected along that timeline.'),t('衔接历史水面与未来一秒的轨迹。','A trajectory connecting recent surfaces with the next second.')]
    ]}
  ];
}

function waterModelEvidence(lane){
  if(lane===2)return `<figure class="model-timeline"><div><span>t − 4</span><span>t − 3</span><b>t − 2</b><span>t − 1</span><b>t</b><span>+1 s</span></div><figcaption>${t('时间示意。最后五次观测以 t 结束，求解器在 t − 2 初始化，轨迹经过 t 后继续到下一秒。','Time schematic. The five observations end at t. The solver starts at t − 2, crosses t and continues one second ahead.')}</figcaption></figure>`;
  const forecast=lane===1;
  const panels=forecast?[['target',t('模拟参考','Simulation')],['reconstructed',t('重建','Reconstruction')],['half-second',t('提前 0.5 秒','0.5 s ahead')],['one-second',t('提前 1 秒','1 s ahead')]]:[['camera-1',t('机位 1','Camera 1')],['camera-2',t('机位 2','Camera 2')],['camera-3',t('机位 3','Camera 3')],['surface',t('同帧模拟网格','Matching mesh')]];
  return `<figure class="model-plates"><div>${panels.map(([file,label])=>`<div><img loading="lazy" width="${forecast?320:406}" height="${forecast?286:228}" src="${archiveAsset('studies/water-model/'+file+'.webp')}" alt=""><span>${label}</span></div>`).join('')}</div>
  <figcaption>${forecast?t('论文图 2。四幅图都对应 COAST12 的 2.33 秒。红色处较高，蓝色处较低，黑色为干区。','Report Fig. 2. All four maps show COAST12 at 2.33 s. Red is higher, blue lower and black dry.'):t('论文图 1。从三个方向看同一段浪，再对照模拟网格，岩石遮住的区域随视角而变。','Report Fig. 1. Three views of the same wave and its simulation mesh show how the rocks hide different parts of the water.')}</figcaption></figure>`;
}

function waterModelFlow(){
  const lanes=waterModelLanes();
  return `<section id="model-pipeline" class="water-model" aria-labelledby="model-heading"><h2 id="model-heading">${t('模型 · 从重建到预测','Model · reconstruction and forecasting')}</h2>
    <p>${t('同一片浪有两个时间问题。重建用相邻时刻的多机位画面估计已经发生的水面。预测从最后一次观测出发，估计随后一秒的变化。点开节点，查看每一步收到什么、怎样处理、输出什么。','The same wave poses two timing questions. Reconstruction uses neighboring observations to recover an observed surface. Forecasting starts at the last observation and estimates how the water will move over the next second. Select a node to inspect its inputs, operation and output.')}</p>
    <div class="model-layout"><div class="model-map">
    <div class="model-lane-picker" role="group" aria-label="${t('选择模型路线','Choose a model path')}">${lanes.map((lane,i)=>`<button type="button" data-model-lane="${i}" aria-pressed="${modelView.lane===i}">${lane.tag}</button>`).join('')}</div>
    ${lanes.map((lane,i)=>`<div class="model-lane" data-lane-row="${i}" data-current="${modelView.lane===i}"><h3>${lane.name}</h3><ol>${lane.steps.map(([name],j)=>`<li><button type="button" data-model-node="${i}.${j}" aria-controls="model-detail" aria-pressed="${modelView.lane===i&&modelView.steps[i]===j}">${name}</button></li>`).join('')}</ol></div>`).join('')}
    </div><section id="model-detail" class="model-detail" aria-labelledby="model-node-title"><div data-model-copy></div><div data-model-evidence></div></section></div></section>`;
}


// Post-filter evaluation on common valid cells, 96 frames per scene, in scene-length units.
// Each pair is [height MAE, adjacent-frame height-change MAE], ordered val06 then val07.
const waterModelScores={
  jiayi: [[0.016694646, 0.0057836818], [0.0380615243, 0.0147076433]],
  official_sdf: [[0.1979350829, 0.0164622382], [0.3408017203, 0.0318646229]],
  official_local: [[0.1950948759, 0.0357910103], [0.347329966, 0.0507743659]],
  step48_sdf: [[0.1726500411, 0.0139953448], [0.2411827506, 0.0309494676]],
  step48_local: [[0.1742623528, 0.0286150337], [0.2525141229, 0.0464998369]],
  fixed_sdf: [[0.0992752378, 0.0121358605], [0.1181577216, 0.0264675901]],
  fixed_height: [[0.0971208671, 0.0224082681], [0.1168102633, 0.038683122]]
};

function modelScoreRows(){
  const tuned=modelView.checkpoint==='48'?['step48_sdf','step48_local']:['fixed_sdf','fixed_height'];
  const official=t('官方冻结深度头','Frozen official depth head');
  const head=t('仅微调深度头 · 第 '+modelView.checkpoint+' 步','Depth head only · step '+modelView.checkpoint);
  const sdf=t('时空 SDF','Space–time SDF'),local=t('局部高度拟合','Local height fit');
  const routes=[
    ['jiayi','01','Jiayi Song',t('学习式高度模型','Learned height model'),t('适配前端 + U-Net · 第 3,000 步','Adapted front end + U-Net · step 3,000')],
    ['official_sdf','02','Scout Liao',sdf,official],['official_local','03','Scout Liao',local,official],
    [tuned[0],'04','Scout Liao',sdf,head],[tuned[1],'05','Scout Liao',local,head]
  ];
  return routes.map(([method,id,author,fit,front])=>{
    const [a,b]=waterModelScores[method];
    const nums=modelView.scene==='mean'?a.map((v,i)=>(v+b[i])/2):(modelView.scene==='val06'?a:b);
    return `<tr data-result="${method}"><th scope="row"><small>${id} · ${author}</small><strong>${fit}</strong><span>${front}</span></th><td>${nums[0].toFixed(4)}</td><td>${nums[1].toFixed(4)}</td></tr>`;
  }).join('');
}

function waterModelComparison(){
  return `<section id="model-experiments" class="model-experiments" aria-labelledby="model-experiments-title"><h2 id="model-experiments-title">${t('我的四条对照路线','My four comparison pipelines')}</h2>
    <p>${t('我固定主干和相机头，只微调 DPT 深度头。官方和微调后的预测分别经过同样的跨视角筛选，每个版本每帧保留 50,000 个锚点，再把它们交给两种拟合方法。时空 SDF 用 96 帧的锚点拟合一个随时间变化的隐式曲面，局部方法在每帧有观测的 5 × 5 邻域内拟合平面。表中第一行是 Jiayi 的完整系统，后四行是我的实验。','I froze the backbone and camera head and tuned only the DPT depth head. I ran the same cross-view checks on the original and tuned depths. For each head I kept 50,000 anchors per frame and passed those anchors to both fitters. The space–time SDF fits one implicit surface over 96 frames. The local method fits a plane in observed 5 × 5 neighborhoods, frame by frame. Jiayi’s full system is the first row. The next four are my experiments.')}</p>
    <div class="model-filters"><label>${t('验证场景','Validation scene')} <select data-model-scene>${[['mean',t('06 与 07 等权平均','06 and 07 · equal mean')],['val06',t('场景 06','Scene 06')],['val07',t('场景 07','Scene 07')]].map(([v,n])=>`<option value="${v}" ${modelView.scene===v?'selected':''}>${n}</option>`).join('')}</select></label>
    <label>${t('路线 04、05 的深度头','Depth head for 04 and 05')} <select data-model-checkpoint>${['48','120'].map(v=>`<option value="${v}" ${modelView.checkpoint===v?'selected':''}>${t('第 '+v+' 步','Step '+v)}${v==='120'?t(' · 报告采用',' · report selection'):''}</option>`).join('')}</select></label></div>
    <table class="model-scores"><caption data-score-caption aria-live="polite"></caption><thead><tr><th scope="col">${t('路线与训练设置','Pipeline and training setup')}</th><th scope="col">${t('高度 MAE','Height MAE')}</th><th scope="col">${t('变化量 MAE','Change MAE')}</th></tr></thead><tbody>${modelScoreRows()}</tbody></table>
    <p>${t('每个场景评估 96 帧。各方法使用相同的时间滤波，在共同有效格点上评分。高度 MAE 衡量垂直偏差，变化量 MAE 衡量相邻帧高度变化的偏差。两列均使用 Houdini 场景长度单位，数值越小越好。','Each scene has 96 scored frames. All methods use matched temporal filtering and common valid cells. Height MAE measures vertical error. Change MAE measures error in the height change between adjacent frames. Both use Houdini scene-length units. Lower is better.')}</p>
    <p>${t('对照 02 与 04，可以单独看微调深度头对同一种 SDF 拟合的影响。再对照 04 与 05，可以只换拟合方法。在两场平均、第 120 步下，两种方法的高度误差接近，SDF 的变化量误差更低（0.0193 与 0.0305）。','Compare 02 with 04 to isolate depth-head tuning with the SDF fixed. Compare 04 with 05 to isolate the surface fitter. At step 120, averaged over both scenes, the fitters have similar height error, while the SDF tracks changes more closely (0.0193 versus 0.0305).')}</p>
    <h3>${t('E3 · 从十二个视角减到一个会怎样？','E3 · what changes with one view instead of twelve?')}</h3>
    <p>${t('阴天，提前一秒预测。误差按各场景参考水面的高度范围归一化。COAST12 的误差随视角减少略升，较平缓的 V08 对机位数更敏感。','One-second E3 forecasts under overcast light. Each error is normalized by that scene’s reference height range. COAST12 changes only slightly as views are removed, while calmer V08 is more sensitive.')}</p>
    <table class="model-scores model-forecast-scores" aria-label="${t('E3 一秒预测误差','E3 one-second forecast error')}"><thead><tr><th scope="col">${t('场景','Scene')}</th><th scope="col">${t('12 个视角','12 views')}</th><th scope="col">${t('1 个视角','1 view')}</th></tr></thead><tbody><tr><th scope="row">COAST12</th><td>4.41%</td><td>4.85%</td></tr><tr><th scope="row">V08</th><td>5.48%</td><td>14.52%</td></tr></tbody></table>
    <div class="paper-overview-links"><a href="${archiveAsset('studies/water-report.pdf')}" target="_blank" rel="noopener">${t('阅读 11 月 28 日研究报告','Read the 28 November research report')} ↗</a><a href="${archiveAsset('studies/five-experiments.pdf')}" target="_blank" rel="noopener">${t('查看五条路线的原始汇报','Open the five-pipeline presentation')} ↗</a></div></section>`;
}

function wireWaterModel(section,experiments){
  const lanes=waterModelLanes(),by=selector=>section.querySelector(selector);
  const nodes=[...section.querySelectorAll('[data-model-node]')],pickers=[...section.querySelectorAll('[data-model-lane]')];
  const rows=[...section.querySelectorAll('[data-lane-row]')];
  let shownLane=-1;
  function select(laneIndex,stepIndex){
    modelView.lane=laneIndex;modelView.steps[laneIndex]=stepIndex;
    const lane=lanes[laneIndex],[name,input,action,output]=lane.steps[stepIndex];
    nodes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modelNode===laneIndex+'.'+stepIndex)));
    pickers.forEach((b,i)=>b.setAttribute('aria-pressed',String(laneIndex===i)));
    rows.forEach((r,i)=>r.dataset.current=String(i===laneIndex));
    by('[data-model-copy]').innerHTML=`<small>${lane.tag} · ${stepIndex+1} / ${lane.steps.length}</small><h3 id="model-node-title" aria-live="polite">${name}</h3><p>${action}</p><dl><dt>${t('输入','Input')}</dt><dd>${input}</dd><dt>${t('输出','Output')}</dt><dd>${output}</dd></dl>`;
    if(shownLane!==laneIndex){by('[data-model-evidence]').innerHTML=waterModelEvidence(laneIndex);shownLane=laneIndex}
  }
  nodes.forEach(b=>b.onclick=()=>{const [lane,step]=b.dataset.modelNode.split('.').map(Number);select(lane,step)});
  pickers.forEach((b,i)=>b.onclick=()=>select(i,modelView.steps[i]));
  select(modelView.lane,modelView.steps[modelView.lane]);
  const scene=experiments.querySelector('[data-model-scene]'),ckpt=experiments.querySelector('[data-model-checkpoint]');
  function refreshScores(){
    modelView.scene=scene.value;modelView.checkpoint=ckpt.value;
    experiments.querySelector('.model-scores tbody').innerHTML=modelScoreRows();
    experiments.querySelector('[data-score-caption]').textContent=scene.selectedOptions[0].textContent+' · '+ckpt.selectedOptions[0].textContent;
  }
  scene.onchange=ckpt.onchange=refreshScores;refreshScores();
}


const waterResultView={mode:0,frame:1047,route:0,horizon:0,film:0,filmsOpen:false};

function resultRoutes(){return [
 ['jiayi',t('01 · Jiayi 的高度模型','01 · Jiayi’s height model')],
 ['official_sdf',t('02 · 官方深度头 + 时空 SDF','02 · Official head + space–time SDF')],
 ['official_local',t('03 · 官方深度头 + 局部拟合','03 · Official head + local fit')],
 ['fixed_sdf',t('04 · 修正采样 120 步 + 时空 SDF','04 · Corrected step 120 + SDF')],
 ['fixed_height',t('05 · 修正采样 120 步 + 局部拟合','05 · Corrected step 120 + local fit')]
]}

function resultFilms(){return [
 ['depth-'+t('zh','en'),t('替换深度输入后的五路对照','Five routes after replacing the depth inputs')],
 [t('official-zh','official'),t('官方头与 48 步头 · 平滑前后','Official and step-48 heads · before and after filtering')],
 [t('fixed-zh','fixed'),t('120 步 · 修正采样前后','Step 120 · before and after the sampling fix')],
 ['scope',t('OceanScope · 形状与速度测量（英文原片）','OceanScope · shape and velocity inspection')]
]}

function waterResults(){
 const state=waterResultView, routes=resultRoutes(), films=resultFilms();
 const tabs=[t('重建','Reconstruction'),t('预测','Forecasting')];
 return `<section id="model-results" class="water-results" aria-labelledby="water-results-title">
 <h2 id="water-results-title">${t('结果 · 波峰还在同一个位置吗？','Results · where does the crest land?')}</h2>
 <div class="wr-tabs" role="group" aria-label="${t('选择结果','Select results')}">${tabs.map((s,i)=>`<button type="button" data-wr-mode="${i}" aria-controls="wr-pane-${i}" aria-pressed="${i===state.mode}">${s}</button>`).join('')}</div>
 <div id="wr-pane-0" ${state.mode===0?'':'hidden'}>
 <div class="wr-head"><div><h3>${t('同一帧，五条重建路线','One frame, five reconstructions')}</h3><p>${t('验证场景 07。拖动到浪峰出现的位置，再切路线。两边始终显示同一模拟帧。','Validation scene 07. Scrub to a crest, then change pipelines. Both surfaces stay on the same simulation frame.')}</p></div>
 <label>${t('重建路线','Reconstruction pipeline')}<select data-wr-route>${routes.map((r,i)=>`<option value="${i}" ${state.route===i?'selected':''}>${r[1]}</option>`).join('')}</select></label></div>
 <div class="wr-frames">${[t('模拟参考水面','Simulation reference'),routes[state.route][1]].map((s,i)=>`<figure><figcaption ${i?'data-wr-route-name':''}>${s}</figcaption><canvas width="304" height="144" role="img" aria-label="${i?t('所选路线的重建水面','Selected reconstructed surface'):t('同帧参考水面','Same-frame reference surface')}"></canvas></figure>`).join('')}</div>
 <div class="wr-scrub"><button type="button" data-wr-play></button><input data-wr-seek type="range" min="1001" max="1096" step="1" value="${state.frame}" aria-label="${t('两幅水面的共同帧','Shared surface frame')}"><output data-wr-frame></output></div>
 <small data-wr-status role="status"></small><p class="wr-stat" data-wr-score></p>
 <div class="wr-findings"><h3>${t('OceanScope 在浪峰处看到了什么？','What does OceanScope see at the crests?')}</h3>
 <p>${t('后续实验固定 12 个机位、场景 07 和局部拟合方法，把第 2,800 步的深度换成 Jiayi 的深度。两种输入都能重建的位置上，高度更准了；模拟里存在的浪峰，却有更多没被覆盖。','A follow-up held the 12 cameras, scene 07 and the local fitter fixed, and replaced the step-2,800 depths with Jiayi’s depths. Heights improved where both methods returned a surface, while more of the simulated crests went missing.')}</p>
 <dl>${[[t('共同有效格的高度 MAE','Height MAE on shared cells'),'0.05811 → 0.04609'],[t('浪峰覆盖率','Crest coverage'),'92.23% → 81.03%'],[t('真值最高点缺失','Frames missing the reference peak'),'39 / 96 → 51 / 96']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <p class="wr-note">${t('每帧取参考水面最高的 10% 格点计算浪峰覆盖率。Jiayi 的完整高度模型在这次对照中覆盖了 99.98% 的浪峰，96 帧的最高点都有读数。高度误差以场景长度单位计。','Crest coverage uses the highest 10% of reference cells in each frame. In this comparison Jiayi’s full height model covered 99.98% of those crests and returned a value at the reference peak in all 96 frames. Height errors use scene-length units.')}</p>
 <a href="#paper-evidence">${t('在独立样例中沿剖线读数','Inspect a transect in a separate sample')} ↓</a></div>
 <details class="wr-films" ${state.filmsOpen?'open':''}><summary>${t('播放会议与流体实验室的原始对比视频','Play the original meeting and lab comparisons')}</summary>
 <label>${t('选择录屏','Choose recording')}<select data-wr-film>${films.map(([_,s],i)=>`<option value="${i}" ${i===state.film?'selected':''}>${s}</option>`).join('')}</select></label>
 <video data-wr-video controls playsinline preload="none" aria-label="${t('原始对比录屏','Original comparison recording')}"></video></details></div>
 <div id="wr-pane-1" ${state.mode===1?'':'hidden'}><h3>${t('提前多久，还能认出这一道浪？','How far ahead is this same wave recognizable?')}</h3>
 <p>${t('Jiayi 的 E3 实验，COAST12，阴天，12 个机位。固定目标时刻为 2.33 秒，切换预测提前量，观察右侧岩石旁的浪脊。红色越深水面越高，蓝色越深越低，黑色为干区。','Jiayi’s E3 experiment uses 12 overcast views of COAST12. Keep the target at 2.33 s and switch the lead time. Follow the ridge beside the rock on the right. Red is higher water, blue is lower, and black marks dry cells.')}</p>
 <div class="wr-horizons" role="group" aria-label="${t('预测提前量','Forecast lead time')}">${[t('提前 0.5 秒','0.5 s ahead'),t('提前 1 秒','1 s ahead')].map((s,i)=>`<button type="button" data-wr-horizon="${i}" aria-pressed="${state.horizon===i}">${s}</button>`).join('')}</div>
 <div class="wr-heatmaps"><figure><figcaption>${t('模拟参考 · 目标 2.33 秒','Simulation reference · target 2.33 s')}</figcaption><img src="${archiveAsset('studies/water-model/target.webp')}" width="320" height="286" alt="${t('目标时刻的参考水面高度','Reference surface height at the target time')}" loading="lazy"></figure>
 <figure><figcaption data-wr-origin></figcaption><img data-wr-pred width="320" height="286" alt="${t('同一目标时刻的预测高度','Forecast height at the same target time')}"></figure></div>
 <p class="wr-stat" data-wr-error></p><p class="wr-note">${t('画面取自会议与论文的同一目标帧。会议统计使用 1.33 秒片段，按参考高度范围归一化，在所有格点上取平均。同一目标的观测重建误差为 3.79%；预测从半秒延至一秒，误差由 4.23% 升至 4.41%。','These images show the matched target frame in the meeting and report. The meeting reports errors for a 1.33 s clip, normalized by the reference height range and averaged across cells. Observed-frame reconstruction scored 3.79%. Extending the forecast from half a second to one second raised error from 4.23% to 4.41%.')}</p>
 <a href="${archiveAsset('studies/water-report.pdf')}" target="_blank" rel="noopener">${t('查看论文图 2','View figure 2 in the report')} ↗</a></div></section>`;
}

function wireWaterResults(root){
 const state=waterResultView, get=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
 const routeSelect=get('[data-wr-route]'), seek=get('[data-wr-seek]'), play=get('[data-wr-play]'), output=get('[data-wr-frame]'), status=get('[data-wr-status]');
 const canvases=all('.wr-frames canvas'), routes=resultRoutes(), films=resultFilms(), cache=new Map();
 const video=get('[data-wr-video]'), details=get('.wr-films');
 let active=true, serial=0, timer=0, playing=false;
 function sheet(group){
   if(!cache.has(group)){
     const img=new Image();
     const ready=new Promise((resolve,reject)=>{img.onload=()=>resolve(img);img.onerror=()=>{cache.delete(group);reject(new Error('frame sheet'))}});
     cache.set(group,ready);
     img.src=archiveAsset('studies/water-results/val07-'+String(group).padStart(2,'0')+'.webp');
   }
   return cache.get(group);
 }
 function stop(){
   playing=false;clearTimeout(timer);
   play.textContent=t('播放','Play');play.setAttribute('aria-pressed','false');
 }
 async function renderFrame(){
   const id=++serial,frame=state.frame,idx=frame-1001,group=Math.floor(idx/8);
   seek.value=String(frame);
   try{
     const image=await sheet(group);
     if(!active||id!==serial)return false;
     const cols=[0,state.route+1];
     canvases.forEach((c,i)=>c.getContext('2d').drawImage(image,cols[i]*304,(idx%8)*144,304,144,0,0,304,144));
     output.value='F'+frame+' / 1096';output.dataset.frame=String(frame);
     seek.setAttribute('aria-valuetext',t('第 '+frame+' 帧','Frame '+frame));
     get('[data-wr-route-name]').textContent=routes[state.route][1];
     const score=waterModelScores[routes[state.route][0]][1];
     get('[data-wr-score]').textContent=t('这条路线在场景 07 的 96 帧均值：高度 MAE '+score[0].toFixed(4)+'，帧间高度变化 MAE '+score[1].toFixed(4)+'（五路线共同有效格，场景长度单位）。','Scene 07, mean over 96 frames for this route: height MAE '+score[0].toFixed(4)+' and frame-to-frame change MAE '+score[1].toFixed(4)+' on the five routes’ shared valid cells, in scene-length units.');
     status.textContent='';
     if(playing&&idx%8===5&&group<11)sheet(group+1).catch(()=>{});
     return true;
   }catch(e){if(active&&id===serial){stop();status.textContent=t('帧图加载失败，可拖动时间轴重试。','Frame image could not load. Scrub the timeline to retry.')}return false}
 }
 function schedule(){
   clearTimeout(timer);
   if(!playing||!active||state.mode!==0)return;
   timer=setTimeout(async()=>{state.frame=state.frame===1096?1001:state.frame+1;if(await renderFrame())schedule()},1000/24);
 }
 play.onclick=()=>{if(playing){stop();return}playing=true;play.textContent=t('暂停','Pause');play.setAttribute('aria-pressed','true');schedule()};
 stop();
 seek.oninput=()=>{stop();state.frame=Number(seek.value);renderFrame()};
 routeSelect.onchange=async()=>{state.route=Number(routeSelect.value);clearTimeout(timer);if(await renderFrame())schedule()};
 function forecast(){
   const i=state.horizon, time=i?'1.33':'1.83', err=i?'4.41%':'4.23%';
   all('[data-wr-horizon]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   get('[data-wr-origin]').textContent=t('E3 预测 · 从 '+time+' 秒观测出发','E3 forecast · issued at '+time+' s');
   get('[data-wr-pred]').src=archiveAsset('studies/water-model/'+(i?'one-second':'half-second')+'.webp');
   get('[data-wr-error]').textContent=t('提前 '+(i?'1':'0.5')+' 秒预测 · 片段平均误差 '+err,(i?'1':'0.5')+' s ahead · mean clip error '+err);
 }
 function setMode(mode){
   state.mode=mode;all('[data-wr-mode]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(mode===i));get('#wr-pane-'+i).hidden=mode!==i});
   if(mode===1){stop();video.pause();forecast()}else renderFrame();
 }
 all('[data-wr-mode]').forEach((b,i)=>b.onclick=()=>setMode(i));
 all('[data-wr-horizon]').forEach((b,i)=>b.onclick=()=>{state.horizon=i;forecast()});
 function loadFilm(){
   const url=archiveAsset('studies/water-results/'+films[state.film][0]+'.mp4');
   if(video.getAttribute('src')!==url){video.src=url;video.preload='metadata'}
 }
 details.ontoggle=()=>{state.filmsOpen=details.open;if(details.open)loadFilm();else video.pause()};
 get('[data-wr-film]').onchange=e=>{state.film=Number(e.target.value);loadFilm()};
 video.onplay=stop;
 if(details.open)loadFilm();
 const observer=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)stop();
 },{rootMargin:'200px'});
 observer.observe(get('.wr-frames'));
 const onHidden=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',onHidden);
 if(state.mode===1)forecast();else renderFrame();
 return ()=>{active=false;stop();video.pause();observer.disconnect();cache.clear();document.removeEventListener('visibilitychange',onHidden)};
}


// Paired V06 replay measurements at the 25 production timestamps, in millimetres.
const v06Scores={"1092":[[0.0,0.0],[9.942423886,9.329717502],[16.986955838,15.045351708],[22.612285011,18.76678169],[28.490874754,21.286660682],[34.251240407,23.57672546],[39.268362847,25.254115181],[43.590618656,27.075375408],[47.230775112,28.49967604],[50.59863057,30.232098611],[53.85814994,32.123203054],[57.282106095,33.936536413],[60.368458563,35.556592942],[63.345970284,37.611236896],[66.762123643,39.812081772],[70.541752712,42.328040669],[74.274933614,44.28024699],[77.617224767,45.875731372],[81.117073366,47.952396358],[84.189918618,49.157253407],[87.062574857,50.446755915],[89.88338276,52.332163093],[92.084915497,52.452801584],[94.094375802,53.085846018],[95.940435768,53.286795997]],"1121":[[0.0,0.0],[11.519023834,8.815467365],[18.76630415,14.348123379],[25.609858325,17.799104465],[32.199366,20.741532141],[38.777734702,23.4750015],[45.561447648,25.795651217],[51.947649756,28.388834986],[58.189873892,31.18110695],[64.279386646,34.582529961],[70.080239072,37.299700901],[75.107604233,40.144386036],[80.497182881,42.622129237],[86.263182318,45.768520123],[91.365074882,48.893193606],[95.824000307,52.642230832],[100.57404175,56.534762662],[104.365489537,60.074927281],[107.870243208,64.937018785],[110.434138303,67.752344911],[113.502341233,71.869894133],[116.657070293,74.818902062],[120.020966896,76.223015297],[121.556623289,76.982615359],[123.690153891,76.734598981]]};
const v06View={start:1092,offset:12,split:50};

function houdiniSolverSection(wave){
 const {start,offset,split}=v06View;
 return `<section id="houdini-solver" class="v06-solver" aria-labelledby="v06-title">
 <header><p class="v06-byline">${t('个人在研实验 · Scout Liao','Ongoing experiment · Scout Liao')}</p>
 <h2 id="v06-title">${t('在 Houdini 里用 E3 方程驱动海浪','Driving Houdini’s waves with the E3 equations')}</h2>
 <p>${t('我把团队研究中的线性 E3 波浪方程接入了 Houdini 的 FLIP 求解器，想回答一个问题：如果用公式来决定水往哪里流，粒子形成的三维水面能跟上公式里的浪峰吗？','I integrated the team’s linear E3 wave equations into Houdini’s FLIP solver to test a question: when the equations set the flow, how closely does the resulting particle surface follow the predicted crest?')}</p></header>
 <ol class="v06-process"><li><strong>${t('求出波面和流速','Solve the wave')}</strong>${t('每 1/48 秒推进水面高度 η 和速度势 ψ，再将速度势向水下延拓，得到三维目标流速。','Every 1/48 s, advance surface height η and velocity potential ψ. Extend the potential below the surface to obtain a 3D target velocity.')}</li>
 <li><strong>${t('写入 FLIP 速度网格','Write the velocity grid')}</strong>${t('这是我改动的环节。在原生压力求解之后、粒子更新之前，将校正后的速度写入湿区网格。','My change sits after Houdini’s pressure solve and before its particle update. The corrected velocity is written into the wet grid cells.')}</li>
 <li><strong>${t('从粒子读回水面','Measure the particle surface')}</strong>${t('FLIP 继续处理碰撞、重采样和液面重建。将输出放回同一世界坐标，逐帧测量水面升降。','FLIP handles collisions, reseeding and surface reconstruction. I measure the resulting rise and fall at matched world positions in each frame.')}</li></ol>
 <div class="v06-choices" role="group" aria-label="${t('选择 V06 片段','Choose a V06 clip')}">${[[1092,t('开阔水面 · R06','Open water · R06')],[1121,t('近岸遮挡 · R12','Occluded shoreline · R12')]].map(([id,name])=>`<button type="button" data-v06-clip="${id}" aria-pressed="${id===start}">${name}</button>`).join('')}</div>
 <div class="v06-lab"><div class="v06-player">
 <div class="v06-image" style="--cut:${split}%"><canvas width="480" height="270" role="img" aria-label="${t('同一帧的原生和 E3 驱动水面','Native and E3-driven surfaces at the same frame')}"></canvas>
 <span class="v06-left">${t('原生缓存','Native cache')}</span><span class="v06-right">${t('E3 驱动','E3-driven')}</span>
 <i class="v06-bar" aria-hidden="true"><b>↔</b></i><input data-v06-cut type="range" min="0" max="100" value="${split}" aria-label="${t('拖动分隔线，对照两种水面','Drag the divider to compare surfaces')}"></div>
 <div class="wr-scrub v06-scrub"><button type="button" data-v06-play></button><input data-v06-seek type="range" min="${start}" max="${start+24}" value="${start+offset}" aria-label="${t('两侧共同的模拟帧','Shared simulation frame')}"><output data-v06-frame></output></div>
 <p class="v06-caption">${t('拖中线看同一处浪脊，拖时间轴看它怎样移动。两侧使用相同的相机、灯光和材质，每段含首尾共 25 帧。','Drag the divider over a crest, then scrub to follow it. Both sides use the same camera, lights and material. Each clip has 25 frames including both endpoints.')}</p><span data-v06-status role="status"></span></div>
 <aside class="v06-read"><h3>${t('这一帧，水面相差多少？','How far apart are the surfaces?')}</h3>
 <dl><div><dt>${t('E3 驱动 FLIP 与原生缓存','E3-driven FLIP vs native cache')}</dt><dd data-v06-cache>—</dd></div><div><dt>${t('E3 驱动 FLIP 与公式目标','E3-driven FLIP vs equation target')}</dt><dd data-v06-target>—</dd></div></dl>
 <p>${t('两组各自扣除起始水位，再对共同有效位置的升降差取均方根（RMS）。起始帧读数为零。','Each surface is measured relative to its own starting level. The readout is the root-mean-square difference in rise or fall across shared valid positions, starting at zero.')}</p></aside></div>
 <p class="v06-finding">${t('目前的验证：两份工程重开后，各复现了 48 个 FLIP 子步。一秒末，粒子水面与公式目标的升降差在开阔片段约为 53 mm，在近岸片段约为 77 mm。接下来要查清近岸边界和破碎区域如何积累这些差异。','Both Houdini scenes reproduced all 48 FLIP substeps after reopening. After one second the RMS difference in surface rise between FLIP and the equation target reached about 53 mm in the open-water clip and about 77 mm in the shoreline clip. I am investigating how boundary flow and breaking water contribute to these differences.')}</p>
 <details class="v06-more"><summary>${t('先用规则波检验公式','Check the equations on a regular wave')}</summary>
 <p>${t('等深水槽实测：0.25 秒时，左右行波的峰位各移动约 0.439 m，静水运行一秒保持零漂移。下图可切换传播方向，观察对应解析解。','In the constant-depth tank, the measured crest traveled about 0.439 m in either direction at 0.25 s. Still water showed zero drift over one second. Change direction below to explore the analytical solution.')}</p>${wave}</details>
 <a class="v06-doc" href="${archiveAsset('studies/solver.pdf')}" target="_blank" rel="noopener">${t('阅读求解器接入实验记录','Read the solver integration notes (Chinese)')} ↗</a></section>`;
}

function wireHoudiniSolver(section){
 const state=v06View, pick=s=>section.querySelector(s);
 const surface=pick('canvas'), painter=surface.getContext('2d'), range=pick('[data-v06-seek]'), cut=pick('[data-v06-cut]'), play=pick('[data-v06-play]');
 const buttons=Array.from(section.querySelectorAll('[data-v06-clip]')), sheets=new Map();
 let revision=0, live=true, timer, running=false, loaded=null;
 function stop(){running=false;clearTimeout(timer);play.textContent=t('播放','Play');play.setAttribute('aria-pressed','false')}
 function getSheet(start,group){
   const key=start+'-'+group;
   if(!sheets.has(key)){
     const img=new Image();
     const ready=new Promise((ok,fail)=>{img.onload=()=>ok(img);img.onerror=()=>{sheets.delete(key);fail(new Error('solver sheet'))}});
     sheets.set(key,ready);img.src=archiveAsset('studies/solver-v06/'+key+'.webp');
   }
   return sheets.get(key);
 }
 function drawCut(){
   pick('.v06-image').style.setProperty('--cut',state.split+'%');
   pick('.v06-left').hidden=state.split<15;pick('.v06-right').hidden=state.split>85;
   cut.setAttribute('aria-valuetext',t('原生画面占 '+state.split+'%','Native surface '+state.split+'%'));
   if(!loaded)return;
   const {image,row}=loaded, width=surface.width,height=surface.height,edge=Math.round(width*state.split/100);
   painter.drawImage(image,width,row*height,width,height,0,0,width,height);
   if(edge)painter.drawImage(image,0,row*height,edge,height,0,0,edge,height);
 }
 async function frame(){
   const version=++revision,{start,offset}=state;
   range.min=start;range.max=start+24;range.value=start+offset;
   try{
     const image=await getSheet(start,Math.floor(offset/5));
     if(!live||version!==revision)return false;
     loaded={image,row:offset%5};drawCut();
     const [cache,target]=v06Scores[start][offset];
     pick('[data-v06-cache]').textContent=cache.toFixed(2)+' mm';pick('[data-v06-target]').textContent=target.toFixed(2)+' mm';
     pick('[data-v06-frame]').value='F'+(start+offset)+' · '+(offset/24).toFixed(2)+' s';range.setAttribute('aria-valuetext',pick('[data-v06-frame]').value);
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.v06Clip)===start)));
     pick('[data-v06-status]').textContent='';
     if(running&&offset%5===3&&offset<20)getSheet(start,Math.floor(offset/5)+1).catch(()=>{});
     return true;
   }catch(e){if(live&&version===revision){stop();pick('[data-v06-status]').textContent=t('画面未载入，可拖动时间轴重试。','Image could not load. Scrub to retry.')}return false}
 }
 function advance(){if(!running||!live)return;timer=setTimeout(async()=>{state.offset=(state.offset+1)%25;if(await frame())advance()},1000/24)}
 play.onclick=()=>{if(running){stop();return}running=true;play.textContent=t('暂停','Pause');play.setAttribute('aria-pressed','true');advance()};
 buttons.forEach(b=>b.onclick=()=>{stop();state.start=Number(b.dataset.v06Clip);frame()});
 cut.oninput=()=>{state.split=Number(cut.value);drawCut()};
 range.oninput=()=>{stop();state.offset=Number(range.value)-state.start;frame()};
 const hide=()=>{if(document.hidden)stop()};
 document.addEventListener('visibilitychange',hide);
 const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()},{rootMargin:'120px'});observer.observe(surface);
 stop();frame();
 return ()=>{live=false;stop();observer.disconnect();sheets.clear();document.removeEventListener('visibilitychange',hide)};
}

function reconstructionMethods(){
  const solver=`<div class="solver-wave"><h3>${t('求解器示意 · 改变初始速度势','Solver illustration · change the initial velocity potential')}</h3><p>${t('解析示意采用 0.8 m 水深、2 m 波长与 2 cm 振幅。保持初始波形一致，反转速度势，看同一波峰向哪里移动。','This analytic example uses 0.8 m depth, a 2 m wavelength and 2 cm amplitude. Reverse the initial potential and follow the same crest.')}</p>
  <select aria-label="${t('传播方向','Propagation direction')}"><option value="1">${t('向右','Rightward')}</option><option value="-1">${t('向左','Leftward')}</option></select><svg viewBox="0 0 240 60" role="img" aria-label="${t('规则波剖面','Regular wave profile')}"><path d="M0 30H240" stroke="#aaa"/><polyline fill="none" stroke="#304bc6" stroke-width="2"/></svg><label class="archive-time">${t('时间','Time')}<input type="range" min="0" max="100" value="25"><output></output></label></div>`;
  const papers=studyPapers([
    ['capacity',t('相机覆盖、环境与采集预算','Camera coverage, environment and capture budget'),'EN · 3 pp.'],
    ['validation-07',t('验证场景 07 · 逐帧比较','Validation scene 07 · frame-by-frame comparison'),'EN · 16 pp.'],
    ['five-experiments',t('五组模型实验与结果','Five reconstruction experiments and their results'),'EN · 24 pp.']
  ]);
  return waterModelFlow()+waterModelComparison()+waterResults()+houdiniSolverSection(solver)+studyReader(t('模型资料','Model materials'),[],'water-slides',9,papers+'<a href="'+archiveAsset('studies/water-report.pdf')+'">'+t('阅读两页研究报告','Read the two-page research report')+' ↗</a>');
}
function reconstructionCase(project){
  const sampleButtons=window.oceanSamples.frames.map((frame,i)=>
    '<button type="button" data-sample="'+i+'"><canvas aria-hidden="true"></canvas><span>'+frame.id+'</span><small data-cell-delta></small></button>'
  ).join('');
  return `<header class="case-head ocean-head research-head">
    <div class="ocean-status"><span>${t('在研论文','Paper in progress')}</span></div>
    <h1>${project.title}</h1>
    <p>${t('我和导师及团队成员一起研究如何从多个机位的视频中重建运动海面的三维形状，并根据已经观测到的变化，预测波峰接下来会移到哪里、会有多高。','My advisor, our research team and I are studying how to reconstruct a moving ocean surface in 3D from multiple camera views and predict where its crests will travel and how high they will rise.')}</p>
    <div class="paper-contribution"><h2>${t('我的工作','My contribution')}</h2>
      <p>${t('我主要负责在 Houdini 中生成研究数据，包括同步的多机位视频、水面掩码，以及每一帧对应的参考几何。我也协助团队开展模型训练，参与了部分水面重建网络的微调实验。','My main responsibility is data generation. In Houdini, I render synchronized camera views and water masks and export the matching 3D surface for each frame. I also support the team’s model training and contribute to selected fine-tuning experiments for surface reconstruction.')}</p>
      <p>${t('我开发了评估工具 ','I built ')}<a href="${routes('ocean')}">OceanScope</a>${t('，让团队能在同一帧、同一位置叠合参考与重建水面，在穿过波峰的剖面上量出高度差。',', an evaluation tool our team can use to overlay the reference and reconstructed surfaces at the same frame, take a cross-section through a crest and measure the height difference.')}</p>
    </div>
  </header>
  <section class="paper-overview" aria-labelledby="paper-overview-title"><h2 id="paper-overview-title">${t('论文简介','Paper overview')}</h2>
    <p>${t('浪尖会遮住后方的水面，反光也会随着视角移动。我们把不同相机在同一时刻拍到的画面对齐，用可见的水面估计深度，再把这些观测合成一张水面高度图。Houdini 保留了同一时刻的模拟几何，因此可以逐帧检查模型恢复了哪些波峰，又在哪里把尖锐的浪脊抹平了。','A crest can hide the water behind it, and reflections shift with the viewpoint. We align images taken at the same instant, estimate the depth of the visible water and combine the observations into a surface height map. The simulation gives us a reference for each frame, so we can see which crests the model recovers and where it smooths away a sharp ridge.')}</p>
    <p>${t('短时预测实验只使用此前的观测，向前推演最多一秒，再与随后时刻的模拟水面比较。下面这段演示聚焦重建。先看波峰的运动，再看相机输入，最后沿一条剖线检查误差。','For short-term forecasting, we use only earlier observations to predict the surface up to one second ahead, then compare it with the simulation at that later instant. The demo below focuses on reconstruction. Follow a moving crest, see the camera views behind it, then inspect the error along a cross-section.')}</p>
    ${chapterPlayer('reconstruction-demo',t('重建演示 · 50 秒','Reconstruction demo · 50 seconds'),'studies/water-review',[
      [0,t('参考与重建','Reference and reconstruction'),t('两边播放同一时刻的水面。跟住一个波峰，看它在两幅画面里的位置和高度。','Both surfaces play in sync. Follow a crest and compare its position and height in the two views.')],
      [8,t('同步机位','Synchronized views'),t('三个机位从不同方向观察同一片浪。下方的模拟水面给出了这一帧的参考形状。','Three cameras observe the same wave from different angles. The simulated surface below shows the reference shape for this frame.')],
      [18,t('波峰细节','Crest detail'),t('同一区域放大后，可以看到重建保留了主波峰，但细小的浪脊变得更平滑。','The close-up shows the main crest in both surfaces. Some finer ridges are smoother in the reconstruction.')],
      [26,t('高度误差','Height error'),t('这组数值汇总了两段验证序列。平均误差描述整体表现，局部形状还需要逐帧看。','These values summarize two validation sequences. The mean error describes overall performance. Individual frames show which features were lost.')],
      [34,t('剖面读数','Crest cross-section'),t('图上的亮线和右侧曲线对应同一条剖面。对齐波峰的位置，便能读出模型在这里估高或估低了多少。','The marked line and the plotted curves follow the same cross-section. Compare their heights at the crest to see the local over- or underestimate.')]
    ])}
    <nav class="paper-overview-links" aria-label="${t('继续了解论文','Explore the study')}"><a href="${archiveAsset('studies/water-report.pdf')}">${t('阅读两页研究概述（英文 PDF）','Read the two-page research brief (PDF)')} ↗</a><a href="#data-generation">${t('看数据生成与机位实验','Explore data generation and camera setups')} ↓</a></nav>
  </section>
  ${generationSection()}
  ${reconstructionMethods()}
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('选第 1049 帧，在「参考」「重建」「高度差」之间切换。白色圆点始终标在同一个格点。','Select frame 1049 and switch between Reference, Reconstruction and Height difference. The white marker stays on the same grid cell.')}</li>
    <li>${t('沿剖线拖动读数点，下方九帧会一起更新。指向一帧可预览，点选可固定并分享。','Drag the probe along the transect to read the same cell across nine frames. Hover to preview a frame, or select it to keep and share the view.')}</li>
  </ol></aside>
  <section class="case-demo paper-lab" id="paper-evidence" data-reconstruction-lab aria-label="${t('水面重建交互图','Interactive surface reconstruction')}">
    <div class="paper-tools"><h2>${t('水面对照','Surface comparison')}</h2>
      <div class="paper-view-tools">
        <div class="folio-modes" role="group" aria-label="${t('单张高度图','Single maps')}">
          <button type="button" data-map="reference">${t('参考','Reference')}</button>
          <button type="button" data-map="reconstruction">${t('重建','Reconstruction')}</button>
          <button type="button" data-map="delta">${t('高度差','Height difference')}</button>
        </div>
        <div class="folio-modes" role="group" aria-label="${t('滑动对照','Wipe comparisons')}">
          <button type="button" data-map="plan">${t('俯视对照','Plan wipe')}</button>
          <button type="button" data-map="split">${t('线框对照','Wireframe wipe')}</button>
        </div>
      </div>
    </div>
    <figure class="paper-plate">
      <figcaption><span>Gentle / Best_1027</span><strong data-frame-label></strong></figcaption>
      <div class="paper-map" style="view-transition-name:project-reconstruction" role="group" aria-label="${t('水面高度对照','Matched surface heights')}">
        <canvas data-main-map aria-hidden="true"></canvas><canvas data-reference-map aria-hidden="true"></canvas>
        <span class="paper-cross" aria-hidden="true"></span><i class="paper-point" aria-hidden="true"></i>
        <span class="split-mark" aria-hidden="true"></span>
        <input class="split-input" type="range" min="0" max="100" aria-label="${t('参考水面占比','Reference surface share')}">
      </div>
      <div class="paper-map-key"><span data-map-names></span><span><i data-color-scale></i><span data-map-scale></span></span></div>
    </figure>
    <section class="gentle-input" aria-labelledby="gentle-input-title"><div><h3 id="gentle-input-title">${t('这一帧，从相机里看','This frame through the camera')}</h3>
      <p>${t('这是 Gentle 实验的原始 RGB 输入。换机位可看同一帧的另一侧；换帧时，上方参考水面、重建结果和下方剖线一起更新。','These are the original RGB inputs for Gentle. Switch cameras to see the same instant from another angle. Changing the frame updates the reference surface, reconstruction and transect together.')}</p>
      <div class="gen-tools"><label>${t('输入机位','Input camera')} <select data-gentle-camera>${gentleCameras.map(([id])=>`<option value="${id}" ${paperState.camera===id?'selected':''}>camera${id}</option>`).join('')}</select></label>
      <label>${t('采样帧','Sample frame')} <select data-gentle-frame>${window.oceanSamples.frames.map((f,i)=>`<option value="${i}">${f.id}</option>`).join('')}</select></label></div>
      <p data-gentle-calibration></p></div><figure><div class="gentle-picture" role="img" data-gentle-picture></div><figcaption data-gentle-caption></figcaption></figure></section>
    <div class="paper-section">
      <div class="paper-section-title"><h3>${t('沿剖线读数','Height along the transect')}</h3><span>${t('第 23 行 · 源高度单位','Row 23 · source height units')}</span></div>
      ${transectChart()}
    </div>
    <div class="paper-strip-head"><h3>${t('同一格，九帧高度差','One cell across nine frames')}</h3><span data-strip-location></span></div>
    <div class="paper-strip" role="group" aria-label="${t('选择采样帧','Select a sample frame')}">${sampleButtons}</div>
    <div class="view-share paper-share"><span data-mean></span>
      <button type="button" data-share-paper>${t('复制此视图链接','Copy link to this view')}</button>
      <span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}">
    </div>
  </section>
  <section class="ocean-notes paper-notes"><div>
    <h2>${t('这条剖线穿过了什么？','What does this transect cross?')}</h2>
    <p>${t('在第 23 行、第 58 列，第 1049 帧的参考高度为 −0.060，重建高度为 +0.362。重建多出一个凸起。选中第 1061 帧再看，同一格的高度差已从 +0.422 降到 +0.006。','At row 23, column 58 in frame 1049, the reference sits at −0.060 and the reconstruction reaches +0.362. A crest appears in the reconstruction. Select frame 1061 and the difference at that cell falls from +0.422 to +0.006.')}</p>
    <h3>${t('从重建到预测','From reconstruction to forecasting')}</h3>
    <p>${t('每一帧都用同一时刻的参考水面检验重建。预测要回答另一个问题：只给定过去的观测，能否预报下一段时间的波峰位置和高度？这需要留出后续帧单独验证。','Each reconstruction is checked against the reference surface at the same instant. Forecasting asks whether earlier observations can predict the positions and heights of later crests. Testing that requires holding out future frames.')}</p></div>
    <aside><h3>${t('关于这些样本','About these samples')}</h3><p>${t('公开序列有 96 帧，本页抽取其中 9 帧。显示网格为 75 × 43，高度量化到 0.001。斜纹标出缺少配对数据的区域。帧均差取共同有效格点上高度差的绝对值再平均。','This page samples 9 of the 96 published frames on a 75 × 43 grid, with heights quantized to 0.001. Hatching marks missing pairs. The frame mean is the mean absolute height difference over paired grid cells.')}</p>
    <a href="${actualDemo()}" target="_blank" rel="noopener">${t('在 OceanScope 查看完整序列','Explore the full sequence in OceanScope')} ↗</a><a href="${oceanRepo}" target="_blank" rel="noopener">${t('公开样本与来源','Public samples and sources')} ↗</a></aside>
  </section><nav class="case-path-links"><a href="${routes('ocean')}#ocean-flow">OceanScope →</a><a href="${routes('cv')}">CV →</a></nav>`;
}

const generationState={parameter:1,time:0,playing:null,scene:'A02',camera:0,view:null};
const generationFile=name=>siteBuild?siteAsset('generation/'+name):'../../public/generation/'+name;
function generationParameters(){
  return [
    ['amplitude_scale',t('风浪振幅缩放','Wind-wave amplitude scale'),['0.4','2.0','3.5']],
    ['wind_speed',t('风速','Wind speed'),['2','5','10']],
    ['wave_amplitude',t('定向波振幅','Directed-wave amplitude'),['0.025','0.125','0.35']],
    ['crest_width',t('波峰宽度','Crest width'),['1.12','4.48','8.96']],
    ['wave_direction',t('来波方向','Wave direction'),['−30°','0°','+30°']]
  ];
}
const coastalReader = {slide: 0, time: 0, playing: false};

function coastalPresentation(){
  const slides = [
    ['ring', 832, t('十二机位 · 阴天与晴天','Twelve views · cloudy and sunny'),
      t('先选定一个机位，跟住同一个波峰。每对画面左边是阴天，右边是晴天。相机和水面几何完全相同，可以单独看出光照怎样改变水面的反光。','Pick one camera and follow a crest. In each pair the left image is cloudy and the right is sunny. The camera and the wave geometry are identical, so the changing reflections come from the light.')],
    ['geometry', 998, t('相机画面与三维网格','Camera views and 3D geometry'),
      t('上排三个机位从不同方向拍摄同一片水面，下方是同一帧的水面和礁石网格。暂停在浪尖经过礁石的一刻，就能把模型看到的反光和它要恢复的形状对应起来。','Three cameras look at the same water from different directions. Below them is the matching water and rock mesh. Pause as a crest passes a rock to connect the reflections in the images with the shape the model needs to recover.')],
    ['shore', 1350, t('礁岸场景 · 四组海况','Rocky coast · four sea states'),
      t('四个窗口使用同一台相机、同样的晴天光照和相同帧号。每组都调整了风速、风浪振幅缩放、局部波振幅、波峰宽度和来波方向。沿同一块礁石观察，可以比较不同参数组合产生的波形。','All four cases use the same camera, sunny lighting and frame numbers. Wind speed, wave amplitude scale, local wave scale, crest width and wave direction vary together. Use one rock as a landmark to compare the resulting crests.')],
    ['archive', 1350, t('早期 OceanBox · 九组海况','Earlier OceanBox study · nine sea states'),
      t('这九组来自早期 OceanBox 数据集。各组都用相同的机位标定，九格逐帧同步。选定同一位置，看不同参数组合如何改变波峰间距和运动方向。','These nine runs come from the earlier OceanBox dataset. They share one camera calibration and play frame for frame. Pick a spot in the grid and compare how the combinations affect crest spacing and direction.')]
  ];
  return `<article class="coastal-reader" aria-labelledby="coastal-title">
    <div class="coastal-heading"><h3 id="coastal-title" lang="en">Coastal Water — Synchronized Visuals</h3><a href="https://docs.google.com/presentation/d/1e2qrh_iWwMzcvwN4btkYGqotjvW61IKCEWmVPIEVsco/present" target="_blank" rel="noopener">${t('查看原版幻灯片','Open original slides')} ↗</a></div>
    <div class="coastal-pages" role="group" aria-label="${t('选择演示页','Choose a slide')}">${slides.map(([key,,title],i)=>`<button type="button" aria-controls="coastal-${key}" aria-pressed="${coastalReader.slide===i}"><small>${String(i+1).padStart(2,'0')}</small>${title}</button>`).join('')}</div>
    ${slides.map(([key,height,title,detail],i)=>`<figure id="coastal-${key}" ${coastalReader.slide===i?'':'hidden'}>
      <video controls playsinline muted preload="none" width="1920" height="${height}" poster="${generationFile('coastal-water/'+key+'.webp')}" src="${generationFile('coastal-water/'+key+'.mp4')}" aria-label="${title}" aria-describedby="coastal-caption-${key}"></video>
      <figcaption id="coastal-caption-${key}">${detail}</figcaption></figure>`).join('')}
  </article>`;
}

function wireCoastalPresentation(section){
  const buttons = [...section.querySelectorAll('.coastal-pages button')];
  const panels = [...section.querySelectorAll('.coastal-reader figure')];
  const videos = panels.map(panel=>panel.querySelector('video'));
  let active = coastalReader.slide;
  let pending = coastalReader.time;
  let resume = coastalReader.playing;
  const current = videos[active];
  if(pending || resume){
    current.preload = 'metadata';
    current.onloadedmetadata = ()=>{
      if(pending) current.currentTime = Math.min(pending,current.duration);
      pending = 0;
      if(resume) current.play().catch(()=>{});
      resume = false;
    };
    current.load();
  }
  buttons.forEach((button,i)=>button.onclick=()=>{
    if(i===active) return;
    videos[active].onloadedmetadata = null;
    videos[active].pause();
    panels[active].hidden = true;
    buttons[active].setAttribute('aria-pressed','false');
    active = i;
    pending = 0;
    resume = false;
    panels[i].hidden = false;
    button.setAttribute('aria-pressed','true');
  });
  return ()=>{
    const video = videos[active];
    coastalReader.slide = active;
    coastalReader.time = pending || video.currentTime;
    coastalReader.playing = resume || (!video.paused && !video.ended);
    video.onloadedmetadata = null;
    video.pause();
  };
}


function captureInventory(){
  const rows=[
    [t('多视角 RGB','Multiview RGB'),t('400 张试帧','400 preview images'),t('4,800 张 PNG','4,800 PNGs'),t('不同机位观察同一时刻的浪尖，作为重建输入。','Synchronized views of a crest provide the reconstruction input.')],
    [t('水面掩码','Water masks'),t('400 张，与 RGB 逐张配对','400 masks paired with RGB'),t('4,800 张二值 PNG','4,800 binary PNGs'),t('区分水面、岸滩和天空，限定参与评估的像素。','Identify water pixels and exclude shore and sky from evaluation.')],
    [t('物理场与可见性','Fields and visibility'),t('D01 首、中、尾共 24 帧','24 D01 frames over three windows'),t('每帧 3 份 NPZ，共 720 份','3 NPZs per frame, 720 total'),t('共享同一份水面、距离场和速度，并记录各机位能看到哪些位置。','Reference surface, signed distances, velocities and camera visibility tie every view to the same simulation.')],
    [t('标定与时标','Calibration and timing'),t('20 组，共 400 个机位','400 camera poses in 20 scenes'),t('20 台相机及 240 个帧时刻','20 cameras and 240 timestamps'),t('把同一空间点投影到不同机位，按帧对齐输入和参考。','Project a surface point into different views and match each observation to its reference frame.')],
    [t('回放视频','Review clips'),t('D01 三段，每段 8 帧、20 机位','Three 8-frame D01 windows, 20 cameras'),t('20 条 RGB 和 20 条掩码 MP4','20 RGB and 20 mask MP4s'),t('在连续帧中检查波峰运动、遮挡和掩码边缘。','Check crest motion, occlusion and mask boundaries over time.')]
  ];
  const headings=[t('数据','Output'),t('已核验的样本','Verified samples'),t('单场 10 秒交付规格','Per 10-second scene'),t('在研究中的用途','Research use')];
  return `<article id="capture-outputs"><h3>${t('我生成了哪些训练数据？','What training data did I generate?')}</h3><p>${t('以同一帧为单位读这张表。20 台相机各有一张画面和一张掩码，它们共享同一个三维水面。F1003 是首批 20 个工程的预热试帧，正式交付时段是 F1097–1336。','Start with one instant. Each of the 20 cameras contributes an image and a mask, and all 20 views share one 3D surface. F1003 is the warm-up frame checked across the first 20 scenes. The delivery window is F1097–1336.')}</p>
    <div class="capture-table-wrap" role="region" tabindex="0" aria-label="${t('训练数据清单','Training data inventory')}"><table class="capture-table"><thead><tr>${headings.map(s=>'<th scope="col">'+s+'</th>').join('')}</tr></thead><tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${name}</th>${cells.map((s,i)=>'<td data-heading="'+headings[i+1]+'">'+s+'</td>').join('')}</tr>`).join('')}</tbody></table></div></article>`;
}

const captureView={topic:0,shore:'C01',wipe:50,metric:0};

function captureEvolution(movie){
  const topics=[t('海面','Water'),t('机位','Cameras'),t('岸滩与天空','Shore and sky')];
  const clip=(title,name,caption)=>`<figure><h4>${title}</h4>${movie(name,title)}<figcaption>${caption}</figcaption></figure>`;
  return `<div class="capture-evolution"><h4>${t('从早期试验到当前采集','From early tests to the current capture')}</h4>
    <div class="capture-switch" role="group" aria-label="${t('选择对照主题','Choose a comparison')}">${topics.map((s,i)=>`<button type="button" data-capture-topic="${i}" aria-controls="capture-topic-${i}" aria-pressed="${captureView.topic===i}">${s}</button>`).join('')}</div>
    <div id="capture-topic-0" ${captureView.topic!==0?'hidden':''}><div class="capture-pair">
      ${clip(t('早期 · 九组水面','Earlier · nine wave recipes'),'coastal-water/archive',t('早期 OceanBox 同步回放。跟住一个浪尖，比较同一机位的九组海况。','Follow a crest through the nine earlier OceanBox runs, synchronized from the same camera.'))}
      ${clip(t('当前原型 · 浪与礁岸','Current prototype · water and reef'),'d01-windows',t('D01 的 K01 机位。三栏从 F1097、1213、1329 开始，各取 8 帧，上排是 RGB，下排是几何掩码。看浪尖经过礁石时水面边界怎样移动。','Camera K01 in D01. The three windows start at F1097, F1213 and F1329 and cover eight frames each. Follow the water boundary past a rock in the RGB images and geometry masks.'))}</div></div>
    <div id="capture-topic-1" ${captureView.topic!==1?'hidden':''}><div class="capture-pair">
      ${clip(t('早期 · 六机位同步回放','Earlier · six synchronized views'),'six-views',t('在六幅画面里找同一条浪脊。随后的十二机位试验绕水面一周，增加了观察方位。','Find the same ridge in six views. The later twelve-camera ring added viewing directions around the surface.'))}
      <figure><h4>${t('当前 · 同一帧的低位与远景','Current · low and distant views')}</h4><div class="capture-angles">${['K01','K19'].map(k=>`<div><img loading="lazy" src="${generationFile('D02-'+k+'.webp')}" width="688" height="384" alt="${k} · D02 · F1003"><span>${k}</span></div>`).join('')}</div><figcaption>${t('密集礁岸 D02。低位读浪面细节，远景读整段岸线。在本节的机位图上可以点开全部 20 个视角。','Dense reef D02. The low camera resolves the wave face and the distant camera shows the coastline. Use the rig map in this section to inspect all 20 views.')}</figcaption></figure></div></div>
    <div id="capture-topic-2" ${captureView.topic!==2?'hidden':''}><div class="capture-pair"><figure><h4>${t('岸滩 · 同一镜头的两版铺石','Shore · two versions of the same beach')}</h4>
      <label class="shore-choice">${t('岸滩','Beach')} <select data-shore-choice>${[['B01',t('无礁缓坡','Reef-free slope')],['C01',t('稀疏礁岸','Sparse reef')],['D01',t('密集礁岸','Dense reef')]].map(([id,label])=>`<option value="${id}" ${captureView.shore===id?'selected':''}>${id} · ${label}</option>`).join('')}</select></label>
      <div class="shore-wipe" style="--shore-split:${captureView.wipe}%"><img data-shore-old width="622" height="350" src="${generationFile('shore/'+captureView.shore+'-v13.webp')}" alt="${t('V13 较均匀的铺石','V13 evenly scattered pebbles')}"><img data-shore-new width="622" height="350" src="${generationFile('shore/'+captureView.shore+'-v14.webp')}" alt="${t('V14 成片的砾带与裸沙','V14 gravel patches and exposed sand')}"><i aria-hidden="true"></i></div>
      <label class="shore-control">V14 <input type="range" min="0" max="100" value="${captureView.wipe}" data-shore-wipe aria-label="${t('V14 画面占比','Share of V14 image')}"> V13</label>
      <figcaption>${t('同一场景、晴天、F1003。拖动分界线，看 V14 怎样在碎石之间留下成片裸沙。','Same beach, sunny light and F1003. Move the divider to see where V14 opens up patches of sand between pebbles.')}</figcaption></figure>
      ${clip(t('天空 · 固定几何，切换光照','Sky · same geometry, different light'),'coastal-water/ring',t('每对画面左阴右晴。早期同一段水面渲染两遍，单独检验反光的变化。当前首批 20 景各固定一份 HDR，共 20 种天空，整段回放中的光照一致。','Each pair is cloudy on the left and sunny on the right. Rendering the same water twice isolated changes in reflection. The current batch uses 20 HDR skies, with one held fixed throughout each scene.'))}</div></div>
    </div>`;
}


// F1003 release measurements. RGB seconds cover all 20 views. Hours are projected per scene.
const captureRuns = [
  ["A01", 248.4, 27.5, 43.8, 2.2],
  ["A02", 116.9, 21.9, 38.5, 1.2],
  ["A03", 165.7, 24.4, 36.7, 1.3],
  ["A04", 147.4, 23.6, 36.1, 1.2],
  ["B01", 374.6, 40.5, 91.7, 6.1],
  ["B02", 137.9, 22.1, 30.5, 1.8],
  ["B03", 156.7, 20.1, 23.8, 1.8],
  ["B04", 140.0, 18.6, 23.2, 1.7],
  ["C01", 805.1, 37.0, 30.1, 2.7],
  ["C02", 228.7, 27.4, 24.9, 2.0],
  ["C03", 165.3, 22.7, 34.4, 1.9],
  ["C04", 158.1, 20.6, 26.0, 1.9],
  ["C05", 165.5, 20.6, 24.4, 1.9],
  ["A05", 156.0, 19.7, 22.3, 1.9],
  ["D01", 241.8, 28.7, 25.7, 3.2],
  ["D02", 151.0, 20.0, 23.7, 2.6],
  ["D03", 154.5, 19.6, 24.2, 2.5],
  ["D04", 204.5, 26.0, 24.0, 2.8],
  ["D05", 209.3, 26.5, 25.6, 2.5],
  ["B05", 176.0, 23.1, 23.3, 2.7]
];
function captureBenchmarks(){
  const metrics=[t('20 机位 · 实测','20 views · measured'),t('48 机位 · 早期实测','48 views · earlier test'),t('10 秒交付 · 估算','10-second delivery · estimate')];
  const env=[t('开阔海面','Open water'),t('无礁缓坡','Reef-free slope'),t('稀疏礁岸','Sparse reef'),t('密集礁岸','Dense reef')];
  const examples=captureRuns.filter(([id])=>['A01','B01','C01','D01'].includes(id));
  const series=[examples.map(row=>row[1]),[8.3,13.8,14.4,14.7],examples.map(row=>row[2])];
  const units=[t('秒 / 20 个视角','s / 20 views'),t('秒 / 视图帧','s / view-frame'),t('小时 / 场','h / scene')];
  const notes=[
    t('当前版，在一台 RTX 4080 SUPER 上渲染 F1003。每个数是 20 个视角的 RGB 总耗时，688 × 384、128 spp。物理场、掩码和编码另计。','Current release on one RTX 4080 SUPER at F1003. Each bar times RGB rendering for all 20 views at 688 × 384 and 128 spp. Fields, masks and encoding are timed separately.'),
    t('V15 四环境合批渲染实测，每个数是生产报告中的每视图帧耗时。旧规格为 48 机位、晴阴两遍、854 × 480、128 spp。两版的分辨率、光照次数与计时口径各异。','The V15 production report timed batched rendering per view-frame across four environments. It used 48 cameras, two lighting conditions, 854 × 480 and 128 spp. The two releases use different resolutions, lighting counts and timing scopes.'),
    t('每场 240 帧，包括求解、渲染、场与掩码等环节。D01 完整求解了 336 帧，正式区间首、中、尾各实测 8 帧，据此外推一场约 28.70 小时、16.44 GiB。','Budget for 240 delivered frames per scene, including solving, rendering, fields and masks. D01 was solved over 336 frames. Three measured eight-frame windows from the delivery interval give an estimate of 28.70 hours and 16.44 GiB for D01.')
  ];
  const rounds=[
    ['V8',t('撤回移礁试拍，恢复原礁，用远景机位复核同一帧。','Restored the original reef after a relocation test and reviewed it from distant cameras.')],
    ['V9 → V10 → V11',t('近岸、海侧、中距三轮机位对照。D01 的同帧海面占比分别为 49.9%、86.7%、71.4%。中距构图保住了海面，也留下可辨认的露礁。','Three framing tests moved from nearshore to offshore to mid-distance. Water covered 49.9%, 86.7% and 71.4% of the D01 frame respectively. The middle distance kept both water and exposed reef in view.')],
    ['V13 → V14',t('在同帧岸滩原图上比较均匀铺石与断续砾带，为缓坡和两类礁岸分别保留裸沙。','Same-frame beach renders compared uniform scatter with broken gravel bands, leaving exposed sand on the slope and both reef coasts.')],
    ['V15 → V16 → V17',t('先核对四景晴阴的 384 张画面，再量化 48 台相机的共视。V17 提高远景机位并联合调整朝向，D01 两个区域的相邻机位检查从 90/94 提高到 94/94。','First came 384 sunny and cloudy views of four scenes, then overlap checks for 48 cameras. V17 raised the distant views and fitted camera headings together. D01 passed 90 of 94 adjacent-camera checks before the fit and all 94 after it.')],
    [t('20 机位版','20-camera release'),t('每景固定一份天空和 20 个视角。F1003 共核对 400 对 RGB 与掩码，1,000 项邻机检查通过 996 项。C01、D01 各有两项低于阈值。','Each scene now has a fixed sky and 20 views. At F1003 the team verified 400 RGB/mask pairs. Of 1,000 adjacent-camera checks, 996 passed. C01 and D01 each had two below threshold.')]
  ];
  return `<article id="capture-review"><h3>${t('为什么选用当前采集方案？','Why use the current capture setup?')}</h3>
    <p>${t('这里选取有前后对照的九个历史版本，再对照当前 20 机位版。选择依据是水面在画面中占多少、相邻机位能否同时看见浪尖，以及一个场景能否在工作站预算内交付。真实水面的迁移效果仍待验证。','This comparison follows nine documented historical versions and the current 20-camera release. The team checked water coverage, whether adjacent cameras could see the same crest, and the cost of delivering a scene on a workstation. Transfer to real footage remains a separate test.')}</p>
    <p>${t('例如，同样采集 10 秒，V15 的 48 个机位在晴天、阴天下各渲染一次，每景要出 23,040 张 RGB。当前方案固定每景的天空，用 20 个机位生成 4,800 张 RGB，把采集覆盖分配到 20 个独立场景。两版都保留 240 个不同的水面时刻。','For a 10-second scene, V15 rendered 48 views twice, once under each sky, for 23,040 RGB images. The current design holds the sky fixed and renders 20 views, or 4,800 images per scene, spreading coverage across 20 independent scenes. Both versions retain 240 distinct instants of wave motion.')}</p>
    <ol class="capture-history">${rounds.map(([version,reason])=>`<li><strong>${version}</strong><span>${reason}</span></li>`).join('')}</ol>
    <h4>${t('采集测速与交付预算','Capture timings and delivery budget')}</h4>
    <div class="capture-switch" role="group" aria-label="${t('选择测速口径','Choose a timing measure')}">${metrics.map((m,i)=>`<button type="button" data-capture-metric="${i}" aria-controls="capture-metric-${i}" aria-pressed="${captureView.metric===i}">${m}</button>`).join('')}</div>
    ${series.map((values,i)=>`<div id="capture-metric-${i}" ${captureView.metric===i?'':'hidden'}><p>${notes[i]}</p><figure class="capture-bars"><figcaption>${metrics[i]} · ${units[i]}</figcaption><ul>${values.map((val,j)=>`<li><span>${examples[j][0]} · ${env[j]}</span><i aria-hidden="true"><b style="width:${100*val/Math.max(...values)}%"></b></i><strong>${val.toFixed(1)}</strong></li>`).join('')}</ul></figure></div>`).join('')}
    <details><summary>${t('展开首批 20 个场景的测速记录','View timing records for all 20 scenes')}</summary><div class="capture-table-wrap" tabindex="0" role="region" aria-label="${t('20 景实测与预算','20-scene timings and budgets')}"><table class="capture-table"><thead><tr>${[t('场景','Scene'),t('20 视角 RGB · 实测秒','20-view RGB · measured s'),t('场数据 · 实测秒','Fields · measured s'),t('掩码 · 实测秒','Masks · measured s'),t('10 秒交付 · 估算小时','10-second delivery · estimated h')].map(n=>'<th scope="col">'+n+'</th>').join('')}</tr></thead><tbody>${captureRuns.map(([id,rgb,h,field,mask])=>`<tr><th scope="row">${id}</th>${[rgb,field,mask,h].map(n=>'<td>'+n.toFixed(1)+'</td>').join('')}</tr>`).join('')}</tbody></table></div></details>
    <p class="capture-source">${t('数据来源：11 月 25–29 日 OceanBox 机位与岸滩实验档案、V15 生产方案、D01 三窗口实测和首批 20 工程测速记录。','Sources: OceanBox camera and beach studies, the V15 production report, the D01 three-window benchmark and the 20-scene release timing log, 25–29 November 2026.')}</p></article>`;
}

function wireCaptureComparisons(section){
  function switchPanels(attribute,idPrefix,stateKey){
    const buttons=[...section.querySelectorAll('['+attribute+']')];
    buttons.forEach((button,i)=>button.onclick=()=>{
      captureView[stateKey]=i;
      buttons.forEach((item,j)=>{
        const panel=section.querySelector('#'+idPrefix+j);
        if(i!==j && !panel.hidden) panel.querySelectorAll('video').forEach(v=>v.pause());
        panel.hidden=i!==j;
        item.setAttribute('aria-pressed',String(i===j));
      });
    });
  }
  switchPanels('data-capture-topic','capture-topic-','topic');
  switchPanels('data-capture-metric','capture-metric-','metric');
  const shoreline=section.querySelector('.shore-wipe');
  const update=value=>{
    captureView.wipe=Math.round(Math.max(0,Math.min(100,value)));
    shoreline.style.setProperty('--shore-split',captureView.wipe+'%');
    slider.value=String(captureView.wipe);
  };
  const slider=section.querySelector('[data-shore-wipe]');
  slider.oninput=()=>update(Number(slider.value));
  const at=e=>{const rect=shoreline.getBoundingClientRect();update((e.clientX-rect.left)*100/rect.width)};
  shoreline.onpointerdown=e=>{if(e.button!==0)return;shoreline.setPointerCapture(e.pointerId);at(e)};
  shoreline.onpointermove=e=>{if(shoreline.hasPointerCapture(e.pointerId))at(e)};
  const choice=section.querySelector('[data-shore-choice]');
  choice.onchange=()=>{
    captureView.shore=choice.value;
    section.querySelector('[data-shore-old]').src=generationFile('shore/'+choice.value+'-v13.webp');
    section.querySelector('[data-shore-new]').src=generationFile('shore/'+choice.value+'-v14.webp');
  };
}


function generationSection(){
  const params=generationParameters(),[key]=params[generationState.parameter];
  const movie=(name,label)=>`<video controls playsinline preload="none" aria-label="${label}" poster="${generationFile(name+'.webp')}" src="${generationFile(name+'.mp4')}"></video>`;
  const sceneNames=[t('开阔海面','Open water'),t('无礁缓坡','Reef-free slope'),t('稀疏礁岸','Sparse reef'),t('密集礁岸','Dense reef')];
  return `<section id="data-generation" class="generation" aria-labelledby="gen-heading">
    <header><h2 id="gen-heading">${t('训练数据的生成','Training data generation')}</h2>
    <p>${t('我在 Houdini 里模拟一段海浪，再用多台虚拟相机同步渲染。每一帧都保留相机标定、水面掩码和三维网格。训练时，多视角画面是模型的输入，同一时刻的几何给出要恢复的水面形状。做预测时，后续帧的几何可以用来检验模型对下一段波动的估计。','I simulate a stretch of moving water in Houdini and render it from synchronized virtual cameras. For each frame I keep the camera calibration, water masks and 3D mesh. The images are inputs for training, and the mesh gives the surface the model should reconstruct at that instant. Later meshes let us check its forecast against the waves that actually followed in the simulation.')}</p>
    <p>${t('下一步是接入真实拍摄的水面视频。我们计划沿用相同的相机标定和时间对齐方式，把实拍多视角画面送进同一套流程，检验模型学到的波形在真实光照和遮挡下能恢复到什么程度。','Our next step is to bring in footage of real water. We plan to calibrate and synchronize the physical cameras, then use their footage in the same pipeline to test how well a model trained on simulated waves reconstructs water under real lighting and occlusion.')}</p></header>
    ${coastalPresentation()}
    <nav class="capture-nav" aria-label="${t('浏览数据生成','Explore data generation')}"><a href="#capture-outputs">${t('数据清单','Data inventory')}</a><a href="#parameter-comparison">${t('五组参数','Five parameters')}</a><a href="#capture-setup">${t('采集方案','Capture setup')}</a><a href="#capture-review">${t('版本对照与测速','Revisions and timings')}</a></nav>
    ${captureInventory()}
    <article id="parameter-comparison" aria-labelledby="parameter-comparison-title" tabindex="-1"><h3 id="parameter-comparison-title">${t('五组参数，同帧对照','Five parameter sweeps, frame for frame')}</h3>
    <p>${t('一次只改一个量。风浪振幅缩放和风速作用在波谱上。局部波振幅、波峰宽度和来波方向控制定向波的外形与朝向。选一个参数，把低值、基准和高值停在同一帧观察。','Each sweep changes one control. Wind-wave amplitude scale and wind speed act on the spectrum. Local wave amplitude, crest width and wave direction shape and orient the directed wave. Pick a control and pause its low, baseline and high settings on the same frame.')}</p>
    <div class="gen-tools"><label>${t('海浪参数','Wave parameter')} <select data-gen-param>${params.map((p,i)=>`<option value="${i}" ${i===generationState.parameter?'selected':''}>${p[1]}</option>`).join('')}</select></label>
    <div class="gen-views" role="group" aria-label="${t('选择对比画面','Select comparison view')}">
      ${[['left',t('低值','Low')],['center',t('基准','Baseline')],['right',t('高值','High')]].map(([id,label])=>`<button type="button" data-gen-view="${id}">${label} <b></b></button>`).join('')}
      <button type="button" data-gen-view="all">${t('三栏并排','All three')}</button>
    </div></div>
    ${movie(key,params[generationState.parameter][1])}
    <p>${t('暂停在一处波峰，切换低值、基准和高值，比较同一帧的波形。也可以三栏并排观看。每段 10 秒，共 240 帧。','Pause on a crest and switch between low, baseline and high to compare the same frame. Select All three to see them side by side. Each clip is 10 seconds long at 24 fps.')}</p>
    ${researchNext(routes('research',edition,'inverse')+'&amp;point=2&amp;versus=5&amp;p05Frame=1193#inverse-replay',t('接着看 C3 与 C5 的海浪参数反演','Compare the C3 and C5 inverse wave replays'))}
    </article>
    <article id="capture-setup"><h3>${t('目前怎样采集一段海浪？','How do we capture a wave sequence today?')}</h3>
    <p>${t('2026 年 11 月 28 日的方案覆盖 20 个场景。每景固定一个 HDR 环境和 20 台相机，低位、中低位、中高位、远景各 8、6、4、2 台。采集规格为每景 10 秒、24 fps、688 × 384；训练、验证、测试按整景划分为 12 / 4 / 4。','The 28 November 2026 setup specifies 20 scenes. Each has one fixed HDR environment and 20 cameras across four bands: eight low, six lower-middle, four upper-middle and two distant. Each scene is specified at 10 seconds, 24 fps and 688 × 384. Whole scenes are split 12 / 4 / 4 for training, validation and testing.')}</p>
    <div class="gen-tools"><label>${t('环境','Environment')} <select data-gen-scene>${['A02','B02','C02','D02'].map((id,i)=>`<option ${id===generationState.scene?'selected':''} value="${id}">${sceneNames[i]} · ${id}</option>`).join('')}</select></label>
    <label>${t('相机','Camera')} <select data-gen-camera>${Array.from({length:20},(_,i)=>`<option value="${i}" ${i===generationState.camera?'selected':''}>K${String(i+1).padStart(2,'0')}</option>`).join('')}</select></label></div>
    <figure class="gen-rig"><div><img loading="lazy" width="688" height="384" data-gen-image alt=""><small>${t('原生渲染 · 第 1003 帧','Native render · frame 1003')}</small></div><figcaption><strong>${t('20 台相机的俯视位置','Camera positions from above')}</strong>
    <canvas class="gen-plan" width="600" height="270" data-gen-plan aria-hidden="true"></canvas><dl data-gen-readout></dl></figcaption></figure>
    ${captureEvolution(movie)}</article>
    ${captureBenchmarks()}</section>`;
}

function wireGeneration(section){
  const params=generationParameters(),selector=section.querySelector('[data-gen-param]');
  const releaseCoastal=wireCoastalPresentation(section);
  wireCaptureComparisons(section);
  const video=section.querySelector('#parameter-comparison video');
  const views=[...section.querySelectorAll('[data-gen-view]')];
  const narrow=matchMedia('(max-width:640px)');
  function showView(){
    const view=generationState.view??(narrow.matches?'center':'all');
    const [,title,levels]=params[generationState.parameter];
    video.classList.toggle('gen-single',view!=='all');
    video.style.objectPosition=view==='all'?'center':view;
    views.forEach((button,index)=>{
      const value=button.querySelector('b');
      if(value)value.textContent=levels[index];
      const selected=button.dataset.genView===view;
      button.setAttribute('aria-pressed',String(selected));
      if(selected)video.setAttribute('aria-label',title+' · '+button.textContent.trim());
    });
  }
  views.forEach(button=>button.onclick=()=>{generationState.view=button.dataset.genView;showView()});
  narrow.addEventListener('change',showView);
  showView();
  let pendingTime=generationState.time>0?generationState.time:null;
  let resume=false;
  video.onloadedmetadata=()=>{
    if(pendingTime!==null)video.currentTime=Math.min(pendingTime,video.duration);
    if(resume)video.play().catch(()=>{});
  };
  video.onseeked=()=>{pendingTime=null;generationState.time=video.currentTime};
  if(pendingTime!==null)video.preload='metadata';
  if(generationState.playing??(routeURL.hash==='#parameter-comparison')){
    video.muted=true;
    video.play().catch(()=>{}); // The native play control also works when autoplay is restricted.
  }
  video.ontimeupdate=()=>{if(pendingTime===null&&video.readyState>=1)generationState.time=video.currentTime};
  selector.onchange=()=>{
    resume=!video.paused||(pendingTime!==null&&resume);
    pendingTime=pendingTime??(video.readyState>=1||video.seeking?video.currentTime:generationState.time);
    generationState.time=pendingTime;
    generationState.parameter=Number(selector.value);
    const [key]=params[generationState.parameter];
    showView();video.poster=generationFile(key+'.webp');
    video.preload='auto';video.src=generationFile(key+'.mp4');video.load();
  };
  const scene=section.querySelector('[data-gen-scene]'),camera=section.querySelector('[data-gen-camera]');
  const frame=section.querySelector('[data-gen-image]'),out=section.querySelector('[data-gen-readout]');
  const controller=new AbortController();let rigs;
  const plan=section.querySelector('[data-gen-plan]'),ctx=plan.getContext('2d');
  let positions=[];
  function plot(cameras,index){
    const xs=cameras.map(c=>c[1]),zs=cameras.map(c=>c[3]);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
    const scale=Math.min(492/(maxX-minX),207/(maxZ-minZ));
    positions=cameras.map(([,x,,z])=>[300+(x-(maxX+minX)/2)*scale,135-(z-(maxZ+minZ)/2)*scale]);
    ctx.clearRect(0,0,600,270);ctx.font='18px sans-serif';ctx.fillStyle='#666b78';
    ctx.fillText('+Z ↑',12,27);ctx.fillText('+X →',535,252);
    positions.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,i===index?9:5,0,Math.PI*2);ctx.fillStyle=i===index?'#163bda':'#777e8f';ctx.fill()});
    const [x,y]=positions[index];ctx.fillStyle='#1235b3';ctx.fillText(cameras[index][0],x+13,y+5);
  }
  plan.onclick=e=>{
    const rect=plan.getBoundingClientRect(),x=(e.clientX-rect.left)*600/rect.width,y=(e.clientY-rect.top)*270/rect.height;
    const distances=positions.map(([px,py])=>Math.hypot(px-x,py-y)),nearest=Math.min(...distances);
    if(nearest<24){camera.value=String(distances.indexOf(nearest));show()}
  };
  function show(){
    const id=generationState.scene=scene.value,index=generationState.camera=Number(camera.value);
    const key=camera.selectedOptions[0].textContent;
    frame.src=generationFile(id+'-'+key+'.webp');frame.alt=scene.selectedOptions[0].textContent+' · '+key+' · F1003';
    if(!rigs)return;
    const rig=rigs[id],[,x,y,z,pitch,yaw,fov,cover]=rig.cameras[index];
    plot(rig.cameras,index);
    const band=index<8?t('低位','Low'):index<14?t('中低位','Lower-middle'):index<18?t('中高位','Upper-middle'):t('远景','Distant');
    const metrics=[[key+' · '+band,[x,y,z].join(' / ')+' m (X / Y / Z)'],[t('俯角 / 方位 / 水平视场','Tilt / heading / horizontal FOV'),[pitch,yaw,fov].map(n=>n+'°').join(' / ')],[t('海面占画幅','Water in frame'),(cover*100).toFixed(1)+'%'],[t('环境光 / 旋转','HDR environment / rotation'),rig.hdri+' · '+rig.azimuth+'°']];
    out.replaceChildren(...metrics.flatMap(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;return [dt,dd]}));
  }
  scene.onchange=camera.onchange=show;show();
  fetch(generationFile('rigs.json'),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{rigs=data;show()}).catch(()=>{if(section.isConnected)out.textContent=t('机位读数暂不可用','Camera readings unavailable')});
  return ()=>{
    releaseCoastal();
    generationState.playing=!video.paused||(pendingTime!==null&&resume);
    generationState.time=pendingTime??video.currentTime;
    video.pause();
    narrow.removeEventListener('change',showView);
    controller.abort();
  };
}
// Colors share fixed limits across frames. Only the display interpolates between grid cells.
const heightStops=[[13,22,38],[25,44,82],[36,65,126],[62,101,197],[123,160,247],[218,233,255]];
const deltaStops=[[38,92,163],[108,164,205],[231,232,217],[214,151,112],[158,66,57]];
function paperTexture(canvas,index,layer,thumbnail=false){
  const {width:nx,height:nz}=window.oceanSamples;
  const a=window.oceanHeightGrid(index,'heightA'),b=window.oceanHeightGrid(index,'heightB');
  const scale=thumbnail?1:8, diff=layer==='delta';
  const w=canvas.width=(nx-1)*scale+1,h=canvas.height=(nz-1)*scale+1;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
  const stops=diff?deltaStops:heightStops;
  const values=a.map((v,i)=>!Number.isFinite(b[i])||!Number.isFinite(v)?NaN:diff?b[i]-v:layer==='a'?v:b[i]);
  for(let y=0;y<h;y++){
    const row=Math.min(nz-2,Math.floor(y/scale)),fy=y/scale-row;
    for(let x=0;x<w;x++){
      const col=Math.min(nx-2,Math.floor(x/scale)),fx=x/scale-col;
      const at=row*nx+col,v0=values[at],v1=values[at+1],v2=values[at+nx],v3=values[at+nx+1];
      const k=(y*w+x)*4;
      const near=values[Math.round(y/scale)*nx+Math.round(x/scale)];
      if(!Number.isFinite(near)){
        const hatch=(x+y)%(scale*2)<Math.max(1,scale/4)?8:0;
        pixels.data.set([17+hatch,34+hatch,48+hatch,255],k);continue;
      }
      const value=(1-fy)*(v0+(v1-v0)*fx)+fy*(v2+(v3-v2)*fx);
      const v=Number.isFinite(value)?value:near;
      const t=Math.min(1,Math.max(0,diff?(v+.12)/.24:(v+.45)/1.21))*(stops.length-1);
      const n=Math.min(stops.length-2,Math.floor(t)),mix=t-n;
      const interval=diff?.02:.04,iso=Math.abs(v/interval-Math.round(v/interval));
      const light=!thumbnail&&iso<.075?(1-iso/.075)*(diff?-18:17):0;
      for(let c=0;c<3;c++)pixels.data[k+c]=stops[n][c]+(stops[n+1][c]-stops[n][c])*mix+light;
      pixels.data[k+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
}

function transectChart(){
  return `<div class="paper-trace-layout"><div><div class="paper-profile">
        <canvas aria-hidden="true"></canvas><input type="range" min="1" max="${window.oceanSamples.width}" aria-label="${t('剖线格点列号','Column along the transect')}">
      </div><div class="paper-profile-key"><span>${t('参考','Reference')}</span><span>${t('重建','Reconstruction')}</span></div></div>
      <div class="paper-reading"><p data-col-label></p><dl><div><dt>${t('参考','Reference')}</dt><dd data-read-a></dd></div><div><dt>${t('重建','Reconstruction')}</dt><dd data-read-b></dd></div><div><dt>${t('高度差','Difference')}</dt><dd data-read-d></dd></div></dl></div></div>`;
}

function drawHeightProfile(chart,index,row,col,wave=null){
  const nx=window.oceanSamples.width,offset=wave?0:row*nx;
  const a=wave||window.oceanHeightGrid(index,'heightA'),b=wave||window.oceanHeightGrid(index,'heightB');
  const valid=Number.isFinite(a[offset+col])&&Number.isFinite(b[offset+col]);
  const w=chart.clientWidth,h=chart.clientHeight,dpr=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(chart.width!==Math.round(w*dpr)||chart.height!==Math.round(h*dpr)){chart.width=Math.round(w*dpr);chart.height=Math.round(h*dpr)}
  const c=chart.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  const levels=wave?[1,0,-1]:[.8,0,-.5];
  const px=i=>i/(nx-1)*(w-1),py=v=>8+(h-16)*(levels[0]-v)/(levels[0]-levels[2]);
  c.font='10px monospace';c.textBaseline='middle';
  for(const level of levels){
    const y=py(level);c.strokeStyle=level?'#dddcd4':'#a8aaa4';c.lineWidth=1;
    c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.fillStyle='#484d55';c.fillText(String(level).replace('-','−'),2,y-1);
  }
  c.strokeStyle='#697371';c.setLineDash([3,4]);c.beginPath();c.moveTo(px(col),0);c.lineTo(px(col),h);c.stroke();c.setLineDash([]);
  const series=wave?[[a,'#2836df',false]]:[[a,'#303746',false],[b,'#2836df',true]];
  for(const [data,color,dashed] of series){
    c.lineWidth=2;c.strokeStyle=color;c.setLineDash(dashed?[5,3]:[]);c.beginPath();let pen=false;
    for(let i=0;i<nx;i++){
      if(!Number.isFinite(a[offset+i])||!Number.isFinite(b[offset+i])){pen=false;continue}
      if(pen)c.lineTo(px(i),py(data[offset+i]));else c.moveTo(px(i),py(data[offset+i]));
      pen=true;
    }
    c.stroke();c.setLineDash([]);
    if(wave){c.lineTo(px(nx-1),py(0));c.lineTo(0,py(0));c.closePath();c.fillStyle='rgba(49,76,218,.10)';c.fill()}
    if(valid){c.beginPath();c.arc(px(col),py(data[offset+col]),3.6,0,2*Math.PI);c.fillStyle=color;c.fill()}
  }
}

function wireReconstructionCase(lab){
  wireWaterModel(document.getElementById('model-pipeline'),document.getElementById('model-experiments'));
  const disposeSolver=wireHoudiniSolver(document.getElementById('houdini-solver'));
  const disposeResults=wireWaterResults(document.getElementById('model-results'));
  const disposeGeneration=wireGeneration(document.getElementById('data-generation'));
  const find=selector=>lab.querySelector(selector);
  const inputCam=find('[data-gentle-camera]'),inputFrame=find('[data-gentle-frame]'),inputImage=find('[data-gentle-picture]');
  inputCam.onchange=()=>{paperState.camera=inputCam.value;draw();updateAddress()};
  inputFrame.onchange=()=>{paperState.frame=Number(inputFrame.value);preview=null;draw();updateAddress()};
  const {width:nx,height:nz,frames}=window.oceanSamples;
  const map=find('.paper-map'),split=find('.split-input'),marker=find('.split-mark');
  const base=find('[data-main-map]'),overlay=find('[data-reference-map]');
  const chart=find('.paper-profile canvas'),probe=find('.paper-profile input');
  const buttons=Array.from(lab.querySelectorAll('[data-sample]'));
  const readings=buttons.map(button=>button.querySelector('[data-cell-delta]'));
  const modes=Array.from(lab.querySelectorAll('[data-map]'));
  const errors=window.oceanFrameErrors(),textureCache=new Map();
  let preview=null,probePreview=null,stripColumn=null;
  const current=()=>preview??paperState.frame;
  const number=value=>Number.isFinite(value)?(value>0?'+':'')+value.toFixed(3).replace('-','−'):'—';
  function paint(target,index,layer){
    const key=layer+index;
    if(target.dataset.texture===key)return;
    let cached=textureCache.get(key);
    if(!cached){
      cached=document.createElement('canvas');paperTexture(cached,index,layer);textureCache.set(key,cached);
    }
    target.width=cached.width;target.height=cached.height;target.getContext('2d').drawImage(cached,0,0);
    target.dataset.texture=key;
  }
  const updateSplit=wireSurfaceDivider(map);
  function drawStripReadings(col){
    if(col===stripColumn)return;
    stripColumn=col;
    const at=sectionRow*nx+col;
    find('[data-strip-location]').textContent=t('第 23 行 · 第 '+(col+1)+' 列 · 重建 − 参考','Row 23 · Column '+(col+1)+' · reconstruction − reference');
    buttons.forEach((button,i)=>{
      const difference=window.oceanHeightGrid(i,'heightB')[at]-window.oceanHeightGrid(i,'heightA')[at];
      const reading=number(difference);
      readings[i].textContent=reading;
      const value=Number.isFinite(difference)?reading:t('无配对数据','no paired data');
      button.setAttribute('aria-label',t('帧 '+frames[i].id+'，高度差 '+value,'Frame '+frames[i].id+', height difference '+value));
    });
  }
  function drawTransect(){
    const index=current(),col=probePreview??paperState.column;
    const a=window.oceanHeightGrid(index,'heightA'),b=window.oceanHeightGrid(index,'heightB');
    const offset=sectionRow*nx,va=a[offset+col],vb=b[offset+col],valid=Number.isFinite(va)&&Number.isFinite(vb);
    const label=t('第 '+(col+1)+' 列','Column '+(col+1));
    probe.value=col+1;probe.setAttribute('aria-valuetext',label+' · '+t('高度差 ','difference ')+(valid?number(vb-va):t('无配对数据','no paired data')));
    map.style.setProperty('--probe',100*col/(nx-1)+'%');
    map.style.setProperty('--row',100*sectionRow/(nz-1)+'%');
    find('[data-col-label]').textContent=label;
    for(const [selector,value] of [['a',va],['b',vb],['d',vb-va]])find('[data-read-'+selector+']').textContent=valid?number(value):'—';
    drawHeightProfile(chart,index,sectionRow,col);
    drawStripReadings(col);
  }
  function draw(){
    const i=current(),mode=paperState.mode,delta=mode==='delta',wireframe=mode==='split',wipe=wireframe||mode==='plan';
    overlay.hidden=split.hidden=marker.hidden=!wipe;
    if(wipe)updateSplit();
    map.dataset.mode=mode;
    if(wireframe)drawPaperSurfaces(map,i);
    else {
      const layer=mode==='reference'?'a':delta?'delta':'b';
      paint(base,i,layer);
      if(wipe)paint(overlay,i,'a');
    }
    find('[data-frame-label]').textContent=t('帧 ','Frame ')+frames[i].id;
    inputFrame.value=String(i);
    const [id,x,z]=gentleCameras.find(cam=>cam[0]===paperState.camera);
    find('[data-gentle-caption]').textContent=gentleView(inputImage,id,i);
    find('[data-gentle-calibration]').textContent=t('相机位置','Camera position')+' (X / Y / Z)  '+x.toFixed(2)+' / 8.94 / '+z.toFixed(2)+' · 35 mm';
    const {mean,count}=errors[i];
    find('[data-mean]').textContent=t('本帧 '+count+' 个有效配对格点 · 平均绝对高度差 ','This frame · '+count+' paired cells · mean absolute difference ')+(mean===null?'—':mean.toFixed(4));
    const names=wipe?t('左为参考 · 右为重建','Reference left · reconstruction right'):mode==='reference'?t('参考水面高度','Reference surface height'):t('重建水面高度','Reconstructed surface height');
    find('[data-map-names]').textContent=delta?t('重建 − 参考 · 蓝低红高','Reconstruction − reference · blue lower, red higher'):names;
    find('[data-color-scale]').classList.toggle('delta',delta);
    find('[data-color-scale]').hidden=wireframe;
    find('[data-map-scale]').textContent=wireframe?t('高度纵向放大','Height exaggerated'):delta?'≤ −0.12 … 0 … ≥ +0.12':'−0.45 … +0.76';
    modes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.map===paperState.mode)));
    buttons.forEach((button,j)=>{
      button.setAttribute('aria-pressed',String(j===paperState.frame));
      button.classList.toggle('shown',j===i);
    });
    drawTransect();
  }
  probe.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    const box=probe.getBoundingClientRect();
    const next=Math.max(0,Math.min(nx-1,Math.round((e.clientX-box.left)/box.width*(nx-1))));
    if(next!==probePreview){probePreview=next;drawTransect()}
  };
  probe.onpointerleave=()=>{if(probePreview!==null){probePreview=null;drawTransect()}};
  const pinColumn=()=>{paperState.column=Number(probe.value)-1;probePreview=null;drawTransect()};
  probe.oninput=pinColumn;
  probe.onclick=()=>{pinColumn();updateAddress()};
  probe.onkeydown=()=>{if(probePreview!==null){probePreview=null;drawTransect()}};
  modes.forEach(button=>button.onclick=()=>{paperState.mode=button.dataset.map;draw();updateAddress()});
  function show(i){if(preview!==i){preview=i;draw()}}
  buttons.forEach((button,i)=>{
    paperTexture(button.querySelector('canvas'),i,'a',true);
    button.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
    button.onclick=()=>{paperState.frame=i;preview=null;draw();updateAddress()};
    button.onkeydown=e=>{
      const next={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(buttons.length-1,i+1),Home:0,End:buttons.length-1}[e.key];
      if(next!==undefined){e.preventDefault();buttons[next].focus();show(next)}
      else if(e.key==='Escape')show(null);
    };
  });
  const strip=find('.paper-strip');
  strip.onpointerleave=e=>{if(e.pointerType==='mouse')show(null)};
  strip.onfocusout=e=>{if(!strip.contains(e.relatedTarget))show(null)};
  const resize=new ResizeObserver(draw);resize.observe(chart);resize.observe(map);
  const disposeShare=wireViewCopy(lab,find('[data-share-paper]'),'paper-evidence',()=>{preview=null;probePreview=null;draw()});
  draw();return ()=>{disposeSolver();disposeResults();disposeGeneration();disposeShare();resize.disconnect();textureCache.clear()};
}

;
// P05 framewise FFT magnitude errors, in hundredths of a percent. Source frames 1097:2:1287.
const inverseSpectrum = [
  [1104,1230,1194,970,967,920,754,676,664,664,686,598,605,674,683,676,603,630,652,724,782,827,754,736,755,745,776,768,799,725,623,553,485,486,513,546,639,637,703,811,765,708,608,603,597,619,665,728,832,1020,1065,1080,1110,1184,1177,1233,1362,1523,1588,1513,1433,1467,1942,2153,2488,2665,2533,2160,2123,2159,2026,1975,1814,1623,1503,1273,1275,1354,1416,1445,1503,1607,1528,1553,1725,1802,1795,1596,1703,1749,2092,2656,3849,4225,3620,3091],
  [1320,1387,1390,1205,949,800,703,699,765,793,793,789,740,710,681,712,716,754,847,892,811,736,775,825,876,877,892,951,985,918,712,640,572,587,627,727,832,882,828,732,709,709,650,632,652,687,728,809,906,1075,1205,1380,1355,1336,1360,1368,1519,1749,1806,1718,1661,1820,2189,2447,2650,2398,2390,2366,2183,2105,2108,1966,1862,1614,1468,1415,1415,1554,1475,1525,1654,1753,1849,1792,1801,1605,1470,1501,1661,1573,1712,2198,2999,3192,2787,2429],
  [1261,1335,1284,1124,1140,1052,969,912,853,797,715,661,745,762,767,710,622,638,728,833,862,862,805,759,772,826,890,931,825,729,581,532,553,589,618,612,566,547,738,872,842,756,677,686,721,709,703,786,898,1004,1130,1148,1156,1255,1324,1412,1457,1451,1477,1371,1328,1571,2011,2109,2494,2555,2532,2215,1941,1780,1759,1730,1473,1276,1177,1220,1254,1185,1137,1199,1414,1578,1515,1435,1337,1346,1456,1426,1396,1364,1817,2448,3104,3496,3261,2500],
  [1444,1550,1425,1277,1074,978,889,838,858,840,886,855,859,869,920,895,870,858,867,905,995,1012,1013,975,960,975,1026,1110,1058,976,856,778,715,663,680,714,770,949,1040,979,885,849,787,771,870,919,922,875,941,1110,1181,1295,1277,1416,1507,1608,1747,1857,1955,1900,1754,1865,2153,2445,3054,3342,3115,2902,2313,1889,2065,2096,2037,1876,1486,1399,1384,1303,1440,1574,1610,1956,2200,2084,1974,1813,1780,1758,1759,1948,2040,2245,2766,2873,2838,2818],
  [1256,1546,1463,1149,1013,938,725,715,737,703,761,680,713,716,765,790,733,652,669,752,856,846,790,759,807,801,720,756,740,691,687,644,568,561,514,534,619,649,766,765,722,684,631,630,675,770,756,713,788,965,1126,1292,1408,1580,1593,1409,1417,1636,1708,1677,1592,1522,1636,1879,2307,2492,2643,2578,2410,2182,1959,1894,1802,1504,1420,1463,1351,1154,1215,1463,1491,1485,1410,1501,1569,1542,1579,1560,1508,1447,1619,1948,2581,2710,2462,2234]
];

;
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

;
'use strict';

const gsState = {medium:'smoke', camera:'029', smoke:'raw', water:'gs', frame:0, view:'wipe', cut:50, cluster:null};
const gsCameras = ['027','029','030'];
const gsFrameCount = 48;
// Position within the available pan distance for a 3× crop, in percent.
const gsFocusDefaults={smoke:{x:28,y:68},water:{x:37,y:31}};
const gsFocus={smoke:{...gsFocusDefaults.smoke},water:{...gsFocusDefaults.water}};
const gsTimings={ref:['0.797','0.873'],gs:['1.518','1.762'],png:['0.420','0.446']};

function gaussianEvidence(compact){
  return `<div data-gs-evidence>
      <div class="gs-viewbar"><div class="gs-views" role="group" aria-label="${t('对照方式','Comparison layout')}">
        <button type="button" data-gs-view="solo">${t('渲染画面','Render')}</button><button type="button" data-gs-view="wipe">${t('拖动对照','Wipe')}</button>${compact?'':'<button type="button" data-gs-view="pair">'+t('并排查看','Side by side')+'</button>'}<button type="button" data-gs-view="detail">${t('局部放大 ×3','Detail ×3')}</button>
      </div><span class="gs-wipe-help" data-gs-help>${t('左右拖动 ↔','Drag to compare ↔')}</span></div>
      <div class="gs-plates">${['left','right'].map(side=>`<figure><figcaption data-gs-label="${side}"></figcaption><div class="gs-window"><div class="gs-crop-frame"><img data-gs-image="${side}" alt="" draggable="false"></div></div></figure>`).join('')}
        <span class="split-mark" aria-hidden="true"></span><input class="split-input" data-gs-cut type="range" min="0" max="100" step="1" aria-label="${t('左侧参考画面占比','Share of image showing the reference')}">
      </div>
      <div class="gs-detail-nav" data-gs-detail hidden>
        <button type="button" class="gs-locator" aria-describedby="gs-position-help"><img alt="" draggable="false"><i aria-hidden="true"></i></button>
        <div><strong>${t('取景范围','Crop position')}</strong><p id="gs-position-help">${compact?t('拖动小图中的框，检查放大后的细节。','Drag the box to inspect a detail in the render.'):t('点按或拖动框选细节，两图同步放大。方向键微调，回车复位。','Click or drag to inspect the same detail in both plates. Use arrow keys to adjust and Enter to reset.')}</p></div>
      </div>
      <div class="gs-settings"><div data-gs-cameras><span>${t('机位','Camera')}</span>
        <div class="gs-camera-options" role="group" aria-label="${t('烟雾机位','Smoke camera')}">${gsCameras.map(n=>`<button type="button" data-gs-camera="${n}">${n}</button>`).join('')}</div></div>
        <div data-gs-fixed><span>${t('机位','Camera')}</span><strong>048</strong></div>
        ${compact?'':'<label>'+t('对照组合','Compare')+' <select data-gs-layer></select></label>'}
      </div>
      <div class="gs-transport" data-gs-transport>
        <button type="button" data-gs-play></button><label><span class="visually-hidden">${t('水体源帧','Water source frame')}</span><input type="range" data-gs-frame min="1048" max="1095" step="1"></label><output data-gs-clock></output>
      </div>
      <p class="gs-caption" data-gs-caption></p>
      ${compact?'':`<div class="gs-timing" data-gs-timing hidden>
        <table><caption>${t('水体 · GPU 帧耗时','Water · GPU frame time')}</caption>
        <thead><tr><th scope="col">${t('整段测量','Sequence statistic')}</th><th scope="col">${t('水面网格','Water mesh')}</th><th scope="col" data-gs-timing-name></th></tr></thead>
        <tbody>${[t('中位数','Median'),t('第 95 百分位','95th percentile')].map((name,i)=>`<tr><th scope="row">${name}</th><td>${gsTimings.ref[i]} ms</td><td data-gs-time="${i}"></td></tr>`).join('')}</tbody></table>
        <p>${t('UE 5.5.4 · RTX 4080 SUPER · 640 × 640。每种表示单独运行四轮，共 1,536 个样本。','UE 5.5.4 · RTX 4080 SUPER · 640 × 640. Each representation ran separately for four runs and 1,536 samples in total.')}</p>
      </div>`}
    </div>`;
}

function gaussianCard(){
  return `<section class="gs-lab gs-card-demo" data-gs-card data-tile-interactive aria-label="${t('3D 高斯渲染预览','3D Gaussian render preview')}">
    <div class="gs-modes" role="group" aria-label="${t('选择介质','Select medium')}">
      <button type="button" data-gs-medium="smoke">${t('烟雾','Smoke')}</button><button type="button" data-gs-medium="water">${t('水体','Water')}</button>
    </div>${gaussianEvidence(true)}</section>`;
}

function gaussianMethods(){
 return studyReader(t('从 Houdini 模拟到 Unreal 测量','From Houdini simulation to measurements in Unreal'),[
  [t('数据生成 · 我的工作','Data generation · my contribution'),t('我负责实验所用的模拟源和多视角采集，包括烟雾的 Houdini/Karma 参考，以及同帧水面、相机和遮罩。团队汇报记录了一个 48 帧烟雾批次，共 3,456 张渲染图。另一组 32 帧试验有自己的机位和样本规模。','I produced simulation sources and multiview captures for the experiments, including Houdini/Karma smoke references and matched water surfaces, cameras and masks. The team report records 3,456 rendered images for one 48-frame smoke batch. The separate 32-frame pilot used its own camera layout and sample count.')],
  [t('训练 · 两种介质','Training · two media'),t('烟雾从体积模拟出发，渲染同步多机位，导出相机和初始点云，然后拟合逐帧高斯。水体以动画网格和反光图像作为参考；随视角变化的高光是检验重点。团队将高斯序列、原始表示和固定平面 PNG 带入同一 Unreal 场景。','Smoke starts as a volume simulation. Render synchronized camera views, export calibrated poses and an initial point cloud, then fit per-frame Gaussians. Water starts with an animated mesh and reflective images; highlights that change with the view are a critical test. The team brings splats, the original representation and flat PNG cards into the same Unreal scene.')],
  [t('结论 · 画质与运行成本','Findings · quality and runtime'),t('固定相机、时间和画幅后比较轮廓、深度感与反光。此水体序列的 GPU 中位数为网格 0.797 ms、高斯 1.518 ms、PNG 0.420 ms。该配置里网格比高斯快，PNG 最省时；移动机位后还要检查平面视差和高光。团队进展报告的全部页面可在下方翻阅。','Match camera, time and image size to evaluate silhouette, depth cues and reflections. Median GPU times for this water sequence were 0.797 ms for the mesh, 1.518 ms for splats and 0.420 ms for the PNG card. Mesh was faster than splats in this setup and the card was cheapest. Camera movement also exposes billboard parallax and highlight differences. Browse the complete team progress report below.')]
 ],'gaussian-slides',22)+chapterPlayer('smoke-capture',t('Unreal · 烟雾实录','Unreal · smoke capture'),'studies/smoke-replay',[
 [0,t('看整体轮廓','Silhouette'),t('在同一画幅中比较烟团的边界。下方交互可固定机位并单独放大。','Compare the plume outlines in the paired capture. The lab below lets you pin a camera and zoom into a detail.')],
 [6,t('看薄烟','Thin regions'),t('沿烟团边缘观察透明过渡，和中心较密的部分对照。','Trace the transparent transition at the edges and compare it with the denser core.')],
 [12,t('看稳定性','Temporal stability'),t('跟随同一团烟，观察它轮廓和亮度的连续性。继续到下方切换水体，可按帧检查浪尖。','Follow a plume and inspect continuity in its outline and brightness. Switch to Water below to step through the crest reflections.')]])
}
function gaussianCase(project) {
  const modes = [['smoke',t('烟雾','Smoke')],['water',t('水体','Water')],['kernel',t('核宽示意','Kernel study')]];
  return `<header class="case-head ocean-head research-head gs-intro">
    <div class="ocean-status"><span>${t('研究进行中','Research in progress')}</span></div>
    <h1>${project.title}</h1>
    <p>${t('一缕烟的边缘、一道浪的反光，换一种表示还能留下多少？用 Unreal 的三个烟雾机位和一段两秒的水体回放，观察高斯表示如何呈现这些细节。','How much of a smoke plume’s edge or a wave’s reflection survives a change of representation? Examine Gaussian splats across three smoke views and a two-second water sequence captured in Unreal.')}</p>
  </header>
  ${gaussianMethods()}
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('选「局部放大」，把取景框移到薄烟边缘。选「原色高斯 / 调色高斯」可以在相同几何上检查调色效果。','Choose Detail ×3 and move the crop to the thin edge of the plume. Select Original / graded splats to inspect the colour change on the same geometry.')}</li>
    <li>${t('切到水体，拖到一帧有反光的画面，再切换高斯和 PNG 贴片。取景框留在原位，下方列出对应表示的实测 GPU 耗时。','Switch to Water and scrub to a reflection. Change between splats and the PNG billboard. The crop stays in place and the GPU table follows the selected representation.')}</li>
  </ol></aside>
  <section class="case-demo gs-lab" id="gs-compare" data-gs-lab tabindex="-1" style="view-transition-name:project-gaussian" aria-label="${t('高斯表示实验','Gaussian representation study')}">
    <header class="gs-toolbar"><h2>${t('表示对照','Representation study')}</h2>
      <div class="gs-modes" role="group" aria-label="${t('选择实验','Select experiment')}">${modes.map(([key,label])=>`<button type="button" data-gs-medium="${key}">${label}</button>`).join('')}</div></header>
    ${gaussianEvidence(false)}
    <div class="gs-kernel" data-gs-kernel hidden>${miniDemo('gaussian',true)}
      <div class="gs-brush-bar"><p class="gs-caption" id="gs-brush-help">${t('点按左图放入一簇粒子，拖动它，观察右图的密度变化。键盘可用回车放置，方向键移动。','Tap the left plate to place a cluster. Drag it and watch the density change on the right. With a keyboard, press Enter to place and use the arrow keys to move.')}</p>
        <button type="button" data-gs-clear>${t('清除粒子簇','Clear cluster')}</button></div>
    </div>
    <div class="view-share"><button type="button" data-share-gs>${t('复制此视图链接','Copy link to this view')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}"></div>
    ${researchNext(routes('cv'),t('查看个人履历（CV）','View CV'))}
  </section>
  <section class="ocean-notes gs-notes"><div><h2>${t('同机位能比较什么？','What can a matched view tell us?')}</h2>
    <p>${t('烟雾以 VDB 体积为参照。两个高斯版本共用同一份几何，只改变固定的 RGB 调色。三个机位都能看到轮廓与明暗分布，用来检查调色怎样影响薄烟的可见度。高斯样本与 VDB 的源时间仍待核对。','The smoke reference is a VDB volume. Both splat versions share the same geometry and differ only by a fixed RGB grade. Use the three views to inspect how that grade affects the visibility of thin smoke. The source-time correspondence between the splats and the VDB remains open.')}</p>
    <p>${t('水体在机位 048 对齐了 48 个源帧。网格接受场景光照。每帧独立的高斯模型和 PNG 贴片保留了源画面的光照。贴片针对这个机位制作。','For water, all 48 source frames align at camera 048. The mesh responds to scene lighting. The per-frame splat models and the PNG billboard retain lighting from their source images. The billboard was made for this viewpoint.')}</p>
    <p class="gs-credit">${t('画面取自团队在 Unreal Engine 5.5.4 中的实验记录。','Image plates are cropped from the team’s Unreal Engine 5.5.4 study captures.')}</p>
  </div><aside><h3>${t('怎样读 GPU 耗时？','Reading the GPU timings')}</h3>
    <p>${t('中位数描述一次典型测量。第 95 百分位给出较慢端的耗时，约 95% 的测量值处于该值及以下。画面可逐帧比较，两项耗时都来自独立的 Unreal 测量。','The median describes a typical measurement. The 95th percentile shows the slower end, with about 95% of measurements at or below that value. The visual comparison is frame by frame. Both timing statistics come from separate Unreal runs.')}</p>
  </aside></section>`;
}

function wireGaussianCase(lab) {
  const compact=lab.hasAttribute('data-gs-card');
  const find = selector => lab.querySelector(selector);
  const layer = find('[data-gs-layer]'), slider = find('[data-gs-frame]'), play = find('[data-gs-play]');
  const plates = find('.gs-plates');
  const cut = find('[data-gs-cut]');
  const locator=find('.gs-locator'),overview=locator.querySelector('img');
  const choices = {
    smoke:[['raw',t('原色高斯','Original splats')],['grade',t('调色高斯','Graded splats')],['gradePair',t('调色高斯','Graded splats')],['png',t('PNG 贴片','PNG billboard')]],
    water:[['gs',t('高斯','Gaussian splats')],['png',t('PNG 贴片','PNG billboard')]]
  };
  let previewCamera = null, playback = null;
  function leftLabel(key){
    if(gsState.medium==='water')return t('水面网格','Water mesh');
    return key==='gradePair'?t('原色高斯','Original splats'):t('VDB 体积','VDB volume');
  }
  function paintFocus(){
    const {x,y}=gsFocus[gsState.medium];
    lab.style.setProperty('--gs-left',(-2*x)+'%');lab.style.setProperty('--gs-top',(-2*y)+'%');
    locator.style.setProperty('--gs-box-x',(2*x/3)+'%');locator.style.setProperty('--gs-box-y',(2*y/3)+'%');
    const center=[x,y].map(n=>Math.round((50+2*n)/3)+'%').join(', ');
    locator.setAttribute('aria-label',t('移动取景框，中心 ','Move crop, centre ')+center);
  }
  function paintCut() {
    const n=gsState.cut;
    cut.value=n;
    cut.setAttribute('aria-valuetext',t('参考画面占 ','Reference covers ')+n+'%');
    plates.style.setProperty('--cut',n+'%');
  }
  function paintView() {
    const wipe=gsState.view==='wipe';
    plates.dataset.view=gsState.view;
    cut.hidden=plates.querySelector('.split-mark').hidden=find('[data-gs-help]').hidden=!wipe;
    find('[data-gs-detail]').hidden=gsState.view!=='detail';
    lab.querySelectorAll('[data-gs-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gsView===gsState.view)));
    paintCut();paintFocus();
  }
  function paintFrame() {
    const i=gsState.frame, source=1048+i;
    lab.style.setProperty('--gs-x', -(i%8)*12.5+'%');
    lab.style.setProperty('--gs-y', -Math.floor(i/8)*100/6+'%');
    slider.value=source;
    const stamp=t('源帧 ','Frame ')+source+' · '+(i+1)+'/48';
    find('[data-gs-clock]').textContent=stamp;
    slider.setAttribute('aria-valuetext',stamp);
  }
  function paintPlates() {
    const smoke=gsState.medium==='smoke', camera=previewCamera||gsState.camera;
    const right=smoke?gsState.smoke:gsState.water;
    const gradedPair=smoke&&right==='gradePair';
    const names=gradedPair?['raw','grade']:['ref',right];
    const labels=[leftLabel(right),choices[gsState.medium].find(([key])=>key===right)[1]];
    ['left','right'].forEach((side,i)=>{
      const name=names[i], img=find('[data-gs-image="'+side+'"]');
      const stem=smoke?'smoke-'+camera+'-':'water-';
      const src=siteAsset('gaussian/'+stem+name+'.webp');
      if(img.getAttribute('src')!==src)img.src=src;
      if(i===(compact?1:0)&&gsState.view==='detail'&&overview.getAttribute('src')!==src)overview.src=src;
      find('[data-gs-label="'+side+'"]').textContent=labels[i]+' · '+(smoke?camera:'048');
      img.alt=labels[i]+' · '+t('机位 ','Camera ')+(smoke?camera:'048');
    });
    lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.gsCamera===gsState.camera));
      b.toggleAttribute('data-preview',b.dataset.gsCamera===previewCamera);
    });
    if(!smoke&&!compact){
      find('[data-gs-timing-name]').textContent=labels[1];
      gsTimings[right].forEach((v,i)=>find('[data-gs-time="'+i+'"]').textContent=v+' ms');
    }
    let caption=t('同一机位与裁切范围。VDB 为候选缓存 1049，高斯为静态样本 0001，两者的源时间对应关系仍待核对。','Camera and crop match. The VDB uses candidate cache 1049 and the splats use static sample 0001. Their source-time correspondence remains unverified.');
    if(smoke&&right==='png')caption=t('同一机位与裁切范围，左图为 VDB 候选缓存 1049，右图为 PNG 贴片。','The VDB candidate cache 1049 and the PNG billboard are shown with the same camera and crop.');
    if(gradedPair)caption=t('同一机位、同一份静态高斯几何。两图只改变固定 RGB 调色，可以直接比较薄烟边缘的明暗。','Same camera and static splat geometry. Only the fixed RGB grade changes, so you can compare brightness along the plume edge directly.');
    if(!smoke)caption=t('同一机位、同一源帧。以每秒 24 帧循环回放 Houdini 源帧 1048 至 1095。','Both plates show the same camera and source frame. The loop runs through Houdini frames 1048–1095 at 24 fps.');
    if(compact)caption=smoke?t('三个机位拍摄同一团烟雾。拖动对照可查看调色前后薄烟边缘的明暗。','Three cameras show the same plume. Wipe between the original and graded splats to inspect the wispy edges.'):t('机位 048 · 24 fps。停在一处反光，拖动对照可比较同帧的网格与高斯水面。','Camera 048 · 24 fps. Pause on a reflection and wipe between the mesh and splats at the same frame.');
    find('[data-gs-caption]').textContent=caption;
  }
  function playLabel() {
    play.textContent=playback===null?'▶ '+t('播放','Play'):'Ⅱ '+t('暂停','Pause');
    play.setAttribute('aria-pressed',String(playback!==null));
  }
  function stop() {
    if(playback!==null)cancelAnimationFrame(playback);
    playback=null;
    playLabel();
  }
  function sync() {
    const mode=gsState.medium, smoke=mode==='smoke', kernel=mode==='kernel';
    lab.dataset.medium=mode;
    lab.querySelectorAll('[data-gs-medium]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gsMedium===mode)));
    find('[data-gs-evidence]').hidden=kernel;
    if(!compact)find('[data-gs-kernel]').hidden=!kernel;
    if(kernel)return;
    find('[data-gs-cameras]').hidden=!smoke;
    find('[data-gs-fixed]').hidden=smoke;
    find('[data-gs-transport]').hidden=smoke;
    if(!compact){
      find('[data-gs-timing]').hidden=smoke;
      layer.replaceChildren(...choices[mode].map(([key,label])=>new Option(leftLabel(key)+' / '+label,key)));
      layer.value=gsState[mode];
    }
    paintPlates();paintFrame();paintView();playLabel();
  }
  lab.querySelectorAll('[data-gs-view]').forEach(b=>b.onclick=()=>{
    gsState.view=b.dataset.gsView;paintPlates();paintView();updateAddress();
  });
  const bound=n=>Math.min(100,Math.max(0,Math.round(n)));
  let drag=null;
  function moveCrop(e){
    const rect=locator.getBoundingClientRect();
    gsFocus[gsState.medium]={x:bound(150*(e.clientX-rect.left)/rect.width-25),y:bound(150*(e.clientY-rect.top)/rect.height-25)};
    paintFocus();
  }
  locator.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag=e.pointerId;locator.setPointerCapture(drag);moveCrop(e);
  };
  locator.onpointermove=e=>{if(drag===e.pointerId)moveCrop(e)};
  locator.onlostpointercapture=()=>{if(drag!==null){drag=null;updateAddress()}};
  locator.onclick=e=>{if(e.detail===0){gsFocus[gsState.medium]={...gsFocusDefaults[gsState.medium]};paintFocus();updateAddress()}};
  locator.onkeydown=e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    const point=gsFocus[gsState.medium],step=e.shiftKey?5:1;
    point.x=bound(point.x+step*delta[0]);point.y=bound(point.y+step*delta[1]);paintFocus();updateAddress();
  };
  cut.oninput=()=>{gsState.cut=Number(cut.value);paintCut()};
  lab.querySelectorAll('[data-gs-medium]').forEach(b=>b.onclick=()=>{
    stop();previewCamera=null;gsState.medium=b.dataset.gsMedium;sync();updateAddress();
  });
  lab.querySelectorAll('[data-gs-camera]').forEach(b=>{
    b.onpointerenter=e=>{if(e.pointerType==='mouse'){previewCamera=b.dataset.gsCamera;paintPlates()}};
    b.onpointerleave=()=>{if(previewCamera){previewCamera=null;paintPlates()}};
    b.onclick=()=>{gsState.camera=b.dataset.gsCamera;previewCamera=null;paintPlates();updateAddress()};
  });
  if(layer)layer.onchange=()=>{gsState[gsState.medium]=layer.value;paintPlates();updateAddress()};
  slider.oninput=()=>{stop();gsState.frame=Number(slider.value)-1048;paintFrame()};
  play.onclick=()=>{
    if(playback!==null){stop();updateAddress();return}
    const start=performance.now(), first=gsState.frame;
    function tick(now) {
      const next=(first+Math.floor(Math.max(0,now-start)*24/1000))%gsFrameCount;
      if(next!==gsState.frame){gsState.frame=next;paintFrame()}
      playback=requestAnimationFrame(tick);
    }
    playback=requestAnimationFrame(tick);playLabel();
  };
  const visibility=()=>{if(document.hidden&&playback!==null){stop();updateAddress()}};
  const share=find('[data-share-gs]');
  const disposeShare=share&&wireViewCopy(lab,share,'gs-compare',()=>{
    stop();previewCamera=null;if(gsState.medium!=='kernel')paintPlates();
  });
  document.addEventListener('visibilitychange',visibility);
  const observer=compact?new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&playback!==null){stop();updateAddress()}}):null;
  observer?.observe(lab);
  sync();
  return ()=>{stop();disposeShare?.();observer?.disconnect();document.removeEventListener('visibilitychange',visibility)};
}

function wireGaussianBrush(kernel, drawBoth) {
  const pad=document.createElement('button'), clear=kernel.querySelector('[data-gs-clear]');
  pad.type='button';
  pad.setAttribute('aria-describedby','gs-brush-help');
  kernel.querySelector('.point-plate canvas').setAttribute('aria-label',t('二维粒子位置','2D particle positions'));
  kernel.querySelector('.point-plate').append(pad);
  let raf=0, pointer=null;
  function sync() {
    const point=gsState.cluster;
    pad.toggleAttribute('data-placed',Boolean(point));
    clear.disabled=!point;
    pad.setAttribute('aria-label',t('放置或移动粒子簇','Place or move particle cluster')+(point?` · x ${point.x}%, y ${point.y}%`:''));
    if(point){
      pad.style.setProperty('--cluster-x',point.x+'%');
      pad.style.setProperty('--cluster-y',point.y+'%');
    }
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawBoth()});
  }
  const bound=n=>Math.min(100,Math.max(0,Math.round(n)));
  function move(x,y) {
    gsState.cluster={x:bound(x),y:bound(y)};sync();
  }
  function placeAt(event) {
    const rect=pad.getBoundingClientRect();
    move(100*(event.clientX-rect.left)/rect.width,100*(event.clientY-rect.top)/rect.height);
  }
  pad.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer=e.pointerId;pad.setPointerCapture(pointer);placeAt(e);
  };
  pad.onpointermove=e=>{if(e.pointerId===pointer)placeAt(e)};
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===pointer){pointer=null;updateAddress()}
  };
  pad.onclick=e=>{if(e.detail===0&&!gsState.cluster){move(50,50);updateAddress()}};
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  pad.onkeydown=e=>{
    const step=directions[e.key];if(!step)return;
    e.preventDefault();
    const point=gsState.cluster||{x:50,y:50}, distance=e.shiftKey?5:1;
    move(point.x+step[0]*distance,point.y+step[1]*distance);updateAddress();
  };
  clear.onclick=()=>{gsState.cluster=null;sync();updateAddress();pad.focus({preventScroll:true})};
  sync();
  return ()=>cancelAnimationFrame(raf);
}

;
'use strict';

const fxState={shot:'water',pass:'mesh',frame:0};
const homeFxShot='f1160-shot2';
const homeFxFrame=51;

function shot2BreakdownURL(){
  const url=new URL(routes('fx'),routeURL);
  if(siteBuild)url.pathname=new URL('projects/shot2-'+lang+'.html',siteBase).pathname;
  url.searchParams.set('shot',homeFxShot);
  url.searchParams.set('pass','final');
  url.searchParams.set('shotFrame',String(homeFxFrame));
  url.hash='breakdown';
  return url.href;
}

function fxShots(){
  return [
    {id:'f1160-shot2',title:t('SHOT2 · 抬头','SHOT2 · Looking up'),project:'F1160',ratio:1920/818,start:1,count:101,fps:24,
      context:t('前景的机器人移开后，后方角色抬起头。把时间轴拖到抬头的中段，切换成片和白模，对照眼窝的轮廓与金属表面的反光。','As the foreground robot moves away, the figure behind it lifts its head. Scrub to the middle of the movement and switch passes to compare the eye socket’s silhouette with the reflections on the metal.'),
      credit:t('Scout Liao · 个人毕业短片《F1160》，负责全流程制作。','Scout Liao · F1160, a graduation film. Responsible for all aspects of production.'),
      passes:[
        ['final',t('成片','Final render'),t('留意脸部的磨损、反光和背景，它们怎样勾出头部转动的弧线。','Follow the worn metal, highlights and background as the head turns.')],
        ['clay',t('白模','Clay render'),t('沿着眼窝和下颌观察模型轮廓。长按对照按钮查看成片，松开回到白模。','Trace the eye socket and jawline. Hold the comparison button to see the final render at this frame.')]
      ]},
    {id:'f1160-shot5',title:t('SHOT5 · 肩甲与磨损','SHOT5 · Weathered armor'),project:'F1160',ratio:1920/818,start:1,count:66,fps:24,
      context:t('拖到第 33 帧，看画面左侧的肩甲。白模能看清几块面板怎样叠在一起，成片里红漆磨损的位置则勾出了面板边缘。','Scrub to frame 33 and look at the shoulder on the left of the image. The clay render shows how the plates overlap. In the final render, worn red paint picks out their edges.'),
      credit:t('Scout Liao · 个人毕业短片《F1160》，负责全流程制作。','Scout Liao · F1160, a graduation film. Responsible for all aspects of production.'),
      passes:[
        ['final',t('成片','Final render'),t('从红色肩甲沿外缘看向前臂，观察漆面的划痕和露出的金属。','Follow the outer edge of the red shoulder plate toward the forearm. Look for scratches in the paint and patches of exposed metal.')],
        ['clay',t('白模','Clay render'),t('观察肩甲的轮廓和层间阴影。长按对照按钮查看同一帧的成片，松开回到白模。','Look at the shoulder silhouette and the shadows between the plates. Hold to compare the final render at this frame, then release to return to clay.')]
      ]},
    {id:'explosion',title:'Explosion',project:'Houdini Pyro',start:1130,entryFrame:1199,count:89,fps:24,
      context:t('第 1140 帧，火光贴近地面。拖到第 1160 帧，看火球怎样向上翻卷。第 1199 帧，火光照亮了前景的尘土和两侧岩面。','At frame 1140 the fire sits close to the ground. Scrub to frame 1160 to see it roll upward. By frame 1199 the glow catches the dust in the foreground and the rock faces on both sides.'),
      credit:t('《Explosion》｜Scout Liao 个人项目。负责 Houdini Pyro 模拟，在 Solaris 中使用 Karma 渲染。场景素材来自 Quixel。','Explosion — a personal project by Scout Liao. Pyro simulation in Houdini, rendered with Karma in Solaris. Environment assets by Quixel.'),
      source:'https://www.scoutl.com/raylux-1',
      moments:[[1140,t('起火','Ignition')],[1160,t('扩张','Expansion')],[1199,t('火球与尘土','Fireball and dust')]],
      passes:[['final',t('成片','Final render'),'']]},
    {id:'free-guy-rbd',title:t('《失控玩家》镜头复现','Free Guy shot recreation'),project:'Houdini RBD',paired:true,ratio:2560/544,start:1,entryFrame:30,count:59,fps:24,
      context:t('从第 30 帧拖到第 45 帧，看红车逐渐露出。以车头或前轮为准，对照碎片越过它的时刻，再看尘雾遮住了多少车身。','Scrub from frame 30 to 45 as the red car emerges. Pick the nose or the front wheel and compare when fragments cross it and how much of the body the dust obscures.'),
      credit:t('《失控玩家》个人镜头复现练习。Scout Liao 独立完成复现中的背景清理、场景建模、相机投影与 Houdini 刚体模拟。','Personal shot recreation study based on Free Guy. Scout Liao independently completed the background cleanup, environment modeling, camera projection and Houdini rigid-body simulation for the recreation.'),
      source:'https://www.scoutl.com/raylux-2-1',
      passes:[
        ['pair',t('左右并排','Side by side'),t('两幅画面共用原片的 59 帧。暂停后可以单看一侧，再切回并排看同一帧。','Both panels share the original 59-frame timeline. Pause to inspect either side, then return to the pair at the same frame.')],
        ['left',t('左幅','Left panel'),t('沿红车的车门看尘雾边缘。按住对照按钮可暂时看回两幅画面。','Trace the edge of the dust along the car door. Hold the comparison button to see both panels together.')],
        ['right',t('右幅','Right panel'),t('看红车前轮下方亮色碎片的位置。按住对照按钮可暂时看回两幅画面。','Look beneath the front wheel for the light-colored debris. Hold the comparison button to see both panels together.')]
      ]},
    {id:'water',title:t('浪尖反光','Crest reflections'),project:'OceanBox',camera:'048',start:1048,count:48,fps:24,
      context:t('固定机位下对齐三种水面表示。沿时间轴找到一处亮斑，再切换制作层，看反光的边界如何变化。','Three water representations share a fixed camera. Find a bright patch on the timeline, then switch passes to inspect its edge.'),
      credit:t('团队水体研究 · Houdini / Unreal Engine','Team water study · Houdini / Unreal Engine'),
      passes:[
        ['mesh',t('网格渲染','Mesh render'),t('以场景光照下的水面网格为参照，留意浪尖上连续移动的亮斑。','The mesh is lit by the scene. Follow the moving highlights along the crest.')],
        ['gs',t('高斯表示','Gaussian splats'),t('每个源帧使用独立的高斯模型。暂停在浪尖，观察细小反光的宽度。','Each source frame uses its own splat model. Pause on a crest and inspect the width of the smaller highlights.')],
        ['png',t('相机贴片','Billboard'),t('从机位 048 渲染的透明贴片保留了源画面中的光照。','The transparent billboard was rendered for camera 048 and carries the source lighting.')]
      ]},
    {id:'smoke',title:t('烟羽边缘','Plume edges'),project:t('体积烟雾','Volume study'),camera:'029',start:1,count:1,
      context:t('同一份烟雾几何，在相同的机位和裁切下分别查看原色与调色。观察变化最明显的薄烟边缘。','Inspect the same smoke geometry with original and graded colour at a fixed camera and crop. Look for the difference in the thinnest edges.'),
      credit:t('团队烟雾研究 · Unreal Engine','Team smoke study · Unreal Engine'),
      passes:[
        ['graded',t('调色画面','Graded render'),t('固定的 RGB 调色改变了烟羽的明暗。留意右侧薄烟与黑底的交界。','A fixed RGB grade changes the brightness of the plume. Inspect the thin right edge against black.')],
        ['raw',t('原色高斯','Original splats'),t('这是同一静态样本调色前的外观。颗粒的位置与机位均相同。','This is the same static sample before grading, with identical splat positions and camera.')]
      ]}
  ];
}

let cgPlayback;

function cgReelURL(time=0){
  const url=new URL(routes('cg'),routeURL);
  if(Number.isFinite(time)&&time>0)url.searchParams.set('t',String(Math.round(time*1000)/1000));
  url.hash='cg-reel';
  return url.href;
}

function portfolioReels(selected=page==='cg'?'cg-reel':null){
  const cgMedia=siteBuild?siteAsset('cg-reel/'):'../../public/cg-reel/';
  const reels=[
    {id:'fx-reel',title:'FX Demo Reel',video:'1137568030',original:'studio-1',credit:'Scout Liao · 1:52'},
    {id:'cg-reel',title:'CG Generalist Demo Reel',video:'1137570774',original:'studio-2',credit:'Scout Liao · 2022–2025 · 2:24'}
  ];
  const standalone=page==='cg';
  return reels.filter(reel=>!selected||reel.id===selected).map(reel=>{
    const isCG=reel.id==='cg-reel';
    const heading=standalone?'h1':'h2';
    return `<section class="reel-case" id="${reel.id}" aria-labelledby="${reel.id}-title">
    <header><p class="artist-role">${reel.credit}</p><${heading} id="${reel.id}-title" lang="en">${reel.title}</${heading}></header>
    ${standalone
      ? `<video data-cg-reel controls playsinline preload="none" width="1280" height="720" aria-labelledby="cg-reel-title" poster="${cgMedia}cover.webp" src="${cgMedia}reel.mp4"></video>`
      : isCG ? `<a class="reel-poster" data-fixed-view href="${cgReelURL()}" aria-label="${t('播放 CG 综合作品集','Play CG Generalist Demo Reel')}"><img src="${cgMedia}cover.webp" alt="" loading="lazy" width="1280" height="720"><span>▶  ${t('播放作品集','Play reel')}</span></a>`
      : `<iframe loading="lazy" title="${t('Scout Liao 的特效作品集','FX Demo Reel by Scout Liao')} · 1:52" src="https://player.vimeo.com/video/${reel.video}?autopause=1&amp;playsinline=1&amp;dnt=1" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`}
    ${standalone?`<div class="view-share"><button type="button" data-cg-copy>${t('复制当前时间的链接','Copy link to this time')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('当前时间的分享链接','Link to this time')}"></div>`:''}
    <nav class="case-path-links" aria-label="${reel.title}">
      ${isCG?`<a class="case-next" href="${routes('commercial')}">${t('接着看 OnePlus Pad 镜头','View OnePlus Pad shots')} →</a>`:''}
      <a href="https://vimeo.com/${reel.video}" target="_blank" rel="noopener">${t('在 Vimeo 观看','Watch on Vimeo')} ↗</a>
      <a href="https://www.scoutl.com/${reel.original}" target="_blank" rel="noopener">${t('旧站 Reel 页','Original reel page')} ↗</a>
      <a data-fixed-shot href="${routes('fx')}&amp;shot=f1160-shot2&amp;pass=final&amp;shotFrame=51#breakdown">F1160 · SHOT2 →</a>
      ${isCG?`<a href="${routes('procedural')}">Sci-Fi Gun →</a><a href="${routes('kia')}">KIA →</a>`:
        `<a data-fixed-shot href="${routes('fx')}&amp;shot=explosion#breakdown">Explosion →</a><a href="${routes('commercial')}">OnePlus Pad →</a>`}
      <a href="${routes('cv')}">CV →</a></nav></section>`;
  }).join('');
}

function projectShots(){
  const shots=fxShots();
  if(page==='f1160')return shots.filter(shot=>shot.project==='F1160');
  if(page==='rbd')return shots.filter(shot=>shot.id==='free-guy-rbd');
  return shots;
}

function fullFilm(name,file,poster,original,id='full-film'){
  return `<figure class="full-film" id="${id}" data-full-film><figcaption><strong>${name}</strong><a href="${original}" target="_blank" rel="noopener">${t('原项目','Original project')} ↗</a></figcaption>
    <video controls playsinline preload="metadata" src="${archiveAsset(file)}" poster="${archiveAsset(poster)}" aria-label="${name}"></video></figure>`;
}
const filmPlayback=new Map();
function wireFullFilms(){
  const players=[...root.querySelectorAll('[data-full-film] video')];
  if(!players.length)return ()=>{};
  function pauseOtherFilms(event){
    if(event.target.tagName!=='VIDEO')return;
    for(const video of players){
      if(video!==event.target&&!video.paused)video.pause();
    }
    if(players.includes(event.target)){
      root.querySelectorAll('video').forEach(video=>{if(video!==event.target&&!video.paused)video.pause()});
    }
  }
  root.addEventListener('play',pauseOtherFilms,true);
  for(const video of players){
    const prior=filmPlayback.get(video.src);
    if(!prior)continue;
    video.currentTime=prior.time;
    video.playbackRate=prior.rate;
    if(prior.playing)video.play().catch(()=>{});
  }
  return ()=>{
    root.removeEventListener('play',pauseOtherFilms,true);
    for(const video of players){
      filmPlayback.set(video.src,{time:video.currentTime,rate:video.playbackRate,playing:!video.paused&&!video.ended});
      video.pause();
    }
  };
}
function archiveFilmCase(){
  const film=page==='f1160';
  const title=film?'F1160':t('《失控玩家》镜头复现','Free Guy shot recreation');
  const copy=film?t('我独立完成了这部 3 分 14 秒的毕业短片。两个机器人在雪地相遇。下面选了抬头和肩甲两个镜头，可以逐帧比较模型轮廓、磨损和金属反光。','I made this 3:14 graduation film independently. Two robots meet in the snow. In the two shots below, compare the model silhouettes with the weathering and reflections in the finished film.'):t('我用 Houdini 重做了红车冲出碎墙的镜头，从清理背景、重建场景与相机投影，到刚体碎裂模拟。两幅画面共用 59 帧，可以停在同一帧分别检查车头、碎片和尘雾。','For this personal study I recreated the shot of a red car breaking through a wall, from background cleanup and environment modeling to camera projection and Houdini rigid-body simulation. Both panels share a 59-frame timeline so you can compare the debris around the car.');
  return `<a class="back-wall" href="${routes('home')}#archive">← ${t('返回往期作品','Back to portfolio archive')}</a>
    <header class="case-head ocean-head"><p class="artist-role">Scout Liao · ${film?t('个人毕业短片','Solo graduation film'):'Houdini RBD'}</p><h1>${title}</h1><p>${copy}</p></header>
    ${film?fullFilm(t('F1160 · 完整短片','F1160 · Full film'),'films/f1160.mp4','fx/f1160-cover.webp','https://www.scoutl.com/zynth'):fullFilm(t('完整练习 · 双幅同步','Full study · synchronized comparison'),'fx/free-guy-rbd.mp4','fx/free-guy-rbd-cover.webp','https://www.scoutl.com/raylux-2-1')}
    ${fxDesk(projectShots())}${film?'':studyReader(t('场景是怎样搭起来的','Building the shot'),[[t('清理底片','Clean plate'),t('从一帧照片中移走人物和已有特效，只保留建筑。','I painted out people and effects in a single frame to isolate the building.')],[t('环境建模','Environment model'),t('用简化几何还原建筑，让投影贴图承担表面细节。','I blocked out the building with simple geometry and used projected textures for surface detail.')],[t('相机投影','Camera projection'),t('展开模型 UV，从选定的相机投射清理后的图像。拖上方时间轴，观察汽车撞出后露出的立面。','I unwrapped the model and projected the clean plate from the shot camera. Scrub the timeline above to see the facade revealed by the impact.')]])}`;
}

function fxCase(){
  const reelFirst=routeURL.hash==='#fx-reel';
  return `<header class="case-head ocean-head fx-head"><h1>${t('FX 作品集','FX Portfolio')}${inkDot}</h1>
    <p>${t('逐帧看《F1160》的成片与白模、《Explosion》的火球扩张和《失控玩家》的刚体复现。镜头目录也收录了团队研究中的水体与烟雾。','Compare the final and clay renders of F1160, follow the fireball in Explosion, or inspect my Free Guy rigid-body recreation. The shot list also includes water and smoke from our team studies.')}</p></header>
    ${reelFirst?portfolioReels('fx-reel'):''}${fxDesk(fxShots())}${portfolioReels(reelFirst?'cg-reel':null)}`;
}

function fxDesk(shots){
  return `<div class="fx-desk" id="breakdown" data-fx-desk>
      <aside class="fx-index"><h2>${t('镜头目录','Shot list')}</h2>
        <div class="fx-picks" role="group" aria-label="${t('选择镜头','Select a shot')}">${shots.map(s=>`<button type="button" data-fx-shot="${s.id}">
          <img src="${fxMedia(s.id+'-thumb.webp')}" alt="" width="160" height="90">
          <span><small>${s.project}</small><strong>${s.title}</strong></span></button>`).join('')}</div>
      </aside>
      <section class="fx-shot" aria-labelledby="fx-title"><header class="fx-shot-head"><h2 id="fx-title" data-fx-title></h2><span data-fx-spec></span></header>
        <div class="fx-viewer" style="view-transition-name:project-reel">
          <div class="fx-screen" role="img" data-fx-screen><div class="fx-film" data-fx-film></div><span class="fx-corner" data-fx-corner></span></div>
          <div class="fx-transport">
            <button type="button" data-fx-play></button>
            <button type="button" data-fx-step="-1" aria-label="${t('上一帧','Previous frame')}">‹</button>
            <input data-fx-frame type="range" min="0" step="1" aria-label="${t('镜头帧','Shot frame')}">
            <button type="button" data-fx-step="1" aria-label="${t('下一帧','Next frame')}">›</button>
            <output data-fx-readout></output><button type="button" data-fx-expand>${t('放大','Expand')}</button>
          </div>
          <div class="fx-passbar"><h3 id="fx-views-heading"></h3><div class="fx-passes" data-fx-passes role="group" aria-labelledby="fx-views-heading"></div><button type="button" data-fx-hold></button></div>
          <div class="fx-passbar" data-fx-moments hidden><h3 id="fx-moments-heading">${t('关键帧','Key frames')}</h3><div class="fx-passes" data-fx-moment-list role="group" aria-labelledby="fx-moments-heading"></div></div>
          <p class="fx-pass-note" data-fx-pass-note aria-live="polite"></p>
        </div>
        <section class="fx-notes"><div><h3>${t('镜头笔记','Shot notes')}</h3><p data-fx-note></p></div>
          <aside><h3>${t('制作来源','Credits')}</h3><p data-fx-credit></p>
            <a data-fx-cv href="${routes('cv')}" hidden>${t('查看 CV','View CV')} <span aria-hidden="true">→</span></a>
            <a data-fx-source target="_blank" rel="noopener" hidden>${t('看旧站制作过程','See the original breakdown')} ↗</a></aside></section>
      </section>
    </div>`;
}

const padState={selected:0,players:[],playing:false,param:'padClip',cuts:['1','2'],anchor:'pad-shots'};
const kiaState={selected:0,players:[],playing:false,param:'cut',cuts:['city','forest'],anchor:'kia-shots'};
function kiaFrameTime(player){
  if(player.seeking||player.readyState<2)return player.currentTime;
  // Read the displayed image: while playing, it can be one frame ahead of the audio clock.
  if(typeof VideoFrame==='function'){
    try{
      const frame=new VideoFrame(player);
      const seconds=frame.timestamp/1e6;
      frame.close();
      return seconds;
    }catch{/* The decoder may not have an image ready yet. */}
  }
  // Older browsers expose only the audio clock. Match the visible image against nearby
  // frames from the approved 25 fps MP4 (8 × 4 nearest-neighbour luminance samples each).
  const reference=document.getElementById('kia-frame-samples')?.dataset[kiaState.cuts[kiaState.selected]];
  if(!reference)return player.currentTime;
  const samples=atob(reference),canvas=document.createElement('canvas');
  canvas.width=8;canvas.height=4;
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(player,0,0,8,4);
  const rgba=ctx.getImageData(0,0,8,4).data;
  const clockFrame=Math.round(player.currentTime*25);
  let best=clockFrame,minError=Infinity;
  for(let i=Math.max(0,clockFrame-3);i<=Math.min(samples.length/32-1,clockFrame+3);i++){
    let error=0;
    for(let j=0;j<32;j++){
      const p=j*4,gray=(rgba[p]+2*rgba[p+1]+rgba[p+2])>>2;
      error+=Math.abs(gray-samples.charCodeAt(i*32+j));
    }
    if(error<minError||(error===minError&&Math.abs(i-clockFrame)<Math.abs(best-clockFrame))){minError=error;best=i}
  }
  return best/25;
}
function excerptShotURL(state){
  const url=new URL(routes(page),routeURL);
  const player=state.players[state.selected];
  const time=state===kiaState?kiaFrameTime(player):Math.round(player.currentTime*1000)/1000;
  url.searchParams.set(state.param,state.cuts[state.selected]);
  url.searchParams.set('t',String(time));
  url.hash=state.anchor;
  return url.href;
}
function excerptShareControl(){
  return `<div class="view-share"><button type="button" data-${page==='kia'?'kia':'pad'}-share>${t('复制镜头与当前时间','Copy shot at current time')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('镜头分享链接','Shot sharing link')}"></div>`;
}
function padCase(){
  const labels=[t('机身边缘与刻字','Chassis edge and engraving'),t('笔尖与屏幕反射','Stylus and screen reflection')];
  const notes=[t('机身沿画面转动时，看掠过金属边缘的高光如何带出刻字。三维制作使用 Cinema 4D，合成使用 After Effects。','Follow the highlight along the metal edge as the engraving comes into view. The 3D work was done in Cinema 4D and composited in After Effects.'),t('观察笔尖落向屏幕时的倒影，以及接触位置的亮线。此段使用 Octane 渲染。','Watch the reflection as the stylus approaches the screen and the bright line at the contact point. This excerpt was rendered in Octane.')];
  const file=n=>(siteBuild?siteAsset('oneplus-pad/'):'../../public/oneplus-pad/')+'clip-'+n;
  return `<article class="pad-case" data-pad-case><header class="case-head ocean-head"><p class="artist-role">The Mill · 2023</p><h1>OnePlus Pad</h1>
    <p>${t('Scout Liao · The Mill 动态设计团队。所示两段镜头负责灯光、动画与合成。','Scout Liao · Motion design team at The Mill. Lighting, animation and compositing on the two excerpts shown here.')}</p></header>
    ${fullFilm(t('OnePlus Pad · 完整广告','OnePlus Pad · Campaign film'),'films/oneplus-pad.mp4','oneplus-pad/clip-1.webp','https://www.scoutl.com/raylux-1-1')}
    <div class="pad-layout"><div id="pad-shots"><div class="pad-choices" role="group" aria-label="${t('选择镜头','Select an excerpt')}">${labels.map((label,i)=>`<button type="button" data-pad-select="${i}" aria-pressed="${i===padState.selected}">${label}</button>`).join('')}</div>
    ${labels.map((label,i)=>`<figure data-pad-clip="${i}" ${i===padState.selected?'':'hidden'}><video playsinline controls preload="none" width="1920" height="1080" aria-label="${label}" poster="${file(i+1)}.webp" src="${file(i+1)}.mp4"></video><figcaption>${notes[i]}</figcaption></figure>`).join('')}
    ${excerptShareControl()}</div>
    <aside><h2>${t('制作署名','Production credits')}</h2><dl><dt>${t('客户','Client')}</dt><dd>OnePlus</dd><dt>${t('导演 / 动态设计指导','Director / Motion lead')}</dt><dd>Neo Chu</dd><dt>${t('所示镜头','Featured excerpts')}</dt><dd>Scout Liao</dd></dl>
    <a href="https://www.scoutl.com/raylux-1-1" target="_blank" rel="noopener">${t('旧站镜头与职责','Original shot notes')} ↗</a><a href="https://www.behance.net/gallery/163374871/OnePlus-Pad" target="_blank" rel="noopener">${t('全片与团队署名','Campaign and full credits')} ↗</a></aside></div>
    <nav class="case-path-links"><a class="case-next" href="${routes('kia')}">${t('接着看 KIA 城市篇与森林篇','Watch KIA City and Forest')} →</a><a data-fixed-shot href="${routes('fx')}#fx-reel">FX Demo Reel →</a><a href="${routes('cv')}">CV →</a></nav></article>`;
}
function kiaCase(){
  const media=siteBuild?siteAsset('kia/'):'../../public/kia/';
  const clips=[
    {id:'city',label:t('城市篇','City'),note:t('车身驶过蓝色路面反光，背景的楼宇灯带随镜头向后掠过。','Blue light runs beneath the car as the lit buildings slide past in the background.')},
    {id:'forest',label:t('森林篇','Forest'),note:t('从隧道切入林间，车灯在树干之间短暂显现。','The cut moves from the tunnel into the woods, where the headlights appear between passing tree trunks.')}
  ];
  return `<article class="kia-case"><header class="case-head ocean-head"><p class="artist-role">${t('商业广告','Commercial')}</p>
    <h1>KIA</h1><p>${t('一辆白色 SUV，从城市夜景驶入林间。','A white SUV, seen against city lights and through the trees.')}</p></header>
    <section class="campaign-films" id="full-film" aria-label="${t('完整广告','Campaign films')}">
      ${fullFilm(t('城市篇 · 完整广告','City · Campaign film'),'films/kia-city.mp4','kia/city.webp','https://www.scoutl.com/raylux-1-1-1','city-film')}
      ${fullFilm(t('森林篇 · 完整广告','Forest · Campaign film'),'films/kia-forest.mp4','kia/forest.webp','https://www.scoutl.com/raylux-1-1-1','forest-film')}
    </section>
    <div class="pad-layout kia-layout" id="kia-shots">
      <div class="kia-chooser"><h2 id="kia-select-title">${t('选择镜头','Select an excerpt')}</h2><div class="pad-choices kia-choices" role="group" aria-labelledby="kia-select-title">
        ${clips.map((clip,i)=>`<button type="button" aria-pressed="${kiaState.selected===i}" aria-controls="kia-${clip.id}"><img src="${media+clip.id}.webp" width="112" height="60" alt=""><span>${clip.label}</span></button>`).join('')}
      </div></div>
      <div class="kia-screen">${clips.map((clip,i)=>`<figure id="kia-${clip.id}" ${kiaState.selected===i?'':'hidden'}><video controls playsinline preload="none" width="1920" height="1024" aria-label="KIA · ${clip.label}" poster="${media+clip.id}.webp" src="${media+clip.id}.mp4"></video><figcaption><strong>${clip.label}</strong> · ${clip.note}</figcaption></figure>`).join('')}${excerptShareControl()}</div>
      <aside><h2>${t('制作署名','Production credits')}</h2><p>${t('Scout Liao 负责所示镜头的贴图、灯光、动画与特效合成。城市篇使用 Cinema 4D 制作三维画面，在 After Effects 中合成。森林篇使用 Octane 渲染。','Scout Liao handled texturing, lighting, animation and FX compositing for the shots shown. The city excerpt was created in Cinema 4D and composited in After Effects. The forest excerpt was rendered with Octane.')}</p>
        <a href="https://www.scoutl.com/raylux-1-1-1" target="_blank" rel="noopener">${t('旧站镜头与职责','Original shot notes')} ↗</a></aside>
    </div><nav class="case-path-links"><a class="case-next" href="${routes('cv')}">${t('查看个人履历（CV）','View CV')} →</a><a data-fixed-shot href="${cgReelURL()}">CG Generalist Demo Reel →</a><a href="${routes('commercial')}">OnePlus Pad →</a></nav></article>`;
}

function wireExcerptCase(article,state){
  const buttons=[...article.querySelectorAll('.pad-choices button')],figures=[...article.querySelectorAll('.pad-layout figure')];
  const share=article.querySelector('.view-share button');
  figures.forEach((fig,i)=>{
    const placeholder=fig.querySelector('video');
    // Reuse the native player and its buffered frames when rendering translated captions.
    const video=state.players[i]??placeholder;
    if(video!==placeholder){
      video.setAttribute('aria-label',placeholder.getAttribute('aria-label'));
      placeholder.replaceWith(video);
    }else if(i===state.selected&&query.has('t')){
      const seconds=Number(query.get('t'));
      if(Number.isFinite(seconds)&&seconds>=0){
        video.preload='auto';
        video.currentTime=seconds;
        video.addEventListener('loadedmetadata',()=>{video.currentTime=Math.min(seconds,video.duration)},{once:true});
      }
    }
    state.players[i]=video;
    video.onpause=video.onseeked=()=>{if(i===state.selected)updateAddress()};
  });
  if(state.playing)state.players[state.selected].play().catch(()=>{});
  const releaseCopy=wireViewCopy(article,share,state.anchor);
  buttons.forEach((button,index)=>button.onclick=()=>{
    if(index===state.selected)return;
    state.players[state.selected].pause();state.selected=index;
    figures.forEach((fig,i)=>{fig.hidden=i!==index;buttons[i].setAttribute('aria-pressed',String(i===index))});
    updateAddress();
  });
  return ()=>{
    releaseCopy();
    const current=state.players[state.selected];
    state.playing=!current.paused&&!current.ended;
    for(const video of state.players){video.onpause=video.onseeked=null;video.pause()}
  };
}

// A blob keeps short clips seekable even on a host without byte-range support.
function attachFxClip(media,src){
  const request=new AbortController();
  let clipURL='';
  async function load(){
    if(location.protocol==='file:'){media.src=src;return}
    try{
      const response=await fetch(src,{signal:request.signal});
      if(!response.ok)throw new Error('Clip unavailable');
      const blob=await response.blob();
      if(request.signal.aborted)return;
      clipURL=URL.createObjectURL(blob);media.src=clipURL;
    }catch(error){if(!request.signal.aborted)media.src=src}
  }
  load();
  return ()=>{
    request.abort();media.pause();media.removeAttribute('src');media.load();
    if(clipURL)URL.revokeObjectURL(clipURL);
  };
}

// Frame offsets refer to the approved 13-second excerpt, starting at source time 00:26.
const modelClip={start:26,fps:24,count:312,cover:54,comparison:72};
const modelState={frame:modelClip.cover,view:'full'};
function modelTime(frame){
  return '00:'+(modelClip.start+frame/modelClip.fps).toFixed(2);
}
function modelCase(){
  const base=siteBuild?siteAsset('sci-fi-gun/'):'../../public/sci-fi-gun/';
  const marks=[[0,t('灰白模型','Clay model')],[modelClip.cover,t('最终材质','Final look')],[modelClip.comparison,t('HDA 参数对照','HDA comparison')],[120,t('轮廓变化','Silhouette change')]];
  const views=[['full',t('全画面','Full frame')],['model',t('模型局部','Model detail')],['panel',t('参数局部','Parameter detail')]];
  return `<article class="model-case"><header class="case-head ocean-head"><p class="artist-role">${t('程序化建模','Procedural modeling')} · Houdini HDA</p><h1>Sci-Fi Gun</h1>
    <p>${t('拖动时间轴看材质显现。到 00:29，左边是模型，右边是同一帧的 HDA 参数。','Scrub to see the materials appear. From 00:29, the model is on the left and its HDA controls are on the right.')}</p></header>
    ${fullFilm(t('完整建模演示','Full modeling film'),'films/hda-model.mp4','sci-fi-gun/cover.jpg','https://vimeo.com/951901327')}
    <div class="pad-layout model-layout" id="hda-comparison"><section class="model-player" aria-label="${t('程序化建模演示','Procedural modeling demo')}">
      <div class="model-toolbar"><div role="group" class="model-views" aria-label="${t('查看区域','Viewing area')}">${views.map(([view,label])=>`<button type="button" data-view="${view}">${label}</button>`).join('')}</div><span>24 fps</span></div>
      <div class="model-screen"><video playsinline preload="auto" width="1980" height="1080" poster="${base}cover.jpg" data-src="${base}excerpt.mp4" aria-label="${t('Houdini 模型与参数演示原片','Original Houdini model and parameter demonstration')}"></video></div>
      <div class="fx-viewer"><div class="fx-transport model-transport"><button type="button" data-play disabled>${t('播放','Play')}</button>
        <button type="button" data-step="-1" aria-label="${t('上一帧','Previous frame')}">‹</button>
        <input type="range" min="0" max="${modelClip.count-1}" step="1" value="${modelState.frame}" aria-label="${t('原片时间轴','Source timeline')}">
        <button type="button" data-step="1" aria-label="${t('下一帧','Next frame')}">›</button><output></output></div></div>
      <p class="model-error" role="status" hidden>${t('视频未能载入。','The excerpt could not be loaded.')} <a href="https://vimeo.com/951901327#t=26s">${t('打开原片','Open original film')} ↗</a></p></section>
      <aside><h2>${t('镜头索引','Shot index')}</h2><nav class="model-marks" aria-label="${t('跳至原片时间','Jump to source time')}">${marks.map(([frame,label])=>`<button type="button" data-mark="${frame}"><time>${modelTime(frame)}</time>${label}</button>`).join('')}</nav>
        <h2>${t('制作署名','Production credits')}</h2><p>${t('《程序化建模 · Sci-Fi Gun》｜Scout Liao 个人项目。在 Houdini 中创建程序化建模工具（HDA），完成模型的贴图与材质外观开发，并使用 Arnold 渲染。','Procedural Modeling: Sci-Fi Gun — a personal project by Scout Liao. Created the procedural modeling tool as a Houdini Digital Asset (HDA), textured the model, developed its look, and rendered it in Arnold.')}</p>
        <a href="https://www.scoutl.com/raylux" target="_blank" rel="noopener">${t('旧站项目页','Original project page')} ↗</a><a href="https://vimeo.com/951901327#t=26s" target="_blank" rel="noopener">${t('Vimeo 原片','Full film on Vimeo')} ↗</a></aside></div>
    <nav class="case-path-links"><a href="${routes('cv')}">${t('查看个人履历（CV）','View CV')} →</a><a href="${routes('tools')}">Ocean Parameter Lab →</a><a data-fixed-shot href="${cgReelURL()}">CG Generalist Demo Reel →</a><a href="${routes('projects')}">${t('项目目录','Project index')} →</a></nav></article>`;
}
function wireModelCase(article){
  const screen=article.querySelector('.model-screen'),video=screen.querySelector('video');
  const slider=article.querySelector('input'),readout=article.querySelector('output'),play=article.querySelector('[data-play]');
  const steps=[...article.querySelectorAll('[data-step]')],marks=[...article.querySelectorAll('[data-mark]')],views=[...article.querySelectorAll('[data-view]')];
  let animation=0;
  function draw(){
    const frame=modelState.frame,stamp=modelTime(frame),compare=frame>=modelClip.comparison;
    if(!compare)modelState.view='full';
    slider.value=frame;slider.setAttribute('aria-valuetext',stamp);readout.value=stamp;
    steps[0].disabled=frame===0;steps[1].disabled=frame===modelClip.count-1;
    for(const mark of marks)mark.setAttribute('aria-current',String(Number(mark.dataset.mark)===frame));
    for(const button of views){
      button.disabled=button.dataset.view!=='full'&&!compare;
      button.setAttribute('aria-pressed',String(button.dataset.view===modelState.view));
    }
    screen.dataset.crop=modelState.view;
  }
  function seek(frame){
    video.pause();
    modelState.frame=Math.max(0,Math.min(frame,modelClip.count-1));
    if(video.readyState>=1)video.currentTime=(modelState.frame+.25)/modelClip.fps;
    draw();
  }
  function track(){
    if(video.paused)return;
    const frame=Math.min(modelClip.count-1,Math.floor(video.currentTime*modelClip.fps));
    if(frame!==modelState.frame){modelState.frame=frame;draw()}
    animation=requestAnimationFrame(track);
  }
  function label(){play.textContent=video.paused?t('播放','Play'):t('暂停','Pause')}
  video.onloadedmetadata=()=>{seek(modelState.frame);play.disabled=false};
  video.onplay=()=>{cancelAnimationFrame(animation);label();track()};
  video.onpause=()=>{cancelAnimationFrame(animation);label()};
  video.onended=()=>{modelState.frame=modelClip.count-1;draw();updateAddress()};
  video.onerror=()=>{play.disabled=true;article.querySelector('.model-error').hidden=false};
  play.onclick=async()=>{
    if(!video.paused){video.pause();updateAddress();return}
    if(modelState.frame===modelClip.count-1)seek(0);
    try{await video.play()}catch(error){if(error.name!=='AbortError')article.querySelector('.model-error').hidden=false}
  };
  slider.oninput=()=>seek(Number(slider.value));
  for(const button of steps)button.onclick=()=>{seek(modelState.frame+Number(button.dataset.step));updateAddress()};
  for(const button of marks)button.onclick=()=>{seek(Number(button.dataset.mark));updateAddress()};
  for(const button of views)button.onclick=()=>{modelState.view=button.dataset.view;seek(modelState.frame);updateAddress()};
  draw();
  const detach=attachFxClip(video,video.dataset.src);
  return ()=>{cancelAnimationFrame(animation);video.onloadedmetadata=video.onplay=video.onpause=video.onended=video.onerror=null;detach()};
}

function fxPreview(shot){
  const poster=fxMedia(shot.id+'-frame51.webp');
  const showcase=page==='home'&&layout==='folio';
  const clip=showcase?`<div class="film-loop" data-loop-screen>
    <video muted playsinline loop preload="none" poster="${fxMedia('f1160-home-loop.webp')}" src="${fxMedia('f1160-home-loop.mp4')}" aria-label="${t('F1160 三个成片镜头','Three finished shots from F1160')}"></video>
    <span class="film-loop-shot" aria-live="off">SHOT2</span>
    <button type="button" class="film-loop-play">${t('播放','Play')}</button></div>`:'';
  const modes=showcase?`<div class="film-card-modes" role="group" aria-label="${t('预览方式','Preview mode')}"><button type="button" data-film-mode="loop">${t('三镜头连播','Three-shot loop')}</button><button type="button" data-film-mode="breakdown">${t('SHOT2 同帧对照','SHOT2 comparison')}</button></div>`:'';
  return `<div class="mini-demo" data-mini="reel"><div class="film-card-view" data-tile-interactive>${clip}<div class="shot-stage" data-tile-interactive ${showcase?'hidden':''} style="--cut:${miniState.reel}%;--shot-still:url('${poster}')">
    <canvas data-render="final" aria-hidden="true"></canvas><canvas data-render="clay" aria-hidden="true"></canvas>
    <span class="shot-pass clay">${t('白模','Clay')}</span><span class="shot-pass final">${t('成片','Final')}</span><span class="split-mark" aria-hidden="true"></span>
    <input class="split-input" type="range" min="0" max="100" value="${miniState.reel}" aria-label="${t('白模画面占比','Clay render share')}">
    <video hidden muted playsinline preload="none"></video><span class="shot-status" role="status"></span></div>${modes}</div>
    <label class="mini-slider shot-timeline"><span>${t('帧','Frame')}</span><input type="range" min="${shot.start}" max="${shot.start+shot.count-1}" value="${shot.start+fxState.frame}" step="1" aria-label="${t('SHOT2 时间轴','SHOT2 timeline')}"><output></output></label></div>`;
}

function fxMedia(name){return siteBuild?siteAsset('fx/'+name):'../../public/fx/'+name}

let filmPreviewMode,filmLoopTime=0,filmLoopPaused=false;
function wireFilmLoop(el,stage){
  const screen=el.querySelector('[data-loop-screen]');
  if(!screen)return ()=>{};
  const player=screen.querySelector('video'),play=screen.querySelector('button'),shot=screen.querySelector('.film-loop-shot');
  const timeline=el.querySelector('.shot-timeline'),modes=el.querySelectorAll('[data-film-mode]');
  // Existing links to a particular SHOT2 frame open its comparison.
  filmPreviewMode??=routeURL.hash==='#fx-shot2'&&query.has('shotFrame')?'breakdown':'loop';
  let visible=false,disposed=false;
  player.muted=true;
  if(filmLoopTime>0)player.currentTime=filmLoopTime;
  function label(){
    play.textContent=player.paused?t('播放','Play'):t('暂停','Pause');
  }
  function updateShot(){
    const frame=Math.floor(player.currentTime*24);
    shot.textContent=frame<101?'SHOT2':frame<203?'SHOT4':'SHOT5';
  }
  function syncPlayback(){
    if(disposed||!visible||document.hidden||filmLoopPaused||screen.hidden){player.pause();return}
    player.play().catch(label);
  }
  function show(mode){
    filmPreviewMode=mode;
    screen.hidden=mode!=='loop';
    stage.hidden=timeline.hidden=!screen.hidden;
    for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.filmMode===mode));
    syncPlayback();
  }
  for(const b of modes)b.onclick=()=>show(b.dataset.filmMode);
  play.onclick=()=>{filmLoopPaused=!player.paused;syncPlayback()};
  player.onplay=player.onpause=label;
  player.ontimeupdate=updateShot;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncPlayback()});
  observer.observe(el.querySelector('.film-card-view'));
  document.addEventListener('visibilitychange',syncPlayback);
  show(filmPreviewMode);updateShot();label();
  return ()=>{
    disposed=true;observer.disconnect();document.removeEventListener('visibilitychange',syncPlayback);
    filmLoopTime=player.currentTime;player.pause();
  };
}

function wireFxPreview(el){
  const shot=fxShots().find(s=>s.id===homeFxShot);
  const stage=el.querySelector('.shot-stage'),video=stage.querySelector('video'),range=el.querySelector('.shot-timeline input');
  const divider=stage.querySelector('.split-input'), planes=stage.querySelectorAll('canvas');
  const links=el.closest('article').querySelectorAll('a[href]');
  const status=el.querySelector('.shot-status');
  let detach=null;
  function seek(){
    if(video.readyState>=1)video.currentTime=(fxState.frame+.25)/shot.fps;
  }
  function draw(){
    const frame=shot.start+fxState.frame;
    range.value=frame;
    range.setAttribute('aria-valuetext',t('第 '+frame+' 帧','Frame '+frame));
    el.querySelector('output').textContent=frame+' / '+shot.count;
    links.forEach(a=>a.href=visitURL(a.href));
  }
  function paintPasses(){
    const width=video.videoWidth,height=video.videoHeight/shot.passes.length;
    if(!width||!height||video.seeking)return;
    planes.forEach((canvas,i)=>{
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      canvas.getContext('2d').drawImage(video,0,i*height,width,height,0,0,width,height);
    });
    status.textContent='';
  }
  function showFrame(){
    if(!detach&&shot.start+fxState.frame!==homeFxFrame){
      status.textContent=t('正在载入镜头…','Loading shot…');
      video.onloadedmetadata=seek;
      video.onseeked=paintPasses;
      video.onerror=()=>{
        status.textContent=t('载入失败，拖动时间轴重试。','Clip unavailable. Scrub again to retry.');
        detach?.();detach=null;
      };
      detach=attachFxClip(video,fxMedia(shot.id+'.mp4'));
    }else if(!detach){
      status.textContent='';
    }
    seek();draw();
  }
  range.oninput=()=>{fxState.frame=Number(range.value)-shot.start;showFrame()};
  function setDivider(){
    miniState.reel=Number(divider.value);
    stage.style.setProperty('--cut',miniState.reel+'%');
    divider.setAttribute('aria-valuetext',miniState.reel+'% '+t('白模','clay'));
    fxState.pass=miniState.reel>50?'clay':'final';draw();
  }
  divider.oninput=setDivider;
  setDivider();
  showFrame();
  const stopLoop=wireFilmLoop(el,stage);
  return ()=>{stopLoop();video.onloadedmetadata=video.onseeked=video.onerror=null;detach?.()};
}

function wireCGReel(section){
  const cgVideo=section.querySelector('[data-cg-reel]');
  const requested=Number(query.get('t'));
  const time=cgPlayback?.time??(Number.isFinite(requested)&&requested>0?requested:0);
  if(cgPlayback){
    cgVideo.muted=cgPlayback.muted;
    cgVideo.volume=cgPlayback.volume;
  }
  if(time>0){cgVideo.preload='auto';cgVideo.currentTime=time}
  if(cgPlayback?cgPlayback.playing:time===0){
    cgVideo.play().catch(error=>{
      if(error.name==='NotAllowedError'&&cgVideo.isConnected){
        cgVideo.muted=true;
        cgVideo.play().catch(()=>{}); // Native controls remain available if autoplay is disabled.
      }
    });
  }
  cgVideo.onseeked=cgVideo.onpause=updateAddress;
  const releaseCopy=wireViewCopy(section,section.querySelector('[data-cg-copy]'),'cg-reel');
  return ()=>{
    releaseCopy();
    cgVideo.onseeked=cgVideo.onpause=null;
    cgPlayback={time:cgVideo.currentTime,playing:!cgVideo.paused&&!cgVideo.ended,muted:cgVideo.muted,volume:cgVideo.volume};
    cgVideo.pause();
  };
}

function wireFxCase(desk){
  const shots=projectShots(),find=s=>desk.querySelector(s);
  const film=find('[data-fx-film]'),viewer=find('.fx-viewer'),screen=find('[data-fx-screen]');
  const range=find('[data-fx-frame]'),play=find('[data-fx-play]'),expand=find('[data-fx-expand]');
  const hold=find('[data-fx-hold]');
  const prev=find('[data-fx-step="-1"]'),next=find('[data-fx-step="1"]');
  let shot,video,animation=0,expanded=false,detach=null;
  function drawFrame(){
    range.value=fxState.frame;
    const stamp=t('帧 ','Frame ')+(shot.start+fxState.frame);
    find('[data-fx-readout]').textContent=shot.count===1?t('静帧','Still'):stamp;
    range.setAttribute('aria-valuetext',stamp);
    prev.disabled=fxState.frame===0;next.disabled=fxState.frame===shot.count-1;
    for(const button of momentList.children){
      button.setAttribute('aria-current',String(Number(button.dataset.frame)===shot.start+fxState.frame));
    }
  }
  function playLabel(){
    const playing=Boolean(video&&!video.paused);
    play.textContent=playing?'Ⅱ '+t('暂停','Pause'):'▶ '+t('播放','Play');
    play.setAttribute('aria-pressed',String(playing));
  }
  function trackFrame(){
    if(!video||video.paused)return;
    const index=Math.min(shot.count-1,Math.floor(video.currentTime*shot.fps));
    if(fxState.frame!==index){fxState.frame=index;drawFrame()}
    animation=requestAnimationFrame(trackFrame);
  }
  function seek(frame){
    video?.pause();fxState.frame=frame;
    if(video&&video.readyState>=1)video.currentTime=(frame+.25)/shot.fps;
    drawFrame();
  }
  function showPass(holding=false){
    const selected=shot.passes.findIndex(p=>p[0]===fxState.pass);
    const index=holding?0:selected, pass=shot.passes[index];
    const singlePanel=shot.paired&&pass[0]!=='pair';
    const ratio=(shot.ratio||16/9)/(singlePanel?2:1);
    viewer.style.setProperty('--fx-aspect',ratio);
    viewer.style.setProperty('--fx-ratio',ratio);
    film.dataset.panel=singlePanel?pass[0]:'';
    film.style.setProperty('--fx-offset',(shot.paired?0:-100*index/shot.passes.length)+'%');
    find('[data-fx-corner]').textContent=pass[1];
    find('[data-fx-corner]').hidden=shot.paired&&!singlePanel;
    screen.setAttribute('aria-label',shot.title+' · '+pass[1]);
    find('[data-fx-pass-note]').textContent=pass[2];
    find('[data-fx-pass-note]').hidden=!pass[2];
    hold.disabled=selected===0;hold.setAttribute('aria-pressed',String(holding));
    hold.textContent=shot.paired?t('按住看双幅','Hold to see both'):t('按住看','Hold for ')+shot.passes[0][1];
    desk.querySelectorAll('[data-fx-pass]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fxPass===pass[0])));
  }
  function detachVideo(){
    cancelAnimationFrame(animation);
    if(video){
      video.onloadedmetadata=video.onplay=video.onpause=video.onerror=null;
      detach?.();detach=null;video=null;
    }
  }
  function selectShot(){
    detachVideo();
    shot=shots.find(s=>s.id===fxState.shot);
    const moving=shot.count>1;
    desk.querySelectorAll('[data-fx-shot]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fxShot===shot.id)));
    find('[data-fx-title]').textContent=shot.title;
    const shotInfo=shot.camera?t('机位 ','CAM ')+shot.camera:shot.count+t(' 帧',' frames');
    find('[data-fx-spec]').textContent=shot.project+' · '+shotInfo+(moving?' · '+shot.fps+' fps':'');
    find('#fx-views-heading').textContent=shot.paired?t('对照视图','Comparison views'):t('制作层','Breakdown passes');
    find('[data-fx-note]').textContent=shot.context;find('[data-fx-credit]').textContent=shot.credit;
    find('[data-fx-cv]').hidden=shot.project!=='F1160';
    const source=find('[data-fx-source]');
    source.hidden=!shot.source;
    if(shot.source)source.href=shot.source;else source.removeAttribute('href');
    for(const control of [play,prev,next,range])control.hidden=!moving;
    range.max=shot.count-1;
    const stem=fxMedia(shot.id);
    const media=document.createElement(moving?'video':'img');
    film.style.setProperty('--fx-rows',shot.paired?1:shot.passes.length);
    film.replaceChildren(media);
    if(moving){
      video=media;video.muted=true;video.playsInline=true;video.loop=true;
      video.poster=stem+'-passes.webp';video.preload='auto';
      play.disabled=true;
      video.onloadedmetadata=()=>{play.disabled=false;if(fxState.frame)seek(fxState.frame)};
      video.onplay=()=>{cancelAnimationFrame(animation);trackFrame();playLabel()};
      video.onpause=()=>{cancelAnimationFrame(animation);playLabel()};
      video.onerror=()=>{find('[data-fx-readout]').textContent=t('录像载入失败','Clip unavailable')};
      detach=attachFxClip(video,stem+'.mp4');
    }else{media.src=stem+'-passes.webp';media.alt=''}
    find('[data-fx-passes]').closest('.fx-passbar').hidden=shot.passes.length<2;
    find('[data-fx-passes]').innerHTML=shot.passes.map(([key,label])=>`<button type="button" data-fx-pass="${key}">${label}</button>`).join('');
    find('[data-fx-moments]').hidden=!shot.moments;
    momentList.innerHTML=(shot.moments||[]).map(([frame,label])=>`<button type="button" data-frame="${frame}">F${frame} · ${label}</button>`).join('');
    drawFrame();playLabel();showPass();
  }
  desk.querySelectorAll('[data-fx-shot]').forEach(b=>b.onclick=()=>{
    if(b.dataset.fxShot===fxState.shot)return;
    const selected=shots.find(s=>s.id===b.dataset.fxShot);
    fxState.shot=selected.id;fxState.pass=selected.passes[0][0];fxState.frame=(selected.entryFrame??selected.start)-selected.start;
    selectShot();updateAddress();
  });
  find('[data-fx-passes]').onclick=e=>{
    const b=e.target.closest('[data-fx-pass]');if(!b)return;
    fxState.pass=b.dataset.fxPass;showPass();updateAddress();
  };
  hold.onpointerdown=e=>{if(e.isPrimary&&e.button===0){hold.setPointerCapture(e.pointerId);showPass(true)}};
  hold.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)showPass(true)}};
  hold.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();showPass()}};
  hold.onlostpointercapture=hold.onblur=()=>{if(hold.getAttribute('aria-pressed')==='true')showPass()};
  play.onclick=async()=>{
    if(!video)return;
    if(!video.paused){video.pause();updateAddress();return}
    try{await video.play()}catch(error){if(error.name!=='AbortError')find('[data-fx-readout]').textContent=t('录像无法播放','Playback unavailable')}
  };
  range.oninput=()=>seek(Number(range.value));
  const momentList=find('[data-fx-moment-list]');
  momentList.onclick=event=>{
    const button=event.target.closest('[data-frame]');
    if(button){seek(Number(button.dataset.frame)-shot.start);updateAddress()}
  };
  for(const b of [prev,next])b.onclick=()=>{seek(Math.max(0,Math.min(shot.count-1,fxState.frame+Number(b.dataset.fxStep))));updateAddress()};
  const dialog=document.createElement('dialog');dialog.className='fx-lightbox';dialog.setAttribute('aria-labelledby','fx-dialog-title');
  dialog.innerHTML='<h2 id="fx-dialog-title" class="visually-hidden">'+t('放大镜头拆解','Expanded shot breakdown')+'</h2>';
  desk.append(dialog);
  function toggleExpanded(open){
    const wasPlaying=Boolean(video&&!video.paused);
    if(open){dialog.showModal();dialog.append(viewer)}
    else{find('.fx-notes').before(viewer);dialog.close()}
    expanded=open;expand.textContent=open?t('收起','Collapse'):t('放大','Expand');expand.setAttribute('aria-expanded',String(open));
    if(wasPlaying)video.play().catch(()=>{});
    expand.focus({preventScroll:true});
  }
  expand.setAttribute('aria-expanded','false');expand.onclick=()=>toggleExpanded(!expanded);
  dialog.oncancel=e=>{e.preventDefault();toggleExpanded(false)};
  const visibility=()=>{if(document.hidden&&video&&!video.paused){video.pause();updateAddress()}};
  document.addEventListener('visibilitychange',visibility);
  selectShot();
  return ()=>{
    detachVideo();document.removeEventListener('visibilitychange',visibility);if(dialog.open)dialog.close();
  };
}

;
'use strict';

let cvFocus='all';
let cvExpanded=new Set(['aim']);

function cvPage(){
  const linkedIn='https://www.linkedin.com/in/scout-liao-6b464a243/';
  const groups=[
    {id:'film',label:t('影视与商业项目','Film and commercial work'),items:[
      ['aim',t('潮·跃','Aim High'),'2024 · Xinhua',t('视觉特效指导。影片获第七届 AIPS 体育媒体奖视频纪录片第三名。','Visual Effects Supervisor. The film placed third in Video Documentary at the seventh AIPS Sport Media Awards.'),t('跟随六名运动员走向巴黎奥运会。','The documentary follows six athletes on the road to Paris 2024.'),[[t('影片','Film'),'https://aipsawards.com/submission-video?id=112241'],[t('获奖记录','Award record'),'https://aipsawards.com/single-news?id=20457']]],
      ['tokyo',t('追光：东京之路','Chasing the Light: Tokyo 2021'),'2021 · Xinhua',t('参与后期制作。影片获第 32 届中国新闻奖新闻纪录片三等奖。','Post-production contributor. The film received Third Prize for News Documentary at the 32nd China News Awards.'),t('记录七名中国运动员备战东京奥运会的经历。','Seven Chinese athletes prepare for the Tokyo Olympics.'),[[t('影片','Film'),'https://www.xinhuanet.com/video/2021-08/10/c_1211326004.htm'],[t('获奖记录','Award record'),'https://www.xinhuanet.com/2022-11/08/c_1129112419.htm']]],
      ['hero',t('凸变英雄X · 动态片名','To Be Hero X · Title animation'),'2025 · Bilibili',t('为动画剧集制作动画。','Created animation for the series.'),t('从完整动态设计作品进入片名的逐拍拆解。','Watch the motion design film and inspect the title a beat at a time.'),[[t('看动画','Watch animation'),routes('motion')]]],
      ['light','Lightseeker Project','2023 · Bilibili',t('为发布活动制作动态图形与三维动画。','Produced motion graphics and 3D animation for the launch campaign.'),'',[[t('原版简历','Original résumé'),archiveAsset('cv/Xuefan-Liao-two-pages.pdf')]]],
      ['campaigns',t('产品与汽车广告','Product and automotive campaigns'),'The Mill',t('OnePlus Pad 镜头的灯光、动画与合成。KIA 镜头的贴图、灯光、动画与特效合成。','Lighting, animation and compositing for OnePlus Pad shots. Texturing, lighting, animation and FX compositing for KIA shots.'),t('其他客户项目包括 OPPO、华为和巴黎欧莱雅。','Other client work includes OPPO, Huawei and L’Oréal Paris.'),[['OnePlus Pad',routes('commercial')],['KIA',routes('kia')]]]
    ]},
    {id:'research',label:t('图形学研究','Graphics research'),items:[
      ['reconstruction',t('海洋重建与预测','Ocean reconstruction and forecasting'),'Texas A&M',t('负责合成数据与几何评估，开发 OceanScope 对照参考水面和重建结果。','Lead synthetic data generation and geometric evaluation. Develop OceanScope to compare reconstructed and reference surfaces.'),t('从 36 个视角渲染 10 组海洋序列，在同一帧检查波峰、剖面与预测误差。','Rendered ten wave sequences from 36 views. Inspect crests, profiles and forecast errors.'),[[t('研究演示','Study'),routes('research',edition,'reconstruction')],['OceanScope',routes('ocean')]]],
      ['inverse',t('海洋与牛奶参数反演','Ocean and milk parameter inference'),'Houdini',t('开发 Ocean Parameter Lab，从参考视频估计参数并在 Houdini 中回放。','Develop Ocean Parameter Lab to infer settings from reference video and replay them in Houdini.'),t('比较五组海况，测试合成牛奶倾倒轨迹。正在设计艺术家手动调参与 AI 辅助调参的用户研究。','Compare five sea states and test synthetic milk-pour trajectories. Designed an artist study of manual and AI-assisted tuning.'),[[t('研究演示','Study'),routes('research',edition,'inverse')],['Ocean Parameter Lab',routes('tools')]]],
      ['gaussian',t('烟雾与水体的高斯表示','Gaussian representations of smoke and water'),'Unreal Engine',t('在团队项目中制作水体和烟雾模拟数据，比较实时渲染效果。','Generated water and smoke simulation data for the team and compared real-time renders.'),t('用对齐的 Unreal 回放对照网格、高斯与贴片，并检查烟雾的颜色和轮廓。','Use matched Unreal replays to compare mesh, Gaussian and billboard representations and inspect plume color and silhouette.'),[[t('研究与 Unreal 回放','Study and Unreal replay'),routes('research',edition,'gaussian')]]]
    ]}
  ];
  const skills=[
    [t('特效制作','FX production'),t('Houdini / VEX、刚体破碎、爆炸、程序化建模与 Unreal Engine。','Houdini / VEX, rigid-body destruction, explosions, procedural modeling and Unreal Engine.')],
    [t('图形研究','Graphics research'),t('多视角重建、高度场剖面、波谱分析与高斯表示。','Multi-view reconstruction, height-field profiles, wave spectra and Gaussian representations.')],
    [t('动态图形与合成','Motion & compositing'),t('Maya、Blender、Cinema 4D、Nuke 和 After Effects。','Maya, Blender, Cinema 4D, Nuke and After Effects.')]
  ];
  const education=[
    [t('得克萨斯 A&M 大学','Texas A&amp;M University'),t('可视化理学硕士 · 预计 2027.05','MS, Visualization · expected May 2027')],
    ['Think Tank Training Centre',t('影视 Houdini 文凭 · 2024.02–2025.06','Houdini for Film diploma · Feb 2024–Jun 2025')],
    [t('中国传媒大学','Communication University of China'),t('数字媒体艺术学士 · 2018.09–2022.06','Bachelor of Digital Media Art · Sep 2018–Jun 2022')]
  ];
  const experience=[
    [t('得克萨斯 A&M 大学','Texas A&amp;M University'),t('科研传播研究生助理','Graduate Assistant · Research Communications'),'2025.08–',t('就职于研究部门的科研传播团队。','Division of Research, Research Communications.')],
    [t('腾讯','Tencent'),t('多媒体设计实习生','Multimedia Design Intern'),t('2026 夏','Summer 2026'),t('为内部 AI 平台研究设计方案，制作产品推广素材。','Researched design options and created promotional materials for an in-house AI platform.')],
    ['The Mill',t('动态图形设计师 · 上海','Motion Graphic Designer · Shanghai'),'2022.08–2023.08',
      t('在动态设计团队中，负责 OnePlus Pad 案例所示两段镜头的灯光、动画与合成。为巴黎欧莱雅广告制作动态模拟、灯光、动画和渲染。','As part of the motion design team, handled lighting, animation and compositing on the two featured OnePlus Pad shots. Worked on dynamics, lighting, animation and rendering for L’Oréal Paris.')],
    [t('新华社','Xinhua News Agency'),t('后期制作实习生 · 北京','Post-production intern · Beijing'),'2021.07–2021.08',
      t('在体育部制作动画、海报及后期内容，参与东京奥运纪录片《Chasing the Light: Tokyo 2021》。','Created animation, posters and post-production materials for the sports desk and contributed to the documentary Chasing the Light: Tokyo 2021.')]
  ];
  const labels={all:t('全部','All'),film:t('影视','Film'),research:t('研究','Research')};
  const pdf='cv/ALSc001-CV-'+lang+'.pdf';
  const pdfHref=siteBuild?siteAsset(pdf):'../../public/'+pdf;
  document.title='Scout Liao · '+t('个人履历','Curriculum Vitae');
  return `<article class="cv-sheet" data-cv-sheet>
    <header class="cv-head"><div><p class="cv-kicker">${t('个人履历','Curriculum vitae')} / Xuefan Liao</p><h1>Scout Liao${inkDot}</h1>
      <p class="cv-role">${t('VFX 艺术家 · 可视化硕士研究生','VFX Artist · MS student in Visualization')}</p>
      <p class="cv-bio">${t('我从广告的动态图形与灯光制作走向 Houdini 特效和图形学研究，现在用交互工具研究海面重建和体积烟雾。','My work spans motion design and lighting for commercials, Houdini effects and graphics research. I build interactive tools to study ocean reconstruction and volumetric smoke.')}</p>
      <p class="cv-contact"><a href="mailto:${studioEmail}">${studioEmail}</a> · <a href="${portfolioArchive}">scoutl.com</a> · <a href="${linkedIn}">LinkedIn</a></p>
      <nav class="cv-highlights" aria-label="${t('代表作品','Portfolio highlights')}">
        <a data-fixed-view href="${cgReelURL()}">CG Demo Reel <small>2:24</small></a>
        <a data-fixed-view href="${routes('commercial')}">OnePlus Pad <small>${t('两段镜头','Two shots')}</small></a>
        <a data-fixed-view href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">Sci-Fi Gun <small>HDA · 00:29</small></a>
      </nav>
    </div><div class="cv-actions"><a class="cv-pdf" href="${pdfHref}" download="ALSc001-CV-${lang}.pdf">${t('下载中文 PDF','Download English PDF')} ↓</a>
      <button type="button" data-print>${t('打印 / 保存 PDF','Print / Save PDF')}</button>
      <details class="cv-file-list"><summary>${t('其他简历版本','Other résumé versions')}</summary>
        <a href="${archiveAsset('cv/Xuefan-Liao-one-page.pdf')}" download>${t('作者原版 · 英文一页','Author’s original · one page')} ↓</a>
        <a href="${archiveAsset('cv/Xuefan-Liao-two-pages.pdf')}" download>${t('详细原版 · 英文两页','Extended original · two pages')} ↓</a>
        <a href="${archiveAsset('cv/Xuefan-Liao-archive.pdf')}" download>${t('旧版简历 · 英文','Earlier résumé · English')} ↓</a></details></div>
      <p class="cv-print-links"><a href="https://alsc001.github.io/${lang==='en'?'en.html':''}?lang=${lang}">alsc001.github.io</a> · <a href="${linkedIn}">LinkedIn</a></p>
    </header>
    <div class="cv-columns"><aside class="cv-skills"><h2>${t('教育背景','Education')}</h2>
      <dl>${education.map(([school,degree])=>`<div><dt>${school}</dt><dd>${degree}</dd></div>`).join('')}</dl>
      <h2>${t('专业方向','Practice')}</h2><dl>${skills.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></aside>
    <div class="cv-main"><section class="cv-experience"><h2>${t('工作经历','Experience')}</h2>
      ${experience.map(([employer,role,dates,work])=>`<div class="cv-position"><h3>${employer}</h3><p class="cv-position-role">${role} · ${dates}</p><p>${work}</p></div>`).join('')}
    </section><section class="cv-work" id="cv-work" aria-labelledby="cv-work-title"><h2 id="cv-work-title">${t('项目经历','Selected work')}</h2>
      <div class="cv-filter" role="group" aria-label="${t('按方向筛选项目','Filter projects by discipline')}">${Object.entries(labels).map(([key,label])=>`<button type="button" data-cv-filter="${key}" aria-pressed="${cvFocus===key}">${label}</button>`).join('')}</div>
      ${groups.map(group=>`<section class="cv-project-group" data-cv-section="${group.id}"><h3>${group.label}</h3><div class="cv-entries">${group.items.map(([id,title,kind,description,detail,links])=>`<details class="cv-entry" data-cv-id="${id}" data-cv-group="${group.id}" ${cvExpanded.has(id)?'open':''}>
        <summary><span class="cv-entry-kind">${kind}</span><strong>${title}</strong><span class="cv-summary">${description}</span></summary>
        <div class="cv-detail">${detail?`<p>${detail}</p>`:''}${links.map(([label,href])=>`<a href="${href}">${label} →</a>`).join(' ')}</div></details>`).join('')}</div></section>`).join('')}<span class="visually-hidden" data-cv-status role="status"></span>
    </section></div></div></article>`;
}

function wireCV(sheet){
  const entries=[...sheet.querySelectorAll('.cv-entry')],buttons=[...sheet.querySelectorAll('[data-cv-filter]')];
  let printState=null;
  function filter(){
    let count=0;
    for(const row of entries){
      row.hidden=cvFocus!=='all'&&row.dataset.cvGroup!==cvFocus;
      if(!row.hidden)count++;
    }
    sheet.querySelectorAll('[data-cv-section]').forEach(section=>{section.hidden=cvFocus!=='all'&&section.dataset.cvSection!==cvFocus});
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cvFilter===cvFocus)));
    sheet.querySelector('[data-cv-status]').textContent=t('显示 '+count+' 项','Showing '+count+' projects');
  }
  buttons.forEach(b=>b.onclick=()=>{cvFocus=b.dataset.cvFilter;filter();updateAddress()});
  filter();
  function beforePrint(){
    if(printState)return;
    sheet.querySelectorAll('[data-cv-section]').forEach(section=>section.hidden=false);
    printState=entries.map(e=>[e.hidden,e.open]);
    entries.forEach(e=>{e.hidden=false;e.open=true});
  }
  function afterPrint(){
    if(!printState)return;
    entries.forEach((e,i)=>{[e.hidden,e.open]=printState[i]});
    printState=null;filter();
  }
  window.addEventListener('beforeprint',beforePrint);window.addEventListener('afterprint',afterPrint);
  return ()=>{
    afterPrint();cvExpanded=new Set(entries.filter(e=>e.open).map(e=>e.dataset.cvId));
    window.removeEventListener('beforeprint',beforePrint);window.removeEventListener('afterprint',afterPrint);
  };
}

;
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
    ocean:t('在海面上左右移动以预览时间，拖动下方时间轴可锁定一帧。切到公开采样可对比参考与重建。','Move across the surface to preview time. Scrub the timeline to hold a frame. Switch to samples to compare reference and reconstruction.'),
    houdini:t('选择 P05 的候选 1 和候选 3，比较风向与频谱误差。','Compare P05 candidates 1 and 3 to inspect the wind angle and spectral error.'),
    reel:t('拖动 SHOT2 时间轴，切换成片与白模；进入详情可以接着看这一帧。','Scrub SHOT2 and switch passes. Open the breakdown to continue at this frame.'),
    reconstruction:t('拖动分隔线，对照第 1049 帧的参考和重建。','Move the divider to compare reference and reconstruction at frame 1049.'),
    inverse:t('指向或点选数据点，或用方向键比较五组回放评分。','Point to a sample, tap it, or use the arrow keys to compare five replay scores.'),
    gaussian:t('调整二维高斯核宽度，观察同一组粒子从点变成连续密度。','Change the 2D Gaussian kernel width to see a fixed set of points blend into a continuous density.')
  })[id];
}
function miniDemo(id,plate=false){
  const n=miniState[id];
  if(id==='reel')return fxPreview(fxShots().find(s=>s.id===homeFxShot));
  if(id==='reconstruction')return reconstructionPreview();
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
    }else if(id==='reconstruction'){
      clean.push(wireReconstructionPreview(el));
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
  }
  if((page==='home'||(page==='research'&&study==='reconstruction'))&&gentleCameras.some(c=>c[0]===query.get('inputCamera')))paperState.camera=query.get('inputCamera');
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
  folioMeasured=query.get('mode')==='samples'||((page==='ocean'||page==='home')&&!oceanModeChosen&&!query.has('time'));
  state.index=bounded('frame',0,8,state.index);state.time=bounded('time',0,300,0)/10;
  state.candidate=bounded('candidate',1,5,1)-1;state.layer=query.get('layer')==='b'?'heightB':'heightA';
  const inversePage=page==='research'&&study==='inverse';
  if((page==='tools'||page==='labOcean')||inversePage||page==='home')p05Pair.difference=query.get('p05Map')==='delta';
  if(page==='home'){
    miniState.houdini=bounded('p05Wipe',0,100,50);
    inverseCardState.index=bounded('waveIndex',0,95,48);
    inverseCardState.difference=query.get('waveView')==='delta';
    archiveFrames.f1160=bounded('filmFrame',1,101,51);
    archiveFrames.rbd=bounded('rbdFrame',1,59,30);
    archiveCuts.f1160=bounded('filmCut',0,100,50);
    archiveCuts.rbd=bounded('rbdCut',0,100,50);
  }
  if(siteBuild && (page==='home'||page==='labOcean')){
    sweepState.parameter=Math.max(0,sweepParameters.findIndex(p=>p.key===query.get('sweep')));
    sweepState.level=bounded('sweepLevel',0,3,3);
    sweepState.frame=bounded('sweepSample',0,95,48);
  }
  if(page==='home'||page==='tools'||page==='labOcean'){
    p05Pair.other=bounded('versus',1,5,5)-1;
    if(p05Pair.other===state.candidate)p05Pair.other=state.candidate===4?0:4;
    p05Pair.side=query.get('p05Side')==='b'?'b':'a';
  }
  const frame=bounded('p05Frame',1097,1287,1193);
  state.p05Index=frame%2===1?(frame-1097)/2:48;
  const sample=window.oceanSamples.frames.findIndex(f=>f.id===Number(query.get('sample')));
  if(page==='ocean'||page==='home'){
    if(page==='ocean'&&sample>=0)state.index=sample;
    oceanProbe.row=bounded('row',1,window.oceanSamples.height,23)-1;
    oceanProbe.column=bounded('column',1,window.oceanSamples.width,58)-1;
  }
  paperState.frame=sample<0?4:sample;paperState.column=page==='home'?57:bounded('column',1,window.oceanSamples.width,58)-1;
  paperState.mode=['reference','reconstruction','delta','plan'].includes(query.get('map'))?query.get('map'):'split';
  miniState.reconstruction=bounded('split',0,100,50);
  miniState.inverse=bounded('point',0,4,inversePage?2:0);miniState.gaussian=bounded('sigma',1,12,3);
  inverseComparison=bounded('versus',1,5,5)-1;
  inverseProbe.column=bounded('invCol',1,96,31);inverseProbe.row=bounded('invRow',1,48,25);
  const onHome=page==='home';
  gsState.medium=(onHome?['water']:['water','kernel']).includes(query.get('media'))?query.get('media'):'smoke';
  gsState.camera=gsCameras.includes(query.get('cam'))?query.get('cam'):'029';
  gsState.smoke=onHome?'gradePair':['grade','gradePair','png'].includes(query.get('smoke'))?query.get('smoke'):'raw';
  gsState.water=!onHome&&query.get('water')==='png'?'png':'gs';
  gsState.frame=bounded('waterFrame',1048,1095,1048)-1048;
  const views=onHome?['solo','wipe','detail']:['wipe','pair','detail','solo'];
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
  const shots=projectShots(),selected=shots.find(s=>s.id===(page==='home'?homeFxShot:query.get('shot')))||shots[0];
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
  const paperURL=siteBuild?/\/ocean-reconstruction(?:-zh)?\.html$/.test(url.pathname):url.searchParams.get('p')==='research'&&url.searchParams.get('study')==='reconstruction';
  const inverseURL=siteBuild?url.pathname.endsWith('/inverse-waves.html'):url.searchParams.get('p')==='research'&&url.searchParams.get('study')==='inverse';
  const gaussianURL=siteBuild?url.pathname.endsWith('/gaussian-media.html'):url.searchParams.get('p')==='research'&&url.searchParams.get('study')==='gaussian';
  const fxURL=siteBuild?/\/(?:fx-work|shot2-(?:en|zh))\.html$/.test(url.pathname):url.searchParams.get('p')==='fx';
  const cvURL=siteBuild?/\/cv(?:-zh)?\.html$/.test(url.pathname):url.searchParams.get('p')==='cv';
  const homeURL=siteBuild?url.pathname===new URL(routes('home'),location.href).pathname:url.searchParams.get('p')==='home';
  const homePreview=homeURL&&(page==='home'||url.hash==='#fx-shot2')&&fxState.shot===homeFxShot;
  const filmPage=(page==='f1160'||page==='rbd')&&url.pathname===new URL(routes(page),location.href).pathname;
  const fxShot=fxURL||homePreview||filmPage?fxShots().find(s=>s.id===fxState.shot):null;
  const gaussianMode=gsState.medium;
  const gaussianHome=homeURL&&page==='home';
  const keepGaussian=gaussianURL||gaussianHome;
  const onInverse=page==='research'&&study==='inverse';
  const homeArchive=page==='home'&&homeURL,fromWaveCard=page==='home'&&inverseURL;
  let paperCandidate=2;
  if(onInverse||page==='home')paperCandidate=miniState.inverse;
  if(page==='tools'||page==='labOcean')paperCandidate=state.candidate;
  const pluginCandidate=pluginURL&&onInverse?miniState.inverse:state.candidate;
  const otherCandidate=onInverse?inverseComparison:p05Pair.other;
  const pluginOther=otherCandidate!==pluginCandidate?otherCandidate:pluginCandidate===4?0:4;
  const keepSketch=(oceanURL||homeURL)&&(oceanModeChosen||page==='ocean'||state.time>0||(oceanURL&&page==='home'));
  const values={mode:folioMeasured?'samples':keepSketch?'schematic':null,frame:!oceanURL&&state.index!==4?state.index:null,
    cvFocus:cvURL&&cvFocus!=='all'?cvFocus:null,
    shot:fxShot?fxShot.id:null,pass:fxShot?fxState.pass:null,shotFrame:fxShot?fxShot.start+fxState.frame:null,
    fxWipe:(homePreview||(fxURL&&url.searchParams.get('from')==='fx-card'))&&miniState.reel!==50?miniState.reel:null,
    from:fxURL&&(url.searchParams.get('from')==='fx-card'||(page==='fx'&&query.get('from')==='fx-card'))?'fx-card':null,
    media:keepGaussian&&gaussianMode!=='smoke'?gaussianMode:null,cam:keepGaussian&&gsState.camera!=='029'?gsState.camera:null,
    smoke:gaussianURL&&gsState.smoke!=='raw'?gsState.smoke:null,water:gaussianURL&&gsState.water!=='gs'?gsState.water:null,
    waterFrame:keepGaussian&&gsState.frame?1048+gsState.frame:null,
    compare:keepGaussian&&gsState.view!==(gaussianHome?'solo':'wipe')?gsState.view:null,wipe:keepGaussian&&gsState.cut!==50?gsState.cut:null,
    gsX:keepGaussian&&gaussianMode!=='kernel'&&gsState.view==='detail'?gsFocus[gaussianMode].x:null,
    gsY:keepGaussian&&gaussianMode!=='kernel'&&gsState.view==='detail'?gsFocus[gaussianMode].y:null,
    cx:gaussianURL&&gsState.cluster?gsState.cluster.x:null,cy:gaussianURL&&gsState.cluster?gsState.cluster.y:null,
    filmFrame:homeArchive&&archiveFrames.f1160!==51?archiveFrames.f1160:null,rbdFrame:homeArchive&&archiveFrames.rbd!==30?archiveFrames.rbd:null,
    filmCut:homeArchive&&archiveCuts.f1160!==50?archiveCuts.f1160:null,rbdCut:homeArchive&&archiveCuts.rbd!==50?archiveCuts.rbd:null,
    waveIndex:homeArchive&&inverseCardState.index!==48?inverseCardState.index:null,waveView:homeArchive&&inverseCardState.difference?'delta':null,
    p05Frame:fromWaveCard?1097+2*inverseCardState.index:pluginURL||inverseURL||(homeURL&&page==='home'&&state.p05Index!==48)?1097+state.p05Index*2:null,
    p05Wipe:homeURL&&page==='home'&&miniState.houdini!==50?miniState.houdini:null,
    versus:fromWaveCard?(paperCandidate===4?3:5):pluginURL||homeArchive?pluginOther+1:inverseURL?((page==='tools'||page==='labOcean')?p05Pair.other:inverseComparison)+1:null,
    p05Map:(fromWaveCard?inverseCardState.difference:(pluginURL||inverseURL||homeArchive)&&p05Pair.difference)?'delta':null,p05Side:(pluginURL||homeArchive)&&p05Pair.side==='b'?'b':null,
    invCol:inverseURL?inverseProbe.column:null,invRow:inverseURL?inverseProbe.row:null,
    sample:oceanURL&&(folioMeasured||page==='ocean')?window.oceanSamples.frames[state.index].id:(paperURL||(homeURL&&page==='home'))&&paperState.frame!==4?window.oceanSamples.frames[paperState.frame].id:null,
    row:(oceanURL||homeURL)&&oceanProbe.row!==22?oceanProbe.row+1:null,
    column:(oceanURL||homeURL)&&oceanProbe.column!==57?oceanProbe.column+1:paperURL&&paperState.column!==57?paperState.column+1:null,map:(paperURL||(homeURL&&page==='home'))&&paperState.mode!=='split'?paperState.mode:null,
    inputCamera:(paperURL||(homeURL&&page==='home'))&&paperState.camera!=='29'?paperState.camera:null,
    time:state.time?Math.round(state.time*10):null,candidate:pluginURL||pluginCandidate?pluginCandidate+1:null,
    layer:state.layer==='heightB'?'b':null,split:miniState.reconstruction!==50?miniState.reconstruction:null,
    point:inverseURL?paperCandidate:miniState.inverse||null,
    sigma:miniState.gaussian!==3?miniState.gaussian:null,filter:category!=='all'?category:null};
  if(siteBuild && (page==='home'||page==='labOcean')&&(homeURL||pluginURL)){
    values.sweep=sweepState.parameter?sweepParameters[sweepState.parameter].key:null;
    values.sweepLevel=sweepState.level!==3?sweepState.level:null;
    values.sweepSample=sweepState.frame!==48?sweepState.frame:null;
  }
  Object.entries(values).forEach(([k,v])=>{if(v===null)url.searchParams.delete(k);else url.searchParams.set(k,v)});
  if(page==='procedural'&&(url.pathname.endsWith('/sci-fi-gun.html')||url.searchParams.get('p')==='procedural')){
    if(modelState.frame!==modelClip.cover)url.searchParams.set('hdaFrame',modelState.frame);
    if(modelState.view!=='full')url.searchParams.set('view',modelState.view);
  }
  if(siteBuild&&fxURL)url.pathname=new URL(fxShot?.id===homeFxShot?'projects/shot2-'+lang+'.html':'projects/fx-work.html',siteBase).pathname;
  return url.href;
}
function wireFolioNavigation(){
  const save=()=>{if(location.protocol!=='file:')updateAddress()};
  const prepare=e=>{
    const a=e.target.closest('a[href]');
    if(!a||a.getAttribute('href').startsWith('#')||a.origin!==location.origin)return;
    if((siteBuild&&a.search)||a.search.includes('layout=folio')){
      save();
      if(!a.matches('[data-fixed-shot], [data-fixed-view]'))a.href=visitURL(a.href);
      if(e.type==='click'&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&a.closest('#fx-shot2')){
        history.replaceState(history.state,'',location.search+'#fx-shot2');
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
        target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
        return;
      }
    }
    if(e.type==='click'&&e.target.closest('[data-layer],#play')){save();return}
    const tile=e.target.closest('[data-project-tile],[data-profile-link]');
    if(!tile||e.defaultPrevented||e.target.closest(interactiveInTile)||window.getSelection()?.toString())return;
    if(e.type==='click'&&e.button!==0||e.type==='auxclick'&&e.button!==1)return;
    save();const link=tile.querySelector('.tile-link');
    link.href=visitURL(link.href);
    e.preventDefault();
    if(e.button===1||e.ctrlKey||e.shiftKey||e.metaKey)window.open(link.href,'_blank','noopener');
    else link.click();
  }
  function suppressAutoScroll(e){
    if(e.button===1&&e.target.closest('[data-project-tile],[data-profile-link]')&&!e.target.closest(interactiveInTile))e.preventDefault();
  }
  // Capture native link activations too, including keyboard and middle click.
  ['pointerdown','click','auxclick','contextmenu','keydown'].forEach(name=>root.addEventListener(name,prepare,true));
  root.addEventListener('mousedown',suppressAutoScroll);
  root.addEventListener('click',go);root.addEventListener('auxclick',go);
  root.addEventListener('change',save);
  return ()=>{['pointerdown','click','auxclick','contextmenu','keydown'].forEach(name=>root.removeEventListener(name,prepare,true));root.removeEventListener('mousedown',suppressAutoScroll);root.removeEventListener('click',go);root.removeEventListener('auxclick',go);root.removeEventListener('change',save)};
}

;
'use strict';

const root = document.querySelector('#app');
const routeURL = new URL(root.dataset.routeUrl || location.href);
const query = routeURL.searchParams;
if(document.body.dataset.entryShot && !query.has('shot')){
  query.set('shot',document.body.dataset.entryShot);
  if(!query.has('shotFrame'))query.set('shotFrame','51');
}
const siteBuild = document.body.dataset.site === 'portfolio';
const siteBase = new URL(document.body.dataset.base || './', routeURL).href;
const siteAsset = file => (siteBuild ? siteBase : '') + file;
const edition = ['a','b','c'].includes(query.get('v')) ? query.get('v') : 'a';
const layout = siteBuild ? 'folio' : ['lab','cinema','shelf','folio'].includes(query.get('layout')) ? query.get('layout') : (query.get('layout')==='classic'?'':'folio');
const pages = ['home','ocean','tools','fx','research','cv',...(layout==='folio'?['projects','labOcean','labMilk','commercial','kia','procedural','cg','vfx','motion','f1160','rbd']:[])];
const requestedPage = siteBuild ? document.body.dataset.pageId : query.get('p');
let page = pages.includes(requestedPage) ? requestedPage : 'home';
if(siteBuild && (page==='tools'||page==='labOcean') && routeURL.hash==='#p05-replay'){
  const cn=(query.get('lang')||document.body.dataset.entryLanguage)==='zh';
  const next=new URL(cn?'index.html':'en.html',siteBase);
  next.search=routeURL.search;next.hash=routeURL.hash;location.replace(next.href);
}
if(siteBuild && page==='tools'){
  const legacyBranches={'#native-walkthrough':'labOcean','#milk-workflow':'labMilk'};
  const branch=legacyBranches[routeURL.hash];
  if(branch){
    const next=new URL(routeURL);
    const cn=(query.get('lang')||document.body.dataset.entryLanguage)==='zh';
    next.pathname=new URL(siteBase+localizedSharePaths[branch]+(cn?'-zh.html':'.html')).pathname;
    location.replace(next.href);
  }
}
function initialLanguage(){
  if(siteBuild){
    const englishDefault=page==='home'||page==='cg'||localizedSharePaths[document.body.dataset.study||page];
    return portfolioLanguage(query.get('lang'),document.body.dataset.entryLanguage,englishDefault?'en':'zh');
  }
  let saved;
  try{saved=localStorage.getItem('als-design-language')}catch{}
  return (query.get('lang')||saved)==='en'?'en':'zh';
}
let lang=initialLanguage();
const t = (zh,en) => lang === 'zh' ? zh : en;
const names = () => ({
  f1160:'F1160',rbd:t('《失控玩家》镜头复现','Free Guy shot recreation'),
  labOcean:t('海洋','Ocean'),labMilk:t('牛奶','Milk'),home:t('首页','Home'), ocean:'OceanScope', fx:t('特效','FX'), tools:t('工具','Tools'), research:t('研究','Research'), cv:'CV', projects:t('项目目录','Project index'),cg:'CG Generalist Demo Reel',commercial:'OnePlus Pad',kia:'KIA',procedural:'Sci-Fi Gun',vfx:'VFX Artist',motion:t('动态图形','Motion Graphics')
});
const variantName = () => ({
  a:t('原图复刻','Reference layout'),b:t('研究图版','Research plates'),c:t('FX 放映页','FX screening room')
})[edition];
const actualDemo = () => 'https://alsc001.github.io/oceanscope-demo-v2/?lang='+lang;
let category = ['tools','research','fx'].includes(query.get('filter')) ? query.get('filter') : 'all';
const studyIds = ['reconstruction','inverse','gaussian'];
const requestedStudy = siteBuild ? document.body.dataset.study : query.get('study');
let study = studyIds.includes(requestedStudy) ? requestedStudy : studyIds[0];
function routes(p, otherEdition=edition, paper=study) {
  const params=new URLSearchParams({lang});
  if(query.get('paper')==='ivory')params.set('paper','ivory');
  let path='view.html';
  if(siteBuild){
    const id=p==='research'?paper:p;
    const shares=localizedSharePaths[id];
    const topPages={home:lang==='en'?'en.html':'index.html',projects:'projects.html'};
    if(shares)path=siteBase+shares+(lang==='zh'?'-zh.html':'.html');
    else if(p==='ocean'&&lang==='en')path=siteBase+'projects/oceanscope-en.html';
    else path=siteBase+(topPages[p]||'projects/'+projectIds[id]+'.html');
  }else{
    params.set('v',otherEdition);params.set('p',p);
    if(p==='research')params.set('study',paper);
    params.set('layout',layout||'classic');
  }
  if((p==='home'||layout==='folio')&&category!=='all')params.set('filter',category);
  return path+'?'+params;
}
function updateAddress() {
  if(location.protocol!=='file:') {
    if(page==='cg'){
      history.replaceState(history.state,'',cgReelURL(root.querySelector('[data-cg-reel]')?.currentTime));
      return;
    }
    if(page==='commercial'||page==='kia'){
      history.replaceState(history.state,'',excerptShotURL(page==='kia'?kiaState:padState));
      return;
    }
    const url=layout==='folio'?visitURL(routes(page)):new URL(routes(page),location.href).href;
    const target=new URL(url);
    const useSharePath=siteBuild && (['home','fx','ocean'].includes(page)||localizedSharePaths[page==='research'?study:page]);
    history.replaceState(history.state,'',(useSharePath?target.pathname:'')+target.search+location.hash);
  }
}
const records = [
  [1.62896,4.99660,5.09478,12.73,1.005,.206],
  [1.62341,4.97796,6.23260,13.16,1.007,.212],
  [1.63451,5.01523,3.95696,12.31,.999,.200],
  [1.66896,4.99660,5.09478,14.46,1.021,.231],
  [1.62896,5.07660,5.09478,12.38,1.015,.200]
];
const state = {time:0,index:4,layer:'heightA',candidate:0,p05Index:48,playing:false,shot:0};
let release = () => {};
function header() {
  if(layout==='folio')return folioHeader();
  const role=t('FX 艺术家 · 图形学研究者','FX Artist &amp; Graphics Researcher');
  return '<header class="mast"><div class="identity"><a href="'+routes('home')+'">ALSc001</a><i>/</i><span>'+role+'</span></div>'+
    '<nav aria-label="'+t('主导航','Main navigation')+'">'+(layout==='folio'?'<a href="'+(page==='home'?'':routes('home'))+'#work">'+t('作品','Work')+'</a><i>·</i>':'')+['fx','tools','research','cv'].map(p=>'<a '+(p===page?'aria-current="page" ':'')+'href="'+routes(p)+'">'+names()[p]+'</a>').join('<i>·</i>')+'</nav>'+
    '<button class="language" data-language aria-label="'+t('Switch to English','切换到中文')+'"><span lang="zh-CN" class="'+(lang==='zh'?'selected':'')+'">中</span> / <span lang="en" class="'+(lang==='en'?'selected':'')+'">EN</span></button></header>';
}
function foot() {
  const subtitles={fx:t('特效与镜头拆解','Effects & shot breakdowns'),research:t('图形学与在研论文','Graphics & ongoing studies'),cv:t('个人经历与项目','Experience & projects')};
  return '<nav class="departments" aria-label="'+t('站点目录','Sections')+'">'+['fx','research','cv'].map(p=>'<a href="'+routes(p)+'"><span>'+({fx:'FX',research:t('研究','Research'),cv:'CV'})[p]+'</span><small>'+subtitles[p]+'</small><b>→</b></a>').join('')+'</nav>';
}
function viewer(measured=false) {
  const value=measured?state.index:Math.round(state.time*10);
  const transect=layout==='folio'&&(page==='home'||(page==='ocean'&&measured));
  const inspect=layout==='folio'&&!transect?' data-inspect-surface data-tile-interactive tabindex="0" role="slider" aria-label="'+t('在海面上预览时间','Preview time across the surface')+'" aria-valuemin="0" aria-valuemax="'+(measured?8:300)+'" aria-valuenow="'+value+'"':'';
  return '<div class="viewer" data-tile-interactive><div class="ocean-frame"'+inspect+'><canvas data-surface="'+(measured?'measured':'wave')+'" role="img" aria-label="'+(measured?t('公开采样水面网格','Water-surface wireframe'):t('示意海面高度场','Schematic ocean height field'))+'"></canvas>'+
    (transect?'<canvas class="ocean-transect-overlay" aria-hidden="true"></canvas>':'')+
    (inspect?'<span class="surface-probe" aria-hidden="true" hidden><span></span></span>':'')+
    '<div class="plot-title">'+(measured?t('水面高度 · 公开采样','Surface height · published sample'):t('海面高度（示意）','Ocean height (schematic)'))+'</div>'+
    (!measured?'<div class="legend"><span>'+t('高度','Height')+'</span><div><i></i><small>+1.0<br>0.0<br>−1.0</small></div></div>':'')+'</div>'+
    '<div class="transport"><button id="play" aria-label="'+t('播放','Play')+'">▶</button><output id="clock"></output>'+
    '<input type="range" aria-label="'+t('时间轴','Timeline')+'" id="timeline" min="0" max="'+(measured?'8':'300')+'" value="'+value+'">'+
    '<span class="duration">'+(measured?t('9 个采样帧','9 samples'):'0:30')+'</span><button id="expand" aria-label="'+t('放大画面','Expand viewer')+'">⛶</button></div>'+
    (measured?'<div class="switch-layer">'+['heightA','heightB'].map((key,i)=>'<button data-layer="'+key+'" aria-pressed="'+(state.layer===key)+'">'+[t('参考水面','Reference'),t('重建水面','Reconstruction')][i]+'</button>').join('')+'</div>':'')+'</div>';
}
function projectLinks() {
  return '<div class="project-links"><a href="'+actualDemo()+'">'+t('打开实测 Demo','Open measured demo')+' ↗</a><a href="'+routes('tools')+'">Ocean Parameter Lab →</a></div>';
}
const descriptor=()=>t('海面高度场的交互式研究。','An interactive study of ocean height fields.');
function oceanPage() {
  if(edition==='a') return '<div class="nameplate"><h1>OceanScope</h1><p>'+descriptor()+'</p></div>'+
    '<p class="lead">'+t('ALSc001 的流体与图形学实验。','Fluid and graphics experiments by ALSc001.')+'<br>'+t('拖动时间轴，观察示意海面的波峰和波谷。','Scrub the timeline to follow the crests and troughs of a schematic sea.')+'</p>'+viewer()+projectLinks();
  if(edition==='b') return '<div class="folio-kicker">'+t('研究图版','Research plates')+' <span> / </span> OceanScope</div><div class="plate-layout"><aside><h1>OceanScope</h1><p>'+descriptor()+'</p>'+
    '<section class="margin-note"><h3>'+t('读图方法','Reading the plate')+'</h3><p>'+t('选定一帧，切换参考与重建。网格取自同一片有效水域，两幅图共用视角。','Choose a frame and switch between reference and reconstruction. Both use the same valid region and viewpoint.')+'</p></section>'+
    '<dl class="specs"><dt>'+t('工况','Case')+'</dt><dd>Gentle</dd><dt>'+t('重建','Model')+'</dt><dd>Best_1027</dd></dl></aside><figure>'+viewer(true)+'<figcaption>'+t('图 1　公开水面高度网格。为便于观察，垂直方向已放大。','Fig. 1　Published surface-height grids. The vertical scale is exaggerated for visibility.')+'</figcaption></figure></div>'+projectLinks();
  return '<div class="cinema-title"><h1>OceanScope</h1><p>'+t('动态海面习作','A moving ocean study')+'</p></div>'+viewer()+
    '<div class="programme"><div><h2>'+t('本场作品','In the programme')+'</h2><p>'+t('拖动时间轴观察波形。画面为风格示意；完整 Demo 可检查公开的重建数据。','Scrub to study the moving surface. The film is schematic; the full demo opens the published reconstruction data.')+'</p></div><div class="programme-links"><a href="'+actualDemo()+'">'+t('体验 OceanScope','Explore OceanScope')+' ↗</a><a href="'+routes('tools')+'">'+t('下一项：Houdini 插件','Up next: Houdini tool')+' →</a></div></div>';
}
function candidateSelector(){
  if(layout==='folio'){
    const options=records.map((_,i)=>'<label><input type="radio" name="candidate" value="'+i+'" '+(i===state.candidate?'checked ':'')+'aria-label="'+t('候选 ','Candidate ')+(i+1)+'"><span>'+(i+1)+'</span></label>').join('');
    return '<fieldset class="candidate-options"><legend>P05 · '+t('候选方案','Candidate')+'</legend><div>'+options+'</div></fieldset>';
  }
  return '<label class="candidate">'+t('候选方案','Candidate')+'<select id="candidate">'+records.map((_,i)=>'<option '+(i===state.candidate?'selected ':'')+'value="'+i+'">P05 / '+t('候选 ','Candidate ')+(i+1)+'</option>').join('')+'</select></label>';
}
function readings(){
  const row=records[state.candidate];
  return '<div class="readings"><h3>'+t('当前读数','Current readings')+'</h3><dl>'+[t('振幅','Amplitude'),t('风速','Wind speed'),t('风向','Wind angle')].map((name,i)=>'<div><dt>'+name+'</dt><dd>'+row[i].toFixed(2)+(i===2?'°':'')+'</dd></div>').join('')+'</dl></div>';
}
function resultNote(){
  const row=records[state.candidate];
  const label=page==='home'&&layout==='folio'?t('96 帧均值','96-frame mean'):t('已记录的 P05 回放','Recorded P05 replay');
  return '<p class="result-note">'+label+' · '+t('频谱误差 ','Spectral error ')+row[3].toFixed(2)+'% · '+t('振幅比 ','Amplitude ratio ')+row[4].toFixed(3)+'</p>';
}
function toolPage(){
  const title='<p class="crumb"><a href="'+routes('home')+'">'+names().home+'</a> / '+names().tools+'</p><h1>Ocean Parameter Lab</h1><p class="lead">'+t('在 Houdini 中，从参考海浪寻找一组可回放的海况参数。','Explore replayable sea-state parameters for a reference wave in Houdini.')+'</p>';
  const schematic='<div class="diagram-row"><canvas data-surface="diagram" role="img" aria-label="'+t('高度场示意图','Illustrative height field')+'"></canvas><aside><h3>'+t('示意模型','Schematic model')+'</h3><p>'+t('高度场 h(x,y) 用网格表示水面起伏。上方读数取自已完成的候选回放，示意网格仅用于说明。','The height field h(x,y) describes an undulating surface. The readings come from recorded candidates; this mesh illustrates the concept.')+'</p></aside></div>';
  if(edition==='a')return title+'<div class="instrument">'+candidateSelector()+'<div id="values">'+readings()+'</div></div>'+schematic+'<div id="result">'+resultNote()+'</div>';
  if(edition==='b')return '<div class="folio-kicker">'+names().tools+' / Houdini</div><div class="plate-layout tool-plate"><aside><h1>Ocean Parameter Lab</h1><p>'+t('从参考海况到可复查的回放。','From a reference sea to a verifiable replay.')+'</p>'+candidateSelector()+'</aside><div class="observation"><div id="values">'+readings()+'</div>'+schematic+'<div id="result">'+resultNote()+'</div></div></div>';
  return title+'<figure class="native-shot" data-shot="'+state.shot+'"><img src="p05-native.jpg" alt="'+t('P05 原始推荐的 Houdini 原生窗口','Native Houdini window for the original P05 recommendation')+'"></figure>'+
    '<div class="shot-bar">'+[t('完整窗口','Full window'),t('参数区域','Parameters'),t('回放区域','Replay')].map((s,i)=>'<button data-shot-button="'+i+'" aria-pressed="'+(i===state.shot)+'">'+s+'</button>').join('')+'</div><p class="native-caption">'+t('原始推荐的固定截图；下方可切换已记录的五组数值。','Fixed capture of the original recommendation. Select a recorded candidate below to inspect its values.')+'</p>'+
    '<div class="instrument">'+candidateSelector()+'<div id="values">'+readings()+'</div></div><div id="result">'+resultNote()+'</div>';
}
function sectionPage(){
  const crumb='<a class="back-wall" href="'+routes('home')+'">← '+t('作品与研究','Work &amp; Research')+'</a>';
  if(page==='research'){
    const notes=studyNotes(), current=notes.find(p=>p.id===study);
    const figure=current.artwork?'<img src="'+current.artwork+'" alt="'+t('课题示意图','Study illustration')+'">':errorPlot();
    const more=study==='gaussian'?'':'<a href="'+(study==='inverse'?routes('tools','a'):routes('ocean','b'))+'">'+t('查看对应工具','Open related tool')+' →</a>';
    return crumb+'<div class="section-split"><aside><h1>'+names().research+'</h1><p>'+t('三篇在研论文 · 工作题名','Three ongoing studies · working titles')+'</p><nav class="paper-index">'+notes.map(p=>'<a href="'+routes('research','b',p.id)+'" '+(p.id===study?'aria-current="page"':'')+'>'+p.title+'</a>').join('')+'</nav></aside>'+
      '<article class="paper-article"><h2>'+current.title+'</h2><p class="question">'+current.question+'</p><figure class="paper-image">'+figure+'</figure><p>'+current.evidence+'</p>'+more+'</article></div>';
  }
  if(page==='cv')return crumb+'<div class="section-split"><aside><h1>'+t('个人履历','Curriculum Vitae')+'</h1><p>ALSc001 · '+t('FX 艺术家与图形学研究者','FX Artist &amp; Graphics Researcher')+'</p></aside><section><h2>'+t('项目与研究','Projects and research')+'</h2><div class="study-list"><a href="'+routes('tools','a')+'">Ocean Parameter Lab →</a><a href="'+routes('ocean','b')+'">OceanScope →</a><a href="'+routes('research','b')+'">'+t('在研课题','Ongoing research')+' →</a></div></section></div>';
  return crumb+'<div class="section-split"><aside><h1>'+t('FX 作品集','FX Portfolio')+'</h1><p>'+t('个人 Reel 与镜头拆解','Personal reel and shot breakdowns')+'</p></aside><section><h2>'+t('镜头拆解预览','Shot breakdown preview')+'</h2><p class="lead">'+t('片单筹备中。先用示意海面体验镜头时间轴。','The reel is in preparation. Explore the shot timeline with a schematic ocean surface.')+'</p>'+viewer()+'</section></div>';
}
function render(){
  release();release=()=>{};
  if(layout==='folio'){
    const ivory=query.get('paper')==='ivory';
    document.body.dataset.paper=ivory?'ivory':'white';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',ivory?'#fbf6f1':'#ffffff');
  }
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.body.dataset.edition=layout==='folio'?'a':edition;
  document.body.dataset.page=page;
  document.body.dataset.layout=layout;
  document.title='ALSc001 · '+(page==='home'?t('作品与研究','Work & Research'):names()[page]);
  const homeView = ()=>layout==='folio'?folioWall():layout?alternateWall():projectWall();
  const mast=siteBuild?root.querySelector('.folio-mast:has([data-language])'):null;
  const focused=mast?.contains(document.activeElement)?document.activeElement:null;
  root.innerHTML='<a class="skip" href="#content">'+t('跳至正文','Skip to content')+'</a><div class="sheet">'+header()+'<main id="content" tabindex="-1">'+(page==='home'?homeView():layout==='folio'?folioDetail():page==='ocean'?oceanPage():page==='tools'?toolPage():sectionPage())+'</main>'+(layout==='folio'?folioFooter():page==='home'?'':foot())+'</div>'+
    '<aside class="review-nav" aria-label="'+t('设计评审','Design review')+'"><a href="directions.html?lang='+lang+'">'+t('比较内页版式','Compare detail layouts')+' →</a>'+(page==='ocean'||page==='tools'?'<div>'+['a','b','c'].map(v=>'<a href="'+routes(page,v)+'" '+(v===edition?'aria-current="true"':'')+'>'+v.toUpperCase()+'</a>').join('')+'</div>':'')+'</aside>';
  if(mast){
    const incoming=root.querySelector('.folio-mast');
    // Keep the header and focused controls alive across Astro page swaps.
    const nav=mast.querySelector('nav'),newNav=incoming.querySelector('nav');
    if(nav.childElementCount!==newNav.childElementCount)nav.innerHTML=newNav.innerHTML;
    const links=mast.querySelectorAll('a');
    incoming.querySelectorAll('a').forEach((next,i)=>{
      const link=links[i];
      link.setAttribute('href',next.getAttribute('href'));
      if(link.innerHTML!==next.innerHTML)link.innerHTML=next.innerHTML;
      for(const name of ['aria-label','aria-current']){
        if(next.hasAttribute(name))link.setAttribute(name,next.getAttribute(name));else link.removeAttribute(name);
      }
    });
    mast.querySelector('nav').ariaLabel=incoming.querySelector('nav').ariaLabel;
    const button=mast.querySelector('[data-language]'),next=incoming.querySelector('[data-language]');
    button.ariaLabel=next.ariaLabel;button.innerHTML=next.innerHTML;
    incoming.replaceWith(mast);
    focused?.focus({preventScroll:true});
  }
  root.querySelector('[data-language]').onclick=()=>{
    lang=lang==='zh'?'en':'zh';
    try{localStorage.setItem('als-design-language',lang);}catch{}
    updateAddress();
    render();root.querySelector('[data-language]').focus({preventScroll:true});
  };
  const pluginLab=root.querySelector('[data-p05-lab]');
  root.querySelectorAll('#candidate,.candidate-options input').forEach(control=>{
    control.onchange=()=>{
      state.candidate=Number(control.value);
      root.querySelector('#values').innerHTML=readings();
      root.querySelector('#result').innerHTML=resultNote();
    };
  });
  root.querySelectorAll('[data-shot-button]').forEach(b=>b.onclick=()=>{
    state.shot=Number(b.dataset.shotButton);document.querySelector('.native-shot').dataset.shot=state.shot;
    root.querySelectorAll('[data-shot-button]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
  });
  if(page==='home'){
    const review=root.querySelector('.review-nav a');
    review.href='home-options.html?lang='+lang;
    review.textContent=t('比较首页方案 →','Compare homepage designs →');
    release=layout==='folio'?wireFolio():layout?wireAlternateWall():wireWall();
  }else {
    if(pluginLab)release=wireHoudiniCase(pluginLab);
    else if(page==='commercial')release=wireExcerptCase(root.querySelector('[data-pad-case]'),padState);
    else if(page==='cg')release=wireCGReel(root.querySelector('#cg-reel'));
    else if(page==='motion')release=wireCaseVideo(root.querySelector('#title-animation video'));
    else if(page==='kia')release=wireExcerptCase(root.querySelector('.kia-case'),kiaState);
    else if(page==='procedural')release=wireModelCase(root.querySelector('.model-case'));
    else if(root.querySelector('[data-cv-sheet]'))release=wireCV(root.querySelector('[data-cv-sheet]'));
    else if(root.querySelector('[data-fx-desk]'))release=wireFxCase(root.querySelector('[data-fx-desk]'));
    else if(root.querySelector('[data-gs-lab]'))release=wireGaussianCase(root.querySelector('[data-gs-lab]'));
    else if(root.querySelector('[data-reconstruction-lab]'))release=wireReconstructionCase(root.querySelector('[data-reconstruction-lab]'));
    else wireViewer();
    if(layout==='folio')wireFolioModes();
  }
  if(layout==='folio'){
    const inverseLab=root.querySelector('[data-inverse-lab]');
    const inverse=inverseLab?wireInverseCase(inverseLab):null;
    const previous=release,stopMini=wireMiniDemos(inverse?.showCandidate),stopLinks=wireFolioNavigation();
    wireStudyReaders();
    const stopChapters=wireChapterPlayers(),stopFilms=wireFullFilms();
    const stopLab=siteBuild && (page==='labOcean'||page==='labMilk') ? wireParameterGuide() : null;
    const sweep=root.querySelector('[data-ocean-sweep]');
    const stopSweep=sweep?wireOceanSweep(sweep):null;
    release=()=>{stopSweep?.();stopLab?.();stopFilms();stopChapters();previous();stopMini();inverse?.dispose();stopLinks()};
    const printButton=root.querySelector('[data-print]');
    if(printButton)printButton.onclick=()=>window.print();
    if(page!=='home')root.querySelector('.review-nav').remove();
  }
  if(siteBuild){
    root.querySelector('.review-nav')?.remove();
    syncShareEdition();
  }
}
function wireViewer(){
  const canvas=root.querySelector('canvas[data-surface]');
  if(!canvas)return;
  const mode=canvas.dataset.surface;
  const measured=mode==='measured';
  const range=root.querySelector('#timeline'),play=root.querySelector('#play');
  const wrap=root.querySelector('.viewer');
  const plot=root.querySelector('[data-inspect-surface]'),marker=plot?.querySelector('.surface-probe');
  const errors=root.querySelector('[data-inspect-errors]');
  const errorValue=errors && root.querySelector('[data-error-value]');
  const errorData=errors && window.oceanFrameErrors();
  let inspected=null;
  let animation=0, stamp=0, lastDraw=0, remainder=0;
  const section=root.querySelector('[data-ocean-transect]');
  const transect=section?wireOceanTransect(section,canvas,draw,()=>{inspected=null;setPlayback(false)}):null;
  function draw(){
    const index=measured?(inspected??state.index):state.index;
    const time=!measured&&inspected!==null?inspected/10:state.time;
    if(transect)transect.draw(index,state.layer,time);
    else window.drawSurface(canvas,{mode,index,layer:state.layer,phase:time*Math.PI/15});
    if(!range)return;
    const label=measured?t('帧 ','Frame ')+window.oceanSamples.frames[index].id:'0:'+String(Math.floor(time)).padStart(2,'0');
    root.querySelector('#clock').textContent=label;
    range.value=measured?index:Math.round(time*10);
    range.setAttribute('aria-valuetext',label);
    if(plot){
      plot.setAttribute('aria-valuenow',range.value);plot.setAttribute('aria-valuetext',label);
      marker.hidden=inspected===null;
      if(inspected!==null){
        marker.style.left=(inspected/Number(range.max)*100)+'%';
        marker.classList.toggle('near-end',inspected/Number(range.max)>.8);
        marker.firstElementChild.textContent=label;
      }
    }
    if(errors){
      const sample=errorData[index];
      const value=sample.mean===null?'—':sample.mean.toFixed(4);
      errorValue.textContent=value;
      errors.setAttribute('aria-valuenow',index);
      errors.setAttribute('aria-valuetext',label+' · '+value+' '+t('源数据单位','source units'));
      Array.from(errors.children).forEach((bar,i)=>bar.classList.toggle('active',i===index));
    }
    play.textContent=state.playing?'Ⅱ':'▶';play.setAttribute('aria-label',state.playing?t('暂停','Pause'):t('播放','Play'));
    if(measured)canvas.setAttribute('aria-label',(state.layer==='heightA'?t('参考水面','Reference surface'):t('重建水面','Reconstructed surface'))+' · '+label);
  }
  const observer=new ResizeObserver(draw);observer.observe(canvas.parentElement);
  if(section)observer.observe(section.querySelector('.paper-profile'));
  function tick(now){
    if(!state.playing)return;
    const elapsed=stamp?Math.min(now-stamp,100):0;stamp=now;
    if(measured){
      remainder+=elapsed;
      if(remainder>=480){remainder-=480;state.index=(state.index+1)%9;draw();}
    }else{
      state.time=(state.time+elapsed/1000)%30;
      if(now-lastDraw>=55){draw();lastDraw=now;}
    }
    animation=requestAnimationFrame(tick);
  }
  function setPlayback(on){state.playing=on;cancelAnimationFrame(animation);stamp=0;draw();if(on)animation=requestAnimationFrame(tick);}
  for(const control of [plot,errors].filter(Boolean)){
    const max=Number(range.max);
    function inspect(value){
      if(value===inspected)return;
      inspected=value;draw();
    }
    function point(event){
      const rect=control.getBoundingClientRect();
      const slot=Math.floor((event.clientX-rect.left)/rect.width*(max+1));
      if(rect.width)inspect(Math.max(0,Math.min(max,slot)));
    }
    function pinFrame(){
      state.index=inspected??state.index;inspected=null;setPlayback(false);updateAddress();
    }
    control.onpointerdown=point;control.onpointermove=point;
    control.onpointerleave=e=>{if(e.pointerType==='mouse')inspect(null)};
    control.onblur=()=>inspect(null);control.onpointercancel=()=>inspect(null);
    if(control===errors)control.onclick=e=>{point(e);pinFrame()};
    control.onkeydown=e=>{
      if(e.key==='Escape'){inspect(null);return}
      if(control===errors&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pinFrame();return}
      const value=Number(control.getAttribute('aria-valuenow'));
      const next={Home:0,End:max,ArrowLeft:value-1,ArrowRight:value+1,PageUp:value-4,PageDown:value+4}[e.key];
      if(next!==undefined){e.preventDefault();inspect(Math.max(0,Math.min(max,next)))}
    };
  }
  if(range){
    range.oninput=()=>{inspected=null;if(measured)state.index=Number(range.value);else state.time=Number(range.value)/10;setPlayback(false);};
    play.onclick=()=>{inspected=null;setPlayback(!state.playing);if(transect)updateAddress()};
    root.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{state.layer=b.dataset.layer;root.querySelectorAll('[data-layer]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));draw();});
    const expand=root.querySelector('#expand');
    expand.onclick=()=>{const on=wrap.classList.toggle('expanded');expand.setAttribute('aria-pressed',String(on));expand.setAttribute('aria-label',on?t('缩小画面','Collapse viewer'):t('放大画面','Expand viewer'));draw();};
  }
  function escape(e){if(e.key==='Escape'&&wrap?.classList.contains('expanded'))root.querySelector('#expand').click();}
  function visibility(){if(document.hidden&&state.playing)setPlayback(false);}
  document.addEventListener('keydown',escape);document.addEventListener('visibilitychange',visibility);
  const inView=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&state.playing)setPlayback(false)});
  if(wrap)inView.observe(wrap);
  release=()=>{observer.disconnect();inView.disconnect();transect?.dispose();cancelAnimationFrame(animation);document.removeEventListener('keydown',escape);document.removeEventListener('visibilitychange',visibility);};
  draw();if(state.playing&&range)animation=requestAnimationFrame(tick);
}
if(layout==='folio')loadFolioState();
render();

    return () => release();
  }
  // The classic script and the design review share the same demo code. Mount the
// incoming demos during Astro's swap, before it measures the new transition
// targets and restores the scroll position of a history entry.
// The same stylesheet is retained when navigating between directory depths.
function syncShareEdition(){
  const editions=[...document.querySelectorAll('link[rel=alternate][data-share-title]')];
  const selected=editions.find(link=>link.hreflang===document.documentElement.lang.slice(0,2));
  if(!selected)return;
  const {shareTitle,shareDescription}=selected.dataset;
  document.title=shareTitle;
  for(const tag of document.querySelectorAll('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]'))tag.content=shareDescription;
  for(const tag of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]'))tag.content=shareTitle;
  document.querySelector('meta[property="og:locale"]').content=selected.hreflang==='en'?'en_US':'zh_CN';
  document.querySelector('meta[property="og:url"]').content=selected.href;
  // Older shared URLs may select Chinese on the original English path.
  const path=new URL(selected.href).pathname;
  if(path!==location.pathname&&editions.some(link=>new URL(link.href).pathname===location.pathname)){
    history.replaceState(history.state,'',path+location.search+location.hash);
  }
}
const stylesheet = document.querySelector('link[data-astro-transition-persist][rel=stylesheet]');
stylesheet.href = stylesheet.href;
let unmount = mountPortfolio();
const directAnchors = ['#milk-gallery', '#milk-case', '#milk-field', '#ocean-data', '#p05-flow', '#full-film', '#milk-workflow', '#milk-study', '#ocean-flow', '#ocean-workflow', '#title-animation', '#fx-shot2', '#fx-reel', '#cg-reel', '#motion-reel', '#pad-shots', '#kia-shots', '#breakdown', '#archive-f1160', '#archive-rbd', '#archive-motion', '#archive-reels', '#oceanscope-card', '#ocean-viewer', '#houdini-card', '#p05-replay', '#reconstruction-card', '#inverse-card', '#gaussian-card', '#reconstruction-demo', '#paper-evidence', '#data-generation', '#capture-outputs', '#capture-setup', '#capture-review', '#model-pipeline', '#model-experiments', '#model-results', '#houdini-solver', '#parameter-comparison', '#native-walkthrough', '#hda-comparison', '#inverse-replay', '#gs-compare'];
let anchorAfterSwap = directAnchors.includes(location.hash) ? location.hash : '';
document.addEventListener('astro:before-swap', event => {
  // Resizing during a swap may cancel the native animation while the page loads normally.
  event.viewTransition.ready.catch(error => {
    if (error.name !== 'AbortError' && error.name !== 'InvalidStateError') console.error(error);
  });
  const swap = event.swap;
  event.swap = () => {
    unmount();
    swap();
    document.querySelector('#app').dataset.routeUrl = event.to.href;
    unmount = mountPortfolio();
    anchorAfterSwap = event.navigationType === 'traverse' && event.to.hash !== '#fx-shot2' ? '' : event.to.hash;
  };
});
document.addEventListener('astro:page-load', () => {
  syncShareEdition();
  if (['#work', '#contact', '#archive', ...directAnchors].includes(anchorAfterSwap)) {
    const target = document.getElementById(anchorAfterSwap.slice(1));
    if (['#fx-shot2', '#parameter-comparison', '#inverse-replay', '#gs-compare'].includes(anchorAfterSwap)) target?.focus({preventScroll:true});
    target?.scrollIntoView({
      behavior: directAnchors.includes(anchorAfterSwap) || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start'
    });
  }
  anchorAfterSwap = '';
});

})();