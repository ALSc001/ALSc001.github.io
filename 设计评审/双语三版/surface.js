'use strict';

// Both scientific plates and the schematic use the same camera for a given view.
// Measured grids retain their common mask. The analytic sketch has no physical units.
window.drawSurface = (() => {
  const cache = new Map();
  function readFrame(index, layer) {
    const key = index + layer;
    if (cache.has(key)) return cache.get(key);
    const encoded = window.oceanSamples.frames[index][layer];
    const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    const source = new DataView(bytes.buffer);
    const data = Array.from({ length: bytes.length / 2 }, (_, i) => {
      const n = source.getInt16(i * 2, true);
      return n === -32768 ? NaN : n / 1000;
    });
    cache.set(key, data);
    return data;
  }

  window.oceanHeightGrid = readFrame;
  let sampleErrors;
  window.oceanFrameErrors = () => {
    if (sampleErrors) return sampleErrors;
    sampleErrors = window.oceanSamples.frames.map((frame, index) => {
      const reference = readFrame(index, 'heightA');
      const reconstructed = readFrame(index, 'heightB');
      let count = 0, sum = 0;
      for (let i = 0; i < reference.length; i++) {
        if (!Number.isFinite(reference[i]) || !Number.isFinite(reconstructed[i])) continue;
        sum += Math.abs(reference[i] - reconstructed[i]);
        count++;
      }
      return {frame: frame.id, count, mean: count ? sum / count : null};
    });
    return sampleErrors;
  };

  const wireColors=['#293d66','#34548b','#4369a9','#527fce','#6b97f0','#97b9ff','#bad1ff','#e3eeff'];
  function wave(x, z, phase) {
    const a = Math.sin(1.55*x + 1.45*z - phase + 1.08*Math.sin(1.25*z-.18*x));
    const b = Math.sin(1.92*x - 2.18*z + phase*.71 + .75*Math.cos(1.1*x));
    const c = Math.cos(3.28*x + 1.84*z - phase*.46 + .62*Math.sin(z));
    const d = Math.sin(4.48*x - 2.36*z + phase*.23);
    return .43*a + .30*b + .19*c + .08*d;
  }

  return function draw(canvas, options) {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const w = box.width, h = box.height, dpr = Math.min(devicePixelRatio, 1.75);
    if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const diagram = options.mode === 'diagram', measured = options.mode === 'measured';
    ctx.clearRect(0,0,w,h);
    if (!diagram) {
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#0f1724');sky.addColorStop(.52,'#131e31');sky.addColorStop(1,'#0a1221');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    }
    const sampleGrid=measured||options.profileGrid;
    const grid=options.grid;
    const nx=grid?grid.x.length:diagram?18:sampleGrid?window.oceanSamples.width:119;
    const nz=grid?grid.z.length:diagram?13:sampleGrid?window.oceanSamples.height:61;
    const data=grid?grid.values:measured?readFrame(options.index,options.layer):null;
    const points=[];
    const phase=options.phase||0;
    for(let j=0;j<nz;j++){
      const z=grid?grid.z[j]:j/(nz-1), depth=.5+.5*z;
      for(let i=0;i<nx;i++){
        const x=grid?grid.x[i]:i/(nx-1);
        const v=data?data[j*nx+i]:diagram?wave((x-.5)*3,(z-.25)*2.2,phase):(options.amplitude??1)*wave((x-.5)*13,(z-.25)*8.5,phase);
        if(!Number.isFinite(v)){points.push(null);continue;}
        if(diagram){
          points.push({x:w*(.13+.56*x+.23*(1-z)),y:h*(.47+.34*z-.20*x-v*.16),v});
        }else if(options.profileGrid){
          points.push({x:w*(.5+(x-.5)*(.88+.10*z)),y:h*(.25+.53*z*z+.01*x-v*.22*depth),v});
        }else if(options.fitGrid){
          points.push({x:w*(.50+(x-.5)*(.70+.19*z)+.032*(z-.5)),
            y:h*(.24+.56*z*z+.01*x-v*.32*depth),v});
        }else{
          points.push({x:w*(.50+(x-.5)*(1.12+.38*z)+.07*(z-.5)),
            y:h*(.33+.78*z*z+.025*x - v*(measured?.45:.23)*depth),v});
        }
      }
    }
    if(diagram){
      ctx.strokeStyle='#565960';ctx.lineWidth=1;ctx.beginPath();
      const baseX=w*.18,baseY=h*.79;
      for(const [x,y] of [[w*.93,baseY],[baseX,h*.12],[w*.08,h*.90]]){
        ctx.moveTo(baseX,baseY);ctx.lineTo(x,y);
        const a=Math.atan2(y-baseY,x-baseX);
        ctx.moveTo(x-7*Math.cos(a-.45),y-7*Math.sin(a-.45));ctx.lineTo(x,y);
        ctx.lineTo(x-7*Math.cos(a+.45),y-7*Math.sin(a+.45));
      }
      ctx.stroke();ctx.font='italic 15px Georgia';ctx.fillStyle='#262c37';
      ctx.fillText('h(x,y)',baseX+7,h*.15);ctx.fillText('x',w*.06,h*.94);ctx.fillText('y',w*.95,baseY+2);
    }
    for(let j=0;j<nz-1;j++){
      const row=points.slice(j*nx,(j+1)*nx), next=points.slice((j+1)*nx,(j+2)*nx);
      if(!diagram){
        // Draw each strip over more distant rows so near crests occlude the wireframe.
        const faces=Array.from({length:8},()=>new Path2D());
        for(let i=0;i<nx-1;i++){
          if(!row[i]||!row[i+1]||!next[i+1]||!next[i])continue;
          const light=Math.min(7,Math.max(0,Math.floor(2.4+4.7*row[i].v+(row[i].v-next[i].v)*2.1)));
          const face=faces[light];
          face.moveTo(row[i].x,row[i].y);face.lineTo(row[i+1].x,row[i+1].y);
          face.lineTo(next[i+1].x,next[i+1].y);face.lineTo(next[i].x,next[i].y);face.closePath();
        }
        faces.forEach((path,level)=>{ctx.fillStyle='hsl(221 64% '+(8+level*level*.62)+'%)';ctx.fill(path);});
      }
      // Group segments by light level to keep animated drawings inexpensive.
      const paths=Array.from({length:8},()=>new Path2D());
      for(let i=0;i<nx;i++){
        if(!row[i])continue;
        const p=row[i], shade=Math.min(7,Math.max(0,Math.floor(3.3+4.6*p.v)));
        const path=paths[shade];
        if(row[i+1]){path.moveTo(p.x,p.y);path.lineTo(row[i+1].x,row[i+1].y);}
        if(next[i]){path.moveTo(p.x,p.y);path.lineTo(next[i].x,next[i].y);}
      }
      paths.forEach((path,shade)=>{
        ctx.strokeStyle=diagram?'#2836df':wireColors[shade];
        ctx.lineWidth=diagram?.85:.56+shade*.065;ctx.stroke(path);
      });
    }
    if(options.fitGrid||options.profileGrid)return points;
  };
})();
