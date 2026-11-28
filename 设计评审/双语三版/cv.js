'use strict';

let cvFocus='all';
let cvExpanded=new Set(['f1160']);

function cvPage(){
  const byId=Object.fromEntries(wallProjects().map(p=>[p.id,p]));
  const projects=[
    ['f1160','F1160 · SHOT2',t('独立作品','Solo project'),
      t('独立完成毕业短片《F1160》。逐帧对照成片与白模。','Created F1160 as a solo graduation film. Compare the final render and clay pass frame by frame.'),
      t('从第 51 帧观察机器人抬头时眼窝的轮廓和金属反光。','Start at frame 51 to inspect the eye socket and metal highlights as the robot looks up.')],
    ['reel',t('FX 镜头拆解','FX shot breakdowns'),t('团队技术镜头','Team FX studies'),
      t('在 Unreal Engine 中比较水体的表面反光，以及调色前后的烟羽边缘。','Compare water reflections and the thin edges of a smoke plume before and after grading in Unreal Engine.'),
      t('OceanBox 的 48 帧回放把网格、高斯和相机贴片对齐在同一时刻。烟雾案例保留同一机位与几何，便于单独观察颜色变化。','The 48-frame OceanBox sequence aligns mesh, splat and billboard renders in time. The smoke study holds camera and geometry fixed to isolate the colour change.')],
    ['ocean','OceanScope',t('交互工具','Interactive tool'),
      t('把海面的参考高度和重建高度放到同一视角逐帧比较。','Compare reference and reconstructed sea-surface heights frame by frame from the same viewpoint.'),
      t('Gentle 案例包含九个采样帧，可以沿剖线检查波峰的位置和高度。','Nine sampled frames from the Gentle case allow inspection of crest position and height along a cross-section.')],
    ['houdini','Ocean Parameter Lab',t('Houdini AI 插件','Houdini AI plug-in'),
      t('从参考海浪出发，在五组候选海况之间比较振幅、风速与风向。','Start from a reference wave and compare amplitude, wind speed and direction across five candidate sea states.'),
      t('P05 回放把参数与频谱误差放在一起，便于从数值返回对应的水面画面。','In the P05 replay, candidate settings sit alongside spectral error so each score can be traced back to its surface.')],
    ['reconstruction',byId.reconstruction.title,t('在研','In progress'),
      t('用同帧高度图和剖线检查多视角水面重建。预测是后续研究方向。','Evaluate multi-view sea-surface reconstruction with matched height maps and cross-sections. Forecasting is the next stage.'),
      t('公开案例可切换参考、重建与高度差，检查局部误差如何随时间变化。','The public case provides reference, reconstruction and height-difference views for tracking local errors over time.')],
    ['inverse',byId.inverse.title,t('在研','In progress'),
      t('通过五组 P05 回放，比较 Houdini 参数变化对海浪频谱的影响。','Compare five P05 replays to study how Houdini parameters affect the wave spectrum.'),
      t('每组候选都在相同的 96 个采样帧上评分，可并排检查相近分数对应的波形。','All five candidates are scored over the same 96 sampled frames. Paired replays reveal how similar scores can correspond to different wave shapes.')],
    ['gaussian',byId.gaussian.title,t('在研','In progress'),
      t('比较体积、网格、高斯与贴片在固定机位下呈现的烟雾和水体细节。','Study how volumes, meshes, splats and billboards preserve smoke and water detail at fixed viewpoints.'),
      t('烟雾采用三个静态机位，水体采用机位 048 的对齐序列。','The smoke comparison uses three static camera views. The water comparison uses a frame-aligned sequence at camera 048.')]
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
    ['The Mill',t('动态图形设计师 · 上海','Motion Graphic Designer · Shanghai'),'2022.08–2023.08',
      t('在动态设计团队中，负责 OnePlus Pad 案例所示两段镜头的灯光、动画与合成。为巴黎欧莱雅广告制作动态模拟、灯光、动画和渲染。','As part of the motion design team, handled lighting, animation and compositing on the two featured OnePlus Pad shots. Worked on dynamics, lighting, animation and rendering for L’Oréal Paris.')],
    [t('新华社','Xinhua News Agency'),t('后期制作实习生 · 北京','Post-production intern · Beijing'),'2021.07–2021.08',
      t('在体育部制作动画、海报及后期内容，参与东京奥运纪录片《Chasing the Light: Tokyo 2021》。','Created animation, posters and post-production materials for the sports desk and contributed to the documentary Chasing the Light: Tokyo 2021.')]
  ];
  const labels={all:t('全部','All'),fx:'FX',tools:t('工具','Tools'),research:t('研究','Research')};
  const pdf='cv/ALSc001-CV-'+lang+'.pdf';
  const pdfHref=siteBuild?siteAsset(pdf):'../../public/'+pdf;
  document.title='Scout Liao · '+t('个人履历','Curriculum Vitae');
  return `<article class="cv-sheet" data-cv-sheet>
    <header class="cv-head"><div><p class="cv-kicker">${t('个人履历','Curriculum vitae')} / Xuefan Liao</p><h1>Scout Liao${inkDot}</h1>
      <p class="cv-role">${t('FX 艺术家 · 图形学研究者','FX Artist &amp; Graphics Researcher')}</p>
      <p class="cv-bio">${t('我从广告的动态图形与灯光制作走向 Houdini 特效和图形学研究，现在用交互工具研究海面重建和体积烟雾。','My work spans motion design and lighting for commercials, Houdini effects and graphics research. I build interactive tools to study ocean reconstruction and volumetric smoke.')}</p>
      <p class="cv-contact"><a href="mailto:${studioEmail}">${studioEmail}</a> · <a href="${portfolioArchive}">scoutl.com</a></p>
      <nav class="cv-highlights" aria-label="${t('代表作品','Portfolio highlights')}">
        <a data-fixed-view href="${routes('fx')}#cg-reel">CG Demo Reel <small>2:24</small></a>
        <a data-fixed-view href="${routes('commercial')}">OnePlus Pad <small>${t('两段镜头','Two shots')}</small></a>
        <a data-fixed-view href="${routes('procedural')}&amp;hdaFrame=${modelClip.comparison}#hda-comparison">Sci-Fi Gun <small>HDA · 00:29</small></a>
      </nav>
    </div><div class="cv-actions"><a class="cv-pdf" href="${pdfHref}" download="ALSc001-CV-${lang}.pdf">${t('下载中文 PDF','Download English PDF')} ↓</a>
      <button type="button" data-print>${t('打印 / 保存 PDF','Print / Save PDF')}</button>
      <a class="cv-github" href="${githubProfile}">GitHub ↗</a></div>
      <p class="cv-print-links"><a href="https://alsc001.github.io/${lang==='en'?'en.html':''}?lang=${lang}">alsc001.github.io</a> · <a href="${githubProfile}">github.com/ALSc001</a></p>
    </header>
    <div class="cv-columns"><aside class="cv-skills"><h2>${t('教育背景','Education')}</h2>
      <dl>${education.map(([school,degree])=>`<div><dt>${school}</dt><dd>${degree}</dd></div>`).join('')}</dl>
      <h2>${t('专业方向','Practice')}</h2><dl>${skills.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></aside>
    <div class="cv-main"><section class="cv-experience"><h2>${t('工作经历','Experience')}</h2>
      ${experience.map(([employer,role,dates,work])=>`<div class="cv-position"><h3>${employer}</h3><p class="cv-position-role">${role} · ${dates}</p><p>${work}</p></div>`).join('')}
    </section><section class="cv-work" id="cv-work" aria-labelledby="cv-work-title"><h2 id="cv-work-title">${t('项目经历','Selected work')}</h2>
      <div class="cv-filter" role="group" aria-label="${t('按方向筛选项目','Filter projects by discipline')}">${Object.entries(labels).map(([key,label])=>`<button type="button" data-cv-filter="${key}" aria-pressed="${cvFocus===key}">${label}</button>`).join('')}</div>
      <div class="cv-entries">${projects.map(([id,title,kind,description,detail])=>{
        const solo=id==='f1160',teamShot=id==='reel',shot=solo||teamShot;
        const project=byId[solo?'reel':id];
        const href=solo?shot2BreakdownURL():teamShot?project.href+'&amp;shot=water#breakdown':project.href;
        return `<details class="cv-entry" data-cv-id="${id}" data-cv-group="${project.group}" ${cvFocus!=='all'&&cvFocus!==project.group?'hidden':''} ${cvExpanded.has(id)?'open':''}>
          <summary><span class="cv-entry-kind">${kind}</span><strong>${title}</strong><span class="cv-summary">${description}</span></summary>
          <div class="cv-detail"><p>${detail}</p><a href="${href}" ${shot?'data-fixed-shot':''} aria-label="${t('查看','View ')}${title}">${shot?t('看镜头拆解','View shot breakdowns'):t('查看项目','View project')} →</a></div></details>`;
      }).join('')}</div><span class="visually-hidden" data-cv-status role="status"></span>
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
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cvFilter===cvFocus)));
    sheet.querySelector('[data-cv-status]').textContent=t('显示 '+count+' 项','Showing '+count+' projects');
  }
  buttons.forEach(b=>b.onclick=()=>{cvFocus=b.dataset.cvFilter;filter();updateAddress()});
  function beforePrint(){
    if(printState)return;
    printState=entries.map(e=>[e.hidden,e.open]);
    entries.forEach(e=>{e.hidden=false;e.open=true});
  }
  function afterPrint(){
    if(!printState)return;
    entries.forEach((e,i)=>{[e.hidden,e.open]=printState[i]});
    printState=null;
  }
  window.addEventListener('beforeprint',beforePrint);window.addEventListener('afterprint',afterPrint);
  return ()=>{
    afterPrint();cvExpanded=new Set(entries.filter(e=>e.open).map(e=>e.dataset.cvId));
    window.removeEventListener('beforeprint',beforePrint);window.removeEventListener('afterprint',afterPrint);
  };
}
