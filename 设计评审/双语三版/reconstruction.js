'use strict';

const paperState={frame:4,column:57,mode:'split',camera:'29',panel:'surface'};
// Calibrated camera centres in the Gentle capture's Y-up world (X, Z).
// All twelve entries have the same height and focal length in the source rig.
const gentleCameras=[['29',3.29,1.62],['32',1.65,5.14],['35',-1.53,7.36],['02',-5.40,7.70],['05',-8.92,6.06],['08',-11.15,2.88],['11',-11.49,-.99],['14',-9.85,-4.51],['17',-6.67,-6.73],['20',-2.80,-7.07],['23',.72,-5.43],['26',2.95,-2.25]];
const sectionRow=22;

function gentleView(image,id,index){
  const dir=siteBuild?siteAsset('gentle-views/'):'../../public/gentle-views/';
  image.style.backgroundImage='url("'+dir+'camera'+id+'.webp")';
  image.style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*50)+'%';
  const label=t('平缓海况 · 机位 ','Gentle sea · camera ')+id+t(' · 第 ',' · frame ')+window.oceanSamples.frames[index].id+t(' 帧','');
  image.setAttribute('aria-label',label);
  return label;
}

function drawPaperSurfaces(stage,index){
  for(const [selector,layer] of [['[data-main-map]','heightB'],['[data-reference-map]','heightA']]){
    const canvas=stage.querySelector(selector);
    window.drawSurface(canvas,{mode:'measured',index,layer});
    delete canvas.dataset.texture;
  }
}

function wireSurfaceDivider(stage,key='reconstruction'){
  const slider=stage.querySelector('.split-input');
  function show(value){
    stage.style.setProperty('--cut',value+'%');slider.value=value;
    slider.setAttribute('aria-valuetext',value+'%');
  }
  const restore=()=>show(miniState[key]);
  const pin=()=>{miniState[key]=Number(slider.value);restore()};
  slider.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    const rect=stage.getBoundingClientRect();
    show(Math.max(0,Math.min(100,Math.round(100*(e.clientX-rect.left)/rect.width))));
  };
  slider.onpointerleave=e=>{if(!e.buttons)restore()};
  slider.onblur=slider.onpointercancel=restore;
  slider.onkeydown=restore;
  slider.oninput=pin;
  slider.onclick=()=>{pin();updateAddress()};
  restore();return restore;
}

const modelView={lane:0,steps:[0,0,0],scene:'mean',checkpoint:'120'};

function waterModelLanes(){
  return [
    {name:t('观测帧重建','Observed-frame reconstruction'),tag:t('重建','Reconstruction'),steps:[
      [t('同步观测','Align views'),t('三个采样时刻，各 12 个标定视角（早期十二机位数据）。','Twelve calibrated views at each of three sampled instants, from the earlier 12-camera set.'),t('以第 1048 帧为例，使用第 1046、1048、1050 帧的相机画面。SAM 3.1 标出可见水面，让不同机位观察到的同一波峰能在下一步对应起来。','For the frame-1048 example, the cameras supply frames 1046, 1048 and 1050. SAM 3.1 marks visible water so the same crest can be matched across views.'),t('36 张图像与水面掩码，目标是中间时刻。','36 images and their masks, with the middle instant as the target.')],
      [t('估计深度','Estimate depth'),t('掩码内的颜色、相机射线和各视角的时间偏移。','Masked RGB, camera rays and relative observation times.'),t('团队的 VGGT-Ω 前端结合多视角信息，为目标帧的水面像素估计沿相机轴的深度和置信度。反光或遮挡会让不同视角的估计产生分歧。','The team’s adapted VGGT-Ω combines the views to estimate camera-axis depth and confidence for water pixels at the target time. Reflections and occlusion can make views disagree.'),t('目标时刻 12 个机位的深度图与置信度图。','Twelve depth and confidence maps at the target time.')],
      [t('汇入俯视网格','Pool in 3D'),t('逐像素深度、置信度和相机内外参。','Per-pixel depth and confidence, camera intrinsics and poses.'),t('沿标定相机的射线把观测点放回同一三维坐标系，再按水平位置归入同一个俯视格。这样，来自不同方向的观测可以共同描述一小块水面。','Back-project each observation along its calibrated ray, then group samples by their horizontal position. Several views can now contribute evidence about the same patch of water.'),t('水平网格上每格 13 个特征通道。','13 evidence channels per horizontal grid cell.')],
      [t('恢复水面','Recover surface'),t('13 通道俯视特征。','The 13-channel evidence grid.'),t('U-Net 为每个格子估计水面高度及干湿状态。训练用模拟几何监督高度，并给较陡的区域更高权重。研究报告选用的是深度与高度模块联合微调后的版本。','A U-Net predicts height and wet/dry status per cell. Simulated geometry supervises height, with extra weight on steep slopes. The report uses the jointly tuned depth and height model.'),t('已观测时刻的水面高度图与有效水域，可与参考水面逐格比较。','A height map and wet region at the observed instant, ready for cell-by-cell comparison.')]
    ]},
    {name:t('预测模型 · 预测未来一秒','Forecast model · the next second'),tag:t('预测','Forecast'),steps:[
      [t('过去九帧','Past nine'),t('按 12 fps 采样的最近九次观测。','The last nine observations sampled at 12 fps.'),t('将过去观测的深度投影到间距 0.05 m 的水平网格，并记录哪些位置有相机证据。最晚的一帧就是本次预测的起报时刻。','Project past depths onto a horizontal grid at 0.05 m spacing and mark where cameras supplied evidence. The latest observation is the time at which the forecast is issued.'),t('六个观测特征通道和一个覆盖标记。','Six evidence channels and a coverage flag.')],
      [t('补全近三帧','Recover last three'),t('带覆盖标记的历史观测网格。','Past evidence grids with coverage flags.'),t('冻结的变分自编码器（VAE）重建最后三个观测时刻的水面，也为被浪尖或礁石遮挡的位置估计高度。','A frozen variational autoencoder (VAE) reconstructs the last three observed surfaces, including height estimates for cells hidden behind a crest or rock.'),t('三张对齐的历史水面。','Three aligned historical surfaces.')],
      [t('估计初态','Infer initial state'),t('过去的水面变化与观测证据。','Recent surface motion and observed evidence.'),t('第二个编码器–解码器估计起始高度、速度势和水深。高度描述波形，速度势提供运动信息，因此形状相近的波峰也可能朝不同方向传播。','A second encoder–decoder estimates initial height, velocity potential and water depth. Height describes shape. Potential carries motion information, so similar-looking crests can travel in different directions.'),t('可交给波浪求解器的初始状态。','An initial state for the wave solver.')],
      [t('推进与修正','Advance and correct'),t('初始高度、速度势和水深。','Initial height, velocity potential and water depth.'),t('可微谱波浪求解器以 1/48 秒为步长向前推进，学习到的残差再修正预测高度。在一段起伏较大的海岸序列的同一目标时刻，对照提前半秒和一秒发出的预测，可以看到细窄浪脊随时距变宽。','A differentiable spectral wave solver advances in 1/48-second steps, and a learned residual corrects the heights. At one target instant in a rough coastal sequence, compare forecasts issued half a second and one second earlier to see the narrow crest broaden.'),t('未来一秒内的水面预测及近水面速度估计。','Forecast surface heights up to one second ahead and near-surface velocity estimates.')]
    ]},
    {name:t('统一模型 · 重建与预测一起做','Unified model · reconstruction and forecast together'),tag:t('统一版','Unified'),steps:[
      [t('教师蒸馏','Distill teacher'),t('训练时的历史观测和冻结重建 VAE 的输出。','Past observations and outputs from the frozen reconstruction VAE during training.'),t('训练时，冻结模型给出重建目标，统一网络学习复现这些水面。部署时，同一个网络承担重建和预测。','During training the frozen model supplies surface targets for the unified network to reproduce. At inference one network handles reconstruction and forecasting.'),t('一个用于推理的统一网络。','One unified inference network.')],
      [t('恢复近五帧','Recover last five'),t('起报时刻及此前的观测。','Observations up to the forecast origin.'),t('统一网络恢复最后五个已观测时刻的水面，并在最后一次观测的前两个时间步初始化求解器。','The unified network reconstructs the last five observed surfaces and initializes the solver two time steps before the last observation.'),t('五张历史水面，以及位于观测窗口内的求解初态。','Five reconstructed surfaces and a solver state initialized inside the observation window.')],
      [t('连续推演','Roll forward'),t('窗口内的求解初态。','The state initialized inside the observation window.'),t('同一条轨迹先推进到最后一次观测，再继续向未来推进一秒。这样可以沿时间轴检查历史重建与未来预测如何衔接。','One trajectory advances to the last observation and then continues one second into the future. The transition from reconstruction to forecasting can be inspected along that timeline.'),t('衔接历史水面与未来一秒的轨迹。','A trajectory connecting recent surfaces with the next second.')]
    ]}
  ];
}

function waterModelEvidence(lane){
  if(lane===2)return `<figure class="model-timeline"><div><span>t − 4</span><span>t − 3</span><b>t − 2</b><span>t − 1</span><b>t</b><span>+1 s</span></div><figcaption>${t('时间示意。最后五次观测以 t 结束，求解器在 t − 2 初始化，轨迹经过 t 后继续到下一秒。','Time schematic. The five observations end at t. The solver starts at t − 2, crosses t and continues one second ahead.')}</figcaption></figure>`;
  const forecast=lane===1;
  const panels=forecast?[['target',t('模拟参考','Simulation')],['reconstructed',t('重建','Reconstruction')],['half-second',t('提前 0.5 秒','0.5 s ahead')],['one-second',t('提前 1 秒','1 s ahead')]]:[['camera-1',t('机位 1','Camera 1')],['camera-2',t('机位 2','Camera 2')],['camera-3',t('机位 3','Camera 3')],['surface',t('同帧模拟网格','Matching mesh')]];
  return `<figure class="model-plates"><div>${panels.map(([file,label])=>`<div><img loading="lazy" width="${forecast?320:406}" height="${forecast?286:228}" src="${archiveAsset('studies/water-model/'+file+'.webp')}" alt=""><span>${label}</span></div>`).join('')}</div>
  <figcaption>${forecast?t('图：四幅图都对应同一段海岸序列的 2.33 秒。红色处较高，蓝色处较低，黑色为干区。','All four maps show the same coastal sequence at 2.33 s. Red is higher, blue lower and black dry.'):t('从三个方向看同一段浪，再对照模拟网格，岩石遮住的区域随视角而变。','Three views of the same wave and its simulation mesh show how the rocks hide different parts of the water.')}</figcaption></figure>`;
}

function waterModelFlow(){
  const lanes=waterModelLanes();
  return `<section id="model-pipeline" class="water-model" aria-labelledby="model-heading"><h2 id="model-heading">${t('模型 · 从重建到预测','Model · reconstruction and forecasting')}</h2>
    <p>${t('同一片浪有两个时间问题。重建用相邻时刻的多机位画面估计已经发生的水面。预测从最后一次观测出发，估计随后一秒的变化。点开节点，查看每一步收到什么、怎样处理、输出什么。','The same wave poses two timing questions. Reconstruction uses neighboring observations to recover an observed surface. Forecasting starts at the last observation and estimates how the water will move over the next second. Select a node to inspect its inputs, operation and output.')}</p>
    <div class="model-layout"><div class="model-map">
    <div class="model-lane-picker" role="group" aria-label="${t('选择模型路线','Choose a model path')}">${lanes.map((lane,i)=>`<button type="button" data-model-lane="${i}" aria-pressed="${modelView.lane===i}">${lane.tag}</button>`).join('')}</div>
    ${lanes.map((lane,i)=>`<div class="model-lane" data-lane-row="${i}" data-current="${modelView.lane===i}"><h3>${lane.name}</h3><ol>${lane.steps.map(([name],j)=>`<li><button type="button" data-model-node="${i}.${j}" aria-controls="model-detail" aria-pressed="${modelView.lane===i&&modelView.steps[i]===j}">${name}</button></li>`).join('')}</ol></div>`).join('')}
    </div><section id="model-detail" class="model-detail" aria-labelledby="model-node-title"><div data-model-copy></div><div data-model-evidence></div></section></div></section>`;
}


// Post-filter evaluation on common valid cells, 96 frames per scene, in scene-length units.
// Each pair is [height MAE, adjacent-frame height-change MAE], ordered val06 then val07.
const waterModelScores={
  jiayi: [[0.016694646, 0.0057836818], [0.0380615243, 0.0147076433]],
  official_sdf: [[0.1979350829, 0.0164622382], [0.3408017203, 0.0318646229]],
  official_local: [[0.1950948759, 0.0357910103], [0.347329966, 0.0507743659]],
  step48_sdf: [[0.1726500411, 0.0139953448], [0.2411827506, 0.0309494676]],
  step48_local: [[0.1742623528, 0.0286150337], [0.2525141229, 0.0464998369]],
  fixed_sdf: [[0.0992752378, 0.0121358605], [0.1181577216, 0.0264675901]],
  fixed_height: [[0.0971208671, 0.0224082681], [0.1168102633, 0.038683122]]
};

function modelScoreRows(){
  const tuned=modelView.checkpoint==='48'?['step48_sdf','step48_local']:['fixed_sdf','fixed_height'];
  const official=t('官方冻结深度头','Frozen official depth head');
  const head=t('仅微调深度头 · 第 '+modelView.checkpoint+' 步','Depth head only · step '+modelView.checkpoint);
  const sdf=t('时空 SDF','Space–time SDF'),local=t('局部高度拟合','Local height fit');
  const routes=[
    ['jiayi','01','Jiayi Song',t('学习式高度模型','Learned height model'),t('适配前端 + U-Net','Adapted front end + U-Net')],
    ['official_sdf','02','Scout Liao',sdf,official],['official_local','03','Scout Liao',local,official],
    [tuned[0],'04','Scout Liao',sdf,head],[tuned[1],'05','Scout Liao',local,head]
  ];
  return routes.map(([method,id,author,fit,front])=>{
    const [a,b]=waterModelScores[method];
    const nums=modelView.scene==='mean'?a.map((v,i)=>(v+b[i])/2):(modelView.scene==='val06'?a:b);
    return `<tr data-result="${method}"><th scope="row"><small>${id} · ${author}</small><strong>${fit}</strong><span>${front}</span></th><td>${nums[0].toFixed(4)}</td><td>${nums[1].toFixed(4)}</td></tr>`;
  }).join('');
}

function waterModelComparison(){
  return `<section id="model-experiments" class="model-experiments" aria-labelledby="model-experiments-title"><h2 id="model-experiments-title">${t('只调「估深度」这一步，重建能好多少？','How much does tuning the depth step alone help?')}</h2>
    <p>${t('结论先说：只微调估计深度的那一步，高度误差就从约 0.27 降到约 0.11，但仍明显高于队友 Jiayi Song 的完整系统（0.027）。</p><p>做法是这样的：模型其余部分保持不变，我只微调 DPT 深度头。微调前后的深度经过同样的跨视角筛选，每帧保留 50,000 个可信点，再用两种方法拼成水面。「时空 SDF」用 96 帧的点拟合一张随时间变化的曲面；「局部拟合」逐帧在每个 5 × 5 的小范围里拟合平面。表中第一行是 Jiayi Song 的完整系统，后四行是我的实验。','The short answer: tuning only the depth step cuts height error from about 0.27 to about 0.11, though it stays well above the full system built by my teammate Jiayi Song (0.027).</p><p>How I tested it: I kept the rest of the model fixed and tuned only the DPT depth head. The original and tuned depths went through the same cross-view checks, keeping 50,000 trusted points per frame, and were turned into a surface in two ways. The space–time SDF fits one surface that changes across 96 frames; the local fit fits a small plane in each observed 5 × 5 patch, frame by frame. Jiayi Song’s full system is the first row; the next four are my experiments.')}</p>
    <div class="model-filters"><label>${t('验证场景','Validation scene')} <select data-model-scene>${[['mean',t('06 与 07 等权平均','06 and 07 · equal mean')],['val06',t('场景 06','Scene 06')],['val07',t('场景 07','Scene 07')]].map(([v,n])=>`<option value="${v}" ${modelView.scene===v?'selected':''}>${n}</option>`).join('')}</select></label>
    <label>${t('路线 04、05 的深度头','Depth head for 04 and 05')} <select data-model-checkpoint>${['48','120'].map(v=>`<option value="${v}" ${modelView.checkpoint===v?'selected':''}>${t('第 '+v+' 步','Step '+v)}${v==='120'?t(' · 报告采用',' · report selection'):''}</option>`).join('')}</select></label></div>
    <table class="model-scores"><caption data-score-caption aria-live="polite"></caption><thead><tr><th scope="col">${t('路线与训练设置','Pipeline and training setup')}</th><th scope="col">${t('高度 MAE','Height MAE')}</th><th scope="col">${t('变化量 MAE','Change MAE')}</th></tr></thead><tbody>${modelScoreRows()}</tbody></table>
    <p>${t('每个场景评估 96 帧，所有方法用相同的时间滤波，只在大家都有数据的格点上计分。高度 MAE：重建水面平均比参考高或低多少。变化量 MAE：相邻两帧之间的涨落估得准不准。两列都用 Houdini 场景单位，越小越好。','Each scene scores 96 frames, with the same temporal filtering for every method and only cells where all methods have data. Height MAE is how far, on average, the reconstruction sits above or below the reference. Change MAE is how well it captures the rise and fall between adjacent frames. Both are in Houdini scene units; lower is better.')}</p>
    <p>${t('怎么读这张表：02 和 04 只差在深度头有没有微调；04 和 05 只差在拼水面的方法。两个验证场景平均时，两种拼法的高度误差相近，但时空 SDF 对帧间涨落跟得更紧（0.0193 对 0.0305）。','How to read the table: 02 and 04 differ only in whether the depth head was tuned; 04 and 05 differ only in how the surface is fitted. Averaged over both validation scenes, the two fitters have similar height error, but the SDF follows frame-to-frame change more closely (0.0193 vs 0.0305).')}</p>
    <h3>${t('预测模型：相机从 12 台减到 1 台会怎样？','The forecast model: what if 12 cameras become one?')}</h3>
    <p>${t('条件是阴天、提前一秒预测。误差除以该场景参考水面的高低落差，换成百分比，方便跨场景比较。起伏大的海岸场景几乎不受影响（4.41% → 4.85%），较平缓的场景明显变差（5.48% → 14.52%）。','Overcast light, forecasting one second ahead. Each error is divided by that scene’s reference height range so scenes can be compared. The rougher coastal scene barely changes (4.41% → 4.85%), while the calmer scene gets much worse (5.48% → 14.52%).')}</p>
    <table class="model-scores model-forecast-scores" aria-label="${t('预测模型的一秒预测误差','Forecast model, one-second error')}"><thead><tr><th scope="col">${t('场景','Scene')}</th><th scope="col">${t('12 个视角','12 views')}</th><th scope="col">${t('1 个视角','1 view')}</th></tr></thead><tbody><tr><th scope="row">${t('起伏较大的海岸','Rough coast')}</th><td>4.41%</td><td>4.85%</td></tr><tr><th scope="row">${t('较平缓的海面','Calmer sea')}</th><td>5.48%</td><td>14.52%</td></tr></tbody></table>
    <details class="paper-tech"><summary>${t('技术细节：编号与内部名称','Technical details: IDs and internal names')}</summary><ul>
      <li>${t('预测模型在团队报告中叫 E3；统一模型叫 U-kd。','The forecast model is called E3 in the team report; the unified model is U-kd.')}</li>
      <li>${t('Jiayi Song 的高度模型取联合微调第 3,000 步；我的深度实验比较了第 120 步和第 2,800 步的检查点，表中 04、05 两行用第 120 步。','Jiayi Song’s height model uses step 3,000 of joint tuning. My depth runs compared checkpoints at steps 120 and 2,800; rows 04 and 05 use step 120.')}</li>
      <li>${t('两个验证场景编号为 06 和 07，「同一帧，五条重建路线」用的是 07。','The two validation scenes are numbered 06 and 07; “One frame, five reconstructions” uses 07.')}</li>
      <li>${t('起伏较大的海岸序列是 COAST12，较平缓的场景是 V08；Houdini 回放的两个片段是 V06 数据中的 R06 与 R12。','The rough coastal sequence is COAST12 and the calmer scene is V08. The two Houdini replays are clips R06 and R12 from the V06 set.')}</li>
      <li>${t('早期十二机位数据只用于上面的重建示意；当前训练数据每景 20 台相机，见下方「训练数据的生成」。','The earlier 12-camera set appears only in the reconstruction walkthrough above; current training data uses 20 cameras per scene, described under “Training data generation”.')}</li>
    </ul></details>
    <div class="paper-overview-links"><a href="${archiveAsset('studies/water-report.pdf')}" target="_blank" rel="noopener">${t('阅读研究报告','Read the research report')} ↗</a><a href="${archiveAsset('studies/five-experiments.pdf')}" target="_blank" rel="noopener">${t('查看五条路线的原始汇报','Open the five-pipeline presentation')} ↗</a></div></section>`;
}

function wireWaterModel(section,experiments){
  const lanes=waterModelLanes(),by=selector=>section.querySelector(selector);
  const nodes=[...section.querySelectorAll('[data-model-node]')],pickers=[...section.querySelectorAll('[data-model-lane]')];
  const rows=[...section.querySelectorAll('[data-lane-row]')];
  let shownLane=-1;
  function select(laneIndex,stepIndex){
    modelView.lane=laneIndex;modelView.steps[laneIndex]=stepIndex;
    const lane=lanes[laneIndex],[name,input,action,output]=lane.steps[stepIndex];
    nodes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modelNode===laneIndex+'.'+stepIndex)));
    pickers.forEach((b,i)=>b.setAttribute('aria-pressed',String(laneIndex===i)));
    rows.forEach((r,i)=>r.dataset.current=String(i===laneIndex));
    by('[data-model-copy]').innerHTML=`<small>${lane.tag} · ${stepIndex+1} / ${lane.steps.length}</small><h3 id="model-node-title" aria-live="polite">${name}</h3><p>${action}</p><dl><dt>${t('输入','Input')}</dt><dd>${input}</dd><dt>${t('输出','Output')}</dt><dd>${output}</dd></dl>`;
    if(shownLane!==laneIndex){by('[data-model-evidence]').innerHTML=waterModelEvidence(laneIndex);shownLane=laneIndex}
  }
  nodes.forEach(b=>b.onclick=()=>{const [lane,step]=b.dataset.modelNode.split('.').map(Number);select(lane,step)});
  pickers.forEach((b,i)=>b.onclick=()=>select(i,modelView.steps[i]));
  select(modelView.lane,modelView.steps[modelView.lane]);
  const scene=experiments.querySelector('[data-model-scene]'),ckpt=experiments.querySelector('[data-model-checkpoint]');
  function refreshScores(){
    modelView.scene=scene.value;modelView.checkpoint=ckpt.value;
    experiments.querySelector('.model-scores tbody').innerHTML=modelScoreRows();
    experiments.querySelector('[data-score-caption]').textContent=scene.selectedOptions[0].textContent+' · '+ckpt.selectedOptions[0].textContent;
  }
  scene.onchange=ckpt.onchange=refreshScores;refreshScores();
}


const waterResultView={mode:0,frame:1047,route:0,horizon:0,film:0,filmsOpen:false};

function resultRoutes(){return [
 ['jiayi',t('01 · 队友 Jiayi Song 的高度模型','01 · Height model by teammate Jiayi Song')],
 ['official_sdf',t('02 · 官方深度头 + 时空 SDF','02 · Official head + space–time SDF')],
 ['official_local',t('03 · 官方深度头 + 局部拟合','03 · Official head + local fit')],
 ['fixed_sdf',t('04 · 修正采样 + 时空 SDF','04 · Corrected sampling + SDF')],
 ['fixed_height',t('05 · 修正采样 + 局部拟合','05 · Corrected sampling + local fit')]
]}

function resultFilms(){return [
 ['depth-'+t('zh','en'),t('替换深度输入后的五路对照','Five routes after replacing the depth inputs')],
 [t('official-zh','official'),t('官方头与 48 步头 · 平滑前后','Official and step-48 heads · before and after filtering')],
 [t('fixed-zh','fixed'),t('120 步 · 修正采样前后','Step 120 · before and after the sampling fix')],
 ['scope',t('OceanScope · 形状与速度测量（英文原片）','OceanScope · shape and velocity inspection')]
]}

function waterResults(){
 const state=waterResultView, pipelines=resultRoutes(), films=resultFilms();
 const tabs=[t('重建','Reconstruction'),t('预测','Forecasting')];
 return `<section id="model-results" class="water-results" aria-labelledby="water-results-title">
 <h2 id="water-results-title">${t('结果 · 波峰还在同一个位置吗？','Results · where does the crest land?')}</h2>
 <div class="wr-tabs" role="group" aria-label="${t('选择结果','Select results')}">${tabs.map((s,i)=>`<button type="button" data-wr-mode="${i}" aria-controls="wr-pane-${i}" aria-pressed="${i===state.mode}">${s}</button>`).join('')}</div>
 <div id="wr-pane-0" ${state.mode===0?'':'hidden'}>
 <div class="wr-head"><div><h3>${t('同一帧，五条重建路线','One frame, five reconstructions')}</h3><p>${t('同一个验证场景。拖动到浪峰出现的位置，再切路线。两边始终显示同一模拟帧。','One validation scene. Scrub to a crest, then change pipelines. Both surfaces stay on the same simulation frame.')}</p></div>
 <label>${t('重建路线','Reconstruction pipeline')}<select data-wr-route>${pipelines.map((r,i)=>`<option value="${i}" ${state.route===i?'selected':''}>${r[1]}</option>`).join('')}</select></label></div>
 <div class="wr-frames">${[t('模拟参考水面','Simulation reference'),pipelines[state.route][1]].map((s,i)=>`<figure><figcaption ${i?'data-wr-route-name':''}>${s}</figcaption><canvas width="304" height="144" role="img" aria-label="${i?t('所选路线的重建水面','Selected reconstructed surface'):t('同帧参考水面','Same-frame reference surface')}"></canvas></figure>`).join('')}</div>
 <div class="wr-scrub"><button type="button" data-wr-play></button><input data-wr-seek type="range" min="1001" max="1096" step="1" value="${state.frame}" aria-label="${t('两幅水面的共同帧','Shared surface frame')}"><output data-wr-frame></output></div>
 <small data-wr-status role="status"></small><p class="wr-stat" data-wr-score></p>
 <div class="wr-findings"><h3>${t('OceanScope 在浪峰处看到了什么？','What does OceanScope see at the crests?')}</h3>
 <p>${t('后续实验只换一个条件：把我微调的深度换成 Jiayi Song 模型给出的深度，12 个机位、验证场景和局部拟合都不变。结果有得有失：两种深度都能重建出来的地方，高度更准了；但模拟里真实存在的浪峰，有更多没被重建出来。','A follow-up changed one thing: it swapped my tuned depths for those from Jiayi Song’s model, keeping the 12 cameras, the validation scene and the local fitter. The result was a trade-off. Where both depths produced a surface, heights got more accurate, but more of the simulated crests were missed entirely.')}</p>
 <dl>${[[t('共同格点的高度误差（MAE）','Height MAE on shared cells'),'0.05811 → 0.04609'],[t('浪峰覆盖率','Crest coverage'),'92.23% → 81.03%'],[t('最高点没重建出来的帧数','Frames missing the highest point'),'39 / 96 → 51 / 96']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <p class="wr-note">${t('浪峰覆盖率：每帧取参考水面最高的 10% 格点，看其中有多少被重建出来。作为对照，Jiayi Song 的完整高度模型覆盖了 99.98% 的浪峰，96 帧的最高点全部有读数。高度误差的单位是场景单位。','Crest coverage: in each frame, take the highest 10% of reference cells and count how many were reconstructed. For comparison, Jiayi Song’s full height model covered 99.98% of those crests and returned a value at the peak in all 96 frames. Height errors are in scene units.')}</p>
 <a href="${routes('home')}#paper-evidence">${t('在独立样例中沿剖线读数','Inspect a transect in a separate sample')} →</a></div>
 <details class="wr-films" ${state.filmsOpen?'open':''}><summary>${t('播放会议与流体实验室的原始对比视频','Play the original meeting and lab comparisons')}</summary>
 <label>${t('选择录屏','Choose recording')}<select data-wr-film>${films.map(([_,s],i)=>`<option value="${i}" ${i===state.film?'selected':''}>${s}</option>`).join('')}</select></label>
 <video data-wr-video controls playsinline preload="none" aria-label="${t('原始对比录屏','Original comparison recording')}"></video></details></div>
 <div id="wr-pane-1" ${state.mode===1?'':'hidden'}><h3>${t('提前多久，还能认出这一道浪？','How far ahead is this same wave recognizable?')}</h3>
 <p>${t('Jiayi Song 的预测实验：一段起伏较大的海岸序列，阴天，12 个机位。固定目标时刻为 2.33 秒，切换预测提前量，观察右侧岩石旁的浪脊。红色越深水面越高，蓝色越深越低，黑色为干区。','Jiayi Song’s forecast experiment uses 12 overcast views of a rough coastal sequence. Keep the target at 2.33 s and switch the lead time. Follow the ridge beside the rock on the right. Red is higher water, blue is lower, and black marks dry cells.')}</p>
 <div class="wr-horizons" role="group" aria-label="${t('预测提前量','Forecast lead time')}">${[t('提前 0.5 秒','0.5 s ahead'),t('提前 1 秒','1 s ahead')].map((s,i)=>`<button type="button" data-wr-horizon="${i}" aria-pressed="${state.horizon===i}">${s}</button>`).join('')}</div>
 <div class="wr-heatmaps"><figure><figcaption>${t('模拟参考 · 目标 2.33 秒','Simulation reference · target 2.33 s')}</figcaption><img src="${archiveAsset('studies/water-model/target.webp')}" width="320" height="286" alt="${t('目标时刻的参考水面高度','Reference surface height at the target time')}" loading="lazy"></figure>
 <figure><figcaption data-wr-origin></figcaption><img data-wr-pred width="320" height="286" alt="${t('同一目标时刻的预测高度','Forecast height at the same target time')}"></figure></div>
 <p class="wr-stat" data-wr-error></p><p class="wr-note">${t('画面取自会议与论文的同一目标帧。会议统计使用 1.33 秒片段，按参考高度范围归一化，在所有格点上取平均。同一目标的观测重建误差为 3.79%；预测从半秒延至一秒，误差由 4.23% 升至 4.41%。','These images show the matched target frame in the meeting and report. The meeting reports errors for a 1.33 s clip, normalized by the reference height range and averaged across cells. Observed-frame reconstruction scored 3.79%. Extending the forecast from half a second to one second raised error from 4.23% to 4.41%.')}</p>
 <a href="${archiveAsset('studies/water-report.pdf')}" target="_blank" rel="noopener">${t('查看论文图 2','View figure 2 in the report')} ↗</a></div></section>`;
}

function wireWaterResults(root){
 const state=waterResultView, get=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
 const routeSelect=get('[data-wr-route]'), seek=get('[data-wr-seek]'), play=get('[data-wr-play]'), output=get('[data-wr-frame]'), status=get('[data-wr-status]');
 const canvases=all('.wr-frames canvas'), routes=resultRoutes(), films=resultFilms(), cache=new Map();
 const video=get('[data-wr-video]'), details=get('.wr-films');
 let active=true, serial=0, timer=0, playing=false;
 function sheet(group){
   if(!cache.has(group)){
     const img=new Image();
     const ready=new Promise((resolve,reject)=>{img.onload=()=>resolve(img);img.onerror=()=>{cache.delete(group);reject(new Error('frame sheet'))}});
     cache.set(group,ready);
     img.src=archiveAsset('studies/water-results/val07-'+String(group).padStart(2,'0')+'.webp');
   }
   return cache.get(group);
 }
 function stop(){
   playing=false;clearTimeout(timer);
   play.textContent=t('播放','Play');play.setAttribute('aria-pressed','false');
 }
 async function renderFrame(){
   const id=++serial,frame=state.frame,idx=frame-1001,group=Math.floor(idx/8);
   seek.value=String(frame);
   try{
     const image=await sheet(group);
     if(!active||id!==serial)return false;
     const cols=[0,state.route+1];
     canvases.forEach((c,i)=>c.getContext('2d').drawImage(image,cols[i]*304,(idx%8)*144,304,144,0,0,304,144));
     output.value=t('帧 ','Frame ')+frame+' / 1096';output.dataset.frame=String(frame);
     seek.setAttribute('aria-valuetext',t('第 '+frame+' 帧','Frame '+frame));
     get('[data-wr-route-name]').textContent=routes[state.route][1];
     const score=waterModelScores[routes[state.route][0]][1];
     get('[data-wr-score]').textContent=t('这条路线在场景 07 的 96 帧均值：高度 MAE '+score[0].toFixed(4)+'，帧间高度变化 MAE '+score[1].toFixed(4)+'（五路线共同有效格，场景长度单位）。','Scene 07, mean over 96 frames for this route: height MAE '+score[0].toFixed(4)+' and frame-to-frame change MAE '+score[1].toFixed(4)+' on the five routes’ shared valid cells, in scene-length units.');
     status.textContent='';
     if(playing&&idx%8===5&&group<11)sheet(group+1).catch(()=>{});
     return true;
   }catch(e){if(active&&id===serial){stop();status.textContent=t('帧图加载失败，可拖动时间轴重试。','Frame image could not load. Scrub the timeline to retry.')}return false}
 }
 function schedule(){
   clearTimeout(timer);
   if(!playing||!active||state.mode!==0)return;
   timer=setTimeout(async()=>{state.frame=state.frame===1096?1001:state.frame+1;if(await renderFrame())schedule()},1000/24);
 }
 play.onclick=()=>{if(playing){stop();return}playing=true;play.textContent=t('暂停','Pause');play.setAttribute('aria-pressed','true');schedule()};
 stop();
 seek.oninput=()=>{stop();state.frame=Number(seek.value);renderFrame()};
 routeSelect.onchange=async()=>{state.route=Number(routeSelect.value);clearTimeout(timer);if(await renderFrame())schedule()};
 function forecast(){
   const i=state.horizon, time=i?'1.33':'1.83', err=i?'4.41%':'4.23%';
   all('[data-wr-horizon]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   get('[data-wr-origin]').textContent=t('预测 · 从 '+time+' 秒观测出发','Forecast · issued at '+time+' s');
   get('[data-wr-pred]').src=archiveAsset('studies/water-model/'+(i?'one-second':'half-second')+'.webp');
   get('[data-wr-error]').textContent=t('提前 '+(i?'1':'0.5')+' 秒预测 · 片段平均误差 '+err,(i?'1':'0.5')+' s ahead · mean clip error '+err);
 }
 function setMode(mode){
   state.mode=mode;all('[data-wr-mode]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(mode===i));get('#wr-pane-'+i).hidden=mode!==i});
   if(mode===1){stop();video.pause();forecast()}else renderFrame();
 }
 all('[data-wr-mode]').forEach((b,i)=>b.onclick=()=>{
   setMode(i);
   if(/^#wr-pane-[01]$/.test(location.hash)&&location.hash!==('#wr-pane-'+i)){
     history.replaceState(history.state,'','#wr-pane-'+i);
   }
 });
 all('[data-wr-horizon]').forEach((b,i)=>b.onclick=()=>{state.horizon=i;forecast()});
 function loadFilm(){
   const url=archiveAsset('studies/water-results/'+films[state.film][0]+'.mp4');
   if(video.getAttribute('src')!==url){video.src=url;video.preload='metadata'}
 }
 details.ontoggle=()=>{state.filmsOpen=details.open;if(details.open)loadFilm();else video.pause()};
 get('[data-wr-film]').onchange=e=>{state.film=Number(e.target.value);loadFilm()};
 video.onplay=stop;
 if(details.open)loadFilm();
 const observer=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)stop();
 },{rootMargin:'200px'});
 observer.observe(get('.wr-frames'));
 const onHidden=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',onHidden);
 if(state.mode===1)forecast();else renderFrame();
 return {selectMode:setMode,dispose(){active=false;stop();video.pause();observer.disconnect();cache.clear();document.removeEventListener('visibilitychange',onHidden)}};
}


// Paired V06 replay measurements at the 25 production timestamps, in millimetres.
const v06Scores={"1092":[[0.0,0.0],[9.942423886,9.329717502],[16.986955838,15.045351708],[22.612285011,18.76678169],[28.490874754,21.286660682],[34.251240407,23.57672546],[39.268362847,25.254115181],[43.590618656,27.075375408],[47.230775112,28.49967604],[50.59863057,30.232098611],[53.85814994,32.123203054],[57.282106095,33.936536413],[60.368458563,35.556592942],[63.345970284,37.611236896],[66.762123643,39.812081772],[70.541752712,42.328040669],[74.274933614,44.28024699],[77.617224767,45.875731372],[81.117073366,47.952396358],[84.189918618,49.157253407],[87.062574857,50.446755915],[89.88338276,52.332163093],[92.084915497,52.452801584],[94.094375802,53.085846018],[95.940435768,53.286795997]],"1121":[[0.0,0.0],[11.519023834,8.815467365],[18.76630415,14.348123379],[25.609858325,17.799104465],[32.199366,20.741532141],[38.777734702,23.4750015],[45.561447648,25.795651217],[51.947649756,28.388834986],[58.189873892,31.18110695],[64.279386646,34.582529961],[70.080239072,37.299700901],[75.107604233,40.144386036],[80.497182881,42.622129237],[86.263182318,45.768520123],[91.365074882,48.893193606],[95.824000307,52.642230832],[100.57404175,56.534762662],[104.365489537,60.074927281],[107.870243208,64.937018785],[110.434138303,67.752344911],[113.502341233,71.869894133],[116.657070293,74.818902062],[120.020966896,76.223015297],[121.556623289,76.982615359],[123.690153891,76.734598981]]};
const v06View={start:1092,offset:12,split:50};

function houdiniSolverSection(wave){
 const {start,offset,split}=v06View;
 return `<section id="houdini-solver" class="v06-solver" aria-labelledby="v06-title">
 <header><p class="v06-byline">${t('个人在研实验 · Scout Liao','Ongoing experiment · Scout Liao')}</p>
 <h2 id="v06-title">${t('在 Houdini 里用预测模型的方程驱动海浪','Driving Houdini’s waves with the forecast model’s equations')}</h2>
 <p>${t('团队的预测模型里有一组线性波浪方程。我把它接进 Houdini 的 FLIP 流体求解器，想回答一个问题：如果由公式决定水往哪里流，粒子模拟出的三维水面能跟上公式里的浪峰吗？','The team’s forecast model rests on a set of linear wave equations. I wired them into Houdini’s FLIP fluid solver to ask one question: when the equations decide where the water flows, does the particle surface keep up with the crest they predict?')}</p></header>
 <ol class="v06-process"><li><strong>${t('求出波面和流速','Solve the wave')}</strong>${t('每 1/48 秒用公式推进一次水面高度 η 和速度势 ψ（描述水怎样流动的量），再把它延伸到水下，得到每个位置应有的流速。','Every 1/48 s, step the surface height η and velocity potential ψ (which describes how the water moves). Extending ψ below the surface gives the target flow at every point.')}</li>
 <li><strong>${t('写入 FLIP 速度网格','Write the velocity grid')}</strong>${t('这是我改动的环节：在 Houdini 自带的压力求解之后、粒子移动之前，把公式算出的流速写进有水的网格。','My change sits after Houdini’s pressure solve and before its particle update. The corrected velocity is written into the wet grid cells.')}</li>
 <li><strong>${t('从粒子读回水面','Measure the particle surface')}</strong>${t('FLIP 照常处理碰撞、补粒子和生成液面。再把结果放回同一坐标系，逐帧测量水面升降。','FLIP handles collisions, reseeding and surface reconstruction. I measure the resulting rise and fall at matched world positions in each frame.')}</li></ol>
 <div class="v06-choices" role="group" aria-label="${t('选择片段','Choose a clip')}">${[[1092,t('开阔水面','Open water')],[1121,t('近岸遮挡','Occluded shoreline')]].map(([id,name])=>`<button type="button" data-v06-clip="${id}" aria-pressed="${id===start}">${name}</button>`).join('')}</div>
 <div class="v06-lab"><div class="v06-player">
 <div class="v06-image" style="--cut:${split}%"><canvas width="480" height="270" role="img" aria-label="${t('同一帧的原生和方程驱动水面','Native and equation-driven surfaces at the same frame')}"></canvas>
 <span class="v06-left">${t('原生缓存','Native cache')}</span><span class="v06-right">${t('方程驱动','Equation-driven')}</span>
 <i class="v06-bar" aria-hidden="true"><b>↔</b></i><input data-v06-cut type="range" min="0" max="100" value="${split}" aria-label="${t('拖动分隔线，对照两种水面','Drag the divider to compare surfaces')}"></div>
 <div class="wr-scrub v06-scrub"><button type="button" data-v06-play></button><input data-v06-seek type="range" min="${start}" max="${start+24}" value="${start+offset}" aria-label="${t('两侧共同的模拟帧','Shared simulation frame')}"><output data-v06-frame></output></div>
 <p class="v06-caption">${t('拖中线看同一处浪脊，拖时间轴看它怎样移动。两侧使用相同的相机、灯光和材质，每段含首尾共 25 帧。','Drag the divider over a crest, then scrub to follow it. Both sides use the same camera, lights and material. Each clip has 25 frames including both endpoints.')}</p><span data-v06-status role="status"></span></div>
 <aside class="v06-read"><h3>${t('这一帧，水面相差多少？','How far apart are the surfaces?')}</h3>
 <dl><div><dt>${t('方程驱动的 FLIP 与原生缓存','Equation-driven FLIP vs native cache')}</dt><dd data-v06-cache>—</dd></div><div><dt>${t('方程驱动的 FLIP 与公式目标','Equation-driven FLIP vs equation target')}</dt><dd data-v06-target>—</dd></div></dl>
 <p>${t('两组都先减去各自的起始水位，只比较之后的升降；在两边都有水面的位置上，取差值的均方根（RMS，可理解为典型差距）。所以起始帧读数为零。','Each surface is measured relative to its own starting level. The readout is the root-mean-square difference in rise or fall across shared valid positions, starting at zero.')}</p></aside></div>
 <p class="v06-finding">${t('目前进展：两个场景重新打开后，都能完整复现 48 个模拟子步。一秒结束时，粒子水面和公式目标还差约 53 mm（开阔水面）和约 77 mm（近岸）。下一步要查清，近岸边界和浪花破碎的地方是怎样把差距累积起来的。','Both Houdini scenes reproduced all 48 FLIP substeps after reopening. After one second the RMS difference in surface rise between FLIP and the equation target reached about 53 mm in the open-water clip and about 77 mm in the shoreline clip. I am investigating how boundary flow and breaking water contribute to these differences.')}</p>
 <details class="v06-more"><summary>${t('先用规则波检验公式','Check the equations on a regular wave')}</summary>
 <p>${t('等深水槽实测：0.25 秒时，左右行波的峰位各移动约 0.439 m，静水运行一秒保持零漂移。下图可切换传播方向，观察对应解析解。','In the constant-depth tank, the measured crest traveled about 0.439 m in either direction at 0.25 s. Still water showed zero drift over one second. Change direction below to explore the analytical solution.')}</p>${wave}</details>
 <a class="v06-doc" href="${archiveAsset('studies/solver.pdf')}" target="_blank" rel="noopener">${t('阅读求解器接入实验记录','Read the solver integration notes (Chinese)')} ↗</a></section>`;
}

function wireHoudiniSolver(section){
 const state=v06View, pick=s=>section.querySelector(s);
 const surface=pick('canvas'), painter=surface.getContext('2d'), range=pick('[data-v06-seek]'), cut=pick('[data-v06-cut]'), play=pick('[data-v06-play]');
 const buttons=Array.from(section.querySelectorAll('[data-v06-clip]')), sheets=new Map();
 let revision=0, live=true, timer, running=false, loaded=null;
 function stop(){running=false;clearTimeout(timer);play.textContent=t('播放','Play');play.setAttribute('aria-pressed','false')}
 function getSheet(start,group){
   const key=start+'-'+group;
   if(!sheets.has(key)){
     const img=new Image();
     const ready=new Promise((ok,fail)=>{img.onload=()=>ok(img);img.onerror=()=>{sheets.delete(key);fail(new Error('solver sheet'))}});
     sheets.set(key,ready);img.src=archiveAsset('studies/solver-v06/'+key+'.webp');
   }
   return sheets.get(key);
 }
 function drawCut(){
   pick('.v06-image').style.setProperty('--cut',state.split+'%');
   pick('.v06-left').hidden=state.split<15;pick('.v06-right').hidden=state.split>85;
   cut.setAttribute('aria-valuetext',t('原生画面占 '+state.split+'%','Native surface '+state.split+'%'));
   if(!loaded)return;
   const {image,row}=loaded, width=surface.width,height=surface.height,edge=Math.round(width*state.split/100);
   painter.drawImage(image,width,row*height,width,height,0,0,width,height);
   if(edge)painter.drawImage(image,0,row*height,edge,height,0,0,edge,height);
 }
 async function frame(){
   const version=++revision,{start,offset}=state;
   range.min=start;range.max=start+24;range.value=start+offset;
   try{
     const image=await getSheet(start,Math.floor(offset/5));
     if(!live||version!==revision)return false;
     loaded={image,row:offset%5};drawCut();
     const [cache,target]=v06Scores[start][offset];
     pick('[data-v06-cache]').textContent=cache.toFixed(2)+' mm';pick('[data-v06-target]').textContent=target.toFixed(2)+' mm';
     pick('[data-v06-frame]').value=t('帧 ','Frame ')+(start+offset)+' · '+(offset/24).toFixed(2)+' s';range.setAttribute('aria-valuetext',pick('[data-v06-frame]').value);
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.v06Clip)===start)));
     pick('[data-v06-status]').textContent='';
     if(running&&offset%5===3&&offset<20)getSheet(start,Math.floor(offset/5)+1).catch(()=>{});
     return true;
   }catch(e){if(live&&version===revision){stop();pick('[data-v06-status]').textContent=t('画面未载入，可拖动时间轴重试。','Image could not load. Scrub to retry.')}return false}
 }
 function advance(){if(!running||!live)return;timer=setTimeout(async()=>{state.offset=(state.offset+1)%25;if(await frame())advance()},1000/24)}
 play.onclick=()=>{if(running){stop();return}running=true;play.textContent=t('暂停','Pause');play.setAttribute('aria-pressed','true');advance()};
 buttons.forEach(b=>b.onclick=()=>{stop();state.start=Number(b.dataset.v06Clip);frame()});
 cut.oninput=()=>{state.split=Number(cut.value);drawCut()};
 range.oninput=()=>{stop();state.offset=Number(range.value)-state.start;frame()};
 const hide=()=>{if(document.hidden)stop()};
 document.addEventListener('visibilitychange',hide);
 const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()},{rootMargin:'120px'});observer.observe(surface);
 stop();frame();
 return ()=>{live=false;stop();observer.disconnect();sheets.clear();document.removeEventListener('visibilitychange',hide)};
}

function solverExperiment(){
  const solver=`<div class="solver-wave"><h3>${t('求解器示意 · 改变初始速度势','Solver illustration · change the initial velocity potential')}</h3><p>${t('解析示意采用 0.8 m 水深、2 m 波长与 2 cm 振幅。保持初始波形一致，反转速度势，看同一波峰向哪里移动。','This analytic example uses 0.8 m depth, a 2 m wavelength and 2 cm amplitude. Reverse the initial potential and follow the same crest.')}</p>
  <select aria-label="${t('传播方向','Propagation direction')}"><option value="1">${t('向右','Rightward')}</option><option value="-1">${t('向左','Leftward')}</option></select><svg viewBox="0 0 240 60" role="img" aria-label="${t('规则波剖面','Regular wave profile')}"><path d="M0 30H240" stroke="#aaa"/><polyline fill="none" stroke="#304bc6" stroke-width="2"/></svg><label class="archive-time">${t('时间','Time')}<input type="range" min="0" max="100" value="25"><output></output></label></div>`;
  return houdiniSolverSection(solver);
}

function reconstructionMaterials(){
  const papers=studyPapers([
    ['capacity',t('相机覆盖、环境与采集预算','Camera coverage, environment and capture budget'),'EN · 3 pp.'],
    ['validation-07',t('验证场景 07 · 逐帧比较','Validation scene 07 · frame-by-frame comparison'),'EN · 16 pp.'],
    ['five-experiments',t('五组模型实验与结果','Five reconstruction experiments and their results'),'EN · 24 pp.']
  ]);
  return '<div id="study-materials">'+studyReader(t('研究资料与报告','Presentations and research reports'),[],'water-slides',9,papers+'<a href="'+archiveAsset('studies/water-report.pdf')+'">'+t('阅读两页研究报告','Read the two-page research report')+' ↗</a>')+'</div>';
}
function reconstructionEvidence(){
  const panels=[['surface',t('水面对照','Surfaces')],['camera',t('相机输入','Cameras')],['profile',t('剖线读数','Transect')]];
  const viewGroups=[
    [t('单张高度图','Single maps'),[['reference',t('参考','Reference')],['reconstruction',t('重建','Reconstruction')],['delta',t('高度差','Height difference')]]],
    [t('滑动对照','Wipe comparisons'),[['plan',t('俯视对照','Plan wipe')],['split',t('线框对照','Wireframe wipe')]]]
  ];
  const sampleButtons=window.oceanSamples.frames.map((frame,i)=>
    '<button type="button" data-sample="'+i+'"><canvas aria-hidden="true"></canvas><span>'+frame.id+'</span><small data-cell-delta></small></button>'
  ).join('');
  return `<section class="case-demo paper-lab" id="paper-evidence" data-reconstruction-lab data-tile-interactive aria-label="${t('水面重建交互图','Interactive surface reconstruction')}">
    <div class="paper-panel-switch" role="group" aria-label="${t('查看同一采样帧','Inspect the same sample frame')}">
      ${panels.map(([key,title])=>`<button type="button" data-paper-panel="${key}" aria-controls="evidence-${key}" aria-pressed="${paperState.panel===key}">${title}</button>`).join('')}
    </div>
    <div class="paper-workbench" data-panel="${paperState.panel}">
    <section class="paper-surface" id="evidence-surface" aria-labelledby="paper-map-title">
    <div class="paper-tools"><h2 id="paper-map-title">${t('水面对照','Surface comparison')}</h2>
      <div class="paper-view-tools">${viewGroups.map(([group,views])=>`<div class="folio-modes" role="group" aria-label="${group}">${views.map(([key,label])=>`<button type="button" data-map="${key}">${label}</button>`).join('')}</div>`).join('')}</div>
      <label class="paper-view-select">${t('水面视图','Surface view')} <select data-paper-map-select>${viewGroups.map(([group,views])=>`<optgroup label="${group}">${views.map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</optgroup>`).join('')}</select></label>
    </div>
    <p class="card-try">${t('选一帧，在对照视图中把分隔线拖过波峰，比较同一处的起伏。','Pick a frame and drag the divider across a crest in either wipe view to compare its shape.')}</p>
    <figure class="paper-plate">
      <figcaption><span>${t('平缓海况 · 重建结果','Gentle sea · reconstruction')}</span><strong data-frame-label></strong></figcaption>
      <div class="paper-map" style="view-transition-name:project-reconstruction" role="group" aria-label="${t('水面高度对照','Matched surface heights')}">
        <canvas data-main-map aria-hidden="true"></canvas><canvas data-reference-map aria-hidden="true"></canvas>
        <span class="paper-cross" aria-hidden="true"></span><i class="paper-point" aria-hidden="true"></i>
        <span class="split-mark" aria-hidden="true"></span>
        <input class="split-input" type="range" min="0" max="100" aria-label="${t('参考水面占比','Reference surface share')}">
      </div>
      <div class="paper-map-key"><span data-map-names></span><span><i data-color-scale></i><span data-map-scale></span></span></div>
    </figure>
    </section>
    <section class="gentle-input" id="evidence-camera" aria-labelledby="gentle-input-title"><div><h3 id="gentle-input-title">${t('相机原始画面','Camera input')}</h3>
      <label class="paper-camera-select">${t('输入机位','Camera')} <select data-gentle-camera>${gentleCameras.map(([id])=>`<option value="${id}" ${paperState.camera===id?'selected':''}>camera${id}</option>`).join('')}</select></label>
      <p data-gentle-calibration></p></div><figure><div class="gentle-picture" role="img" data-gentle-picture></div><figcaption data-gentle-caption></figcaption></figure></section>
    <section class="paper-section" id="evidence-profile" aria-label="${t('沿剖线读数','Height along the transect')}">
      <div class="paper-section-title"><h3>${t('沿剖线读数','Height along the transect')}</h3><span>${t('第 23 行 · 场景单位','Row 23 · scene units')}</span></div>
      ${transectChart()}
    </section>
    </div>
    <div class="paper-strip-head"><h3>${t('同一位置在九帧里的高度差','The same spot across nine frames')}</h3><span data-strip-location></span>
      <label>${t('采样帧','Frame')} <select data-gentle-frame>${window.oceanSamples.frames.map((f,i)=>`<option value="${i}">${f.id}</option>`).join('')}</select></label></div>
    <div class="paper-strip" role="group" aria-label="${t('选择采样帧','Select a sample frame')}">${sampleButtons}</div>
    <div class="view-share paper-share"><span data-mean></span>
      <button type="button" data-share-paper>${t('复制此视图链接','Copy link to this view')}</button>
      <span role="status" data-share-status></span><input type="text" readonly hidden data-share-url aria-label="${t('此视图链接','Link to this view')}">
    </div>
  </section>`;
}

function reconstructionEvidenceNotes(){
  return `<details class="paper-sample-notes" data-tile-interactive><summary>${t('操作与样本来源','Guide & sources')}</summary>
<aside class="try-demo ocean-hint"><h2>▸ ${t('试一试','Try the demo')}</h2><ol>
    <li>${t('选第 1049 帧，在「参考」「重建」「高度差」之间切换。白色圆点始终标在同一个格点。','Select frame 1049 and switch between Reference, Reconstruction and Height difference. The white marker stays on the same grid cell.')}</li>
    <li>${t('沿剖线拖动读数点，下方九帧会一起更新。指向一帧可预览，点选可固定并分享。','Drag the probe along the transect to read the same cell across nine frames. Hover to preview a frame, or select it to keep and share the view.')}</li>
  </ol></aside>
  <section class="ocean-notes paper-notes"><div>
    <h2>${t('这条剖线穿过了什么？','What does this transect cross?')}</h2>
    <p>${t('在第 23 行、第 58 列，第 1049 帧的参考高度为 −0.060，重建高度为 +0.362。重建多出一个凸起。选中第 1061 帧再看，同一格的高度差已从 +0.422 降到 +0.006。','At row 23, column 58 in frame 1049, the reference sits at −0.060 and the reconstruction reaches +0.362. A crest appears in the reconstruction. Select frame 1061 and the difference at that cell falls from +0.422 to +0.006.')}</p>
    <h3>${t('从重建到预测','From reconstruction to forecasting')}</h3>
    <p>${t('每一帧都用同一时刻的参考水面检验重建。预测要回答另一个问题：只给定过去的观测，能否预报下一段时间的波峰位置和高度？这需要留出后续帧单独验证。','Each reconstruction is checked against the reference surface at the same instant. Forecasting asks whether earlier observations can predict the positions and heights of later crests. Testing that requires holding out future frames.')}</p></div>
    <aside><h3>${t('关于这些样本','About these samples')}</h3><p>${t('公开序列共 96 帧，本页抽取 9 帧。水面切成 75 × 43 的网格，高度精确到 0.001 场景单位。斜纹处缺少可比较的数据。「平均相差」是两张水面都有数据的格点上，高度差绝对值的平均。','This page samples 9 of the 96 published frames. The surface is split into a 75 × 43 grid, with heights rounded to 0.001 scene units. Hatching marks cells with nothing to compare. The mean difference averages the absolute height difference over cells where both surfaces have data.')}</p>
    <a href="${actualDemo()}" target="_blank" rel="noopener">${t('在 OceanScope 查看完整序列','Explore the full sequence in OceanScope')} ↗</a><a href="${oceanRepo}" target="_blank" rel="noopener">${t('公开样本与来源','Public samples and sources')} ↗</a></aside>
  </section></details>`;
}

function paperResultsLink(id){
  return `<a class="paper-results-link" href="#${id}"><span>${t('直接看结果','View results')}</span> <i aria-hidden="true">↓</i></a>`;
}
function paperContents(groups=[
    ['study-overview',t('研究概览','Study overview'),[['reconstruction-demo',t('50 秒重建演示','50-second demo')]]],
    ['data-generation',t('训练数据','Training data'),[
      ['coastal-slides',t('多机位同步图解','Synchronized views')],['capture-outputs',t('数据清单','Data inventory')],
      ['parameter-comparison',t('五组参数视频','Parameter sweeps')],['capture-setup',t('机位与环境','Cameras and lighting')],
      ['capture-review',t('版本对照与测速','Revisions and timings')]]],
    ['model-pipeline',t('模型流程','Model pipeline'),[['model-experiments',t('四条实验路线','Four pipeline tests')]]],
    ['model-results',t('结果对照','Results'),[['wr-pane-0',t('逐帧重建','Frame comparisons')],['wr-pane-1',t('半秒与一秒预测','0.5 s and 1 s forecasts')]]],
    ['houdini-solver',t('Houdini 求解器实验','Houdini solver study')],
    ['study-materials',t('研究资料','Research materials')]
  ],title){
  const link=([id,label])=>`<a data-astro-reload href="#${id}"><span>${label}</span></a>`;
  return `<nav class="paper-toc" aria-label="${title??t('论文目录','Paper contents')}">
    <div class="paper-toc-title">${title??t('论文目录','Contents')}</div>
    <button class="paper-toc-toggle" type="button" aria-expanded="false" aria-controls="paper-toc-list"><span>${t('目录','Contents')}</span><strong data-toc-current></strong><span class="paper-toc-chevron" aria-hidden="true">⌄</span></button>
    <ul id="paper-toc-list">${groups.map(([id,label,children])=>`<li>${link([id,label])}${children?`<ul>${children.map(item=>'<li>'+link(item)+'</li>').join('')}</ul>`:''}</li>`).join('')}</ul></nav>`;
}

function reconstructionCase(project){
  return `<div class="paper-layout">${paperContents()}<div class="paper-body">
  <header class="case-head ocean-head research-head" id="study-overview">
    <div class="ocean-status"><span>${t('在研论文','Paper in progress')}</span>${paperResultsLink('wr-pane-0')}</div>
    <h1>${project.title}</h1>
    <p>${t('我和导师及团队成员用同步的多机位视频重建运动海面的三维形状，再用此前的观测预测波峰的位置和高度。','My advisor, our team and I use synchronized camera views to reconstruct a moving sea surface in 3D. We then use earlier observations to forecast where its crests will travel and how high they will rise.')}</p>
    <div class="paper-contribution"><h2>${t('我的工作','My contribution')}</h2>
      <p>${t('我主要在 Houdini 中生成多机位视频、水面掩码和逐帧参考几何，也协助模型训练，参与了部分重建网络微调实验。','I generate the synchronized footage, water masks and per-frame reference meshes in Houdini. I also support model training and help fine-tune the reconstruction network in selected experiments.')}</p>
      <p>${t('我开发了 ','I built ')}<a href="${routes('ocean')}">OceanScope</a>${t('，供团队在同一帧叠合参考与重建水面，沿剖面测量波峰的高度差。',' so the team can overlay both surfaces at the same frame and measure height errors along a crest cross-section.')}</p>
    </div>
  </header>
  <section class="paper-overview" aria-labelledby="paper-overview-title"><h2 id="paper-overview-title">${t('如何从相机画面恢复海面？','How do camera views reveal the surface?')}</h2>
    <p>${t('浪尖会遮住后方的水面，反光也会随着视角移动。我们把不同相机在同一时刻拍到的画面对齐，用可见的水面估计深度，再把这些观测合成一张水面高度图。Houdini 保留了同一时刻的模拟几何，因此可以逐帧检查模型恢复了哪些波峰，又在哪里把尖锐的浪脊抹平了。','A crest can hide the water behind it, and reflections shift with the viewpoint. We align images taken at the same instant, estimate the depth of the visible water and combine the observations into a surface height map. The simulation gives us a reference for each frame, so we can see which crests the model recovers and where it smooths away a sharp ridge.')}</p>
    <p>${t('短时预测实验只使用此前的观测，向前推演最多一秒，再与随后时刻的模拟水面比较。下面这段演示聚焦重建。先看波峰的运动，再看相机输入，最后沿一条剖线检查误差。','For short-term forecasting, we use only earlier observations to predict the surface up to one second ahead, then compare it with the simulation at that later instant. The demo below focuses on reconstruction. Follow a moving crest, see the camera views behind it, then inspect the error along a cross-section.')}</p>
    ${chapterPlayer('reconstruction-demo',t('重建演示 · 50 秒','Reconstruction demo · 50 seconds'),'studies/water-review',[
      [0,t('参考与重建','Reference and reconstruction'),t('两边播放同一时刻的水面。跟住一个波峰，看它在两幅画面里的位置和高度。','Both surfaces play in sync. Follow a crest and compare its position and height in the two views.')],
      [8,t('同步机位','Synchronized views'),t('三个机位从不同方向观察同一片浪。下方的模拟水面给出了这一帧的参考形状。','Three cameras observe the same wave from different angles. The simulated surface below shows the reference shape for this frame.')],
      [18,t('波峰细节','Crest detail'),t('同一区域放大后，可以看到重建保留了主波峰，但细小的浪脊变得更平滑。','The close-up shows the main crest in both surfaces. Some finer ridges are smoother in the reconstruction.')],
      [26,t('高度误差','Height error'),t('这组数值汇总了两段验证序列。平均误差描述整体表现，局部形状还需要逐帧看。','These values summarize two validation sequences. The mean error describes overall performance. Individual frames show which features were lost.')],
      [34,t('剖面读数','Crest cross-section'),t('图上的亮线和右侧曲线对应同一条剖面。对齐波峰的位置，便能读出模型在这里估高或估低了多少。','The marked line and the plotted curves follow the same cross-section. Compare their heights at the crest to see the local over- or underestimate.')]
    ])}
  </section>
  ${generationSection()}
  ${waterModelFlow()}
  ${waterModelComparison()}
  ${waterResults()}
  ${solverExperiment()}
  ${reconstructionMaterials()}
  <nav class="case-path-links"><a href="${routes('ocean')}#ocean-flow">OceanScope →</a><a href="${routes('cv')}">CV →</a></nav></div></div>`;
}

const generationState={parameter:1,time:0,playing:null,scene:'A02',camera:0,view:null};
const generationFile=name=>siteBuild?siteAsset('generation/'+name):'../../public/generation/'+name;
function generationParameters(){
  return [
    ['amplitude_scale',t('风浪振幅缩放','Wind-wave amplitude scale'),['0.4','2.0','3.5']],
    ['wind_speed',t('风速','Wind speed'),['2','5','10']],
    ['wave_amplitude',t('定向波振幅','Directed-wave amplitude'),['0.025','0.125','0.35']],
    ['crest_width',t('波峰宽度','Crest width'),['1.12','4.48','8.96']],
    ['wave_direction',t('来波方向','Wave direction'),['−30°','0°','+30°']]
  ];
}
const coastalReader = {slide: 0, time: 0, playing: false};

function coastalPresentation(){
  const slides = [
    ['ring', 832, t('早期十二机位 · 阴天与晴天','Earlier 12-camera set · cloudy and sunny'),
      t('先选定一个机位，跟住同一个波峰。每对画面左边是阴天，右边是晴天。相机和水面几何完全相同，可以单独看出光照怎样改变水面的反光。','Pick one camera and follow a crest. In each pair the left image is cloudy and the right is sunny. The camera and the wave geometry are identical, so the changing reflections come from the light.')],
    ['geometry', 998, t('相机画面与三维网格','Camera views and 3D geometry'),
      t('上排三个机位从不同方向拍摄同一片水面，下方是同一帧的水面和礁石网格。暂停在浪尖经过礁石的一刻，就能把模型看到的反光和它要恢复的形状对应起来。','Three cameras look at the same water from different directions. Below them is the matching water and rock mesh. Pause as a crest passes a rock to connect the reflections in the images with the shape the model needs to recover.')],
    ['shore', 1350, t('礁岸场景 · 四组海况','Rocky coast · four sea states'),
      t('四个窗口使用同一台相机、同样的晴天光照和相同帧号。每组都调整了风速、风浪振幅缩放、局部波振幅、波峰宽度和来波方向。沿同一块礁石观察，可以比较不同参数组合产生的波形。','All four cases use the same camera, sunny lighting and frame numbers. Wind speed, wave amplitude scale, local wave scale, crest width and wave direction vary together. Use one rock as a landmark to compare the resulting crests.')],
    ['archive', 1350, t('早期 OceanBox · 九组海况','Earlier OceanBox study · nine sea states'),
      t('这九组来自早期 OceanBox 数据集。各组都用相同的机位标定，九格逐帧同步。选定同一位置，看不同参数组合如何改变波峰间距和运动方向。','These nine runs come from the earlier OceanBox dataset. They share one camera calibration and play frame for frame. Pick a spot in the grid and compare how the combinations affect crest spacing and direction.')]
  ];
  return `<article class="coastal-reader" id="coastal-slides" aria-labelledby="coastal-title">
    <div class="coastal-heading"><h3 id="coastal-title" lang="en">Coastal Water — Synchronized Visuals</h3><a href="https://docs.google.com/presentation/d/1e2qrh_iWwMzcvwN4btkYGqotjvW61IKCEWmVPIEVsco/present" target="_blank" rel="noopener">${t('查看原版幻灯片','Open original slides')} ↗</a></div>
    <div class="coastal-pages" role="group" aria-label="${t('选择演示页','Choose a slide')}">${slides.map(([key,,title],i)=>`<button type="button" aria-controls="coastal-${key}" aria-pressed="${coastalReader.slide===i}"><small>${String(i+1).padStart(2,'0')}</small>${title}</button>`).join('')}</div>
    ${slides.map(([key,height,title,detail],i)=>`<figure id="coastal-${key}" ${coastalReader.slide===i?'':'hidden'}>
      <video controls playsinline muted preload="none" width="1920" height="${height}" poster="${generationFile('coastal-water/'+key+'.webp')}" src="${generationFile('coastal-water/'+key+'.mp4')}" aria-label="${title}" aria-describedby="coastal-caption-${key}"></video>
      <figcaption id="coastal-caption-${key}">${detail}</figcaption></figure>`).join('')}
  </article>`;
}

function wireCoastalPresentation(section){
  const buttons = [...section.querySelectorAll('.coastal-pages button')];
  const panels = [...section.querySelectorAll('.coastal-reader figure')];
  const videos = panels.map(panel=>panel.querySelector('video'));
  let active = coastalReader.slide;
  let pending = coastalReader.time;
  let resume = coastalReader.playing;
  const current = videos[active];
  if(pending || resume){
    current.preload = 'metadata';
    current.onloadedmetadata = ()=>{
      if(pending) current.currentTime = Math.min(pending,current.duration);
      pending = 0;
      if(resume) current.play().catch(()=>{});
      resume = false;
    };
    current.load();
  }
  buttons.forEach((button,i)=>button.onclick=()=>{
    if(i===active) return;
    videos[active].onloadedmetadata = null;
    videos[active].pause();
    panels[active].hidden = true;
    buttons[active].setAttribute('aria-pressed','false');
    active = i;
    pending = 0;
    resume = false;
    panels[i].hidden = false;
    button.setAttribute('aria-pressed','true');
  });
  return ()=>{
    const video = videos[active];
    coastalReader.slide = active;
    coastalReader.time = pending || video.currentTime;
    coastalReader.playing = resume || (!video.paused && !video.ended);
    video.onloadedmetadata = null;
    video.pause();
  };
}


function captureInventory(){
  const rows=[
    [t('多视角 RGB','Multiview RGB'),t('400 张试帧','400 preview images'),t('4,800 张 PNG','4,800 PNGs'),t('不同机位观察同一时刻的浪尖，作为重建输入。','Synchronized views of a crest provide the reconstruction input.')],
    [t('水面掩码','Water masks'),t('400 张，与 RGB 逐张配对','400 masks paired with RGB'),t('4,800 张二值 PNG','4,800 binary PNGs'),t('区分水面、岸滩和天空，限定参与评估的像素。','Identify water pixels and exclude shore and sky from evaluation.')],
    [t('物理场与可见性','Fields and visibility'),t('密集礁岸场景首、中、尾共 24 帧','24 frames from the dense-reef scene, over three windows'),t('每帧 3 份 NPZ，共 720 份','3 NPZs per frame, 720 total'),t('共享同一份水面、距离场和速度，并记录各机位能看到哪些位置。','Reference surface, signed distances, velocities and camera visibility tie every view to the same simulation.')],
    [t('标定与时标','Calibration and timing'),t('20 组，共 400 个机位','400 camera poses in 20 scenes'),t('20 台相机及 240 个帧时刻','20 cameras and 240 timestamps'),t('把同一空间点投影到不同机位，按帧对齐输入和参考。','Project a surface point into different views and match each observation to its reference frame.')],
    [t('回放视频','Review clips'),t('密集礁岸场景三段，每段 8 帧、20 机位','Three 8-frame windows from the dense-reef scene, 20 cameras'),t('20 条 RGB 和 20 条掩码 MP4','20 RGB and 20 mask MP4s'),t('在连续帧中检查波峰运动、遮挡和掩码边缘。','Check crest motion, occlusion and mask boundaries over time.')]
  ];
  const headings=[t('数据','Output'),t('已核验的样本','Verified samples'),t('单场 10 秒交付规格','Per 10-second scene'),t('在研究中的用途','Research use')];
  return `<article id="capture-outputs"><h3>${t('我生成了哪些训练数据？','What training data did I generate?')}</h3><p>${t('以同一帧为单位读这张表。20 台相机各有一张画面和一张掩码，它们共享同一个三维水面。第 1003 帧是首批 20 个场景的试渲染帧，正式交付的是第 1097–1336 帧。','Start with one instant. Each of the 20 cameras contributes an image and a mask, and all 20 views share one 3D surface. Frame 1003 is the test render checked across the first 20 scenes; frames 1097–1336 are the delivered range.')}</p>
    <div class="capture-table-wrap" role="region" tabindex="0" aria-label="${t('训练数据清单','Training data inventory')}"><table class="capture-table"><thead><tr>${headings.map(s=>'<th scope="col">'+s+'</th>').join('')}</tr></thead><tbody>${rows.map(([name,...cells])=>`<tr><th scope="row">${name}</th>${cells.map((s,i)=>'<td data-heading="'+headings[i+1]+'">'+s+'</td>').join('')}</tr>`).join('')}</tbody></table></div></article>`;
}

const captureView={topic:0,shore:'C01',wipe:50,metric:0};

function captureEvolution(movie){
  const topics=[t('海面','Water'),t('机位','Cameras'),t('岸滩与天空','Shore and sky')];
  const clip=(title,name,caption)=>`<figure><h4>${title}</h4>${movie(name,title)}<figcaption>${caption}</figcaption></figure>`;
  return `<div class="capture-evolution"><h4>${t('从早期试验到当前采集','From early tests to the current capture')}</h4>
    <div class="capture-switch" role="group" aria-label="${t('选择对照主题','Choose a comparison')}">${topics.map((s,i)=>`<button type="button" data-capture-topic="${i}" aria-controls="capture-topic-${i}" aria-pressed="${captureView.topic===i}">${s}</button>`).join('')}</div>
    <div id="capture-topic-0" ${captureView.topic!==0?'hidden':''}><div class="capture-pair">
      ${clip(t('早期 · 九组水面','Earlier · nine wave recipes'),'coastal-water/archive',t('早期 OceanBox 同步回放。跟住一个浪尖，比较同一机位的九组海况。','Follow a crest through the nine earlier OceanBox runs, synchronized from the same camera.'))}
      ${clip(t('当前原型 · 浪与礁岸','Current prototype · water and reef'),'d01-windows',t('密集礁岸场景的 1 号低位机位。三栏从第 1097、1213、1329 帧开始，各取 8 帧，上排是 RGB，下排是几何掩码。看浪尖经过礁石时水面边界怎样移动。','Low camera 1 in the dense-reef scene. The three windows start at frames 1097, 1213 and 1329 and cover eight frames each. Follow the water boundary past a rock in the RGB images and geometry masks.'))}</div></div>
    <div id="capture-topic-1" ${captureView.topic!==1?'hidden':''}><div class="capture-pair">
      ${clip(t('早期 · 六机位同步回放','Earlier · six synchronized views'),'six-views',t('在六幅画面里找同一条浪脊。随后的十二机位试验绕水面一周，增加了观察方位。','Find the same ridge in six views. The later twelve-camera ring added viewing directions around the surface.'))}
      <figure><h4>${t('当前 · 同一帧的低位与远景','Current · low and distant views')}</h4><div class="capture-angles">${['K01','K19'].map(k=>`<div><img loading="lazy" src="${generationFile('D02-'+k+'.webp')}" width="688" height="384" alt="${k==='K01'?t('低位机位','Low camera'):t('远景机位','Distant camera')} · ${t('第 1003 帧','frame 1003')}"><span>${k==='K01'?t('低位机位','Low camera'):t('远景机位','Distant camera')}</span></div>`).join('')}</div><figcaption>${t('密集礁岸。低位读浪面细节，远景读整段岸线。在本节的机位图上可以点开全部 20 个视角。','Dense reef. The low camera resolves the wave face and the distant camera shows the coastline. Use the rig map in this section to inspect all 20 views.')}</figcaption></figure></div></div>
    <div id="capture-topic-2" ${captureView.topic!==2?'hidden':''}><div class="capture-pair"><figure><h4>${t('岸滩 · 同一镜头的两版铺石','Shore · two versions of the same beach')}</h4>
      <label class="shore-choice">${t('岸滩','Beach')} <select data-shore-choice>${[['B01',t('无礁缓坡','Reef-free slope')],['C01',t('稀疏礁岸','Sparse reef')],['D01',t('密集礁岸','Dense reef')]].map(([id,label])=>`<option value="${id}" ${captureView.shore===id?'selected':''}>${id} · ${label}</option>`).join('')}</select></label>
      <div class="shore-wipe" style="--shore-split:${captureView.wipe}%"><img data-shore-old width="622" height="350" src="${generationFile('shore/'+captureView.shore+'-v13.webp')}" alt="${t('V13 较均匀的铺石','V13 evenly scattered pebbles')}"><img data-shore-new width="622" height="350" src="${generationFile('shore/'+captureView.shore+'-v14.webp')}" alt="${t('V14 成片的砾带与裸沙','V14 gravel patches and exposed sand')}"><i aria-hidden="true"></i></div>
      <label class="shore-control">${t('第 14 版','Version 14')} <input type="range" min="0" max="100" value="${captureView.wipe}" data-shore-wipe aria-label="${t('第 14 版画面占比','Share of version 14 image')}"> ${t('第 13 版','Version 13')}</label>
      <figcaption>${t('同一场景、晴天、第 1003 帧。拖动分界线，看第 14 版怎样在碎石之间留下成片裸沙。','Same beach, sunny light, frame 1003. Move the divider to see where version 14 opens up patches of sand between pebbles.')}</figcaption></figure>
      ${clip(t('天空 · 固定几何，切换光照','Sky · same geometry, different light'),'coastal-water/ring',t('每对画面左阴右晴。早期同一段水面渲染两遍，单独检验反光的变化。当前首批 20 景各固定一份 HDR，共 20 种天空，整段回放中的光照一致。','Each pair is cloudy on the left and sunny on the right. Rendering the same water twice isolated changes in reflection. The current batch uses 20 HDR skies, with one held fixed throughout each scene.'))}</div></div>
    </div>`;
}


// F1003 release measurements. RGB seconds cover all 20 views. Hours are projected per scene.
const captureRuns = [
  ["A01", 248.4, 27.5, 43.8, 2.2],
  ["A02", 116.9, 21.9, 38.5, 1.2],
  ["A03", 165.7, 24.4, 36.7, 1.3],
  ["A04", 147.4, 23.6, 36.1, 1.2],
  ["B01", 374.6, 40.5, 91.7, 6.1],
  ["B02", 137.9, 22.1, 30.5, 1.8],
  ["B03", 156.7, 20.1, 23.8, 1.8],
  ["B04", 140.0, 18.6, 23.2, 1.7],
  ["C01", 805.1, 37.0, 30.1, 2.7],
  ["C02", 228.7, 27.4, 24.9, 2.0],
  ["C03", 165.3, 22.7, 34.4, 1.9],
  ["C04", 158.1, 20.6, 26.0, 1.9],
  ["C05", 165.5, 20.6, 24.4, 1.9],
  ["A05", 156.0, 19.7, 22.3, 1.9],
  ["D01", 241.8, 28.7, 25.7, 3.2],
  ["D02", 151.0, 20.0, 23.7, 2.6],
  ["D03", 154.5, 19.6, 24.2, 2.5],
  ["D04", 204.5, 26.0, 24.0, 2.8],
  ["D05", 209.3, 26.5, 25.6, 2.5],
  ["B05", 176.0, 23.1, 23.3, 2.7]
];
// HDR sky maps are named by their source files; show what they look like instead
const skyName=file=>{const f=String(file||'');return /cloudy/.test(f)?t('多云天空','Partly cloudy sky'):/sunset/.test(f)?t('日落天空','Sunset sky'):/afternoon/.test(f)?t('午后天空','Afternoon sky'):/mud road|clear/.test(f)?t('晴空','Clear sky'):f};
function captureBenchmarks(){
  const metrics=[t('20 机位 · 实测','20 views · measured'),t('48 机位 · 早期实测','48 views · earlier test'),t('10 秒交付 · 估算','10-second delivery · estimate')];
  const env=[t('开阔海面','Open water'),t('无礁缓坡','Reef-free slope'),t('稀疏礁岸','Sparse reef'),t('密集礁岸','Dense reef')];
  const examples=captureRuns.filter(([id])=>['A01','B01','C01','D01'].includes(id));
  const series=[examples.map(row=>row[1]),[8.3,13.8,14.4,14.7],examples.map(row=>row[2])];
  const units=[t('秒 / 20 个视角','s / 20 views'),t('秒 / 视图帧','s / view-frame'),t('小时 / 场','h / scene')];
  const notes=[
    t('当前版，在一台 RTX 4080 SUPER 上渲染第 1003 帧。每个数是 20 个视角的 RGB 总耗时，688 × 384、128 spp。物理场、掩码和编码另计。','Current release on one RTX 4080 SUPER at frame 1003. Each bar times RGB rendering for all 20 views at 688 × 384 and 128 spp. Fields, masks and encoding are timed separately.'),
    t('早期第 15 版在四种环境下合批渲染的实测，每个数是生产报告中的每视图帧耗时。旧规格为 48 机位、晴阴两遍、854 × 480、128 spp。两版的分辨率、光照次数与计时口径各异。','The production report for the earlier version 15 timed batched rendering per view-frame across four environments. It used 48 cameras, two lighting conditions, 854 × 480 and 128 spp. The two releases use different resolutions, lighting counts and timing scopes.'),
    t('每场 240 帧，包括求解、渲染、场与掩码等环节。密集礁岸场景完整求解了 336 帧，正式区间首、中、尾各实测 8 帧，据此外推一场约 28.70 小时、16.44 GiB。','Budget for 240 delivered frames per scene, including solving, rendering, fields and masks. The dense-reef scene was solved over 336 frames. Three measured eight-frame windows from the delivery interval give an estimate of 28.70 hours and 16.44 GiB for that scene.')
  ];
  const rounds=[
    ['V8',t('撤回移礁试拍，恢复原礁，用远景机位复核同一帧。','Restored the original reef after a relocation test and reviewed it from distant cameras.')],
    ['V9 → V10 → V11',t('近岸、海侧、中距三轮机位对照。密集礁岸场景的同帧海面占比分别为 49.9%、86.7%、71.4%。中距构图保住了海面，也留下可辨认的露礁。','Three framing tests moved from nearshore to offshore to mid-distance. Water covered 49.9%, 86.7% and 71.4% of the dense-reef frame respectively. The middle distance kept both water and exposed reef in view.')],
    ['V13 → V14',t('在同帧岸滩原图上比较均匀铺石与断续砾带，为缓坡和两类礁岸分别保留裸沙。','Same-frame beach renders compared uniform scatter with broken gravel bands, leaving exposed sand on the slope and both reef coasts.')],
    ['V15 → V16 → V17',t('先核对四景晴阴的 384 张画面，再量化 48 台相机的共视。V17 提高远景机位并联合调整朝向，密集礁岸场景两个区域的相邻机位检查从 90/94 提高到 94/94。','First came 384 sunny and cloudy views of four scenes, then overlap checks for 48 cameras. V17 raised the distant views and fitted camera headings together. The dense-reef scene passed 90 of 94 adjacent-camera checks before the fit and all 94 after it.')],
    [t('20 机位版','20-camera release'),t('每景固定一份天空和 20 个视角。第 1003 帧共核对 400 对 RGB 与掩码，1,000 项邻机检查通过 996 项。稀疏礁岸和密集礁岸各有两项低于阈值。','Each scene now has a fixed sky and 20 views. At frame 1003 the team verified 400 RGB/mask pairs. Of 1,000 adjacent-camera checks, 996 passed. The sparse-reef and dense-reef scenes each had two below threshold.')]
  ];
  return `<article id="capture-review"><h3>${t('为什么选用当前采集方案？','Why use the current capture setup?')}</h3>
    <p>${t('这里选取有前后对照的九个历史版本，再对照当前 20 机位版。选择依据是水面在画面中占多少、相邻机位能否同时看见浪尖，以及一个场景能否在工作站预算内交付。真实水面的迁移效果仍待验证。','This comparison follows nine documented historical versions and the current 20-camera release. The team checked water coverage, whether adjacent cameras could see the same crest, and the cost of delivering a scene on a workstation. Transfer to real footage remains a separate test.')}</p>
    <p>${t('例如，同样采集 10 秒，早期第 15 版的 48 个机位在晴天、阴天下各渲染一次，每景要出 23,040 张 RGB。当前方案固定每景的天空，用 20 个机位生成 4,800 张 RGB，把采集覆盖分配到 20 个独立场景。两版都保留 240 个不同的水面时刻。','For a 10-second scene, the earlier version 15 rendered 48 views twice, once under each sky, for 23,040 RGB images. The current design holds the sky fixed and renders 20 views, or 4,800 images per scene, spreading coverage across 20 independent scenes. Both versions retain 240 distinct instants of wave motion.')}</p>
    <details><summary>${t('查看历次采集方案的改动','View changes across capture revisions')}</summary><ol class="capture-history">${rounds.map(([version,reason])=>`<li><strong>${version}</strong><span>${reason}</span></li>`).join('')}</ol></details>
    <h4>${t('采集测速与交付预算','Capture timings and delivery budget')}</h4>
    <div class="capture-switch" role="group" aria-label="${t('选择测速口径','Choose a timing measure')}">${metrics.map((m,i)=>`<button type="button" data-capture-metric="${i}" aria-controls="capture-metric-${i}" aria-pressed="${captureView.metric===i}">${m}</button>`).join('')}</div>
    ${series.map((values,i)=>`<div id="capture-metric-${i}" ${captureView.metric===i?'':'hidden'}><p>${notes[i]}</p><figure class="capture-bars"><figcaption>${metrics[i]} · ${units[i]}</figcaption><ul>${values.map((val,j)=>`<li><span>${env[j]}</span><i aria-hidden="true"><b style="width:${100*val/Math.max(...values)}%"></b></i><strong>${val.toFixed(1)}</strong></li>`).join('')}</ul></figure></div>`).join('')}
    <details><summary>${t('展开首批 20 个场景的测速记录','View timing records for all 20 scenes')}</summary><div class="capture-table-wrap" tabindex="0" role="region" aria-label="${t('20 景实测与预算','20-scene timings and budgets')}"><table class="capture-table"><thead><tr>${[t('场景','Scene'),t('20 视角 RGB · 实测秒','20-view RGB · measured s'),t('场数据 · 实测秒','Fields · measured s'),t('掩码 · 实测秒','Masks · measured s'),t('10 秒交付 · 估算小时','10-second delivery · estimated h')].map(n=>'<th scope="col">'+n+'</th>').join('')}</tr></thead><tbody>${captureRuns.map(([id,rgb,h,field,mask])=>`<tr><th scope="row">${id}</th>${[rgb,field,mask,h].map(n=>'<td>'+n.toFixed(1)+'</td>').join('')}</tr>`).join('')}</tbody></table></div></details>
    <p class="capture-source">${t('数据来源：团队的机位与岸滩实验档案、早期生产方案、密集礁岸场景的分段实测和 20 个场景的测速记录。','Sources: the team’s camera and beach studies, the earlier production report, the dense-reef benchmark and the timing log for all 20 scenes.')}</p></article>`;
}

function wireCaptureComparisons(section){
  function switchPanels(attribute,idPrefix,stateKey){
    const buttons=[...section.querySelectorAll('['+attribute+']')];
    buttons.forEach((button,i)=>button.onclick=()=>{
      captureView[stateKey]=i;
      buttons.forEach((item,j)=>{
        const panel=section.querySelector('#'+idPrefix+j);
        if(i!==j && !panel.hidden) panel.querySelectorAll('video').forEach(v=>v.pause());
        panel.hidden=i!==j;
        item.setAttribute('aria-pressed',String(i===j));
      });
    });
  }
  switchPanels('data-capture-topic','capture-topic-','topic');
  switchPanels('data-capture-metric','capture-metric-','metric');
  const shoreline=section.querySelector('.shore-wipe');
  const update=value=>{
    captureView.wipe=Math.round(Math.max(0,Math.min(100,value)));
    shoreline.style.setProperty('--shore-split',captureView.wipe+'%');
    slider.value=String(captureView.wipe);
  };
  const slider=section.querySelector('[data-shore-wipe]');
  slider.oninput=()=>update(Number(slider.value));
  const at=e=>{const rect=shoreline.getBoundingClientRect();update((e.clientX-rect.left)*100/rect.width)};
  shoreline.onpointerdown=e=>{if(e.button!==0)return;shoreline.setPointerCapture(e.pointerId);at(e)};
  shoreline.onpointermove=e=>{if(shoreline.hasPointerCapture(e.pointerId))at(e)};
  const choice=section.querySelector('[data-shore-choice]');
  choice.onchange=()=>{
    captureView.shore=choice.value;
    section.querySelector('[data-shore-old]').src=generationFile('shore/'+choice.value+'-v13.webp');
    section.querySelector('[data-shore-new]').src=generationFile('shore/'+choice.value+'-v14.webp');
  };
}


function generationSection(){
  const params=generationParameters(),[key]=params[generationState.parameter];
  const movie=(name,label)=>`<video controls playsinline preload="none" aria-label="${label}" poster="${generationFile(name+'.webp')}" src="${generationFile(name+'.mp4')}"></video>`;
  const sceneNames=[t('开阔海面','Open water'),t('无礁缓坡','Reef-free slope'),t('稀疏礁岸','Sparse reef'),t('密集礁岸','Dense reef')];
  return `<section id="data-generation" class="generation" aria-labelledby="gen-heading">
    <header><h2 id="gen-heading">${t('训练数据的生成','Training data generation')}</h2>
    <p>${t('我在 Houdini 里模拟一段海浪，再用多台虚拟相机同步渲染。每一帧都保留相机标定、水面掩码和三维网格。训练时，多视角画面是模型的输入，同一时刻的几何给出要恢复的水面形状。做预测时，后续帧的几何可以用来检验模型对下一段波动的估计。','I simulate a stretch of moving water in Houdini and render it from synchronized virtual cameras. For each frame I keep the camera calibration, water masks and 3D mesh. The images are inputs for training, and the mesh gives the surface the model should reconstruct at that instant. Later meshes let us check its forecast against the waves that actually followed in the simulation.')}</p>
    <p>${t('下一步是接入真实拍摄的水面视频。我们计划沿用相同的相机标定和时间对齐方式，把实拍多视角画面送进同一套流程，检验模型学到的波形在真实光照和遮挡下能恢复到什么程度。','Our next step is to bring in footage of real water. We plan to calibrate and synchronize the physical cameras, then use their footage in the same pipeline to test how well a model trained on simulated waves reconstructs water under real lighting and occlusion.')}</p></header>
    ${coastalPresentation()}
    ${captureInventory()}
    <article id="parameter-comparison" aria-labelledby="parameter-comparison-title" tabindex="-1"><h3 id="parameter-comparison-title">${t('五组参数，同帧对照','Five parameter sweeps, frame for frame')}</h3>
    <p>${t('每段视频只改一个参数，其余保持基准值。前两个参数调的是整片风浪的强弱；后三个控制一组定向波的高度、宽窄和来向。选一个参数，把低值、基准和高值停在同一帧比较。','Each clip changes one control and keeps the rest at baseline. The first two set how strong the overall wind waves are; the last three set the height, width and heading of one directed wave train. Pick a control and pause its low, baseline and high settings on the same frame.')}</p>
    <div class="gen-tools"><label>${t('海浪参数','Wave parameter')} <select data-gen-param>${params.map((p,i)=>`<option value="${i}" ${i===generationState.parameter?'selected':''}>${p[1]}</option>`).join('')}</select></label>
    <div class="gen-views" role="group" aria-label="${t('选择对比画面','Select comparison view')}">
      ${[['left',t('低值','Low')],['center',t('基准','Baseline')],['right',t('高值','High')]].map(([id,label])=>`<button type="button" data-gen-view="${id}">${label} <b></b></button>`).join('')}
      <button type="button" data-gen-view="all">${t('三栏并排','All three')}</button>
    </div></div>
    ${movie(key,params[generationState.parameter][1])}
    <p>${t('暂停在一处波峰，切换低值、基准和高值，比较同一帧的波形。也可以三栏并排观看。每段 10 秒，共 240 帧。','Pause on a crest and switch between low, baseline and high to compare the same frame. Select All three to see them side by side. Each clip is 10 seconds long at 24 fps.')}</p>
    ${researchNext(routes('research',edition,'inverse')+'&amp;point=2&amp;versus=5&amp;p05Frame=1193#inverse-replay',t('接着看 C3 与 C5 的海浪参数反演','Compare the C3 and C5 inverse wave replays'))}
    </article>
    <article id="capture-setup"><h3>${t('目前怎样采集一段海浪？','How do we capture a wave sequence today?')}</h3>
    <p>${t('当前方案覆盖 20 个场景。每景固定一个 HDR 环境和 20 台相机，低位、中低位、中高位、远景各 8、6、4、2 台。采集规格为每景 10 秒、24 fps、688 × 384；训练、验证、测试按整景划分为 12 / 4 / 4。','The current setup has 20 scenes. Each has one fixed HDR environment and 20 cameras across four bands: eight low, six lower-middle, four upper-middle and two distant. Each scene is specified at 10 seconds, 24 fps and 688 × 384. Whole scenes are split 12 / 4 / 4 for training, validation and testing.')}</p>
    <div class="gen-tools"><label>${t('环境','Environment')} <select data-gen-scene>${['A02','B02','C02','D02'].map((id,i)=>`<option ${id===generationState.scene?'selected':''} value="${id}">${sceneNames[i]}</option>`).join('')}</select></label>
    <label>${t('相机','Camera')} <select data-gen-camera>${Array.from({length:20},(_,i)=>`<option value="${i}" ${i===generationState.camera?'selected':''}>${t('机位 ','Camera ')}${i+1} · ${i<8?t('低位','Low'):i<14?t('中低位','Lower-middle'):i<18?t('中高位','Upper-middle'):t('远景','Distant')}</option>`).join('')}</select></label></div>
    <figure class="gen-rig"><div><img loading="lazy" width="688" height="384" data-gen-image alt=""><small>${t('原生渲染 · 第 1003 帧','Native render · frame 1003')}</small></div><figcaption><strong>${t('20 台相机的俯视位置','Camera positions from above')}</strong>
    <canvas class="gen-plan" width="600" height="270" data-gen-plan aria-hidden="true"></canvas><dl data-gen-readout></dl></figcaption></figure>
    ${captureEvolution(movie)}</article>
    ${captureBenchmarks()}</section>`;
}

function wireGeneration(section){
  const params=generationParameters(),selector=section.querySelector('[data-gen-param]');
  const releaseCoastal=wireCoastalPresentation(section);
  wireCaptureComparisons(section);
  const video=section.querySelector('#parameter-comparison video');
  const views=[...section.querySelectorAll('[data-gen-view]')];
  const narrow=matchMedia('(max-width:640px)');
  function showView(){
    const view=generationState.view??(narrow.matches?'center':'all');
    const [,title,levels]=params[generationState.parameter];
    video.classList.toggle('gen-single',view!=='all');
    video.style.objectPosition=view==='all'?'center':view;
    views.forEach((button,index)=>{
      const value=button.querySelector('b');
      if(value)value.textContent=levels[index];
      const selected=button.dataset.genView===view;
      button.setAttribute('aria-pressed',String(selected));
      if(selected)video.setAttribute('aria-label',title+' · '+button.textContent.trim());
    });
  }
  views.forEach(button=>button.onclick=()=>{generationState.view=button.dataset.genView;showView()});
  narrow.addEventListener('change',showView);
  showView();
  let pendingTime=generationState.time>0?generationState.time:null;
  let resume=false;
  video.onloadedmetadata=()=>{
    if(pendingTime!==null)video.currentTime=Math.min(pendingTime,video.duration);
    if(resume)video.play().catch(()=>{});
  };
  video.onseeked=()=>{pendingTime=null;generationState.time=video.currentTime};
  if(pendingTime!==null)video.preload='metadata';
  if(generationState.playing??(routeURL.hash==='#parameter-comparison')){
    video.muted=true;
    video.play().catch(()=>{}); // The native play control also works when autoplay is restricted.
  }
  video.ontimeupdate=()=>{if(pendingTime===null&&video.readyState>=1)generationState.time=video.currentTime};
  selector.onchange=()=>{
    resume=!video.paused||(pendingTime!==null&&resume);
    pendingTime=pendingTime??(video.readyState>=1||video.seeking?video.currentTime:generationState.time);
    generationState.time=pendingTime;
    generationState.parameter=Number(selector.value);
    const [key]=params[generationState.parameter];
    showView();video.poster=generationFile(key+'.webp');
    video.preload='auto';video.src=generationFile(key+'.mp4');video.load();
  };
  const scene=section.querySelector('[data-gen-scene]'),camera=section.querySelector('[data-gen-camera]');
  const frame=section.querySelector('[data-gen-image]'),out=section.querySelector('[data-gen-readout]');
  const controller=new AbortController();let rigs;
  const plan=section.querySelector('[data-gen-plan]'),ctx=plan.getContext('2d');
  let positions=[];
  function plot(cameras,index){
    const xs=cameras.map(c=>c[1]),zs=cameras.map(c=>c[3]);
    const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
    const scale=Math.min(492/(maxX-minX),207/(maxZ-minZ));
    positions=cameras.map(([,x,,z])=>[300+(x-(maxX+minX)/2)*scale,135-(z-(maxZ+minZ)/2)*scale]);
    ctx.clearRect(0,0,600,270);ctx.font='18px sans-serif';ctx.fillStyle='#666b78';
    ctx.fillText('+Z ↑',12,27);ctx.fillText('+X →',535,252);
    positions.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,i===index?9:5,0,Math.PI*2);ctx.fillStyle=i===index?'#163bda':'#777e8f';ctx.fill()});
    const [x,y]=positions[index];ctx.fillStyle='#1235b3';ctx.fillText(cameras[index][0],x+13,y+5);
  }
  plan.onclick=e=>{
    const rect=plan.getBoundingClientRect(),x=(e.clientX-rect.left)*600/rect.width,y=(e.clientY-rect.top)*270/rect.height;
    const distances=positions.map(([px,py])=>Math.hypot(px-x,py-y)),nearest=Math.min(...distances);
    if(nearest<24){camera.value=String(distances.indexOf(nearest));show()}
  };
  function show(){
    const id=generationState.scene=scene.value,index=generationState.camera=Number(camera.value);
    const key='K'+String(index+1).padStart(2,'0'),label=camera.selectedOptions[0].textContent;
    frame.src=generationFile(id+'-'+key+'.webp');frame.alt=scene.selectedOptions[0].textContent+' · '+label+' · '+t('第 1003 帧','frame 1003');
    if(!rigs)return;
    const rig=rigs[id],[,x,y,z,pitch,yaw,fov,cover]=rig.cameras[index];
    plot(rig.cameras,index);
    const band=index<8?t('低位','Low'):index<14?t('中低位','Lower-middle'):index<18?t('中高位','Upper-middle'):t('远景','Distant');
    const metrics=[[label,[x,y,z].join(' / ')+' m (X / Y / Z)'],[t('俯角 / 方位 / 水平视场','Tilt / heading / horizontal FOV'),[pitch,yaw,fov].map(n=>n+'°').join(' / ')],[t('海面占画幅','Water in frame'),(cover*100).toFixed(1)+'%'],[t('环境光 / 旋转','HDR environment / rotation'),skyName(rig.hdri)+' · '+t('旋转 ','rotated ')+rig.azimuth+'°']];
    out.replaceChildren(...metrics.flatMap(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;return [dt,dd]}));
  }
  scene.onchange=camera.onchange=show;show();
  fetch(generationFile('rigs.json'),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{rigs=data;show()}).catch(()=>{if(section.isConnected)out.textContent=t('机位读数暂不可用','Camera readings unavailable')});
  return ()=>{
    releaseCoastal();
    generationState.playing=!video.paused||(pendingTime!==null&&resume);
    generationState.time=pendingTime??video.currentTime;
    video.pause();
    narrow.removeEventListener('change',showView);
    controller.abort();
  };
}
// Colors share fixed limits across frames. Only the display interpolates between grid cells.
const heightStops=[[13,22,38],[25,44,82],[36,65,126],[62,101,197],[123,160,247],[218,233,255]];
const deltaStops=[[38,92,163],[108,164,205],[231,232,217],[214,151,112],[158,66,57]];
function paperTexture(canvas,index,layer,thumbnail=false){
  const {width:nx,height:nz}=window.oceanSamples;
  const a=window.oceanHeightGrid(index,'heightA'),b=window.oceanHeightGrid(index,'heightB');
  const scale=thumbnail?1:8, diff=layer==='delta';
  const w=canvas.width=(nx-1)*scale+1,h=canvas.height=(nz-1)*scale+1;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
  const stops=diff?deltaStops:heightStops;
  const values=a.map((v,i)=>!Number.isFinite(b[i])||!Number.isFinite(v)?NaN:diff?b[i]-v:layer==='a'?v:b[i]);
  for(let y=0;y<h;y++){
    const row=Math.min(nz-2,Math.floor(y/scale)),fy=y/scale-row;
    for(let x=0;x<w;x++){
      const col=Math.min(nx-2,Math.floor(x/scale)),fx=x/scale-col;
      const at=row*nx+col,v0=values[at],v1=values[at+1],v2=values[at+nx],v3=values[at+nx+1];
      const k=(y*w+x)*4;
      const near=values[Math.round(y/scale)*nx+Math.round(x/scale)];
      if(!Number.isFinite(near)){
        const hatch=(x+y)%(scale*2)<Math.max(1,scale/4)?8:0;
        pixels.data.set([17+hatch,34+hatch,48+hatch,255],k);continue;
      }
      const value=(1-fy)*(v0+(v1-v0)*fx)+fy*(v2+(v3-v2)*fx);
      const v=Number.isFinite(value)?value:near;
      const t=Math.min(1,Math.max(0,diff?(v+.12)/.24:(v+.45)/1.21))*(stops.length-1);
      const n=Math.min(stops.length-2,Math.floor(t)),mix=t-n;
      const interval=diff?.02:.04,iso=Math.abs(v/interval-Math.round(v/interval));
      const light=!thumbnail&&iso<.075?(1-iso/.075)*(diff?-18:17):0;
      for(let c=0;c<3;c++)pixels.data[k+c]=stops[n][c]+(stops[n+1][c]-stops[n][c])*mix+light;
      pixels.data[k+3]=255;
    }
  }
  ctx.putImageData(pixels,0,0);
}

function transectChart(){
  return `<div class="paper-trace-layout"><div><div class="paper-profile">
        <canvas aria-hidden="true"></canvas><input type="range" min="1" max="${window.oceanSamples.width}" aria-label="${t('剖线格点列号','Column along the transect')}">
      </div><div class="paper-profile-key"><span>${t('参考','Reference')}</span><span>${t('重建','Reconstruction')}</span></div></div>
      <div class="paper-reading"><p data-col-label></p><dl><div><dt>${t('参考','Reference')}</dt><dd data-read-a></dd></div><div><dt>${t('重建','Reconstruction')}</dt><dd data-read-b></dd></div><div><dt>${t('高度差','Difference')}</dt><dd data-read-d></dd></div></dl></div></div>`;
}

function drawHeightProfile(chart,index,row,col,wave=null){
  const nx=window.oceanSamples.width,offset=wave?0:row*nx;
  const a=wave||window.oceanHeightGrid(index,'heightA'),b=wave||window.oceanHeightGrid(index,'heightB');
  const valid=Number.isFinite(a[offset+col])&&Number.isFinite(b[offset+col]);
  const w=chart.clientWidth,h=chart.clientHeight,dpr=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(chart.width!==Math.round(w*dpr)||chart.height!==Math.round(h*dpr)){chart.width=Math.round(w*dpr);chart.height=Math.round(h*dpr)}
  const c=chart.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  const levels=wave?[1,0,-1]:[.8,0,-.5];
  const px=i=>i/(nx-1)*(w-1),py=v=>8+(h-16)*(levels[0]-v)/(levels[0]-levels[2]);
  c.font='10px monospace';c.textBaseline='middle';
  for(const level of levels){
    const y=py(level);c.strokeStyle=level?'#dddcd4':'#a8aaa4';c.lineWidth=1;
    c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.fillStyle='#484d55';c.fillText(String(level).replace('-','−'),2,y-1);
  }
  c.strokeStyle='#697371';c.setLineDash([3,4]);c.beginPath();c.moveTo(px(col),0);c.lineTo(px(col),h);c.stroke();c.setLineDash([]);
  const series=wave?[[a,'#2836df',false]]:[[a,'#303746',false],[b,'#2836df',true]];
  for(const [data,color,dashed] of series){
    c.lineWidth=2;c.strokeStyle=color;c.setLineDash(dashed?[5,3]:[]);c.beginPath();let pen=false;
    for(let i=0;i<nx;i++){
      if(!Number.isFinite(a[offset+i])||!Number.isFinite(b[offset+i])){pen=false;continue}
      if(pen)c.lineTo(px(i),py(data[offset+i]));else c.moveTo(px(i),py(data[offset+i]));
      pen=true;
    }
    c.stroke();c.setLineDash([]);
    if(wave){c.lineTo(px(nx-1),py(0));c.lineTo(0,py(0));c.closePath();c.fillStyle='rgba(49,76,218,.10)';c.fill()}
    if(valid){c.beginPath();c.arc(px(col),py(data[offset+col]),3.6,0,2*Math.PI);c.fillStyle=color;c.fill()}
  }
}

function wirePaperContents(nav,revealHidden){
  const toggle=nav.querySelector('.paper-toc-toggle'),current=nav.querySelector('[data-toc-current]');
  const mast=root.querySelector('.folio-mast'),body=nav.nextElementSibling;
  const entries=Array.from(nav.querySelectorAll('a[href^="#"]'),link=>{
    const section=document.getElementById(link.hash.slice(1));
    section.dataset.paperStop='';section.tabIndex=-1;
    return {link,section};
  });
  const layout=nav.closest('.paper-layout');
  const tool=layout.classList.contains('tool-layout');
  let marked=null,frame=0;
  function mark(entry){
    if(entry===marked)return;
    marked?.link.removeAttribute('aria-current');
    entry.link.setAttribute('aria-current','location');current.textContent=entry.link.textContent;marked=entry;
    if(!toggle.offsetHeight&&nav.scrollHeight>nav.clientHeight){
      const rail=nav.getBoundingClientRect(),item=entry.link.getBoundingClientRect();
      if(item.top<rail.top)nav.scrollTop+=item.top-rail.top;
      else if(item.bottom>rail.bottom)nav.scrollTop+=item.bottom-rail.bottom;
    }
  }
  function sync(){
    frame=0;
    const barHeight=layout.classList.contains('tool-map-layout')?nav.offsetHeight:toggle.offsetHeight;
    if(tool)layout.style.setProperty('--tool-nav-height',barHeight+'px');
    const line=mast.getBoundingClientRect().height+barHeight+18;
    let here=entries[0];
    for(const entry of entries){
      if(!entry.section.getClientRects().length)continue;
      if(entry.section.getBoundingClientRect().top>line)break;
      here=entry;
    }
    // A short final section can be fully visible before its heading reaches the sticky bar.
    const last=entries.at(-1),rect=last.section.getBoundingClientRect();
    const atBottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    if(atBottom&&rect.height&&rect.top<innerHeight&&rect.bottom>line)here=last;
    mark(here);
  }
  function queue(){if(!frame)frame=requestAnimationFrame(sync)}
  function close(){toggle.setAttribute('aria-expanded','false')}
  function reveal(target){
    if(!target?.hidden||!revealHidden)return false;
    revealHidden(target);
    return !target.hidden;
  }
  function onHash(){
    const entry=entries.find(item=>item.link.hash===location.hash);
    if(entry&&reveal(entry.section))entry.section.scrollIntoView({block:'start',behavior:'instant'});
    close();queue();
  }
  nav.onclick=e=>{
    if(toggle.contains(e.target)){
      const opening=toggle.getAttribute('aria-expanded')==='false';
      toggle.setAttribute('aria-expanded',String(opening));
      if(opening&&marked){
        const list=nav.querySelector('#paper-toc-list');
        list.scrollTop+=marked.link.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/3;
      }
      return;
    }
    const link=e.target.closest('a');
    if(!link||e.button!==0||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    const section=document.getElementById(link.hash.slice(1));
    reveal(section);close();section.focus({preventScroll:true});
  };
  function dismiss(e){if(!nav.contains(e.target))close()}
  function escape(e){if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){close();toggle.focus({preventScroll:true})}}
  nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))close()});
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('keydown',escape);
  window.addEventListener('hashchange',onHash);
  window.addEventListener('popstate',onHash);
  window.addEventListener('scroll',queue,{passive:true});
  const resize=new ResizeObserver(queue);resize.observe(body);resize.observe(mast);
  if(tool)resize.observe(nav);
  mark(entries[0]);onHash();
  return ()=>{
    resize.disconnect();cancelAnimationFrame(frame);
    document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape);
    window.removeEventListener('hashchange',onHash);window.removeEventListener('popstate',onHash);
    window.removeEventListener('scroll',queue);
  };
}

function wireReconstructionCase(){
  wireWaterModel(document.getElementById('model-pipeline'),document.getElementById('model-experiments'));
  const disposeSolver=wireHoudiniSolver(document.getElementById('houdini-solver'));
  const results=wireWaterResults(document.getElementById('model-results'));
  const disposeGeneration=wireGeneration(document.getElementById('data-generation'));
  const disposeContents=wirePaperContents(root.querySelector('.paper-toc'),target=>{
    const button=root.querySelector('[data-wr-mode][aria-controls="'+target.id+'"]');
    if(button)results.selectMode(Number(button.dataset.wrMode));
  });
  return ()=>{disposeContents();disposeSolver();results.dispose();disposeGeneration()};
}

function wireReconstructionEvidence(lab){
  const find=selector=>lab.querySelector(selector);
  const inputCam=find('[data-gentle-camera]'),inputFrame=find('[data-gentle-frame]'),inputImage=find('[data-gentle-picture]');
  inputCam.onchange=()=>{paperState.camera=inputCam.value;draw();updateAddress()};
  inputFrame.onchange=()=>{paperState.frame=Number(inputFrame.value);preview=null;draw();updateAddress()};
  const {width:nx,height:nz,frames}=window.oceanSamples;
  const map=find('.paper-map'),split=find('.split-input'),marker=find('.split-mark');
  const base=find('[data-main-map]'),overlay=find('[data-reference-map]');
  const chart=find('.paper-profile canvas'),probe=find('.paper-profile input');
  const buttons=Array.from(lab.querySelectorAll('[data-sample]'));
  const readings=buttons.map(button=>button.querySelector('[data-cell-delta]'));
  const modes=Array.from(lab.querySelectorAll('[data-map]'));
  const viewSelect=find('[data-paper-map-select]'),bench=find('.paper-workbench');
  const panels=Array.from(lab.querySelectorAll('[data-paper-panel]'));
  const errors=window.oceanFrameErrors(),textureCache=new Map();
  let preview=null,probePreview=null,stripColumn=null;
  const current=()=>preview??paperState.frame;
  const number=value=>Number.isFinite(value)?(value>0?'+':'')+value.toFixed(3).replace('-','−'):'—';
  function paint(target,index,layer){
    const key=layer+index;
    if(target.dataset.texture===key)return;
    let cached=textureCache.get(key);
    if(!cached){
      cached=document.createElement('canvas');paperTexture(cached,index,layer);textureCache.set(key,cached);
    }
    target.width=cached.width;target.height=cached.height;target.getContext('2d').drawImage(cached,0,0);
    target.dataset.texture=key;
  }
  const updateSplit=wireSurfaceDivider(map);
  function drawStripReadings(col){
    if(col===stripColumn)return;
    stripColumn=col;
    const at=sectionRow*nx+col;
    find('[data-strip-location]').textContent=t('第 23 行 · 第 '+(col+1)+' 列 · 重建 − 参考','Row 23 · Column '+(col+1)+' · reconstruction − reference');
    buttons.forEach((button,i)=>{
      const difference=window.oceanHeightGrid(i,'heightB')[at]-window.oceanHeightGrid(i,'heightA')[at];
      const reading=number(difference);
      readings[i].textContent=reading;
      const value=Number.isFinite(difference)?reading:t('无配对数据','no paired data');
      button.setAttribute('aria-label',t('帧 '+frames[i].id+'，高度差 '+value,'Frame '+frames[i].id+', height difference '+value));
    });
  }
  function drawTransect(){
    const index=current(),col=probePreview??paperState.column;
    const a=window.oceanHeightGrid(index,'heightA'),b=window.oceanHeightGrid(index,'heightB');
    const offset=sectionRow*nx,va=a[offset+col],vb=b[offset+col],valid=Number.isFinite(va)&&Number.isFinite(vb);
    const label=t('第 '+(col+1)+' 列','Column '+(col+1));
    probe.value=col+1;probe.setAttribute('aria-valuetext',label+' · '+t('高度差 ','difference ')+(valid?number(vb-va):t('无配对数据','no paired data')));
    map.style.setProperty('--probe',100*col/(nx-1)+'%');
    map.style.setProperty('--row',100*sectionRow/(nz-1)+'%');
    find('[data-col-label]').textContent=label;
    for(const [selector,value] of [['a',va],['b',vb],['d',vb-va]])find('[data-read-'+selector+']').textContent=valid?number(value):'—';
    drawHeightProfile(chart,index,sectionRow,col);
    drawStripReadings(col);
  }
  function draw(){
    const i=current(),mode=paperState.mode,delta=mode==='delta',wireframe=mode==='split',wipe=wireframe||mode==='plan';
    overlay.hidden=split.hidden=marker.hidden=!wipe;
    if(wipe)updateSplit();
    map.dataset.mode=mode;
    if(wireframe){if(map.clientWidth)drawPaperSurfaces(map,i)}
    else {
      const layer=mode==='reference'?'a':delta?'delta':'b';
      paint(base,i,layer);
      if(wipe)paint(overlay,i,'a');
    }
    find('[data-frame-label]').textContent=t('帧 ','Frame ')+frames[i].id;
    inputFrame.value=String(i);
    const [id,x,z]=gentleCameras.find(cam=>cam[0]===paperState.camera);
    find('[data-gentle-caption]').textContent=gentleView(inputImage,id,i);
    find('[data-gentle-calibration]').textContent=t('相机位置','Camera position')+' (X / Y / Z)  '+x.toFixed(2)+' / 8.94 / '+z.toFixed(2)+' · 35 mm';
    const {mean,count}=errors[i];
    // a frame that stands far out from the other eight at this spot is named as such, so a single spike reads as the
    // error the tool is there to find rather than as the typical result
    const at=sectionRow*nx+paperState.column,spread=frames.map((_,k)=>Math.abs(window.oceanHeightGrid(k,'heightB')[at]-window.oceanHeightGrid(k,'heightA')[at]));
    const others=spread.filter((_,k)=>k!==i&&Number.isFinite(spread[k])).sort((p,q)=>p-q),typical=others[others.length>>1];
    const outlier=Number.isFinite(spread[i])&&others.length&&spread[i]>Math.max(...others)&&spread[i]>8*Math.max(typical,0.005);
    find('[data-mean]').textContent=t('本帧比较了 '+count+' 个格点 · 平均相差 ','This frame · '+count+' cells compared · mean difference ')+(mean===null?'—':mean.toFixed(4))+
      (outlier?t('。这一点在本帧偏差最大，其余八帧都在 ±'+Math.max(...others).toFixed(2)+' 以内，正是要用 OceanScope 找出的误差。','. This spot is the outlier: the other eight frames stay within ±'+Math.max(...others).toFixed(2)+', which is the kind of error OceanScope is built to find.'):'');
    const names=wipe?t('左为参考 · 右为重建','Reference left · reconstruction right'):mode==='reference'?t('参考水面高度','Reference surface height'):t('重建水面高度','Reconstructed surface height');
    find('[data-map-names]').textContent=delta?t('重建 − 参考 · 蓝低红高','Reconstruction − reference · blue lower, red higher'):names;
    find('[data-color-scale]').classList.toggle('delta',delta);
    find('[data-color-scale]').hidden=wireframe;
    find('[data-map-scale]').textContent=wireframe?t('高度已放大显示','Height exaggerated'):delta?'≤ −0.12 … 0 … ≥ +0.12':'−0.45 … +0.76';
    modes.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.map===paperState.mode)));
    viewSelect.value=mode;
    buttons.forEach((button,j)=>{
      button.setAttribute('aria-pressed',String(j===paperState.frame));
      button.classList.toggle('shown',j===i);
    });
    drawTransect();
  }
  probe.onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    const box=probe.getBoundingClientRect();
    const next=Math.max(0,Math.min(nx-1,Math.round((e.clientX-box.left)/box.width*(nx-1))));
    if(next!==probePreview){probePreview=next;drawTransect()}
  };
  probe.onpointerleave=()=>{if(probePreview!==null){probePreview=null;drawTransect()}};
  const pinColumn=()=>{paperState.column=Number(probe.value)-1;probePreview=null;drawTransect()};
  probe.oninput=pinColumn;
  probe.onclick=()=>{pinColumn();updateAddress()};
  probe.onkeydown=()=>{if(probePreview!==null){probePreview=null;drawTransect()}};
  function setMap(mode){paperState.mode=mode;draw();updateAddress()}
  modes.forEach(button=>button.onclick=()=>setMap(button.dataset.map));
  viewSelect.onchange=()=>setMap(viewSelect.value);
  panels.forEach(button=>button.onclick=()=>{
    paperState.panel=button.dataset.paperPanel;bench.dataset.panel=paperState.panel;
    panels.forEach(choice=>choice.setAttribute('aria-pressed',String(choice===button)));
    draw();updateAddress();
  });
  function show(i){if(preview!==i){preview=i;draw()}}
  buttons.forEach((button,i)=>{
    paperTexture(button.querySelector('canvas'),i,'a',true);
    button.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)};
    button.onclick=()=>{paperState.frame=i;preview=null;draw();updateAddress()};
    button.onkeydown=e=>{
      const next={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(buttons.length-1,i+1),Home:0,End:buttons.length-1}[e.key];
      if(next!==undefined){e.preventDefault();buttons[next].focus();show(next)}
      else if(e.key==='Escape')show(null);
    };
  });
  const strip=find('.paper-strip');
  strip.onpointerleave=e=>{if(e.pointerType==='mouse')show(null)};
  strip.onfocusout=e=>{if(!strip.contains(e.relatedTarget))show(null)};
  const resize=new ResizeObserver(draw);resize.observe(chart);resize.observe(map);
  const disposeShare=wireViewCopy(lab,find('[data-share-paper]'),'paper-evidence',()=>{preview=null;probePreview=null;draw()});
  draw();return ()=>{disposeShare();resize.disconnect();textureCache.clear()};
}
