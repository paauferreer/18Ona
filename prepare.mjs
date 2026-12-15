import {chromium} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
const dir='privado/fotos/fotos descargadas',files=fs.readdirSync(dir,{recursive:true}).map(x=>path.join(dir,x))
const base=x=>path.parse(x).name.toLowerCase()
const pics=files.filter(x=>/\.(jpe?g|png)$/i.test(x)), clips=files.filter(x=>/\.mov$/i.test(x))
fs.mkdirSync('privado/thumb',{recursive:true})
const browser=await chromium.launch()
const page=await browser.newPage()
const rows=[]
for(const pic of pics){
 const thumb='privado/thumb/'+rows.length+'.jpg'
 try{
 const raw=fs.readFileSync(pic).toString('base64')
 const jpg=await page.evaluate(async raw=>{
 const img=new Image();img.src='data:image/jpeg;base64,'+raw;await img.decode()
 const c=document.createElement('canvas'),s=Math.min(1,640/Math.max(img.width,img.height))
 c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',.84).split(',')[1]
 },raw)
 fs.writeFileSync(thumb,Buffer.from(jpg,'base64'))
 rows.push({pic,thumb,clip:clips.find(x=>base(x)===base(pic))})
 }catch(e){console.error(pic,e.message)}
}
fs.writeFileSync('privado/dump.json',JSON.stringify(rows))
console.log(rows.length,rows.filter(x=>x.clip).length)
await browser.close()
