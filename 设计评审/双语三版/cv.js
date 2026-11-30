'use strict';

let cvFocus='all';
let cvExpanded=new Set(['aim']);

function cvDemoLibrary(){
  const reel='cv/research-reel.mp4';
  return [
    {id:'oceanscope',title:'OceanScope',duration:'1:34',file:'oceanscope-guide/tool-demo.mp4',project:routes('ocean')+'#ocean-workflow',caption:t('在 OceanScope 中载入水面，沿同一条剖线检查参考与重建高度。','Load a surface in OceanScope and inspect reference and reconstructed heights along the same profile.')},
    {id:'fluid-lab',title:'Fluid Parameter Lab',duration:'0:22',file:'parameter-lab/ocean-v002.mp4',project:routes('labOcean')+'#native-walkthrough',caption:t('在 Houdini 海洋面板中查看候选参数、回放水面并比较结果。','Inspect candidate settings in the Houdini ocean panel, replay the surface and compare the results.')},
    {id:'reconstruction',title:t('海洋重建与预测','Ocean reconstruction and forecasting'),start:0,caption:t('比较五条重建路线，再看同一目标时刻的模拟、重建与两种提前量的预测。','Compare five reconstruction routes, then inspect the simulation, reconstruction and two forecast horizons at one target instant.'),project:routes('research',edition,'reconstruction')+'#model-results',file:reel},
    {id:'inverse',title:t('海洋与牛奶参数反演','Ocean and milk parameter inference'),start:8,caption:t('比较不同风速下的海面，再看同一机位拍到的三组模拟牛奶倾倒。','Compare the ocean at different wind speeds, then three simulated milk pours from the same camera.'),project:routes('research',edition,'inverse')+'#inverse-replay',file:reel},
    {id:'gaussian',title:t('烟雾与水体的高斯表示','Gaussian representations of smoke and water'),start:18,caption:t('从九个机位检查我首次拟合的烟雾，再看 48 帧水体回放。','Inspect my first smoke fit from nine views, then watch a 48-frame water replay.'),project:routes('research',edition,'gaussian')+'#gs-compare',file:reel}
  ];
}

function cvDemoURL(id){
  return routes('cv')+'&demo='+id+'#cv-player';
}

function cvReels(){
  const demos=cvDemoLibrary(), artists=[
    ['FX Demo Reel','1:52',routes('fx')+'#fx-reel'],
    ['CG Demo Reel','2:24',cgReelURL()],
    ['Motion Showreel','1:20',routes('motion')+'#motion-reel']
  ];
  const link=(title,meta,href,id='')=>`<a data-fixed-view ${id?'data-cv-demo="'+id+'" aria-controls="cv-player"':''} href="${href}"><span>${title}</span><small>${meta}</small></a>`;
  return `<section class="cv-reels" id="cv-reels" aria-label="${t('演示与作品集','Demos and reels')}">
    <div class="cv-reel-row"><h2>${t('工具演示','Tool demos')}</h2><div>${demos.slice(0,2).map(d=>link(d.title,d.duration,cvDemoURL(d.id),d.id)).join('')}</div></div>
    <div class="cv-reel-row"><h2>${t('研究演示','Research reel')}</h2><div>${link(t('观看研究合集','Watch the research reel'),t('三章 · 0:26','3 chapters · 0:26'),cvDemoURL('reconstruction'),'reconstruction')}<span class="cv-print-chapters">${demos.slice(2).map(d=>link(d.title,'',cvDemoURL(d.id))).join('')}</span></div></div>
    <div class="cv-reel-row"><h2>${t('艺术家作品集','Artist reels')}</h2><div>${artists.map(([name,duration,url])=>link(name,duration,url)).join('')}</div></div>
    <section id="cv-player" class="cv-player" aria-labelledby="cv-now-playing" tabindex="-1" hidden>
      <header><h3 id="cv-now-playing"></h3><button type="button" data-cv-close>${t('收起播放器','Close player')} ×</button></header>
      <video controls playsinline preload="metadata" aria-labelledby="cv-now-playing"></video>
      <div class="cv-chapters" role="group" aria-label="${t('研究章节','Research chapters')}">${demos.slice(2).map(d=>`<button type="button" data-cv-chapter="${d.id}"><small>0:${String(d.start).padStart(2,'0')}</small>${d.title}</button>`).join('')}</div>
      <div class="cv-player-caption"><p data-cv-caption></p><a data-cv-project data-fixed-view></a></div>
    </section></section>`;
}

let cvPlayback=null;

function wireCVReels(sheet){
  const demos=cvDemoLibrary(), chapters=demos.filter(d=>d.start!==undefined);
  const panel=sheet.querySelector('#cv-player'), video=panel.querySelector('video');
  const opener=id=>sheet.querySelector('[data-cv-demo="'+(chapters.some(d=>d.id===id)?'reconstruction':id)+'"]');
  function identify(demo){
    cvPlayback.id=demo.id;
    panel.querySelector('h3').textContent=demo.start===undefined?demo.title:t('研究演示','Research reel');
    panel.querySelector('.cv-chapters').hidden=demo.start===undefined;
    panel.querySelectorAll('[data-cv-chapter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cvChapter===demo.id)));
    panel.querySelector('[data-cv-caption]').textContent=demo.caption;
    const project=panel.querySelector('[data-cv-project]');
    project.href=demo.project;project.textContent=demo.start===undefined?t('进入工具 →','Explore the tool →'):t('阅读这项研究 →','Read the study →');
    updateAddress();
  }
  function open(demo,time,play){
    const url=archiveAsset(demo.file);
    panel.hidden=false;
    if(video.getAttribute('src')!==url){video.src=url;video.load()}
    cvPlayback={id:demo.id,time,play};
    video.currentTime=time;
    identify(demo);
    if(play)video.play().catch(()=>{});
  }
  sheet.querySelectorAll('[data-cv-demo]').forEach(link=>link.onclick=e=>{
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const demo=demos.find(d=>d.id===link.dataset.cvDemo);
    open(demo,demo.start||0,true);
    panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});
  });
  panel.querySelectorAll('[data-cv-chapter]').forEach(b=>b.onclick=()=>{
    const demo=chapters.find(d=>d.id===b.dataset.cvChapter);
    open(demo,demo.start,!video.paused||video.ended);
  });
  video.ontimeupdate=()=>{
    if(!cvPlayback||video.readyState<2||video.seeking||!chapters.some(d=>d.id===cvPlayback.id))return;
    const active=chapters.findLast(d=>video.currentTime>=d.start);
    if(active&&active.id!==cvPlayback.id)identify(active);
  };
  panel.querySelector('[data-cv-close]').onclick=()=>{
    const link=opener(cvPlayback.id);cvPlayback=null;video.pause();video.removeAttribute('src');video.load();panel.hidden=true;
    if(location.hash==='#cv-player')history.replaceState(history.state,'',location.pathname+location.search);
    updateAddress();link.focus();
  };
  const initial=demos.find(d=>d.id===(cvPlayback?.id||new URL(location.href).searchParams.get('demo')));
  if(initial)open(initial,cvPlayback?.time??initial.start??0,cvPlayback?.play||false);
  return ()=>{
    if(cvPlayback){if(video.readyState>0)cvPlayback.time=video.currentTime;cvPlayback.play=!video.paused&&!video.ended}
    video.ontimeupdate=null;video.pause();
  };
}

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
      <p class="cv-role">${t('VFX 艺术家 · Texas A&amp;M 大学可视化硕士研究生','VFX Artist · MS student in Visualization at Texas A&amp;M')}</p>
      <p class="cv-bio">${t('我从动画和视觉特效制作转向技术美术与图形学研究。目前我和团队研究如何从多视角画面重建并预测海面，以及如何用 AI 从参考视频反推 Houdini 模拟参数。我开发工具来对照重建结果、回放模拟，检验推算出的参数。','I came to technical art and computer graphics research through animation and VFX production. My team and I study how to reconstruct and forecast ocean surfaces from multiple views and how to infer Houdini simulation parameters from reference footage using AI. I build tools to compare reconstructions and replay simulations to test those settings.')}</p>
      <p class="cv-contact"><a href="mailto:scoutl@tamu.edu">scoutl@tamu.edu</a> · <a href="mailto:${studioEmail}">${studioEmail}</a> · <a href="${portfolioArchive}">scoutl.com</a> · <a href="${linkedIn}">LinkedIn</a></p>

    </div><div class="cv-actions"><a class="cv-pdf" href="${pdfHref}" download="ALSc001-CV-${lang}.pdf">${t('下载中文 PDF','Download English PDF')} ↓</a>
      <button type="button" data-print>${t('打印 / 保存 PDF','Print / Save PDF')}</button>
      <details class="cv-file-list"><summary>${t('其他简历版本','Other résumé versions')}</summary>
        <a href="${archiveAsset('cv/Xuefan-Liao-one-page.pdf')}" download>${t('作者原版 · 英文一页','Author’s original · one page')} ↓</a>
        <a href="${archiveAsset('cv/Xuefan-Liao-two-pages.pdf')}" download>${t('详细原版 · 英文两页','Extended original · two pages')} ↓</a>
        <a href="${archiveAsset('cv/Xuefan-Liao-archive.pdf')}" download>${t('旧版简历 · 英文','Earlier résumé · English')} ↓</a></details></div>
      <p class="cv-print-links"><a href="https://alsc001.github.io/${lang==='en'?'en.html':''}?lang=${lang}">alsc001.github.io</a> · <a href="${linkedIn}">LinkedIn</a> · <a data-fixed-view href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">Sci-Fi Gun · HDA</a></p>
    </header>
    ${cvReels()}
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
  const releaseReels=wireCVReels(sheet);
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
    releaseReels();afterPrint();cvExpanded=new Set(entries.filter(e=>e.open).map(e=>e.dataset.cvId));
    window.removeEventListener('beforeprint',beforePrint);window.removeEventListener('afterprint',afterPrint);
  };
}
