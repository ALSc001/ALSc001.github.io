import React, { useEffect, useRef, useState } from 'react';
import { frames, nx, nz, paired, indexOf, world, centimetres } from './measurement';

export function Range({ label, value, min = 0, max, change, display, step = 1 }) {
  return (
    <label className="os-range">
      <span>{label}</span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(Number(e.target.value))}
      />
      <output>{display ?? value}</output>
    </label>
  );
}
export function Timeline({ frame, onFrame, tr }) {
  const [playing, play] = useState(false),
    index = frames.indexOf(frame);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => onFrame(frames[(index + 1) % frames.length]), 650);
    return () => clearTimeout(t);
  }, [playing, index, onFrame]);
  return (
    <div className="os-time">
      <button
        type="button"
        aria-pressed={playing}
        aria-label={
          playing
            ? tr('暂停采样回放', 'Pause sampled replay')
            : tr('播放 9 个采样帧', 'Play nine sampled frames')
        }
        onClick={() => play(!playing)}
      >
        {playing ? '❚❚' : '▶'}
      </button>
      <Range
        label={tr('采样帧', 'Sample frame')}
        value={index}
        max={8}
        display={'F' + frame + ' · ' + (index + 1) + '/9'}
        change={(i) => {
          play(false);
          onFrame(frames[i]);
        }}
      />
    </div>
  );
}
function indices(length, selected) {
  const result = new Set([selected, length - 1]);
  for (let i = 0; i < length; i += 3) result.add(i);
  return [...result].sort((a, b) => a - b);
}
function Mesh({
  fields,
  layer,
  p,
  axis,
  mark,
  onPick,
  style,
  schematic,
  phase = 0,
  amplitude = 1,
  ratioLabel,
}) {
  const canvas = useRef(null),
    picking = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    function draw() {
      if (!el.clientWidth || !window.drawSurface) return;
      if (schematic) {
        window.drawSurface(el, { mode: 'wave', phase, amplitude });
        return;
      }
      const xs = indices(nx, p.x),
        zs = indices(nz, p.z),
        source = fields[layer === 'b' ? 1 : 0];
      const grid = {
        x: xs.map((x) => x / (nx - 1)),
        z: zs.map((z) => z / (nz - 1)),
        values: zs.flatMap((z) => xs.map((x) => source[indexOf({ x, z })])),
      };
      const points = window.drawSurface(el, { mode: 'measured', fitGrid: true, grid });
      if (!points) return;
      picking.current = { xs, zs, points };
      if (!mark) return;
      const ctx = el.getContext('2d');
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#adf0ff';
      ctx.beginPath();
      let pen = false;
      const xi = xs.indexOf(p.x),
        zi = zs.indexOf(p.z);
      const line =
        axis === 'x'
          ? xs.map((_, i) => points[zi * xs.length + i])
          : zs.map((_, i) => points[i * xs.length + xi]);
      for (const point of line) {
        if (!point) {
          pen = false;
          continue;
        }
        if (pen) ctx.lineTo(point.x, point.y);
        else ctx.moveTo(point.x, point.y);
        pen = true;
      }
      ctx.stroke();
      const point = points[zi * xs.length + xi];
      if (point) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();
        ctx.strokeStyle = '#3543bf';
        ctx.stroke();
      }
    }
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fields, layer, p, axis, mark, schematic, phase, amplitude]);
  function pick(e) {
    if (!onPick || !picking.current) return;
    const { xs, zs, points } = picking.current,
      box = e.currentTarget.getBoundingClientRect();
    let min = Infinity,
      nearest;
    for (let i = 0; i < points.length; i++) {
      const q = points[i];
      if (!q) continue;
      const pt = { x: xs[i % xs.length], z: zs[Math.floor(i / xs.length)] };
      if (!paired(fields, pt)) continue;
      const d = (e.clientX - box.left - q.x) ** 2 + (e.clientY - box.top - q.y) ** 2;
      if (d < min) {
        min = d;
        nearest = pt;
      }
    }
    if (nearest) onPick(nearest);
  }
  return (
    <canvas
      ref={canvas}
      aria-label={ratioLabel}
      className={'os-mesh' + (onPick ? ' can-pick' : '')}
      style={style}
      onPointerDown={
        onPick
          ? (e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              pick(e);
            }
          : undefined
      }
      onPointerMove={
        onPick
          ? (e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e);
            }
          : undefined
      }
    />
  );
}
export function Reading({ fields, p, tr }) {
  const i = indexOf(p);
  return (
    <div className="os-triple">
      {[
        [tr('参考 A', 'Reference A'), fields[0][i]],
        [tr('重建 B', 'Reconstruction B'), fields[1][i]],
        [tr('高度差 B − A', 'Difference B − A'), fields[1][i] - fields[0][i]],
      ].map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{Number.isFinite(v) ? centimetres(v, true) : '—'}</strong>
        </div>
      ))}
    </div>
  );
}
export function Surface({ fields, state, change, tr, mode = 'sample', children }) {
  const { p, axis, frame, input, cut } = state;
  const isWipe = mode === 'wipe';
  const isProbe = mode === 'probe';
  const layer = input === 'b' ? 'b' : 'a';
  function move(e) {
    const b = e.currentTarget.getBoundingClientRect();
    change({ cut: Math.max(0, Math.min(100, Math.round(((e.clientX - b.left) * 100) / b.width))) });
  }
  if (mode === 'pair')
    return (
      <div className="os-side">
        {[
          ['a', 'Gentle GT'],
          ['b', 'Best_1027'],
        ].map(([key, label]) => (
          <div className="os-stage" key={key}>
            <Mesh fields={fields} layer={key} p={p} axis={axis} ratioLabel={label} />
            <div className="os-stage-label">{label}</div>
            <div className="os-stage-frame">F{frame}</div>
          </div>
        ))}
      </div>
    );
  return (
    <div className="os-surface">
      <div className="os-stage">
        <Mesh
          fields={fields}
          layer={isWipe ? 'b' : layer}
          p={p}
          axis={axis}
          mark={!isWipe}
          onPick={isProbe ? (p) => change({ p }) : null}
          ratioLabel={tr('实测水面线框', 'Measured surface wireframe')}
        />
        {isWipe && (
          <>
            <Mesh
              fields={fields}
              layer="a"
              p={p}
              axis={axis}
              style={{ clipPath: 'inset(0 ' + (100 - cut) + '% 0 0)' }}
            />
            <div className="os-divider" style={{ left: cut + '%' }}>
              <b>↔</b>
            </div>
            <div
              className="os-dragplane"
              aria-hidden="true"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                move(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
              }}
            />
          </>
        )}
        <div className="os-stage-label">
          {isWipe
            ? tr('参考 A ｜ 重建 B', 'Reference A ｜ Reconstruction B')
            : layer === 'a'
              ? tr('参考水面', 'Reference surface')
              : tr('重建水面', 'Reconstructed surface')}
        </div>
        <div className="os-stage-frame">F{frame}</div>
      </div>
      {isWipe ? (
        <Range
          label={tr('对比位置', 'Reveal position')}
          max={100}
          value={cut}
          change={(cut) => change({ cut })}
          display={cut + '%'}
        />
      ) : (
        <div className="os-chips">
          {[
            ['a', tr('参考水面', 'Reference surface')],
            ['b', tr('重建水面', 'Reconstructed surface')],
          ].map(([key, label]) => (
            <button key={key} aria-pressed={key === layer} onClick={() => change({ input: key })}>
              {label}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}
export function TransectRange({ fields, state, change, tr }) {
  const { axis, p } = state,
    along = axis === 'x',
    fixed = along ? 'z' : 'x';
  return (
    <Range
      label={along ? tr('剖线行 Z', 'Transect row Z') : tr('剖线列 X', 'Transect column X')}
      max={(along ? nz : nx) - 1}
      value={p[fixed]}
      display={world(fixed, p[fixed]).toFixed(2) + ' m'}
      change={(k) => {
        const dest = { ...p, [fixed]: k };
        for (let d = 0; d < (along ? nx : nz); d++) {
          for (const sign of [1, -1]) {
            const cell = { ...dest, [axis]: p[axis] + sign * d };
            if (paired(fields, cell)) {
              change({ p: cell });
              return;
            }
          }
        }
      }}
    />
  );
}
export function WaveSketch({ tr }) {
  const [amp, setAmp] = useState(1),
    [phase, setPhase] = useState(1.2),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setPhase((v) => (v + 0.09) % (Math.PI * 2)), 80);
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <>
      <div className="os-stage">
        <Mesh schematic amplitude={amp} phase={phase} />
        <div className="os-stage-label">{tr('示意海面 · 无量纲', 'Schematic surface · unitless')}</div>
      </div>
      <Range
        label={tr('波幅', 'Amplitude')}
        min={0.2}
        max={1.6}
        step={0.05}
        value={amp}
        change={setAmp}
        display={amp.toFixed(2) + '×'}
      />
      <Range
        label={tr('相位', 'Phase')}
        max={6.28}
        step={0.01}
        value={phase}
        change={(v) => {
          setPlaying(false);
          setPhase(v);
        }}
        display={phase.toFixed(2) + ' rad'}
      />
      <button aria-pressed={playing} onClick={() => setPlaying(!playing)}>
        {playing ? tr('暂停波形', 'Pause wave') : tr('播放波形', 'Play wave')}
      </button>
    </>
  );
}
