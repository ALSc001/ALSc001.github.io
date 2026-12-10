function unrealPlate(file, id, label) {
  return `<button type="button" class="apple-plate" aria-haspopup="dialog" data-apple-plate="${id}"><img loading="lazy" decoding="async" alt="" src="${archiveAsset(file)}"><span><span>${label}</span><i aria-hidden="true">⤢</i></span></button>`;
}

function unrealGalleryDialog() {
  return `<dialog class="character-lightbox apple-lightbox" aria-labelledby="apple-image-title">
      <header class="character-lightbox-head"><strong id="apple-image-title"></strong><button type="button" data-apple-zoom aria-pressed="false">${t('原始尺寸','Actual size')}</button><button type="button" autofocus data-apple-close>${t('关闭','Close')} ×</button></header>
      <div class="apple-zoom-stage" tabindex="0" role="region" aria-labelledby="apple-image-title"><img alt=""></div>
      <footer><button class="character-arrow" type="button" data-apple-step="-1" aria-label="${t('上一张','Previous image')}">←</button><p aria-live="polite"></p><button class="character-arrow" type="button" data-apple-step="1" aria-label="${t('下一张','Next image')}">→</button></footer>
    </dialog>`;
}

const appleFilmSource='https://www.scoutl.com/raylux-1-2-2';

function appleRigDemo(hidden=false) {
  const targets=[t('左侧','Left'),t('正前方','Front'),t('右侧','Right')];
  return `<apple-camera-rig ${hidden?'hidden':''} data-assets="${archiveAsset('apple-commercial/rig/')}" role="group" aria-label="${t('操纵摄像头','Aim the camera')}">
    <div class="ar-stage">
      <img class="ar-still" alt="${t('片中监控摄像头','The surveillance camera from the film')}" draggable="false">
      <canvas aria-hidden="true"></canvas>
      <div class="ar-targets" role="group" aria-label="${t('转向目标','Aim points')}">${targets.map((label,i)=>`<button type="button" data-aim="${i}" aria-pressed="${i===1}" aria-label="${t('转向','Aim ')}${label}"><span aria-hidden="true">${'ABC'[i]}</span></button>`).join('')}</div>
    </div>
    <div class="ar-caption"><span>${t('点选目标','Choose a target')}</span><output aria-live="off">B</output></div>
  </apple-camera-rig>`;
}

function appleProject() {
  const title=t('Apple 广告复现','Recreating an Apple commercial');
  const steps=[
    ['apple-wardrobe',t('角色与服装','Character & clothing')],
    ['apple-performance',t('表演捕捉','Performance capture')],
    ['apple-scene',t('道具与场景','Props & environment')],
    ['apple-finish',t('特效与片尾','FX & end title')]
  ];
  const image=(n,zh,en)=>unrealPlate('apple-commercial/plate-'+n+'.webp',n,t(zh,en));
  const at=(seconds,label)=>`<button class="apple-cue" type="button" data-apple-time="${seconds}"><time>00:${String(seconds).padStart(2,'0')}</time> ${label} <i aria-hidden="true">↗</i></button>`;
  return `<a class="back-wall" data-astro-reload href="${routes('home')}#archive-apple">← ${t('返回首页 Apple 广告卡片','Back to the Apple commercial card')}</a>
    <header class="case-head ocean-head apple-heading"><p class="artist-role" lang="en">Scout Liao · Unreal Engine 5</p>
    <h1>${title}</h1><p>${t('我在 Unreal 中独立复现了一支关于 iPhone 隐私的广告。从街头转动的监控摄像头，到人物低头看手机的表演，再到最后的锁形标志，下面可以逐段看我怎样制作这些镜头。','I recreated an iPhone privacy commercial in Unreal. Follow the street cameras as they turn, watch the characters react to their phones, then see how I built the closing lock animation.')}</p></header>
    <div class="paper-layout film-layout apple-project">${paperContents([['full-film',t('完整成片','Full film')],['apple-process',t('制作流程','Production workflow')],...steps],t('本片目录','Film contents'))}
    <div class="paper-body">
      ${fullFilm(t('广告复现 · 00:34','Commercial recreation · 00:34'),'apple-commercial/film.mp4','apple-commercial/poster.webp',appleFilmSource)}
      <p class="apple-film-note">${t('主画面是我的复现，右下角是同一时刻的广告参考。','My recreation fills the frame. The inset at the lower right shows the corresponding reference shot.')}</p>
      <section id="apple-process" data-paper-stop><h2>${t('制作流程','Production workflow')}</h2>
        <div class="apple-map"><div class="apple-flow-sheet">${image(1,'原始流程图 · 从 MetaHuman 到动作重定向','Original workflow · MetaHuman to motion retargeting')}<div class="apple-flow-nodes">
          ${[['apple-wardrobe',steps[0][1]],['apple-face',t('面部捕捉','Facial capture')],['apple-motion',t('身体动捕','Body capture')]].map(([id,name])=>`<a href="#${id}" data-astro-reload aria-label="${name}" title="${name}"></a>`).join('')}</div></div>
        <nav aria-label="${t('按工序查看','Explore the production stages')}">${steps.map(([id,label])=>`<a data-astro-reload href="#${id}">${label} <i aria-hidden="true">↓</i></a>`).join('')}</nav></div></section>
      <section id="apple-wardrobe" data-paper-stop><h2>${steps[0][1]}</h2>
        <p>${t('我把 MetaHuman 以 FBX 导出，在 MetaTailor 给服装绑定权重，用 Substance Painter 做贴图。服装骨骼网格在 Blender 里清理后，再接回 Unreal 的 MetaHuman 蓝图，让衣服跟随角色动作。','I exported the MetaHuman as an FBX, bound the clothing in MetaTailor and textured it in Substance Painter. After cleaning the garment mesh in Blender, I attached it to the skeletal hierarchy in the Unreal MetaHuman Blueprint so it followed the performance.')}</p>
        <div class="apple-plates">${image(2,'MetaTailor · 紫色上衣的穿着效果','MetaTailor · fitting the purple shirt')}${image(3,'服装库 · 上衣、长裤与鞋','Wardrobe library · shirts, trousers and shoes')}</div></section>
      <section id="apple-performance" data-paper-stop><h2>${steps[1][1]}</h2>
        <div class="apple-performance"><div id="apple-face" data-paper-stop><h3>${t('面部表演','Facial performance')}</h3><p>${t('我录下面部表演，用 Live Link Face 处理捕捉数据，再把表情动画应用到角色脸上。','I recorded the facial performance, processed the capture with Live Link Face and applied the animation to the character.')}</p>${at(9,t('看紫衣角色的表情','See the character in purple'))}</div>
        <div id="apple-motion" data-paper-stop><h3>${t('身体动作','Body motion')}</h3><p>${t('我用 QuickMagic 从视频提取身体动作，在 Cascadeur 中清理动作数据，再导入 Unreal，重定向到片中的角色。','I extracted body motion from video with QuickMagic, refined it in Cascadeur and retargeted the animation to the characters in Unreal.')}</p>${at(3,t('看街头人物动作','Watch the street performance'))}</div></div></section>
      <section id="apple-scene" data-paper-stop><h2>${steps[2][1]}</h2><p>${t('片中大部分模型由我在 Blender 制作。我用 Maya 绑定，在 Unreal 中重建环境，并完成了片中的动画。顺着监控摄像头的建模、控制器和镜头布局，可以看到同一道具怎样进入最终画面。','I modeled most of the assets in Blender, rigged in Maya, animated the shots and rebuilt the environment in Unreal. Follow the surveillance camera from its modeled housing through its rig and shot layout, then look at the lighting in the phone shot.')}</p>
        <div id="apple-camera-rig" data-paper-stop><h3>${t('试转摄像头','Aim the camera')}</h3>${appleRigDemo()}</div>
        <div class="apple-plates">${image(7,'Blender · 监控摄像头模型','Blender · surveillance camera model')}${image(9,'Maya · 摄像头绑定控制器','Maya · camera rig controls')}${image(10,'Maya · 摄像头镜头布局','Maya · surveillance camera layout')}${image(11,'Unreal · 室内手机镜头','Unreal · lighting the interior phone shot')}</div></section>
      <section id="apple-finish" data-paper-stop><h2>${steps[3][1]}</h2><p>${t('我在 Houdini 里制作爆炸与刚体破碎模拟，并为广告末尾的标志制作动态图形。最后几秒，画面从城市切到锁形标志。','I simulated the explosion and rigid-body destruction in Houdini and animated the closing logo. In the last few seconds the edit moves from the city to the lock motif.')}</p>
        <div class="apple-plates">${image(6,'Houdini · 破碎模拟与节点','Houdini · fractured pieces and simulation nodes')}${image(4,'Blender · 片尾图形准备','Blender · end-title geometry')}${image(5,'After Effects · 锁形标志合成','After Effects · compositing the lock mark')}</div>
        ${at(27,t('回看品牌标志','Replay the closing mark'))}</section>
      <p class="apple-credit">${t('Scout Liao 独立制作 · 个人广告复现。右下角参考画面来自 Apple 原广告。','Recreated independently by Scout Liao. The inset footage is from the original Apple commercial.')}</p>
    </div>
    ${unrealGalleryDialog()}</div>`;
}

function wireUnrealProject(section) {
  const stopContents=wirePaperContents(section.querySelector('.paper-toc'));
  const plates=[...section.querySelectorAll('[data-apple-plate]')];
  const dialog=section.querySelector('dialog'), stage=dialog.querySelector('.apple-zoom-stage');
  const zoom=dialog.querySelector('[data-apple-zoom]');
  let index=0;
  function setZoom(on) {
    stage.classList.toggle('actual-size',on);
    zoom.setAttribute('aria-pressed',String(on));
    stage.scrollTo(0,0);
  }
  function show(i) {
    index=(i+plates.length)%plates.length;
    const source=plates[index], label=source.querySelector('span > span').textContent;
    dialog.querySelector('img').src=source.querySelector('img').src;
    dialog.querySelector('strong').textContent=label;
    dialog.querySelector('footer p').textContent=(index+1)+' / '+plates.length+' · '+label;
    setZoom(false);
  }
  plates.forEach((plate,i)=>plate.onclick=()=>{show(i);dialog.showModal()});
  for(const button of dialog.querySelectorAll('[data-apple-step]'))button.onclick=()=>show(index+Number(button.dataset.appleStep));
  dialog.onkeydown=e=>{
    if(stage.classList.contains('actual-size')&&e.target===stage)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1))}
  };
  zoom.onclick=()=>setZoom(!stage.classList.contains('actual-size'));
  dialog.querySelector('[data-apple-close]').onclick=()=>dialog.close();
  const video=section.querySelector('#full-film video');
  const chapter = Number(query.get('filmTime'));
  if (page==='edge' && [28,195,245].includes(chapter) && !filmPlayback.has(video.src)) video.currentTime=chapter;
  for(const button of section.querySelectorAll('[data-apple-time]'))button.onclick=()=>{
    video.currentTime=Number(button.dataset.appleTime);
    video.pause();
    video.focus({preventScroll:true});
    const film=video.closest('figure');
    history.replaceState(history.state,'','#full-film');
    film.scrollIntoView({block:'start',behavior:'instant'});
  };
  return ()=>{stopContents();if(dialog.open)dialog.close()};
}
