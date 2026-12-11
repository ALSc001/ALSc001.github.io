// The six poses and their shot-one timing are in seconds and degrees.
// All positions are local to the wire strip, including the two perches below it.
export const duration = 6.15;
export const liftAt = 2.02;
const touchdown = 5.58;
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
  {offset:-1.62, line:0, scale:.91, pan:53,
    yaw:[[0,53],[.28,53],[.72,28],[1.43,28],[1.7,43],[4.4,43],[5.11,57]],
    tilt:[[0,-3],[1.51,-3],[1.76,8],[2.05,0],[4.2,0],[5.09,-8]]},
  {offset:-.69, line:0, scale:.66, pan:-37,
    yaw:[[0,-37],[1.1,-37],[1.52,-55],[3.2,-55],[3.91,14],[5.6,14],[6.1,-12]],
    tilt:[[0,8],[.36,14],[.85,3],[2.95,3],[3.82,10],[4.3,6]]},
  {offset:.24, line:0, scale:1.07, pan:26,
    yaw:[[0,26],[.52,26],[1.43,60],[4.05,60],[4.76,38]],
    tilt:[[0,0],[.94,-11],[1.58,-5],[3.19,-5],[3.62,12],[4.1,6],[5.5,6],[6.01,2]]},
  {offset:1.38, line:0, scale:.76, pan:50,
    yaw:[[0,50],[1.85,50],[2.13,28],[2.52,28],[3.24,52],[5.2,52],[5.74,61]],
    tilt:[[0,14],[1.88,14],[2.36,-8],[2.9,2],[4.65,12],[5.12,9]]},
  {offset:-.42, line:1, scale:.82, pan:-34,
    yaw:[[0,-34],[.38,-34],[.87,-17],[2,-17],[2.75,23],[3.57,49],[5.98,38]],
    tilt:[[0,-6],[.9,5],[1.67,0],[2.56,-9],[3.98,3],[5,14],[5.38,8],[5.84,12]]}
];
function wirePosition(view,bird){
  return (view.mobile ? .736 : .751) + bird.offset * view.far / view.width;
}
// Each projected span has a different amount of slack and shares a vanishing direction.
const spans=[
  {start:.172,end:.404,sag:.071,diameter:1.54,ink:'#45464a'},
  {start:.418,end:.57,sag:.077,diameter:2.08,ink:'#303135'},
  {start:.47,end:.59,sag:.08,diameter:1.26,ink:'#57585a'},
  {start:.795,end:.406,sag:.032,diameter:.94,ink:'#919397'}
];
function wireY(view,line,u,time){
  const {gap,width}=view;
  const span=spans[line];
  const depth=gap*span.sag;
  const k=4*depth/width;
  const arc=(Math.cosh(k)-Math.cosh(k*(2*u-1)))/(Math.cosh(k)-1);
  let y=gap*mix(span.start,span.end,u)+depth*arc;
  for(const bird of flock){
    if(bird.line!==line)continue;
    const pivot=wirePosition(view,bird);
    // A point load slightly changes the slope on each side of the foot.
    const load=Math.min(u/pivot,(1-u)/(1-pivot));
    const release=Math.max(0,time-liftAt);
    const weight=bird===flock[0]?Math.exp(-release*4.6)*Math.cos(release*13):1;
    y+=gap*.0055*bird.scale*load*weight;
  }
  return y;
}
export function paintWires(canvas,view,t,still){
  const {width,gap}=view;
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
      ctx.lineTo(u*width,wireY(view,line,u,t)-radius*(1.1-.22*u));
    }
    for(let i=220;i>=0;i--){
      const u=i/220;
      ctx.lineTo(u*width,wireY(view,line,u,t)+radius*(1.1-.22*u));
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
      const y=wireY(view,2,x,t)+1.3*unit+gap*slack[j]*4*u*(1-u);
      ctx.lineTo(x*width,y);
    }
  }
  ctx.stroke();
  for(const u of ties.slice(1,-1)){
    const slope=(wireY(view,2,u+.002,t)-wireY(view,2,u-.002,t))/(width*.004);
    ctx.save();
    ctx.translate(u*width,wireY(view,2,u,t));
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
    const contact = i === 0 ? 1 - smooth(t, liftAt, liftAt + .32) : 1;
    if (!contact) return;
    const {x,y,size,roll} = perched(view,i,t);
    ctx.save();
    ctx.translate(x,y);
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
export function perched(view,index,elapsed){
  const {width,far}=view;
  const bird=flock[index];
  const u=wirePosition(view,bird);
  const slope=(wireY(view,bird.line,u+.002,elapsed)-wireY(view,bird.line,u-.002,elapsed))/(width*.004);
  const yaw=sequence(bird.yaw,elapsed);
  const pitch=sequence(bird.tilt,elapsed);
  return {
    x:u*width,y:wireY(view,bird.line,u,elapsed),base:bird.pan*.43,
    size:far*bird.scale,yaw,pitch,roll:-Math.atan(slope),
    air:0,open:0,phase:0,shadow:0
  };
}
export function flyToVFX(view,t){
  const start=perched(view,0,t);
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
    open:smooth(t,1.61,2.39)*(1-smooth(t,5.03,5.86)),
    air,phase,shadow:smooth(t,5.16,touchdown)
  };
}
export function flyToApple(view,top,distance,range,flightTime){
  const {h,width,vfxX,vfxY,adX,adY,adSize,ledgeSize,mobile}=view;
  const p=distance/range;
  const lift=clamp(h*.195,86,184);
  const launch=smooth(distance,0,lift);
  const left=range-distance;
  const settle=1-smooth(left,0,Math.min(255,h*.27));
  const air=launch*(1-settle);
  const phase=flightTime/.74;
  const wave=Math.sin(phase*Math.PI*2);
  const arc=Math.sin(Math.PI*p);
  // On a desktop the demo reel image is on the left, with links on the right.
  const across=smooth(p, .025, mobile ? .94 : .61);
  const x=mix(vfxX,adX,across)+width*(mobile?-.045:.025)*Math.sin(2*Math.PI*p)*arc;
  const size=mix(ledgeSize,adSize,smooth(p,.12,.96));
  const cruiseY=-top+h*(.54+.048*Math.sin(2*Math.PI*p)) + size*.027*wave;
  const away=vfxY-ledgeSize*.38*Math.sin(Math.PI*launch);
  let y=mix(away,cruiseY,smooth(distance,12,Math.min(h*.45,range*.18)));
  const arrival=adY;
  y=mix(y,arrival-size*.34*(1-settle),1-smooth(left,0,Math.min(h*.43,range*.24)));
  return {
    x,y,size,air,phase,base:flock[0].pan*.43,
    yaw:sequence([[0,-20],[.11,-35],[.34,-47],[.56,-33],[.74,-41],[.9,-34],[1,-26]],p),
    pitch:sequence([[0,2],[.05,-8],[.23,9],[.58,3],[.82,11],[.94,-6],[.989,9],[1,0]],p),
    roll:rad(air*(Math.sin(5.2*p+.6)*7+wave*1.3)),
    open:smooth(distance,1,lift*.69)*smooth(left,0,Math.min(h*.2,190)),
    shadow:Math.max(1-smooth(distance,3,lift*.41),1-smooth(left,0,90))
  };
}
