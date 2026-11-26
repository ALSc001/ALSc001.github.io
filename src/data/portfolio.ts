export const oceanDemo = 'https://alsc001.github.io/oceanscope-demo-v2/?lang=zh';
export const oceanRepository = 'https://github.com/ALSc001/oceanscope-demo-v2';

export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  links: { label: string; href: string }[];
}

export const ocean: Project = {
  id: 'oceanscope',
  title: 'OceanScope',
  category: '浏览器工具',
  description: '拖动分隔线，在同一帧对照参考水面与重建结果。',
  links: [
    { label: '打开完整 Demo ↗', href: oceanDemo },
    { label: '项目详情 →', href: '#ocean' },
  ],
};

export const plugin: Project = {
  id: 'parameter-lab',
  title: 'Ocean Parameter Lab',
  category: 'Houdini 插件',
  description: '从参考海浪得到参数建议，再回看候选海况。',
  links: [
    { label: '比较五组候选 →', href: '#tools' },
    { label: '研究方法 →', href: '#research/inverse' },
  ],
};

export const studies = [
  {
    id: 'reconstruction', title: '海洋重建与预测',
    question: '从多个机位观察同一片动态海面，能恢复出多少水面形状？',
    evidence: '公开案例可逐帧比较参考水面、重建水面和误差。预测列为后续研究方向。',
    next: '比较观测更稀疏时的重建表现，并单独验证未来帧预测。',
    link: oceanDemo, action: '检查公开案例 ↗',
  },
  {
    id: 'inverse', title: '从参考海浪反推 Houdini 参数',
    question: '给定一段参考海浪，能否推荐让艺术家得到相近海况的一组控制参数？',
    evidence: 'P05 有五组候选的物理回放与独立复算，可以比较三项控制值和水面误差。',
    next: '扩大工况覆盖，分别报告受控样例和新的输入条件。',
    link: '#tools', action: '比较 P05 候选 →',
  },
  {
    id: 'gaussian', title: '烟雾与水体的高斯表示',
    question: '同一段体积效果换成高斯表示后，换机位观看时还能保留什么？',
    evidence: '实验室资料记录了烟雾与水体案例，以及 Unreal 中同机位的烟雾对照。',
    next: '正式项目页将配成对的素材、机位和帧段，并标明播放条件。',
    link: '', action: '',
  },
];
