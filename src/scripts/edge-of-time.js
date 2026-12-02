const edgeFilmSource = 'https://www.scoutl.com/raylux-1-2';

function edgeOfTimeProject() {
  const sections = [
    ['full-film', t('完整短片', 'Full film')],
    ['edge-scenes', t('三个镜头', 'Three shots')],
    ['edge-rig', t('角色绑定与动画', 'Rigging & animation')],
    ['edge-forest', t('森林与机位', 'Forest & camera')]
  ];
  const shots = [
    [28, '00:28', 'paper', t('桌上的纸鹤', 'The paper crane')],
    [195, '03:15', 'forest', t('林中的两个人物', 'Two figures in the forest')],
    [245, '04:05', 'bench', t('逆光中的长椅', 'The backlit bench')]
  ];
  const plate = (id, label) => unrealPlate('edge-of-time/plate'+id+'.webp', id, label);
  return `<a class="back-wall" href="${routes('home')}#archive-edge">← ${t('返回首页 Edge of Time 卡片','Back to the Edge of Time card')}</a>
    <header class="case-head ocean-head apple-heading"><p class="artist-role">Scout Liao · Unreal Engine</p>
      <h1>Edge of Time</h1><p>${t('这是我独立完成的 Unreal 短片。故事从室内的一只纸鹤走向光线斑驳的森林。我在 Maya 为角色绑定，制作角色动画，并用 Quixel 素材在 Unreal 中搭建环境。','I made this short film in Unreal. The story moves from a paper crane in a room to two figures in a sunlit forest. I rigged the character in Maya, animated the performances and built the environment in Unreal with Quixel assets.')}</p></header>
    <div class="paper-layout film-layout apple-project edge-project">${paperContents(sections,t('本片目录','Film contents'))}
      <div class="paper-body">
        ${fullFilm(t('完整短片 · 05:09','Full film · 05:09'),'edge-of-time/film.mp4','edge-of-time/poster.webp',edgeFilmSource)}
        <section id="edge-scenes" data-paper-stop><h2>${sections[1][1]}</h2>
          <div class="edge-shots">${shots.map(([time,stamp,file,label])=>`<button type="button" class="apple-plate edge-shot" data-apple-time="${time}"><img src="${archiveAsset('edge-of-time/'+file+'.webp')}" loading="lazy" decoding="async" alt=""><span><time>${stamp}</time><b>${label}</b><i aria-hidden="true">↗</i></span></button>`).join('')}</div></section>
        <section id="edge-rig" data-paper-stop><h2>${sections[2][1]}</h2>
          <p>${t('先看 Maya 视口里脚踝旁的控制器，再看角色进入 Unreal 时的骨骼层级。两张工程图可以放大，查看脚部线框和骨骼名称。','Start with the controls around the ankle in Maya, then follow the character into Unreal’s skeleton view. Enlarge either capture to inspect the foot mesh or read the bone hierarchy.')}</p>
          <div class="apple-plates">${plate(4,t('Maya · 足部绑定与控制器','Maya · foot rig and controls'))}${plate(1,t('Unreal · 角色骨架','Unreal · character skeleton'))}</div></section>
        <section id="edge-forest" data-paper-stop><h2>${sections[3][1]}</h2>
          <p>${t('我用 Quixel 素材搭出森林。工程图左侧是镜头预览，右侧是场景视口，下方是 Sequencer 时间线。回到 03:15，可以看到两个角色怎样被树干和逆光分开。','I assembled the forest using Quixel assets. The capture shows the camera preview on the left, the scene viewport on the right and Sequencer below. At 03:15, tree trunks and backlight separate the two figures in the finished shot.')}</p>
          ${plate(2,t('Unreal · 森林视口、镜头预览与 Sequencer','Unreal · forest viewport, camera preview and Sequencer'))}
          <button class="apple-cue" type="button" data-apple-time="195"><time>03:15</time> ${t('回看林中镜头','Inspect the forest shot')} ↗</button></section>
        <p class="apple-credit">${t('独立短片 · Scout Liao。角色绑定、动画、环境搭建与影片制作为本人完成，环境素材来自 Quixel。','An independent short by Scout Liao. I handled character rigging, animation, environment assembly and the finished film. Environment assets by Quixel.')}</p>
      </div>${unrealGalleryDialog()}</div>`;
}
