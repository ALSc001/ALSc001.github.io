import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import flowStyle from '@xyflow/react/dist/style.css?inline';
import localStyle from './flow.css?inline';
import { modules, steps } from '../../data/oceanscope-guide';
import FlowMap, { branches } from './FlowMap';
import { HeightMap, Profile, Metrics, Axis } from './Inspectors';
import { CaseFiles } from './CaseFiles';
import { Surface, Timeline, TransectRange, Reading } from './Surface';
import { BranchLab } from './Branches';
import { NativePanel } from './NativePanel';
import { crest, valid, frames, cachedFrame, loadFrame } from './measurement';
const moduleByKey = new Map(modules.map((m) => [m.key, m]));
const isBranch = (id) => branches.some((b) => b.id === id);
function fromUrl() {
  const q = new URL(location.href).searchParams;
  const step = Number(q.get('flowStep')),
    cell = (q.get('flowProbe') || '').split(',').map(Number);
  const p = { x: cell[0], z: cell[1] };
  return {
    step: Number.isInteger(step) && step >= 0 && step < steps.length ? step : 0,
    frame: frames.find(f => f === Number(q.get('flowFrame') || (q.get('mode') === 'samples' && q.get('sample')))) ?? 1049,
    threshold: Math.max(0, Math.min(35, parseInt(q.get('flowThreshold'), 10) || 0)),
    cut:
      q.has('flowCut') && Number.isFinite(Number(q.get('flowCut')))
        ? Math.max(0, Math.min(100, Number(q.get('flowCut'))))
        : 50,
    branch: isBranch(q.get('flowBranch')) ? q.get('flowBranch') : null,
    p: valid(p) ? p : crest,
    axis: q.get('flowAxis') === 'z' ? 'z' : 'x',
    layer: ['a', 'b'].includes(q.get('flowLayer')) ? q.get('flowLayer') : 'delta',
    input: ['a', 'b'].includes(q.get('flowInput')) ? q.get('flowInput') : 'results',
    metric: q.get('flowMetric') === 'profile' ? 'profile' : 'probe',
    screen: q.get('flowScreen') === '1',
    overlay: q.get('flowOverlay') !== '0',
  };
}
const css = flowStyle + '\n' + localStyle;
function Flow({ host }) {
  const lang = host.lang === 'zh' ? 'zh' : 'en',
    idx = lang === 'zh' ? 0 : 1,
    tr = (zh, en) => (idx ? en : zh),
    media = host.dataset.media;
  const [state, setState] = useState(fromUrl),
    [, refresh] = useState(0),
    [error, setError] = useState(false),
    [attempt, retry] = useState(0);
  const fields = cachedFrame(media, state.frame);
  const [smallScreen, setSmallScreen] = useState(() => matchMedia('(max-width: 959px)').matches);
  const [mapOpen, setMapOpen] = useState(false);
  const mapToggle = useRef(null);
  const casePane = useRef(null);
  useEffect(() => {
    const mediaQuery = matchMedia('(max-width: 959px)');
    const resize = () => setSmallScreen(mediaQuery.matches);
    mediaQuery.addEventListener('change', resize);
    return () => mediaQuery.removeEventListener('change', resize);
  }, []);
  const lastSave = useRef(null),
    hasChanged = useRef(false);
  useEffect(() => {
    let alive = true;
    setError(false);
    loadFrame(media, state.frame)
      .then(() => {
        if (alive) refresh((n) => n + 1);
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, [media, state.frame, attempt]);
  useEffect(() => {
    if (!hasChanged.current) return;
    const u = new URL(location.href);
    u.hash = 'ocean-flow';
    const pairs = {
      flowStep: String(state.step),
      flowFrame: String(state.frame),
      flowThreshold: state.threshold ? String(state.threshold) : null,
      flowCut: state.cut === 50 ? null : String(state.cut),
      flowBranch: state.branch,
      flowProbe: state.p.x + ',' + state.p.z,
      flowAxis: state.axis,
      flowLayer: state.layer,
      flowInput: state.input === 'results' ? null : state.input,
      flowMetric: state.metric === 'profile' ? 'profile' : null,
      flowScreen: state.screen ? '1' : null,
      flowOverlay: state.overlay ? null : '0',
    };
    Object.entries(pairs).forEach(([key, value]) => {
      if (value === null) u.searchParams.delete(key);
      else u.searchParams.set(key, value);
    });
    history.replaceState(history.state, '', u);
  }, [state]);
  const change = useCallback((values) => {
    hasChanged.current = true;
    setState((old) => ({ ...old, ...values }));
  }, []);
  const setFrame = useCallback((frame) => change({ frame }), [change]);
  const select = useCallback(
    (id) => {
      document.querySelector('#ocean-workflow video')?.pause();
      if (isBranch(id)) change({ branch: id, screen: false });
      else change({ step: Number(id), branch: null, screen: false });
    },
    [change]
  );
  const { step, branch, p, axis, layer, screen, overlay } = state,
    selected = branch || String(step),
    entry = steps[step],
    current = moduleByKey.get(branch || entry.module);
  const tool = 'https://alsc001.github.io/oceanscope-demo-v2/?lang=' + lang + '#' + current.hash;
  function chapter() {
    const v = document.querySelector('#ocean-workflow video');
    if (!v) return;
    const seek = () => {
      v.currentTime = entry.time;
      v.play().catch(() => {});
    };
    if (v.readyState >= 1) seek();
    else {
      v.addEventListener('loadedmetadata', seek, { once: true });
      v.load();
    }
    v.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  const instructions = [
    tr(
      '拖动时间轴或播放九个采样帧，再切换参考和重建，观察同一波峰怎样变化。',
      'Scrub or play the nine sampled frames. Flip between reference and reconstruction to follow the same crest.'
    ),
    tr(
      '拖动分隔线，让同一帧的两张水面在相同视角下交替显现。也可以切到并排视图。',
      'Drag the divider across the crest to reveal either surface from the same viewpoint, or compare the pair side by side.'
    ),
    tr(
      '切到高度差，调高阈值，只突出偏差较大的格点。点按地图可把这个位置带到下一步。',
      'Select the difference map and raise the threshold to isolate larger errors. Pick a cell to carry into the next step.'
    ),
    tr(
      '在水面上拖动亮线，或用滑杆选择剖线。切换 X 和 Z 方向，读出同一格点的两组高度。',
      'Drag the bright transect on the surface or position it with the slider. Switch between X and Z to read both heights at a cell.'
    ),
    tr(
      '拖动水面选剖线，再沿下方两条曲线移动以预览高度。点按固定测点，换帧后可比较同一位置。',
      'Choose a transect on the surface, then move along the curves to preview both heights. Click or tap to pin a sample and follow it across frames.'
    ),
    tr(
      '切换单点高度差和整条剖面的平均绝对误差。点选下方任一帧，比较同一位置的读数。',
      'Compare the signed error at the probe with the mean absolute error along the transect. Select a frame below to read the same location over time.'
    ),
    tr(
      '预览当前剖面的数据表、带测点的图和案例文件。下载 JSON 就能在下一步恢复这里的测量。',
      'Preview the transect table, probe image and case file. Download JSON to reopen this measurement in the next step.'
    ),
    tr(
      '打开刚才下载的 JSON，或恢复上次导出。对照恢复前后的帧号和坐标，再回到剖面继续观察。',
      'Open the JSON you downloaded or restore the last export. Compare the frame and coordinates before and after, then revisit the profile.'
    ),
  ];
  const common = { fields, state, change, tr };
  let content;
  if (branch)
    content = (
      <BranchLab key={branch} branch={branch} media={media} frame={state.frame} select={select} tr={tr} />
    );
  else if (!fields)
    content = (
      <p role="status">
        {error
          ? tr('高度数据载入失败。', 'Height data could not be loaded.')
          : tr('正在载入采样帧…', 'Loading sample frame…')}{' '}
        {error && <button onClick={() => retry((n) => n + 1)}>{tr('重试', 'Retry')}</button>}
      </p>
    );
  else if (step === 0)
    content = (
      <Surface {...common}>
        <Reading fields={fields} p={p} tr={tr} />
      </Surface>
    );
  else if (step === 1)
    content = (
      <>
        <div className="os-chips">
          {[
            [true, tr('拖动揭示', 'Wipe comparison')],
            [false, tr('并排', 'Side by side')],
          ].map(([value, label]) => (
            <button key={label} aria-pressed={overlay === value} onClick={() => change({ overlay: value })}>
              {label}
            </button>
          ))}
        </div>
        <Surface {...common} mode={overlay ? 'wipe' : 'pair'} />
      </>
    );
  else if (step === 2)
    content = (
      <HeightMap
        fields={fields}
        p={p}
        layer={layer}
        choose={(p) => change({ p })}
        setLayer={(layer) => change({ layer })}
        threshold={state.threshold}
        setThreshold={(threshold) => change({ threshold })}
        tr={tr}
      />
    );
  else if (step === 3 || step === 4)
    content = (
      <>
        <Axis axis={axis} onChange={(axis) => change({ axis })} tr={tr} />
        <Surface {...common} mode="probe" />
        <TransectRange {...common} />
        {step === 3 ? (
          <>
            <Reading fields={fields} p={p} tr={tr} />
            <div className="os-meterline">
              <span>
                F{state.frame} · (X, Z) = ({p.x}, {p.z})
              </span>
              <button data-crest onClick={() => change({ p: crest, frame: 1049 })}>
                {tr('定位录屏中的波峰', 'Locate the recorded crest')}
              </button>
            </div>
          </>
        ) : (
          <Profile fields={fields} p={p} axis={axis} choose={(p) => change({ p })} tr={tr} />
        )}
      </>
    );
  else if (step === 5) content = <Metrics {...common} media={media} />;
  else
    content = (
      <CaseFiles
        key={step}
        restore={step === 7}
        fields={fields}
        state={state}
        apply={change}
        tr={tr}
        lang={lang}
        lastSave={lastSave}
        media={media}
      />
    );
  return (
    <div className="os-flow">
      <style>{css}</style>
      <p className="os-intro">
        {tr(
          '同一时刻，模型把这处波峰重建得偏高还是偏低？选一帧对照模拟水面和重建水面，再沿剖面检查偏差有多大。',
          'Is the reconstructed crest too high or too low? Choose a frame, compare the simulated and reconstructed surfaces, then trace the error along a profile.'
        )}
      </p>
      <div className="os-workbench">
        <nav className="os-map-rail" aria-label={tr('流程地图', 'Workflow map')}>
          <button type="button" className="os-map-toggle" ref={mapToggle}
            aria-controls="os-map-content" aria-expanded={mapOpen} onClick={() => setMapOpen(!mapOpen)}>
            <strong>{tr('流程地图', 'Workflow map')}</strong>
            <span>{branch ? current.title[idx] : String(step).padStart(2, '0') + ' · ' + entry.name[idx]}</span>
            <span aria-hidden="true">{mapOpen ? '▴' : '▾'}</span>
          </button>
          <div id="os-map-content" hidden={smallScreen && !mapOpen}>
            {(!smallScreen || mapOpen) && <FlowMap lang={lang} selected={selected} onChoose={(id) => {
              select(id);
              if (smallScreen) setMapOpen(false);
              requestAnimationFrame(() => {
                const pane = casePane.current;
                if (!pane) return;
                if (smallScreen) pane.focus({ preventScroll: true });
                if (smallScreen || pane.getBoundingClientRect().top < parseFloat(getComputedStyle(pane).scrollMarginTop) - 2)
                  pane.scrollIntoView({ block: 'start' });
              });
            }} />}
          </div>
        </nav>
        <section ref={casePane} className="os-node-demo" aria-label={tr('当前节点演示', 'Selected node demo')} tabIndex={-1}>
          <div className="os-pane-heading">
            <h3>{tr('案例操作', 'Interactive case')}</h3>
            <span className="os-meta">
              {branch
                ? tr('工具分支', 'Workspace branch')
                : tr('步骤 ', 'Step ') + String(step).padStart(2, '0') + ' / 07'}
            </span>
          </div>
          <div className="os-stepbar">
            <button
              type="button"
              className="os-back-map"
              onClick={() => {
                setMapOpen(true);
                mapToggle.current.focus({ preventScroll: true });
                mapToggle.current.parentElement.scrollIntoView({ block: 'start' });
              }}
            >
              ↑ {tr('流程地图', 'Workflow map')}
            </button>
            <label>
              {tr('跳至', 'Jump to')}{' '}
              <select
                aria-label={tr('选择步骤或分支', 'Choose step or branch')}
                value={selected}
                onChange={(e) => select(e.target.value)}
              >
                <optgroup label={tr('测量流程', 'Measurement steps')}>
                  {steps.map((s, i) => (
                    <option key={i} value={i}>
                      {i} · {s.name[idx]}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={tr('工具分支', 'Workspace branches')}>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {moduleByKey.get(b.id).title[idx]}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <div>
              {branch ? (
                <button data-return onClick={() => select(String(step))}>
                  ← {tr('回到第 ' + step + ' 步', 'Return to step ' + step)}
                </button>
              ) : (
                <>
                  <button data-prev disabled={step === 0} onClick={() => select(String(step - 1))}>
                    ← {tr('上一步', 'Previous')}
                  </button>
                  <button data-next disabled={step === 7} onClick={() => select(String(step + 1))}>
                    {tr('下一步', 'Next')} →
                  </button>
                </>
              )}
            </div>
          </div>
          <article className="os-inspect" data-current={selected}>
            <aside>
              <h4 className="os-step-title">{branch ? current.title[idx] : entry.title[idx]}</h4>
              <p>{branch ? current.description[idx] : instructions[step]}</p>
              <a className="os-link" href={tool} target="_blank" rel="noopener">
                {current.title[idx]} ↗
              </a>
              {!branch && (
                <button className="os-text" onClick={chapter}>
                  {tr('看这段录屏', 'Watch this moment')} · {Math.floor(entry.time / 60)}:
                  {String(entry.time % 60).padStart(2, '0')}
                </button>
              )}
            </aside>
            <div className="os-view">
              <nav className="os-tabs" aria-label={tr('本步骤操作区', 'Step workspaces')}>
                <button
                  onClick={() => {
                    change({ screen: false });
                    host.querySelector('[data-case-panel]').focus({ preventScroll: true });
                    host.querySelector('[data-case-panel]').scrollIntoView({ block: 'start' });
                  }}
                >
                  {tr('案例操作', 'Try the case')} ↓
                </button>
                <button
                  onClick={() => {
                    change({ screen: true });
                    host.querySelector('[data-native-panel]').focus({ preventScroll: true });
                    host.querySelector('[data-native-panel]').scrollIntoView({ block: 'start' });
                  }}
                >
                  {tr('原工具实操', 'OceanScope workspace')} ↓
                </button>
              </nav>
              <div data-case-panel tabIndex={-1}>
                {!branch && step <= 5 && <Timeline key={step} frame={state.frame} onFrame={setFrame} tr={tr} />}
                {content}
              </div>
            </div>
          </article>
        </section>
        <NativePanel
          key={lang + ':' + (branch || (step === 0 ? 'results' : 'measurement'))}
          current={current}
          step={step}
          branch={branch}
          lang={lang}
          frame={state.frame}
          requested={screen}
          tr={tr}
        />
      </div>
    </div>
  );
}
export function mountFlow(host) {
  const root = createRoot(host);
  root.render(<Flow host={host} />);
  return () => root.unmount();
}
