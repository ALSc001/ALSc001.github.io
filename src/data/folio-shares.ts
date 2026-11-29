export const sharePages = [
  {
    id: 'vfx', path: 'vfx-artist',
    en: {title: 'VFX Artist · Scout Liao', description: 'Explore CG, FX and motion graphics by Scout Liao, from shot breakdowns to commercial work and animated titles.'},
    zh: {title: 'VFX Artist · Scout Liao', description: '按 CG 综合制作、特效和动态图形三条路线，浏览 Scout Liao 的镜头拆解、商业广告与动画片名设计。'}
  },
  {
    id: 'motion', path: 'projects/motion-graphics',
    en: {title: 'Motion Graphics · Scout Liao', description: 'Watch Scout Liao’s motion graphics showreel, play the To Be Hero X title animation and explore two shots from the OnePlus Pad commercial.'},
    zh: {title: '动态图形 · Scout Liao', description: '观看 Scout Liao 的动态图形作品集、《凸变英雄X》的片名动画与 OnePlus Pad 的两段广告镜头。'}
  },
  {
    id: 'cv', path: 'cv',
    en: {title: 'Scout Liao · Curriculum Vitae', description: 'Explore Scout Liao’s work in Houdini FX, motion design at The Mill, and graphics research. View selected projects or download the one-page CV.'},
    zh: {title: 'Scout Liao · 个人履历', description: '了解 Scout Liao 的 Houdini 特效作品、在 The Mill 的动态设计经历与图形学研究。可查看代表项目，或下载一页 A4 简历。'}
  },
  {
    id: 'reconstruction', path: 'projects/ocean-reconstruction',
    en: {title: 'Ocean Reconstruction and Forecasting · Scout Liao', description: 'Watch how ocean parameters change the simulated waves, explore the camera setups, and compare reconstructed crests with the reference surface.'},
    zh: {title: '海洋重建与预测 · Scout Liao', description: '观看不同海浪参数的对比视频，查看生成数据时的相机布置，并在同一帧比较重建波峰与参考水面。'}
  },
  {
    id: 'tools', path: 'projects/ocean-parameter-lab',
    en: {title: 'Ocean Parameter Lab · Houdini AI Plug-in', description: 'Watch Scout Liao’s Houdini AI plug-in in action. Compare five candidate sea states against a reference wave and inspect amplitude, wind speed and direction.'},
    zh: {title: 'Ocean Parameter Lab · Houdini AI 插件', description: '观看 Scout Liao 的 Houdini AI 插件回放。对照参考海浪和五组候选海况，检查振幅、风速与风向。'}
  }
];

export const sharePaths = Object.fromEntries(sharePages.map(({id, path}) => [id, path]));
