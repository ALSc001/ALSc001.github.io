// The six poses and their shot-one timing are in seconds and degrees.
// All positions are local to the wire strip, including the two perches below it.
export const duration = 6.15;
export const liftAt = 2.02;
const touchdown = 5.58;
export const foldedAt = 5.86;
const mix = (a, b, t) => a + (b-a)*t;
const rad = degrees => degrees*Math.PI/180;
export const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
function smooth(value, start, end) {
  const t = clamp((value-start)/(end-start), 0, 1);
  return t*t*(3-2*t);
}
export const flock = [
  // Horizontal gaps measured in camera heights keep the birds together on wide screens.
  {offset:.84, line:1, scale:.99, pan:42,
    yaw:[[0,42],[.84,42],[1.22,23],[1.78,43],[2.1,48]],
    tilt:[[0,4],[.7,4],[1.44,15],[1.89,8],[2.15,1]]},
  {offset:-1.62, line:0, scale:.91, pan:53, period:10.7,
    looks:[[.4,-32,9,1.25],[5.8,7,14,.24],[6.65,3,10,.18]],
    yaw:[[0,53],[.28,53],[.72,28],[1.43,28],[1.7,43],[4.4,43],[5.11,57]],
    tilt:[[0,-3],[1.51,-3],[1.76,8],[2.05,0],[4.2,0],[5.09,-8]]},
  {offset:-.69, line:0, scale:.66, pan:-37, period:8.9,
    looks:[[1.68,-37,-12,.72],[4.8,42,5,1.65]],
    yaw:[[0,-37],[1.1,-37],[1.52,-55],[3.2,-55],[3.91,14],[5.6,14],[6.1,-12]],
    tilt:[[0,8],[.36,14],[.85,3],[2.95,3],[3.82,10],[4.3,6]]},
  {offset:.24, line:0, scale:1.07, pan:26, period:12.3,
    looks:[[2.92,-45,13,1.7],[7.5,21,-9,.82],[9.48,-7,10,.32]],
    yaw:[[0,26],[.52,26],[1.43,60],[4.05,60],[4.76,38]],
    tilt:[[0,0],[.94,-11],[1.58,-5],[3.19,-5],[3.62,12],[4.1,6],[5.5,6],[6.01,2]]},
  {offset:1.38, line:0, scale:.76, pan:50, period:9.8,
    looks:[[.12,-17,-11,.48],[3.6,-36,7,.84],[7.94,6,-14,.45]],
    hops:[[1.04,.35,.39,.32],[1.62,.3,.26,-.32]],
    yaw:[[0,50],[1.85,50],[2.13,28],[2.52,28],[3.24,52],[5.2,52],[5.74,61]],
    tilt:[[0,14],[1.88,14],[2.36,-8],[2.9,2],[4.65,12],[5.12,9]]},
  {offset:-.42, line:1, scale:.82, pan:-34, period:11.6,
    looks:[[.24,-23,6,1.4],[4.02,11,-17,.4],[7.18,-48,-7,1.55]],
    hops:[[6.88,.34,.26,.32],[9.35,.3,.21,-.32]],
    yaw:[[0,-34],[.38,-34],[.87,-17],[2,-17],[2.75,23],[3.57,49],[5.98,38]],
    tilt:[[0,-6],[.9,5],[1.67,0],[2.56,-9],[3.98,3],[5,14],[5.38,8],[5.84,12]]}
];
// Each projected span has a different amount of slack and shares a vanishing direction.
const spans=[
  {start:.172,end:.404,sag:.071,diameter:1.54,ink:'#45464a'},
  {start:.418,end:.57,sag:.077,diameter:2.08,ink:'#303135'},
  {start:.47,end:.59,sag:.08,diameter:1.26,ink:'#57585a'},
  {start:.795,end:.406,sag:.032,diameter:.94,ink:'#919397'}
];
// Each hop is [takeoff, airtime, height, sideways travel] in seconds and body heights.
// Use the same shifting point loads for the cable, the feet and their shadows.
export function wireSupports(view, elapsed, activity = elapsed) {
  const {width, wireWidth = width, inset = 0} = view;
  return flock.map((bird, i) => {
    let x = width * (view.mobile ? .736 : .751) + bird.offset * view.far;
    let load = 1, contact = 1, lift = 0, lean = 0;
    if (i === 0) {
      const release = Math.max(0, elapsed - liftAt);
      load = release < 1.6 ? Math.exp(-release * 4.6) * Math.cos(release * 13) : 0;
      contact = 1 - smooth(release, 0, .32);
    } else if (bird.hops) {
      const beat = activity % bird.period;
      for (const [at, flight, height, step] of bird.hops) {
        const t = beat - at, p = clamp(t / flight, 0, 1);
        const arc = 4 * p * (1 - p);
        const crouch = smooth(t, -.16, -.04) * (1 - smooth(t, -.04, .04));
        const landed = t - flight;
        const bounce = landed < 0 || landed > .48 ? 0 : Math.sin(landed * 28) * Math.exp(-landed * 9);
        x += step * bird.scale * view.far * p;
        lift += height * arc;
        lean += Math.sign(step) * (crouch * 5 + arc * 9 - bounce * 6);
        contact *= 1 - smooth(arc, 0, .55);
        load += .6 * crouch - smooth(arc, 0, .65) + .95 * bounce;
      }
    }
    return { x, u: (inset + x) / wireWidth, load, contact, lift, lean };
  });
}
function wireY(view,line,u,supports){
  const {gap,wireWidth:width=view.width}=view;
  const span=spans[line];
  const depth=gap*span.sag;
  const k=4*depth/width;
  const arc=(Math.cosh(k)-Math.cosh(k*(2*u-1)))/(Math.cosh(k)-1);
  let y=gap*mix(span.start,span.end,u)+depth*arc;
  for(let i=0;i<flock.length;i++){
    const bird=flock[i];
    if(bird.line!==line)continue;
    const {u:pivot,load:weight}=supports[i];
    // A point load slightly changes the slope on each side of the foot.
    const load=Math.min(u/pivot,(1-u)/(1-pivot));
    y+=gap*.0055*bird.scale*load*weight;
  }
  return y;
}
export function paintWires(canvas,view,supports,still){
  const {wireWidth:width=view.width,gap}=view;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(canvas.width/width,0,0,canvas.height/gap,0,0);
  ctx.clearRect(0,0,width,gap);
  // Fine cable behind the pair, then the nearer conductors.
  for(const line of [3,0,2,1]){
    const span=spans[line];
    const radius=span.diameter*clamp(width/1270,.71,1.25)*.5;
    ctx.beginPath();
    for(let i=0;i<=220;i++){
      const u=i/220;
      ctx.lineTo(u*width,wireY(view,line,u,supports)-radius*(1.1-.22*u));
    }
    for(let i=220;i>=0;i--){
      const u=i/220;
      ctx.lineTo(u*width,wireY(view,line,u,supports)+radius*(1.1-.22*u));
    }
    ctx.closePath();
    ctx.fillStyle=span.ink;
    ctx.fill();
  }
  // A smaller cable is secured to the bottom messenger at irregular intervals.
  const ties=[-.09,.095,.227,.424,.588,.857,1.045];
  const slack=[.021,.048,.028,.017,.039,.026];
  const unit=clamp(width/1200,.62,1.15);
  ctx.strokeStyle='#44454a';
  ctx.lineWidth=1.08*unit;
  ctx.beginPath();
  for(let j=0;j<slack.length;j++){
    for(let i=0;i<=55;i++){
      const u=i/55, x=mix(ties[j],ties[j+1],u);
      const y=wireY(view,2,x,supports)+1.3*unit+gap*slack[j]*4*u*(1-u);
      ctx.lineTo(x*width,y);
    }
  }
  ctx.stroke();
  for(const u of ties.slice(1,-1)){
    const slope=(wireY(view,2,u+.002,supports)-wireY(view,2,u-.002,supports))/(width*.004);
    ctx.save();
    ctx.translate(u*width,wireY(view,2,u,supports));
    ctx.rotate(Math.atan(slope));
    ctx.scale(unit,unit);
    ctx.fillStyle='#393a3d';
    ctx.fillRect(-2,-1.7,4,5.1);
    ctx.fillStyle='#77797a';
    ctx.fillRect(-.75,-1.7,.78,4.5);
    ctx.restore();
  }
  // The cable only catches a narrow contact shadow. Release it with the foot.
  flock.forEach((bird,i) => {
    const { contact, u } = supports[i];
    if (!contact) return;
    const {size,roll} = perched(view,i,0,supports);
    ctx.save();
    ctx.translate(u*width,wireY(view,bird.line,u,supports));
    ctx.rotate(-roll);
    ctx.save();
    ctx.scale(size * .39, Math.max(1.6, size * .082));
    const shade = ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0, '#12141a99');
    shade.addColorStop(1, '#12141a00');
    ctx.globalAlpha = contact;
    ctx.fillStyle = shade;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    if (still) {
      const scale=size/84;
      ctx.drawImage(still,120*i,0,120,120,-60*scale,-103*scale,120*scale,120*scale);
    }
    ctx.restore();
  });
}
function sequence(keys,t){
  for(let i=1;i<keys.length;i++){
    const a=keys[i-1],b=keys[i];
    if(t<=b[0])return mix(a[1],b[1],smooth(t,a[0],b[0]));
  }
  return keys.at(-1)[1];
}
export function perched(view,index,elapsed,supports=wireSupports(view,elapsed)){
  const {wireWidth:width=view.width,far}=view;
  const bird=flock[index];
  const { x, u, lift, lean } = supports[index];
  const slope=(wireY(view,bird.line,u+.002,supports)-wireY(view,bird.line,u-.002,supports))/(width*.004);
  let yaw=sequence(bird.yaw,elapsed);
  let pitch=sequence(bird.tilt,elapsed);
  // After the opening shot, stagger glances and nods on independent clocks.
  if (bird.looks && elapsed > duration) {
    const beat = (elapsed - duration) % bird.period;
    for (const [at, pan, tilt, hold] of bird.looks) {
      const t = beat - at;
      yaw += pan * smooth(t, 0, .28) * (1 - smooth(t, hold + .28, hold + .75));
      pitch += tilt * smooth(t, .06, .32) * (1 - smooth(t, hold + .32, hold + .64));
    }
  }
  const size=far*bird.scale;
  return {
    x,y:wireY(view,bird.line,u,supports)-lift*size,base:bird.pan*.43,
    size,yaw,pitch:pitch+Math.abs(lean)*.7,roll:-Math.atan(slope)-rad(lean),
    air:lift*.45,open:0,phase:0,shadow:0
  };
}
export function flyToVFX(view,t,supports){
  const start=perched(view,0,t,supports);
  const {vfxX,vfxY,ledgeSize}=view;
  const release=smooth(t,liftAt,2.8);
  const direction=vfxX<start.x?-1:1;
  const travel=.21*smooth(t,liftAt,3.12)+.79*smooth(t,liftAt,touchdown);
  const descent=smooth(t,4.89,touchdown);
  const air=release*(1-descent);
  const phase=Math.max(0,t-2.39)/.76;
  const beat=Math.sin(phase*2*Math.PI);
  const size=mix(start.size,ledgeSize,smooth(t,2.3,touchdown));
  const lift=start.size*.085*release*(1-smooth(t,2.84,4.89));
  const glide=smooth(t,2.38,touchdown);
  const y=mix(start.y,vfxY,glide)-lift+size*.016*beat*air;
  const delta=Math.max(0,t-touchdown);
  const settle=Math.sin(delta*15)*Math.exp(-delta*7);
  return {
    x:mix(start.x,vfxX,travel),y,size,base:start.base,
    yaw:sequence([[liftAt,start.yaw],[2.74,54*direction],[3.76,42*direction],[4.83,30*direction],[5.42,18*direction],[5.64,15*direction],[duration,-20]],t),
    pitch:sequence([[liftAt,start.pitch],[2.75,-5],[3.81,7],[4.88,11],[5.42,0],[5.73,7],[duration,2]],t)+settle*3,
    roll:start.roll*(1-release)+rad(air*(-3.2*direction*Math.sin(travel*Math.PI)+beat*.7)-settle),
    open:smooth(t,1.61,2.39)*(1-smooth(t,5.03,foldedAt)),
    air,phase,shadow:smooth(t,5.16,touchdown)
  };
}
// The imported clip holds its closed pose for the first eight frames.
// Start at the hinge movement, even for a single small trackpad scroll.
export function wingSpread(seconds) {
  if (seconds <= 0) return 0;
  const t = clamp(seconds / .42, 0, 1);
  return (8 + 15 * (1 - (1 - t) ** 2)) / 23;
}
export function flyToApple(view,top,distance,range,flightTime){
  const {h,width,vfxX,vfxY,adX,adY,adSize,ledgeSize,mobile}=view;
  const p=distance/range;
  const lift=clamp(h*.195,86,184);
  // Plant the foot during the first part of the spread. A large jump past
  // the divider still catches up with the page, including direct links.
  const skip=smooth(distance, lift, Math.max(lift+1,h*.46));
  const ready=mix(smooth(flightTime,.26,.63),1,skip);
  const launch=smooth(distance,24,lift)*ready;
  const left=range-distance;
  const settle=1-smooth(left,0,Math.min(255,h*.27));
  const air=launch*(1-settle);
  const phase=distance <= 24 ? 0 : Math.max(0,flightTime-.42)/.74;
  const wave=Math.sin(phase*Math.PI*2);
  const arc=Math.sin(Math.PI*p);
  // On a desktop the demo reel image is on the left, with links on the right.
  const across=smooth(p, .025, mobile ? .94 : .61);
  const travel=mix(vfxX,adX,across)+width*(mobile?-.045:.025)*Math.sin(2*Math.PI*p)*arc;
  const x=mix(vfxX,travel,ready*smooth(distance,24,64));
  const size=mix(ledgeSize,adSize,smooth(p,.12,.96));
  const cruiseY=-top+h*(.54+.048*Math.sin(2*Math.PI*p)) + size*.027*wave;
  const away=vfxY-ledgeSize*.38*Math.sin(Math.PI*launch);
  let y=mix(away,cruiseY,ready*smooth(distance,24,Math.min(h*.45,range*.18)));
  const arrival=adY;
  y=mix(y,arrival-size*.34*(1-settle),1-smooth(left,0,Math.min(h*.43,range*.24)));
  return {
    x,y,size,air,phase,base:flock[0].pan*.43,
    yaw:sequence([[0,-20],[.11,-35],[.34,-47],[.56,-33],[.74,-41],[.9,-34],[1,-26]],p),
    pitch:sequence([[0,2],[.05,-8],[.23,9],[.58,3],[.82,11],[.94,-6],[.989,9],[1,0]],p),
    roll:rad(air*(Math.sin(5.2*p+.6)*7+wave*1.3)),
    open:distance > 0 ? mix(wingSpread(flightTime),1,skip)*smooth(left,0,Math.min(h*.2,190)) : 0,
    shadow:Math.max(1-ready*smooth(distance,24,lift*.53),1-smooth(left,0,90))
  };
}
