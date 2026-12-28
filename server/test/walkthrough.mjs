import { chromium } from 'playwright'
import { mkdir,rename,writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { start } from '../local.mjs'
const server=start();await once(server,'listening')
const base='http://127.0.0.1:'+server.address().port
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL})
const size={width:1536,height:900}
await mkdir('build',{recursive:true})
const ctx=await b.newContext({viewport:size,recordVideo:{dir:'build',size}})
const p=await ctx.newPage()
// SHARP=1 also saves full-quality frames with their timing, ready for ffmpeg's concat reader.
const frames=[]
if(process.env.SHARP){
  await mkdir('build/frames',{recursive:true})
  const cdp=await ctx.newCDPSession(p)
  cdp.on('Page.screencastFrame',async({data,metadata,sessionId})=>{
    const name=`${String(frames.length).padStart(5,'0')}.jpg`;frames.push([name,metadata.timestamp])
    cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    await writeFile('build/frames/'+name,data,'base64')
  })
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:93})
}
const f=p.frameLocator('iframe')
const pause=ms=>p.waitForTimeout(ms)
p.setDefaultTimeout(20000)
p.on('pageerror',e=>console.error(e.message))
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,350))})
const shot=name=>p.screenshot({path:'build/'+name+'.png'})
const next=async()=>{await p.locator('#next').click();await p.locator('#next:enabled').waitFor()}
try{
  await p.goto(base+'/demo')
  await f.locator('.node').first().waitFor()
  assert.equal(await f.locator('.node').count(),7)
  assert.equal(await f.locator('.node .pv').count(),7)
  await shot('golden-eye');await pause(2600)
  // One picker holds every journey. Hover previews a path, a click selects it.
  await f.locator('.trigger').hover();await f.locator('.picker.settled').waitFor();await pause(700)
  for(const j of [0,1,2]){await f.locator(`.row[data-j="${j}"]`).hover();await pause(1000)}
  assert.equal(await f.locator('.node.dim').count(),2)
  await shot('journeys')
  await f.locator('.row[data-j="2"]').click();await pause(1300)
  await f.locator('[data-walk=play]').click()
  await f.locator('.where',{hasText:'5 of 5'}).waitFor();await shot('walk')
  await f.locator('.where',{hasText:'5 stops'}).waitFor();await pause(900)
  // A card opens its screen in place, with its states beside it. Walk plays the journey from there.
  await f.locator('.node[data-id=home]').click()
  await f.locator('.screen .view .pv').waitFor();await shot('screen');await pause(1800)
  await f.locator('.side .tile',{hasText:'Empty'}).click();await pause(1400)
  await f.locator('.side .tile',{hasText:'Default'}).click();await pause(700)
  await f.locator('[data-act=film]').click()
  await f.locator('.crumbs h2',{hasText:'Published'}).waitFor();await pause(1500)
  await f.locator('[data-act=back]').click();await f.locator('.node').first().waitFor();await pause(900)
  await next();assert.equal(await p.locator('iframe').isHidden(),true);await pause(3600)
  await next();await f.locator('.list').waitFor()
  assert.equal(await f.locator('.tile.warn').count(),3)
  await shot('state-map');await pause(3400)
  await f.locator('[data-act=gaps][data-v="1"]').click();assert.equal(await f.locator('.group').count(),3);await pause(2000)
  await f.locator('.tile.warn',{hasText:'Retrying'}).click()
  await f.locator('.gapcard').waitFor();await shot('missing-state');await pause(2200)
  await f.locator('.gapcard [data-act=ask]').click()
  assert.match(await f.locator('#draft').inputValue(),/State: Retrying, required and missing\nRequest: build this state\./)
  await pause(3200);await f.locator('dialog [data-act=dismiss]').click()
  await next();await pause(3600)
  await next();await f.locator('#panel.show').waitFor()
  await f.locator('input[value=R-01]').check()
  assert.equal(await f.locator('input[value=R-03]').isDisabled(),true)
  await shot('review-bridge');await pause(3000)
  await f.locator('[data-act=preview]').click()
  const draft=await f.locator('#draft').inputValue()
  assert.match(draft,/R-01/);assert.doesNotMatch(draft,/R-02|R-03/)
  await pause(4200);await f.locator('dialog [data-act=dismiss]').click()
  // Three requests the tools must refuse.
  for(const text of ['Supply the screen inventory','Screen ID not found','Only open pins']){
    await next();await p.locator('#result',{hasText:text}).waitFor()
    assert.match(await p.locator('#status').innerText(),/Rejected as expected/);await pause(2800)
  }
  assert.equal(await p.locator('#count').innerText(),'8 of 8');await shot('negative');await pause(1500)
}catch(e){
  console.error((await p.locator('aside').innerText()).slice(0,600));await shot('error');throw e
}finally{
  const video=p.video();await ctx.close();await rename(await video.path(),'build/walkthrough.webm')
  if(frames.length)await writeFile('build/frames/list.txt',frames.map(([n,t],i)=>`file ${n}\nduration ${((frames[i+1]?.[1]??t+1)-t).toFixed(4)}`).join('\n')+`\nfile ${frames.at(-1)[0]}\n`)
  server.close();await b.close()
}
