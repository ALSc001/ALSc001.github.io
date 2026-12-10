// Run against the site's Astro dev server. Rebuild whenever the film is recut
// or the action timeline changes. These settings match the 24 fps film master.
import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2] || 'http://127.0.0.1:4321';
const browser=await chromium.launch({channel:process.env.PORTFOLIO_BROWSER_CHANNEL||undefined});
try {
  const page=await browser.newPage({viewport:{width:480,height:480}});
  await page.route(base+'/__tan685_bake',r=>r.fulfill({contentType:'text/html',body:'<style>*{margin:0}canvas{width:480px;height:480px}</style><div id="stage"><canvas></canvas></div>'}));
  await page.goto(base+'/__tan685_bake');
  const data=await page.evaluate(async()=>{
    const {mountRobot}=await import('/src/scripts/home-robot/stage.js');
    const host=document.querySelector('#stage');
    let stage;
    await new Promise((onReady,onError)=>{stage=mountRobot(host,{glb:'/robots/tan685.glb',onReady,onError})});
    const a=host._anim, frames=Math.round(a.period*24),dt=a.period/frames, stride=6, poses=[],leadPoses=[];
    // Keep timeline boundaries exact. Rounding the start of "greet" can move
    // it past the comparison on frame zero and delay the raised arm by a frame.
    const save=()=>a.moviePose().map((x,i)=>i>=13?Number(x.toFixed(7)):x);
    const samples=new Map([0,1,13,162,350,650,740].map(i=>[i,null]));
    a.manual(true);a.startLoop(1);
    for(let i=0;i<frames;i++){
      a.renderAt(1+i*dt,dt);
      if(i>=frames-24 && (i-frames)%stride===0)leadPoses.push(save());
    }
    for(let i=0;i<frames;i++){
      a.renderAt(1+a.period+i*dt,dt);
      if(i%stride===0)poses.push(save());
      if(samples.has(i))samples.set(i,save());
    }
    for(const [i,expected] of samples){
      const first=Math.floor((i-24)/stride)*stride;
      a.resumeMoviePose(first<0?leadPoses[(first+24)/stride]:poses[first/stride],0,dt);
      for(let j=first+1;j<=i;j++)a.renderAt(1+a.period+j*dt,dt);
      const actual=a.moviePose();
      if(actual.some((v,k)=>typeof v==='number'?Math.abs(v-expected[k])>1e-4:v!==expected[k]))
        throw Error('Restored motion differs from the master on frame '+i);
    }
    stage.dispose();
    return {fps:24,frames,first:580,dt,stride,leadPoses,poses};
  });
  await writeFile(new URL('../src/scripts/home-robot/movie-poses.json',import.meta.url),JSON.stringify(data)+'\n');
  console.log(data.frames,'frames;',data.poses.length,'pose checkpoints');
}finally{await browser.close()}
