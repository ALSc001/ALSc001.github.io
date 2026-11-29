import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import graphCSS from '@xyflow/react/dist/style.css?inline';
import flowCSS from '../ocean-flow/flow.css?inline';
import panelCSS from './panel.css?inline';
import FlowMap from '../ocean-flow/FlowMap';
import {Inspector,NativeWorkspace} from './Controls';
import {caseUrl,frameNumber,mapDefinition,metricNames,readCase,steps,storeKey} from './case';

function storedCase() {
  try {
    const saved=JSON.parse(localStorage.getItem(storeKey));
    if(saved?.caseId==='P05' && saved.version===1 && typeof saved.view==='string'){
      const url=new URL(saved.view);
      if(url.searchParams.has('labFlowSet'))return readCase(url);
    }
  }catch{}
  return null;
}
function Flow({host}){
  const zh=host.lang==='zh', tr=(a,b)=>zh?a:b, base=host.dataset.base;
  const [rows]=useState(()=>JSON.parse(host.dataset.records)),[spectra]=useState(()=>JSON.parse(host.dataset.spectrum));
  const [s,setState]=useState(()=>readCase(new URL(location.href)));
  const current=useRef(s),[saved,setSaved]=useState(storedCase),[status,setStatus]=useState('');
  const inspect=useRef(null),graph=useRef(null),panel=useRef(null);
  function change(patch){
    const next={...current.current,...patch};
    if(next.Step>0)next.Loaded=1;
    current.current=next;setState(next);setStatus('');
    history.replaceState(history.state,'',caseUrl(next));
  }
  function select(id,fromMap=false){
    change({Step:Number(id)});
    if(fromMap && matchMedia('(max-width:959px)').matches)inspect.current.scrollIntoView({block:'start'});
  }
  function result(){
    const row=rows[s.Set-1];
    return {version:1,caseId:'P05',panelVersion:'20261129-english-demo-v002',candidate:'C'+s.Set,sourceFrame:frameNumber(s.Frame),
      settings:{amplitude:row[0],windSpeed:row[1],directionDegrees:row[2]},
      meanScores96:{spectralErrorPercent:row[3],amplitudeRatio:row[4],centeredPointError:row[5]},
      frameSpectralErrorPercent:spectra[s.Set-1][s.Frame]/100,criterion:metricNames[s.Metric][1],view:caseUrl(s).href};
  }
  function save(){
    try{localStorage.setItem(storeKey,JSON.stringify(result()));setSaved({...s});setStatus(tr('已保存','Saved')+' · C'+s.Set+' / F'+frameNumber(s.Frame));}
    catch{setStatus(tr('浏览器未能保存，可下载 JSON。','Browser storage is unavailable. Download the JSON to keep this case.'));}
  }
  function restore(){if(saved){change({...saved,Step:7});setStatus(tr('已恢复','Restored')+' · C'+saved.Set+' / F'+frameNumber(saved.Frame));}}
  // A normal download link also works with touch, a keyboard, or the browser's save menu.
  const exportFile = s.Step===7 ? {
    download:'P05-C'+s.Set+'-F'+frameNumber(s.Frame)+'.json',
    href:'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(result(),null,2)),
  } : null;
  function openReplay(){
    const url=new URL(zh?'index.html':'en.html',base);
    url.searchParams.set('lang',zh?'zh':'en');
    url.searchParams.set('candidate',s.Set);url.searchParams.set('versus',s.Set===5?1:5);url.searchParams.set('p05Frame',frameNumber(s.Frame));
    if(s.Delta)url.searchParams.set('p05Map','delta');else url.searchParams.delete('p05Map');url.hash='p05-replay';location.assign(url.href);
  }
  const args={s,change,rows,spectra,base,tr,save,restore,exportFile,saved,status,openReplay},entry=steps[s.Step];
  return <div className="os-flow pf-flow"><style>{graphCSS+'\n'+flowCSS+'\n'+panelCSS}</style>
    <div className="os-workbench">
      <div ref={graph} className="pf-map"><FlowMap lang={host.lang} definition={mapDefinition} selected={String(s.Step)} onChoose={id=>select(id,true)}/></div>
      <section ref={inspect} className="os-node-demo" data-current={s.Step} aria-label={tr('案例操作','Try the case')}>
        <div className="os-stepbar"><label>{tr('跳至','Jump to')} <select aria-label={tr('选择步骤','Choose step')} value={s.Step} onChange={e=>select(e.target.value)}>{steps.map((it,i)=><option key={i} value={i}>{i} · {tr(...it.name)}</option>)}</select></label>
          <div><button data-prev disabled={!s.Step} onClick={()=>select(s.Step-1)}>← {tr('上一步','Previous')}</button><button data-next disabled={s.Step===7} onClick={()=>select(s.Step+1)}>{tr('下一步','Next')} →</button></div></div>
        <article className="pf-case"><small className="os-meta">P05　/　{String(s.Step).padStart(2,'0')} — 07</small><h3>{tr(...entry.title)}</h3><p>{tr(...entry.task)}</p>
          <div className="pf-controls"><Inspector {...args}/></div>
        </article>
        <nav className="pf-mobile-nav"><button onClick={()=>graph.current.scrollIntoView({block:'start'})}>↑ {tr('流程图','Map')}</button><button onClick={()=>panel.current.scrollIntoView({block:'start'})}>{tr('插件面板','Plugin panel')} ↓</button></nav>
      </section>
      <aside ref={panel} className="pf-panel-column"><h3>{tr('插件面板','Plugin panel')} · {tr(...entry.pane)}</h3><p>{tr('按 v002 控件复现，操作使用已记录的 P05 回放。','Interactive v002 controls using recorded P05 replays.')}</p><NativeWorkspace {...args}/></aside>
    </div>
  </div>;
}
export function mountFlow(host){
  const root=createRoot(host);root.render(<Flow host={host}/>);return ()=>root.unmount();
}
