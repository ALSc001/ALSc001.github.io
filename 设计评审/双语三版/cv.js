'use strict';

let cvFocus='all';
let cvExpanded=new Set(['aim']);

function cvWaveStudyTitle(){
  return t('海洋与牛奶参数反演','Ocean and milk parameter inference');
}

function cvDemoLibrary(){
  const reel='cv/research-reel.mp4';
  return [
    {id:'oceanscope',title:'OceanScope',duration:'1:34',file:oceanFilmPath()+'.mp4',project:routes('ocean')+'#ocean-workflow',caption:t('在 OceanScope 中载入水面，沿同一条剖线检查参考与重建高度。','Load a surface in OceanScope and inspect reference and reconstructed heights along the same profile.')},
    {id:'fluid-lab',title:'Fluid Parameter Lab',duration:'3:00',file:panelFilmPath+'.mp4',project:routes('tools')+'#panel-demo',caption:t('在 Houdini 中比较海浪候选参数，再用独立机位验证牛奶喷口的位置。','Compare wave settings in Houdini, then check a milk nozzle estimate from a second camera.')},
    {id:'reconstruction',title:t('海洋重建与预测','Ocean reconstruction and forecasting'),start:0,caption:t('比较五条重建路线，再看同一目标时刻的模拟、重建与两种提前量的预测。','Compare five reconstruction routes, then inspect the simulation, reconstruction and two forecast horizons at one target instant.'),project:routes('research',edition,'reconstruction')+'#model-results',file:reel},
    {id:'inverse',title:cvWaveStudyTitle(),start:8,caption:t('比较不同风速下的海面，再看同一机位拍到的三组模拟牛奶倾倒。','Compare the ocean at different wind speeds, then three simulated milk pours from the same camera.'),project:routes('research',edition,'inverse')+'#inverse-replay',file:reel},
    {id:'gaussian',title:t('烟雾与水体的高斯表示','Gaussian representations of smoke and water'),start:18,caption:t('从九个机位检查我首次拟合的烟雾，再看 48 帧水体回放。','Inspect my first smoke fit from nine views, then watch a 48-frame water replay.'),project:routes('research',edition,'gaussian')+'#gs-compare',file:reel}
  ];
}

function cvDemoURL(id){
  return routes('cv')+'&demo='+id+'#cv-player';
}

function cvReels(){
  const demos=cvDemoLibrary(), artists=[
    ['FX Demo Reel','1:52',routes('fx')+'#fx-reel'],
    ['CG Generalist Demo Reel','2:24',cgReelURL()],
    ['Motion Graphics Demo Reel','1:20',routes('motion')+'#motion-reel']
  ];
  const link=(title,meta,href,id='')=>`<a data-fixed-view ${id?'data-cv-demo="'+id+'" aria-controls="cv-player"':''} href="${href}"><span>${title}</span><small>${meta}</small></a>`;
  return `<section class="cv-reels" id="cv-reels" aria-label="${t('工具演示与演示片','Demos and reels')}">
    <div class="cv-reel-row"><h2>${t('工具演示','Tool demos')}</h2><div>${demos.slice(0,2).map(d=>link(d.title,d.duration,cvDemoURL(d.id),d.id)).join('')}</div></div>
    <div class="cv-reel-row cv-studies" id="cv-research" data-cv-stop tabindex="-1"><h2>${t('当前研究','Current research')}</h2><div>
      <div class="cv-study-links">${demos.slice(2).map(d=>`<a data-fixed-view data-cv-study="${d.id}" href="${routes('research',edition,d.id)}">${d.title}</a>`).join('')}</div>
      ${link(t('观看研究合集','Watch the research reel'),t('三章 · 0:26','3 chapters · 0:26'),cvDemoURL('reconstruction'),'reconstruction')}
    </div></div>
    <div class="cv-reel-row"><h2>${t('艺术演示片','Artist reels')}</h2><div>${artists.map(([name,duration,url])=>link(name,duration,url)).join('')}</div></div>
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
    if(video.getAttribute('src')!==url){video.innerHTML=demo.id==='fluid-lab'?panelTracks():'';video.src=url;video.load()}
    cvPlayback={id:demo.id,time,play};
    video.currentTime=time;
    identify(demo);
    if(play)video.play().catch(()=>{});
  }
  sheet.querySelectorAll('[data-cv-demo]').forEach(link=>link.onclick=e=>{
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const demo=demos.find(d=>d.id===link.dataset.cvDemo);
    if(location.protocol!=='file:')history.replaceState(history.state,'',link.href);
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
    {id:'research',label:t('图形学研究','Graphics research'),items:[
      {
        id:'reconstruction',title:t('海洋重建与预测','Ocean reconstruction and forecasting'),kind:'Texas A&amp;M',
        credit:t('我为团队生成多视角海洋训练数据，协助训练模型，并<mark>开发 OceanScope</mark>，检查重建出的水面和模拟真值差多少。','I generate multiview ocean training data, help train the models and <mark>built OceanScope</mark> to check how far reconstructed surfaces are from the simulated reference.'),
        detail:t('在同一帧对照模拟水面检查波峰位置，再比较提前半秒和一秒的预测。','Inspect crest positions against the simulated surface, then compare forecasts made half a second and one second ahead.'),
        links:[[t('研究页面','Study'),routes('research',edition,'reconstruction')],['OceanScope',routes('ocean')],[t('研究片段','Reel chapter'),cvDemoURL('reconstruction')]]
      },
      {
        id:'inverse',title:cvWaveStudyTitle(),kind:t('参数估计与控制','Parameter estimation and control'),
        credit:t('我<mark>开发了 Fluid Parameter Lab</mark>：把 AI 从参考视频推算的参数填回 Houdini，逐帧比较五组候选参数生成的海浪；也用它检验模拟牛奶的喷口位置。','I <mark>built Fluid Parameter Lab</mark>, which feeds AI-inferred parameters back into Houdini and compares the waves from five candidate settings with the reference. I also use it to check nozzle position in simulated milk pours.'),
        detail:t('牛奶实验目前只用合成画面验证过，下一步接入实拍的倾倒视频。','The milk experiments have so far been tested on synthetic footage; filmed pours come next.'),
        links:[[t('研究页面','Study'),routes('research',edition,'inverse')],['Fluid Parameter Lab',routes('tools')],[t('研究片段','Reel chapter'),cvDemoURL('inverse')]]
      },
      {
        id:'gaussian',title:t('烟雾与水体的高斯表示','Gaussian representations of smoke and water'),kind:'Unreal Engine',
        credit:t('我在 Houdini 生成烟雾与水体的多视角训练数据，完成了我的首次烟雾高斯拟合，并与团队在 Unreal 中比较实时渲染的画质和速度。','I generated multiview smoke and water training data in Houdini, trained my first Gaussian representation of smoke and worked with the team in Unreal to compare image quality and rendering speed.'),
        detail:t('在同一机位比较薄烟边缘和水面反光，同时看每种表示的 GPU 耗时。','Compare smoke edges and water reflections from the same camera, alongside each representation’s GPU time.'),
        links:[[t('研究页面','Study'),routes('research',edition,'gaussian')],[t('研究片段','Reel chapter'),cvDemoURL('gaussian')]]
      }
    ]},
    {id:'film',label:t('影视与商业项目','Film and commercial work'),items:[
      {
        id:'aim',anchor:'cv-aim-high',title:t('潮·跃','Aim High'),kind:t('2024 · 新华社','2024 · Xinhua'),
        intro:t('纪录片跟随六名年轻运动员，记录他们通往巴黎奥运会的历程。','A documentary following six young athletes on the road to Paris 2024.'),
        role:t('视觉特效指导','Visual Effects Supervisor'),
        awards:t('影片获第七届 AIPS 体育媒体奖视频纪录片第三名、第 43 届米兰国际体育电影电视节「纪录片·个人运动」单元提名奖。','The film placed third in Video Documentary at the 7th AIPS Sport Media Awards and received a nomination in Individual Sport Documentary at the 43rd Milan International FICTS Festival.'),
        links:[[t('新华社视效指导署名','VFX supervisor credit at Xinhua'),'https://www.news.cn/sports/20240830/e82beac0dcb64c958a7e87e54ff297ca/c.html#:~:text='+encodeURIComponent('视效指导：廖雪帆')],[t('影片','Film'),'https://aipsawards.com/submission-video?id=112241'],[t('AIPS 获奖记录','AIPS results'),'https://aipsawards.com/single-news?id=20457'],[t('米兰提名记录','Milan nomination'),'https://sportsfilm.beijing2008.cn/c/2025-10-15/41102.shtml']]
      },
      {
        id:'tokyo',anchor:'cv-chasing-the-light',title:t('追光：东京之路','Chasing the Light: Tokyo 2021'),kind:t('2021 · 新华社','2021 · Xinhua'),
        intro:t('影片跟拍七名中国运动员，记录东京奥运会延期后他们如何继续备战。','The film follows seven Chinese athletes as they prepare for the postponed Tokyo Olympics.'),
        role:t('后期制作','Post-production'),
        awards:t('影片获第 32 届中国新闻奖新闻纪录片三等奖。','The film received third prize in News Documentary at the 32nd China News Awards.'),
        links:[[t('新华社动画包装与海报署名','Motion graphics and poster credits at Xinhua'),'https://www.xinhuanet.com/video/2021-08/10/c_1211326004.htm#:~:text='+encodeURIComponent('动画包装：廖雪帆')+','+encodeURIComponent('海报制作：廖雪帆')],[t('影片','Film'),'https://www.xinhuanet.com/video/2021-08/10/c_1211326004.htm'],[t('获奖记录','Award record'),'https://www.xinhuanet.com/2022-11/08/c_1129112419.htm']]
      },
      {
        id:'hero',title:t('凸变英雄X','To Be Hero X'),kind:'2025 · Bilibili',
        role:t('动画制作','Animation'),
        credit:t('我为作品集所示片段设计了动态图形和片名动画。','I designed the motion graphics and animated title for the excerpt shown in my portfolio.'),
        links:[[t('看我的片名动画','My title animation'),routes('motion')+'#title-animation'],[t('官方预告 · 2022','Official trailer · 2022'),'https://www.youtube.com/watch?v=DY-0ntGxoPo']]
      },
      {
        id:'light',title:t('哔哩哔哩寻光计划','Lightseeker Project'),kind:'2023 · Bilibili',
        intro:t('B 站为不同阶段的原创动画创作者提供指导、资金和发行支持。','Bilibili supports original animation creators with mentoring, funding and distribution.'),
        role:t('开屏动画制作','Opening Animation'),
        credit:t('我为发布活动制作了动态图形与三维动画。','I created motion graphics and 3D animation for the launch.'),
        links:[[t('计划介绍','About the program'),'https://www.bilibili.com/video/BV1mg411P7W2/']]
      },
      {
        id:'campaigns',title:t('电子产品、汽车与游戏广告','Electronics, automotive and game campaigns'),kind:'The Mill',
        role:t('动态图形设计师','Motion Graphic Designer'),
        intro:t('在 The Mill，我参与的客户项目还包括 OPPO、华为和巴黎欧莱雅。','My client work at The Mill also included projects for OPPO, Huawei and L’Oréal Paris.'),
        credit:t('OnePlus Pad 两段镜头的灯光、动画与合成。Kia 镜头的贴图、灯光、动画与特效合成。《原神》预告片镜头的灯光与渲染。','Lighting, animation and compositing on two OnePlus Pad shots. Texturing, lighting, animation and FX compositing on Kia shots. Lighting and rendering on a Genshin Impact trailer.'),
        links:[['OnePlus Pad',routes('commercial')],['Kia',routes('kia')]]
      }
    ]}
  ];
  const skills=[
    [t('特效制作','FX production'),t('Houdini、刚体破碎、爆炸、程序化建模与 Unreal Engine。','Houdini, rigid-body destruction, explosions, procedural modeling and Unreal Engine.')],
    [t('动态图形与合成','Motion & compositing'),t('Maya、Blender、Cinema 4D、Nuke 和 After Effects。','Maya, Blender, Cinema 4D, Nuke and After Effects.')],
    [t('编程','Programming'),t('Python、PyTorch、Houdini VEX','Python, PyTorch, Houdini VEX')]
  ];
  const edxCourses=[
    ['b024a2f8bc41463ab0cbbdbdd781650a',t('Python 编程入门','Introduction to Python Programming')],
    ['b77c23bfc33a40de8e7fbf6a869873a3',t('Java 面向对象编程入门','Introduction to Object-Oriented Programming with Java')],
    ['1d01627fa8f446308ab55a01102b5cd2',t('数据结构与算法','Data Structures &amp; Algorithms')]
  ];
  const education=[
    [t('得克萨斯 A&M 大学','Texas A&amp;M University'),t('可视化理学硕士（论文型） · 预计 2027.05','M.S. in Visualization (Thesis) · expected May 2027')],
    [t('计算机科学课程（edX）· 2025','Computer Science Coursework (edX) · 2025'),`<span id="cv-edx" class="cv-course-list">${edxCourses.map(([id,title])=>`<a href="https://credentials.edx.org/credentials/${id}/">${title}</a>`).join('<br>')}</span>`],
    ['Think Tank Training Centre',t('影视 Houdini 文凭 · 2024.02–2025.06','Houdini for Film diploma · Feb 2024–Jun 2025')],
    [t('中国传媒大学','Communication University of China'),t('数字媒体艺术学士 · 2018.09–2022.06','Bachelor of Digital Media Art · Sep 2018–Jun 2022')]
  ];
  const volunteering=[
    [t('上海马拉松','Shanghai International Marathon'),t('11 月','Nov'),t('现场<mark>急救</mark>志愿者','On-site <mark>first aid</mark> volunteer')],
    [t('第五届费那奇北京动画周','5th Feinaki Beijing Animation Week'),t('11 月','Nov'),t('线上<mark>编辑</mark>志愿者','Online <mark>editorial</mark> volunteer')],
    [t('第五届东布洲国际动画周','5th TOPU International Animation Festival'),t('10–11 月','Oct–Nov'),t('现场<mark>展务</mark>志愿者','On-site <mark>exhibition</mark> volunteer')],
    [t('费那奇动画周 · 上海站','Feinaki Animation Week, Shanghai'),t('6–7 月','Jun–Jul'),t('现场<mark>展务</mark>与线上<mark>宣传</mark>志愿者','Volunteer for on-site <mark>exhibitions</mark> and online <mark>publicity</mark>')]
  ];
  const millCredits=[
    [t('电子产品','Electronics'),`<a data-fixed-view data-astro-reload href="${routes('commercial')}#pad-shots">OnePlus Pad</a>${t(' 的两段镜头由我负责灯光、动画与合成。我也为 OnePlus Buds2 广告制作模拟、动画、灯光与渲染。',' — lighting, animation and compositing on two shots. Simulation, animation, lighting and rendering for OnePlus Buds2.')}`],
    [t('汽车','Automotive'),`<a data-fixed-view data-astro-reload href="${routes('kia')}#kia-shots">Kia</a>${t(' 城市篇与森林篇中，我负责部分镜头的贴图、灯光、动画与特效合成。',' — texturing, lighting, animation and FX compositing on selected City and Forest shots.')}`],
    [t('游戏','Games'),t('为《原神》预告片中的镜头制作灯光与渲染。','Lit and rendered shots for a Genshin Impact trailer.')],
    [t('美妆','Beauty'),t('为巴黎欧莱雅广告制作模拟、动画、灯光与渲染。','Created simulations, animation, lighting and renders for L’Oréal Paris.')]
  ];
  const experience=[
    [t('得克萨斯 A&M 大学','Texas A&amp;M University'),t('科研传播研究生助理','Graduate Assistant'),t('','Research Communications'),t('2025.08–至今','Aug 2025–present'),t('在研究部（Division of Research）的科研传播团队工作。','Research Communications team, Division of Research.')],
    [t('腾讯','Tencent'),t('多媒体设计实习生','Multimedia Design Intern'),'',t('2026 夏','Summer 2026'),t('我为腾讯互动娱乐事业群（IEG）的 AI 平台探索设计方案，并制作视觉设计素材。','At Tencent Games (IEG), I explored design directions for an AI platform and created visual assets for it.')],
    ['The Mill',t('动态图形设计师','Motion Graphic Designer'),t('VFX 团队 · 上海','VFX Team · Shanghai'),t('2022.08–2023.08','Aug 2022–Aug 2023'),millCredits],
    [t('新华社','Xinhua News Agency'),t('后期制作实习生','Post-production intern'),t('北京','Beijing'),t('2021.07–2021.08','Jul–Aug 2021'),
      t('在体育部制作动画、海报及后期内容，参与东京奥运纪录片《追光：东京之路》。','Created animation, posters and post-production materials for the sports desk and contributed to the documentary Chasing the Light: Tokyo 2021.')]
  ];
  const labels={all:t('全部','All'),research:t('研究','Research'),film:t('影视与商业','Film &amp; commercial')};
  const pdf='cv/ALSc001-CV-'+lang+'.pdf';
  const pdfHref=siteBuild?siteAsset(pdf):'../../public/'+pdf;
  document.title='Scout Liao · '+t('个人履历','Curriculum Vitae');
  return `<article class="cv-sheet" data-cv-sheet>
    <header class="cv-head"><div><p class="cv-kicker">${t('个人履历','Curriculum vitae')} / Xuefan Liao</p><h1>Scout Liao${inkDot}</h1>
      <p class="cv-role">${t('VFX 艺术家 · Texas A&amp;M 大学可视化硕士研究生','VFX Artist · MS student in Visualization at Texas A&amp;M')}</p>
      <p class="cv-bio">${t('我为团队的海面重建与预测研究生成训练数据，也开发了 OceanScope 来测量重建误差。我在 Houdini 里回放海浪和牛奶倾倒，检验从视频推算的模拟参数。','I generate training data for our team’s ocean reconstruction and forecasting research and built OceanScope to measure reconstruction error. I also replay waves and milk pours in Houdini to test settings inferred from video.')}</p>
      <p class="cv-contact"><a href="mailto:scoutl@tamu.edu">scoutl@tamu.edu</a> · <a href="mailto:${studioEmail}">${studioEmail}</a> · <a href="https://alsc001.github.io/">alsc001.github.io</a> · <a href="${linkedIn}">LinkedIn</a></p>
      <nav class="cv-jumps" aria-label="${t('简历章节','CV sections')}">
        <a href="#cv-research">${t('研究','Research')}</a><span aria-hidden="true">·</span>
        <a href="#cv-experience">${t('工作经历','Experience')}</a><span aria-hidden="true">·</span>
        <a href="#cv-film" data-fixed-view>${t('影视项目','Film projects')}</a><span aria-hidden="true">·</span>
        <a href="#cv-scholarships">${t('奖学金','Scholarships')}</a>
      </nav>
    </div><div class="cv-actions" role="group" aria-label="${t('简历 PDF','CV PDFs')}">
      <a class="cv-pdf" href="${archiveAsset('cv/Xuefan-Liao-one-page.pdf')}" target="_blank" rel="noopener">${t('英文申请简历 · 一页','Application CV · 1 page')} ↗</a>
      <a href="${archiveAsset('cv/Xuefan-Liao-two-pages.pdf')}" target="_blank" rel="noopener">${t('英文详细简历 · 两页','Detailed CV · 2 pages')} ↗</a>
      <a href="${pdfHref}" download="ALSc001-CV-${lang}.pdf">${t('下载中文网页版 PDF','Download web CV (PDF)')} ↓</a>
      <button type="button" data-print>${t('打印此页','Print this page')}</button>
    </div>
      <p class="cv-print-links"><a data-fixed-view href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">Sci-Fi Gun · HDA</a></p>
    </header>
    ${cvReels()}
    <div class="cv-columns"><aside class="cv-skills"><h2>${t('教育背景','Education')}</h2>
      <dl>${education.map(([school,degree])=>`<div><dt>${school}</dt><dd>${degree}</dd></div>`).join('')}</dl>
      <section class="cv-scholarships" id="cv-scholarships" data-cv-stop tabindex="-1" aria-labelledby="cv-scholarships-title">
        <h2 id="cv-scholarships-title">${t('奖学金','Scholarships')} <small>${t('2026 秋','Fall 2026')}</small></h2>
        <ul>
          <li><a href="https://pvfa.tamu.edu/news/2026/05/02/viz-a-gogo-33-celebrates-student-work-with-awards-and-scholarships/#:~:text=DreamWorks%20Alumni%20Award%3A%20Xuefan%20Liao">${t('DreamWorks 校友奖','DreamWorks Aggie Vizzers in the Industry Award')}</a>
            <a class="cv-scholarship-event" href="https://viz-a-gogo.com/website_7e77c08d/winners/">Viz-a-GoGo 33 ↗</a></li>
          <li>${t('可视化研究生项目小额资助','Visualization Graduate Program Mini-Grant')}</li>
          <li>${t('表演、可视化与美术学院研究资助奖学金','PVFA Research Assistance Scholarship')}</li>
        </ul>
      </section>
      <h2>${t('专业方向','Practice')}</h2><dl>${skills.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <section class="cv-volunteering" id="cv-volunteering" aria-labelledby="cv-volunteering-title">
      <h2 id="cv-volunteering-title">${t('志愿者经历','Volunteering')} <small>2023</small></h2>
      <dl>${volunteering.map(([event,months,role])=>`<div><dt>${event}</dt><dd><span>${months}</span> · ${role}</dd></div>`).join('')}</dl>
    </section>
    </aside>
    <div class="cv-main"><section class="cv-experience" id="cv-experience" data-cv-stop tabindex="-1" aria-labelledby="cv-experience-title"><h2 id="cv-experience-title">${t('工作经历','Experience')}</h2>
      ${experience.map(([employer,role,context,dates,work])=>`<div class="cv-position"><h3>${employer}</h3><p class="cv-position-role"><mark>${role}</mark> · ${context?context+' · ':''}<span class="cv-dates">${dates}</span></p>${Array.isArray(work)
        ? `<dl class="cv-client-work">${work.map(([sector,credit])=>`<div><dt>${sector}</dt><dd>${credit}</dd></div>`).join(' ')}</dl>`
        : `<p>${work}</p>`}</div>`).join('')}
    </section><section class="cv-work" id="cv-work" aria-labelledby="cv-work-title"><h2 id="cv-work-title">${t('项目经历','Selected work')}</h2>
      <div class="cv-filter" role="group" aria-label="${t('按方向筛选项目','Filter projects by discipline')}">${Object.entries(labels).map(([key,label])=>`<button type="button" data-cv-filter="${key}" aria-pressed="${cvFocus===key}">${label}</button>`).join('')}</div>
      ${groups.map(group=>`<section class="cv-project-group" data-cv-section="${group.id}" ${group.id==='film'?'id="cv-film" data-cv-stop tabindex="-1"':''}><h3>${group.label}</h3><div class="cv-entries">${group.items.map(({id,anchor,title,kind,role,intro,credit,awards,detail,links})=>`<details class="cv-entry" data-cv-id="${id}" data-cv-group="${group.id}" ${anchor?`id="${anchor}" data-cv-stop tabindex="-1"`:''} ${cvExpanded.has(id) || (anchor && routeURL.hash==='#'+anchor)?'open':''}>
        <summary><span class="cv-entry-kind">${kind}</span>${role?`<span class="cv-project-heading"><strong>${title}</strong><span class="cv-project-role">${role}</span></span>`:`<strong>${title}</strong>`}
          ${intro?`<span class="cv-project-intro">${intro}</span>`:''}${credit?`<span class="cv-summary">${credit}</span>`:''}
          ${awards?`<span class="cv-awards">${awards}</span>`:''}</summary>
        <div class="cv-detail">${detail?`<p>${detail}</p>`:''}${links.map(([label,href])=>`<a data-fixed-view href="${href}">${label} →</a>`).join(' ')}</div></details>`).join('')}</div></section>`).join('')}<span class="visually-hidden" data-cv-status role="status"></span>
    </section></div></div>
    </article>`;
}

function wireCV(sheet){
  const releaseReels=wireCVReels(sheet);
  const entries=[...sheet.querySelectorAll('.cv-entry')],buttons=[...sheet.querySelectorAll('[data-cv-filter]')];
  let printState=null;
  const isFilmCredit=hash=>entries.some(row=>row.id && '#'+row.id===hash && row.dataset.cvGroup==='film');
  if(isFilmCredit(routeURL.hash) && cvFocus==='research')cvFocus='film';
  function filter(){
    let count=0;
    for(const row of entries){
      row.hidden=cvFocus!=='all'&&row.dataset.cvGroup!==cvFocus;
      if(!row.hidden)count++;
    }
    sheet.querySelectorAll('[data-cv-section]').forEach(section=>{section.hidden=cvFocus!=='all'&&section.dataset.cvSection!==cvFocus});
    const filmLink=sheet.querySelector('.cv-jumps a[href$="#cv-film"]');
    if(cvFocus==='research'){
      const url=new URL(location.href);
      url.searchParams.delete('cvFocus');
      url.hash='cv-film';
      filmLink.href=url.href;
    }else filmLink.setAttribute('href','#cv-film');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cvFilter===cvFocus)));
    sheet.querySelector('[data-cv-status]').textContent=t('显示 '+count+' 项','Showing '+count+' projects');
  }
  buttons.forEach(b=>b.onclick=()=>{
    cvFocus=b.dataset.cvFilter;
    if(cvFocus==='research' && (location.hash==='#cv-film' || isFilmCredit(location.hash)))history.replaceState(history.state,'','#cv-work');
    filter();updateAddress();
  });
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
