'use strict';

const paperState={frame:4,column:57,mode:'split'};
const sectionRow=22;

function drawPaperSurfaces(stage,index){
  for(const [selector,layer] of [['[data-main-map]','heightB'],['[data-reference-map]','heightA']]){
    const canvas=stage.querySelector(selector);
    window.drawSurface(canvas,{mode:'measured',index,layer});
    delete canvas.dataset.texture;
  }
}

function wireSurfaceDivider(stage){
  const slider=stage.querySelector('.split-input');
  function show(value){
    stage.style.setProperty('--cut',value+'%');slider.value=value;
    slider.setAttribute('aria-valuetext',value+'%');
  }
  const restore=()=>show(miniState.reconstruction);
  const pin=()=>{miniState.reconstruction=Number(slider.value);restore()};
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

function reconstructionCase(project){
  const sampleButtons=window.oceanSamples.frames.map((frame,i)=>
    '<button type="button" data-sample="'+i+'"><canvas aria-hidden="true"></canvas><span>'+frame.id+'</span><small data-cell-delta></small></button>'
  ).join('');
  return `<header class="case-head ocean-head research-head">
    <div class="ocean-status"><span>${t('研究进行中','Research in progress')}</span></div>
    <h1>${project.title}</h1>
    <p>${t('从几个机位观察同一片海，能恢复出哪些波峰？在 Gentle 海况中，把重建水面叠回参考水面，再沿同一条剖线检查局部高度。','Which crests can we recover from several views of a moving sea? Overlay the reconstruction on the Gentle reference surface, then follow one cross-section through both.')}</p>
  </header>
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
  </section>`;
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

function drawHeightProfile(chart,index,row,col){
  const nx=window.oceanSamples.width,offset=row*nx;
  const a=window.oceanHeightGrid(index,'heightA'),b=window.oceanHeightGrid(index,'heightB');
  const valid=Number.isFinite(a[offset+col])&&Number.isFinite(b[offset+col]);
  const w=chart.clientWidth,h=chart.clientHeight,dpr=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  chart.width=Math.round(w*dpr);chart.height=Math.round(h*dpr);
  const c=chart.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  const px=i=>i/(nx-1)*(w-1),py=v=>8+(h-16)*(.8-v)/1.3;
  c.font='10px monospace';c.textBaseline='middle';
  for(const level of [.8,0,-.5]){
    const y=py(level);c.strokeStyle=level?'#dddcd4':'#a8aaa4';c.lineWidth=1;
    c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.fillStyle='#484d55';c.fillText(String(level).replace('-','−'),2,y-1);
  }
  c.strokeStyle='#697371';c.setLineDash([3,4]);c.beginPath();c.moveTo(px(col),0);c.lineTo(px(col),h);c.stroke();c.setLineDash([]);
  for(const [data,color,dashed] of [[a,'#303746',false],[b,'#2836df',true]]){
    c.lineWidth=2;c.strokeStyle=color;c.setLineDash(dashed?[5,3]:[]);c.beginPath();let pen=false;
    for(let i=0;i<nx;i++){
      if(!Number.isFinite(a[offset+i])||!Number.isFinite(b[offset+i])){pen=false;continue}
      if(pen)c.lineTo(px(i),py(data[offset+i]));else c.moveTo(px(i),py(data[offset+i]));
      pen=true;
    }
    c.stroke();c.setLineDash([]);
    if(valid){c.beginPath();c.arc(px(col),py(data[offset+col]),3.6,0,2*Math.PI);c.fillStyle=color;c.fill()}
  }
}

function wireReconstructionCase(lab){
  const find=selector=>lab.querySelector(selector);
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
  draw();return ()=>{disposeShare();resize.disconnect();textureCache.clear()};
}
