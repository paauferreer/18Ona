import React,{useEffect,useRef,useState} from 'react'
import {motion} from 'motion/react'
import clips from './clips.json'

const BASE=import.meta.env.BASE_URL

export function Moment({month,src,step,cycle}){
 const ref=useRef()
 const [visible,display]=useState(false)
 const [error,fail]=useState(false)
 useEffect(()=>{
 if(!clips[month])return
 const abort=new AbortController()
 let url
 const video=ref.current
 async function run(){
 try{
 const parts=await Promise.all(Array.from({length:clips[month]},async(_,i)=>{
 const r=await fetch(BASE+'assets/'+month+'-'+i+'.bin',{signal:abort.signal})
 if(!r.ok)throw Error()
 return r.arrayBuffer()
 }))
 if(abort.signal.aborted)return
 url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 video.src=url
 await video.play()
 }catch{if(!abort.signal.aborted)fail(true)}
 }
 run()
 return()=>{abort.abort();video.pause();if(url)URL.revokeObjectURL(url)}
 },[month])
 const previous=useRef(cycle)
 useEffect(()=>{
 const v=ref.current
 if(v&&previous.current!==cycle){
 if(!cycle)v.pause()
 else if(v.src)v.play().catch(()=>fail(true))
 }
 previous.current=cycle
 },[cycle])
 return <motion.div className="moment" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.32}} drag="x" dragConstraints={{left:0,right:0}} onDragEnd={(_,i)=>Math.abs(i.offset.x)>55&&step(i.offset.x<0?1:-1)}>
 <img draggable={false} src={src||BASE+month} alt="Record"/>
 {clips[month]&&<><video ref={ref} playsInline muted onPlaying={()=>display(true)} onEnded={()=>display(false)} onError={()=>fail(true)} style={{opacity:visible?1:0}}/>
 <button className="replay" onClick={()=>{const v=ref.current;v.currentTime=0;v.play().catch(()=>fail(true))}}>{error?'Torna-ho a provar':'◎ Reviu es moment'}</button></>}
 </motion.div>
}
