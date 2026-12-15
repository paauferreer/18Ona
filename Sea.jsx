import React from 'react'; import Waves from './Waves'

// Stable positions keep the sky still while the page scrolls or React renders.
const random=n=>Math.abs(Math.sin(n*127.1+311.7)*43758.5453)%1
const stars=Array.from({length:154},(_,i)=>{
 const bright=i%11===0
 return <i key={i} style={{
 left:random(i)*100+'%',top:Math.pow(random(i+200),1.25)*41+'%',
 width:(bright?2.3:.7+random(i+400)*1.1)+'px',
 boxShadow:bright?'0 0 4px 1px #fff5cfab,0 0 11px 2px #cddfff80':'0 0 3px #dce5ff88',
 animationDuration:(2.2+random(i+600)*4.5)+'s',
 animationDelay:-random(i+800)*7+'s'
 }}/>
})
export default function Sea(){
 return <div className="shore" aria-hidden="true">
 <Waves/><div className="night">{stars}</div>
 <div className="meteor"/><div className="meteor second"/><div className="meteor third"/>
 </div>
}

