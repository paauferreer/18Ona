import React,{useEffect,useRef,useState} from 'react'
import {Play,Pause,VolumeX,Volume2,SkipForward} from 'lucide-react'
import './recap.css'
const BASE=import.meta.env.BASE_URL
export default function Recap({finish}){
 const ref=useRef(),timer=useRef()
 const [paused,pause]=useState(false),[mute,muteIt]=useState(false),[controls,show]=useState(true),[error,fail]=useState(false)
 const abort=useRef(new AbortController()),fallback=useRef(false),local=useRef(null),active=useRef(true)
 async function recover(){
 if(fallback.current){fail(true);return}
 fallback.current=true
 try{
 const meta=await fetch(BASE+'assets/reel.json')
 if(!meta.ok)throw Error()
 const {count}=await meta.json()
 const parts=new Array(count)
 let next=0
 async function load(){
 while(next<count&&active.current){
 const index=next++
 const res=await fetch(BASE+'assets/reel-'+index+'.bin',{signal:abort.current.signal})
 if(!res.ok)throw Error()
 parts[index]=await res.arrayBuffer()
 }
 }
 await Promise.all(Array.from({length:4},load))
 if(!active.current)return
 local.current=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 ref.current.src=local.current
 play()
 }catch{if(active.current)fail(true)}
 }
 function reveal(){show(true);clearTimeout(timer.current);timer.current=setTimeout(()=>show(false),2300)}
 function play(){ref.current.play().catch(()=>pause(true))}
 function toggle(){ref.current.paused?play():ref.current.pause()}
 useEffect(()=>{
 reveal();play()
 function keys(e){if(e.code==='Escape')finish();if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}}
 document.addEventListener('keydown',keys)
 return()=>{active.current=false;abort.current.abort();if(local.current)URL.revokeObjectURL(local.current);clearTimeout(timer.current);document.removeEventListener('keydown',keys)}
 },[])
 return <section className="cinema" onPointerMove={reveal} onPointerDown={reveal} onFocus={reveal}>
 <video ref={ref} playsInline muted={mute} preload="auto" src={BASE+'recap.mp4'} onClick={()=>{if(paused)play();else reveal()}} onPause={()=>pause(true)} onPlaying={()=>{pause(false);reveal()}} onEnded={finish} onError={recover} aria-label="Tu i jo · Es nostres records"/>
 {error?<p>No s’ha pogut reproduir es vídeo. <a href={BASE+'recap.mp4'}>Obri es vídeo</a></p>:paused&&<button className="startfilm" onClick={play}><Play/> Reprodueix</button>}
 <div className="transport" data-show={controls||paused||error}>
 <button onClick={toggle} aria-label={paused?'Reprodueix':'Pausa'}>{paused?<Play/>:<Pause/>}</button>
 <button onClick={()=>muteIt(!mute)} aria-label={mute?'Activa es so':'Lleva es so'}>{mute?<VolumeX/>:<Volume2/>}</button>
 <button onClick={finish}>Ves a sa carta <SkipForward size={17}/></button>
 </div></section>
}
