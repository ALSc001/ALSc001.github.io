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
const pages = ['home','ocean','tools','fx','research','cv',...(layout==='folio'?['researchTools','projects','labOcean','labMilk','commercial','kia','procedural','cg','vfx','motion','f1160','rbd','apple','edge']:[])];
const requestedPage = siteBuild ? document.body.dataset.pageId : query.get('p');
let page = pages.includes(requestedPage) ? requestedPage : 'home';
const onCardWall=page==='home'||page==='researchTools';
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
  edge:'Edge of Time',apple:t('Apple 广告复现','Recreating an Apple commercial'),f1160:'F1160',rbd:t('《失控玩家》镜头复现','Free Guy shot recreation'),
  researchTools:t('研究与工具','Research & tools'),labOcean:t('海洋','Ocean'),labMilk:t('牛奶','Milk'),home:t('首页','Home'), ocean:'OceanScope', fx:t('特效','FX'), tools:t('工具','Tools'), research:t('研究','Research'), cv:'CV', projects:t('项目目录','Project index'),cg:'CG Generalist Demo Reel',commercial:'OnePlus Pad',kia:'KIA',procedural:'Sci-Fi Gun',vfx:'VFX Artist',motion:t('动态图形','Motion Graphics')
});
const variantName = () => ({
  a:t('原图复刻','Reference layout'),b:t('研究图版','Research plates'),c:t('FX 放映页','FX screening room')
})[edition];
const actualDemo = () => 'https://alsc001.github.io/oceanscope-workbench/?lang='+lang;
let category = ['tools','research','fx'].includes(query.get('filter')) ? query.get('filter') : 'all';
let directoryQuery = page==='projects' ? (query.get('q')||'').slice(0,120) : '';
const studyIds = ['reconstruction','inverse','gaussian'];
const requestedStudy = siteBuild ? document.body.dataset.study : query.get('study');
let study = studyIds.includes(requestedStudy) ? requestedStudy : studyIds[0];
if(siteBuild && page==='research' && study==='reconstruction' && routeURL.hash==='#paper-evidence'){
  const target=new URL(routes('home'));
  target.search=routeURL.search;
  target.searchParams.set('lang',lang);
  if(query.has('column')){
    target.searchParams.set('paperColumn',query.get('column'));
    target.searchParams.delete('column');
  }
  target.hash='paper-evidence';
  location.replace(target.href);
}
// OceanScope and the inference study now live on Research & tools only; shared views keep their settings
if(siteBuild && page==='home' && ['#oceanscope-card','#inverse-card'].includes(routeURL.hash)){
  const target=new URL(routes('researchTools'));
  for(const [key,value] of new URLSearchParams(routeURL.search))if(key!=='filter')target.searchParams.set(key,value);
  target.searchParams.set('lang',lang);
  target.hash=routeURL.hash.slice(1);
  location.replace(target.href);
}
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
    if(page==='commercial'&&padSection!=='pad-shots'){
      history.replaceState(history.state,'',routes(page)+(padSection?'#'+padSection:''));
      return;
    }
    if(page==='kia'&&kiaState.section!==kiaState.anchor){
      history.replaceState(history.state,'',routes('kia')+'&cut='+kiaState.cuts[kiaState.selected]+'#'+kiaState.section);
      return;
    }
    if(page==='commercial'||page==='kia'){
      history.replaceState(history.state,'',excerptShotURL(page==='kia'?kiaState:padState));
      return;
    }
    const url=layout==='folio'?visitURL(routes(page)):new URL(routes(page),location.href).href;
    const target=new URL(url);
    if(page==='projects' && directoryQuery.trim())target.searchParams.set('q',directoryQuery);
    if(page==='cv'&&cvPlayback)target.searchParams.set('demo',cvPlayback.id);
    const useSharePath=siteBuild && (['home','fx','ocean'].includes(page)||localizedSharePaths[page==='research'?study:page]);
    const hiddenCard=page==='home'&&document.getElementById(location.hash.slice(1))?.closest('[data-section][hidden]');
    history.replaceState(history.state,'',(useSharePath?target.pathname:'')+target.search+(hiddenCard?'#work':page==='projects'&&document.getElementById(location.hash.slice(1))?.matches('.directory-group[hidden]')?'':location.hash));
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
function languageButton() {
  return '<button class="language" data-language aria-label="'+t('切换到英语','Switch to Chinese')+'"><span lang="en" class="'+(lang==='en'?'selected':'')+'">EN</span> / <span lang="zh-CN" class="'+(lang==='zh'?'selected':'')+'">中</span></button>';
}
function header() {
  if(layout==='folio')return folioHeader();
  const role=t('FX 艺术家 · 图形学研究者','FX Artist &amp; Graphics Researcher');
  return '<header class="mast"><div class="identity"><a href="'+routes('home')+'">ALSc001</a><i>/</i><span>'+role+'</span></div>'+
    '<nav aria-label="'+t('主导航','Main navigation')+'">'+(layout==='folio'?'<a href="'+(page==='home'?'':routes('home'))+'#work">'+t('作品','Work')+'</a><i>·</i>':'')+['fx','tools','research','cv'].map(p=>'<a '+(p===page?'aria-current="page" ':'')+'href="'+routes(p)+'">'+names()[p]+'</a>').join('<i>·</i>')+'</nav>'+
    languageButton()+'</header>';
}
function foot() {
  const subtitles={fx:t('特效与镜头拆解','Effects & shot breakdowns'),research:t('图形学与在研论文','Graphics & ongoing studies'),cv:t('个人经历与项目','Experience & projects')};
  return '<nav class="departments" aria-label="'+t('站点目录','Sections')+'">'+['fx','research','cv'].map(p=>'<a href="'+routes(p)+'"><span>'+({fx:'FX',research:t('研究','Research'),cv:'CV'})[p]+'</span><small>'+subtitles[p]+'</small><b>→</b></a>').join('')+'</nav>';
}
function viewer(measured=false) {
  const value=measured?state.index:Math.round(state.time*10);
  const transect=layout==='folio'&&(onCardWall||(page==='ocean'&&measured));
  const inspect=layout==='folio'&&!transect?' data-inspect-surface data-tile-interactive tabindex="0" role="slider" aria-label="'+t('在海面上预览时间','Preview time across the surface')+'" aria-valuemin="0" aria-valuemax="'+(measured?8:300)+'" aria-valuenow="'+value+'"':'';
  return '<div class="viewer" data-tile-interactive><div class="ocean-frame"'+inspect+'><canvas data-surface="'+(measured?'measured':'wave')+'" role="img" aria-label="'+(measured?t('研究样本水面网格','Study-data surface wireframe'):t('示意海面高度场','Schematic ocean height field'))+'"></canvas>'+
    (transect?'<canvas class="ocean-transect-overlay" aria-hidden="true"></canvas>':'')+
    (inspect?'<span class="surface-probe" aria-hidden="true" hidden><span></span></span>':'')+
    '<div class="plot-title">'+(measured?t('水面高度 · 研究样本','Surface height · study data'):t('海面高度（示意）','Ocean height (illustration)'))+'</div>'+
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
function render(toolReadingTop=null,homeHash=location.hash){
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
  document.title='Scout Liao · '+(page==='home'?t('作品与研究','Work & Research'):names()[page]);
  const homeView = ()=>layout==='folio'?folioWall():layout?alternateWall():projectWall();
  const mast=siteBuild?root.querySelector('.folio-mast:has([data-language])'):null;
  const focused=mast?.contains(document.activeElement)?document.activeElement:null;
  const markup='<a class="skip" href="#content">'+t('跳至正文','Skip to content')+'</a><div class="sheet">'+header()+'<main id="content" tabindex="-1">'+(onCardWall?homeView():layout==='folio'?folioDetail():page==='ocean'?oceanPage():page==='tools'?toolPage():sectionPage())+'</main>'+(layout==='folio'?folioFooter():page==='home'?'':foot())+'</div>'+
    '<aside class="review-nav" aria-label="'+t('设计评审','Design review')+'"><a href="directions.html?lang='+lang+'">'+t('比较内页版式','Compare detail layouts')+' →</a>'+(page==='ocean'||page==='tools'?'<div>'+['a','b','c'].map(v=>'<a href="'+routes(page,v)+'" '+(v===edition?'aria-current="true"':'')+'>'+v.toUpperCase()+'</a>').join('')+'</div>':'')+'</aside>';
  const reel=page==='motion'&&root.querySelector('#motion-reel iframe');
  const homeRobot = page === 'home' && root.querySelector('.artist-intro .home-robot');
  if(reel)translateMotionPage(markup,reel);else root.innerHTML=markup;
  if(homeRobot){
    root.querySelector('.artist-intro h1')?.after(homeRobot);
    homeRobot.dispatchEvent(new Event('robot-redocked'));
  }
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
    const paper=root.querySelector('.paper-layout');
    const bounds=paper?.getBoundingClientRect();
    const mastHeight=root.querySelector('.folio-mast')?.offsetHeight??0;
    const projectContents=['rbd','procedural','commercial','kia','apple','edge'].includes(page);
    const toolContents=paper?.classList.contains('tool-layout');
    const readingBar=paper?.querySelector(paper.classList.contains('tool-map-layout')?'.paper-toc':'.paper-toc-toggle');
    const tocSpace=toolContents||projectContents?(readingBar?.offsetHeight??0)+18:1;
    let reading=bounds&&bounds.top<=mastHeight+tocSpace&&bounds.bottom>mastHeight+60
      ?paper.querySelector('.paper-toc [aria-current="location"]')?.hash
      :null;
    if(page==='cv' && document.getElementById(location.hash.slice(1))?.hasAttribute('data-cv-stop'))reading=location.hash;
    if(page==='home'&&location.hash==='#archive-f1160'){
      const card=root.querySelector('#archive-f1160')?.getBoundingClientRect();
      if(card&&card.bottom>mastHeight&&card.top<innerHeight)reading=location.hash;
    }
    if(page==='home' && location.hash==='#selected-work'){
      const section=root.querySelector('#selected-work');
      if(section){
        const card=section.getBoundingClientRect().bottom<=mastHeight &&
          [...root.querySelectorAll('.archive-tile')].find(tile=>{
            const box=tile.getBoundingClientRect();
            return box.bottom>mastHeight && box.top<innerHeight;
          });
        reading=card?'#'+card.id:'#selected-work';
      }
    }
    if(page==='commercial'&&reading)padSection=reading.slice(1);
    if(page==='kia'&&reading){
      const section=document.getElementById(kiaState.section);
      const rect=section.getBoundingClientRect();
      if(rect.bottom>mastHeight+tocSpace&&rect.top<innerHeight)reading='#'+section.id;
      else kiaState.section=reading.slice(1);
    }
    const keepOffset=(page==='f1160'||projectContents||toolContents)&&reading&&reading!=='#kia-credits';
    const filmTop=keepOffset?document.getElementById(reading.slice(1)).getBoundingClientRect().top:null;
    lang=lang==='zh'?'en':'zh';
    try{localStorage.setItem('als-design-language',lang);}catch{}
    updateAddress();
    if(reading&&location.protocol!=='file:')history.replaceState(history.state,'',reading);
    render(toolContents?filmTop:null);root.querySelector('[data-language]').focus({preventScroll:true});
    if(reading){
      const section=document.getElementById(reading.slice(1));
      if(filmTop!==null&&section)window.scrollBy({top:section.getBoundingClientRect().top-filmTop,behavior:'instant'});
      else section?.scrollIntoView({behavior:'instant',block:'start'});
    }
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
  if(onCardWall){
    const review=root.querySelector('.review-nav a');
    review.href='home-options.html?lang='+lang;
    review.textContent=t('比较首页方案 →','Compare homepage designs →');
    release=layout==='folio'?wireFolio(homeHash):layout?wireAlternateWall():wireWall();
  }else {
    if(pluginLab)release=wireHoudiniCase(pluginLab);
    else if(page==='commercial')release=wirePadCase(root.querySelector('[data-pad-case]'));
    else if(page==='cg')release=wireCGReel(root.querySelector('#cg-reel'));
    else if(page==='apple'||page==='edge')release=wireUnrealProject(root.querySelector('.apple-project'));
    else if(page==='motion')release=wireMotionPage();
    else if(page==='kia')release=wireKiaCase(root.querySelector('.kia-case'));
    else if(page==='procedural')release=wireModelCase(root.querySelector('.model-case'));
    else if(root.querySelector('[data-cv-sheet]'))release=wireCV(root.querySelector('[data-cv-sheet]'));
    else if(root.querySelector('[data-fx-desk]'))release=wireFxCase(root.querySelector('[data-fx-desk]'));
    else if(root.querySelector('[data-gs-lab]'))release=wireGaussianCase(root.querySelector('[data-gs-lab]'));
    else if(root.querySelector('#model-pipeline'))release=wireReconstructionCase();
    else wireViewer();
    if(layout==='folio')wireFolioModes();
  }
  if(siteBuild && page==='projects')wireProjectDirectory();
  if(layout==='folio'){
    const inverseLab=root.querySelector('[data-inverse-lab]');
    const inverse=inverseLab?wireInverseCase(inverseLab):null;
    const previous=release,stopMini=wireMiniDemos(inverse?.showCandidate),stopLinks=wireFolioNavigation();
    wireStudyReaders();
    const characters=root.querySelector('.film-characters');
    const stopCharacters=characters?wireF1160Characters(characters):null;
    const stopChapters=wireChapterPlayers(),stopFilms=wireFullFilms();
    const stopLab=root.querySelector('[data-lab-guide]')?wireParameterGuide():null;
    const outline=root.querySelector('.inverse-paper .paper-toc, .tool-layout .paper-toc');
    const stopPaper=outline?.closest('.tool-layout')?wireToolContents(outline,toolReadingTop):outline&&wirePaperContents(outline);
    const sweep=root.querySelector('[data-ocean-sweep]');
    const stopSweep=sweep?wireOceanSweep(sweep):null;
    release=()=>{stopCharacters?.();stopPaper?.();stopSweep?.();stopLab?.();stopFilms();stopChapters();previous();stopMini();inverse?.dispose();stopLinks()};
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
      errors.setAttribute('aria-valuetext',label+' · '+value+' '+t('场景单位','scene units'));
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
    expand.onclick=()=>{
      const on=wrap.classList.toggle('expanded');
      transect?.setExpanded(on);
      expand.setAttribute('aria-pressed',String(on));
      expand.setAttribute('aria-label',on?t('缩小画面','Collapse viewer'):t('放大画面','Expand viewer'));
      draw();
    };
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
render(null,routeURL.hash);
