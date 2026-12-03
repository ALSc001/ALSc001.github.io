import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import graphCSS from '@xyflow/react/dist/style.css?inline';
import flowCSS from '../ocean-flow/flow.css?inline';
import panelCSS from '../p05-flow/panel.css?inline';
import FlowMap from '../ocean-flow/FlowMap';
import {definition,readView,samples,signed,sourceFrame,steps,useView} from './case';
import {Choices,Gallery,Still} from './Footage';

const keys=['Step','Frame','Sample','Pass','Wipe','Unit','Side','Estimate'];
const savedKey='scout.studio-b.p10.view.v1';
function position(s){return s.Pass?4.115767:0}
function Steps({base,lang,tr}){
  const [s,change]=useView(keys),[status,message]=useState(''),[saved,setSaved]=useState(()=>{
    try{return localStorage.getItem(savedKey)||''}catch{return ''}
  });
  const inspect=useRef(null),map=useRef(null),native=useRef(null),sample=samples[s.Sample],frame=s.Step===5?(sample[0]-1001)/2:s.Frame;
  const view=s.Pass?'model':'center',passNames=[tr('居中基线','Centered baseline'),tr('模型回放','Model replay')];
  function jump(i,fromMap=false){
    message('');change({Step:Number(i)});
    if(fromMap&&matchMedia('(max-width:959px)').matches)inspect.current.scrollIntoView({block:'start'});
  }
  const range=(title,key,max,display)=><label className="pf-range">
    <span>{title} <span>{display}</span></span>
    <input type="range" aria-label={title} aria-valuetext={display} min="0" max={max} step="1" value={s[key]} onChange={e=>change({[key]:+e.target.value})}/>
  </label>;
  const frameRange=()=>range(tr('采样帧','Sample frame'),'Frame',15,'F'+sourceFrame(s.Frame));
  const sampleRange=()=>range(tr('有效时刻','Valid sample'),'Sample',4,'F'+sample[0]);
  const passes=()=> <Choices label={tr('回放位置','Replay position')} names={passNames} value={s.Pass} onChange={Pass=>change({Pass})}/>;
  const read=(label,value,note)=><div className="pf-readout"><small>{label}</small><strong>{value}</strong>{note&&<small>{note}</small>}</div>;
  const units=()=> <Choices label={tr('偏差单位','Offset units')} names={['px',tr('杯沿宽度 %','% of rim width')]} value={s.Unit} onChange={Unit=>change({Unit})}/>;
  const showMedian=ix=>s.Unit?(Math.abs(ix?0.129093:7.40949)/165*100).toFixed(3)+'%':(ix?'0.13':'7.41')+' px';
  const still=(name,i,caption)=><Still base={base} name={name} frame={i} caption={caption}/>;
  function save(){
    const view=new URL(location.href);view.hash='milk-case';const url=view.href;
    try{localStorage.setItem(savedKey,url);setSaved(url);message(tr('已保存当前案例。','Current case saved.'))}catch{message(tr('浏览器未允许保存，可下载 JSON。','Browser storage is unavailable. Use the JSON download.'))}
  }
  function restore(){
    try{change({...readView(new URL(saved),keys),Step:7});message(tr('已恢复案例。','Case restored.'))}
    catch{message(tr('这份记录无法读取。','This record could not be read.'))}
  }
  const input=tr('A 机输入','Camera A input'),reference=tr('D 机参考','Camera D reference');
  let demo,panel,pane;
  if(s.Step===0){
    pane=input;demo=<>{still('input',frame,input)}{frameRange()}</>;
    panel=<><p>p10 / CamA.mp4</p>{read(tr('输入规格','Input format'),'560 × 560','12.5 fps · 16 '+tr('帧','frames'))}{frameRange()}</>;
  }else if(s.Step===1){
    const sides=[tr('选择一侧','Choose a side'),tr('左侧','Left'),tr('右侧','Right')];
    pane=tr('位置基准','Position datum');demo=<>{still('input',frame,input)}<Choices label={pane} names={sides.slice(1)} value={s.Side-1} onChange={i=>change({Side:i+1})}/>{s.Side>0&&<p role="status">{s.Side===2?tr('对，p10 位于零点右侧。','Yes. The p10 nozzle sits right of zero.'):tr('再看杯沿中点，p10 的喷口在它右边。','Check the rim center again. The p10 nozzle is to its right.')}</p>}</>;
    panel=<>{read(tr('标定范围','Calibrated span'),'±9.525 mm',tr('零点：杯沿中心','Zero: rim center'))}{frameRange()}</>;
  }else if(s.Step===2){
    pane=tr('模型估计','Model estimate');
    demo=<>{still('input',(sample[0]-1001)/2,input)}{sampleRange()}{read(tr('单帧估计','Frame estimate'),signed(sample[1],4)+' mm')}</>;
    panel=<><p>Milk X v1 · p10</p><button onClick={()=>change({Estimate:s.Estimate?0:1})}>{s.Estimate?tr('收起估计','Hide estimate'):tr('读取已记录估计','Read recorded estimate')}</button>{s.Estimate?read(tr('五个时刻的中位数','Median of five samples'),'+4.1158 mm',tr('在训练范围内 · 5/5','Within range · 5/5')):<p>{tr('模型使用 A 机的五个有效时刻。','The model uses five valid instants in A.')}</p>}</>;
  }else if(s.Step===3){
    pane=tr('调整与回放','Adjust & replay');demo=<>{passes()}{read(tr('喷口水平位置','Horizontal nozzle position'),signed(position(s),4)+' mm',tr('p10 合成参考 +4.1000 mm','Synthetic p10 reference +4.1000 mm'))}</>;
    panel=<>{passes()}<p>{tr('可复查的 D 机解算','Recorded D-camera solve')} · {signed(position(s),4)} mm</p><button onClick={()=>jump(4)}>{tr('打开这次 D 机回放','Open this D replay')} →</button></>;
  }else if(s.Step===4){
    pane=tr('D 机对照','Camera D comparison');
    demo=<><div className="milk-wipe" style={{'--wipe':s.Wipe+'%'}}>{still('reference',frame,reference)}<div className="milk-wipe-layer">{still(view,frame,passNames[s.Pass])}</div><i aria-hidden="true">↔</i><input type="range" min="0" max="100" value={s.Wipe} aria-label={tr('拖动回放与参考的分隔线','Wipe between replay and reference')} onChange={e=>change({Wipe:+e.target.value})}/></div><p className="milk-note">{passNames[s.Pass]} / {reference}</p>{frameRange()}</>;
    panel=<>{passes()}{still(view,frame,passNames[s.Pass])}</>;
  }else if(s.Step===5){
    pane=tr('杯沿测量','Rim measurement');demo=<>{sampleRange()}{still(view,frame,passNames[s.Pass])}{read(tr('流束中心减参考中心','Stream center minus reference'),signed(sample[2+s.Pass],3)+' px')}<div className="milk-bars">{passNames.map((name,i)=><div className="lab-bar-row" key={name}><span>{name}</span><div className="lab-bar-track"><i style={{left:(50+Math.min(0,sample[2+i])/16*100)+'%',width:Math.abs(sample[2+i])/16*100+'%'}}/></div><output>{signed(sample[2+i],3)} px</output></div>)}</div></>;
    panel=<>{passes()}{sampleRange()}{read(tr('参考杯沿宽度','Reference rim width'),'165 px')}</>;
  }else if(s.Step===6){
    pane=tr('误差汇总','Error summary');demo=<>{units()}{passNames.map((n,i)=><div key={n}>{read(n,showMedian(i))}</div>)}</>;
    panel=<>{units()}{read(tr('有效配对','Matched samples'),'5 / 5',tr('统计量：D 机杯沿绝对偏差的中位数。','Statistic: median absolute rim offset in D.'))}</>;
  }else{
    pane=tr('案例记录','Case history');const name='p10-'+lang+'-'+view+'-F'+sample[0]+'.json';
    demo=<>{read(passNames[s.Pass],'F'+sample[0],signed(sample[2+s.Pass],3)+' px')}<div className="pf-options"><button onClick={save}>{tr('保存到此浏览器','Save in browser')}</button><a className="pf-download" data-fixed-view download={name} href={base+'results/'+name}>{tr('下载案例 JSON','Download case JSON')}</a></div><p role="status">{status}</p></>;
    panel=<>{passes()}{sampleRange()}<button disabled={!saved} onClick={restore}>{tr('恢复上次保存','Restore saved case')}</button></>;
  }
  return <div className="os-flow pf-flow"><style>{graphCSS+'\n'+flowCSS+'\n'+panelCSS}</style><div className="os-workbench">
    <div className="pf-map" ref={map}><FlowMap lang={lang} selected={String(s.Step)} definition={definition} onChoose={id=>jump(id,true)}/></div>
    <section ref={inspect} className="os-node-demo" data-current={s.Step}><div className="os-stepbar"><label>{tr('跳至','Jump to')} <select value={s.Step} onChange={e=>jump(e.target.value)}>{steps.map((v,i)=><option key={i} value={i}>{i} · {tr(...v[0])}</option>)}</select></label><div><button data-prev disabled={!s.Step} onClick={()=>jump(s.Step-1)}>← {tr('上一步','Previous')}</button><button data-next disabled={s.Step===7} onClick={()=>jump(s.Step+1)}>{tr('下一步','Next')} →</button></div></div>
    <article className="pf-case"><small className="os-meta">p10　/　0{s.Step} — 07</small><h3>{tr(...steps[s.Step][0])}</h3><p>{tr(...steps[s.Step][1])}</p><div className="pf-controls">{demo}</div></article>
    <nav className="pf-mobile-nav"><button onClick={()=>map.current.scrollIntoView({block:'start'})}>↑ {tr('流程图','Map')}</button><button onClick={()=>native.current.scrollIntoView({block:'start'})}>{tr('插件面板','Plugin panel')} ↓</button></nav></section>
    <aside className="pf-panel-column" ref={native}><h3>{tr('插件面板','Plugin panel')} · {pane}</h3><p>{tr('按 v002 面板复现，使用已记录的模拟与读数。','Based on the v002 panel, using recorded solves and measurements.')}</p><div className="pf-native"><header>Fluid Parameter Lab <b>Milk</b></header><div className="pf-tools">{panel}</div><details><summary>{tr('查看原生插件界面','View the native interface')}</summary><a href={base+'../milk-panel.webp'} target="_blank" rel="noopener"><img loading="lazy" src={base+'../milk-panel.webp'} alt="Milk Position Lab v002"/></a></details></div></aside>
    </div></div>;
}
export function mountFlow(host){
  const lang=host.lang,tr=(zh,en)=>lang==='zh'?zh:en,base=host.dataset.base;
  const Part={gallery:Gallery,case:Steps}[host.dataset.part];
  const app=createRoot(host);app.render(<Part {...{base,lang,tr}}/>);return ()=>app.unmount();
}
