import React from 'react';
import {frameNumber, metricNames, paramNames, paramNotes, rankRows, scoreText} from './case';

export function Choice({items, value, onChange, label}) {
  return <div className="pf-options" role="group" aria-label={label}>{items.map((item,i)=><button type="button" key={i} aria-pressed={i===value} onClick={()=>onChange(i)}>{item}</button>)}</div>;
}

export function Surface({base,frame,set=0,difference=false,label}) {
  const rows=set?16:8, y=Math.floor(frame/12)*(set?2:1)+Number(!!set&&difference);
  const style={backgroundImage:'url("'+base+'p05/'+(set?'candidate-'+set:'reference')+'.png")',
    backgroundSize:'1200% '+rows*100+'%',backgroundPosition:(frame%12/11*100)+'% '+y/(rows-1)*100+'%'};
  return <div className="pf-surface" role="img" aria-label={label+' · F'+frameNumber(frame)} style={style}/>;
}

function Timeline({s,change,tr}) {
  return <label className="pf-range"><span>{tr('采样帧','Sample frame')} <output>F{frameNumber(s.Frame)}</output></span>
    <input aria-label={tr('采样帧','Sample frame')} aria-valuetext={'F'+frameNumber(s.Frame)} type="range" min="0" max="95" value={s.Frame} onChange={e=>change({Frame:+e.target.value})}/></label>;
}
function Readout({label,value}) {return <div className="pf-readout"><small>{label}</small><strong>{value}</strong></div>;}
function Triplet({row,tr}) {return <dl className="pf-triplet">{paramNames.map((n,i)=><div key={i}><dt>{tr(...n)}</dt><dd>{row[i].toFixed(i===2?2:3)}{i===2?'°':''}</dd></div>)}</dl>;}
function CaptionMap({base,s,tr,set=0,difference=false}) {
  const label=!set?tr('参考高度','Reference height'):'C'+set+' · '+(difference?tr('回放 − 参考','Replay − reference'):tr('回放高度','Replay height'));
  return <figure className="pf-field"><Surface base={base} frame={s.Frame} set={set} difference={difference} label={label}/><figcaption>{label} · F{frameNumber(s.Frame)}</figcaption></figure>;
}
function Criterion({s,change,tr}) {
  return <label className="pf-field-label">{tr('评价指标','Scoring criterion')} <select value={s.Metric} onChange={e=>change({Metric:+e.target.value})}>{metricNames.map((n,i)=><option key={i} value={i}>{tr(...n)}</option>)}</select></label>;
}
export function Inspector({s,change,rows,spectra,base,tr,save,restore,exportFile,saved,status,openReplay}){
  const row=rows[s.Set-1], param=s.Param;
  switch(s.Step){
    case 0:return <><button onClick={()=>change({Loaded:1,Frame:48})}>{s.Loaded?tr('回到参考帧 F1193','Return to reference F1193'):tr('载入 P05 参考海面','Load P05 reference')}</button>
      {s.Loaded?<><CaptionMap {...{base,s,tr}}/><Timeline {...{s,change,tr}}/></>:<p className="pf-case-id">P05 · S36_validation_05<br/>F1097–F1287 · {tr('96 个采样','96 samples')}</p>}</>;
    case 1:return <><Choice label={tr('基线参数','Baseline settings')} items={paramNames.map(n=>tr(...n))} value={param} onChange={Param=>change({Param})}/><Readout label={tr(...paramNames[param])} value={rows[0][param].toFixed(param===2?2:3)+(param===2?'°':'')}/><p>{tr(...paramNotes[param])}</p></>;
    case 2:{const n=s.Wind?5:1,r=rows[n-1];return <><Choice label={tr('风速对照','Wind-speed control')} items={['C1','C5']} value={s.Wind} onChange={Wind=>change({Wind})}/><CaptionMap {...{base,s,tr}} set={n}/><Triplet row={r} tr={tr}/><Readout label={tr('平均频谱误差','Mean spectral error')} value={scoreText(r,0)}/></>;}
    case 3:return <><Choice label={tr('候选','Candidate')} items={rows.map((_,i)=>'C'+(i+1))} value={s.Set-1} onChange={n=>change({Set:n+1})}/><CaptionMap {...{base,s,tr}} set={s.Set}/><Triplet row={row} tr={tr}/></>;
    case 4:return <><div className="pf-wipe" style={{'--cut':s.Wipe+'%'}}><Surface {...{base}} frame={s.Frame} set={s.Set} label={'C'+s.Set}/><div className="pf-front"><Surface base={base} frame={s.Frame} label={tr('参考','Reference')}/></div><i aria-hidden="true">↔</i><input type="range" aria-label={tr('拖动分隔线','Wipe divider')} min="0" max="100" value={s.Wipe} onChange={e=>change({Wipe:+e.target.value})}/></div><div className="pf-key"><span>{tr('参考','Reference')}</span><span>C{s.Set}</span></div><Timeline {...{s,change,tr}}/></>;
    case 5:return <><Choice label={tr('图层','Map layer')} items={[tr('回放高度','Replay height'),tr('高度差','Height difference')]} value={s.Delta} onChange={Delta=>change({Delta})}/><CaptionMap {...{base,s,tr}} set={s.Set} difference={!!s.Delta}/><div className="pf-key"><span>{s.Delta?'−0.10':'−0.30'}</span><i/><span>{s.Delta?'+0.10':'+0.30'}</span></div><Timeline {...{s,change,tr}}/><p>{tr('本帧频谱误差','Spectral error at this frame')} <b>{(spectra[s.Set-1][s.Frame]/100).toFixed(2)}%</b></p></>;
    case 6:return <><Criterion {...{s,change,tr}}/><p>{s.Metric===1?tr('按距 1 的绝对差排序。','Sorted by absolute distance from 1.'):tr('误差越小，排列越靠前。','Lower errors come first.')}</p><div className="pf-ranks">{rankRows(rows,s.Metric).map(({set,row:r})=><button key={set} aria-pressed={s.Set===set} onClick={()=>change({Set:set})}><strong>C{set}</strong><span>{scoreText(r,s.Metric)}</span></button>)}</div></>;
    case 7:return <><Readout label={tr('保留的回放','Selected replay')} value={'P05 / C'+s.Set+' · F'+frameNumber(s.Frame)}/><Triplet row={row} tr={tr}/><p>{tr(...metricNames[s.Metric])} · <b>{scoreText(row,s.Metric)}</b></p><div className="pf-options"><button onClick={save}>{tr('保存到此浏览器','Save in this browser')}</button><button onClick={restore} disabled={!saved}>{tr('恢复已存结果','Restore saved result')}</button><a className="pf-download" {...exportFile}>{tr('下载案例 JSON','Download case JSON')}</a></div><p role="status">{status}</p><button onClick={openReplay}>{tr('在完整对照器中查看','Open in full replay viewer')} →</button></>;
  }
}
// Crops retain the coordinates of the verified 1920 × 1080 v002 captures.
const nativeRegions = [
  '12 95 1590 122', '1360 100 545 178', '1315 253 583 495', '1475 253 412 454',
  '46 308 1410 322', '45 630 715 292', '757 632 700 285', '8 35 740 68',
];
export function NativeWorkspace({s,change,rows,base,tr,save,restore,saved}){
  const row=rows[s.Set-1], screenshot=base+'parameter-lab/'+(s.Step<=1?'ocean-baseline':'ocean-panel')+'.webp';
  const nav=delta=>change({Set:(s.Set-1+delta+rows.length)%rows.length+1});
  return <section className="pf-native" aria-label={tr('插件面板复现','Plugin panel replica')}><header><span>Fluid Parameter Lab</span><b>{tr('海洋','Ocean')}</b></header>
    <figure className="pf-native-capture"><svg viewBox={nativeRegions[s.Step]} role="img" aria-label={tr('Houdini 实机面板局部','Detail from the native Houdini panel')}><image href={screenshot} width="1920" height="1080"/></svg><figcaption>{tr('实机截图','Native capture')} · v002 · {s.Step<=1?tr('AI 基准','AI baseline'):'C3'}</figcaption></figure>
    <div className="pf-tools"><div className="pf-toolbar">{s.Step===7?tr('草稿与历史','Drafts & history'):tr('工作台','Workbench')} <span>P05</span></div>
    {s.Step===0?<><p>{tr('选择案例','Choose case')}</p><select aria-label={tr('选择案例','Choose case')} value={s.Loaded?'P05':''} onChange={e=>change({Loaded:e.target.value?1:0})}><option value="">{tr('选择参考样本','Choose a reference')}</option><option value="P05">P05 · S36_validation_05</option></select>{!!s.Loaded&&<CaptionMap {...{s,base,tr}}/>}</>:
    s.Step===1?<><p>{tr('AI 基准','AI baseline')}</p><Triplet row={rows[0]} tr={tr}/><Choice items={paramNames.map(n=>tr(...n))} label={tr('基准参数','Baseline settings')} value={s.Param} onChange={Param=>change({Param})}/><small>{tr(...paramNotes[s.Param])}</small></>:
    s.Step===2?<><p>{tr('五组候选','Five candidates')}</p><Choice items={['C1 · 4.997','C5 · 5.077']} value={s.Wind} label={tr('风速','Wind speed')} onChange={Wind=>change({Wind})}/><Triplet row={rows[s.Wind?4:0]} tr={tr}/></>:
    s.Step===3?<><p>{tr('正在查看候选','Viewing set')} · C{s.Set}</p><div className="pf-options"><button onClick={()=>nav(-1)}>‹ {tr('上一组','Previous')}</button><button onClick={()=>nav(1)}>{tr('下一组','Next')} ›</button></div><Triplet row={row} tr={tr}/></>:
    s.Step===4||s.Step===5?<><p>{tr('同帧高度图','Same-frame height maps')}</p><div className="pf-panel-maps"><CaptionMap {...{base,s,tr}}/><CaptionMap {...{base,s,tr}} set={s.Set} difference={s.Step===5&&!!s.Delta}/></div><Timeline {...{s,change,tr}}/>{s.Step===5&&<Choice label={tr('图层','Layer')} items={[tr('回放','Replay'),tr('差值','Difference')]} value={s.Delta} onChange={Delta=>change({Delta})}/>}</>:
    s.Step===6?<><p>{tr('实测差异 · 96 对','Measured differences · 96 pairs')}</p><Criterion {...{s,change,tr}}/><Readout label={'C'+s.Set+' · '+tr(...metricNames[s.Metric])} value={scoreText(row,s.Metric)}/></>:
    <><p>{tr('案例历史 · 网页演示','Case history · web demo')}</p><Triplet row={row} tr={tr}/><div className="pf-options"><button onClick={save}>{tr('保存本次选择','Save this selection')}</button><button disabled={!saved} onClick={restore}>{tr('打开记录','Reopen record')}</button></div></>}
    </div><details><summary>{tr('查看 v002 实机面板','Inspect native v002 capture')}</summary><a href={screenshot} target="_blank" rel="noopener"><img src={screenshot} loading="lazy" alt={s.Step<=1?'Houdini · P05 AI baseline':'Houdini · P05 C3'}/>{tr('打开全尺寸截图','Open full-size capture')} ↗</a></details></section>;
}
