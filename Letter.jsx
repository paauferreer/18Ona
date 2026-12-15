import React,{useState,useRef,useEffect,useLayoutEffect} from 'react'
import {motion,AnimatePresence,useReducedMotion} from 'motion/react'
import {ArrowDown,ArrowRight,ArrowLeft} from 'lucide-react'
import pen from './pen.png'
import './letter.css'

function paginate(text,area){
 const sample=area.firstChild
 const limit=area.clientHeight-5
 function fits(s){sample.textContent=s;return sample.offsetHeight<=limit}
 const pages=[]
 let rest=text
 while(rest){
  if(fits(rest)){pages.push(rest);break}
  const breaks=Array.from(rest.matchAll(/\s+/gu),m=>m.index)
  let lo=0,hi=breaks.length
  while(lo<hi){
   const mid=(lo+hi)>>1
   if(fits(rest.slice(0,breaks[mid])))lo=mid+1
   else hi=mid
  }
  let end=breaks[lo-1]||rest.length
  if(!lo){while(end>1&&!fits(rest.slice(0,end)))end=Math.max(1,Math.floor(end*.9))}
  const portion=rest.slice(0,end)
  const paragraph=portion.lastIndexOf('\n\n')
  const sentence=Math.max(portion.lastIndexOf('. '),portion.lastIndexOf('… '))+1
  if(!/[.!?…]$/u.test(portion)){
   if(paragraph>end*.6)end=paragraph
   else if(sentence>end*.6)end=sentence
   else if(portion.lastIndexOf(', ')>end*.8)end=portion.lastIndexOf(', ')+1
  }
  const closing=rest.lastIndexOf('\n\nT’estim molt,')
  if(closing>0&&end>closing)end=closing
  pages.push(rest.slice(0,end).trimEnd())
  rest=rest.slice(end).trimStart()
 }
 sample.textContent=''
 return pages
}
function Writing({text,auto,onComplete}){
 const ink=useRef(),tip=useRef(),next=useRef(onComplete)
 next.current=onComplete
 useEffect(()=>{
 if(!auto)return
 const node=ink.current,plume=tip.current
 const parts=Array.from(new Intl.Segmenter('ca',{granularity:'grapheme'}).segment(text))
 let timer,i=0
 const line=document.createTextNode('');node.replaceChildren(line)
 function write(){
 const ch=parts[i++].segment
 line.appendData(ch)
 const rect=node.getBoundingClientRect()
 const range=document.createRange()
 range.setStart(line,line.length);range.collapse(true)
 const r=range.getBoundingClientRect()
 if(r.height){
 plume.style.left=(r.right-rect.left)+'px'
 plume.style.top=(r.bottom-rect.top-r.height*.36)+'px'
 plume.style.opacity=1
 }
 if(i===parts.length){
 plume.style.opacity=0
 timer=setTimeout(()=>next.current(),1900);return
 }
 timer=setTimeout(write,/[.!?…\n]/.test(ch)?225:ch===','?105:32)
 }
 timer=setTimeout(write,530)
 return()=>clearTimeout(timer)
 },[auto,text])
 return <p className="lines" aria-label={text}><span aria-hidden className="writing" key={String(auto)} ref={ink}>{auto?null:text}</span>{auto&&<img className="pen" ref={tip} src={pen} alt=""/>}</p>
}
export default function Letter({data,go}){
 const still=useReducedMotion()
 const text=(data.letter||'T’estim molt,\n\nPau').replace(/\r/g,'').trim()
 const probe=useRef(),book=useRef()
 const [pages,setPages]=useState([]),[page,setPage]=useState(0),[auto,animate]=useState(!still)
 const [more,setMore]=useState(false),direction=useRef(1)
 useLayoutEffect(()=>{
 let active=true
 const measure=()=>{
 if(!active)return
 const sheets=paginate(text,probe.current)
 setPages(sheets);setPage(i=>Math.min(i,sheets.length-1))
 }
 const observer=new ResizeObserver(measure)
 document.fonts.ready.then(()=>{if(active){measure();observer.observe(probe.current)}})
 return()=>{active=false;observer.disconnect()}
 },[text])
 useEffect(()=>{
 const check=()=>{if(book.current)setMore(book.current.getBoundingClientRect().bottom>innerHeight+8)}
 const obs=new ResizeObserver(check);obs.observe(book.current)
 window.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check);check()
 return()=>{obs.disconnect();window.removeEventListener('scroll',check);window.removeEventListener('resize',check)}
 },[])
 const last=page===pages.length-1
 function turn(delta,manual=true){
 if(manual)animate(false)
 direction.current=delta
 setPage(i=>Math.max(0,Math.min(pages.length-1,i+delta)))
 if(book.current.getBoundingClientRect().top<0)book.current.scrollIntoView({block:'start'})
 }
 const flip={enter:d=>({opacity:0,rotateY:still?0:d*47,x:still?0:d*32}),exit:d=>({opacity:0,rotateY:still?0:d*-82,x:still?0:-d*25})}
 return <><div className="book" ref={book}>
 <article aria-hidden className="stationery ruler"><small>18 · XII · 2026</small><h2>Els teus 18 anys</h2><p className="lines" ref={probe}><span/></p><div/></article>
 <AnimatePresence mode="wait" custom={direction.current}>
 {pages.length>0&&<motion.article key={page} className="stationery leaf" custom={direction.current} variants={flip} initial="enter" animate={{opacity:1,rotateY:0,x:0}} exit="exit" transition={{duration:still?0:.46,ease:[.4,0,.2,1]}}>
 <small>18 · XII · 2026</small><h2>Els teus 18 anys</h2>
 <Writing key={pages[page]} text={pages[page]} auto={auto} onComplete={()=>last?animate(false):turn(1,false)}/>
 <div className="folio">
 <button disabled={!page} aria-label="Full anterior" onClick={()=>turn(-1)}><ArrowLeft/></button>
 <div><small>{page+1} / {pages.length}</small><br/>
 {auto?<button onClick={()=>animate(false)}>Llegeix al teu ritme</button>:last?<button onClick={()=>go('album')}>Es nostres records ♡</button>:<button onClick={()=>turn(1)}>Gira es full</button>}</div>
 <button disabled={last} aria-label="Full següent" onClick={()=>turn(1)}><ArrowRight/></button>
 </div></motion.article>}
 </AnimatePresence></div>
 {more&&<button className="lower" aria-label="Baixa per continuar llegint" onClick={()=>window.scrollBy({top:innerHeight*.72,behavior:still?'instant':'smooth'})}><ArrowDown/></button>}
 </>
}
