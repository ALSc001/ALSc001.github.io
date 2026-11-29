export const nx = 224,
  nz = 128;
export const crest = { x: 171, z: 63 };
const spacing = 0.049999999148505836;
const origin = { x: -9.649999714323453, z: -2.550000047311187 };
export const world = (axis, index) => origin[axis] + index * spacing;
export const valid = (p) =>
  Number.isInteger(p?.x) && Number.isInteger(p?.z) && p.x >= 0 && p.x < nx && p.z >= 0 && p.z < nz;
export const indexOf = ({ x, z }) => z * nx + x;
export const paired = (fields, p) => valid(p) && fields.every((f) => Number.isFinite(f[indexOf(p)]));
export const centimetres = (metres, signed = false) =>
  (signed && metres > 0 ? '+' : '') + (metres * 100).toFixed(2) + ' cm';

export const frames = [1001, 1013, 1025, 1037, 1049, 1061, 1073, 1085, 1096];
const cache = new Map();
const loaded = new Map();
export const cachedFrame = (media, frame) => loaded.get(media + frame);
export function loadFrame(media, frame = 1049) {
  const base = media + frame;
  if (!cache.has(base)) {
    const pending = Promise.all(
      ['A', 'B'].map(async (key) => {
        const response = await fetch(base + '-height' + key + '.bin');
        if (!response.ok) throw new Error('Frame ' + response.status);
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength !== 8 * nx * nz) throw new Error('Incomplete height grid');
        return new Float64Array(buffer);
      })
    )
      .then((data) => {
        loaded.set(base, data);
        return data;
      })
      .catch((error) => {
        cache.delete(base);
        throw error;
      });
    cache.set(base, pending);
  }
  return cache.get(base);
}
export function profile(fields, p, axis) {
  const n = axis === 'x' ? nx : nz,
    points = [];
  let sum = 0,
    count = 0;
  for (let k = 0; k < n; k++) {
    const point = { ...p, [axis]: k };
    if (!paired(fields, point)) {
      points.push(null);
      continue;
    }
    const i = indexOf(point),
      a = fields[0][i],
      b = fields[1][i],
      delta = b - a;
    points.push({ k, coordinate: world(axis, k), a, b, delta });
    sum += Math.abs(delta);
    count++;
  }
  return { points, count, mae: sum / count };
}
export function makeRaster(fields, layer, threshold = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = nx;
  canvas.height = nz;
  const ctx = canvas.getContext('2d'),
    grid = ctx.createImageData(nx, nz);
  for (let i = 0; i < nx * nz; i++) {
    const a = fields[0][i],
      b = fields[1][i];
    let rgb = [241, 242, 241];
    if (Number.isFinite(a) && Number.isFinite(b)) {
      const delta = layer === 'delta',
        val = delta ? b - a : layer === 'a' ? a : b;
      const ratio = Math.min(1, Math.max(0, delta ? Math.abs(val) / 0.34 : (val + 0.24) / 0.71));
      const from = delta ? [249, 248, 245] : [21, 48, 108];
      const to = delta ? (val < 0 ? [41, 82, 165] : [190, 61, 43]) : [226, 244, 237];
      rgb = from.map((v, c) => Math.round(v + (to[c] - v) * ratio));
      if (delta && Math.abs(val) < threshold) rgb = [240, 241, 244];
    }
    // The grid is stored in increasing Z order. Screen Y increases downwards.
    const offset = 4 * ((nz - 1 - Math.floor(i / nx)) * nx + (i % nx));
    grid.data.set([...rgb, 255], offset);
  }
  ctx.putImageData(grid, 0, 0);
  return canvas;
}
export const stateFormat = 'oceanscope.portfolio-crest.v1';
export const savedKey = 'oceanscope:gentle-1049:export-v1';
function displaySettings(view = {}) {
  return {
    input: view.input === 'b' ? 'b' : 'a',
    cut: Number.isFinite(view.cut) ? Math.max(0, Math.min(100, view.cut)) : 50,
    overlay: view.overlay !== false,
    metric: view.metric === 'profile' ? 'profile' : 'probe',
    threshold: Number.isInteger(view.threshold) ? Math.max(0, Math.min(35, view.threshold)) : 0,
  };
}
export function snapshot(p, axis, layer, fields, frame = 1049, view) {
  const line = profile(fields, p, axis),
    i = indexOf(p);
  return {
    format: stateFormat,
    reference: 'Gentle GT',
    reconstruction: 'Best_1027',
    frame,
    grid: p,
    position_m: { x: world('x', p.x), z: world('z', p.z) },
    axis,
    layer,
    view: displaySettings(view),
    probe: {
      reference_m: fields[0][i],
      reconstruction_m: fields[1][i],
      signed_error_m: fields[1][i] - fields[0][i],
    },
    profile: { count: line.count, mean_absolute_error_m: line.mae },
  };
}
export function readSnapshot(data, fields) {
  if (
    data?.format !== stateFormat ||
    !frames.includes(data.frame) ||
    data.reference !== 'Gentle GT' ||
    data.reconstruction !== 'Best_1027' ||
    !paired(fields, data.grid) ||
    !['x', 'z'].includes(data.axis) ||
    !['a', 'b', 'delta'].includes(data.layer)
  )
    throw new Error('Unsupported case');
  return {
    frame: data.frame,
    p: { x: data.grid.x, z: data.grid.z },
    axis: data.axis,
    layer: data.layer,
    ...displaySettings(data.view || {}),
  };
}
export function csvReport(fields, p, axis, frame = 1049) {
  const line = profile(fields, p, axis),
    snap = snapshot(p, axis, 'delta', fields, frame);
  const header =
    'frame,axis,probe_ix,probe_iz,probe_error_m,profile_mae_m,profile_count,ix,iz,x_m,z_m,reference_m,reconstruction_m,signed_error_m';
  const rows = line.points.filter(Boolean).map((v) => {
    const cell = { ...p, [axis]: v.k };
    return [
      frame,
      axis,
      p.x,
      p.z,
      snap.probe.signed_error_m,
      line.mae,
      line.count,
      cell.x,
      cell.z,
      world('x', cell.x),
      world('z', cell.z),
      v.a,
      v.b,
      v.delta,
    ].join(',');
  });
  return [header, ...rows].join('\r\n') + '\r\n';
}
export function download(blob, name) {
  const href = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = href;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 30000);
}
export function pngReport(fields, p, axis, language, frame = 1049) {
  const zh = language === 'zh',
    info = snapshot(p, axis, 'delta', fields, frame),
    c = document.createElement('canvas');
  c.width = 1000;
  c.height = 750;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#171b28';
  ctx.font = '30px Georgia,serif';
  ctx.fillText('OceanScope  /  Gentle × Best_1027', 44, 47);
  ctx.font = '19px sans-serif';
  ctx.fillText(
    zh ? '第 ' + frame + ' 帧 · 高度差 B − A' : 'Frame ' + frame + ' · Signed height difference B − A',
    44,
    84
  );
  const unit = 4,
    left = 48,
    top = 108;
  ctx.drawImage(makeRaster(fields, 'delta'), left, top, nx * unit, nz * unit);
  const px = left + (p.x + 0.5) * unit,
    py = top + (nz - p.z - 0.5) * unit;
  ctx.beginPath();
  ctx.arc(px, py, 9, 0, Math.PI * 2);
  ctx.strokeStyle = '#172343';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillText(
    'X ' +
      info.position_m.x.toFixed(2) +
      ' m  /  Z ' +
      info.position_m.z.toFixed(2) +
      ' m     B − A  ' +
      centimetres(info.probe.signed_error_m, true),
    44,
    661
  );
  ctx.fillText(
    (zh ? '剖面方向 ' : 'Profile ') +
      axis.toUpperCase() +
      '    n = ' +
      info.profile.count +
      '    MAE  ' +
      centimetres(info.profile.mean_absolute_error_m),
    44,
    702
  );
  return new Promise((resolve, reject) =>
    c.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))), 'image/png')
  );
}
