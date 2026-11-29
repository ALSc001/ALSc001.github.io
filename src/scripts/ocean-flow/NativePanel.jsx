import React, { useEffect, useRef, useState } from 'react';

// These selectors identify controls in the published OceanScope workbench.
// Its own React tree handles rendering, measurements, imports and downloads.
const maps = '.protocol-maps, .workspace-plot-roles';
const panels = [
  [
    '.public-results',
    '在结果库筛选数据，展开卡片查看可用帧。',
    'Filter the results library and inspect the available frames.',
  ],
  [
    '.workspace-primary-modes, .demo-geometry-panel',
    '切换并排与叠合，在视窗中拖动旋转两张水面。',
    'Switch between side by side and overlay, then drag the viewport to rotate the surfaces.',
  ],
  [
    maps + ', label:has(+ .workspace-plot-roles), label:has(+ .protocol-maps)',
    '切换带符号差值与绝对误差，在高度图上选点。',
    'Toggle signed and absolute error, then select a cell on a height map.',
  ],
  [
    maps + ', section:has(> .hotspot-actions)',
    '在图上选点或点「定位热点」，查看坐标，再调整测量区域。',
    'Pick a cell or locate a hotspot, inspect its coordinates, then adjust the measurement region.',
  ],
  [
    '.protocol-profile-help, .protocol-profile, section:has(> label > input[type=file]):has(> section)',
    '查看参考与重建剖面，选择固定区域 A 或 B，比较连续六帧的波形。',
    'Inspect the paired profile. Select fixed region A or B to compare its waves over six frames.',
  ],
  [
    '.protocol-metrics, .height-metric-help, form:has(.protocol-roi)',
    '填写 ROI 范围并应用，对照选区与整帧的 MAE、Bias 和 RMSE。',
    'Apply an ROI and compare its MAE, bias and RMSE with the full frame.',
  ],
  [
    '.protocol-spatial .protocol-report',
    '在原工具中生成当前报告，再下载表格、图片或可恢复的分析 JSON。',
    'Create the current report in OceanScope, then download its table, image or restorable analysis JSON.',
  ],
  [
    'details#restore-analysis',
    '选择上一步从原工具导出的分析 JSON，点恢复并核对报告中的位置。',
    'Choose the analysis JSON exported by OceanScope in the previous step and restore the saved view.',
  ],
];
const extras = {
  experiments: [
    'main.experiments',
    '选择两组 VDB，检查帧号配对。',
    'Choose two VDB sequences and check their frame pairing.',
  ],
  waves: [
    '.v2-data-bar, .surface-panel, .profile-panel',
    '更换海况，再拖动三维海面或切换观察方向。',
    'Choose a sea state, then rotate its surface or switch the viewing direction.',
  ],
  slice: [
    '#analysis-slices',
    '在切片上移动测点，对照同一位置的场值。',
    'Move the probe on a slice to compare field values at the same location.',
  ],
  guide: [
    '.public-guide',
    '打开手册中的主题，查看导入、测量与恢复说明。',
    'Explore the guide topics for importing, measuring and restoring a case.',
  ],
};
const workbenchCSS = `
html[data-portfolio-panel], html[data-portfolio-panel] body {
  margin:0!important; padding:0!important; min-width:0!important; width:100%!important;
  height:auto!important; min-height:0!important; overflow:auto!important; overscroll-behavior:contain;
}
[data-portfolio-path] { display:contents!important; }
[data-portfolio-path] > :not([data-portfolio-path],[data-portfolio-part],script,style,link) { display:none!important; }
[data-portfolio-part] { box-sizing:border-box; min-width:0!important; max-width:100%!important; margin:0 auto 8px!important; }
html[data-portfolio-panel] body {padding:10px!important;overflow:visible!important;}
html[data-portfolio-panel] .slice-triptych canvas.slice-canvas {display:block;width:auto;max-width:100%;height:auto;max-height:44vh;margin-inline:auto;}
html[data-portfolio-panel] .field-scene, html[data-portfolio-panel] .mesh-canvas {min-height:240px;max-height:56vh;}
html[data-portfolio-panel] .protocol-maps {width:100%;}
html[data-portfolio-panel] .protocol-profile {width:100%;}
@media(max-width:600px){
 html[data-portfolio-panel] body {padding:6px!important;}
 [data-portfolio-part] :is(input,select,button,fieldset) {max-width:100%;min-width:0;}
 [data-portfolio-part] {overflow-wrap:anywhere;overflow-x:auto;}
}`;

// Preserve the native component hierarchy and event handlers. Only its surrounding layout is scoped.
function focusPanel(doc, selectors, requestedHash, frame) {
  const win = doc.defaultView;
  const style = doc.createElement('style');
  style.textContent = workbenchCSS;
  doc.head.append(style);
  let parts = new Set(),
    ancestors = new Set(),
    raf = 0,
    positioned = false,
    linkedFrame = false;
  function stamp(oldSet, newSet, attribute) {
    oldSet.forEach((el) => {
      if (!newSet.has(el)) el.removeAttribute(attribute);
    });
    newSet.forEach((el) => {
      if (!oldSet.has(el)) el.setAttribute(attribute, '');
    });
  }
  function sync() {
    raf = 0;
    const matching = win.location.hash === '#' + requestedHash;
    const next = matching
      ? [...doc.querySelectorAll(selectors + ',dialog:modal,[role="dialog"][aria-modal="true"]')].filter(
          (el) => !el.closest('[hidden],[inert],.workspace-layer[aria-hidden="true"]')
        )
      : [];
    const selected = new Set(next.filter((el) => !next.some((other) => other !== el && other.contains(el))));
    const paths = new Set();
    for (const el of selected) {
      if (!parts.has(el) && el.matches('details#restore-analysis')) el.open = true;
      for (let par = el.parentElement; par && par !== doc.body; par = par.parentElement) paths.add(par);
    }
    stamp(parts, selected, 'data-portfolio-part');
    stamp(ancestors, paths, 'data-portfolio-path');
    parts = selected;
    ancestors = paths;
    doc.documentElement.toggleAttribute('data-portfolio-panel', selected.size > 0);
    if (
      !linkedFrame &&
      selected.size &&
      requestedHash !== 'workspace-results' &&
      !requestedHash.startsWith('workspace-')
    ) {
      const picker = [...doc.querySelectorAll('.public-field-demo select')].find(
        (el) => el.querySelector('option[value="1002"]') && el.querySelector('option[value="' + frame + '"]')
      );
      if (picker) {
        linkedFrame = true;
        if (picker.value !== String(frame)) {
          picker.value = String(frame);
          picker.dispatchEvent(new win.Event('change', { bubbles: true }));
        }
      }
    }
    if (!positioned && selected.size) {
      positioned = true;
      win.scrollTo(0, 0);
    }
  }
  function schedule() {
    if (!raf) raf = win.requestAnimationFrame(sync);
  }
  const observer = new win.MutationObserver(schedule);
  observer.observe(doc.body, { childList: true, subtree: true });
  win.addEventListener('hashchange', schedule);
  sync();
  return () => {
    observer.disconnect();
    win.cancelAnimationFrame(raf);
    win.removeEventListener('hashchange', schedule);
    stamp(parts, new Set(), 'data-portfolio-part');
    stamp(ancestors, new Set(), 'data-portfolio-path');
    doc.documentElement.removeAttribute('data-portfolio-panel');
    style.remove();
  };
}

export function NativePanel({ current, step, branch, lang, frame, requested, tr }) {
  const box = useRef(null),
    iframe = useRef(null),
    initial = useRef(null);
  const [started, start] = useState(requested),
    [loaded, loadedDoc] = useState(0);
  const spec = branch ? extras[branch] : panels[step];
  const url = 'https://alsc001.github.io/oceanscope-demo-v2/?lang=' + lang + '#' + current.hash;
  if (started && initial.current === null) initial.current = url;
  useEffect(() => {
    if (started) return;
    if (requested) {
      start(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) start(true);
      },
      { rootMargin: '160px' }
    );
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [started, requested]);
  useEffect(() => {
    if (!started || !loaded) return;
    const el = iframe.current,
      doc = el.contentDocument;
    // Other origins still run the official workbench at its public module URL.
    if (!doc) {
      if (el.src !== url) el.src = url;
      return;
    }
    if (el.contentWindow.location.hash !== '#' + current.hash) el.contentWindow.location.replace(url);
    return focusPanel(doc, spec[0], current.hash, frame);
  }, [started, loaded, current.hash, spec, frame, url]);
  return (
    <section className="os-native" ref={box} data-native-panel tabIndex={-1}>
      <header className="os-pane-heading">
        <h3>{tr('原工具实操', 'OceanScope workspace')}</h3>
        <a href={url} target="_blank" rel="noopener">
          {tr('在新标签打开', 'Open in new tab')} ↗
        </a>
      </header>
      <h4 className="os-tool-title">{current.title[lang === 'zh' ? 0 : 1]}</h4>
      <p>{spec[lang === 'zh' ? 1 : 2]}</p>
      {started ? (
        <iframe
          ref={iframe}
          title={'OceanScope · ' + current.title[lang === 'zh' ? 0 : 1]}
          src={initial.current}
          allowFullScreen
          onLoad={() => loadedDoc((n) => n + 1)}
        />
      ) : (
        <button type="button" onClick={() => start(true)}>
          {tr('载入原工具', 'Load OceanScope')}
        </button>
      )}
    </section>
  );
}
