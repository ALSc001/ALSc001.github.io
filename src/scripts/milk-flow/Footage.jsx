import React,{useEffect,useRef,useState} from 'react';
import {settings,sourceFrame,useView} from './case';

export function Choices({names,value,onChange,label}){
  return <div className="pf-options milk-options" role="group" aria-label={label}>{names.map((name,i)=><button type="button" key={i} aria-pressed={value===i} onClick={()=>onChange(i)}>{name}</button>)}</div>;
}
export function Still({base,name,frame,caption}){
  return <figure className="milk-still"><div role="img" aria-label={caption+' · F'+sourceFrame(frame)} style={{backgroundImage:'url('+base+name+'-frames.webp)',backgroundPosition:(frame%4)*100/3+'% '+Math.floor(frame/4)*100/3+'%'}}/><figcaption>{caption} · F{sourceFrame(frame)}</figcaption></figure>;
}
export function Gallery({base,tr}){
  const [s,change]=useView(['Camera','Position','ClipFrame']);
  const [index,setIndex]=useState(s.ClipFrame),[playing,setPlaying]=useState(false);
  const video=useRef(null),desired=useRef(s.ClipFrame),resume=useRef(false);
  const camera=s.Camera?'D':'A',single=s.Position<3;
  const file=base+(single?settings[s.Position][0]:'trio')+'-'+camera;
  const names=settings.map(([id,x])=>x+' mm');
  useEffect(()=>{
    const el=video.current;
    function stop(){
      if(!el||el.paused)return;
      el.pause();resume.current=false;
      const frame=Math.min(15,Math.floor(el.currentTime*12.5+.0001));change({ClipFrame:frame});
    }
    const hidden=()=>{if(document.hidden)stop()};
    const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()});observer.observe(el);
    const toggle=document.querySelector('[data-language]');toggle?.addEventListener('click',stop,true);
    document.addEventListener('visibilitychange',hidden);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',hidden);toggle?.removeEventListener('click',stop,true)};
  },[file]);
  function switchClip(patch){
    resume.current=!video.current.paused;desired.current=index;change({...patch,ClipFrame:index});
  }
  function scrub(value){
    desired.current=value;resume.current=false;video.current.pause();setIndex(value);
    if(video.current.readyState)video.current.currentTime=value/12.5;
    change({ClipFrame:value});
  }
  function clock(){if(video.current?.readyState&&!video.current.seeking)setIndex(Math.min(15,Math.floor(video.current.currentTime*12.5+.0001)))}
  function playback(){
    const v=video.current;
    if(!v.paused){v.pause();change({ClipFrame:index});return}
    v.play().catch(()=>setPlaying(false));
  }
  return <div className="milk-gallery">
    <p>{tr('实验只改变喷口相对杯沿中心的水平位置 X。从 A 机看，向右为正。梨形杯、喷口倾角 8°、入口速度 0.68 m/s 保持一致。','Only the horizontal nozzle offset X changes. Positive is to the right in camera A. The pear-shaped glass, 8° nozzle tilt and 0.68 m/s inlet speed stay fixed.')}</p>
    <div className="milk-toolbar"><Choices label={tr('机位','Camera')} names={[tr('A 机 · 输入','A · Input'),tr('D 机 · 验证','D · Validation')]} value={s.Camera} onChange={i=>switchClip({Camera:i})}/>
    <label>{tr('喷口位置','Nozzle offset')} <select value={s.Position} onChange={e=>switchClip({Position:+e.target.value})}>{[...names,tr('三组同看','All three')].map((n,i)=><option key={i} value={i}>{n}</option>)}</select></label></div>
    <div className={'milk-film-labels'+(single?' single':'')}>{(single?[names[s.Position]]:names).map(n=><span key={n}>{n}</span>)}</div>
    <div className={'milk-filmbox'+(single?' single':'')}><video key={file} ref={video} src={file+'.mp4'} poster={file+'.webp'} playsInline muted loop preload="metadata"
      aria-label={tr('合成牛奶倾倒','Synthetic milk pour')+' · '+camera}
      onLoadedMetadata={e=>{e.currentTarget.currentTime=desired.current/12.5;if(resume.current)e.currentTarget.play().catch(()=>setPlaying(false));}}
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onTimeUpdate={clock}/></div>
    <div className="sweep-transport"><button type="button" aria-label={playing?tr('暂停对照','Pause films'):tr('播放对照','Play films')} onClick={playback}>{playing?'Ⅱ':'▶'}</button>
    <input type="range" aria-label={tr('模拟采样帧','Simulation frame')} min="0" max="15" value={index} onChange={e=>scrub(+e.target.value)}/><output>F{sourceFrame(index)}</output></div>
    <p className="milk-note">{tr('三个位置都来自独立的 Houdini FLIP 模拟。先在 A 机看奶流与杯沿中心的距离，再切到 D 机看同一帧。','Each position is a separate Houdini FLIP solve. Compare the stream to the rim center in A, then switch to D at the same frame.')}</p>
  </div>;
}
