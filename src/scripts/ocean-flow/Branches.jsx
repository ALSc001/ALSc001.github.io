import React, { useState, useEffect, useRef } from 'react';
import { Range, WaveSketch } from './Surface';
const reference = ['gentle_gt.1001.vdb', 'gentle_gt.1049.vdb', 'gentle_gt.1096.vdb'];
const prediction = ['best1027.1001.vdb', 'best1027.1096.vdb'];
function ImportPairs({ tr }) {
  const [sets, setSets] = useState([reference, prediction]);
  const files = sets.map((list) => {
    const map = new Map();
    for (const name of list) {
      const m = name.match(/(\d+)(?=\D*\.vdb$)/i);
      if (m) {
        const f = Number(m[1]);
        map.set(f, (map.get(f) || 0) + 1);
      }
    }
    return map;
  });
  const ids = [...new Set(files.flatMap((m) => [...m.keys()]))].sort((a, b) => a - b);
  const matched = ids.filter((id) => files.every((m) => m.get(id) === 1)).length;
  return (
    <div className="os-local-pairs">
      <p>
        {tr(
          '先用示例核对文件名中的帧号，也可以选择自己电脑上的两组 VDB。此处只读取文件名。',
          'Check the frame numbers in the example or choose two local VDB sequences. This preview reads filenames only.'
        )}
      </p>
      <div className="os-file-columns">
        {[tr('参考 A', 'Reference A'), tr('重建 B', 'Reconstruction B')].map((label, i) => (
          <label key={label}>
            {label}
            <input
              aria-label={label + ' VDB'}
              type="file"
              multiple
              accept=".vdb"
              onChange={(e) => {
                const list = [...e.target.files].map((file) => file.name);
                e.target.value = '';
                if (list.length) setSets((s) => s.map((old, j) => (j === i ? list : old)));
              }}
            />
            <small>
              {sets[i].slice(0, 2).join(' · ')}
              {sets[i].length > 2 ? ' …' : ''}
            </small>
          </label>
        ))}
      </div>
      <strong>
        {tr('已配对', 'Paired')} {matched} / {ids.length}
      </strong>
      <div className="os-pair-table">
        <table>
          <thead>
            <tr>
              <th>{tr('帧', 'Frame')}</th>
              <th>A</th>
              <th>B</th>
              <th>{tr('检查结果', 'Pair check')}</th>
            </tr>
          </thead>
          <tbody>
            {ids.map((id) => (
              <tr key={id}>
                <td>{id}</td>
                {files.map((m, i) => (
                  <td key={i}>{m.get(id) || '—'}</td>
                ))}
                <td>
                  {files.some((m) => m.get(id) > 1)
                    ? tr('帧号重复', 'Duplicate frame')
                    : files.every((m) => m.has(id))
                      ? tr('已配对', 'Matched')
                      : tr('缺少另一组', 'Missing counterpart')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sets.some((s, i) => s.length > [...files[i].values()].reduce((a, b) => a + b, 0)) && (
        <p>{tr('有文件未识别出帧号。', 'Some filenames have no readable frame number.')}</p>
      )}
      <div className="os-chips">
        <button onClick={() => setSets([reference, [...prediction, 'best1027.1049.vdb']])}>
          {tr('试配完整示例', 'Try the complete example')}
        </button>
        <button onClick={() => setSets([reference, prediction])}>
          {tr('试配缺帧示例', 'Try the missing-frame example')}
        </button>
      </div>
    </div>
  );
}
function Slice({ tr, media, frame }) {
  const ids = [1001, 1049, 1096];
  const [f, setF] = useState(() =>
      ids.reduce((best, n) => (Math.abs(n - frame) < Math.abs(best - frame) ? n : best), 1049)
    ),
    [plane, setPlane] = useState('xz'),
    [pos, setPos] = useState(15),
    [field, setField] = useState('delta'),
    [volume, setVolume] = useState(null),
    [err, setErr] = useState(false),
    [attempt, retry] = useState(0);
  const canvas = useRef(null),
    count = plane === 'yz' ? 56 : 32;
  useEffect(() => {
    const ac = new AbortController();
    setVolume(null);
    setErr(false);
    fetch(media + f + '-sdf-sample.bin', { signal: ac.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const a = new Int16Array(await r.arrayBuffer());
        if (a.length !== 56 * 32 * 32 * 2) throw Error();
        return a;
      })
      .then((a) => {
        if (!ac.signal.aborted) setVolume(a);
      })
      .catch(() => {
        if (!ac.signal.aborted) setErr(true);
      });
    return () => ac.abort();
  }, [f, media, attempt]);
  useEffect(() => {
    if (!volume || !canvas.current) return;
    const c = canvas.current,
      w = plane === 'yz' ? 32 : 56,
      h = 32;
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d'),
      im = ctx.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const x = plane === 'yz' ? pos : i,
          y = plane === 'xz' ? pos : h - j - 1,
          z = plane === 'xz' ? h - j - 1 : plane === 'yz' ? i : pos;
        const idx = (z * 32 + y) * 56 + x,
          a = volume[idx],
          b = volume[idx + 56 * 32 * 32],
          offset = (j * w + i) * 4;
        const good =
          field === 'a' ? a !== -32768 : field === 'b' ? b !== -32768 : a !== -32768 && b !== -32768;
        const value = field === 'a' ? a : field === 'b' ? b : b - a,
          mag = Math.min(1, Math.abs(value) / 250),
          target = value < 0 ? [56, 104, 181] : [208, 102, 57];
        im.data.set(
          good ? [...target.map((v) => Math.round(247 + (v - 247) * mag)), 255] : [211, 214, 221, 255],
          offset
        );
      }
    ctx.putImageData(im, 0, 0);
  }, [volume, plane, pos, field]);
  return (
    <>
      <div className="os-chips">
        {ids.map((n) => (
          <button key={n} aria-pressed={n === f} onClick={() => setF(n)}>
            F{n}
          </button>
        ))}
      </div>
      <div className="os-slice">
        {volume ? (
          <canvas ref={canvas} aria-label={tr('有符号距离场切片', 'Signed distance field slice')} />
        ) : (
          <p role="status">
            {err ? tr('切片载入失败', 'Slice unavailable') : tr('正在载入切片…', 'Loading slices…')}
            {err && <button onClick={() => retry((n) => n + 1)}>{tr('重试', 'Retry')}</button>}
          </p>
        )}
      </div>
      <div className="os-chips">
        {['xy', 'xz', 'yz'].map((k) => (
          <button
            key={k}
            aria-pressed={k === plane}
            onClick={() => {
              setPos(15);
              setPlane(k);
            }}
          >
            {k.toUpperCase()}
          </button>
        ))}
        {[
          ['a', tr('参考', 'Reference')],
          ['b', tr('重建', 'Reconstruction')],
          ['delta', 'B − A'],
        ].map(([k, name]) => (
          <button key={k} aria-pressed={field === k} onClick={() => setField(k)}>
            {name}
          </button>
        ))}
      </div>
      <Range
        label={tr('切片位置', 'Slice position')}
        value={pos}
        max={count - 1}
        display={pos + 1 + ' / ' + count}
        change={setPos}
      />
      <p className="os-caption">
        {tr(
          '原始 SDF 体数据抽样 · 蓝为负、橙为正；灰色格点无有效值。色标在 ±25 cm 饱和。',
          'Sampled SDF volume · Blue is negative, orange positive, gray marks missing values. Color saturates at ±25 cm.'
        )}
      </p>
    </>
  );
}
function Guide({ tr, select }) {
  const [topic, setTopic] = useState(0);
  const topics = [
    [
      tr('哪里偏高？', 'Where is the surface too high?'),
      tr(
        '在差值图拖动阈值。红色区域的重建水面高于参考。',
        'Move the error threshold on the difference map. Red marks reconstruction above the reference.'
      ),
      2,
    ],
    [
      tr('波峰错在哪一段？', 'Where do the crests diverge?'),
      tr(
        '拖动水面上的亮线，再沿两条曲线移动，比较同一格的高度。',
        'Drag the illuminated transect, then move along both curves to compare one cell.'
      ),
      4,
    ],
    [
      tr('怎样复查？', 'How do I reproduce a reading?'),
      tr(
        '先导出当前帧和测点的 JSON，再到恢复节点重新打开。',
        'Export the frame and probe as JSON, then reopen it in Restore.'
      ),
      6,
    ],
  ];
  return (
    <>
      <div className="os-chips">
        {topics.map(([name], i) => (
          <button key={name} aria-pressed={topic === i} onClick={() => setTopic(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="os-guide-answer">
        <p>{topics[topic][1]}</p>
        <button onClick={() => select(String(topics[topic][2]))}>
          {tr('去第 ', 'Try step ') + topics[topic][2] + tr(' 步', '')} →
        </button>
      </div>
    </>
  );
}
export function BranchLab({ branch, ...props }) {
  switch (branch) {
    case 'experiments':
      return <ImportPairs {...props} />;
    case 'waves':
      return <WaveSketch {...props} />;
    case 'slice':
      return <Slice {...props} />;
    case 'guide':
      return <Guide {...props} />;
  }
}
