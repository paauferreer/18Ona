import {chromium} from 'playwright'
const b=await chromium.launch()
try{
for(const width of [390,1180]){
 const p=await b.newPage({viewport:{width,height:820}})
 p.setDefaultTimeout(10000)
 p.on('requestfailed',r=>console.log(r.failure()));p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:18124/')
 await p.waitForTimeout(1700)
 console.log(width,await p.locator('.dump button:visible').count(),await p.evaluate(()=>[...document.images].filter(i=>i.naturalWidth).length))
 await p.click('.dump button')
 await p.waitForSelector('dialog img')
 for(let i=0;i<8&&!await p.locator('.live').count();i++)await p.click('.controls button:last-child')
 if(await p.locator('.live').count()){await p.click('.live');await p.waitForTimeout(650);console.log(await p.locator('.controls').innerText())}
 await p.click('.close')
 await p.click('.open')
 await p.waitForSelector('article')
 console.log('letter ok')
 await p.close()
}
}finally{await b.close()}


