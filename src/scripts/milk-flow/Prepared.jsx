import React,{useEffect,useState} from 'react';
import {Choices} from './Footage';
import {useView} from './case';

// A language switch remounts the section. Keep the session's two preview URLs until it leaves the page.
const clips=[null,null];
function forget(role){
  if(clips[role])URL.revokeObjectURL(clips[role].url);
  clips[role]=null;
}
export function Prepared({tr}){
  const [s,change]=useView(['Take','Role']),[revision,refresh]=useState(0),[failed,error]=useState(false);
  const file=clips[s.Role],positions=[tr('居中','Center'),tr('右移','Shift right'),tr('回到中心','Return to center')];
  useEffect(()=>()=>queueMicrotask(()=>{if(!document.querySelector('milk-lab-part[data-part="field"]')){forget(0);forget(1)}}),[]);
  function select(e){
    const f=e.target.files?.[0];if(!f)return;
    forget(s.Role);clips[s.Role]={url:URL.createObjectURL(f),name:f.name,time:0};error(false);refresh(revision+1);
  }
  return <div className="milk-field">
    <div><h3>{tr('先做一次清水排练','Start with a water rehearsal')}</h3>
    <p>{tr('固定杯子与喷口倾角，按「居中、右移、回中」拍三次。标尺记录实际位移，回中片用于检查夹具是否复位。正式牛奶拍摄沿用相同基准。','Keep the glass and tilt fixed. Record center, right and center again. Measure the shift with a ruler and use the return take to check the rig. Keep those marks for the milk shoot.')}</p>
    <Choices label={tr('计划拍摄顺序','Planned takes')} names={positions} value={s.Take} onChange={Take=>change({Take})}/>
    <svg className="milk-rig" viewBox="0 0 340 142" role="img" aria-label={tr('喷口相对杯沿的计划位置示意','Planned nozzle position relative to the rim')}>
      <path d="M126 81 Q128 132 141 134 L199 134 Q212 132 214 81 M126 81 Q170 72 214 81 Q170 91 126 81" fill="none" stroke="#57657c" strokeWidth="2"/>
      <path d="M170 8V137" stroke="#8391a6" strokeDasharray="3 4"/>
      <g transform={'translate('+(s.Take===1?43:0)+' 0)'}><path d="M162 15l5 34 9 -1 -5 -34z" fill="#465671"/><path d="M171 50q3 13 2 30" fill="none" stroke="#334ce0" strokeWidth="3"/></g>
    </svg><p className="milk-note">{[tr('对齐杯沿中心，记录零位。','Align with the rim center and record zero.'),tr('只平移喷口，记录实测的右移距离。','Translate the nozzle and record the measured rightward shift.'),tr('回到同一挡块，复核零位。','Return to the same stop and check zero.')][s.Take]}</p></div>
    <div><h3>{tr('预览实拍片段','Preview a filmed take')}</h3><p>{tr('实拍接入准备中。可在本机检查画面；片段仅在当前浏览器播放。','Filmed input is in preparation. You can inspect a take locally. The clip stays in this browser.')}</p>
    <Choices label={tr('实拍机位','Filmed camera')} names={[tr('A 机 · 输入','A · Input'),tr('D 机 · 留出验证','D · Held-out check')]} value={s.Role} onChange={Role=>{error(false);change({Role})}}/>
    <p>{s.Role?tr('保留同次倾倒的 D 机片段，检查杯沿处的流束中心。','Keep the D clip from the same pour to check the stream center at the rim.'):tr('检查喷口、奶流和杯沿是否同时清晰可见。','Check that the nozzle, stream and rim are all visible.')}</p>
    <label className="milk-picker">{tr('选择本机视频','Choose a local video')}<input key={s.Role+'-'+revision} type="file" accept="video/*" onChange={select}/></label>
    {file&&<><video key={file.url} src={file.url} controls playsInline preload="metadata" aria-label={file.name} onLoadedMetadata={e=>{e.currentTarget.currentTime=file.time}} onTimeUpdate={e=>{file.time=e.currentTarget.currentTime}} onError={()=>error(true)}/><p className="milk-note">{file.name}</p>
    {failed&&<p role="status">{tr('浏览器无法播放此编码，可以选择 MP4 或 WebM。','This browser cannot play that encoding. Choose a compatible MP4 or WebM.')}</p>}
    <button type="button" onClick={()=>{forget(s.Role);error(false);refresh(revision+1)}}>{tr('移除片段','Remove clip')}</button></>}
    <p className="milk-note">{tr('待接入：同步两机、标定尺寸、从 A 机估计 X，再用 D 机独立验证。实拍误差待测。','Planned integration: synchronize the cameras, calibrate scale, estimate X from A and validate in D. Filmed error has yet to be measured.')}</p></div>
  </div>;
}
