export const steps = [
  {name:['载入样本','Load case'], title:['从 P05 开始','Start with P05'], task:['载入样本，拖动参考帧。你接下来要为这段海面挑一组能重现波形的参数。','Load P05 and scrub the reference. Your task is to find settings that reproduce this moving surface.'], pane:['选择案例','Choose case']},
  {name:['读取基线','AI baseline'], title:['读懂第一次推荐','Read the first estimate'], task:['依次点开振幅、风速和风向。把这组三个数作为起点，再看改变其中一个会怎样。','Inspect amplitude, wind speed and direction. Keep this starting triplet in mind before changing one setting.'], pane:['AI 基准','AI baseline']},
  {name:['只改风速','Isolate wind'], title:['保持振幅和风向，单独比较风速','Hold amplitude and direction fixed'], task:['在 C1 与 C5 之间切换，观察风速和平均频谱误差。两者的振幅、风向完全相同。','Switch between C1 and C5. Watch wind speed and mean spectral error change while amplitude and direction stay fixed.'], pane:['五组候选','Five candidates']},
  {name:['选择候选','Pick a set'], title:['选出要细看的回放','Pick a replay to inspect'], task:['试试正式面板中选过的 C3，也可以选五组里的任意一组。这个选择会带到后面的同帧检查。','Try C3, the set selected in the native walkthrough, or choose any recorded set. Your selection follows you into the frame inspection.'], pane:['查看组别','Viewing set']},
  {name:['对齐波峰','Match a crest'], title:['在同一帧擦看参考和回放','Wipe between matched surfaces'], task:['拖动分隔线越过一处波峰，再换采样帧。左右两幅始终使用相同的帧号和高度色标。','Wipe across a crest, then scrub to another sample. Both halves share the same source frame and height scale.'], pane:['同帧高度图','Same-frame height maps']},
  {name:['检查差值','Read residual'], title:['找出回放偏高或偏低的位置','Find overshoot and undershoot'], task:['在回放高度与高度差之间切换。差值等于回放减参考；蓝色偏低，红色偏高。再换一帧看偏差是否持续。','Switch between replay height and replay minus reference. Blue residuals are lower, red ones higher. Change frames to see whether the pattern persists.'], pane:['差值','Difference']},
  {name:['衡量误差','Rank results'], title:['用整段评分决定保留哪组','Choose using the full sequence'], task:['切换评价指标，比较五组在 96 帧上的表现。点选要保留的候选；频谱最接近和起伏强度最接近可能给出不同选择。','Rank the five sets over 96 frames. Pick the one you want to keep. Matching spectral content and matching amplitude can favor different settings.'], pane:['实测差异','Measured differences']},
  {name:['保存结果','Save result'], title:['留下可以重新打开的决定','Keep a result you can reopen'], task:['保存这组参数、判断依据和帧号。在其他节点改变选择后，可在这里恢复。下载的 JSON 也记录了这个案例的重开链接。','Save the settings, scoring criterion and frame. After exploring another set, restore the saved decision here. The JSON download includes a link to reopen the case.'], pane:['草稿与历史','Drafts & history']},
];
export const mapDefinition = {
  names:steps.map(s=>s.name), branches:[], label:['P05 案例流程','P05 case workflow'],
  description:['海浪参数反演，第 0 至 7 步','Wave inference, steps 0 to 7'],
  wide:[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2]],
  narrow:[[0,0],[1,0],[1,1],[0,1],[0,2],[1,2],[1,3],[0,3]],
  narrowPorts:['rl','bt','lr','bt','rl','bt','lr'],
};
export const metricNames=[['频谱误差','Spectral error'],['起伏强度比','Amplitude ratio'],['居中逐点误差','Centered point error']];
export const paramNames=[['振幅','Amplitude'],['风速','Wind speed'],['风向','Direction']];
export const paramNotes=[['整体波面的起伏尺度。','The overall scale of surface relief.'],['影响海况中的波长和能量分布。','Influences the wavelengths and the distribution of wave energy.'],['控制海浪主要传播的方向。','Sets the main direction of wave propagation.']];
export const frameNumber = index => 1097 + 2 * index;
export const storeKey='scout.p05.workbench.v1';
const fields={Step:[0,7,0], Set:[1,5,3], Frame:[0,95,48], Metric:[0,2,0], Wipe:[0,100,50], Wind:[0,1,0], Param:[0,2,0], Delta:[0,1,1], Loaded:[0,1,0]};
export function readCase(url) {
  const state={};
  for(const [key,[min,max,fallback]] of Object.entries(fields)){
    const text=url.searchParams.get('labFlow'+key), n=Number(text);
    state[key]=text!==null && /^\d+$/.test(text) && n>=min && n<=max?n:fallback;
  }
  if(state.Step>0) state.Loaded=1;
  return state;
}
export function caseUrl(state) {
  const url=new URL(location.href);
  for(const key of Object.keys(fields)) url.searchParams.set('labFlow'+key,state[key]);
  url.hash='p05-flow';
  return url;
}
export function scoreText(row,metric) {
  return metric===0?row[3].toFixed(2)+'%':row[3+metric].toFixed(3);
}
export function rankRows(rows,metric) {
  const distance=row=>metric===1?Math.abs(row[4]-1):row[3+metric];
  return rows.map((row,i)=>({row,set:i+1})).sort((a,b)=>distance(a.row)-distance(b.row)||a.set-b.set);
}
