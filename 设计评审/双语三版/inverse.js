'use strict';

let inverseComparison=3;

function inverseCase(project){
  const names=[t('振幅','Amplitude'),t('风速','Wind speed'),t('风向','Wind angle'),t('平均频谱误差','Mean spectral error')];
  const options=records.map((_,i)=>'<option value="'+i+'">C'+(i+1)+'</option>').join('');
  return `<header class="case-head ocean-head research-head inv-intro">
    <div class="ocean-status"><span>${t('研究进行中','Research in progress')}</span></div>
    <h1>${t('<span>从参考海浪</span><span>反推 Houdini 参数</span>',project.title)}</h1>
    <p>${t('给定一段海浪，哪些振幅、风速和风向能重现它的起伏？在 P05 实验中，五组参数各自生成一段水面，逐帧与同一参考比较。','Which amplitude, wind speed and wind angle reproduce a reference wave? In experiment P05, five parameter sets generate five surfaces. Each replay is compared with the same reference, frame by frame.')}</p>
  </header>
  <aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('从 C1 和 C4 开始。两者只改了振幅，先看这个变化怎样影响八秒的平均评分。','Start with C1 and C4. Only the amplitude changes. Compare their mean errors over eight seconds.')}</li>
    <li>${t('在上图点选 C3，再把对照设为 C5。沿下方曲线横移预览，点按或拖动时间轴，锁定两组水面的同一帧。','Select C3 in the first chart and set the comparison to C5. Move along the lower chart to preview a frame. Tap or scrub to hold both surfaces at that instant.')}</li>
  </ol></aside>
  <section class="case-demo inverse-lab" data-inverse-lab aria-label="${t('参数反演的配对回放','Paired inverse simulation replays')}">
    <div class="inv-head"><h2>${t('候选参数','Candidate parameters')}</h2><small>P05 · ${t('96 帧均值','96-frame means')}</small></div>
    <div class="inv-pick">${miniDemo('inverse',true)}</div>
    <div class="inv-compare-head"><h3>${t('两组参数的差别','Parameter comparison')}</h3><label>${t('对照候选','Compare with')} <select data-inv-compare>${options}</select></label></div>
    <table class="inv-table"><thead><tr><th scope="col">${t('参数与评分','Settings and score')}</th><th scope="col" data-col-a></th><th scope="col" data-col-b></th></tr></thead><tbody>${names.map((name,i)=>'<tr><th scope="row">'+name+'</th><td data-va="'+i+'"></td><td data-vb="'+i+'"></td></tr>').join('')}</tbody></table>
    <div class="inv-head inv-time-head"><h2>${t('逐帧频谱误差','Spectral error over time')}</h2><span data-inv-clock></span></div>
    <div class="inv-trace"><div class="inv-axis" aria-hidden="true"><span>50%</span><span>25%</span><span>0%</span></div><div class="inv-plot">
      <svg viewBox="0 0 950 150" preserveAspectRatio="none" aria-hidden="true"><path class="inv-grid" d="M0 1H950 M0 75H950 M0 149H950"/><polyline data-line-b class="inv-line-b"/><polyline data-line-a class="inv-line-a"/><line class="inv-marker" y1="0" y2="150" data-inv-mark/></svg>
      <input type="range" min="0" max="95" step="1" data-inv-frame aria-label="${t('选择配对回放帧','Select paired replay frame')}">
    </div><div class="inv-ticks" aria-hidden="true"><span>4.00 s</span><span>8.00 s</span><span>11.92 s</span></div></div>
    <div class="inv-keys"><span data-key-a></span><span data-key-b></span></div>
    <figure class="inv-surfaces"><figcaption>${t('同帧水面高度','Matched surface heights')} <small>${t('蓝低 · 白零 · 红高　±0.30','Blue low · white zero · red high　±0.30')}</small></figcaption>
      <div class="inv-maps">${[t('参考水面','Reference surface'),'',''].map((label,i)=>'<div><span data-map-name="'+i+'">'+label+'</span><div class="p05-map"><img data-inv-plane="'+i+'" alt="" draggable="false"></div></div>').join('')}</div>
    </figure>
  </section>
  <section class="ocean-notes inv-notes"><div><h2>${t('相近的分数能说明什么？','What does a similar score tell us?')}</h2>
    <p>${t('C3 和 C5 的风向分别为 3.96° 和 5.09°，平均频谱误差分别为 12.31% 和 12.38%。频谱幅值描述不同尺度的波动有多强。两组回放即使在这些尺度上接近，波峰仍可能出现在不同位置。','C3 and C5 use wind angles of 3.96° and 5.09°. Their mean spectral errors are 12.31% and 12.38%. Spectral magnitudes describe the strength of waves at different scales. Similar magnitudes can coexist with crests at different positions.')}</p>
    <p>${t('两组候选同时改变了多个参数。要单独观察振幅或风速，可分别比较 C1 与 C4、C1 与 C5。','Several settings differ between C3 and C5. To isolate an amplitude change, compare C1 with C4. To isolate wind speed, compare C1 with C5.')}</p>
  </div><aside><h3>${t('回放条件','Replay conditions')}</h3>
    <p>${t('五组回放均取 P05 的同一参考和固定种子。评测窗口为第 4 至 12 秒（不含终点），每秒 12 帧。表格按 96 帧取平均，曲线显示单帧评分。结果仅描述这一工况。','All five runs use the P05 reference and a fixed seed. The scoring window runs from 4 to 12 seconds, excluding the endpoint, at 12 frames per second. The table averages all 96 frames. The curves show individual scores for this case.')}</p>
    <a href="${routes('tools')}">${t('在 Houdini 插件页查看当前候选','Inspect this candidate on the Houdini plugin page')} →</a></aside></section>`;
}

function wireInverseCase(lab){
  const find=selector=>lab.querySelector(selector);
  const compare=find('[data-inv-compare]'),slider=find('[data-inv-frame]');
  const images=Array.from(lab.querySelectorAll('[data-inv-plane]'));
  let first=miniState.inverse,preview=null;
  const curve=values=>values.map((value,i)=>(i*10)+','+(150-value*.03).toFixed(2)).join(' ');
  function drawFrame(){
    const i=preview??state.p05Index,frame=1097+2*i;
    const stamp=t('帧 ','Frame ')+frame+' · '+(4+i/12).toFixed(2)+' s';
    find('[data-inv-clock]').textContent=stamp;slider.value=i;slider.setAttribute('aria-valuetext',stamp);
    const marker=find('[data-inv-mark]');marker.setAttribute('x1',i*10);marker.setAttribute('x2',i*10);
    for(const [key,candidate] of [['a',first],['b',inverseComparison]]){
      find('[data-key-'+key+']').textContent='C'+(candidate+1)+'　'+(inverseSpectrum[candidate][i]/100).toFixed(2)+'%';
    }
    const row=Math.floor(i/12),column=i%12;
    images.forEach((img,plane)=>{
      img.style.left=-100*column+'%';img.style.top=-100*(plane?2*row:row)+'%';
    });
  }
  function showCandidate(n){
    first=n;compare.value=inverseComparison;
    for(const [key,candidate] of [['a',first],['b',inverseComparison]]){
      const code='C'+(candidate+1),index=key==='a'?1:2;
      find('[data-col-'+key+']').textContent=code;
      find('[data-map-name="'+index+'"]').textContent=t('回放 ','Replay ')+code;
      const src=siteAsset('p05/candidate-'+(candidate+1)+'.png');
      if(images[index].getAttribute('src')!==src)images[index].src=src;
      find('[data-line-'+key+']').setAttribute('points',curve(inverseSpectrum[candidate]));
      records[candidate].slice(0,4).forEach((val,j)=>{
        find('[data-v'+key+'="'+j+'"]').textContent=val.toFixed(j<2?3:2)+(j===2?'°':j===3?'%':'');
      });
    }
    drawFrame();
  }
  images[0].src=siteAsset('p05/reference.png');
  compare.onchange=()=>{inverseComparison=Number(compare.value);showCandidate(first);updateAddress()};
  slider.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    const rect=slider.getBoundingClientRect();
    preview=Math.max(0,Math.min(95,Math.round((e.clientX-rect.left)/rect.width*95)));drawFrame();
  };
  const restore=()=>{if(preview!==null){preview=null;drawFrame()}};
  slider.onpointerleave=slider.onpointercancel=slider.onblur=slider.onkeydown=restore;
  const pin=()=>{state.p05Index=Number(slider.value);preview=null;drawFrame();updateAddress()};
  slider.oninput=slider.onclick=pin;
  showCandidate(first);
  return showCandidate;
}
