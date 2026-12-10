'use strict';

const fxState={shot:'water',pass:'mesh',frame:0};
let resumeRbdPlayback=false;
const homeFxShot='f1160-shot2';
const homeFxFrame=51;

function filmShotState(shot,url){
  const query=url.searchParams;
  const matches=query.get('shot')===shot.id||(!query.has('shot')&&url.hash==='#'+shot.id);
  const saved=matches?Number(query.get('shotFrame')):NaN;
  const frame=Number.isInteger(saved)&&saved>=shot.start&&saved<shot.start+shot.count
    ?saved:shot.id===homeFxShot?homeFxFrame:shot.start;
  const pass=matches&&shot.passes.find(p=>p[0]===query.get('pass'));
  return {shot:shot.id,pass:(pass||shot.passes[0])[0],frame:frame-shot.start};
}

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
    {id:'f1160-shot2',title:t('镜头 2 · 抬头','Shot 2 · Looking up'),project:'F1160',ratio:1920/818,start:1,count:101,fps:24,
      context:t('前景的机器人移开后，后方角色抬起头。把时间轴拖到抬头的中段，切换成片和白模，对照眼窝的轮廓与金属表面的反光。','As the foreground robot moves away, the figure behind it lifts its head. Scrub to the middle of the movement and switch passes to compare the eye socket’s silhouette with the reflections on the metal.'),
      credit:t('Scout Liao · 个人毕业短片《F1160》，负责全流程制作。','Scout Liao · F1160, a graduation film. Responsible for all aspects of production.'),
      passes:[
        ['final',t('成片','Final render'),t('留意脸部的磨损、反光和背景，它们怎样勾出头部转动的弧线。','Follow the worn metal, highlights and background as the head turns.')],
        ['clay',t('白模','Clay render'),t('沿着眼窝和下颌观察模型轮廓。长按对照按钮查看成片，松开回到白模。','Trace the eye socket and jawline. Hold the comparison button to see the final render at this frame.')]
      ]},
    {id:'f1160-shot5',title:t('镜头 5 · 肩甲与磨损','Shot 5 · Weathered armor'),project:'F1160',ratio:1920/818,start:1,count:66,fps:24,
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
      context:t('用前景矮墙的上沿当标尺。从第 30 帧走到第 45 帧，跟着前轮看它升到墙沿上方，再看碎块怎样从车身下方散开。','Use the top of the foreground parapet as a guide. Step from frame 30 to 45 and follow the front wheel as it rises above that edge. Then look below the car to see how the fragments spread.'),
      credit:t('《失控玩家》个人镜头复现练习。Scout Liao 独立完成复现中的背景清理、场景建模、相机投影与 Houdini 刚体模拟。','Personal shot recreation study based on Free Guy. Scout Liao independently completed the background cleanup, environment modeling, camera projection and Houdini rigid-body simulation for the recreation.'),
      source:'https://www.scoutl.com/raylux-2-1',
      moments:[
        [30,t('车头破墙','Nose breaks through'),{image:'free-guy-rbd-f30.webp',note:t('车头刚探出墙洞，前轮下方的火花贴近前景墙沿。','The nose emerges from the opening. Sparks beneath the front wheel skim the parapet.')}],
        [45,t('前轮腾空','Front wheel clears the wall'),{image:'free-guy-rbd-f45.webp',note:t('前轮已越过墙沿。对照轮胎下方的浅色碎块和车门前的尘雾。','The wheel is clear of the parapet. Compare the pale fragments below it and the dust across the door.')}]
      ],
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
      : isCG ? `<a class="reel-poster" data-fixed-view href="${cgReelURL()}" aria-label="${t('播放 CG 综合演示片','Play CG Generalist Demo Reel')}"><img src="${cgMedia}cover.webp" alt="" loading="lazy" width="1280" height="720"><span>▶  ${t('播放演示片','Play reel')}</span></a>`
      : `<iframe loading="lazy" title="${t('Scout Liao 的 FX 演示片','FX Demo Reel by Scout Liao')} · 1:52" src="https://player.vimeo.com/video/${reel.video}?autopause=1&amp;playsinline=1&amp;dnt=1" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`}
    ${standalone?`<div class="view-share"><button type="button" data-cg-copy>${t('复制当前时间的链接','Copy link to this time')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('当前时间的分享链接','Link to this time')}"></div>`:''}
    <nav class="case-path-links reel-paths" aria-label="${reel.title}">
      ${isCG?`<a class="case-next" href="${routes('commercial')}#pad-shots"><span>${t('接着看 OnePlus Pad 镜头','Continue to OnePlus Pad shots')} →</span></a>`:''}
      <a ${isCG?'':'class="case-next"'} data-fixed-shot href="${routes('fx')}&amp;shot=f1160-shot2&amp;pass=final&amp;shotFrame=51#breakdown"><span>F1160 · ${t('镜头 2','Shot 2')} →</span></a>
      ${isCG?`<a href="${routes('procedural')}">Sci-Fi Gun →</a><a href="${routes('kia')}">Kia →</a>`:
        `<a data-fixed-shot href="${routes('fx')}&amp;shot=explosion#breakdown">Explosion →</a><a href="${routes('commercial')}">OnePlus Pad →</a>`}
      <a href="${routes('cv')}">CV →</a>
      <div class="reel-sources">
        <a href="https://vimeo.com/${reel.video}" target="_blank" rel="noopener">${t('在 Vimeo 观看','Watch on Vimeo')} ↗</a>
        <a href="https://www.scoutl.com/${reel.original}" target="_blank" rel="noopener">${t('旧站 Reel 页','Original reel page')} ↗</a>
      </div></nav></section>`;
  }).join('');
}

function projectShots(){
  const shots=fxShots();
  if(page==='f1160')return shots.filter(shot=>shot.project==='F1160');
  if(page==='rbd')return shots.filter(shot=>shot.id==='free-guy-rbd');
  return shots;
}

function f1160CutLabel(){
  return t('观看当前剪辑 · 3:14','Watch the current cut · 3:14');
}
function fullFilm(name,file,poster,original,id='full-film'){
  return `<figure class="full-film" id="${id}" data-full-film><figcaption><strong>${name}</strong><a href="${original}" target="_blank" rel="noopener">${t('原项目','Original project')} ↗</a></figcaption>
    <video controls playsinline preload="metadata" src="${archiveAsset(file)}" poster="${archiveAsset(poster)}" aria-label="${name}"></video></figure>`;
}
const filmPlayback=new Map();
let wallFilmView=null;
let wallComparisonOpen=false;
let wallBreakIndex=0;
let wallClipPlayback={time:0,playing:false};
function wallBreaks(){
  return [
    ['car',142,t('车辆材质','Car look development'),t('看转台上的白车逐渐露出红漆、磨损和轮胎材质。','Follow the turntable as the white car takes on red paint, worn patches and tire materials.')],
    ['environment',300,t('建筑与相机投影','Environment and projection'),t('屋顶、窗框和管道先以白模出现，再从拍摄机位看贴回建筑的实景细节。','The rooftops, window frames and pipes appear in clay before the projected plate brings back the location detail.')],
    ['composite',414,t('破墙镜头合成','Shot assembly'),t('从分开的场景元素，到车身和碎块的白模，再看擦拭线怎样揭示同一帧的最终画面。','The isolated scene elements build into a clay render of the car and debris. A wipe reveals the finished shot at the same frame.')],
    ['layers',571,t('特效分层','Isolated FX passes'),t('黑底上分别播放车身、建筑、火花与尘雾，可以把各层的运动与前一段成片对应起来。','The car, building, sparks and dust play separately on black. Match their motion to the preceding composite.')],
    ['sparks',603,t('程序化火花 HDA','Procedural sparks HDA'),t('对照右侧的 Houdini 参数，看火花怎样沿弧线拖开，又怎样从一点向外迸散。','Watch the Houdini controls beside two spark patterns, a curved trail and a burst spreading from a point.')],
    ['glass',921,t('玻璃破碎 HDA','Procedural breaking glass HDA'),t('从四个玻璃样本看到裂纹生长，再跟着面板观察裂纹的分支和宽度。','Four glass samples introduce the fracture patterns. Follow the controls as the cracks branch and widen.')],
    ['wall',1208,t('左墙的四个模拟层','Four left-wall layers'),t('原片并排标出刚体、程序化裂纹、尘雾和颗粒。观察同一次破裂里四层各自怎样运动。','The reel isolates the left wall’s RBD, procedural crack, dust and grain layers. Compare their motion during the same break.')],
    ['crack',1268,t('墙体程序化裂纹','Procedural wall cracks'),t('沿墙面追踪裂纹，再看右边的节点网络，观察分段墙板的破损边缘。','Trace the crack across the wall and compare the damaged panel edges with the node network on the right.')],
    ['metal',1346,t('金属刚体','Metal RBD'),t('先看条状金属弯折，再看它回到镜头中时怎样随碎片运动。','Watch the strip of metal fold, then follow its motion among the debris in the wider shot.')]
  ];
}
function wallBreakMedia(key){return fxMedia('free-guy-breakdown/'+key)}
function freeGuyBreakdowns(){
  const clips=wallBreaks(),[key,,label,note]=clips[wallBreakIndex];
  return `<section id="post-breakdown" class="film-rig wall-breakdowns" aria-labelledby="wall-break-title">
    <h2 id="wall-break-title">${t('后期制作拆解','Production breakdowns')}</h2>
    <p>${t('选一段循环看制作过程。每个时间码对应它在完整影片里的位置。','Select a clip to loop that part of the process. The timecodes mark each clip’s place in the full film.')}</p>
    <div class="wall-break-layout"><figure data-full-film>
      <video controls playsinline loop muted preload="auto" width="1280" height="720" data-clip="${key}" poster="${wallBreakMedia(key+'.webp')}" aria-label="${label}"></video>
      <figcaption><strong>${label}</strong><p>${note}</p></figcaption></figure>
      <div class="wall-break-menu" role="group" aria-label="${t('选择拆解片段','Select a breakdown clip')}">${clips.map(([id,frame,name],i)=>
        `<button type="button" data-wall-clip="${i}" aria-pressed="${i===wallBreakIndex}"><img loading="lazy" alt="" src="${wallBreakMedia(id+'.webp')}"><span><small>${guideClock(frame/24)}</small>${name}</span></button>`).join('')}</div>
    </div></section>`;
}
function wireWallBreakdowns(section){
  const clips=wallBreaks(),video=section.querySelector('video');
  const menu=section.querySelector('.wall-break-menu');
  let detach=null,pending=null;
  function loadClip(time,playing){
    video.onloadedmetadata=null;
    detach?.();
    pending={time,playing};
    video.onloadedmetadata=()=>{
      if(pending.time)video.currentTime=pending.time;
      if(pending.playing)video.play().catch(()=>{});
      pending=null;
      video.onloadedmetadata=null;
    };
    detach=attachFxClip(video,wallBreakMedia(video.dataset.clip+'.mp4'));
  }
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      if(!detach)loadClip(wallClipPlayback.time,wallClipPlayback.playing);
      observer.disconnect();
    }
  },{rootMargin:'160px 0px'});
  observer.observe(video);
  if(wallClipPlayback.time||wallClipPlayback.playing)loadClip(wallClipPlayback.time,wallClipPlayback.playing);
  function cancelPendingPlay(event){if(pending&&event.target!==video)pending.playing=false}
  root.addEventListener('play',cancelPendingPlay,true);
  menu.onclick=event=>{
    const button=event.target.closest('button[data-wall-clip]');
    if(!button)return;
    const index=Number(button.dataset.wallClip);
    const [key,,label,note]=clips[index];
    if(index!==wallBreakIndex){
      wallBreakIndex=index;
      video.poster=wallBreakMedia(key+'.webp');
      video.dataset.clip=key;
      video.setAttribute('aria-label',label);
      section.querySelector('figcaption strong').textContent=label;
      section.querySelector('figcaption p').textContent=note;
      for(const item of menu.children)item.setAttribute('aria-pressed',String(item===button));
      loadClip(0,true);
    }else if(!detach)loadClip(0,true);
    else if(pending){pending.time=0;pending.playing=true}
    else {video.currentTime=0;video.play().catch(()=>{})}
    if(event.detail&&matchMedia('(max-width:760px)').matches&&video.getBoundingClientRect().top<0){
      video.scrollIntoView({block:'center',behavior:'instant'});
    }
  };
  return ()=>{
    wallClipPlayback=pending??{time:video.currentTime,playing:!video.paused&&!video.ended};
    observer.disconnect();
    root.removeEventListener('play',cancelPendingPlay,true);
    video.onloadedmetadata=null;
    detach?.();
  };
}
function freeGuyFilm(){
  const view=wallFilmView??(matchMedia('(max-width:760px)').matches?'left':'pair');
  const title=t('成片与完整制作拆解 · 1:02','Finished shot and full breakdown · 1:02');
  const views=[['left',t('左幅','Left panel')],['right',t('右幅','Right panel')],['pair',t('左右并排','Side by side')]];
  return `<section id="full-film" aria-labelledby="wall-full-title"><figure class="full-film wall-master" data-full-film>
    <figcaption><strong id="wall-full-title">${title}</strong><a data-astro-reload href="#post-breakdown">${t('分段看拆解','Browse breakdowns')} ↓</a></figcaption>
    <video controls playsinline preload="metadata" width="1920" height="1080" aria-label="${title}" poster="${wallBreakMedia('full.webp')}" src="${wallBreakMedia('full.mp4')}"></video></figure>
    <details class="wall-quick" ${wallComparisonOpen?'open':''}><summary>${t('双幅镜头对照 · 2.5 秒','Two-panel shot comparison · 2.5 s')}</summary>
    <div class="full-film wall-film" data-full-film data-view="${view}">
    <video controls playsinline preload="none" aria-label="${t('双幅镜头对照','Two-panel shot comparison')}" poster="${fxMedia('free-guy-rbd-passes.webp')}" src="${fxMedia('free-guy-rbd.mp4')}"></video>
    <div class="wall-views" role="group" aria-label="${t('完整镜头视图','Full shot view')}">${views.map(([key,label])=>`<button type="button" data-wall-view="${key}" aria-pressed="${key===view}">${label}</button>`).join('')}</div>
  </div></details></section>`;
}
function wireFullFilms(){
  const players=[...root.querySelectorAll('[data-full-film] video')];
  if(!players.length)return ()=>{};
  const exclusivePlayers=players.concat([...root.querySelectorAll('.character-rig-player video')]);
  const stopTimelines=[...root.querySelectorAll('[data-film-test]')].map(wireFilmTestTimeline);
  function pauseOtherFilms(event){
    if(event.target.tagName!=='VIDEO')return;
    for(const video of exclusivePlayers){
      if(video!==event.target&&!video.paused)video.pause();
    }
    if(exclusivePlayers.includes(event.target)){
      root.querySelectorAll('video').forEach(video=>{if(video!==event.target&&!video.paused)video.pause()});
    }
  }
  root.addEventListener('play',pauseOtherFilms,true);
  const breakdowns=root.querySelector('#post-breakdown');
  const stopWallBreaks=breakdowns&&wireWallBreakdowns(breakdowns);
  const wallClip=breakdowns?.querySelector('video');
  const quick=root.querySelector('.wall-quick');
  if(quick)quick.ontoggle=()=>{if(!quick.open)quick.querySelector('video').pause()};
  const wall=root.querySelector('.wall-film');
  if(wall)wall.querySelector('.wall-views').onclick=event=>{
    const button=event.target.closest('[data-wall-view]');
    if(!button)return;
    wallFilmView=wall.dataset.view=button.dataset.wallView;
    wall.querySelectorAll('[data-wall-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  };
  for(const video of players){
    if(video===wallClip||video.hasAttribute('data-chapter-src'))continue;
    const prior=filmPlayback.get(video.src);
    if(!prior)continue;
    if(prior.time>0){
      video.preload='auto';
      video.currentTime=prior.time;
    }
    video.playbackRate=prior.rate;
    if(prior.playing)video.play().catch(()=>{});
  }
  return ()=>{
    if(quick)wallComparisonOpen=quick.open;
    root.removeEventListener('play',pauseOtherFilms,true);
    stopWallBreaks?.();
    stopTimelines.forEach(stop=>stop());
    for(const video of players){
      if(video===wallClip||video.hasAttribute('data-chapter-src'))continue;
      filmPlayback.set(video.src,{time:video.currentTime,rate:video.playbackRate,playing:!video.paused&&!video.ended});
      video.pause();
    }
  };
}
function f1160RigCues(){
  return [
    [0,t('整机控制器','Full rig'),t('两臂平伸时，先看环绕底盘的控制圈，再沿两侧机械臂找到夹爪。','With both arms extended, look for the ring around the chassis, then follow each arm out to its gripper.')],
    [130,t('机械臂与夹爪','Arm and gripper'),t('从正面展开的姿势往后拖，看一侧夹爪下降时，前臂和肘部怎样改变角度。','Scrub forward from the front view. As one gripper lowers, watch the angles of the forearm and elbow change with it.'),'gripper',t('夹爪','Gripper')],
    [325,t('前舱盖','Front hatch'),t('留意两条履带之间的前面板。往后拖，看它向下翻开，露出机身内部。','Watch the panel between the tracks. Scrub forward to see it fold down and reveal the compartment inside.'),'hatch'],
    [365,t('头部转动','Head movement'),t('观察头顶的弧形控制器，再看屏幕下方的颈部连接。来回拖动，比较低头和侧倾时的姿势。','Follow the curved control above the head and the neck joint beneath the screen. Scrub back and forth to compare the nod and the sideways tilt.'),'head',t('头部','Head')]
  ];
}
function trackedRobotRig(){
  const title=t('Maya 绑定 · 履带机器人','Maya rigging · Tracked robot');
  const cues=f1160RigCues();
  return `<section id="maya-rigging" class="film-rig" data-guide data-paper-stop aria-labelledby="rig-title">
    <h2 id="rig-title">${title}</h2>
    <div class="rig-layout"><div class="rig-media">
      <video controls playsinline preload="metadata" width="832" height="624" src="${fxMedia('f1160-maya-rig.mp4')}" poster="${fxMedia('f1160-maya-rig.webp')}" aria-label="${title}"></video>
      <label class="rig-scrubber"><span>${t('时间轴','Timeline')}</span><input type="range" data-guide-scrub min="0" max="493.467" step="0.01" value="0" disabled aria-label="${t('拖动绑定演示时间轴','Scrub the rigging demo')}"><span data-guide-clock>0:00 / 8:13</span></label>
    </div><div class="rig-index">
      <h3>${t('看控制器怎样带动模型','How the controls move the model')}</h3>
      <p>${t('我在 Maya 里为履带机器人做了绑定。这段视口录屏保留了控制曲线，可以直接跳到想看的部位。','I rigged the tracked robot in Maya. The control curves are visible throughout this viewport recording. Choose a part to see it move.')}</p>
      <div class="rig-cues" role="group" aria-label="${t('选择演示片段','Choose a rigging cue')}">
        ${cues.map(([time,label],i)=>`<button type="button" data-time="${time}" aria-pressed="${i===0}"><span>${guideClock(time)}</span>${label}</button>`).join('')}
      </div>
      ${cues.map(([,,body],i)=>`<p class="chapter-note" ${i===0?'':'hidden'}>${body}</p>`).join('')}
    </div></div>
  </section>`;
}
function filmAnimationTests(){
  const tests=[
    ['run',t('跑步循环','Run cycle'),700,1080,84],
    ['look-up',t('抬头特写 · 白模','Looking up · Clay pass'),1920,818,101],
    ['clay-motion',t('上半身动作 · 灰模','Upper body · Clay pass'),638,272,66],
    ['weight-shift',t('全身迈步 · 带材质','Stepping · Textured'),700,1080,121]
  ];
  function card([file,title,width,height,frames]){
    const src=fxMedia('f1160-tests/'+file);
    return `<figure class="film-test" data-full-film data-film-test="${height>width?'portrait':'landscape'}" aria-labelledby="test-${file}">
      <video controls loop playsinline preload="metadata" width="${width}" height="${height}" src="${src}.mp4" poster="${src}.webp" aria-label="${title}"></video>
      <figcaption><h3 id="test-${file}">${title}</h3>
        <div class="film-test-frames"><button type="button" data-test-play aria-label="${t('播放','Play')} · ${title}">▶</button><input type="range" min="1" max="${frames}" value="1" step="1" disabled aria-label="${title} · ${t('逐帧拖动','Scrub by frame')}"><span data-test-frame>1 / ${frames}</span></div>
      </figcaption></figure>`;
  }
  return `<section id="animation-tests" class="film-tests" data-paper-stop aria-labelledby="film-tests-title">
    <h2 id="film-tests-title">${t('角色动画测试','Character animation tests')}</h2>
    <p>${t('播放一段测试可循环看动作，也可以拖动画面下方的时间轴，停在落脚、抬头或重心转移的那一帧。','Play a test on a loop, or drag the slider below it to stop on a footfall, a head turn or a shift in weight.')}</p>
    <div class="film-test-row">${tests.slice(0,2).map(card).join('')}</div>
    <div class="film-test-row">${tests.slice(2).map(card).join('')}</div>
  </section>`;
}
function wireFilmTestTimeline(card){
  const video=card.querySelector('video'),range=card.querySelector('input'),readout=card.querySelector('[data-test-frame]');
  const play=card.querySelector('[data-test-play]'),title=card.querySelector('h3').textContent;
  const total=Number(range.max),fps=24;
  let animation=0;
  function sync(){
    range.disabled=video.readyState<1;
    const frame=Math.min(total,Math.floor(video.currentTime*fps)+1);
    range.value=String(frame);
    const value=frame+' / '+total;
    if(readout.textContent!==value||!range.hasAttribute('aria-valuetext')){
      readout.textContent=value;
      range.setAttribute('aria-valuetext',t('第 '+frame+' 帧，共 '+total+' 帧','Frame '+frame+' of '+total));
    }
  }
  function follow(){
    sync();
    if(!video.paused)animation=requestAnimationFrame(follow);
  }
  function updatePlay(){
    play.textContent=video.paused?'▶':'Ⅱ';
    play.setAttribute('aria-label',(video.paused?t('播放','Play'):t('暂停','Pause'))+' · '+title);
  }
  function start(){updatePlay();cancelAnimationFrame(animation);follow()}
  function stop(){updatePlay();cancelAnimationFrame(animation);sync()}
  function seek(){
    const frame=Number(range.value);
    video.pause();
    video.currentTime=frame===1?0:(frame-.5)/fps;
    sync();
  }
  range.oninput=seek;
  play.onclick=()=>{
    if(video.paused)video.play().catch(()=>updatePlay());
    else video.pause();
  };
  video.onplay=start;
  video.onpause=stop;
  video.onloadedmetadata=video.onseeked=sync;
  sync();
  return ()=>{
    cancelAnimationFrame(animation);
    video.onplay=video.onpause=video.onloadedmetadata=video.onseeked=null;
    range.oninput=null;
    play.onclick=null;
  };
}
let plateReveal=50;

function plateComparison(){
  const before=t('清理前','Before cleanup'),after=t('清理后','Clean plate');
  return `<div class="plate-labels" aria-hidden="true"><span>${before}</span><span>${after}</span></div>
    <div class="plate-frame" style="--cut:${plateReveal}%">
      <img src="${fxMedia('free-guy-plate-after.webp')}" width="1260" height="524" alt="${t('清理后的建筑立面和屋顶','Cleaned building facade and rooftop')}" draggable="false">
      <div class="plate-before"><img src="${fxMedia('free-guy-plate-before.webp')}" width="1260" height="524" alt="${t('原始帧中，浅色碎屑遮住部分窗框和墙面','In the source frame, pale debris obscures parts of the windows and wall')}" draggable="false"></div>
      <span class="plate-divider" aria-hidden="true"></span><span class="archive-handle" aria-hidden="true"><span>↔</span></span>
      <input class="split-input" type="range" min="0" max="100" value="${plateReveal}" aria-label="${t('拖动分隔线，对照底片清理前后','Drag the divider to compare the original and clean plates')}">
    </div>`;
}

function freeGuyCleanup(){
  return `<section id="plate-cleanup" class="plate-cleanup film-rig" data-paper-stop tabindex="-1" aria-labelledby="plate-title">
    <h2 id="plate-title">${t('底片清理','Plate cleanup')}</h2>
    <p>${t('我在 Photoshop 里清掉原镜头中的人物和特效，补回被遮住的窗框与墙面。这一帧后来用作建筑的相机投影贴图。','In Photoshop, I painted out the people and effects from the original shot and restored the windows and wall behind them. I then projected this clean plate onto the building geometry.')}</p>
    ${plateComparison()}
    <div class="plate-caption"><p>${t('把分隔线拖过左侧建筑最右边的两扇窗，看清理后露出的窗框。','Drag across the last two windows on the left building to see the frames behind the debris.')}</p>
      <button type="button" data-plate-expand aria-haspopup="dialog">${t('放大立面','Enlarge facade')} <span aria-hidden="true">↗</span></button></div>
    <dialog class="plate-dialog" aria-labelledby="plate-detail-title"><header><h3 id="plate-detail-title">${t('建筑立面细节','Facade detail')}</h3><button type="button" data-plate-close autofocus>${t('关闭','Close')} <span aria-hidden="true">×</span></button></header>
      ${plateComparison()}</dialog></section>`;
}

function wirePlateCleanup(section){
  const frames=[...section.querySelectorAll('.plate-frame')];
  const dialog=section.querySelector('dialog'),expand=section.querySelector('[data-plate-expand]');
  function setReveal(value){
    plateReveal=value;
    for(const frame of frames){
      frame.style.setProperty('--cut',value+'%');
      const slider=frame.querySelector('input');
      slider.value=value;
      slider.setAttribute('aria-valuetext',t('清理前 '+value+'%，清理后 '+(100-value)+'%','Before cleanup '+value+'%, clean plate '+(100-value)+'%'));
    }
  }
  for(const frame of frames){
    const slider=frame.querySelector('input');
    slider.oninput=()=>setReveal(Number(slider.value));
  }
  setReveal(plateReveal);
  expand.onclick=()=>dialog.showModal();
  section.querySelector('[data-plate-close]').onclick=()=>dialog.close();
  dialog.onclose=()=>expand.focus({preventScroll:true});
  return ()=>{dialog.onclose=null;if(dialog.open)dialog.close()};
}

const environmentView={stage:0,materials:false};

function freeGuyEnvironment(){
  const plates=[
    ['clay',t('建筑白模','Blockout'),t('屋顶边缘、管道和两栋楼之间的空隙构成了镜头的纵深。我先用简单几何把这些轮廓搭出来。','I blocked out the roofline, pipes and gap between the buildings to establish depth in the shot.')],
    ['before',t('投影前','Before projection'),t('看左楼的四列窗户。Maya 视口里的蓝线勾出了窗框、楼板和屋顶管道的几何轮廓。','Look at the four window bays on the left. The blue wireframe in Maya outlines the windows, floors and rooftop pipes.')],
    ['after',t('投影后','After projection'),t('在同一个机位，窗框仍贴着原来的蓝线。底片投影补上了玻璃的明暗、墙缝和混凝土上的污渍。','From the same camera, the window frames still follow the blue edges. The projected plate supplies the values in the glass, the wall seams and the stains on the concrete.')],
    ['shader',t('Hypershade 材质节点','Hypershade network'),t('沿绿色连线从底片找到投影节点。右侧红框里可以看到透视投影和绑定的相机。','Follow the green connection from the plate to the projection node. The red box shows the perspective projection and the camera it uses.')],
    ['uv',t('UV 贴图','UV texture'),t('展开的平面里，管道和墙面被拉成长条。贴回几何后，从投影相机看，它们又与底片里的建筑对齐。','The pipes and walls stretch across the flat texture. On the geometry, those pieces line up with the building when seen from the projection camera.')]
  ];
  const file=key=>fxMedia('free-guy-environment-'+key+'.webp');
  const stages=plates.slice(0,3);
  return `<section class="film-rig rbd-environment" id="environment-projection" data-paper-stop tabindex="-1" aria-labelledby="environment-title">
    <h2 id="environment-title">${t('环境建模与相机投影','Environment modeling and camera projection')}</h2>
    <p>${t('我用简化几何搭出两栋楼和前景屋顶，再从镜头相机把清理好的底片投回建筑表面。切换下面三张工作图，可以看到哪些细节来自模型，哪些来自底片。','I built the two buildings and the foreground roof from simple geometry, then projected the clean plate onto them from the shot camera. These three views show which details come from the model and which come from the plate.')}</p>
    <div class="environment-layout">
      <div class="environment-choices" role="group" aria-label="${t('选择制作阶段','Choose a production stage')}">
        ${stages.map(([key,label],i)=>`<button type="button" data-env-stage="${i}" aria-pressed="${i===environmentView.stage}"><img src="${file(key)}" alt="" loading="lazy"><span>${label}</span></button>`).join('')}
      </div>
      <div class="environment-views">${stages.map(([key,label,note],i)=>`<figure data-env-panel="${i}" ${i===environmentView.stage?'':'hidden'}>
        <div class="environment-window" data-view="${key}"><img src="${file(key)}" alt="${label}" loading="lazy"></div>
        <figcaption><p>${note}</p><button type="button" class="environment-open" data-env-open="${key}" aria-haspopup="dialog" data-env-title="${label}">${t('看完整原图','View full image')} ↗</button></figcaption>
      </figure>`).join('')}</div>
    </div>
    <details class="environment-materials" ${environmentView.materials?'open':''}><summary>${t('查看材质与 UV','Inspect material and UV')}</summary>
      <div class="environment-sheets">${plates.slice(3).map(([key,label,note])=>`<figure>
        <button type="button" data-env-open="${key}" data-env-title="${label}" aria-haspopup="dialog" aria-label="${t('放大','Enlarge')} ${label}"><img src="${file(key)}" alt="" loading="lazy"><span>${label} ↗</span></button><figcaption>${note}</figcaption>
      </figure>`).join('')}</div>
    </details>
    <dialog class="plate-dialog environment-dialog" aria-labelledby="environment-detail"><header>
      <h3 id="environment-detail"></h3><button type="button" data-env-zoom aria-pressed="false">${t('原始大小','Actual size')}</button>
      <button type="button" data-env-close autofocus>${t('关闭','Close')} ×</button></header>
      <div class="environment-inspect" tabindex="0" role="region" aria-labelledby="environment-detail"><img alt=""></div>
    </dialog></section>`;
}

function wireEnvironment(section){
  const choices=section.querySelectorAll('[data-env-stage]'),panels=section.querySelectorAll('[data-env-panel]');
  const materials=section.querySelector('details'),dialog=section.querySelector('dialog');
  const viewer=dialog.querySelector('.environment-inspect'),image=viewer.querySelector('img'),zoom=dialog.querySelector('[data-env-zoom]');
  for(const choice of choices)choice.onclick=()=>{
    environmentView.stage=Number(choice.dataset.envStage);
    for(const button of choices)button.setAttribute('aria-pressed',String(choice===button));
    for(const panel of panels)panel.hidden=Number(panel.dataset.envPanel)!==environmentView.stage;
  };
  function actualSize(enabled){
    viewer.classList.toggle('actual-size',enabled);
    zoom.setAttribute('aria-pressed',String(enabled));
    viewer.scrollTo(0,0);
  }
  zoom.onclick=()=>actualSize(!viewer.classList.contains('actual-size'));
  for(const open of section.querySelectorAll('[data-env-open]'))open.onclick=()=>{
    image.src=fxMedia('free-guy-environment-'+open.dataset.envOpen+'.webp');
    image.alt=dialog.querySelector('h3').textContent=open.dataset.envTitle;
    actualSize(false);dialog.showModal();
  };
  dialog.querySelector('[data-env-close]').onclick=()=>dialog.close();
  return ()=>{environmentView.materials=materials.open;if(dialog.open)dialog.close()};
}

function freeGuyFracture(){
  const frames=[
    [1,t('破墙前','Before the break'),t('沿屋顶看向两栋楼之间，记住墙沿和窗框的位置。','Follow the roofline to the gap between the buildings. Use the parapet and window frames as landmarks.')],
    [25,t('车头露出','First glimpse of the car'),t('墙洞边缘开始散开，红色车头刚从前景墙沿上方露出。','The edge of the opening breaks apart. The red nose appears just above the parapet.')],
    [53,t('碎块散落','Debris in the wake'),t('车身已移向右侧。看车后大块碎片的轮廓，再看尘雾里更细的颗粒。','The car has moved to the right. Look behind it for the outlines of large pieces and the finer debris in the dust.')]
  ];
  return `<section class="wall-sequence" aria-labelledby="wall-sequence-title"><h3 id="wall-sequence-title">${t('碎裂在成片中的三个时刻','Three moments in the finished shot')}</h3>
    <p>${t('三张图都取自成片左幅。选一张，进入同一帧继续看。','All three stills come from the left panel of the finished shot. Select one to inspect that frame.')}</p>
    <div>${frames.map(([frame,label,note])=>`<a data-fixed-view href="${routes('rbd')}&amp;pass=left&amp;shotFrame=${frame}#breakdown">
      <img loading="lazy" src="${fxMedia('free-guy-rbd-f'+frame+'.webp')}" width="480" height="204" alt="">
      <span><small>${t('第 '+frame+' 帧','Frame '+frame)} ↗</small><strong>${label}</strong><span>${note}</span></span></a>`).join('')}</div></section>`;
}

function archiveFilmCase(){
  const film=page==='f1160';
  const title=film?'F1160':t('《失控玩家》镜头复现','Free Guy shot recreation');
  const copy=film?t('两台机器人在雪地相遇。我独立完成了它们的建模、绑定、动画和渲染。','Two robots meet in the snow. I modeled, rigged, animated and rendered both robots myself.'):t('我用 Houdini 重做了红车冲出墙面的镜头。全片先看成片，再拆开车辆材质、场景合成、火花、玻璃和墙体破碎。下方可以逐段播放，也可以停在同一帧对照两幅画面。','I recreated the shot of a red car breaking through a wall in Houdini. The reel opens with the finished shot, then breaks down the car materials, compositing, sparks, glass and wall destruction. Explore each clip below or compare the two panels at the same frame.');
  const fromTile=film&&query.get('from')==='archive-f1160';
  const back=fromTile?visitURL(routes('home')+'#archive-f1160'):routes('home')+(film?'#selected-work':'#archive-rbd');
  return `<a class="back-wall" href="${back}">← ${fromTile?t('返回首页的 F1160 卡片','Back to the F1160 card'):film?t('返回精选作品','Back to selected work'):t('返回首页的《失控玩家》卡片','Back to the Free Guy card')}</a>
    <header class="case-head ocean-head"><p class="artist-role">Scout Liao · ${film?t('个人毕业短片','Solo graduation film'):t('个人镜头复现 · Houdini RBD','Personal shot recreation · Houdini RBD')}</p><h1>${title}</h1><p>${copy}</p>
    </header>
    <div class="paper-layout film-layout">${paperContents(film?[
      ['full-film',f1160CutLabel()],
      ['character-design',t('角色设计与材质','Character design and materials')],
      ['maya-rigging',t('Maya 绑定','Maya rigging')],
      ['animation-tests',t('动画测试','Animation tests')],
      ['f1160-shot2',t('镜头 2 拆解 · 抬头','Shot 2 breakdown · Looking up')],
      ['f1160-shot5',t('镜头 5 拆解 · 肩甲','Shot 5 breakdown · Shoulder armor')]
    ]:[
      ['full-film',t('完整镜头','Full shot')],['plate-cleanup',t('底片清理','Plate cleanup')],
      ['environment-projection',t('环境与投影','Environment and projection')],['post-breakdown',t('后期制作拆解','Production breakdowns')],['breakdown',t('逐帧拆解','Frame breakdown')]
    ],t('本片目录','Film contents'))}<div class="paper-body">
    ${film?fullFilm(f1160CutLabel(),'films/f1160.mp4','fx/f1160-cover.webp','https://www.scoutl.com/zynth'):freeGuyFilm()}
    ${film?f1160Characters()+trackedRobotRig()+filmAnimationTests():freeGuyCleanup()+freeGuyEnvironment()+freeGuyFracture()+freeGuyBreakdowns()}
    ${fxDesk(projectShots())}</div></div>`;
}

function fxCase(){
  const reelFirst=routeURL.hash==='#fx-reel';
  return `<header class="case-head ocean-head fx-head"><h1>${t('FX 作品集','FX Portfolio')}${inkDot}</h1>
    <p>${t('逐帧看《F1160》的成片与白模、《Explosion》的火球扩张和《失控玩家》的刚体复现。镜头目录也收录了团队研究中的水体与烟雾。','Compare the final and clay renders of F1160, follow the fireball in Explosion, or inspect my Free Guy rigid-body recreation. The shot list also includes water and smoke from our team studies.')}</p></header>
    ${reelFirst?portfolioReels('fx-reel'):''}${fxDesk(fxShots())}${portfolioReels(reelFirst?'cg-reel':null)}`;
}

function fxDesk(shots){
  const single=shots.length===1;
  return `<div class="fx-desk${single?' fx-single':''}" id="breakdown" data-fx-desk>
      ${single?'':`<aside class="fx-index"><h2>${t('镜头目录','Shot list')}</h2>
        <div class="fx-picks" role="group" aria-label="${t('选择镜头','Select a shot')}">${shots.map(s=>`<button type="button" data-fx-shot="${s.id}">
          <img src="${fxMedia(s.id+'-thumb.webp')}" alt="" width="160" height="90">
          <span><small>${s.project}</small><strong>${s.title}</strong></span></button>`).join('')}</div>
      </aside>`}
      <section class="fx-shot" aria-labelledby="${page==='f1160'?fxState.shot:'fx-title'}"><header class="fx-shot-head">
        ${page==='f1160'?shots.map(s=>`<h2 id="${s.id}" data-film-shot-heading ${s.id===fxState.shot?'':'hidden'}>${s.title}</h2>`).join(''):'<h2 id="fx-title" data-fx-title></h2>'}
        <span data-fx-spec></span></header>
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
          <p class="fx-pass-note" data-fx-pass-note aria-live="polite"></p>
          <div class="fx-passbar" data-fx-moments hidden><h3 id="fx-moments-heading">${t('关键帧','Key frames')}</h3><div class="fx-passes" data-fx-moment-list role="group" aria-labelledby="fx-moments-heading"></div></div>
        </div>
        <section class="fx-notes"><div><h3>${t('镜头笔记','Shot notes')}</h3><p data-fx-note></p>${page==='rbd'?`<a class="plate-return" data-wall-return href="${routes('home')}#archive-rbd">← ${t('返回首页的《失控玩家》卡片','Back to the Free Guy card')}</a>`:''}</div>
          <aside><h3>${t('制作来源','Credits')}</h3><p data-fx-credit></p>
            <a data-fx-cv href="${routes('cv')}" hidden>${t('查看 CV','View CV')} <span aria-hidden="true">→</span></a>
            <a data-fx-source target="_blank" rel="noopener" hidden>${t('看旧站制作过程','See the original breakdown')} ↗</a></aside></section>
      </section>
    </div>`;
}

const padState={selected:0,times:[0,0],readTime:null,playing:false,param:'padClip',cuts:['1','2'],anchor:'pad-shots'};
const kiaState={selected:0,section:'full-film',times:[0,0],filmTimes:[0,0],readTime:null,playing:null,param:'cut',cuts:['city','forest'],anchor:'kia-shots'};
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
  const seconds=state.readTime?.()??state.times[state.selected];
  const time=state===kiaState?seconds:Math.round(seconds*1000)/1000;
  url.searchParams.set(state.param,state.cuts[state.selected]);
  url.searchParams.set('t',String(time));
  url.hash=state.anchor;
  return url.href;
}
function excerptShareControl(){
  return `<div class="view-share"><button type="button" data-${page==='kia'?'kia':'pad'}-share>${t('复制镜头与当前时间','Copy shot at current time')}</button><span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('镜头分享链接','Shot sharing link')}"></div>`;
}
function padCampaignFilm(){
  const title=t('完整广告','Campaign film');
  const shots=[
    [23,30.76,'clip-1',t('刻字与扬声器','Engraving & speakers')],
    [46,53.48,'clip-2',t('手写笔与键盘','Stylus & keyboard')]
  ];
  return `<section class="pad-campaign" id="full-film" data-guide data-full-film aria-labelledby="pad-campaign-title">
    <header><h2 id="pad-campaign-title">${title}</h2><span>1:00</span></header>
    <video id="pad-campaign-player" controls playsinline preload="metadata" width="1280" height="720" poster="${archiveAsset('oneplus-pad/campaign-poster.webp')}" data-chapter-src="${archiveAsset('films/oneplus-pad.mp4')}" aria-label="OnePlus Pad · ${title}"></video>
    <div class="pad-cues" role="group" aria-labelledby="pad-cues-title"><h3 id="pad-cues-title">${t('我的镜头','My shots')}</h3>
      ${shots.map(([start,end,image,label])=>`<button type="button" data-time="${start}" data-end="${end}" aria-controls="pad-campaign-player" aria-pressed="false">
        <img width="160" height="90" alt="" src="${archiveAsset('oneplus-pad/'+image+'.webp')}"><span><small>0${guideClock(start)} <i aria-hidden="true">▶</i></small><strong>${label}</strong></span>
      </button>`).join('')}
    </div></section>`;
}
const padFPS=25;
function padBreakdownClips(){
  return [
    {name:t('机身与扬声器','Chassis and speakers'),count:199,tools:t('Cinema 4D 三维制作 · After Effects 合成','3D in Cinema 4D · Compositing in After Effects'),keys:[
      [0,28,t('机身刻字','Engraving'),t('沿着机身边缘看，掠过的高光让刻字从暗部浮出来。','Follow the edge of the chassis as a moving highlight brings the engraving out of shadow.')],
      [52,84,t('扬声器亮起','Speakers light up'),t('四个蓝白色亮点分布在机身两侧。往前后各走几帧，看它们怎样先于声波亮起。','Four blue-white lights appear along the two sides. Step through to see them brighten before the sound waves spread.')],
      [89,102,t('声波展开','Sound waves'),t('沿两侧向外看，成圈的亮点勾出了声波。往回拖，观察它们如何从扬声器旁聚起。','Rings of light spread beyond both edges. Scrub back to see where they gather around the speakers.')]
    ]},
    {name:t('手写笔与键盘','Stylus and keyboard'),count:190,tools:t('Octane 渲染','Rendered in Octane'),keys:[
      [0,13,t('笔尖与倒影','Stylus reflection'),t('看笔尖和倒影相接的位置，再走一帧，观察白色笔迹怎样沿着屏幕弯过去。','Look where the tip meets its reflection. Advance a frame and follow the white stroke as it curves across the screen.')],
      [68,94,t('掠过键盘','Across the keys'),t('视线贴近键面。拖动时间轴，跟着一排键帽，看亮边和键缝怎样依次经过画面。','The camera skims the keyboard. Follow one row as the lit edges and dark gaps pass through the frame.')],
      [118,170,t('整机露出','Tablet and keyboard'),t('屏幕下沿和键盘出现在同一画面。回看上一张，比较从单个键帽到整机的取景变化。','The lower screen edge and keyboard now share the frame. Return to the previous still to compare the framing with the close-up of the keys.')]
    ]}
  ];
}
function padBreakdown(){
  const clips=padBreakdownClips(),selected=padState.selected;
  return `<section id="pad-shots" aria-labelledby="pad-break-title"><h2 id="pad-break-title">${t('镜头拆解','Shot breakdown')}</h2>
    <div class="pad-choices" role="group" aria-label="${t('选择片段','Select a sequence')}">${clips.map((c,i)=>`<button type="button" data-pad-select="${i}" aria-pressed="${i===selected}" aria-controls="pad-break-player"><span>${c.name}</span><small class="pad-software">${c.tools}</small></button>`).join('')}</div>
    <figure class="pad-break-screen" data-pad-clip="${selected}"><video id="pad-break-player" playsinline controls preload="metadata" width="1920" height="1080"></video></figure>
    <div class="pad-framebar"><button type="button" data-pad-step="-1" aria-label="${t('上一帧','Previous frame')}">‹</button>
      <input type="range" min="1" max="${clips[selected].count}" step="1" aria-label="${t('逐帧拖动','Scrub by frame')}">
      <output aria-live="off"></output><button type="button" data-pad-step="1" aria-label="${t('下一帧','Next frame')}">›</button></div>
    ${clips.map((c,i)=>`<div data-pad-board="${i}" ${i===selected?'':'hidden'}><div class="pad-keys" role="group" aria-label="${t('定格到关键帧','Pause on a keyframe')}">
      ${c.keys.map(([,f,label])=>`<button type="button" data-pad-frame="${f}" aria-pressed="false" aria-controls="pad-break-player"><img src="${archiveAsset('oneplus-pad/clip-'+(i+1)+'-f'+String(f+1).padStart(3,'0')+'.webp')}" width="384" height="216" alt="" loading="lazy"><span><strong>${label}</strong><small>00:${(f/padFPS).toFixed(2).padStart(5,'0')}</small></span></button>`).join('')}
    </div><p class="pad-key-note" data-pad-note></p></div>`).join('')}
    ${excerptShareControl()}</section>`;
}
function padCase(){
  const homeCard=visitURL(routes('home')+'#archive-commercial');
  const back=t('返回首页 OnePlus Pad 卡片','Back to the OnePlus Pad card');
  const contents=paperContents([
    ['pad-overview',t('项目简介','Overview')],['full-film',t('完整广告','Campaign film')],
    ['pad-shots',t('镜头拆解','Shot breakdown')],['pad-credits',t('制作署名','Credits')]
  ],t('项目目录','Project contents'));
  return `<a class="back-wall" href="${homeCard}">← ${back}</a>
    <article class="pad-case" data-pad-case><div class="paper-layout">${contents}<div class="paper-body">
    <header class="case-head pad-intro" id="pad-overview">
    <div><p class="artist-role">${t('产品广告','Product film')} · The Mill · 2023</p><h1>OnePlus Pad</h1></div>
    <p>${t('这是 The Mill 为 OnePlus 制作的平板广告。我是 VFX 团队成员，负责下方两段镜头的灯光、动画与合成。','I worked on The Mill’s VFX team for this OnePlus campaign. I lit, animated and composited the two sequences below.')}</p></header>
    ${padCampaignFilm()}
    <div class="pad-layout">${padBreakdown()}</div>
    <section class="pad-credits" id="pad-credits" aria-labelledby="pad-credits-title">
      <h2 id="pad-credits-title">${t('制作署名','Production credits')}</h2>
      <dl><div><dt>${t('客户','Client')}</dt><dd>OnePlus</dd></div>
        <div><dt>${t('导演、动态设计指导','Director & motion lead')}</dt><dd>Neo Chu</dd></div>
        <div><dt>${t('VFX 团队 · The Mill','VFX team · The Mill')}</dt><dd>Scout Liao<small>${t('以上两段镜头的灯光、动画与合成','Lighting, animation and compositing on the two featured sequences')}</small></dd></div></dl>
      <div class="pad-sources"><a href="https://www.scoutl.com/raylux-1-1" target="_blank" rel="noopener">${t('旧站镜头说明','Original shot notes')} ↗</a>
        <a href="https://www.behance.net/gallery/163374871/OnePlus-Pad" target="_blank" rel="noopener">${t('完整团队署名','Full team credits')} ↗</a></div>
      <nav class="case-path-links" aria-label="${t('继续浏览','Continue exploring')}"><a class="case-next" href="${routes('kia')}">${t('接着看 Kia 城市篇与森林篇','Watch Kia City and Forest')} →</a>
        <a href="${routes('cv')}">${t('个人履历','CV')} →</a><a href="${homeCard}">← ${back}</a></nav>
    </section></div></div></article>`;
}
const kiaFPS=25;
function kiaClips(){
  // Excerpt frame indices are zero-based. Source ticks use the full MP4 presentation clock.
  return [
    {id:'city',label:t('城市篇','City'),tools:t('Cinema 4D 三维制作 · After Effects 合成','3D in Cinema 4D · Compositing in After Effects'),count:63,sourceSpans:[[0,523],[41,316]],
      note:t('沿着蓝色路面看车身侧影。第 42 帧切到车头，这个镜头在完整广告中出现得更早。','Follow the car’s silhouette across the blue reflection. Frame 42 cuts to the front of the car, a shot that appears earlier in the full film.'),
      keys:[[6,t('城市楼群','City towers')],[30,t('蓝色路面反光','Blue road reflections')],[53,t('车头近景','Front of the car')]]},
    {id:'forest',label:t('森林篇','Forest'),tools:t('Octane 渲染','Rendered in Octane'),count:83,sourceSpans:[[0,245]],
      note:t('从隧道口的亮处跟到路面光斑，再看黑色天空里的树冠。这段沿用正片的剪辑顺序。','Follow the tunnel light onto the dappled road, then watch the treetops against the dark sky. The excerpt follows the original edit.'),
      keys:[[3,t('隧道出口','Tunnel exit')],[26,t('路面光斑','Dappled road')],[78,t('林间树冠','Treetops')]]}
  ];
}
function kiaClock(tick){
  return '00:'+(tick/kiaFPS).toFixed(2).padStart(5,'0');
}
function kiaStudyControls(clips){
  return `<div class="pad-framebar"><button type="button" data-kia-step="-1" aria-label="${t('上一帧','Previous frame')}">‹</button>
    <input type="range" min="1" max="${clips[kiaState.selected].count}" step="1" aria-label="${t('逐帧拖动节选','Scrub the excerpt by frame')}">
    <output aria-live="off"></output><button type="button" data-kia-step="1" aria-label="${t('下一帧','Next frame')}">›</button></div>
    ${clips.map((clip,i)=>`<div class="pad-keys" data-kia-keys="${i}" role="group" aria-label="${t('定格到关键帧','Pause on a keyframe')}" ${i===kiaState.selected?'':'hidden'}>
      ${clip.keys.map(([f,label])=>`<button type="button" data-kia-frame="${f}" aria-controls="kia-${clip.id}" aria-pressed="false"><img loading="lazy" alt="" width="384" height="204" src="${archiveAsset('kia/'+clip.id+'-f'+String(f+1).padStart(2,'0')+'.webp')}"><span><strong>${label}</strong><small>${kiaClock(f)}</small></span></button>`).join('')}
    </div>`).join('')}
    <div class="kia-frame-actions"><button type="button" data-kia-match aria-controls="kia-campaign-player">${t('看这帧在正片中的位置','Find this frame in the full film')} <time></time> ↑</button>
      ${excerptShareControl()}</div>`;
}
function kiaCase(){
  const media=siteBuild?siteAsset('kia/'):'../../public/kia/';
  const clips=kiaClips();
  const cut=clips[kiaState.selected];
  const contents=paperContents([
    ['kia-overview',t('项目简介','Overview')],['full-film',t('完整广告','Campaign films')],
    ['kia-shots',t('镜头拆解','Shot breakdown')],['kia-credits',t('制作署名','Production credits')]
  ],t('项目目录','Project contents'));
  const homeCard=visitURL(routes('home')+'#archive-kia');
  const back=t('返回首页 Kia 卡片','Back to the Kia card');
  return `<a class="back-wall" href="${homeCard}">← ${back}</a>
    <article class="kia-case"><div class="paper-layout">${contents}<div class="paper-body">
    <header class="case-head pad-intro" id="kia-overview"><div><p class="artist-role">${t('汽车广告','Automotive campaign')}</p><h1>Kia</h1></div>
    <p>${t('城市篇里，蓝光沿车身掠过。森林篇里，车灯穿过树影。我为两支广告中的部分镜头制作了贴图、灯光、动画与特效合成。','Blue light sweeps across the car in City. In Forest, headlights cut through the trees. I handled texturing, lighting, animation and FX compositing on selected shots in both films.')}</p></header>
    <section class="kia-campaign" id="full-film" aria-labelledby="kia-films-title"><h2 id="kia-films-title">${t('完整广告','Campaign films')}</h2>
      <div class="kia-theater"><div class="kia-covers" role="group" aria-label="${t('选择播放的广告','Choose a film to play')}">
        ${clips.map((clip,i)=>`<button type="button" id="${clip.id}-film" data-kia-film="${i}" data-film-label="${clip.label}" aria-label="${t('播放','Play')} · ${clip.label}" aria-controls="kia-campaign-player" aria-pressed="${i===kiaState.selected}">
          <img src="${media+clip.id}.webp" width="1280" height="682" alt=""><span><strong>${clip.label}</strong><small>0:30</small></span></button>`).join('')}</div>
        <figure><video id="kia-campaign-player" controls playsinline preload="metadata" width="1280" height="684" data-src="${archiveAsset('films/kia-'+cut.id+'.mp4')}" poster="${media+cut.id}.webp" aria-label="Kia · ${cut.label}"></video>
        <figcaption><a data-kia-excerpt href="#kia-shots">${t('看我负责的镜头','Watch my shots')} ↓</a></figcaption></figure></div></section>
    <section class="pad-layout kia-layout" id="kia-shots" aria-labelledby="kia-select-title">
      <div class="kia-chooser"><h2 id="kia-select-title">${t('镜头拆解','Shot breakdown')}</h2><div class="pad-choices kia-choices" role="group" aria-labelledby="kia-select-title">
        ${clips.map((clip,i)=>`<button type="button" aria-pressed="${kiaState.selected===i}" aria-controls="kia-${clip.id}"><img src="${media+clip.id}.webp" width="112" height="60" alt=""><span>${clip.label}</span></button>`).join('')}
      </div></div>
      <div class="kia-screen">${clips.map((clip,i)=>`<figure id="kia-${clip.id}" ${kiaState.selected===i?'':'hidden'}><video controls playsinline preload="metadata" width="1920" height="1024" aria-label="Kia · ${clip.label}" poster="${media+clip.id}.webp" data-src="${media+clip.id}.mp4"></video><figcaption><strong>${clip.label}</strong> · ${clip.note}<small class="kia-software">${clip.tools}</small></figcaption></figure>`).join('')}${kiaStudyControls(clips)}</div>
    </section>
    <section id="kia-credits" class="pad-credits" aria-labelledby="kia-credits-title">
      <h2 id="kia-credits-title">${t('制作署名','Production credits')}</h2>
      <dl><div><dt>${t('所示镜头','Featured shots')}</dt><dd>${t('城市篇与森林篇节选','City and Forest excerpts')}</dd></div>
        <div><dt>${t('镜头制作','Shot artist')}</dt><dd>Scout Liao<small>${t('贴图、灯光、动画与特效合成','Texturing, lighting, animation and FX compositing')}</small></dd></div></dl>
      <div class="pad-sources"><a href="https://www.scoutl.com/raylux-1-1-1" target="_blank" rel="noopener">${t('旧站镜头与职责','Original shot notes')} ↗</a></div>
      <nav class="case-path-links" aria-label="${t('继续浏览','Continue exploring')}"><a class="case-next" href="${routes('cv')}">${t('查看个人履历（CV）','View CV')} →</a><a data-fixed-shot href="${cgReelURL()}">CG Generalist Demo Reel →</a><a href="${routes('commercial')}">OnePlus Pad →</a><a href="${homeCard}">← ${back}</a></nav>
    </section></div></div></article>`;
}

let padSection;
function wirePadCase(article){
  padSection??=routeURL.hash.slice(1)||(query.has('padClip')?'pad-shots':'');
  const contents=article.querySelector('.paper-toc');
  const stopContents=wirePaperContents(contents);
  function rememberSection(event){
    const section=event.target.closest('[data-paper-stop]');
    if(!section)return;
    padSection=section.id;
    if(padSection==='pad-shots')article.querySelector('.pad-campaign video').pause();
  }
  const controller=new AbortController();
  // Keep chapter jumps in the current project history entry, alongside the selected frame.
  contents.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    event.preventDefault();
    padSection=link.hash.slice(1);updateAddress();
    document.getElementById(padSection).scrollIntoView({block:'start',behavior:'instant'});
  },{signal:controller.signal});
  function followAnchor(){
    const section=document.getElementById(location.hash.slice(1));
    if(section&&article.contains(section)&&section.hasAttribute('data-paper-stop')){
      padSection=section.id;updateAddress();
    }
  }
  window.addEventListener('hashchange',followAnchor,{signal:controller.signal});
  for(const event of ['pointerdown','click','play','keydown']){
    article.addEventListener(event,rememberSection,{capture:true,signal:controller.signal});
  }
  const clips=padBreakdownClips(),stage=article.querySelector('#pad-shots'),video=stage.querySelector('video');
  const choices=[...stage.querySelectorAll('[data-pad-select]')],boards=[...stage.querySelectorAll('[data-pad-board]')];
  const slider=stage.querySelector('input[type=range]'),readout=stage.querySelector('output');
  const [prev,next]=stage.querySelectorAll('[data-pad-step]');
  let pending=null,resume=padState.playing,detach=null,animation=0;
  let drawnShot=-1,drawnFrame=-1;
  function time(){return pending??video.currentTime}
  padState.readTime=time;
  function frame(){
    return Math.min(clips[padState.selected].count-1,Math.max(0,Math.floor(time()*padFPS+1e-6)));
  }
  function display(){
    const i=padState.selected,clip=clips[i],f=frame();
    if(i===drawnShot&&f===drawnFrame)return;
    drawnShot=i;drawnFrame=f;
    slider.value=f+1;readout.value=t('帧 ','Frame ')+(f+1)+' / '+clip.count;
    slider.setAttribute('aria-valuetext',t('第 '+(f+1)+' 帧，共 '+clip.count+' 帧','Frame '+(f+1)+' of '+clip.count));
    prev.disabled=f===0;next.disabled=f===clip.count-1;
    const keys=boards[i].querySelectorAll('[data-pad-frame]');
    keys.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.padFrame)===f)));
    const note=boards[i].querySelector('[data-pad-note]');
    const text=clip.keys.findLast(([start])=>f>=start)[3];
    if(note.textContent!==text)note.textContent=text;
  }
  function follow(){
    cancelAnimationFrame(animation);display();
    if(!video.paused&&!video.ended)animation=requestAnimationFrame(follow);
  }
  function load(){
    const i=padState.selected,clip=clips[i],file='oneplus-pad/clip-'+(i+1);
    if(detach)detach();
    pending=padState.times[i];
    choices.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    boards.forEach((b,n)=>b.hidden=n!==i);
    video.parentElement.dataset.padClip=i;
    video.setAttribute('aria-label',clip.name);video.poster=archiveAsset(file+'.webp');
    slider.max=clip.count;
    detach=attachFxClip(video,archiveAsset(file+'.mp4'),true);
    display();
  }
  function seek(f){
    resume=false;video.pause();
    const i=padState.selected,clamped=Math.max(0,Math.min(clips[i].count-1,f));
    const seconds=clamped===0?0:(clamped+.25)/padFPS;
    if(video.readyState>=1){pending=null;video.currentTime=seconds}
    else pending=seconds;
    display();updateAddress();
  }
  video.onloadedmetadata=()=>{
    if(pending===null)return;
    const value=Math.min(pending,video.duration);pending=null;
    video.currentTime=value;
    if(resume){resume=false;video.play().catch(()=>{})}
    display();
  };
  video.onplay=video.onpause=video.onended=follow;
  video.ontimeupdate=display;
  video.onseeked=()=>{display();if(padSection==='pad-shots')updateAddress()};
  choices.forEach((b,i)=>b.onclick=()=>{
    if(i===padState.selected)return;
    padState.times[padState.selected]=time();resume=false;video.pause();
    padState.selected=i;load();updateAddress();
  });
  for(const b of stage.querySelectorAll('[data-pad-frame]'))b.onclick=()=>seek(Number(b.dataset.padFrame));
  slider.oninput=()=>seek(Number(slider.value)-1);
  prev.onclick=()=>seek(frame()-1);next.onclick=()=>seek(frame()+1);
  const stopCopy=wireViewCopy(stage,stage.querySelector('[data-pad-share]'),padState.anchor);
  load();
  return ()=>{
    padState.playing=pending!==null?resume:!video.paused&&!video.ended;
    padState.times[padState.selected]=time();padState.readTime=null;
    controller.abort();stopContents();stopCopy();cancelAnimationFrame(animation);
    video.onloadedmetadata=video.onplay=video.onpause=video.onended=video.ontimeupdate=video.onseeked=null;
    detach();
  };
}
// Keep the requested position while the stream (or the local seekable copy) is loading.
function kiaPlayback(video,time,readTime){
  let pending=time,requested=false;
  function play(){
    requested=true;
    video.play().catch(()=>{});
  }
  video.onloadedmetadata=()=>{
    const start=pending;pending=null;
    if(start>0)video.currentTime=Math.min(start,video.duration);
    if(requested)play();
  };
  const detach=attachFxClip(video,video.dataset.src,true);
  return {
    play,
    pause(){requested=false;video.pause()},
    seek(seconds){
      requested=false;video.pause();
      if(video.readyState>=1){pending=null;video.currentTime=seconds}
      else pending=seconds;
    },
    time:()=>pending??readTime(video),
    playing:()=>pending!==null?requested:!video.paused&&!video.ended,
    dispose(){video.onloadedmetadata=video.onplay=video.onpause=video.onseeked=video.ontimeupdate=null;detach()}
  };
}
function wireKiaCase(article){
  const state=kiaState,stage=article.querySelector('#kia-shots');
  const contents=article.querySelector('.paper-toc'),stopContents=wirePaperContents(contents);
  const film=article.querySelector('#kia-campaign-player'),covers=[...article.querySelectorAll('[data-kia-film]')];
  const shots=[...stage.querySelectorAll('.kia-choices button')],figures=[...stage.querySelectorAll('figure')];
  const clips=kiaClips(),keyGroups=[...stage.querySelectorAll('[data-kia-keys]')];
  const slider=stage.querySelector('input[type=range]'),readout=stage.querySelector('output');
  const [prev,next]=stage.querySelectorAll('[data-kia-step]'),match=stage.querySelector('[data-kia-match]');
  const sourceClock=match.querySelector('time');
  let campaign,excerpt,shown=-1,animation=0;
  function frameAt(seconds){
    return Math.min(clips[state.selected].count-1,Math.max(0,Math.floor(seconds*kiaFPS+1e-6)));
  }
  function sourceTick(frame){
    const [start,tick]=clips[state.selected].sourceSpans.findLast(([start])=>start<=frame);
    return tick+frame-start;
  }
  function draw(f){
    if(shown===f)return;
    shown=f;
    const total=clips[state.selected].count,number=f+1;
    slider.value=number;
    slider.setAttribute('aria-valuetext',t('第 '+number+' 帧，共 '+total+' 帧','Frame '+number+' of '+total));
    readout.value=t('帧 ','Frame ')+number+' / '+total;
    prev.disabled=f===0;next.disabled=number===total;
    for(const key of keyGroups[state.selected].querySelectorAll('button')){
      key.setAttribute('aria-pressed',String(Number(key.dataset.kiaFrame)===f));
    }
    sourceClock.textContent=kiaClock(sourceTick(f));
  }
  function remember(){
    cancelAnimationFrame(animation);
    const i=state.selected;
    state.times[i]=excerpt.time();state.filmTimes[i]=campaign.time();
    campaign.dispose();excerpt.dispose();
  }
  function load(index){
    const cut=state.cuts[index],active=figures[index].querySelector('video');
    for(let i=0;i<figures.length;i++){
      figures[i].hidden=keyGroups[i].hidden=i!==index;
      for(const pick of [covers[i],shots[i]])pick.setAttribute('aria-pressed',String(i===index));
    }
    link.href=routes('kia')+'&cut='+cut+'#kia-shots';
    film.poster=archiveAsset('kia/'+cut+'.webp');
    film.dataset.src=archiveAsset('films/kia-'+cut+'.mp4');
    film.setAttribute('aria-label','Kia · '+covers[index].dataset.filmLabel);
    campaign=kiaPlayback(film,state.filmTimes[index],v=>v.currentTime);
    excerpt=kiaPlayback(active,state.times[index],kiaFrameTime);
    state.readTime=excerpt.time;
    slider.max=clips[index].count;
    shown=-1;draw(frameAt(excerpt.time()));
    function follow(){
      draw(frameAt(active.currentTime));
      if(!active.paused&&!active.ended)animation=requestAnimationFrame(follow);
    }
    film.onplay=()=>{state.section='full-film';excerpt.pause();updateAddress()};
    active.onplay=()=>{
      state.section=state.anchor;campaign.pause();updateAddress();
      cancelAnimationFrame(animation);follow();
    };
    active.onpause=active.onseeked=()=>{
      if(active.paused)cancelAnimationFrame(animation);
      draw(frameAt(excerpt.time()));
      if(state.section===state.anchor)updateAddress();
    };
  }
  function select(index,section){
    state.section=section;
    if(index!==state.selected){remember();state.selected=index;load(index)}
    if(section===state.anchor)campaign.pause();else excerpt.pause();
    updateAddress();
  }
  covers.forEach((cover,i)=>cover.onclick=()=>{select(i,'full-film');campaign.play()});
  shots.forEach((shot,i)=>shot.onclick=()=>select(i,state.anchor));
  function inspect(frame){
    state.section=state.anchor;campaign.pause();
    excerpt.seek((frame+.25)/kiaFPS);
    draw(frame);updateAddress();
  }
  slider.oninput=()=>inspect(Number(slider.value)-1);
  prev.onclick=()=>inspect(Math.max(0,shown-1));
  next.onclick=()=>inspect(Math.min(clips[state.selected].count-1,shown+1));
  for(const key of stage.querySelectorAll('[data-kia-frame]'))key.onclick=()=>inspect(Number(key.dataset.kiaFrame));
  match.onclick=()=>{
    const frame=frameAt(excerpt.time());
    select(state.selected,'full-film');
    campaign.seek((sourceTick(frame)+.25)/kiaFPS);
    film.focus({preventScroll:true});film.scrollIntoView({block:'center',behavior:'instant'});
  };
  function openChapter(id){
    state.section=id;
    if(id!=='full-film')campaign.pause();
    if(id!==state.anchor)excerpt.pause();
    updateAddress();
  }
  function followChapter(){
    const target=document.getElementById(location.hash.slice(1));
    if(target&&article.contains(target)&&target.hasAttribute('data-paper-stop'))openChapter(target.id);
  }
  function jump(event){
    const link=event.target.closest('a[href^="#"]');
    if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    openChapter(link.hash.slice(1));
    document.getElementById(state.section).scrollIntoView({block:'start',behavior:'instant'});
  }
  contents.addEventListener('click',jump);
  window.addEventListener('hashchange',followChapter);
  function trackControl(event){
    const player=event.target.closest('video');
    if(player)state.section=player===film?'full-film':state.anchor;
  }
  article.addEventListener('pointerdown',trackControl,true);
  article.addEventListener('keydown',trackControl,true);
  const link=article.querySelector('[data-kia-excerpt]');
  link.onclick=event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    event.preventDefault();select(state.selected,state.anchor);
    stage.focus({preventScroll:true});stage.scrollIntoView({block:'start',behavior:'instant'});
    excerpt.play();
  };
  load(state.selected);
  if(state.playing==='full-film')campaign.play();
  else if(state.playing===state.anchor)excerpt.play();
  const releaseCopy=wireViewCopy(stage,stage.querySelector('[data-kia-share]'),state.anchor,()=>{state.section=state.anchor});
  return ()=>{
    state.playing=campaign.playing()?'full-film':excerpt.playing()?state.anchor:null;
    contents.removeEventListener('click',jump);window.removeEventListener('hashchange',followChapter);stopContents();
    article.removeEventListener('pointerdown',trackControl,true);
    article.removeEventListener('keydown',trackControl,true);
    releaseCopy();remember();state.readTime=null;
  };
}

// A blob keeps short clips seekable even on a host without byte-range support.
function attachFxClip(media,src,preferStreaming=false){
  const request=new AbortController();
  let clipURL='';
  async function load(){
    if(location.protocol==='file:'){media.src=src;return}
    try{
      const options={signal:request.signal};
      if(preferStreaming)options.headers={Range:'bytes=0-0'};
      const response=await fetch(src,options);
      if(!response.ok)throw new Error('Clip unavailable');
      if(preferStreaming&&response.status===206){
        // Keep the native streaming player when the host supports seeking.
        response.body?.cancel();
        if(!request.signal.aborted)media.src=src;
        return;
      }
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
const modelState={frame:modelClip.cover,view:'full',playing:false};
let modelLookIndex=0;
function modelIntro(){
  const looks=[
    ['teal',t('青色 · 长轮廓','Teal · Long profile'),t('青色侧视渲染，长轮廓横贯画面。','Teal side view with an elongated silhouette.')],
    ['jade',t('绿色 · 短轮廓','Green · Short profile'),t('绿色紧凑变体的斜侧视图，可见叠放的外壳和弧形线缆。','Green compact variant in three-quarter view, with overlapping panels and curved cables.')],
    ['amber',t('橙色 · 反向视角','Amber · Reverse angle'),t('从另一侧看橙色变体，橙色面板与深色框架相间。','Amber variant from the opposite side, with orange panels against a dark frame.')],
    ['arched',t('青色 · 弧形','Teal · Arched'),t('青色短轮廓，上方的弧形面板衬出一段银色曲面。','Short teal variation with an arched panel above the silver surface.')],
    ['open',t('青色 · 镂空','Teal · Open frame'),t('青色紧凑变体，银色曲面外的深色框架留出更多空隙。','Compact teal variation with open spaces around the silver centre.')]
  ];
  const image=key=>archiveAsset('sci-fi-gun/look-'+key+'.webp');
  return `<header class="model-intro" id="model-looks"><div class="model-intro-copy">
    <p class="artist-role">${t('个人项目 · 2024','Personal project · 2024')}</p><h1>Sci-Fi Gun</h1>
    <p>${t('我以 Eddie Mendoza 的概念设计为起点，在 Houdini 里制作了一个数字资产（HDA）。几组控件就能改变道具的比例和轮廓。我也完成了材质、灯光和渲染。','Starting from a concept by Eddie Mendoza, I built a Houdini Digital Asset (HDA) that lets me vary the proportions and silhouette of this prop. I also created the materials, lighting and renders.')}</p>
    <a class="model-watch" href="#full-film" data-astro-reload>${t('看完整演示','Watch the full film')} <span>1:21 ↓</span></a></div>
    <div class="model-gallery" role="group" aria-label="${t('Arnold 成品渲染','Arnold renders')}">
      <div class="model-look-strip">${looks.map(([key,,alt])=>`<div class="model-look-slide"><img src="${image(key)}" alt="${alt}" draggable="false"></div>`).join('')}</div>
      <div class="model-look-picks" role="group" aria-label="${t('选择成品外观','Choose a look')}">${looks.map(([key,label],i)=>`<button type="button" data-look="${i}" aria-pressed="${i===modelLookIndex}"><img src="${image(key)}" alt=""><span>${label}</span></button>`).join('')}</div>
    </div></header>`;
}
function wireModelLooks(article){
  const strip=article.querySelector('.model-look-strip');
  const picks=[...article.querySelectorAll('[data-look]')];
  function mark(index){
    modelLookIndex=index;
    picks.forEach((pick,i)=>pick.setAttribute('aria-pressed',String(i===index)));
  }
  function select(index){
    strip.scrollLeft=strip.clientWidth*index;
    mark(index);
  }
  select(modelLookIndex);
  strip.onscroll=()=>{if(strip.clientWidth)mark(Math.max(0,Math.min(picks.length-1,Math.round(strip.scrollLeft/strip.clientWidth))))};
  picks.forEach((pick,i)=>{
    pick.onclick=()=>select(i);
    pick.onkeydown=event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      const next=(i+(event.key==='ArrowRight'?1:-1)+picks.length)%picks.length;
      select(next);picks[next].focus();
    };
  });
}
function modelTime(frame){
  return '00:'+(modelClip.start+frame/modelClip.fps).toFixed(2);
}
const modelProcessStart=42;
let modelProcessOrigin=null,modelZoomStep=null;
function modelProcessSteps(){
  return [
    {time:42,frame:72,view:'panel',image:'render',point:[64,39],
      title:t('参数面板','Parameter panel'),
      note:t('这张原图把成品和参数放在一起。点开曲线区域看面板布局，再看工程录屏里视口和节点的位置。','The original still puts the render beside its controls. Enlarge the curve panel, then watch how the viewport and node network are arranged in the recording.')},
    {time:50,frame:120,view:'model',image:'interface',point:[23,49],
      title:t('局部轮廓','Isolated shapes'),
      note:t('在灰白模型上找弧形外壳。录屏依次突出不同的局部，其余模型显示为半透明，方便看清各部分怎样拼出轮廓。','Find the curved housing in the shaded model. The recording isolates one shape at a time while the rest stays translucent, revealing how the outlines fit together.')},
    {time:74,frame:288,view:'full',image:'interface',point:[88,76],
      title:t('回到整体','Assembled model'),
      note:t('原图右下是节点网络。看录屏最后几秒，视口从单独显示的曲线部件切回完整灰模，再回看成品的侧面轮廓。','The node network is at the lower right of the still. In the final seconds, the viewport switches from an isolated curved piece to the assembled model. Compare its profile with the finished render.')}
  ];
}
function modelPlate(file,title,caption,alt,width,height){
  const url=archiveAsset('sci-fi-gun/'+file+'.webp');
  return `<figure class="model-plate"><a href="${url}" target="_blank" rel="noopener" aria-label="${t('打开大图','Open full-size image')} · ${title}">
    <img src="${url}" loading="lazy" width="${width}" height="${height}" alt="${alt}"></a>
    <figcaption><h3>${title}</h3><p>${caption}</p></figcaption></figure>`;
}
function modelDesign(){
  return `<section id="model-design" class="model-design" aria-labelledby="model-design-title">
    <h2 id="model-design-title">${t('从概念到轮廓','From concept to silhouette')}</h2>
    <div class="model-plate-pair">
      ${modelPlate('visual-references',t('美术参考板（局部）','Visual reference board · detail'),
        t('我把美术参考并排摆放，先看大轮廓，再看外壳如何包住内层。上方浅色面板之间的空隙，和下方绿色外壳的分块，是两种不同的轮廓节奏。','I compared the gaps between the pale panels at the top with the blocks of green below. The board helped me decide which shapes needed to read from a distance.'),
        t('参考板节选，上方是蓝白色概念造型，下方是绿色科幻道具的多角度图。','A crop of the reference board with a blue-and-white concept above several views of a green prop.'),890,890)}
      ${modelPlate('isolated-shape',t('在 Houdini 里拆分形体','Isolating a shape in Houdini'),
        t('我先把外壳、弧形线条和重复的细节拆开建模，再把比例、倒角和凹槽的变化收进同一个 HDA。右边是这块局部造型的节点。','I modeled the shells, curves and repeating details separately. I brought their proportions, bevels and recessed details together as controls in one HDA. The nodes on the right belong to the isolated form.'),
        t('Houdini 截图，左边单独显示带重复凹槽的曲面，右边是对应的造型节点。','Houdini viewport showing a single ridged surface beside its modeling nodes.'),1400,986)}
    </div></section>`;
}
function modelProcessCase(){
  const steps=modelProcessSteps(),selected=guideMemory.get('hda-process')?.index??0;
  const title=t('Houdini 工程拆解','Inside the Houdini project');
  return `<section id="hda-process" class="model-process" data-guide data-full-film aria-labelledby="hda-process-title">
    <h2 id="hda-process-title">${title}</h2>
    <div class="chapter-steps" role="group" aria-label="${t('工程录屏章节','Project recording chapters')}">${steps.map((s,i)=>`<button type="button" data-time="${s.time-modelProcessStart}" aria-pressed="${i===selected}"><small>${guideClock(s.time)}</small>${s.title}</button>`).join('')}</div>
    <div class="process-desk">${steps.map((s,i)=>`<div class="chapter-note process-step" ${i===selected?'':'hidden'}><figure class="process-plate">
      <button type="button" class="process-zoom" data-hold-guide data-zoom="${i}" style="--focus-x:${s.point[0]}%;--focus-y:${s.point[1]}%" aria-pressed="${modelZoomStep===i}" aria-label="${t('放大原图','Enlarge still')} · ${s.title}">
        <img loading="lazy" src="${archiveAsset('sci-fi-gun/process-'+s.image+'.webp')}" width="${s.image==='render'?2551:2560}" height="${s.image==='render'?1383:1522}" alt="${s.image==='render'?t('Arnold 成品与 HDA 面板同框','Arnold render beside the HDA parameter panels'):t('Houdini 工程原图，左侧灰模，右侧面板与节点网络','Original Houdini workspace with the shaded model on the left and parameters and nodes on the right')}">
        <span aria-hidden="true">＋</span></button>
      <figcaption><span>${s.image==='render'?t('成品与面板','Render and controls'):t('Houdini 工程原图','Original Houdini workspace')}</span><a href="${archiveAsset('sci-fi-gun/process-'+s.image+'.webp')}" target="_blank" rel="noopener">${t('打开原图','Open still')} ↗</a></figcaption>
      </figure><div class="process-note"><p>${s.note}</p><a class="process-return" href="#hda-comparison" data-astro-reload data-hold-guide data-process-return="${i}"></a></div>
    </div>`).join('')}
    <figure class="process-recording"><figcaption>${t('工程录屏','Project recording')} <span>${guideClock(modelProcessStart)}–1:19</span></figcaption>
      <video controls playsinline preload="metadata" width="1280" height="698" poster="${archiveAsset('sci-fi-gun/process-poster.webp')}" data-chapter-src="${archiveAsset('sci-fi-gun/process.mp4')}" aria-label="${t('Houdini 工程原片节选','Excerpt from the original Houdini project recording')}"></video>
      <small>${t('原片时间','Source time')} <output data-process-clock>0:42</output></small>
    </figure></div></section>`;
}
const materialState={detail:'overall',cut:50};
function materialDetails(){
  return [
    {id:'overall',label:t('全貌','Full model'),x:50,y:50,scale:1,
      note:t('沿模型拖动分隔线，观察哪些高光来自造型，哪些在材质渲染后才出现。','Drag the divider across the model. Which highlights are present in clay, and which appear with the materials?')},
    {id:'housing',label:t('外壳','Housing'),x:65,y:49,scale:2.8,
      note:t('沿蓝灰色外壳的折面拖动，观察漆面亮部怎样衬出面板之间的暗缝。','Follow the folds in the blue-grey housing. The painted highlights make the dark gaps between panels easier to read.')},
    {id:'metal',label:t('金属','Metal'),x:34,y:36,scale:3,
      note:t('看银色圆筒上的亮带。在灰模上，它的弧度已经可见；加上金属材质后，亮带变得更窄、更清楚。','Watch the band of light on the silver cylinder. The curve is already visible in clay. The metal finish gives the highlight a narrower, sharper edge.')},
    {id:'hose',label:t('软管','Hose'),x:56,y:77,scale:3,
      note:t('沿底部弯管移到接头，对照深色软管上的柔光和接头上的亮边。','Trace the lower hose to its collar. Compare the soft highlight on the dark tubing with the bright rim of the collar.')}
  ];
}
function modelMaterials(){
  const details=materialDetails();
  return `<section class="model-materials" id="model-materials" aria-labelledby="model-materials-title">
    <h2 id="model-materials-title">${t('灰模与最终材质','Clay and final materials')}</h2>
    <div class="material-picks" role="group" aria-label="${t('查看部位','Inspect a detail')}">${details.map(d=>`<button type="button" data-material-focus="${d.id}" aria-pressed="${d.id===materialState.detail}">${d.label}</button>`).join('')}</div>
    <figure><div class="material-stage">
      ${['final','clay'].map(layer=>`<div class="material-layer ${layer}"><img loading="lazy" src="${archiveAsset('sci-fi-gun/material-'+layer+'.webp')}" width="1980" height="1080" alt="${layer==='clay'?t('同一机位的灰模','Clay render from the matching camera'):t('Arnold 最终材质渲染','Final Arnold material render')}"></div>`).join('')}
      <span class="material-tag clay">${t('灰模','Clay')}</span><span class="material-tag final">${t('最终材质','Final look')}</span>
      <span class="material-divide" aria-hidden="true"><b>↔</b></span>
      <input type="range" class="material-wipe" min="0" max="100" step="1" value="${materialState.cut}" aria-label="${t('灰模显示比例','Clay reveal')}">
    </div><figcaption><p data-material-note aria-live="polite"></p><small>${t('原片','Source film')} · 00:26.00 / 00:28.25</small></figcaption></figure>
    <div class="model-plate-pair model-shading">
      ${modelPlate('triplanar',t('三向投射与粗糙度','Triplanar mapping and roughness'),
        t('我从三个方向投射纹理，让它跨过弯曲的外壳。投射控制纹理的大小和位置，噪声打散重复的表面花纹。图中这组节点控制高光的强弱和粗糙度。','I projected textures from three directions so they would wrap around curved shells. Projection set the scale and placement, and noise broke up repeated patterns. This part of the shader controls specular gain and roughness.'),
        t('材质节点局部，三向投射的输出连到高光强度和粗糙度节点。','A triplanar node feeding specular gain and roughness in the material graph.'),1146,635)}
      ${modelPlate('material-pass',t('Solaris 中的 Arnold 灯光','Lighting with Arnold in Solaris'),
        t('我在 Solaris 里布置相机和灯光，用 Arnold 做材质测试。这张制作中的渲染保留了右侧的浅色灰模，可以看清棚灯在银色曲面上留下的亮带。','I set up the cameras and lights in Solaris and rendered material tests with Arnold. In this work-in-progress still, the pale housing on the right makes it easy to follow the studio highlight across the adjacent metal.'),
        t('材质测试渲染，银色金属和青色表面旁保留浅灰色外壳。','Material test render with silver and teal surfaces next to a pale, untextured housing.'),1280,670)}
    </div></section>`;
}
function wireModelMaterials(article){
  const section=article.querySelector('#model-materials'),stage=section.querySelector('.material-stage');
  const range=stage.querySelector('input'),details=materialDetails(),buttons=section.querySelectorAll('[data-material-focus]');
  function focus(id){
    const detail=details.find(item=>item.id===id);
    materialState.detail=id;
    stage.style.setProperty('--scale',detail.scale);
    stage.style.setProperty('--offset-x',-detail.x+'%');
    stage.style.setProperty('--offset-y',-detail.y+'%');
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.materialFocus===id)));
    section.querySelector('[data-material-note]').textContent=detail.note;
  }
  function reveal(){
    materialState.cut=Number(range.value);
    stage.style.setProperty('--cut',range.value+'%');
    range.setAttribute('aria-valuetext',range.value+'% '+t('灰模','clay'));
  }
  buttons.forEach(button=>button.onclick=()=>focus(button.dataset.materialFocus));
  range.oninput=reveal;
  focus(materialState.detail);reveal();
}
function modelCase(){
  const base=siteBuild?siteAsset('sci-fi-gun/'):'../../public/sci-fi-gun/';
  const marks=[[0,t('灰白模型','Clay model')],[modelClip.cover,t('最终材质','Final look')],[modelClip.comparison,t('HDA 参数对照','HDA comparison')],[120,t('轮廓变化','Silhouette change')]];
  const views=[['full',t('全画面','Full frame')],['model',t('模型局部','Model detail')],['panel',t('参数局部','Parameter detail')]];
  const chapters=[
    [0,t('成品与材质','Final looks'),t('看模型转到不同角度时，漆面和金属边缘怎样接住棚灯的高光。','As the model turns, follow the studio highlights across the painted panels and metal edges.')],
    [29,t('HDA 参数对照','HDA controls'),t('左边是模型，右边是工具面板。留意外轮廓随面板调整而改变的位置。','The model and its controls share the frame. Watch where the silhouette changes as the settings move.')],
    [40,t('Houdini 工程','Inside Houdini'),t('从 Process 字幕进入工程录屏，跟着视口与节点网络看模型的局部和整体。','The Process title leads into the project recording. Follow the viewport and node network from individual shapes back to the full model.')]
  ];
  const contents=paperContents([
    ['model-looks',t('成品外观','Finished looks')],['full-film',t('完整演示','Full film')],
    ['model-design',t('造型参考','Design references')],['hda-comparison',t('参数对照','HDA comparison')],['hda-process',t('工程拆解','Inside Houdini')],
    ['model-materials',t('材质对照','Material comparison')],['model-credits',t('制作署名','Credits')]
  ],t('项目目录','Project contents'));
  return `<article class="model-case"><div class="paper-layout">${contents}<div class="paper-body">${modelIntro()}
    ${chapterPlayer('full-film',t('完整建模演示','Full modeling film'),'films/hda-model',chapters,'sci-fi-gun/cover.jpg',true)}
    ${modelDesign()}
    <div class="pad-layout model-layout" id="hda-comparison"><section class="model-player" aria-label="${t('程序化建模演示','Procedural modeling demo')}">
      <h2>${t('参数与模型逐帧对照','Frame-by-frame HDA comparison')}</h2>
      <div class="model-toolbar"><div role="group" class="model-views" aria-label="${t('查看区域','Viewing area')}">${views.map(([view,label])=>`<button type="button" data-view="${view}">${label}</button>`).join('')}</div><span>24 fps</span></div>
      <div class="model-screen"><video playsinline preload="auto" width="1980" height="1080" poster="${base}cover.jpg" data-src="${base}excerpt.mp4" aria-label="${t('Houdini 模型与参数演示原片','Original Houdini model and parameter demonstration')}"></video></div>
      <div class="fx-viewer"><div class="fx-transport model-transport"><button type="button" data-play disabled>${t('播放','Play')}</button>
        <button type="button" data-step="-1" aria-label="${t('上一帧','Previous frame')}">‹</button>
        <input type="range" min="0" max="${modelClip.count-1}" step="1" value="${modelState.frame}" aria-label="${t('原片时间轴','Source timeline')}">
        <button type="button" data-step="1" aria-label="${t('下一帧','Next frame')}">›</button><output></output></div></div>
      <p class="model-error" role="status" hidden>${t('视频未能载入。','The excerpt could not be loaded.')} <a href="https://vimeo.com/951901327#t=26s">${t('打开原片','Open original film')} ↗</a></p>
      <a class="process-bridge" href="#hda-process" data-astro-reload>${t('从这一帧看 Houdini 工程','Explore this frame in Houdini')} ↓</a></section>
      <aside><h2>${t('镜头索引','Shot index')}</h2><nav class="model-marks" aria-label="${t('跳至原片时间','Jump to source time')}">${marks.map(([frame,label])=>`<button type="button" data-mark="${frame}"><time>${modelTime(frame)}</time>${label}</button>`).join('')}</nav>
      </aside></div>
    ${modelProcessCase()}
    ${modelMaterials()}
    <section class="model-credits" id="model-credits">
      <h2>${t('制作署名','Production credits')}</h2>
      <p>${t('Scout Liao · 程序化建模、HDA、材质、灯光与渲染。概念设计来自 Eddie Mendoza。','Scout Liao · Procedural modeling, HDA, materials, lighting and rendering. Concept design by Eddie Mendoza.')}</p>
      <p class="model-dates">${t('2024 年制作 · 2025 年 4 月 12 日投稿 Rookie Awards','Created in 2024 · Entered the Rookie Awards on April 12, 2025')}</p>
      <div class="model-sources"><a href="https://www.therookies.co/entries/36167" target="_blank" rel="noopener">${t('The Rookies 投稿原文','Original entry on The Rookies')} ↗</a><a href="https://www.scoutl.com/raylux" target="_blank" rel="noopener">${t('旧站项目页','Original project page')} ↗</a><a href="https://vimeo.com/951901327#t=26s" target="_blank" rel="noopener">${t('Vimeo 原片','Full film on Vimeo')} ↗</a></div>
    <nav class="case-path-links"><a class="case-next" href="${routes('cv')}">${t('查看个人履历（CV）','View CV')} →</a><a href="${routes('tools')}">Fluid Parameter Lab →</a><a data-fixed-shot href="${cgReelURL()}">CG Generalist Demo Reel →</a><a href="${routes('projects')}">${t('项目目录','Project index')} →</a></nav></section></div></div></article>`;
}
function wireModelProcess(article,comparison,seek){
  const section=article.querySelector('#hda-process'),video=section.querySelector('video');
  const steps=modelProcessSteps(),chapters=[...section.querySelectorAll('[data-time]')];
  const clock=section.querySelector('[data-process-clock]'),links=[...section.querySelectorAll('[data-process-return]')];
  function target(i){return modelProcessOrigin?.step===i?modelProcessOrigin:steps[i]}
  function labelLinks(){links.forEach((a,i)=>{a.textContent=t('回看参数对照','Return to comparison')+' · '+modelTime(target(i).frame)+' ↑'})}
  labelLinks();
  article.querySelector('.process-bridge').onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    comparison.pause();
    modelState.playing=false;
    const index=Math.max(0,steps.findLastIndex(s=>modelState.frame>=s.frame));
    modelProcessOrigin={step:index,frame:modelState.frame,view:modelState.view};
    labelLinks();chapters[index].click();
  };
  links.forEach((link,i)=>{link.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const {frame,view}=target(i);
    modelState.view=view;seek(frame);updateAddress();
  }});
  for(const button of section.querySelectorAll('[data-zoom]')){
    button.onclick=()=>{
      modelZoomStep=button.getAttribute('aria-pressed')==='true'?null:Number(button.dataset.zoom);
      section.querySelectorAll('[data-zoom]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.zoom)===modelZoomStep)));
    };
  }
  const setClock=()=>{clock.value=guideClock(modelProcessStart+video.currentTime)};
  video.addEventListener('timeupdate',setClock);
}
function wireModelCase(article){
  wireModelLooks(article);
  wireModelMaterials(article);
  const stopContents=wirePaperContents(article.querySelector('.paper-toc'));
  const screen=article.querySelector('.model-screen'),video=screen.querySelector('video');
  const transport=article.querySelector('.model-transport');
  const slider=transport.querySelector('input'),readout=transport.querySelector('output'),play=transport.querySelector('[data-play]');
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
    modelState.playing=false;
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
  video.onloadedmetadata=()=>{
    const resume=modelState.playing;
    seek(modelState.frame);play.disabled=false;
    if(resume)video.play().catch(()=>{});
  };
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
  for(const button of views)button.onclick=()=>{modelState.view=button.dataset.view;draw();updateAddress()};
  draw();
  wireModelProcess(article,video,seek);
  const detach=attachFxClip(video,video.dataset.src);
  return ()=>{
    stopContents();
    if(video.readyState>=1)modelState.playing=!video.paused&&!video.ended;
    cancelAnimationFrame(animation);video.onloadedmetadata=video.onplay=video.onpause=video.onended=video.onerror=null;detach();
  };
}

function fxPreview(shot){
  const poster=fxMedia(shot.id+'-frame51.webp');
  const showcase=page==='home'&&layout==='folio';
  const clip=showcase?`<div class="film-loop" data-loop-screen>
    <video muted playsinline loop preload="none" poster="${fxMedia('f1160-home-loop.webp')}" src="${fxMedia('f1160-home-loop.mp4')}" aria-label="${t('F1160 三个成片镜头','Three finished shots from F1160')}"></video>
    <span class="film-loop-shot" aria-live="off">${t('镜头 2','Shot 2')}</span>
    <button type="button" class="film-loop-play">${t('播放','Play')}</button></div>`:'';
  const modes=showcase?`<div class="film-card-modes" role="group" aria-label="${t('预览方式','Preview mode')}"><button type="button" data-film-mode="loop">${t('三镜头连播','Three-shot loop')}</button><button type="button" data-film-mode="breakdown">${t('镜头 2 同帧对照','Shot 2 comparison')}</button></div>`:'';
  return `<div class="mini-demo" data-mini="reel"><div class="film-card-view" data-tile-interactive>${clip}<div class="shot-stage" data-tile-interactive ${showcase?'hidden':''} style="--cut:${miniState.reel}%;--shot-still:url('${poster}')">
    <canvas data-render="final" aria-hidden="true"></canvas><canvas data-render="clay" aria-hidden="true"></canvas>
    <span class="shot-pass clay">${t('白模','Clay')}</span><span class="shot-pass final">${t('成片','Final')}</span><span class="split-mark" aria-hidden="true"></span>
    <input class="split-input" type="range" min="0" max="100" value="${miniState.reel}" aria-label="${t('白模画面占比','Clay render share')}">
    <video hidden muted playsinline preload="none"></video><span class="shot-status" role="status"></span></div>${modes}</div>
    <label class="mini-slider shot-timeline"><span>${t('帧','Frame')}</span><input type="range" min="${shot.start}" max="${shot.start+shot.count-1}" value="${shot.start+fxState.frame}" step="1" aria-label="${t('镜头 2 时间轴','Shot 2 timeline')}"><output></output></label></div>`;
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
    shot.textContent=t('镜头 ','Shot ')+(frame<101?2:frame<203?4:5);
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
  let resumeBreakdown=page==='rbd'&&resumeRbdPlayback;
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
    resumeBreakdown=false;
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
    if(page==='f1160'){
      desk.querySelectorAll('[data-film-shot-heading]').forEach(heading=>heading.hidden=heading.id!==shot.id);
      find('.fx-shot').setAttribute('aria-labelledby',shot.id);
    }else find('[data-fx-title]').textContent=page==='rbd'?t('破墙镜头逐帧拆解','Wall break · Frame breakdown'):shot.title;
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
      video.onloadedmetadata=()=>{
        play.disabled=false;
        const resume=resumeBreakdown;
        if(fxState.frame)seek(fxState.frame);
        resumeBreakdown=false;
        if(resume)video.play().catch(playLabel);
      };
      video.onplay=()=>{cancelAnimationFrame(animation);trackFrame();playLabel()};
      video.onpause=()=>{cancelAnimationFrame(animation);playLabel()};
      video.onerror=()=>{find('[data-fx-readout]').textContent=t('录像载入失败','Clip unavailable')};
      detach=attachFxClip(video,stem+'.mp4');
    }else{media.src=stem+'-passes.webp';media.alt=''}
    find('[data-fx-passes]').closest('.fx-passbar').hidden=shot.passes.length<2;
    find('[data-fx-passes]').innerHTML=shot.passes.map(([key,label])=>`<button type="button" data-fx-pass="${key}">${label}</button>`).join('');
    find('[data-fx-moments]').hidden=!shot.moments;
    momentList.innerHTML=(shot.moments||[]).map(([frame,label,detail])=>{
      if(!detail)return `<button type="button" data-frame="${frame}">F${frame} · ${label}</button>`;
      return `<button class="fx-frame-card" type="button" data-frame="${frame}">
        <img src="${fxMedia(detail.image)}" width="384" height="164" alt="" loading="lazy">
        <span><small>${t('第 '+frame+' 帧','Frame '+frame)}</small><strong>${label}</strong>
        <span class="fx-frame-caption">${detail.note}</span></span></button>`;
    }).join('');
    drawFrame();playLabel();showPass();
  }
  desk.querySelectorAll('[data-fx-shot]').forEach(b=>b.onclick=()=>{
    if(b.dataset.fxShot===fxState.shot)return;
    if(chapters){chapters.querySelector(`a[href="#${b.dataset.fxShot}"]`).click();return}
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
  if(page==='f1160'||page==='rbd')range.onchange=updateAddress;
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
  const chapters=desk.closest('.film-layout')?.querySelector('.paper-toc');
  const cleanup=root.querySelector('#plate-cleanup');
  const disposePlate=cleanup&&wirePlateCleanup(cleanup);
  const environment=root.querySelector('#environment-projection');
  const disposeEnvironment=environment&&wireEnvironment(environment);
  const disposeChapters=chapters&&wirePaperContents(chapters,target=>{
    const selected=shots.find(s=>s.id===target.id);
    if(selected){
      Object.assign(fxState,filmShotState(selected,new URL(location.href)));
      selectShot();
    }
  });
  function syncShotAddress(){
    if(location.hash==='#'+fxState.shot)updateAddress();
  }
  if(chapters)window.addEventListener('hashchange',syncShotAddress);
  return ()=>{
    if(page==='rbd')resumeRbdPlayback=Boolean(resumeBreakdown||(video&&!video.paused&&!video.ended));
    disposeChapters?.();
    disposePlate?.();
    disposeEnvironment?.();
    if(chapters)window.removeEventListener('hashchange',syncShotAddress);
    detachVideo();document.removeEventListener('visibilitychange',visibility);if(dialog.open)dialog.close();
  };
}
