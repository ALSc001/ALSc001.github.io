import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  frames,
  nx,
  nz,
  paired,
  indexOf,
  makeRaster,
  world,
  centimetres,
  profile,
  loadFrame,
} from './measurement';
import { Range, Reading } from './Surface';
export function HeightMap({ fields, p, layer, choose, setLayer, threshold, setThreshold, tr }) {
  const canvas = useRef(null),
    [hint, setHint] = useState('');
  const raster = useMemo(() => makeRaster(fields, layer, threshold / 100), [fields, layer, threshold]);
  const counts = useMemo(() => {
    let all = 0,
      above = 0;
    for (let i = 0; i < fields[0].length; i++) {
      const d = fields[1][i] - fields[0][i];
      if (!Number.isFinite(d)) continue;
      all++;
      if (Math.abs(d) >= threshold / 100) above++;
    }
    return [above, all];
  }, [fields, threshold]);
  useEffect(() => {
    canvas.current.getContext('2d').drawImage(raster, 0, 0);
  }, [raster]);
  function select(q) {
    if (paired(fields, q)) {
      setHint('');
      choose(q);
    } else setHint(tr('该点缺少配对数据。', 'This cell has no paired data.'));
  }
  function pick(e) {
    const r = e.currentTarget.getBoundingClientRect();
    select({
      x: Math.floor(((e.clientX - r.left) * nx) / r.width),
      z: nz - 1 - Math.floor(((e.clientY - r.top) * nz) / r.height),
    });
  }
  return (
    <>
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
        role="group"
        tabIndex="0"
        aria-label={tr('选择地图上的测点', 'Select a map probe')}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pick(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e);
        }}
        onKeyDown={(e) => {
          const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (move) {
            e.preventDefault();
            select({ x: p.x + move[0], z: p.z + move[1] });
          }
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
      {layer === 'delta' && (
        <>
          <Range
            label={tr('突出显示 |B − A| ≥', 'Highlight |B − A| ≥')}
            value={threshold}
            max={35}
            change={setThreshold}
            display={threshold + ' cm'}
          />
          <p>
            {counts[0]} / {counts[1]} {tr('个配对格点达到阈值', 'paired cells meet the threshold')}
          </p>
        </>
      )}
      <Reading fields={fields} p={p} tr={tr} />
      <p role="status">{hint}</p>
    </>
  );
}
export function Axis({ axis, onChange, tr }) {
  return (
    <div className="os-chips">
      {['x', 'z'].map((a) => (
        <button key={a} aria-pressed={axis === a} onClick={() => onChange(a)}>
          {tr('沿 ', 'Along ') + a.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
export function Profile({ fields, p, axis, choose, tr }) {
  const [hover, setHover] = useState(null),
    line = profile(fields, p, axis),
    points = line.points.filter(Boolean);
  const low = Math.floor(Math.min(0, ...points.flatMap((v) => [v.a, v.b])) * 10) / 10,
    high = Math.ceil(Math.max(0.01, ...points.flatMap((v) => [v.a, v.b])) * 10) / 10;
  const sx = (k) => 53 + (k * 505) / (line.points.length - 1),
    sy = (v) => 155 - ((v - low) / (high - low)) * 124;
  const near = (k) =>
    points.reduce((best, n) => (!best || Math.abs(k - n.k) < Math.abs(k - best.k) ? n : best), null);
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
  const read = line.points[hover] || line.points[p[axis]],
    probe = read ? { ...p, [axis]: read.k } : p;
  function at(e) {
    const box = e.currentTarget.getBoundingClientRect();
    return near(((((e.clientX - box.left) / box.width) * 590 - 53) / 505) * (line.points.length - 1));
  }
  return (
    <>
      <svg
        className="os-profile os-profile-pick"
        viewBox="0 0 590 200"
        role="img"
        aria-label={tr('滑动预览剖面，点按固定测点', 'Preview the profile and tap to pin a probe')}
        onPointerMove={(e) => setHover(at(e)?.k ?? null)}
        onPointerLeave={() => setHover(null)}
        onPointerCancel={() => setHover(null)}
        onPointerUp={(e) => {
          const v = at(e);
          if (v) choose({ ...p, [axis]: v.k });
          setHover(null);
        }}
      >
        {[low, 0, high]
          .filter((v, i, l) => i === l.indexOf(v))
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
        <path d={curve('a')} stroke="#202a44" />
        <path d={curve('b')} stroke="#414fd2" strokeDasharray="5 3" />
        {read && (
          <>
            <line x1={sx(read.k)} x2={sx(read.k)} y1="26" y2="155" stroke="#555b77" strokeDasharray="3 4" />
            {['a', 'b'].map((k) => (
              <circle
                key={k}
                cx={sx(read.k)}
                cy={sy(read[k])}
                r="4"
                fill={k === 'a' ? '#202a44' : '#414fd2'}
              />
            ))}
          </>
        )}
      </svg>
      <div className="os-line-key">
        <span>{tr('参考 A · 实线', 'Reference A · solid')}</span>
        <span>{tr('重建 B · 虚线', 'Reconstruction B · dashed')}</span>
      </div>
      <Range
        label={tr('沿剖面固定测点', 'Pin a profile sample')}
        max={line.points.length - 1}
        value={p[axis]}
        display={world(axis, p[axis]).toFixed(2) + ' m'}
        change={(k) => {
          const v = near(k);
          if (v) {
            setHover(null);
            choose({ ...p, [axis]: v.k });
          }
        }}
      />
      <Reading fields={fields} p={probe} tr={tr} />
      <p>
        {tr('配对样本', 'Paired samples')} {line.count} · MAE {line.count ? centimetres(line.mae) : '—'}
      </p>
    </>
  );
}
export function Metrics({ fields, state, change, media, tr }) {
  const { p, axis, metric, frame } = state,
    [series, setSeries] = useState(null),
    [failed, setFailed] = useState(false),
    [retry, again] = useState(0);
  useEffect(() => {
    let alive = true;
    setFailed(false);
    Promise.all(frames.map((f) => loadFrame(media, f)))
      .then((list) => {
        if (alive) setSeries(list);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [media, retry]);
  function val(data) {
    if (metric === 'profile') return profile(data, p, axis).mae;
    return data[1][indexOf(p)] - data[0][indexOf(p)];
  }
  const values = series?.map(val) || [],
    max = Math.max(0.001, ...values.filter(Number.isFinite).map(Math.abs)),
    v = val(fields);
  return (
    <>
      <div className="os-chips">
        {[
          ['probe', tr('当前测点', 'Selected probe')],
          ['profile', tr('整条剖面', 'Full profile')],
        ].map(([key, l]) => (
          <button key={key} aria-pressed={metric === key} onClick={() => change({ metric: key })}>
            {l}
          </button>
        ))}
      </div>
      <div className="os-big">
        <small>
          {metric === 'probe'
            ? tr('带符号高度差 B − A', 'Signed height difference B − A')
            : tr('平均绝对误差', 'Mean absolute error')}
        </small>
        <strong>{Number.isFinite(v) ? centimetres(v, metric === 'probe') : '—'}</strong>
        <span>
          F{frame} ·{' '}
          {metric === 'probe'
            ? 'X ' + world('x', p.x).toFixed(2) + ' m · Z ' + world('z', p.z).toFixed(2) + ' m'
            : axis.toUpperCase() +
              ' · ' +
              profile(fields, p, axis).count +
              ' ' +
              tr('个配对样本', 'paired samples')}
        </span>
      </div>
      {series ? (
        <div className="os-history" aria-label={tr('各帧误差', 'Error by frame')}>
          {frames.map((f, i) => (
            <button
              key={f}
              aria-label={
                'F' +
                f +
                ' · ' +
                (Number.isFinite(values[i]) ? centimetres(values[i], metric === 'probe') : '—')
              }
              aria-pressed={f === frame}
              onClick={() => change({ frame: f })}
            >
              <span
                style={{
                  height: (Number.isFinite(values[i]) ? 3 + (Math.abs(values[i]) / max) * 53 : 0) + 'px',
                  background: values[i] < 0 ? '#3083a5' : undefined,
                }}
              />
              <small>{f}</small>
            </button>
          ))}
        </div>
      ) : failed ? (
        <button onClick={() => again((n) => n + 1)}>{tr('重试各帧读数', 'Retry frame readings')}</button>
      ) : (
        <p>{tr('载入其余采样帧…', 'Loading the other frames…')}</p>
      )}
    </>
  );
}
