import React,{useEffect,useRef} from 'react'
import coast from './coast.png'
export default function Waves(){
 const ref=useRef()
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const img=new Image()
  let frame,last=0,width,height,scale,left,top,mask,shade
  function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   const d=Math.min(1.5,devicePixelRatio,1920/w)
   width=canvas.width=Math.round(w*d)
   height=canvas.height=Math.round(h*d)
   const full=height/.32
   scale=Math.max(width/640,full/360)
   left=(width-640*scale)/2
   top=(full-360*scale)/2-(full-height)
   mask=new Path2D()
   // Shoreline in coordinates of the 640 x 360 photograph.
   for(const [x,y] of [[171,251],[349,251],[374,255],[525,255],[524,264],[551,271],[640,281],[640,360],[192,360],[176,345],[166,337],[218,325],[240,309],[225,288],[202,285],[194,269]]){
    mask.lineTo(left+x*scale,top+y*scale)
   }
   mask.closePath()
   shade=ctx.createLinearGradient(0,height-full,0,height)
   shade.addColorStop(0,'#04122b44');shade.addColorStop(.52,'#04112933');shade.addColorStop(1,'#03102255')
  }
  function draw(ms){
   frame=requestAnimationFrame(draw)
   if(ms-last<40||document.hidden||still.matches||document.querySelector('.cinema'))return
   last=ms
   const t=ms*.001,s=img.naturalHeight/360
   ctx.save();ctx.clip(mask)
   for(let y=Math.max(0,Math.floor(top+250*scale));y<height;y++){
    const v=(y-top)/scale,k=Math.max(0,(v-250)/110)
    const phase=22*Math.log(1+6*k)-t*1.65
    const swell=Math.sin(phase)+.42*Math.sin(phase*1.83-t*.6)
    const dy=(.12+1.12*k)*swell
    const dx=(.25+1.6*k)*Math.sin(phase*.82+t*.36)
    const sy=Math.min(img.naturalHeight-s/scale,(v+dy)*s)
    ctx.drawImage(img,0,sy,img.naturalWidth,s/scale,left+dx*scale,y,640*scale,1)
   }
   ctx.fillStyle=shade;ctx.fillRect(0,0,width,height)
   ctx.restore()
  }
  const obs=new ResizeObserver(resize)
  img.onload=()=>{resize();obs.observe(canvas);frame=requestAnimationFrame(draw)}
  img.src=coast
  return()=>{img.onload=null;cancelAnimationFrame(frame);obs.disconnect()}
 },[])
 return <canvas className="waves" ref={ref}/>
}
