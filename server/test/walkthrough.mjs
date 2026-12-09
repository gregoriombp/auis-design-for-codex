import { chromium } from 'playwright'
import { mkdir,rename } from 'node:fs/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { start } from '../local.mjs'
const server=start();await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port
const b=await chromium.launch()
const size={width:1536,height:900}
await mkdir('build',{recursive:true})
const ctx=await b.newContext({viewport:size,recordVideo:{dir:'build',size},reducedMotion:'reduce'})
const p=await ctx.newPage()
const f=p.frameLocator('iframe')
const pause=ms=>p.waitForTimeout(ms)
p.setDefaultTimeout(16000)
p.on('pageerror',e=>console.error(e.message))
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,350))})
const shot=name=>p.screenshot({path:'build/'+name+'.png'})
const next=async()=>{await p.locator('#next').click();await p.locator('#next:enabled').waitFor()}
try{
  await p.goto(base+'/demo')
  await f.locator('.node').first().waitFor()
  assert.equal(await f.locator('.node').count(),7)
  await shot('golden-eye');await pause(3300)
  await f.getByText('Use a template',{exact:true}).click();await pause(2000)
  await f.getByText('All journeys',{exact:true}).click()
  await next();await pause(1800)
  await f.locator('[data-act=screen][data-v=editor]').click()
  await f.locator('aside').waitFor();await pause(3800)
  await next();await f.locator('table').waitFor()
  assert.equal(await f.locator('td .warn.cell').count(),3)
  await shot('state-map');await pause(3600)
  await f.getByText('Missing states',{exact:true}).click();await pause(2100)
  await next()
  await f.getByText('Retrying',{exact:true}).click()
  await pause(4100)
  await next();await f.locator('input[value=R-01]').check()
  assert.equal(await f.locator('input[value=R-03]').isDisabled(),true)
  await shot('review-bridge');await pause(3400)
  await f.locator('[data-act=preview]').click()
  const draft=await f.locator('#draft').inputValue()
  assert.match(draft,/R-01/);assert.doesNotMatch(draft,/R-02|R-03/)
  await pause(5000);await f.locator('dialog [data-act=dismiss]').click()
  await next();await p.locator('#neg').waitFor();assert.equal(await p.locator('#neg article').count(),3);await shot('negative');await pause(9000)
}catch(e){
  console.error((await p.locator('aside').innerText()).slice(0,600));await shot('error');throw e
}finally{
  const video=p.video();await ctx.close();await rename(await video.path(),'build/walkthrough.webm')
  server.close();await b.close()
}
