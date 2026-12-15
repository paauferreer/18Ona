import {Moment} from './Moment'
import clips from './clips.json'
import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,AnimatePresence,MotionConfig,useReducedMotion} from 'motion/react'
import {Heart,ArrowRight,ArrowLeft,Play,Pause,Plus,X,ChevronLeft,ChevronRight,Volume2,VolumeX,Film} from 'lucide-react'
import gsap from 'gsap'
import Recap from './Recap'
import Sea from './Sea'
import Dump from './Dump'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cedarville-cursive/latin-400.css'
import '@fontsource/dm-sans/latin-400.css'
import './style.css'
import Letter from './Letter'
import './real.css'
const BASE=import.meta.env.BASE_URL
const assetUrl=p=>/^(blob:|https?:|data:)/.test(p)?p:BASE+p.replace(/^\//,'')
const idbOpen=()=>new Promise((res,rej)=>{const r=indexedDB.open('nosotros-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})
const idbGetAll=async()=>{try{const db=await idbOpen();return await new Promise((res,rej)=>{const tx=db.transaction('photos','readonly'),out={},req=tx.objectStore('photos').openCursor();req.onsuccess=e=>{const c=e.target.result;if(c){out[c.key]=URL.createObjectURL(c.value);c.continue()}else res(out)};req.onerror=()=>rej(req.error)})}catch{return{}}}
const idbPut=async(k,b)=>{const db=await idbOpen();return new Promise((res,rej)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').put(b,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
const months='Gener Febrer Març Abril Maig Juny Juliol Agost Setembre Octubre Novembre Desembre'.split(' ')
const label=m=>months[+m.slice(5)-1]+' '+m.slice(0,4)
function Sound(){
 const [on,set]=useState(false),ctx=useRef()
 useEffect(()=>()=>{ctx.current?.close().catch(()=>{})},[])
 function toggle(){
 if(on){ctx.current.close();set(false);return}
 const a=ctx.current=new AudioContext()
 const buffer=a.createBuffer(1,a.sampleRate*8,a.sampleRate),d=buffer.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.18+.11*Math.sin(i/d.length*Math.PI*4))
 const src=a.createBufferSource(),filter=a.createBiquadFilter();filter.frequency.value=560;src.buffer=buffer;src.loop=true;src.connect(filter).connect(a.destination);src.start();set(true)
 }
 return <button aria-label={on?'Atura es so de la mar':'Escolta la mar'} title="La mar" onClick={toggle}>{on?<Volume2/>:<VolumeX/>}</button>
}
function Cover({go,data}){
 const [opening,depart]=useState(false)
 const ref=useRef(),still=useReducedMotion()
 const timeline=useRef();useEffect(()=>()=>timeline.current?.kill(),[])
 function open(){
 if(still)return go('recap')
 depart(true);ref.current.disabled=true
 timeline.current=gsap.timeline({defaults:{ease:'power2.inOut'},onComplete:()=>go('recap')})
 .to('.hero>div:not(.dump),.open span',{opacity:0,y:-25,duration:.55})
 .to('.env',{rotate:'0deg',y:-45,scale:1.24,duration:.82},0)
 .to('.wax',{rotation:-18,y:-10,scale:1.12,duration:.34},.46)
 .to('.wax',{rotation:38,x:75,y:90,opacity:0,duration:.56},.8)
 .to('.lid',{rotateX:180,duration:.86},.95)
 .set('.lid',{zIndex:0},1.4)
 .to('.note',{yPercent:-115,rotation:3,duration:.88},1.6)
 .set('.note',{zIndex:5})
 .to('.fold,.lid',{y:200,opacity:0,duration:.7},2.48)
 .to('.env',{backgroundColor:'transparent',duration:.15},2.48)
 .to('.note',{yPercent:-32,scale:1.42,rotation:0,duration:.75},2.5)
 .to('.note',{opacity:0,duration:.28},3.12)
 }
 return <section className="hero"><Dump live={data.dump} gallery={data.gallery} opening={opening}/><motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.85}}>
 <small>✦　18 de desembre de 2026　✦</small>
 <h1>Per molts d’anys,<em>amor <span className="pulse">🧡</span></em></h1></motion.div>
 <motion.button ref={ref} className="open" onClick={open} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.4}}><div className="env"><div className="lid"/><div className="note">T’estim ♡</div><div className="fold"/><div className="wax">18</div></div><span>Obri sa carta <ArrowRight size={17}/></span></motion.button>
 </section>
}
function FilmShow({list,monthFiles,start,close}){
 const [idx,select]=useState(start.idx),[playing,play]=useState(start.play)
 const dialog=useRef(),m=list[idx]
 function step(n){select(i=>(i+n+list.length)%list.length)}
 useEffect(()=>{dialog.current.showModal()},[])
 useEffect(()=>{if(playing){let timer=setTimeout(()=>idx===list.length-1?play(false):step(1),4500);return()=>clearTimeout(timer)}},[idx,playing])
 return <dialog ref={dialog} onCancel={close} onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
 <button className="close" aria-label="Tanca" onClick={close}><X/></button>
 <div className="movie"><AnimatePresence><Moment key={m} month={m} src={monthFiles?.[m]?assetUrl(monthFiles[m]):BASE+m} step={step} cycle={playing}/></AnimatePresence></div>
 <h2>{label(m)}</h2><div className="controls"><button aria-label="Anterior" onClick={()=>step(-1)}><ChevronLeft/></button><button aria-label={playing?'Pausa':'Reprodueix'} onClick={()=>{if(!playing&&idx===list.length-1)select(0);play(!playing)}}>{playing?<Pause/>:<Play/>}</button><button aria-label="Següent" onClick={()=>step(1)}><ChevronRight/></button></div>
 </dialog>
}
function Upload({m,reload}){
 const [busy,set]=useState(false)
 async function save(e){
 const f=e.target.files[0];if(!f)return
 e.target.value='';set(true)
 try{
 const im=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(1,3000/Math.max(im.width,im.height))
 c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close()
 if(!confirm('Vols desar aquesta foto? · '+label(m)))return
 const body=await new Promise(r=>c.toBlob(r,'image/jpeg',.94))
 if(import.meta.env.MODE==='pages'){await idbPut(m,body)}
 else if(!(await fetch('/'+m,{method:'POST',body})).ok)throw Error()
 await reload()
 }catch{alert('No s’ha pogut desar sa foto. Prova amb una imatge JPG o PNG.')}finally{set(false)}
 }
 return <label className="upload"><Plus/>{busy?'Desant…':'Afegeix una foto'}<input type="file" accept="image/*" disabled={busy} onChange={save}/></label>
}
function Album({data,reload}){
 const [year,pick]=useState(+(data.months.at(-1)||data.end).slice(0,4)),[movie,show]=useState(null)
 const list=data.months.filter(m=>m.startsWith(year))
 return <section className="album"><small>Des de s’agost de 2023</small><h2>Un mes, una foto</h2>
 <div className="years">{Array.from({length:+data.end.slice(0,4)-2022},(_,i)=><button key={i} aria-pressed={year===2023+i} onClick={()=>pick(2023+i)}>{2023+i}</button>)}</div>
 {list.length>0&&<button className="pill" onClick={()=>show({idx:0,play:true})}><Film/>Reviu es {year}</button>}
 <div className="grid" key={year}>{months.map((name,i)=>{
 const m=year+'-'+String(i+1).padStart(2,'0'),idx=list.indexOf(m)
 if(m<'2023-08'||m>data.end)return null
 return <motion.div key={m} className="print" initial={{opacity:0,y:32}} whileInView={{opacity:1,y:0,rotate:i%2?2:-2}} viewport={{once:true}} transition={{delay:(i%4)*.07}} whileHover={{rotate:0,y:-6}}>
 {idx>=0?<button onClick={()=>show({idx,play:false})}>{clips[m]&&<span className="liveBadge">◎ LIVE</span>}<img loading="lazy" src={data.monthFiles?.[m]?assetUrl(data.monthFiles[m]):BASE+m} alt={label(m)}/></button>:m>='2026-12'?<Upload m={m} reload={reload}/>:<div className="empty"><Heart strokeWidth={1}/></div>}{name}</motion.div>
 })}</div>
 {movie&&<FilmShow list={list} monthFiles={data.monthFiles} start={movie} close={()=>show(null)}/>}</section>
}
function App(){
 const pagesMode=import.meta.env.MODE==='pages'
 const isAlbum=()=>pagesMode?location.hash==='#album':location.pathname.replace(/\/+$/,'')==='/album'
 const [data,set]=useState(),[page,change]=useState(isAlbum()?'album':'cover')
 async function reload(){
 const d=await (await fetch(pagesMode?BASE+'data.json':'/data')).json()
 const today=new Date().toISOString().slice(0,7)
 if(!d.end||today>d.end)d.end=today>'2026-12'?today:'2026-12'
 const local=await idbGetAll()
 d.monthFiles={...(d.monthFiles||{}),...local}
 for(const m of Object.keys(local))if(!d.months.includes(m))d.months.push(m)
 d.months.sort();set(d)
 }
 useEffect(()=>{reload();window.onpopstate=e=>change(e.state||(isAlbum()?'album':'cover'))},[])
 function go(p){
 const home=pagesMode?location.pathname:BASE
 const albumUrl=pagesMode?location.pathname+'#album':'/album'
 if(page==='recap'){history.replaceState(p,'',home);change(p);return}
 history.pushState(p,'',p==='album'?albumUrl:home);scrollTo(0,0);change(p)
 }
 return <MotionConfig reducedMotion="user"><Sea/><header><nav><button aria-current={page!=='album'} onClick={()=>go('cover')}>Sa carta</button><button aria-current={page==='album'} onClick={()=>go('album')}>S’àlbum</button></nav>{page!=='recap'&&<Sound/>}</header>
 <AnimatePresence mode="wait">{data&&<motion.main key={page} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.28}}>{page==='cover'?<Cover go={go} data={data}/>:page==='recap'?<Recap finish={()=>go('letter')}/>:page==='letter'?<Letter data={data} go={go}/>:<Album data={data} reload={reload}/>}</motion.main>}</AnimatePresence></MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)

