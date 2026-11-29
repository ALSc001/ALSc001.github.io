import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  nx,
  nz,
  crest,
  indexOf,
  world,
  paired,
  makeRaster,
  centimetres,
  profile,
  snapshot,
  readSnapshot,
  csvReport,
  pngReport,
  download,
  savedKey,
} from './measurement';
export function PairInputs({ fields, screen, choice, setChoice, tr }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (canvas.current && fields && choice !== 'results')
      canvas.current.getContext('2d').drawImage(makeRaster(fields, choice), 0, 0);
  }, [fields, choice]);
  return (
    <>
      <div className="os-chips">
        {[
          ['results', tr('结果库', 'Results library')],
          ['a', 'A · Gentle GT'],
          ['b', 'B · Best_1027'],
        ].map(([id, label]) => (
          <button
            key={id}
            aria-pressed={choice === id}
            disabled={id !== 'results' && !fields}
            onClick={() => setChoice(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {choice === 'results' || !fields ? (
        screen
      ) : (
        <figure className="os-input-surface">
          <canvas ref={canvas} width={nx} height={nz} />
          <figcaption>
            {tr('第 1049 帧 · 原始高度图', 'Frame 1049 · Native height map')} ·{' '}
            {choice === 'a' ? 'Gentle GT' : 'Best_1027'} · −24 / +47 cm
          </figcaption>
        </figure>
      )}
    </>
  );
}
export function HeightMap({ fields, p, layer, choose, setLayer, tr }) {
  const canvas = useRef(null),
    [msg, setMsg] = useState('');
  const raster = useMemo(() => makeRaster(fields, layer), [fields, layer]);
  useEffect(() => {
    canvas.current.getContext('2d').drawImage(raster, 0, 0);
  }, [raster]);
  function select(point) {
    if (paired(fields, point)) {
      setMsg('');
      choose(point);
    } else
      setMsg(
        tr('该格点没有成对数据，请点选有颜色的区域。', 'No paired data at this cell. Select a colored area.')
      );
  }
  const i = indexOf(p);
  return (
    <div>
      <div className="os-chips">
        {[
          ['a', tr('参考高度', 'Reference')],
          ['b', tr('重建高度', 'Reconstruction')],
          ['delta', tr('高度差 B − A', 'Difference B − A')],
        ].map(([key, title]) => (
          <button key={key} aria-pressed={layer === key} onClick={() => setLayer(key)}>
            {title}
          </button>
        ))}
      </div>
      <div
        className="os-raster"
        tabIndex="0"
        role="group"
        aria-label={tr(
          '点击高度图或按方向键移动测点',
          'Select a cell on the height map or use the arrow keys'
        )}
        onKeyDown={(e) => {
          const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (move) {
            e.preventDefault();
            select({ x: p.x + move[0], z: p.z + move[1] });
          }
        }}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          select({
            x: Math.min(nx - 1, Math.floor(((e.clientX - box.left) * nx) / box.width)),
            z: nz - 1 - Math.min(nz - 1, Math.floor(((e.clientY - box.top) * nz) / box.height)),
          });
        }}
      >
        <canvas ref={canvas} width={nx} height={nz} />
        <span
          className="os-cross"
          style={{ left: ((p.x + 0.5) / nx) * 100 + '%', top: ((nz - p.z - 0.5) / nz) * 100 + '%' }}
        />
      </div>
      <div className="os-map-scale">
        <span>{layer === 'delta' ? '−34 cm' : '−24 cm'}</span>
        <i className={layer === 'delta' ? 'difference' : ''} />
        <span>{layer === 'delta' ? '+34 cm' : '+47 cm'}</span>
      </div>
      <div className="os-meterline">
        <span>
          X {world('x', p.x).toFixed(2)} m · Z {world('z', p.z).toFixed(2)} m
        </span>
        <strong>B − A {centimetres(fields[1][i] - fields[0][i], true)}</strong>
      </div>
      <button className="os-text" data-crest onClick={() => select(crest)}>
        {tr('定位录屏中的波峰', 'Locate the recorded crest')} ↗
      </button>
      <p className="os-status" role="status">
        {msg}
      </p>
    </div>
  );
}
export function Axis({ axis, onChange, tr }) {
  return (
    <div className="os-chips">
      {['x', 'z'].map((a) => (
        <button key={a} aria-pressed={a === axis} onClick={() => onChange(a)}>
          {tr('沿 ', 'Along ') + a.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
export function Profile({ fields, p, axis, onChange, tr }) {
  const line = profile(fields, p, axis),
    finite = line.points.filter(Boolean);
  const ymin = Math.min(0, ...finite.flatMap((v) => [v.a, v.b])),
    ymax = Math.max(0.01, ...finite.flatMap((v) => [v.a, v.b]));
  const lower = Math.floor(ymin * 10) / 10,
    upper = Math.ceil(ymax * 10) / 10;
  const sx = (k) => 53 + (k * 505) / (line.points.length - 1),
    sy = (v) => 155 - ((v - lower) / (upper - lower)) * 124;
  function curve(key) {
    let path = '',
      pen = false;
    for (const v of line.points) {
      if (!v) {
        pen = false;
        continue;
      }
      path += (pen ? 'L' : 'M') + sx(v.k).toFixed(2) + ' ' + sy(v[key]).toFixed(2) + ' ';
      pen = true;
    }
    return path;
  }
  const i = indexOf(p);
  return (
    <div>
      <Axis axis={axis} onChange={onChange} tr={tr} />
      <svg
        className="os-profile"
        viewBox="0 0 590 200"
        role="img"
        aria-label={tr('参考和重建高度剖面', 'Reference and reconstruction height profiles')}
      >
        {[lower, 0, upper]
          .filter((a, i, arr) => arr.indexOf(a) === i)
          .map((v) => (
            <g key={v}>
              <line x1="52" x2="559" y1={sy(v)} y2={sy(v)} stroke="#d8dce4" />
              <text x="44" y={sy(v) + 4} textAnchor="end">
                {Math.round(v * 100)}
              </text>
            </g>
          ))}
        <text x="11" y="19">
          cm
        </text>
        <text x="51" y="182">
          {world(axis, 0).toFixed(2)} m
        </text>
        <text x="558" y="182" textAnchor="end">
          {axis.toUpperCase()} · {world(axis, line.points.length - 1).toFixed(2)} m
        </text>
        <path d={curve('a')} stroke="#216f99" />
        <path d={curve('b')} stroke="#c57932" />
        <line x1={sx(p[axis])} x2={sx(p[axis])} y1="26" y2="155" stroke="#282d55" strokeDasharray="3 4" />
        {[0, 1].map((n) => (
          <circle key={n} cx={sx(p[axis])} cy={sy(fields[n][i])} r="3.5" fill={n ? '#c57932' : '#216f99'} />
        ))}
      </svg>
      <div className="os-key">
        <span>● {tr('参考 A', 'Reference A')}</span>
        <span>● {tr('重建 B', 'Reconstruction B')}</span>
      </div>
      <p>
        {tr('配对样本', 'Paired samples')} <b>{line.count}</b> · MAE <b>{centimetres(line.mae)}</b>
      </p>
    </div>
  );
}
export function Metrics({ fields, p, axis, scope, setScope, tr }) {
  const line = profile(fields, p, axis),
    i = indexOf(p);
  return (
    <div>
      <div className="os-chips">
        {[
          ['probe', tr('当前测点', 'Selected probe')],
          ['profile', tr('整条剖面', 'Full profile')],
        ].map(([key, label]) => (
          <button key={key} aria-pressed={scope === key} onClick={() => setScope(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="os-big">
        <small>
          {scope === 'probe'
            ? tr('带符号高度差 B − A', 'Signed height difference B − A')
            : tr('平均绝对误差', 'Mean absolute error')}
        </small>
        <strong>
          {centimetres(scope === 'probe' ? fields[1][i] - fields[0][i] : line.mae, scope === 'probe')}
        </strong>
        <span>
          {scope === 'probe'
            ? 'X ' + world('x', p.x).toFixed(2) + ' m · Z ' + world('z', p.z).toFixed(2) + ' m'
            : axis.toUpperCase() + ' · ' + line.count + ' ' + tr('个配对样本', 'paired samples')}
        </span>
      </div>
    </div>
  );
}
export function CaseFiles({ restore, fields, state, apply, tr, lang, lastSave }) {
  const input = useRef(null),
    [msg, setMsg] = useState('');
  const { p, axis, layer } = state;
  async function write(kind) {
    const data = snapshot(p, axis, layer, fields);
    try {
      const blob =
        kind === 'png'
          ? await pngReport(fields, p, axis, lang)
          : new Blob([kind === 'json' ? JSON.stringify(data, null, 2) : csvReport(fields, p, axis)], {
              type: kind === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
            });
      download(blob, 'OceanScope-F1049-' + p.x + '-' + p.z + '.' + kind);
      lastSave.current = data;
      try {
        localStorage.setItem(savedKey, JSON.stringify(data));
      } catch {}
      setMsg(tr('已导出 ', 'Exported ') + kind.toUpperCase() + ' · (' + p.x + ', ' + p.z + ')');
    } catch {
      setMsg(tr('导出失败，请重试。', 'Export failed. Please try again.'));
    }
  }
  function recover(data) {
    const next = readSnapshot(data, fields);
    apply(next);
    setMsg(
      tr('已恢复第 1049 帧', 'Restored frame 1049') +
        ' · X ' +
        world('x', next.p.x).toFixed(2) +
        ' m · Z ' +
        world('z', next.p.z).toFixed(2) +
        ' m · ' +
        next.axis.toUpperCase()
    );
  }
  async function fileChanged(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw Error();
      recover(JSON.parse(await file.text()));
    } catch {
      setMsg(
        tr('请选择第 6 步导出的 F1049 案例 JSON。', 'Choose a frame 1049 case JSON exported in step 6.')
      );
    }
  }
  return (
    <div className="os-files">
      <div className="os-meterline">
        <strong>Gentle · F1049</strong>
        <span>
          X {world('x', p.x).toFixed(2)} m · Z {world('z', p.z).toFixed(2)} m
        </span>
      </div>
      <p>
        {restore
          ? tr(
              '载入本流程保存的案例，恢复测点、剖面方向和高度图层。',
              'Load a case saved by this walkthrough to restore the probe, profile direction and height layer.'
            )
          : tr(
              'CSV 收录所选剖面的每对高度样本，PNG 标出测点，JSON 保存本流程的测量位置与视图。',
              'CSV contains each paired profile sample, PNG marks the probe, and JSON saves the measurement and view for this walkthrough.'
            )}
      </p>
      <div className="os-chips">
        {restore ? (
          <>
            <button
              onClick={() => {
                try {
                  const data = lastSave.current || JSON.parse(localStorage.getItem(savedKey));
                  if (!data) {
                    setMsg(
                      tr(
                        '先在第 6 步导出一次，或选择已有的 JSON。',
                        'Export in step 6 first, or select a saved JSON file.'
                      )
                    );
                    return;
                  }
                  recover(data);
                } catch {
                  setMsg(
                    tr(
                      '未能读取已存案例，请选择 JSON 文件。',
                      'Could not read the saved case. Choose the JSON file.'
                    )
                  );
                }
              }}
            >
              {tr('恢复上次导出', 'Restore last export')}
            </button>
            <button onClick={() => input.current.click()}>{tr('打开 JSON 文件', 'Open JSON file')}</button>
            <input ref={input} type="file" accept=".json,application/json" hidden onChange={fileChanged} />
          </>
        ) : (
          ['csv', 'json', 'png'].map((kind) => (
            <button key={kind} data-export={kind} onClick={() => write(kind)}>
              {tr('下载 ', 'Download ') + kind.toUpperCase()} ↓
            </button>
          ))
        )}
      </div>
      <p className="os-status" role="status">
        {msg}
      </p>
    </div>
  );
}
