import React, { useState, useEffect, useRef } from 'react';
import {
  frames,
  snapshot,
  savedKey,
  paired,
  readSnapshot,
  loadFrame,
  csvReport,
  pngReport,
  download,
  world,
  crest,
} from './measurement';
const formats = ['csv', 'png', 'json'];
function StoredCase({ item, tr }) {
  return (
    <dl className="os-record">
      {[
        [tr('采样帧', 'Sample frame'), 'F' + item.frame],
        ['X / Z', world('x', item.p.x).toFixed(2) + ' / ' + world('z', item.p.z).toFixed(2) + ' m'],
        [tr('剖面', 'Profile'), item.axis.toUpperCase()],
        [tr('图层', 'Layer'), { a: 'A', b: 'B', delta: 'B − A' }[item.layer]],
      ].map(([label, v]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
export function CaseFiles({ restore, fields, state, apply, tr, lang, lastSave, media }) {
  const { frame, p, axis, layer } = state,
    file = useRef(null),
    ticket = useRef(0);
  const [format, setFormat] = useState('csv'),
    [msg, setMsg] = useState(''),
    [preview, setPreview] = useState(''),
    [before, setBefore] = useState(null);
  const ok = paired(fields, p),
    info = ok ? snapshot(p, axis, layer, fields, frame, state) : null;
  useEffect(
    () => () => {
      ticket.current++;
    },
    []
  );
  useEffect(() => {
    if (!ok || format !== 'png' || restore) return;
    let alive = true,
      url;
    pngReport(fields, p, axis, lang, frame)
      .then((blob) => {
        if (alive) {
          url = URL.createObjectURL(blob);
          setPreview(url);
        }
      })
      .catch(() => {
        if (alive) setMsg(tr('图片预览载入失败。', 'Could not load the image preview.'));
      });
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ok, format, restore, fields, p, axis, lang, frame]);
  async function exportCase(kind) {
    if (!ok) return;
    try {
      let blob;
      if (kind === 'png') blob = await pngReport(fields, p, axis, lang, frame);
      else
        blob = new Blob(
          [kind === 'csv' ? csvReport(fields, p, axis, frame) : JSON.stringify(info, null, 2)],
          { type: kind === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' }
        );
      download(blob, 'OceanScope-F' + frame + '-' + p.x + '-' + p.z + '.' + kind);
      setFormat(kind);
      lastSave.current = info;
      try {
        localStorage.setItem(savedKey, JSON.stringify(info));
      } catch {}
      setMsg(tr('已导出', 'Exported') + ' ' + kind.toUpperCase() + ' · F' + frame);
    } catch {
      setMsg(tr('导出失败，请重试。', 'Export failed. Please try again.'));
    }
  }
  async function recover(source) {
    const id = ++ticket.current;
    try {
      let data = source;
      if (source === 'last') {
        data = lastSave.current || JSON.parse(localStorage.getItem(savedKey));
        if (!data) {
          setMsg(
            tr('先在导出节点保存一次，或选择案例文件。', 'Export a case first, or select its JSON file.')
          );
          return;
        }
      }
      if (source instanceof File) {
        if (source.size > 1024 * 1024) throw Error();
        data = JSON.parse(await source.text());
      }
      if (source === 'example') data = snapshot(crest, 'x', 'delta', await loadFrame(media, 1049), 1049);
      if (!frames.includes(data?.frame)) throw Error();
      const restored = readSnapshot(data, await loadFrame(media, data.frame));
      if (id !== ticket.current) return;
      setBefore({
        frame,
        p,
        axis,
        layer,
        input: state.input,
        cut: state.cut,
        overlay: state.overlay,
        metric: state.metric,
        threshold: state.threshold,
      });
      apply(restored);
      setMsg(
        tr('已恢复', 'Restored') +
          ' F' +
          restored.frame +
          ' · X ' +
          world('x', restored.p.x).toFixed(2) +
          ' m · Z ' +
          world('z', restored.p.z).toFixed(2) +
          ' m'
      );
    } catch {
      if (id === ticket.current)
        setMsg(tr('请选择本流程导出的案例 JSON。', 'Choose a case JSON exported by this walkthrough.'));
    }
  }
  if (restore)
    return (
      <div className="os-files">
        <div className="os-compare-record">
          {before && (
            <div>
              <small>{tr('恢复前', 'Before restore')}</small>
              <StoredCase item={before} tr={tr} />
            </div>
          )}
          <div>
            <small>{tr('当前案例', 'Current case')}</small>
            <StoredCase item={state} tr={tr} />
          </div>
        </div>
        <div className="os-chips">
          <button onClick={() => recover('last')}>{tr('恢复上次导出', 'Restore last export')}</button>
          <button onClick={() => file.current.click()}>{tr('打开 JSON 文件', 'Open JSON file')}</button>
          <button onClick={() => recover('example')}>{tr('试恢复录屏测点', 'Try the recorded probe')}</button>
          {before && (
            <button
              onClick={() => {
                apply(before);
                setBefore(null);
                setMsg(tr('已回到恢复前的案例。', 'Returned to the previous case.'));
              }}
            >
              {tr('回到恢复前', 'Undo restore')}
            </button>
          )}
        </div>
        <input
          ref={file}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) recover(f);
          }}
        />
        <p role="status">{msg}</p>
      </div>
    );
  if (!ok)
    return (
      <p>
        {tr(
          '这个测点在当前帧缺少配对高度。请在测点节点选择有数据的位置。',
          'This cell has no paired heights on the current frame. Choose a valid probe before exporting.'
        )}
      </p>
    );
  const csv =
    format === 'csv'
      ? csvReport(fields, p, axis, frame)
          .trim()
          .split('\r\n')
          .slice(1, 5)
          .map((r) => r.split(','))
      : null;
  return (
    <div className="os-files">
      <div className="os-chips">
        {formats.map((k) => (
          <button key={k} aria-pressed={format === k} onClick={() => setFormat(k)}>
            {k.toUpperCase()} {tr('预览', 'preview')}
          </button>
        ))}
      </div>
      {format === 'csv' ? (
        <>
          <p>
            {tr('剖面前 4 行', 'First 4 profile rows')} · F{frame} · {info.profile.count} {tr('行', 'rows')}
          </p>
          <table>
            <thead>
              <tr>
                {['X (m)', 'Z (m)', 'A (cm)', 'B (cm)', 'B − A (cm)'].map((v) => (
                  <th key={v}>{v}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {csv.map((row, i) => (
                <tr key={i}>
                  {row.slice(9, 14).map((v, j) => (
                    <td key={j}>{(Number(v) * (j > 1 ? 100 : 1)).toFixed(2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : format === 'png' ? (
        <img
          className="os-report-png"
          src={preview || undefined}
          alt={tr('将导出的测点报告', 'Probe report for download')}
        />
      ) : (
        <pre>{JSON.stringify(info, null, 2)}</pre>
      )}
      <div className="os-chips">
        {formats.map((k) => (
          <button key={k} data-export={k} onClick={() => exportCase(k)}>
            {tr('下载 ', 'Download ') + k.toUpperCase()} ↓
          </button>
        ))}
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}
