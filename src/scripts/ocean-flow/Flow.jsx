import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import flowStyle from '@xyflow/react/dist/style.css?inline';
import localStyle from './flow.css?inline';
import { modules, steps } from '../../data/oceanscope-guide';
import FlowMap, { branches } from './FlowMap';
import { PairInputs, HeightMap, Profile, Metrics, CaseFiles } from './Inspectors';
import { crest, valid, paired, loadFrame } from './measurement';
const moduleByKey = new Map(modules.map((m) => [m.key, m]));
const isBranch = (id) => branches.some((b) => b.id === id);
function fromUrl() {
  const q = new URL(location.href).searchParams;
  const step = Number(q.get('flowStep')),
    cell = (q.get('flowProbe') || '').split(',').map(Number);
  const p = { x: cell[0], z: cell[1] };
  return {
    step: Number.isInteger(step) && step >= 0 && step < steps.length ? step : 0,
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
    [fields, setFields] = useState(null),
    [error, setError] = useState(false),
    [attempt, retry] = useState(0);
  const lastSave = useRef(null),
    hasChanged = useRef(false);
  useEffect(() => {
    let alive = true;
    setError(false);
    loadFrame(media)
      .then((data) => {
        if (alive) {
          setFields(data);
          setState((s) => (paired(data, s.p) ? s : { ...s, p: crest }));
        }
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, [media, attempt]);
  useEffect(() => {
    if (!hasChanged.current) return;
    const u = new URL(location.href);
    u.hash = 'ocean-flow';
    const pairs = {
      flowStep: String(state.step),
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
  const select = useCallback(
    (id) => {
      if (isBranch(id)) change({ branch: id, screen: false });
      else change({ step: Number(id), branch: null, screen: false });
    },
    [change]
  );
  const { step, branch, p, axis, layer, screen, overlay } = state,
    selected = branch || String(step),
    entry = steps[step],
    current = moduleByKey.get(branch || entry.module);
  const shot = media + 'ui-' + lang + '-' + current.key + '.webp',
    tool = 'https://alsc001.github.io/oceanscope-demo-v2/?lang=' + lang + '#' + current.hash;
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
  function screenshot(image, title) {
    return (
      <a
        className="os-screenshot"
        target="_blank"
        rel="noopener"
        href={image}
        title={tr('放大截图', 'Enlarge screenshot')}
      >
        <img src={image} alt={title} />
      </a>
    );
  }
  let content;
  if (branch || screen) {
    content = screenshot(shot, current.title[idx]);
  } else if (step === 0) {
    content = (
      <PairInputs
        fields={fields}
        screen={screenshot(shot, current.title[idx])}
        choice={state.input}
        setChoice={(input) => change({ input })}
        tr={tr}
      />
    );
  } else if (step === 1) {
    content = (
      <>
        <div className="os-chips">
          {[
            [false, tr('并排', 'Side by side')],
            [true, tr('叠合', 'Overlay')],
          ].map(([flag, label]) => (
            <button key={label} aria-pressed={overlay === flag} onClick={() => change({ overlay: flag })}>
              {label}
            </button>
          ))}
        </div>
        {screenshot(media + (overlay ? 'overlay' : 'start') + '.webp', entry.title[idx])}
      </>
    );
  } else if (!fields) {
    content = (
      <p role="status">
        {error
          ? tr('高度数据载入失败。', 'Height data could not be loaded.')
          : tr('正在载入第 1049 帧…', 'Loading frame 1049…')}
        {error && <button onClick={() => retry((n) => n + 1)}>{tr('重试', 'Retry')}</button>}
      </p>
    );
  } else if (step === 2 || step === 3) {
    content = (
      <HeightMap
        fields={fields}
        p={p}
        layer={layer}
        choose={(p) => change({ p })}
        setLayer={(layer) => change({ layer })}
        tr={tr}
      />
    );
  } else if (step === 4) {
    content = <Profile fields={fields} p={p} axis={axis} onChange={(axis) => change({ axis })} tr={tr} />;
  } else if (step === 5) {
    content = (
      <Metrics
        fields={fields}
        p={p}
        axis={axis}
        scope={state.metric}
        setScope={(metric) => change({ metric })}
        tr={tr}
      />
    );
  } else {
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
      />
    );
  }
  return (
    <div className="os-flow">
      <style>{css}</style>
      <p className="os-intro">
        {tr(
          '在 Gentle 第 1049 帧上，从两张水面得到一次可复查的波峰测量。点选地图上的节点，或用「下一步」跟做。',
          'Follow Gentle frame 1049 from two surfaces to a reproducible crest measurement. Select a node on the map or follow the steps in order.'
        )}
      </p>
      <FlowMap lang={lang} selected={selected} onChoose={select} />
      <div className="os-stepbar">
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
          <div className="os-meta">
            {branch
              ? tr('工具分支', 'Workspace branch')
              : tr('步骤 ', 'Step ') + String(step).padStart(2, '0') + ' / 07'}
          </div>
          <h3>{branch ? current.title[idx] : entry.title[idx]}</h3>
          <p>{branch ? current.description[idx] : entry.action[idx]}</p>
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
          {!branch && step !== 0 && (
            <div className="os-tabs">
              <button aria-pressed={!screen} onClick={() => change({ screen: false })}>
                {tr('案例操作', 'Try the case')}
              </button>
              <button aria-pressed={screen} onClick={() => change({ screen: true })}>
                {tr('工具界面', 'Tool screen')}
              </button>
            </div>
          )}
          {content}
          {step === 0 && !branch && (
            <div className="os-pair">
              <span>Gentle GT</span>
              <span>Best_1027</span>
              <b>F1049</b>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
export function mountFlow(host) {
  const root = createRoot(host);
  root.render(<Flow host={host} />);
  return () => root.unmount();
}
