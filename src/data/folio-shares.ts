export const sharePages = [
  {
    id: 'projects', path: 'projects',
    en: {title: 'Project index · Scout Liao', description: 'Explore Scout Liao’s tools, research in progress, films and commercial work, with a frame and a production credit for each project.'},
    zh: {title: '项目目录 · Scout Liao', description: '按工具、在研论文、影视与商业作品浏览 Scout Liao 的项目，查看代表画面和个人分工。'}
  },
  {
    id: 'f1160', path: 'projects/f1160',
    en: {title: 'F1160 · Scout Liao', description: 'A solo graduation film by Scout Liao. Watch the short and compare the final and clay renders of two robot shots frame by frame.'},
    zh: {title: 'F1160 · Scout Liao', description: 'Scout Liao 独立完成的毕业短片。观看完整短片，在两个机器人镜头中逐帧比较成片与白模。'}
  },
  {
    id: 'rbd', path: 'projects/free-guy',
    en: {title: 'Free Guy shot recreation · Scout Liao', description: 'Watch Scout Liao’s 1:02 Houdini RBD breakdown. Explore the car materials, shot assembly, sparks, breaking glass and wall layers, then compare the 59-frame shot.'},
    zh: {title: '《失控玩家》镜头复现 · Scout Liao', description: '观看 Scout Liao 的 1 分 02 秒 Houdini 刚体练习全片，分段查看车辆材质、镜头合成、火花、玻璃与墙体破碎，再逐帧对照 59 帧镜头。'}
  },
  {
    id: 'vfx', path: 'vfx-artist',
    en: {title: 'VFX Artist · Scout Liao', description: 'Explore CG, FX and motion graphics by Scout Liao, from shot breakdowns to commercial work and animated titles.'},
    zh: {title: 'VFX Artist · Scout Liao', description: '按 CG 综合制作、特效和动态图形三条路线，浏览 Scout Liao 的镜头拆解、商业广告与动画片名设计。'}
  },
  {
    id: 'motion', path: 'projects/motion-graphics',
    en: {title: 'Motion Graphics · Scout Liao', description: 'Watch Scout Liao’s showreel and explore 2D title animation for To Be Hero X and 3D product shots for OPPO and OnePlus.'},
    zh: {title: '动态图形 · Scout Liao', description: '观看 Scout Liao 的动态图形作品集，在同一页选看《凸变英雄X》等二维动画，以及 OPPO 和 OnePlus 的三维产品广告镜头。'}
  },
  {
    id: 'cv', path: 'cv',
    en: {title: 'Scout Liao · Curriculum Vitae', description: 'Scout Liao is a VFX artist and visualization master’s student at Texas A&M. Explore work in animation, technical art, ocean reconstruction and AI-assisted Houdini tools.'},
    zh: {title: 'Scout Liao · 个人履历', description: 'Scout Liao 是 VFX 艺术家、Texas A&M 大学可视化硕士研究生。查看动画视效作品、海面重建与预测研究，以及用于反推 Houdini 参数的工具。'}
  },
  {
    id: 'reconstruction', path: 'projects/ocean-reconstruction',
    en: {title: 'Ocean Reconstruction and Forecasting · Scout Liao', description: 'A paper in progress on reconstructing and forecasting moving ocean surfaces from camera footage. Watch the research demo and explore my work on Houdini data generation, training support and OceanScope.'},
    zh: {title: '海洋重建与预测 · Scout Liao', description: '在研论文，研究从多机位视频重建三维海面并预测短时变化。观看研究演示，了解我负责的 Houdini 数据生成、协助的训练实验和 OceanScope 评估工具。'}
  },
  {
    id: 'tools', path: 'projects/ocean-parameter-lab',
    en: {title: 'Fluid Parameter Lab · Houdini', description: 'Choose Ocean or Milk to explore how video observations become editable Houdini settings.'},
    zh: {title: 'Fluid Parameter Lab · Houdini', description: '选择海洋或牛奶实验，查看如何把参考视频变成可以回放和检验的 Houdini 参数。'}
  },
  {
    id: 'labOcean', path: 'projects/parameter-lab-ocean',
    en: {title: 'Ocean · Fluid Parameter Lab', description: 'Compare wave parameters in five Houdini replays with a narrated P05 panel walkthrough.'},
    zh: {title: '海洋 · Fluid Parameter Lab', description: '在 P05 面板中对比五组海浪回放，结合图解与语音检查振幅、风速和风向。'}
  },
  {
    id: 'labMilk', path: 'projects/parameter-lab-milk',
    en: {title: 'Milk · Fluid Parameter Lab', description: 'Compare three synthetic pours, follow a nozzle-position estimate from camera A to camera D, and explore the plan for filmed takes.'},
    zh: {title: '牛奶 · Fluid Parameter Lab', description: '对照三组牛奶倾倒，跟随八步案例从 A 机估计喷口位置、在 D 机检验回放，并预览准备接入的实拍片段。'}
  }
];

export const sharePaths = Object.fromEntries(sharePages.map(({id, path}) => [id, path]));
