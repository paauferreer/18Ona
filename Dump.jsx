import React,{useEffect,useRef,useState} from 'react'
import {motion,AnimatePresence,useReducedMotion} from 'motion/react'
import {X,ChevronLeft,ChevronRight,CirclePlay} from 'lucide-react'
import gsap from 'gsap'
import './dump.css'

const BASE=import.meta.env.BASE_URL
const positions=[[11,20,-11,15],[89,22,10,15],[17,52,9,16],[83,52,-9,16],[7,81,-13,15],[93,81,12,15],[28,86,-6,12],[72,86,7,12]]
const url=(gallery,id,kind='thumb')=>gallery?.[id]?.[kind]?BASE+gallery[id][kind]:BASE+'gallery/'+kind+'/'+id
function Frame({id,gallery,step,play,set,fail}){
 const [ready,loaded]=useState(false)
 return <motion.div className="negative" drag="x" dragConstraints={{left:0,right:0}} dragElastic={.35} onDragEnd={(_,i)=>{if(Math.abs(i.offset.x)>55)step(i.offset.x<0?1:-1)}}>
 <img src={url(gallery,id)} draggable={false} alt=""/>
 <img className="original" draggable={false} src={url(gallery,id,'pic')} alt="Tu i jo" onLoad={()=>loaded(true)} style={{opacity:ready?1:0}}/>
 {play&&<motion.video initial={{opacity:0}} animate={{opacity:1}} autoPlay muted playsInline src={url(gallery,id,'clip')} onEnded={()=>set(false)} onError={()=>{fail(true);set(false)}}/>}
 </motion.div>
}
function Zoom({id,live,gallery,close,step,origin}){
 const ref=useRef(),stage=useRef(),closing=useRef(false),still=useReducedMotion()
 const [play,set]=useState(false),[error,fail]=useState(false),dir=useRef(1)
 const source=origin.querySelector('.photo img:last-child')
 const [ratio,resize]=useState(source.naturalWidth/source.naturalHeight||1)
 useEffect(()=>{
 const thumb=new Image()
 thumb.onload=()=>resize(thumb.naturalWidth/thumb.naturalHeight)
 thumb.src=url(gallery,id)
 return()=>{thumb.onload=null}
 },[id,gallery])
 function advance(n){if(closing.current)return;dir.current=n;set(false);fail(false);step(n)}
 function offset(){
 const a=origin.querySelector('.snap').getBoundingClientRect(),b={width:stage.current.offsetWidth,height:stage.current.offsetHeight}
 return {x:a.left+a.width/2-innerWidth/2,y:a.top+a.height/2-(innerHeight/2-30),scale:Math.min(a.width/b.width,a.height/b.height),rotation:parseFloat(getComputedStyle(origin).rotate)||0}
 }
 React.useLayoutEffect(()=>{
 const d=ref.current
 d.showModal()
 const ctx=gsap.context(()=>{
 if(still)return
 gsap.fromTo(stage.current,offset(),{x:0,y:0,rotation:0,scale:1,duration:.72,ease:'power3.inOut'})
 gsap.fromTo(d,{'--shade':0},{'--shade':.94,duration:.55})
 gsap.from('.controls,.close',{autoAlpha:0,y:12,duration:.34,delay:.5,clearProps:'all'})
 },d)
 return()=>ctx.revert()
 },[])
 function dismiss(){
 if(closing.current)return
 closing.current=true
 if(still)return close()
 set(false)
 const d=ref.current
 gsap.to(d,{'--shade':0,duration:.56,overwrite:true})
 gsap.to(d.querySelectorAll('.controls,.close'),{opacity:0,duration:.15,overwrite:true})
 gsap.to(stage.current,{...offset(),opacity:0,duration:.56,ease:'power2.inOut',overwrite:true,onComplete:close})
 }
 return <dialog aria-label="Tu i jo" className="viewer" ref={ref} onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===ref.current)dismiss()}} onKeyDown={e=>{if(e.key==='ArrowLeft')advance(-1);if(e.key==='ArrowRight')advance(1)}}>
 <button className="close" aria-label="Tanca" onClick={dismiss}><X/></button>
 <div className="stage" ref={stage} style={{"--ratio":ratio}}><div className="window">
 <AnimatePresence initial={false} custom={dir.current}>
 <motion.div className="exposure" key={id} custom={dir.current} variants={{enter:n=>({x:still?0:n*90,filter:still?'none':'blur(8px)',opacity:0}),exit:n=>({x:still?0:-n*90,opacity:0})}} initial="enter" animate={{opacity:1,x:0,filter:'blur(0px)'}} exit="exit" transition={{duration:still?0:.42,ease:'easeOut'}}>
 <Frame {...{id,gallery,play,set,fail}} step={advance}/>
 </motion.div></AnimatePresence>
 </div><div className="tape" aria-hidden/><b className="inkheart" aria-hidden>♡</b>
 </div>
 <div className="controls"><button aria-label="Anterior" onClick={()=>advance(-1)}><ChevronLeft/></button>
 {live[id]&&!error?<button className="live" onClick={()=>set(!play)}><CirclePlay size={18}/>{play?'Torna a sa foto':'Reviu es moment'}</button>:<span>{error?'Aquest navegador no pot reproduir es vídeo.':''}</span>}
 <button aria-label="Següent" onClick={()=>advance(1)}><ChevronRight/></button></div></dialog>
}
export default function Dump({live,gallery,opening}){
 const still=useReducedMotion(),box=useRef(),origin=useRef(),[zoom,view]=useState(null)
 const [order]=useState(()=>{
 const a=live.map((_,i)=>i)
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a})
 const [slots,update]=useState(order.slice(0,8))
 const cursor=useRef(8),turn=useRef(0)
 useEffect(()=>{
 if(still||opening||zoom!==null)return
 let cancelled=false
 const timer=setInterval(()=>{
 const i=turn.current++%(innerWidth<=760?4:8)
 if(box.current.children[i]?.matches(':hover,:focus-visible'))return
 let next=order[cursor.current++%order.length]
 const pre=new Image()
 pre.onload=()=>{if(!cancelled)update(old=>old.includes(next)?old:old.map((n,j)=>i===j?next:n))}
 pre.src=url(gallery,next)
 },3600)
 return()=>{cancelled=true;clearInterval(timer)}
 },[zoom,opening,still,gallery])
 useEffect(()=>{
 if(still)return
 const nodes=Array.from(box.current.children)
 function move(e){if(e.pointerType!=='mouse')return
 nodes.forEach((el,i)=>gsap.to(el,{x:(e.clientX/innerWidth-.5)*(i%3+1)*16,y:(e.clientY/innerHeight-.5)*(i%3+1)*12,duration:.85,overwrite:'auto'}))}
 window.addEventListener('pointermove',move)
 return()=>{window.removeEventListener('pointermove',move);gsap.killTweensOf(nodes)}
 },[still])
 return <><div className="dump" ref={box}>{slots.map((id,i)=>{
 const [x,y,r,w]=positions[i]
 return <button key={i} style={{'--x':x+'%','--y':y+'%','--r':r+'deg','--w':w+'vw','--delay':-i*1.6+'s'}} onClick={e=>{origin.current=e.currentTarget;view(order.indexOf(id))}} aria-label='Amplia sa foto'>
 <motion.div initial={{opacity:0,scale:.72,y:30}} animate={opening?{x:x<50?'-55vw':'55vw',opacity:0,rotate:r*2}:{x:0,y:0,rotate:0,scale:1,opacity:1}} transition={{duration:opening?1.35:.85,delay:opening?0:i*.07}}>
 <div className="snap"><div className="photo"><AnimatePresence initial={false}><motion.img key={id} src={url(gallery,id)} alt="" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:1.1}}/></AnimatePresence></div>
 {i%3===0&&<b>♡</b>}</div></motion.div></button>
 })}</div>{zoom!==null&&<Zoom origin={origin.current} id={order[zoom]} live={live} gallery={gallery} close={()=>view(null)} step={n=>view(z=>(z+n+live.length)%live.length)}/>}</>
}




