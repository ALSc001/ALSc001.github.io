'use strict';

const main = document.querySelector('#main');
const { studies, oceanDemo: demoURL, oceanRepository: sampleRepo } =
  JSON.parse(document.getElementById('portfolio-data').textContent);
const samples = window.oceanSamples;
const layers = {reference: '参考水面', prediction: '重建水面', difference: '高度差'};
const candidates = [
  [1.62896, 4.99660, 5.09478, 12.73, 1.005, .206],
  [1.62341, 4.97796, 6.23260, 13.16, 1.007, .212],
  [1.63451, 5.01523, 3.95696, 12.31, .999, .200],
  [1.66896, 4.99660, 5.09478, 14.46, 1.021, .231],
  [1.62896, 5.07660, 5.09478, 12.38, 1.015, .200]
];
const cvEntries = [
  {group:'fx', label:'FX', name:'FX Artist', body:'镜头作品将按个人职责组织，可从成片回到模拟与合成过程。', link:'#fx'},
  {group:'tools', label:'Tool', name:'OceanScope', body:'海浪重建的水面与场数据检查工具，已有公开浏览器演示。', link:demoURL},
  {group:'tools', label:'Tool', name:'Ocean Parameter Lab', body:'Houdini 原生海浪参数推荐、候选回放与比较。', link:'#tools'},
  {group:'research', label:'Research', name:'在研图形学课题', body:'海洋重建与预测、Houdini 海浪参数反推、烟雾与水体的高斯表示。', link:'#research'}
];
let cleanPage = () => {};

function linkButton(href, label, primary = false) {
  return '<a class="button' + (primary ? ' primary' : '') + '" href="' + href + '">' + label + '</a>';
}
function jumps() {
  return '<div class="home-links"><a class="jump" href="#fx"><strong>FX Work</strong><span>镜头拆解</span></a><a class="jump" href="#research"><strong>Research</strong><span>三项在研课题</span></a><a class="jump" href="#cv"><strong>CV</strong><span>经历与项目</span></a></div>';
}
function crumb(label) {
  return '<p class="bread"><a href="#home">首页</a> / ' + label + '</p>';
}
function oceanMarkup() {
  return '<figure class="ocean"><div class="screen"><canvas aria-label="选定帧的水面高度网格"></canvas><span class="screen-label"></span><span class="frame-label"></span></div>' +
    '<div class="controls"><button id="play" type="button" aria-pressed="false">播放</button><label for="scrub">采样帧</label><input id="scrub" type="range" min="0" max="8" value="4" step="1"><output for="scrub" id="frame-out"></output></div>' +
    '<div class="modes" aria-label="查看数据层">' + Object.entries(layers).map(([key,label])=>'<button type="button" data-layer="'+key+'">'+label+'</button>').join('') +
    '</div><figcaption class="source">Gentle / Best_1027 · 9 个采样帧 · 共同有效水域 · 高度方向放大显示。<a href="'+sampleRepo+'">原始数据 ↗</a></figcaption></figure>';
}
function decodeGrid(encoded) {
  const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  return Array.from({length:bytes.length/2}, (_,i) => {
    const value = view.getInt16(i*2,true);
    return value === -32768 ? null : value/1000;
  });
}
const decoded = new Map();
function grids(frame) {
  if (!decoded.has(frame.id)) decoded.set(frame.id, [decodeGrid(frame.heightA), decodeGrid(frame.heightB)]);
  return decoded.get(frame.id);
}
function paintSurface(canvas, frame, mode) {
  const box = canvas.getBoundingClientRect();
  const width = box.width, height = box.height;
  if (!width || !height) return;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width*density);
  canvas.height = Math.round(height*density);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(density,density);
  const [a,b] = grids(frame);
  const cols = samples.width, rows = samples.height;
  const points = a.map((value,i) => {
    if (value === null || b[i] === null) return null;
    const v = mode === 'reference' ? value : mode === 'prediction' ? b[i] : b[i]-value;
    const z = Math.floor(i/cols)/(rows-1), x = (i%cols)/(cols-1);
    const px = width*(.50+(x-.5)*(.83+.12*z)+.035*(z-.5));
    const py = height*(.32+.57*z+.07*x-v*.32);
    return {x:px,y:py,v};
  });
  ctx.lineWidth = .85;
  for (let row=0;row<rows-1;row++) {
    for (let col=0;col<cols-1;col++) {
      const i = row*cols+col;
      const quad = [points[i],points[i+1],points[i+cols+1],points[i+cols]];
      if (quad.some(pt=>!pt)) continue;
      const val = quad[0].v;
      const hue = mode==='difference' && val<0 ? 24 : 207;
      const light = Math.min(79, Math.max(34, 47+val*20+(row/rows)*8));
      ctx.beginPath();
      quad.forEach((pt,j)=>j ? ctx.lineTo(pt.x,pt.y) : ctx.moveTo(pt.x,pt.y));
      ctx.closePath();
      ctx.fillStyle = 'hsl('+hue+' 65% '+(light*.33)+'%)';
      ctx.fill();
      ctx.strokeStyle = 'hsl('+hue+' 85% '+light+'%)';
      ctx.stroke();
    }
  }
}
function wireOcean() {
  const canvas = main.querySelector('canvas'), scrub = main.querySelector('#scrub'), play = main.querySelector('#play');
  let mode='reference', timer;
  function draw() {
    const frame=samples.frames[Number(scrub.value)];
    main.querySelector('#frame-out').textContent=frame.id;
    main.querySelector('.frame-label').textContent='F '+frame.id;
    const label=mode==='difference'?'高度差 · 重建减参考':layers[mode];
    main.querySelector('.screen-label').textContent=label;
    canvas.setAttribute('aria-label',label+'，第 '+frame.id+' 帧');
    scrub.setAttribute('aria-valuetext','第 '+frame.id+' 帧');
    main.querySelectorAll('[data-layer]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.layer===mode)));
    paintSurface(canvas,frame,mode);
  }
  function stop() {
    clearInterval(timer); timer=undefined;
    play.setAttribute('aria-pressed','false'); play.textContent='播放';
  }
  play.onclick=()=>{
    if(timer) return stop();
    play.setAttribute('aria-pressed','true'); play.textContent='暂停';
    timer=setInterval(()=>{scrub.value=(Number(scrub.value)+1)%samples.frames.length;draw();},500);
  };
  scrub.oninput=()=>{stop();draw();};
  main.querySelectorAll('[data-layer]').forEach(btn=>btn.onclick=()=>{mode=btn.dataset.layer;draw();});
  const observer=new ResizeObserver(draw);
  observer.observe(canvas.parentElement);
  const visibility=()=>{if(document.hidden)stop();};
  document.addEventListener('visibilitychange',visibility);
  cleanPage=()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',visibility);};
  draw();
}
function showOcean() {
  main.innerHTML='<div class="title-line"><h1>OceanScope</h1><p class="side">海洋重建<br>水面高度对比</p></div>' +
    '<p class="intro">选一帧海浪，看看重建水面在哪里偏离了参考。</p><div class="actions">'+linkButton(demoURL,'进入完整 Demo ↗',true)+linkButton('#tools','看 Houdini 插件 →')+'</div>'+oceanMarkup()+jumps();
  wireOcean();
}
function showFX() {
  main.innerHTML=crumb('FX')+'<h1>FX Work</h1><p class="intro">镜头拆解交互样例。用 OceanScope 的公开水面素材试看片层与帧段，正式片单将在选片后加入。</p><div class="fx-frame">'+oceanMarkup()+'</div>'+
    '<details><summary>镜头与图层说明</summary><div class="detail"><p>参考水面和重建水面使用同一帧、同一视角。高度差由重建值减去参考值，正值表示重建水面更高。</p><p>正式镜头页将列出片名、镜头、我负责的环节和团队署名，并提供成片与分层视频。</p></div></details>';
  wireOcean();
}
function showTools() {
  main.innerHTML=crumb('Tools')+'<h1>Ocean Parameter Lab</h1><p class="intro">给 Houdini 一段参考海浪，比较 AI 推荐的五组参数。这里回看 P05 案例已经完成的物理回放。</p>'+
    '<div class="twocol"><section class="panel"><label class="field" for="candidate">P05 · 候选组<select id="candidate">'+candidates.map((_,i)=>'<option value="'+i+'">第 '+(i+1)+' 组</option>').join('')+'</select></label><div id="values" aria-live="polite"></div>'+
    '<p class="note">视图显示已记录的回放结果。调整参数与提交新模拟在 Houdini 原生插件中进行。</p><a href="#research/inverse">看相关研究 →</a></section>'+
    '<figure class="panel"><img src="p05-native.jpg" alt="P05 原始推荐的 Houdini 原生窗口，展示参考水面、物理回放和高度差。" style="display:block;width:100%;max-height:410px;object-fit:contain;object-position:left center"><figcaption>P05 原始推荐的实测窗口 · 固定截图。候选选择器可切换五组记录。</figcaption></figure></div>'+
    '<section class="panel"><h2>OceanScope</h2><p>在浏览器中定位水面重建误差，并检查同一工况的场数据。</p>'+linkButton(demoURL,'进入在线工具 ↗')+'</section>';
  const sel=main.querySelector('select');
  function update() {
    const [amp,wind,angle,spectrum,ratio,error]=candidates[sel.value];
    main.querySelector('#values').innerHTML='<dl class="stats">'+[['振幅 A',amp.toFixed(2)],['风速 U',wind.toFixed(2)],['风向 θ',angle.toFixed(2)+'°']].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'+
      [['频谱误差',spectrum.toFixed(2)+'%'],['振幅比（接近 1 为佳）',ratio.toFixed(3)],['逐点误差',error.toFixed(3)]].map(([k,v])=>'<div class="metric"><span>'+k+'</span><b>'+v+'</b></div>').join('');
  }
  sel.onchange=update;update();
}
function showResearch(selected) {
  main.innerHTML=crumb('Research')+'<h1>Research</h1><p class="intro">三项在研课题。展开一项，查看研究问题、现有证据和下一步。以下为工作题名。</p><div class="research-list">'+studies.map(s=>
    '<details id="study-'+s.id+'"'+(selected===s.id?' open':'')+'><summary>'+s.title+'</summary><div class="detail"><h3>研究问题</h3><p>'+s.question+'</p><p><b>现有证据</b>　'+s.evidence+'</p><p><b>下一步</b>　'+s.next+'</p><div class="row">'+(s.link?linkButton(s.link,s.action):'')+linkButton('#research/'+s.id,'本课题直达链接')+'</div></div></details>'
  ).join('')+'</div>';
}
function showCV() {
  main.innerHTML=crumb('CV')+'<h1>Curriculum Vitae</h1><p class="print-lead">ALSc001 · FX Artist &amp; Graphics Researcher</p><p class="intro">项目履历预览。可按方向查看，或打印全部条目并另存为 PDF。正式经历与演职员署名待定稿。</p>'+
    '<div class="chips" aria-label="按方向筛选">'+[['all','全部'],['fx','FX'],['tools','工具'],['research','研究']].map(([key,label])=>'<button type="button" data-filter="'+key+'">'+label+'</button>').join('')+'</div>'+
    '<div class="cv-list">'+cvEntries.map(item=>'<article class="cv-entry" data-group="'+item.group+'"><span class="mini">'+item.label+'</span><div><h3><a href="'+item.link+'">'+item.name+'</a></h3><p>'+item.body+'</p></div></article>').join('')+'</div><button class="no-print" type="button" id="print">打印完整项目履历</button>';
  function filter(group) {
    main.querySelectorAll('[data-filter]').forEach(btn=>btn.setAttribute('aria-pressed',String(group===btn.dataset.filter)));
    main.querySelectorAll('[data-group]').forEach(row=>row.hidden=group!=='all' && group!==row.dataset.group);
  }
  main.querySelectorAll('[data-filter]').forEach(btn=>btn.onclick=()=>filter(btn.dataset.filter));
  main.querySelector('#print').onclick=()=>window.print();filter('all');
}
function render(focus) {
  cleanPage();cleanPage=()=>{};
  const [section,slug]=location.hash.slice(1).split('/');
  const handlers={fx:showFX,tools:showTools,research:()=>showResearch(slug),cv:showCV,ocean:showOcean};
  const isHome = !Object.hasOwn(handlers, section);
  const home = document.getElementById('home-main');
  document.body.classList.toggle('is-home', isHome);
  home.hidden = !isHome;
  main.hidden = isHome;
  if (!isHome) handlers[section]();
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+section) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const activeMain = isHome ? home : main;
  document.title = isHome ? 'ALSc001 · FX Artist & Graphics Researcher' : main.querySelector('h1').textContent+' · ALSc001';
  document.querySelector('.skip').href = '#' + activeMain.id;
  if(focus){activeMain.focus({preventScroll:true});window.scrollTo(0,0);}
}
window.addEventListener('hashchange',()=>render(true));
document.querySelector('.skip').onclick=event=>{event.preventDefault();document.querySelector('main:not([hidden])').focus();};
render(false);
