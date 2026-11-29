import {useState} from 'react';

export {default as samples} from '../../data/milk-rim.json';
export const settings=[['p01','−9.525'],['p04','0'],['p06','+9.525']];
export const steps=[
  [['载入 A 机','Load camera A'],['从 p10 的 A 机画面开始。拖到奶流刚过杯沿的一帧。','Start with p10 in camera A. Scrub to where the stream crosses the rim.']],
  [['确定参照','Set the datum'],['把杯沿中心当作零点。判断从 A 机看到的喷口在中心的哪一侧。','Use the rim center as zero. Decide which side of the center the nozzle sits on in A.']],
  [['估计位置','Estimate X'],['读取五个有效时刻的位置估计，用中位数确定喷口 X。','Inspect five valid position estimates. Their median gives the nozzle X.']],
  [['写入参数','Apply the offset'],['为回放选择居中基线或模型估计，查看将写入 Houdini 的位置。','Choose the centered baseline or the model estimate and inspect the offset passed to Houdini.']],
  [['回放 D 机','Replay in D'],['换到留出的 D 机，把重新模拟的奶流与同帧参考叠在一起。','Move to the held-out D view and wipe the replay against the reference at the same frame.']],
  [['测杯沿偏差','Measure the rim'],['在五个共同可见的时刻读取流束中心的有符号偏差。','Read the signed stream-center offset at the five times visible in all three D views.']],
  [['比较结果','Compare errors'],['比较居中和模型回放。切换像素和杯沿宽度占比，用同一种尺度判断两组结果。','Compare centered and predicted replays in pixels or as a fraction of the rim width.']],
  [['保存案例','Save the case'],['保留你的回放、采样帧和读数，稍后恢复同一视图。','Keep the selected replay, frame and measurement, then restore the same view.']]
];
export const definition={names:steps.map(s=>s[0]),branches:[],label:['牛奶案例流程','Milk case workflow'],description:['从 A 机输入到 D 机验证','From A input to D validation'],wide:[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2]],narrow:[[0,0],[1,0],[1,1],[0,1],[0,2],[1,2],[1,3],[0,3]],narrowPorts:['rl','bt','lr','bt','rl','bt','lr']};
const limits={Step:[0,7,0],Frame:[0,15,8],Sample:[0,4,3],Pass:[0,1,1],Wipe:[0,100,50],Unit:[0,1,0],Side:[0,2,0],Estimate:[0,1,0],Camera:[0,1,0],Position:[0,3,3],ClipFrame:[0,15,8],Take:[0,2,0],Role:[0,1,0]};
export function readView(url,keys){
  return Object.fromEntries(keys.map(k=>{
    const [min,max,initial]=limits[k],raw=url.searchParams.get('milk'+k),n=Number(raw);
    return [k,raw!==null&&raw!==''&&Number.isInteger(n)&&n>=min&&n<=max?n:initial];
  }));
}
export function useView(keys){
  const [state,setState]=useState(()=>readView(new URL(location.href),keys));
  function change(patch){
    const url=new URL(location.href);
    for(const [key,value] of Object.entries(patch)){
      if(value===limits[key][2])url.searchParams.delete('milk'+key);
      else url.searchParams.set('milk'+key,String(value));
    }
    history.replaceState(history.state,'',url);
    setState(prev=>({...prev,...patch}));
  }
  return [state,change];
}
export const signed=(v,places)=> (v>0?'+':'')+v.toFixed(places);
export const sourceFrame=i=>1001+2*i;
