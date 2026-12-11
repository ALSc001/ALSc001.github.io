'use strict';

let folioMeasured=false;
let oceanModeChosen=false;
let introSeen=false;
function folioModes(){
  return '<div class="folio-modes" role="group" aria-label="'+t('海面来源','Surface source')+'">'+
    [t('示意','Illustration'),t('研究样本','Study data')].map((s,i)=>'<button type="button" data-folio-mode="'+i+'" aria-pressed="'+(folioMeasured===Boolean(i))+'">'+s+'</button>').join('')+'</div>';
}
function wireFolioModes(){
  root.querySelectorAll('[data-folio-mode]').forEach(b=>b.onclick=()=>{
    const measured=b.dataset.folioMode==='1';oceanModeChosen=true;
    if(measured===folioMeasured){updateAddress();return}
    state.playing=false;folioMeasured=measured;updateAddress();render();
    root.querySelector('[data-folio-mode="'+Number(measured)+'"]').focus({preventScroll:true});
  });
}
const oceanRepo='https://github.com/ALSc001/oceanscope-workbench';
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
    '<a class="nav-contact" href="'+homeAnchor('contact')+'">'+t('联系','say hi')+'</a></nav>'+
    languageButton()+'</div></header>';
}
function homeBioLead(){
  return t('我以前在 The Mill 做广告视效，现在在德州农工大学读可视化硕士。','I worked on commercials at The Mill. Now I’m studying visualization at Texas A&amp;M University.');
}
function folioFooter(){
  const projectIndex = `<a href="${routes('projects')}">${t('项目目录','Project index')}</a>`;
  const footerLabel = t('页脚','Footer');
  if(page==='home'){
    return `<footer class="folio-colophon home-colophon" id="contact" tabindex="-1" aria-labelledby="home-contact-title">
      <div class="home-footer-body">
        <div class="home-footer-contact">
          <h2 id="home-contact-title">${t('联系我','Get in touch')}${inkDot}</h2>
          <p>${t('聊特效镜头、动态图形或流体研究，欢迎给我写信。','For FX shots, motion design or fluid research, send me an email.')}</p>
          <a class="home-footer-email" href="mailto:${studioEmail}"><span>${studioEmail}</span><span aria-hidden="true">↗</span></a>
        </div>
        <div class="home-footer-notes">
          <section>
            <h3>${t('近况','Now')}</h3>
            <div><p>${t('我正在为海洋重建与预测生成训练数据，也在 Houdini 里重放海浪和牛奶倾倒，检验模型从视频推算出的参数。','I’m generating training data for ocean reconstruction and forecasting, and replaying waves and milk pours in Houdini to test the parameters a model reads from video.')}</p>
            <a href="${routes('tools')}">Fluid Parameter Lab <span aria-hidden="true">→</span></a></div>
          </section>
          <section>
            <h3>${t('关于我','About')}</h3>
            <div><p>${t('我从动画和视效制作转向技术美术与图形学研究，目前在德州农工大学攻读可视化硕士。','I moved from animation and VFX into technical art and graphics research. I’m pursuing a master’s in Visualization at Texas A&amp;M University.')}</p>
            <a href="${routes('cv')}">${t('看履历','View CV')} <span aria-hidden="true">→</span></a></div>
          </section>
        </div>
      </div>
      <div class="home-footer-end"><span>ALSc001</span><nav aria-label="${footerLabel}">${projectIndex}<a href="${portfolioArchive}" target="_blank" rel="noopener">${t('旧站','Previous site')} <span aria-hidden="true">↗</span></a></nav></div>
    </footer>`;
  }
  return `<footer class="folio-colophon"><span>ALSc001</span><nav aria-label="${footerLabel}">${projectIndex}<a href="${routes('cv')}">CV</a></nav></footer>`;
}
function folioHero(){
  const name='Scout Liao';
  const letters=[...name].map((c,i)=>c===' '?' ':'<span style="--order:'+i+'">'+c+'</span>').join('');
  const entrance=introSeen?'':' enter';introSeen=true;
  return '<section class="artist-intro'+entrance+'" aria-labelledby="artist-name"><p class="artist-role"><strong class="artist-byline" lang="zh-CN" translate="no">廖雪帆</strong> <span class="artist-identities"><a href="'+routes('vfx')+'">'+t('VFX 艺术家','VFX Artist')+'</a><a href="'+(siteBuild?routes('researchTools'):routes('home').replace(/&filter=[^&]*/,'')+'&filter=research#work')+'">'+t('可视化硕士研究生','Master’s Student in Visualization')+'</a></span></p>'+
    '<h1 id="artist-name" lang="en" aria-label="'+name+'" translate="no"><span aria-hidden="true">'+letters+'</span></h1>'+
    '<div class="artist-bio"><p>'+homeBioLead()+'</p><p>'+t('我用 Houdini 为团队生成多机位海浪数据。用我开发的 OceanScope 点一个浪尖，就能看到重建的海面比模拟水面高了多少或低了多少。','I generate multiview wave simulations in Houdini for our research team. In OceanScope, a tool I built, you can pick a crest and see how far the reconstruction sits above or below the simulated surface.')+'</p></div>'+
    (siteBuild?document.getElementById('home-entries-'+lang).innerHTML:
    '<div class="artist-actions"><span class="artist-status"><i aria-hidden="true"></i>'+t('两项研究进行中','Two studies in progress')+'</span>'+
    '<a href="'+routes('cv')+'">'+t('看履历','View CV')+' →</a>'+
    '<a class="selected-work-link" href="#selected-work"><span>'+t('影视与商业作品','VFX & commercial work')+'</span> <i aria-hidden="true">↓</i></a></div>'+
    '')+
    '</section>';
}

function archiveCard(){
  const cover=siteBuild?siteAsset('fx/f1160-cover.webp'):'../../public/fx/f1160-cover.webp';
  return `<section id="archive" class="archive-card" data-section="fx" tabindex="-1" aria-labelledby="archive-heading">
    <div class="archive-lead"><figure><img src="${cover}" width="760" height="681" loading="lazy" alt="${t('《F1160》中两个机器人在雪地相遇。','Two robots meet in the snow in F1160.')}"><figcaption>F1160 · ${t('毕业作品','Graduation film')}</figcaption></figure>
    <div class="archive-copy">
    <h2 id="archive-heading">${t('演示片','Demo reels')}${inkDot}</h2>
      <nav id="archive-reels" class="case-path-links archive-reels" aria-label="${t('三支演示片','Demo reels')}"><a data-fixed-view href="${routes('fx')}#fx-reel">FX Demo Reel <small>1:52</small> →</a><a data-fixed-view href="${cgReelURL()}">CG Generalist Demo Reel <small>2:24</small> →</a><a data-fixed-view href="${routes('motion')}#motion-reel">Motion Graphics Demo Reel <small>1:20</small> →</a></nav>
    </div></div>
    <h2 id="selected-work" tabindex="-1">${t('影视与商业作品','VFX & commercial work')}</h2>
    <div class="archive-grid">${archiveProjects().map(archiveTile).join('')}<a class="archive-more" href="${routes('projects')}"><span class="artist-role">${t('更多作品','More work')}</span><b>${t('项目目录','Project index')} <span aria-hidden="true">→</span></b><span class="archive-more-note">${t('包括《潮·跃》《追光：东京之路》在内的全部项目，可以按技能查找。','Every project, including Aim High and Chasing the Light, searchable by skill.')}</span></a></div></section>`;
}

function archiveProjects(){
  return [
    {id:'f1160',title:'F1160',shot:'f1160-shot2',wipeLeft:0,kind:t('毕业短片 · 镜头 2','Graduation film · Shot 2'),
      cues:[{frame:13,label:t('双机同框','Both robots'),image:'fx/f1160-shot2-frame13.webp'}],
      note:t('这是我 2022 年毕业短片里的雪地追逐镜头。两台机器人同框时，可以看到我画在金属外壳上的磨损和划痕。','This shot comes from the chase in my 2022 graduation film. When the two robots share the frame, you can see the wear and scratches I painted on their metal shells.'),
      views:[{name:t('成片','Final'),image:'fx/f1160-shot2-frame51.webp',crop:'upper',query:'&shot=f1160-shot2&pass=final'},
        {name:t('白模','Clay'),image:'fx/f1160-shot2-frame51.webp',crop:'lower',query:'&shot=f1160-shot2&pass=clay'}]},
    {id:'rbd',title:t('《失控玩家》镜头复现','Free Guy shot recreation'),shot:'free-guy-rbd',wipeLeft:0,kind:t('个人练习 · Houdini RBD','Personal study · Houdini RBD'),
      note:t('2024 年，我用《失控玩家》里红车破墙的一幕练习刚体特效。我重建了墙面，用 Houdini 模拟撞击时飞散的碎块。','In 2024 I recreated the red car crashing through a wall in Free Guy as a personal FX study. I rebuilt the wall and simulated the flying debris in Houdini.'),
      views:[{name:t('左幅','Left panel'),image:'archive/free-guy-f30.webp',crop:'left',query:'&pass=left'},
        {name:t('右幅','Right panel'),image:'archive/free-guy-f30.webp',crop:'right',query:'&pass=right'}]},
    {id:'procedural',title:'Sci-Fi Gun',kind:t('程序化建模 · Houdini HDA','Procedural modeling · Houdini HDA'),
      note:t('2024 年，我在 Houdini 开发了一个程序化科幻道具建模工具。同一套控件可以改变模型轮廓。贴图、灯光和 Arnold 渲染也由我完成。','In 2024 I built a Houdini tool for modeling sci-fi props. One set of controls changes the silhouette. I also created the materials, lit the model and rendered it in Arnold.'),
      views:[{name:t('最终材质','Final look'),image:'sci-fi-gun/cover.jpg',query:'&hdaFrame=54'},
        {name:t('参数对照','HDA comparison'),image:'archive/hda-29.webp',query:'&hdaFrame=72'}]},
    {id:'commercial',title:'OnePlus Pad',kind:t('产品广告 · The Mill','Product film · The Mill'),
      note:t('2023 年，我在 The Mill VFX 团队参与了 OnePlus Pad 广告。我负责机身刻字和笔尖倒影这两个特写的灯光、动画与合成。','I worked on the 2023 OnePlus Pad film with the VFX team at The Mill. I lit, animated and composited two close-ups of the engraved lettering and the stylus reflection.'),
      views:[{name:t('机身刻字','Engraving'),image:'oneplus-pad/clip-1.webp',query:'&padClip=1'},
        {name:t('笔尖倒影','Stylus reflection'),image:'oneplus-pad/clip-2.webp',query:'&padClip=2'}]},
    {id:'kia',title:'Kia',kind:t('汽车广告','Automotive campaign'),
      note:t('2022 至 2023 年在 The Mill 工作期间，我参与了起亚汽车广告的城市篇和森林篇。这两段镜头的贴图、灯光、动画和特效合成由我负责。','During my time at The Mill in 2022–2023, I worked on the city and forest films for Kia. I handled texturing, lighting, animation and FX compositing for the two shots featured here.'),
      views:[{name:t('城市篇','City'),image:'kia/city.webp',query:'&cut=city'},
        {name:t('森林篇','Forest'),image:'kia/forest.webp',query:'&cut=forest'}]},
    {id:'motion',title:t('动态图形','Motion Graphics'),kind:t('演示片 · 2022–2025','Demo reel · 2022–2025'),
      note:t('这支演示片收录了我为动画剧集和产品广告做的动态图形，包括《凸变英雄X》的片名动画，以及我在 The Mill 参与的 OnePlus 广告镜头。','This reel brings together my motion design for animation and advertising, including title animation for To Be Hero X and product shots I worked on at The Mill for OnePlus.'),
      views:[{name:'Motion Graphics Demo Reel',image:'motion-graphics/showreel.webp'}]},
    {id:'apple',title:t('Apple 广告复现','Recreating an Apple commercial'),kind:t('Unreal · 广告复现','Unreal · commercial recreation'),breakdown:'#apple-process',
      note:t('2025 年，我在 Unreal 里复现了一支 Apple 广告。我重建了街景，还为镜头里的监控摄像头建模，在 Maya 里做了能让摄像头转动的绑定。','I recreated an Apple commercial in Unreal in 2025. I rebuilt the street scene, modeled the surveillance cameras and rigged them in Maya so they could turn.'),
      views:[{name:t('成片','Film'),image:'apple-commercial/poster.webp',anchor:'#full-film'},
        {name:t('摄像头绑定','Camera rig'),image:'apple-commercial/plate-9.webp',anchor:'#apple-camera-rig'}]},
    {id:'edge',title:'Edge of Time',kind:t('Unreal · 独立短片','Unreal · independent short'),breakdown:'#edge-rig',
      note:t('2020 年，我独立制作了这部 Unreal 短片。我在 Maya 里为角色做绑定，用 Quixel 素材搭建森林，也完成了片中两个人物的动画。','I made this independent short in Unreal in 2020. I rigged the characters in Maya, built the forest with Quixel assets and animated the two figures.'),
      views:[{name:t('林中人物','Forest'),image:'edge-of-time/forest.webp',query:'&filmTime=195',anchor:'#full-film'},
        {name:t('桌上纸鹤','Paper crane'),image:'edge-of-time/paper.webp',query:'&filmTime=28',anchor:'#full-film'}]}
  ];
}

const archiveChoice={};
const archiveCuts={f1160:50,rbd:50};
const archiveFrames={f1160:13,rbd:30};
function archiveAsset(file){return (siteBuild?siteBase:'../../public/')+file}
function archiveWipe(project,shot){
  const left=project.views[project.wipeLeft],right=project.views[1-project.wipeLeft],cut=archiveCuts[project.id];
  const cues=project.cues||[];
  const still=(cues.find(c=>c.frame===archiveFrames[project.id])||cues[0])?.image;
  const plane=view=>`<span class="archive-plane"><img loading="lazy" draggable="false" alt="" src="${archiveAsset(still||view.image)}" data-crop="${view.crop}"><canvas hidden aria-hidden="true" data-crop="${view.crop}"></canvas></span>`;
  const ticks=cues.map(c=>`<i style="left:${100*(c.frame-shot.start)/(shot.count-1)}%"></i>`).join('');
  const slider=`<input type="range" min="${shot.start}" max="${shot.start+shot.count-1}" value="${archiveFrames[project.id]}" step="1" aria-label="${project.title} · ${t('镜头时间轴','Shot timeline')}">`;
  return `<div class="archive-screen archive-wipe" style="--cut:${cut}%">
    ${plane(right)}${plane(left)}
    <span class="archive-divider" aria-hidden="true"></span>
    <div class="archive-handle" role="slider" tabindex="0" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${cut}" aria-label="${project.title} · ${t('拖动分隔线对照画面','Drag to compare the two views')}" aria-describedby="archive-note-${project.id}"><span aria-hidden="true">↔</span></div>
    <small class="archive-frame-status" role="status"></small></div>
    <label class="archive-time"><span>${t('帧','Frame')}</span><span class="archive-track">${slider}${ticks?`<span class="archive-track-ticks" aria-hidden="true">${ticks}</span>`:''}</span><output></output></label>
    ${cues.length?`<div class="archive-cues" role="group" aria-label="${t('镜头关键帧','Shot keyframes')}">${cues.map(c=>`<button type="button" data-archive-cue="${c.frame}" aria-pressed="${c.frame===archiveFrames[project.id]}"><span><b>${c.frame}</b> ${c.label}</span></button>`).join('')}</div>`:''}`;
}
function archiveBreakdown(project,index){
  const anchor={commercial:'#pad-shots',kia:'#kia-shots',procedural:'#hda-comparison',motion:'#motion-reel'}[project.id]||'';
  const view=project.views[index];
  return routes(project.id)+(view.query||'')+(view.anchor||anchor);
}
function archiveFilmURL(project,index){
  if(project.id==='kia')return routes('kia')+project.views[index].query+'#full-film';
  return routes(project.id)+(project.id==='motion'?'#motion-2d':'#full-film');
}
function archiveTile(project){
  const {id,title,kind,note,views}=project;
  const selected=archiveChoice[id]||0;
  const href=archiveBreakdown(project,selected);
  const filmHref=archiveFilmURL(project,selected);
  const entry=id==='kia'?`data-archive-film href="${filmHref}"`:`${id==='apple'?'data-astro-reload ':''}href="${href}"`;
  const image=views[selected];
  let preview;
  if(project.wipeLeft!==undefined){
    preview=archiveWipe(project,fxShots().find(s=>s.id===project.shot));
  }else if(id==='motion'){
    preview=`<div class="archive-screen"><a data-fixed-view href="${href}" aria-label="${t('观看动态图形演示片，1 分 20 秒','Watch the Motion Graphics Demo Reel, 1 minute 20 seconds')}"><img loading="lazy" src="${archiveAsset(image.image)}" alt=""><span class="archive-reel-duration" aria-hidden="true">▶  1:20</span></a></div>`;
  }else{
    preview=`<div class="archive-screen"${id==='apple'&&selected===1?' hidden':''}><a data-fixed-view ${entry} tabindex="-1"><img loading="lazy" src="${archiveAsset(image.image)}" alt="${title} · ${image.name}"></a></div>${id==='apple'?appleRigDemo(selected!==1):''}
      <div class="archive-choices" role="group" aria-label="${title} · ${t('选择预览','Select preview')}">${views.map((v,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===selected}"><span>${v.name}</span></button>`).join('')}</div>`;
  }
  return `<article class="archive-tile" id="archive-${id}" data-archive-project="${id}">
    <header><p class="artist-role">${kind}</p><h3><a ${id==='procedural'?`data-fixed-shot href="${routes(id)}"`:`data-fixed-view ${entry}`}>${title}</a></h3></header>
    <div class="archive-body">${preview}<p class="archive-note" id="archive-note-${id}">${note}</p>
    <div class="archive-links"><a class="archive-open" data-fixed-view href="${project.breakdown?routes(id)+project.breakdown:href}">${id==='motion'?t('观看演示片','Watch demo reel'):t('看拆解','Breakdown')} <span aria-hidden="true">→</span></a><a class="archive-film-link" data-archive-film href="${filmHref}">${id==='motion'?t('浏览作品','Browse clips'):id==='f1160'?f1160CutLabel():id==='rbd'?t('成片与制作拆解 · 1:02','Full shot & breakdown · 1:02'):id==='procedural'?t('看成片','Final render'):t('看全片','Full film')} <span aria-hidden="true">→</span></a></div></div></article>`;
}

function wireArchiveWipe(tile,project){
  const stage=tile.querySelector('.archive-wipe'),handle=stage.querySelector('.archive-handle');
  const shot=fxShots().find(s=>s.id===project.shot),timeline=tile.querySelector('.archive-time input');
  const video=document.createElement('video'),planes=[...stage.querySelectorAll('canvas')];
  const status=stage.querySelector('.archive-frame-status'),posterFrame=shot.entryFrame??homeFxFrame;
  const cues=[...tile.querySelectorAll('[data-archive-cue]')];
  const images=planes.map(canvas=>canvas.previousElementSibling);
  video.muted=true;video.playsInline=true;video.preload='auto';
  let detach=null,showingStill=false;
  function presentStill(){
    if(!showingStill||!images.every(image=>image.complete&&image.naturalWidth))return;
    for(const canvas of planes)canvas.hidden=true;
    status.textContent='';
  }
  function stillFailed(){
    if(showingStill)status.textContent=t('点「双机同框」重新载入','Tap Both robots to reload.');
  }
  for(const image of images){image.onload=presentStill;image.onerror=stillFailed}
  function updateLinks(){
    const origin=project.id==='f1160'?'&from=archive-f1160&filmCut='+archiveCuts.f1160:'';
    const url=routes(project.id)+project.views[archiveChoice[project.id]||0].query+origin+'&shotFrame='+archiveFrames[project.id]+'#breakdown';
    for(const link of tile.querySelectorAll('[data-fixed-view]'))link.href=url;
  }
  function seek(){
    if(video.readyState>=1)video.currentTime=(archiveFrames[project.id]-shot.start+.25)/shot.fps;
  }
  video.onloadedmetadata=seek;
  video.onseeked=()=>{
    if(showingStill||video.seeking||video.readyState<2)return;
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
    if(!showingStill)status.textContent=t('未能载入，拖动时间轴重试','Couldn’t load the shot. Scrub to retry.');
  };
  function frame(requested=false){
    const n=archiveFrames[project.id]=Number(timeline.value);
    for(const cue of cues)cue.setAttribute('aria-pressed',String(Number(cue.dataset.archiveCue)===n));
    tile.querySelector('.archive-time output').textContent=n+' / '+shot.count;
    timeline.setAttribute('aria-valuetext',t('第 '+n+' 帧，共 '+shot.count+' 帧','Frame '+n+' of '+shot.count));
    updateLinks();
    const still=project.cues?.find(c=>c.frame===n)?.image;
    showingStill=Boolean(still);
    if(still){
      const src=archiveAsset(still);
      status.textContent=t('正在载入第 '+n+' 帧…','Loading frame '+n+'…');
      for(const image of images){
        if(requested){image.fetchPriority='high';image.loading='eager'}
        if(image.getAttribute('src')!==src||(requested&&image.complete&&!image.naturalWidth))image.src=src;
      }
      presentStill();
      return;
    }
    if(!cues.length&&!detach&&n===posterFrame)return;
    if(!detach){
      status.textContent=t('正在载入镜头…','Loading shot…');
      detach=attachFxClip(video,fxMedia(shot.id+'.mp4'));
    }
    seek();
  }
  let drag;
  timeline.oninput=()=>frame(true);
  for(const cue of cues)cue.onclick=()=>{
    timeline.value=cue.dataset.archiveCue;frame(true);updateAddress();
  };
  const left=project.wipeLeft,right=1-left;
  function reveal(value){
    const cut=Math.max(0,Math.min(100,Math.round(value)));
    archiveCuts[project.id]=cut;
    stage.style.setProperty('--cut',cut+'%');
    handle.setAttribute('aria-valuenow',String(cut));
    handle.setAttribute('aria-valuetext',project.views[left].name+' '+cut+'%, '+project.views[right].name+' '+(100-cut)+'%');
    const selected=cut===50?0:cut>50?left:right;
    archiveChoice[project.id]=selected;
    updateLinks();
  }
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
  return ()=>{for(const image of images){image.onload=image.onerror=null}video.onloadedmetadata=video.onseeked=video.onerror=null;detach?.()};
}

function wireArchiveTiles(){
  const dispose=[];
  for(const project of archiveProjects()){
    const tile=root.querySelector('[data-archive-project="'+project.id+'"]');
    if(project.id==='motion')continue;
    if(project.wipeLeft!==undefined){dispose.push(wireArchiveWipe(tile,project));continue}
    const buttons=tile.querySelectorAll('[data-choice]'),img=tile.querySelector('.archive-screen img');
    const rig=tile.querySelector('apple-camera-rig'),screen=tile.querySelector('.archive-screen');
    function show(index){
      if(rig){
        const active=archiveChoice[project.id]===1 && index===1;
        rig.hidden=!active;screen.hidden=active;
      }
      const view=project.views[index];
      img.src=archiveAsset(view.image);img.alt=project.title+' · '+view.name;img.dataset.crop=view.crop||'full';
    }
    for(const [i,button] of buttons.entries()){
      button.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
      button.onpointerleave=()=>show(archiveChoice[project.id]||0);
      button.onclick=()=>{
        archiveChoice[project.id]=i;show(i);
        for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));
        for(const link of tile.querySelectorAll('[data-fixed-view],[data-archive-film]')){
          if(project.breakdown && link.classList.contains('archive-open'))continue;
          link.href=link.hasAttribute('data-archive-film')?archiveFilmURL(project,i):archiveBreakdown(project,i);
        }
      };
    }
  }
  return ()=>dispose.forEach(stop=>stop());
}

function oceanErrorChart(){
  const samples=window.oceanFrameErrors();
  const ceiling=Math.ceil(Math.max(...samples.map(s=>s.mean||0))/.005)*.005||.005;
  const bars=samples.map(s=>'<span style="--height:'+(100*(s.mean||0)/ceiling)+'%"><i></i><small>'+s.frame+'</small></span>').join('');
  return '<figure class="ocean-error" data-tile-interactive><figcaption>'+t('平均绝对高度差','Mean absolute height difference')+'</figcaption>'+
    '<div class="error-plot-row"><p><strong data-error-value></strong><small>'+t('场景单位','scene units')+'</small></p>'+
    '<div class="error-bars" data-inspect-errors tabindex="0" role="slider" aria-label="'+t('按采样帧查看高度差','Inspect height difference by frame')+'" aria-valuemin="0" aria-valuemax="'+(samples.length-1)+'">'+bars+'</div></div></figure>';
}

const oceanProbe={row:22,column:57};

function oceanCardProfile(){
  const labels=folioMeasured?[t('参考高度','Reference'),t('重建高度','Reconstruction'),t('高度差','Difference')]:[t('探针高度','Probe height'),t('剖线波峰','Highest crest'),t('剖线波谷','Lowest trough')];
  return `<section class="ocean-card-profile" data-ocean-transect data-card-profile data-tile-interactive aria-labelledby="card-profile-title">
    <header><h3 id="card-profile-title">${t('剖线读数','Transect profile')}</h3>
      <label class="ocean-row-control"><span>${t('剖线行','Row')}</span><input data-ocean-row type="range" min="1" max="${window.oceanSamples.height}" value="${oceanProbe.row+1}"><output></output></label></header>
    <div class="paper-profile"><canvas aria-hidden="true"></canvas><input type="range" min="1" max="${window.oceanSamples.width}" aria-label="${t('沿剖面移动探针','Move probe along the profile')}"></div>
    <div class="ocean-trace-caption">${folioMeasured?'<div class="paper-profile-key"><span>'+t('参考','Reference')+'</span><span>'+t('重建','Reconstruction')+'</span></div>':'<span>'+t('示意高度 · 无量纲','Schematic · unitless height')+'</span>'}<span data-col-label></span></div>
    <dl class="ocean-card-reads">${['a','b','d'].map((key,i)=>'<div><dt>'+labels[i]+'</dt><dd data-read-'+key+'>—</dd></div>').join('')}</dl>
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
    let tap=null,dragId=null;
    const withinTap=e=>Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<=8;
    control.onpointerdown=e=>{
      if(!e.isPrimary){tap=null;return}
      if(e.button!==0)return;
      // On the inline surface, wait for a tap to finish so native scrolling can win.
      if(control===overlay&&e.pointerType==='touch'&&!overlay.closest('.viewer.expanded')){
        tap=e;return;
      }
      dragId=e.pointerId;
      e.preventDefault();control.setPointerCapture(e.pointerId);if(control===probe)probe.focus({preventScroll:true});
      pause();hoverColumn=null;move(e);
    };
    control.onpointermove=e=>{
      if(tap?.pointerId===e.pointerId&&!withinTap(e))tap=null;
      if(dragId===e.pointerId){move(e);return}
      if(control===probe&&e.pointerType==='mouse'&&!e.buttons){
        const col=columnAt(e);if(hoverColumn!==col){hoverColumn=col;redraw()}
      }
    };
    control.onpointerup=e=>{
      if(tap?.pointerId!==e.pointerId)return;
      if(withinTap(e)){pause();hoverColumn=null;move(e);updateAddress()}
      tap=null;
    };
    control.onpointercancel=e=>{if(tap?.pointerId===e.pointerId)tap=null};
    control.onlostpointercapture=e=>{
      if(tap?.pointerId===e.pointerId)tap=null;
      if(dragId===e.pointerId){dragId=null;updateAddress()}
    };
  }
  probe.onpointerleave=probe.onblur=()=>{if(hoverColumn!==null){hoverColumn=null;redraw()}};
  probe.onkeydown=()=>{if(hoverColumn!==null){hoverColumn=null;redraw()}};
  probe.oninput=()=>{oceanProbe.column=Number(probe.value)-1;hoverColumn=null;pause()};
  rowControl.oninput=()=>{oceanProbe.row=Number(rowControl.value)-1;hoverColumn=null;pause()};
  const shareArea=card?section.closest('.folio-ocean'):section;
  const share=shareArea.querySelector('[data-share-transect]');
  // Consume the full-screen drag so the next tap can immediately activate a control.
  function consumeTouch(e){e.preventDefault()}
  function setExpanded(on){
    if(on)overlay.addEventListener('touchstart',consumeTouch,{passive:false});
    else overlay.removeEventListener('touchstart',consumeTouch);
  }
  const stopSharing=share&&wireViewCopy(shareArea,share,'oceanscope-card',pause);
  return {draw,setExpanded,dispose(){setExpanded(false);stopSharing?.()}};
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

const studyStages=new Map();
function studyPipeline(id,title,steps){
  const selected=studyStages.get(id)??0;
  return `<section class="study-pipeline" data-study-pipeline="${id}" aria-label="${title}"><h2>${title}</h2>
    <div class="chapter-steps" role="group" aria-label="${t('选择流程阶段','Select a pipeline stage')}">${steps.map(([name,,signal],i)=>`<button type="button" data-stage="${i}" aria-controls="${id}-${i}" aria-pressed="${i===selected}">${signal?`<small>${signal}</small>`:''}${name}</button>`).join('')}</div>
    ${steps.map(([name,detail],i)=>`<div id="${id}-${i}" class="chapter-note" ${i===selected?'':'hidden'}><h3>${name}</h3><p>${detail}</p></div>`).join('')}</section>`;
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
    buttons.forEach((button,i)=>button.onclick=()=>{
      studyStages.set(diagram.dataset.studyPipeline,i);
      buttons.forEach((item,j)=>{item.setAttribute('aria-pressed',String(i===j));notes[j].hidden=i!==j});
    });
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
function guideClock(seconds){
  return Math.floor(seconds/60)+':'+String(Math.floor(seconds)%60).padStart(2,'0');
}
function chapterPlayer(id,title,file,chapters,poster=file+'.webp',playOnSelect=false,options={}){
  const memory=guideMemory.get(id),selected=memory?.index??Math.max(0,chapters.findLastIndex(c=>c[0]<=(options.start||0)));
  return `<section class="chapter-player" id="${id}" data-guide data-start="${options.start||0}" ${playOnSelect?'data-full-film':''} aria-label="${title}">
    <h2>${title}</h2><video controls playsinline preload="metadata" poster="${archiveAsset(poster)}" ${playOnSelect?'data-chapter-src':'src'}="${archiveAsset(file+'.mp4')}" aria-label="${title}">${options.tracks||''}</video>
    <div class="chapter-steps" role="group" aria-label="${t('选择步骤','Select a step')}">${chapters.map(([time,label],i)=>`<button type="button" data-time="${time}" aria-pressed="${i===selected}"><small>${guideClock(time)}</small>${label}</button>`).join('')}</div>
    ${chapters.map(([,label,body],i)=>`<div class="chapter-note" ${i===selected?'':'hidden'}><h3>${label}</h3><p>${body}</p></div>`).join('')}</section>`;
}
function wireChapterPlayers(){
  const releases=[];
  root.querySelectorAll('[data-guide]').forEach(section=>{
    const video=section.querySelector('video'),buttons=[...section.querySelectorAll('[data-time]')],notes=section.querySelectorAll('.chapter-note');
    const prior=guideMemory.get(section.id);
    const source=video.dataset.chapterSrc;
    let pending=source?prior:null;
    function holdGuide(event){
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!event.target.closest('[data-hold-guide]'))return;
      if(pending)pending.playing=false;
      video.pause();
    }
    section.addEventListener('click',holdGuide);
    function display(index){
      buttons.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===index));
        if(notes[i])notes[i].hidden=i!==index;
      });
    }
    // Featured excerpts have gaps where the film is outside either selection.
    const excerpts=buttons.some(b=>b.hasAttribute('data-end'));
    const indexAt=time=>excerpts
      ?buttons.findIndex(b=>time>=Number(b.dataset.time)&&time<Number(b.dataset.end))
      :Math.max(0,buttons.findLastIndex(b=>time+.04>=Number(b.dataset.time)));
    const scrub=section.querySelector('[data-guide-scrub]'),clock=section.querySelector('[data-guide-clock]');
    function sync(){
      if(pending)return;
      display(indexAt(video.currentTime));
      if(!scrub||!Number.isFinite(video.duration))return;
      scrub.disabled=false;
      scrub.max=video.duration;
      scrub.value=video.currentTime;
      const time=guideClock(video.currentTime)+' / '+guideClock(video.duration);
      scrub.setAttribute('aria-valuetext',time);
      clock.textContent=time;
    }
    if(scrub){
      scrub.oninput=()=>{video.currentTime=Number(scrub.value);sync()};
      video.addEventListener('loadedmetadata',sync);
      sync();
    }
    function cue(time,playing){
      if(source&&video.readyState<1){pending={time,playing};return}
      video.currentTime=time;
      if(playing)video.play().catch(()=>{});
    }
    function restoreCue(){
      if(!pending)return;
      const {time,playing}=pending;
      pending=null;
      cue(time,playing);
    }
    video.addEventListener('loadedmetadata',restoreCue);
    buttons.forEach((b,i)=>b.onclick=()=>{display(i);cue(Number(b.dataset.time),!!source)});
    const detach=source&&attachFxClip(video,source,true);
    if(!source&&(prior||Number(section.dataset.start)))cue(prior?.time??Number(section.dataset.start),prior?.playing??false);
    video.ontimeupdate=video.onseeked=sync;
    releases.push(()=>{
      video.ontimeupdate=video.onseeked=null;
      section.removeEventListener('click',holdGuide);
      video.removeEventListener('loadedmetadata',restoreCue);
      if(scrub){video.removeEventListener('loadedmetadata',sync);scrub.oninput=null}
      const time=pending?.time??video.currentTime;
      guideMemory.set(section.id,{time,index:indexAt(time),playing:pending?.playing??(!video.paused&&!video.ended)});
      if(detach)detach();else video.pause();
    });
  });
  return ()=>releases.forEach(fn=>fn());
}
function toolLayout(chapters,content,hasFlowMap=false){
  return `<div class="paper-layout tool-layout${hasFlowMap?' tool-map-layout':''}">${paperContents(chapters,t('本页目录','On this page'))}<div class="paper-body">${content}</div></div>`;
}
function wireToolContents(nav,initialTop){
  const stopContents=wirePaperContents(nav);
  const body=nav.nextElementSibling;
  let watch=null;
  function stopWatching(){watch?.disconnect();watch=null}
  function followAnchor(top){
    stopWatching();
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!body.contains(target))return;
    // A milk gallery or workflow above a deep link is initially empty while React loads.
    const pending=[...body.querySelectorAll('milk-lab-part:empty')].filter(host=>
      host.compareDocumentPosition(target)&Node.DOCUMENT_POSITION_FOLLOWING);
    if(!pending.length)return;
    watch=new MutationObserver(()=>{
      if(!target.isConnected){stopWatching();return}
      const position=top??parseFloat(getComputedStyle(target).scrollMarginTop);
      window.scrollBy({top:target.getBoundingClientRect().top-position,behavior:'instant'});
      if(pending.every(host=>host.firstElementChild))stopWatching();
    });
    pending.forEach(host=>watch.observe(host,{childList:true}));
  }
  const controller=new AbortController(),options={passive:true,signal:controller.signal};
  window.addEventListener('hashchange',()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(target?.hasAttribute('data-paper-stop')&&body.contains(target)){
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
    followAnchor(null);
  },options);
  for(const event of ['pointerdown','wheel','touchmove','keydown']){
    window.addEventListener(event,stopWatching,options);
  }
  followAnchor(initialTop);
  return ()=>{controller.abort();stopWatching();stopContents()};
}
function oceanFilmPath(){return 'oceanscope-guide/'+t('tool-demo-zh','tool-demo')}
function oceanCase(){
  const status=t('公开演示','Public demo');
  const lead=t('同一片海面，重建保留了哪些波峰？逐帧对照参考水面与重建结果。','Which crests survive reconstruction? Compare the reference and reconstructed surfaces, one frame at a time.');
  const content='<header id="ocean-overview" class="case-head ocean-head"><div class="ocean-status"><span>'+status+'</span></div>'+
    '<h1 translate="no">OceanScope</h1><p>'+lead+'</p><p>'+t('OceanScope 是我为海洋重建与预测研究开发的浏览器分析工具。我们从同步的多视角图像研究动态海面，并尝试用较早时刻的观测预测后续变化。Houdini 模拟给出参考几何。我把参考水面和模型输出对齐到同一帧、同一坐标，在工具中量出波峰的高度差，再保存测点，让其他人也能复查。','I built OceanScope to evaluate model outputs in our ocean reconstruction and forecasting research. We investigate how to recover a moving sea surface from synchronized camera views and predict its later shape. A Houdini simulation supplies reference geometry. OceanScope compares the reference and model output at the same frame and coordinates, measures how far a crest is off, and saves the probe so another reviewer can reproduce the comparison.')+'</p><div class="case-path-links"><a class="case-next" href="'+actualDemo()+'">'+t('启动 OceanScope','Launch OceanScope')+' ↗</a><a href="'+routes('research',edition,'reconstruction')+'">'+t('关联研究','Related study')+' →</a><a href="'+oceanRepo+'/issues">'+t('提交反馈','Send feedback')+' ↗</a></div></header>'+
    (typeof oceanResearchFigures==='undefined'?'':'<section id="ocean-observations" class="ocean-research-figures"><h2>'+t('从观测到误差','From observation to error')+'</h2><div>'+oceanResearchFigures.map(f=>'<figure><img src="'+archiveAsset('oceanscope-guide/'+f.img+'.webp')+'" alt="'+t(...f.title)+'"><figcaption><h3>'+t(...f.title)+'</h3><p>'+t(...f.text)+'</p></figcaption></figure>').join('')+'</div></section>')+
    chapterPlayer('ocean-workflow',t('OceanScope 工具演示 · 1:34','OceanScope tool demo · 1:34'),oceanFilmPath(),
      typeof oceanCaseSteps==='undefined'?[[0,t('平缓海况 · 第 1049 帧','Gentle sea · frame 1049'),lead]]:oceanCaseSteps.map((s,i)=>[i===0?0:s.time,t(...s.name),t(...s.finding)]),'oceanscope-guide/start.webp')+
    (siteBuild?'<section id="ocean-flow" class="ocean-steps-entry"><h2>'+t('波峰测量流程','Crest measurement workflow')+'</h2><ocean-case-flow lang="'+lang+'" data-media="'+archiveAsset('oceanscope-guide/')+'"><a href="'+siteAsset('oceanscope-review/'+lang+'.html')+'#step-0">'+t('打开逐步图解','Open the illustrated walkthrough')+' →</a></ocean-case-flow></section>':'');
  if(!siteBuild)return content;
  return toolLayout([
    ['ocean-overview',t('工具简介','Overview'),[['ocean-observations',t('测量原理','Measurement method')]]],
    ['ocean-workflow',t('工具演示','Video walkthrough')],
    ['ocean-flow',t('波峰测量流程','Crest measurement')]
  ],content,true);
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
    find('output').textContent=t('帧 ','Frame ')+number;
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

const panelFilmPath='parameter-lab/panel-v005';
const milkPanelStart=115;
function panelTracks(film=panelFilmPath){
  return ['zh','en'].map(code=>`<track kind="captions" srclang="${code}" label="${code==='zh'?'中文':'English'}" src="${archiveAsset(film+'-'+code+'.vtt')}" ${lang==='zh'&&code==='zh'?'default':''}>`).join('');
}
function panelFilm(id,milk=false){
  const chapters=[
    [0,t('海洋基准','Ocean baseline'),t('从参考海面估计振幅、风速和风向。','Estimate amplitude, wind speed and wind direction from the reference surface.')],
    [35,t('手动调整','Edit a draft'),t('复制一组候选，只改风向，再恢复原设置。','Copy a candidate, change its wind direction and restore the draft.')],
    [55,t('候选对照','Compare candidates'),t('在同一帧比较五组候选的回放与频谱误差。','Compare the replays and spectral errors of five candidates at the same frame.')],
    [95,t('训练回放','Training replays'),t('按案例查找已记录的训练回放。','Look up a recorded training replay by case.')],
    [milkPanelStart,t('牛奶估位','Milk estimate'),t('从 A 机的倾倒视频估计喷口位置。','Estimate the nozzle position from a pour in camera A.')],
    [145,t('D 机验证','Camera D check'),t('对照 p10 的居中基线、预测回放和参考奶流。','Compare the centered baseline, predicted replay and reference stream for p10.')]
  ];
  return chapterPlayer(id,t('Houdini 面板实操 · 海洋与牛奶 · 3:00','Houdini panel demo · Ocean and milk · 3:00'),panelFilmPath,chapters,
    panelFilmPath+(milk?'-milk':'')+'.webp',false,{start:milk?milkPanelStart:0,tracks:panelTracks()});
}
function milkWalkthrough(){return panelFilm('milk-workflow',true)}
function oceanReplayLab(compact=false){
  const native=archiveAsset('parameter-lab/ocean-panel.webp');
  const options=records.map((_,i)=>`<option value="${i}">C${i+1}</option>`).join('');
  const hint=compact?'':`<aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol><li>${t('从 C1 和 C5 开始。两组只改了风速，先在第 1193 帧选一处波峰，再切到「高度差」看它在两组回放中偏高还是偏低。','Start with C1 and C5. Only wind speed changes. Pick a crest in frame 1193, then switch to Height difference to see where each replay rises above or falls below the reference.')}</li>
    <li>${t('拖动时间轴看这处差异如何变化，再用下方的 96 帧均值比较整段回放。','Scrub to follow the difference through time, then compare the 96-frame means below the viewer.')}</li></ol></aside>`;
  const tables='<div class="p05-tables" data-p05-tables></div>';
  return `${hint}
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
      ${compact?'<div class="fluid-replay-actions">':''}
      ${compact?`<button type="button" class="fluid-score-open" data-open-scores aria-haspopup="dialog">${t('回放参数与 96 帧评分','Replay settings and 96-frame scores')} ↗</button>
      <dialog class="fluid-scores" aria-labelledby="fluid-scores-title"><header><h3 id="fluid-scores-title">${t('回放参数与评分','Replay settings and scores')}</h3><button type="button" data-close-scores>${t('关闭','Close')}</button></header>${tables}</dialog>`:tables}
      <div class="view-share"><button type="button" data-p05-share>${t('复制对照链接','Copy comparison link')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('对照链接','Comparison link')}"></div>${compact?'</div>':''}
    </section>`+(page==='home'||compact?'':`
    <section class="p05-notes"><div><h2>${t('只改风速，会看见什么？','What changes with wind speed?')}</h2><p>${t('C1 与 C5 的振幅和风向相同。风速从 4.997 调到 5.077，平均频谱误差从 12.73% 降到 12.38%，但 C1 的起伏强度比 1.005 更接近参考值 1。','C1 and C5 share the same amplitude and wind direction. Increasing wind speed from 4.997 to 5.077 brings mean spectral error down from 12.73% to 12.38%. C1’s amplitude ratio of 1.005 is closer to the reference value of 1.')}</p>
    <p>${t('高度差取候选减参考。选中一处波峰，看它在连续几帧中是否总偏高或偏低。五组回放共用色标，超出色标的数值显示为端点颜色。','Height difference is candidate minus reference. Follow one crest through a few frames and watch whether it stays too high or too low. All five replays share the same scales, with values outside the range shown in the endpoint colors.')}</p></div>
    <figure><a href="${native}" target="_blank" rel="noopener"><img src="${native}" width="1920" height="1080" loading="lazy" alt="${t('Houdini 中 P05 候选 C3 的参数、评分与同帧高度图','P05 candidate C3, scores and matched height maps in Houdini')}"></a><figcaption><span>${t('Houdini · P05 候选 C3','Houdini · P05 candidate C3')}</span><a href="${native}" target="_blank" rel="noopener">${t('查看原图','Full image')} ↗</a></figcaption></figure></section>`);
}
function houdiniCase(){
  return `<header class="case-head ocean-head houdini-head"><div class="ocean-status"><span>${t('开发中','In development')}</span></div>
    <h1 translate="no">Ocean Parameter Lab</h1><p>${t('从一段海浪参考视频出发，AI 推荐振幅、风速和风向。把两组已记录的 Houdini 回放对齐到同一帧，检查哪组参数更接近参考海面。','Starting with a reference clip, the AI proposes amplitude, wind speed and wind direction. Compare two recorded Houdini replays at the same frame to see which settings better match the reference surface.')}</p>
    <ul class="ocean-stack" aria-label="${t('插件技术','Plugin technology')}"><li>Houdini FX</li><li>Python Panel</li></ul></header>
    ${panelFilm('native-walkthrough')}
    ${oceanReplayLab()}
    <nav class="case-path-links"><a class="case-next" data-fixed-shot href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">${t('Sci-Fi Gun · 00:29 参数对照','Sci-Fi Gun · HDA comparison at 00:29')} →</a><a href="${routes('home')}#paper-evidence">${t('从输入机位看水面重建','Trace camera inputs to a reconstruction')} →</a><a href="${routes('ocean')}#ocean-flow">OceanScope →</a><a href="${routes('cv')}">CV →</a></nav>`;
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
  const scores=find('dialog.fluid-scores');
  if(scores){
    find('[data-open-scores]').onclick=()=>{pause();scores.showModal()};
    find('[data-close-scores]').onclick=()=>scores.close();
  }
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
  return ()=>{stop();disposeShare();observer.disconnect();document.removeEventListener('visibilitychange',visibility)};
}

function wireProjectDirectory(){
  const directory=root.querySelector('.project-directory');
  const input=directory.querySelector('#directory-query');
  const clear=directory.querySelector('[data-directory-clear]');
  const jumps=directory.querySelector('.directory-head nav');
  const status=directory.querySelector('.directory-count');
  const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const groups=[...directory.querySelectorAll('.directory-group')].map(section=>({
    section,jump:jumps.querySelector('[href="#'+section.id+'"]'),
    entries:[...section.querySelectorAll('[data-search-text]')].map(item=>({item,text:normalize(item.dataset.searchText)}))
  }));
  function filter(){
    const phrase=normalize(input.value);
    const words=phrase?phrase.split(' '):[];
    let count=0;
    for(const {section,jump,entries} of groups){
      let shown=0;
      for(const {item,text} of entries){
        item.hidden=!words.every(word=>text.includes(word));
        if(!item.hidden)shown++;
      }
      section.hidden=jump.hidden=shown===0;
      count+=shown;
    }
    jumps.hidden=count===0;
    clear.hidden=input.value.length===0;
    status.textContent=!words.length?'':count===0?t('没有找到项目。试试其他片名或技能。','No projects found. Try another title or skill.'):
      t('找到 '+count+' 项',count+(count===1?' project found':' projects found'));
  }
  function edit(){
    directoryQuery=input.value;
    filter();
    updateAddress();
  }
  function reset(){
    input.value='';
    edit();
    input.focus();
  }
  directory.querySelector('[data-directory-search]').hidden=false;
  input.placeholder=t('片名或制作技能，如「绑定」','Title or skill, e.g. rigging');
  input.value=directoryQuery;
  filter();
  input.oninput=event=>{if(!event.isComposing)edit()};
  input.oncompositionend=edit;
  clear.onclick=reset;
  input.onkeydown=event=>{
    if(event.isComposing||event.keyCode===229)return;
    if(event.key==='Escape' && input.value){
      event.preventDefault();
      reset();
    }else if(event.key==='Enter' && input.value.trim()){
      event.preventDefault();
      directory.querySelector('li[data-search-text]:not([hidden]) a')?.focus();
    }
  };
}

function vfxArtistRoutes(){
  const media=siteBuild?siteBase:'../../public/';
  const cover=(file,zh,en,paired=false)=>{
    const label=t(zh,en);
    return `<figure><div class="vfx-crop${paired?' vfx-frame-pair':''}"><img src="${media+file}" alt=""></div>
      <figcaption><span>${label}</span></figcaption></figure>`;
  };
  const route=(link,attribute,title,covers,firstStop)=>
    `<a ${attribute} href="${link}"><div class="vfx-route-preview">${covers}</div>
      <h2>${title}<span aria-hidden="true">→</span></h2><p>${firstStop}</p></a>`;
  return `<a class="back-wall" href="${routes('home')}">← ${t('返回首页','Back to home')}</a>
    <header class="case-head"><h1>VFX Artist${inkDot}</h1></header>
    <nav class="vfx-routes" aria-label="${t('VFX 作品路线','VFX portfolio paths')}">
      ${route(cgReelURL(),'data-fixed-view','CG Generalist',
        cover('fx/f1160-shot2-frame13.webp','F1160 · 镜头 2','F1160 · Shot 2',true)+cover('kia/city.webp','起亚 · 城市篇','Kia · City'),
        t('先看 2 分 24 秒的 CG 综合演示片，再看 OnePlus Pad 和起亚的广告镜头。','Start with the 2:24 CG Generalist Demo Reel, then see my shots for OnePlus Pad and Kia.'))}
      ${route(shot2BreakdownURL(),'data-fixed-shot','FX Artist',
        cover('fx/explosion-passes.webp','Explosion · 爆炸','Explosion · Pyro')+cover('fx/free-guy-rbd-cover.webp','失控玩家 · 破墙','Free Guy · RBD'),
        t('从 F1160 的镜头 2 拆解进入，可在镜头列表中选择爆炸或破墙。','Start with the F1160 Shot 2 breakdown, then choose Explosion or Free Guy from the shot list.'))}
      ${route(routes('motion')+'#motion-reel','class="vfx-motion-entry" data-fixed-view','Motion Graphics',
        cover('motion-graphics/oneplus-buds2.webp','OnePlus Buds2','OnePlus Buds2')+cover('motion-graphics/to-be-hero-x-title.webp','凸变英雄X · 片名','To Be Hero X · Titles'),
        t('先看 1 分 20 秒的动态图形演示片，再往下看二维片名和三维产品动效。','Start with the 1:20 Motion Graphics Demo Reel, then explore 2D titles and 3D product motion.'))}
    </nav>`;
}

let openMotionClip='';
const motionPause={};
function motionPaused(group){
  return motionPause[group]??window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function motionGallery(group){
  const paused=motionPaused(group), pad=routes('commercial')+'#pad-shots';
  const cards=motionCatalog[group].map(clip=>{
    const {id}=clip, name=t(...clip.title), credit=t(...clip.credit);
    const loop=archiveAsset('motion-graphics/loops/'+id), poster=archiveAsset(clip.poster||'motion-graphics/'+id+'.webp');
    const picture=`<picture><source data-still media="${paused?'all':'not all'}" srcset="${poster}"><source type="image/webp" srcset="${loop}.webp"><img src="${loop}.gif" alt="" loading="lazy" decoding="async" width="480" height="270"></picture>`;
    if(clip.project)return `<figure class="motion-tile"><a class="motion-preview motion-pad" href="${pad}" aria-label="${t('查看 OnePlus Pad 镜头拆解','Open the OnePlus Pad shot breakdown')}">${picture}<span>${t('看拆解','Breakdown')} →</span></a><figcaption><h3>${name}</h3><p>${credit}</p></figcaption></figure>`;
    const active=id===openMotionClip, file=archiveAsset(clip.file||'motion-graphics/'+id+'.mp4');
    return `<figure class="motion-tile" data-clip="${id}" data-full-film>
      <button class="motion-preview" type="button" data-play-original ${active?'hidden':''} aria-label="${t('播放原片','Play original')} · ${name}">${picture}<span>▶ ${t('原片','Original')}</span></button>
      <video controls playsinline preload="none" src="${file}" poster="${poster}" aria-label="${name}" ${active?'':'hidden'}></video>
      <figcaption><h3>${name}</h3><button class="motion-back" type="button" ${active?'':'hidden'}>${t('返回动图','Back to loop')}</button><p>${credit}</p></figcaption>
    </figure>`;
  }).join('');
  return `<div class="motion-gallery" data-motion-gallery="${group}" ${group==='flat'?'id="full-film"':''}>
    <div class="motion-grid">${cards}</div>
    <a class="motion-source" href="${group==='flat'?'https://www.scoutl.com/raylux-1-1-2':'https://www.scoutl.com/raylux-1-1'}" target="_blank" rel="noopener">${t('旧站作品与署名','Original work and credits')} ↗</a>
  </div>`;
}

function motionPauseButton(group){
  return `<button type="button" class="motion-pause" data-pause-group="${group}" aria-pressed="${motionPaused(group)}">${t('暂停动图','Pause previews')}</button>`;
}

function wireMotionPage(){
  function showOriginal(tile,show){
    tile.querySelector('[data-play-original]').hidden=show;
    tile.querySelector('.motion-back').hidden=!show;
    const video=tile.querySelector('video');
    video.hidden=!show;
    if(!show)video.pause();
    return video;
  }
  function onMotionClick(event){
    const toggle=event.target.closest('[data-pause-group]');
    if(toggle){
      const group=toggle.dataset.pauseGroup, paused=!motionPaused(group);
      motionPause[group]=paused;
      toggle.setAttribute('aria-pressed',String(paused));
      root.querySelectorAll(`[data-motion-gallery="${group}"] [data-still]`).forEach(source=>{source.media=paused?'all':'not all'});
      return;
    }
    const tile=event.target.closest('[data-clip]');
    if(!tile)return;
    if(event.target.closest('[data-play-original]')){
      const previous=root.querySelector('[data-clip="'+openMotionClip+'"]');
      if(previous&&previous!==tile)showOriginal(previous,false);
      openMotionClip=tile.dataset.clip;
      const video=showOriginal(tile,true);
      video.focus({preventScroll:true});
      video.play().catch(()=>{});
    }else if(event.target.closest('.motion-back')){
      openMotionClip='';
      showOriginal(tile,false);
      tile.querySelector('[data-play-original]').focus({preventScroll:true});
    }
  }
  const pauseOthers=event=>{
    if (!(event.target instanceof HTMLVideoElement)) return;
    for(const other of root.querySelectorAll('#motion-reel video, [data-clip] video')){
      if(other!==event.target && !other.paused)other.pause();
    }
  };
  root.addEventListener('click',onMotionClick);
  root.addEventListener('play',pauseOthers,true);
  return ()=>{root.removeEventListener('click',onMotionClick);root.removeEventListener('play',pauseOthers,true)};
}

// Keep the playing reel attached while translating its surroundings.
function translateReelPage(markup, player, selector){
  const template=document.createElement('template');
  template.innerHTML=markup;
  let translated=template.content.querySelector(selector);
  player.setAttribute('aria-label',translated.getAttribute('aria-label'));
  for(let live=player;live!==root;live=live.parentNode){
    const parent=translated.parentNode, siblings=[...parent.childNodes], pos=siblings.indexOf(translated);
    for(const node of [...live.parentNode.childNodes])if(node!==live)node.remove();
    live.before(...siblings.slice(0,pos));
    live.after(...siblings.slice(pos+1));
    translated=parent;
  }
}

function motionGraphics(){
  return `<a class="back-wall" href="${routes('vfx')}">← ${t('返回 VFX Artist','Back to VFX Artist')}</a>
    <header class="case-head"><h1>${t('动态图形','Motion Graphics')}${inkDot}</h1>
      <p>${t('从《凸变英雄X》的动态字标，到手机与耳机广告的产品镜头，这是我在二维动画与三维动态设计中的作品。','From animated lettering for To Be Hero X to product shots for phones and earbuds, these are selections from my work in 2D and 3D motion design.')}</p></header>
    <figure class="full-film" id="motion-reel">
      <figcaption><strong>${t('动态图形演示片','Motion Graphics Demo Reel')} · 1:20</strong><a href="https://vimeo.com/1137571589" target="_blank" rel="noopener">Vimeo ↗</a></figcaption>
      <video controls playsinline preload="none" width="1920" height="1080" aria-label="${t('Scout Liao 的动态图形演示片','Motion Graphics Demo Reel by Scout Liao')}" poster="${archiveAsset('reels/motion.webp')}" src="${archiveAsset('reels/motion.mp4')}"></video>
    </figure>
    <nav class="motion-index" aria-label="${t('本页作品','On this page')}">
      <a href="#motion-2d"><img alt="" src="${archiveAsset('motion-graphics/type-a.webp')}"><span><strong>${t('2D 动态设计','2D Motion Graphics')}</strong><small>${t('片名、字体与背景','Titles, type and backgrounds')}</small></span><b aria-hidden="true">↓</b></a>
      <a href="#motion-3d"><img alt="" src="${archiveAsset('motion-graphics/oneplus-buds2.webp')}"><span><strong>${t('3D 动态设计','3D Motion Graphics')}</strong><small>${t('手机、耳机与平板广告','Phone, earbuds and tablet campaigns')}</small></span><b aria-hidden="true">↓</b></a>
    </nav>
    <section class="motion-work" id="motion-2d"><header id="title-animation"><h2>${t('2D 动态设计','2D Motion Graphics')}</h2>${motionPauseButton('flat')}</header>
    ${motionGallery('flat')}
    </section>
    <section class="motion-work" id="motion-3d"><header><h2>${t('3D 动态设计','3D Motion Graphics')}</h2>${motionPauseButton('product')}</header>
    ${motionGallery('product')}
    </section>
    <nav class="case-path-links"><a href="${routes('home')}#archive-motion">← ${t('回到首页动态图形卡片','Back to the Motion Graphics card')}</a><a class="case-next" href="${routes('cv')}">CV →</a></nav>`;
}

function folioDetail(){
  if(page==='apple')return appleProject();
  if(page==='edge')return edgeOfTimeProject();
  if(page==='f1160'||page==='rbd')return archiveFilmCase();
  if(page==='vfx')return vfxArtistRoutes();
  if(page==='motion')return motionGraphics();
  const all=wallProjects();
  const fromFxCard=page==='fx'&&query.get('from')==='fx-card';
  // the index and the CV sit beside the home page, so they go back to its top; a project goes back to the work it was picked from
  const toTop=page==='projects'||page==='cv';
  const back='<a class="back-wall" href="'+visitURL(routes('home')+(fromFxCard?'#fx-shot2':toTop?'':'#work'))+'">← '+(fromFxCard?t('返回首页 FX 卡','Back to FX card'):toTop?t('返回首页','Back to home'):t('返回作品','Back to work'))+'</a>';
  if(siteBuild && page==='tools')return back+parameterLabHub();
  if(siteBuild && (page==='labOcean'||page==='labMilk'))return parameterBranch(page==='labOcean'?'ocean':'milk');
  if(siteBuild && page==='projects'){
    const directory=root.querySelector('.project-directory');
    for(const link of directory.querySelectorAll('[data-directory-page]')){
      link.href=routes(link.dataset.directoryPage,edition,link.dataset.study)+link.hash;
    }
    return back+directory.outerHTML;
  }
  if(page==='projects'){
    all.push({label:t('商业动态图形','Commercial motion design'),title:'OnePlus Pad',href:routes('commercial'),summary:t('两段产品广告镜头的灯光、动画与合成。','Lighting, animation and compositing on two product shots.')});
    all.push({label:t('动态图形','Motion design'),title:'Motion Graphics',href:routes('motion'),summary:t('动态图形演示片与《凸变英雄X》片名动画。','The Motion Graphics Demo Reel and title animation for To Be Hero X.')});
    all.push({label:t('商业广告','Commercial'),title:'Kia',href:routes('kia'),summary:t('城市与森林两段汽车广告镜头的贴图、灯光、动画与特效合成。','Texturing, lighting, animation and FX compositing for the City and Forest excerpts.')});
    all.push({label:t('程序化建模','Procedural modeling'),title:'Sci-Fi Gun',href:routes('procedural'),summary:t('逐帧对照 Houdini HDA 参数与模型外观。','Scrub the Houdini HDA demonstration to compare its controls and the resulting model.')});
    return back+'<header class="case-head"><h1>'+names().projects+inkDot+'</h1></header><div class="folio-index">'+all.map(p=>
      '<article><p class="folio-kind">'+p.label+'</p><h2><a href="'+p.href+'">'+p.title+'</a></h2><p>'+p.summary+'</p></article>').join('')+'</div>';
  }
  if(page==='cg')return back+portfolioReels();
  if(page==='cv')return back+cvPage();
  if(page==='commercial')return padCase();
  if(page==='kia')return kiaCase();
  if(page==='procedural')return '<a class="back-wall" href="'+visitURL(routes('home')+'#archive-procedural')+'">← '+t('返回首页 Sci-Fi Gun 卡片','Back to the Sci-Fi Gun card')+'</a>'+modelCase();
  const id=page==='research'?study:({ocean:'ocean',tools:'houdini',fx:'reel'})[page];
  const current=all.find(p=>p.id===id);
  document.title=current.title+' · Scout Liao';
  const relatedIds=({ocean:['reconstruction','houdini','inverse','gaussian','reel'],houdini:['inverse','ocean','reconstruction','gaussian','reel'],reel:['ocean','gaussian'],reconstruction:['inverse','gaussian','ocean'],inverse:['reconstruction','gaussian','houdini'],gaussian:['reconstruction','inverse','reel']})[id];
  const related=relatedIds.map(k=>all.find(p=>p.id===k));
  const cases={ocean:oceanCase,houdini:houdiniCase,reel:fxCase,reconstruction:reconstructionCase,inverse:inverseCase,gaussian:gaussianCase};
  const content=cases[id](current);
  return back+content+
    '<nav class="case-related" aria-label="'+t('相关项目','More projects')+'"><h2>'+t('相关项目','More projects')+inkDot+'</h2><a class="all-projects" href="'+routes('projects')+'">'+t('全部项目','All projects')+' →</a><div class="related-grid">'+related.map(p=>'<a href="'+p.href+'"><strong>'+compactTitle(p)+'</strong><span>'+p.summary+'</span></a>').join('')+'</div></nav>';
}

function folioWall(){
  const entries=wallProjects();
  const open=(url,label)=>'<a class="folio-link" tabindex="-1" href="'+url+'">'+label+' <span aria-hidden="true">→</span></a>';
  const mast=(kind,record,project)=>{
    const entry=project?'<a class="plate-route" '+(project.id==='reel'?'':'tabindex="-1" ')+'href="'+project.href+'" aria-label="'+(project.id==='reel'?record:compactTitle(project))+'">'+record+' <b aria-hidden="true">→</b></a>':'<span>'+record+'</span>';
    return '<div class="plate-mast"><span class="folio-kind">'+kind+'</span>'+entry+'</div>';
  };
  const intro=(project,title,caption,extra='')=>'<div class="folio-intro"><h2><a class="tile-link" href="'+project.href+'">'+title+'</a></h2><p class="mini-caption">'+caption+'</p>'+extra+'</div>';
  const studyIntro=(project,title,aim,role)=>intro(project,title,aim,'<p class="card-role">'+role+'</p>');
  const development=t('开发中','In development');
  const footer=(left,right)=>'<footer class="folio-foot">'+left+right+'</footer>';
  const oceanProject={...entries[0],href:entries[0].href+'#ocean-flow'};
  const shareProbe=`<div class="view-share" data-tile-interactive><button type="button" data-share-transect>${t('复制视图','Copy view link')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}"></div>`;
  const ocean='<article id="oceanscope-card" class="folio-card folio-large folio-ocean" data-project-tile="ocean" style="view-transition-name:project-ocean" data-section="tools">'+
    mast(t('浏览器工具','Browser tool')+' · '+development,'OceanScope v2')+
    intro(oceanProject,'OceanScope',t('我用它<mark>测量重建海面的高度差</mark>，以模拟水面为参考。','I built this tool to <mark>measure sea-surface height error</mark> against the original simulation.'))+
    '<div class="ocean-card-modes">'+folioModes()+'</div><p class="card-try">'+t('点一处波峰选剖线，用「剖线行」滑块微调。','Tap a crest to select a transect. Use the Row slider to fine-tune its position.')+'</p><div class="tool-workbench ocean-workbench">'+viewer(folioMeasured)+oceanCardProfile()+(folioMeasured?oceanErrorChart():'')+'</div>'+
    footer('<span class="ocean-card-source">'+(folioMeasured?t('平缓海况 · 重建结果','Gentle sea · reconstruction'):t('公式生成的示意海浪 · 30 秒','Formula-driven waves · 30 s'))+'</span>'+shareProbe,open(entries[0].href+'#ocean-flow',t('流程演示','Walkthrough')))+'</article>';
  const plugin={...entries[1],href:siteBuild?entries[1].href:entries[1].href+'#p05-replay'};
  const tool='<article id="houdini-card" class="folio-card folio-large folio-tool" data-project-tile="houdini" style="view-transition-name:project-houdini" data-section="tools">'+
    mast(entries[1].label+' · '+development,siteBuild?t('插件页','Plug-in page'):t('候选回放','Candidate replays'))+
    intro(plugin,'Fluid Parameter Lab',t('我用这个插件<mark>把推算出的参数放回 Houdini 验证</mark>，看能否重现参考海浪和牛奶的运动。','I built this plug-in to <mark>test inferred settings in Houdini</mark> against reference waves and milk pours.'))+
    (siteBuild?fluidCardDemo():('<div class="folio-instrument"><p class="card-try">'+t('选一组候选，沿误差曲线逐帧查看。','Choose a candidate and scrub the error curve.')+'</p>'+candidateSelector()+'<div id="values">'+readings()+'</div></div>'+p05CardPreview()))+
    footer(siteBuild?'<a class="folio-link" href="'+routes('labOcean')+'#p05-flow">'+t('海洋流程','Ocean workflow')+' →</a><a class="folio-link" href="'+routes('labMilk')+'#milk-case">'+t('牛奶流程','Milk workflow')+' →</a>':'<div id="result" aria-live="polite">'+resultNote()+'</div>',
      siteBuild?'<a class="folio-link" data-fixed-view href="'+entries[1].href+'#panel-demo">'+t('面板演示 · 3:00','Panel demo · 3:00')+' →</a>':open(entries[1].href,t('进入插件','Open the lab')))+'</article>';
  const recordsById={reel:t('镜头 2 拆解','Shot 2 breakdown'),reconstruction:t('平缓海况样例','Gentle sea sample'),inverse:t('五组候选','Five candidates')};
  const captions={reel:t('我为 2022 年中国传媒大学毕业短片《F1160》制作了这场雪地追逐。两台机器人的建模、绑定、动画和渲染都由我完成，正式版还在打磨。','I made this chase across the snow for F1160, my 2022 graduation film at Communication University of China. I modeled, rigged, animated and rendered both robots. The final cut is still in production.')};
  const projectCard=p=>{
    if(p.id==='inverse'){
      const project={...p,href:p.href+'#inverse-replay'};
      const heading=studyIntro(project,compactTitle(p),
        t('做流体特效时，我常有一段参考视频，却不知道该从<mark>哪个参数</mark>调起。','With a fluid reference shot in front of me, the hardest part is deciding <mark>which Houdini setting to change first</mark>.'),
        t('我开发了回放插件，把模型给出的候选参数放回 Houdini，和参考画面逐帧核对。','I built the replay plug-in to compare each candidate simulation with the reference, frame by frame.'));
      return '<article id="inverse-card" class="folio-card folio-small" data-project-tile="inverse" data-section="research">'+
        mast(p.label,recordsById.inverse,project)+heading+inverseCard()+
        footer('<span>'+t('参考海浪 · 96 帧','Reference waves · 96 frames')+'</span>',open(project.href,t('看研究','Open study')))+'</article>';
    }
    if(p.id==='gaussian'){
      const compareHref=visitURL(p.href+'#gs-compare');
      const actions=`<div class="gs-card-actions"><a class="folio-link" data-fixed-view href="${p.href}">${t('看研究','Open study')} <span aria-hidden="true">→</span></a><a class="folio-link" data-gs-continue href="${compareHref}">${t('看更多对照','More comparisons')} <span aria-hidden="true">→</span></a></div>`;
      const heading=studyIntro(p,p.title,
        t('用三维高斯实时渲染，能保留多少<mark>薄烟边缘与水面反光</mark>的细节？','How well do 3D Gaussian splats preserve <mark>smoke wisps and water reflections</mark> in real time?'),
        t('我采集了多视角训练数据，完成首次烟雾拟合，并和团队在 Unreal 中比较渲染结果。','I captured multi-view training data, fitted my first smoke model and compared renders with the team in Unreal.'));
      return '<article id="gaussian-card" class="folio-card folio-small" data-project-tile="gaussian" style="view-transition-name:project-gaussian" data-section="team">'+
        mast(t('团队实验','Team study'),'3D Gaussian Splatting',p)+heading+gaussianCard()+
        footer('<span>'+t('团队实验 · Unreal Engine 5.5.4','Team study · Unreal Engine 5.5.4')+'</span>',actions)+'</article>';
    }
    if(p.id==='reconstruction'){
      const heading=studyIntro(p,p.title,
        t('读研期间，我和导师、团队一起研究如何从多个视角<mark>重建海面并预测波形</mark>。','In my graduate research, my advisor, our team and I use multiple views to <mark>reconstruct the sea surface and forecast its motion</mark>.'),
        t('我生成训练数据、协助训练模型，并开发了评估重建误差的 OceanScope。','I generate the training data, help train the models and built OceanScope to measure reconstruction error.'));
      return '<article id="reconstruction-card" class="folio-card folio-small" data-project-tile="reconstruction" data-section="research">'+
        mast(p.label,recordsById[p.id],p)+heading+reconstructionEvidence()+
        '<div class="paper-card-foot">'+reconstructionEvidenceNotes()+footer((page==='home'?'<a class="folio-link" href="'+entries[0].href+'">'+t('OceanScope 工具','OceanScope tool')+' →</a>':'')+'<a class="folio-link" data-fixed-view href="'+p.href+'#parameter-comparison">'+t('比较五组海浪','Compare five wave settings')+' →</a>',open(p.href,t('看研究','Open study')))+'</div></article>';
    }
    const reel=p.id==='reel';
    if(reel)p={...p,href:visitURL(p.href+'&from=fx-card#breakdown')};
    const title=reel?'F1160':compactTitle(p);
    const transition=' style="view-transition-name:project-'+p.id+'"';
    return '<article class="folio-card folio-small" data-project-tile="'+p.id+'"'+(reel?' id="fx-shot2" tabindex="-1"':'')+transition+' data-section="'+p.group+'">'+
      mast(reel?t('VFX · 毕业短片','VFX · Graduation film'):p.label,recordsById[p.id],p)+intro(reel?{href:routes('f1160')+'#full-film'}:p,title,captions[p.id]||p.summary)+miniDemo(p.id,true)+
      (reel?'<a class="f1160-project" href="'+routes('f1160')+'#full-film">'+f1160CutLabel()+' →</a>':'')+'</article>';
  };
  const research=entries.filter(p=>p.group==='research');
  if(page==='researchTools'){
    const section=(id,label,cards)=>'<section aria-labelledby="'+id+'"><header class="folio-directory"><h2 id="'+id+'">'+label+'</h2></header><div class="folio-grid">'+cards+'</div></section>';
    return '<header class="research-tools-intro"><a class="back-wall" href="'+routes('home')+'">← '+t('返回首页','Back to home')+'</a><h1>'+names().researchTools+inkDot+'</h1></header>'+
      section('ongoing-studies',t('在研论文','Studies in progress'),research.filter(p=>p.id!=='gaussian').map(projectCard).join(''))+
      section('research-instruments',t('研究工具','Research tools'),ocean+tool)+
      section('team-experiment',t('合作项目','Collaboration'),projectCard(research.find(p=>p.id==='gaussian')));
  }
  // Keep each research question and its companion tool independently reachable.
  const card=id=>projectCard(entries.find(p=>p.id===id));
  const flight=siteBuild ? `<camera-flock data-section="all" data-assets="${archiveAsset('apple-commercial/rig/')}" aria-hidden="true"><canvas></canvas></camera-flock>` : '';
  const small=card('gaussian')+flight+entries.filter(p=>p.group==='fx').map(projectCard).join('');
  const searchLink=siteBuild ? `<a class="folio-find-project" href="${routes('projects')}#directory-query">${t('查找项目','Find a project')} <span aria-hidden="true">↗</span></a>` : '';
  return folioHero()+'<section id="work" tabindex="-1" aria-labelledby="work-title"><header class="folio-directory"><h2 id="work-title">'+t('作品','Work')+inkDot+'<small class="wall-filter-note" aria-hidden="true"></small></h2></header><div class="folio-work-tools"><div role="group" class="folio-filter" aria-label="'+t('筛选项目','Filter projects')+'">'+
    Object.entries(filterLabels()).map(([key,label])=>'<button type="button" data-folio-filter="'+key+'" aria-pressed="'+(category===key)+'"><span>'+label+'</span></button>').join('')+
    '</div>'+searchLink+'</div><div class="folio-grid">'+card('reconstruction')+card('inverse')+ocean+tool+small+'</div>'+archiveCard()+'<p class="visually-hidden" role="status" id="folio-status"></p></section>';
}

function wireFolioFilters(initialHash){
  const sections=root.querySelectorAll('#work [data-section]');
  const buttons=root.querySelectorAll('[data-folio-filter]');
  const archive=root.querySelector('#archive');
  const note=root.querySelector('.wall-filter-note');
  let timer;
  function applyFilter(next,announce){
    category=next;
    for(const section of sections)section.hidden=next!=='all'&&!section.dataset.section.split(' ').includes(next);
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.folioFilter===next));
    if(state.playing&&root.querySelector('#oceanscope-card')?.hidden)root.querySelector('#play').click();
    if(archive.hidden)archive.querySelector('[data-archive-toggle][aria-expanded="true"]')?.click();
    clearTimeout(timer);
    note.textContent='';
    if(announce){
      if(next==='research'){
        const count=root.querySelectorAll('.folio-grid [data-section~="research"]').length;
        note.textContent=t(count+' 项在研',count+' studies in progress');
        timer=setTimeout(()=>{note.textContent=''},2500);
      }
      const label=filterLabels()[next];
      root.querySelector('#folio-status').textContent=note.textContent||t('当前筛选：'+label,'Showing '+label);
    }
  }
  function revealTarget(hash,announce=false){
    const target=document.getElementById(hash.slice(1));
    const section=target?.closest('[data-section][hidden]');
    if(!section)return;
    // The team study appears in All. Named links still open older filtered bookmarks.
    applyFilter(section.dataset.section==='team'?'all':section.dataset.section.split(' ')[0],announce);
    return target;
  }
  applyFilter(category,false);
  if(revealTarget(initialHash))updateAddress();
  for(const button of buttons)button.onclick=()=>{
    applyFilter(button.dataset.folioFilter,true);
    updateAddress();
  };
  function followFragment(){
    const target=revealTarget(location.hash,true);
    if(!target)return;
    updateAddress();
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange',followFragment);
  return ()=>{clearTimeout(timer);window.removeEventListener('hashchange',followFragment)};
}

function wireFolio(initialHash){
  const stopFilters=page==='home'?wireFolioFilters(initialHash):null;
  const studies=root.querySelector('.home-studies');
  if(studies){
    studies.open=history.state?.homeStudiesOpen ?? (location.hash==='#current-studies');
    studies.ontoggle=()=>{if(studies.isConnected)history.replaceState({...history.state,homeStudiesOpen:studies.open},'')};
    studies.onkeydown=e=>{
      if(e.key==='Escape'&&studies.open){
        e.preventDefault();studies.open=false;studies.querySelector('summary').focus();
      }
    };
  }
  wireViewer();
  const stopViewer=release;
  const stopCard=siteBuild?wireFluidCard(root.querySelector('#houdini-card')):wireP05Card(root.querySelector('#houdini-card'));
  const stopGaussian=wireGaussianCase(root.querySelector('[data-gs-card]'));
  const inverseCard=root.querySelector('#inverse-card'),stopInverse=inverseCard?wireInverseCard(inverseCard):null;
  const stopEvidence=wireReconstructionEvidence(root.querySelector('[data-reconstruction-lab]'));
  const stopArchive=page==='home'?wireArchiveTiles():null;
  wireFolioModes();
  const archiveToggle=root.querySelector('[data-archive-toggle]');
  const archiveView=root.querySelector('#archive-view');
  if(archiveToggle)archiveToggle.onclick=()=>{
    const open=archiveView.hidden;
    archiveView.hidden=!open;
    archiveToggle.setAttribute('aria-expanded',String(open));
    archiveToggle.textContent=open?t('收起旧站 ↑','Close previous site ↑'):t('预览旧站 ↓','Preview previous site ↓');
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
  return ()=>{stopFilters?.();stopViewer();stopCard();stopEvidence();stopInverse?.();stopGaussian();stopArchive?.()};
}
