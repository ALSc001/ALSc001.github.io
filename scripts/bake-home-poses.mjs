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
    const save=()=>a.moviePose().map(x=>typeof x==='number'?Number(x.toFixed(7)):x);
    a.manual(true);a.startLoop(1);
    for(let i=0;i<frames;i++){
      a.renderAt(1+i*dt,dt);
      if(i>=frames-24 && (i-frames)%stride===0)leadPoses.push(save());
    }
    for(let i=0;i<frames;i++){
      a.renderAt(1+a.period+i*dt,dt);
      if(i%stride===0)poses.push(save());
    }
    stage.dispose();
    return {fps:24,frames,first:580,dt,stride,leadPoses,poses};
  });
  await writeFile(new URL('../src/scripts/home-robot/movie-poses.json',import.meta.url),JSON.stringify(data)+'\n');
  console.log(data.frames,'frames;',data.poses.length,'pose checkpoints');
}finally{await browser.close()}
