import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {AppBridge,PostMessageTransport} from '@modelcontextprotocol/ext-apps/app-bridge'
import {version} from './version.js'
import {positive,negative,calls,rejected} from './cases.js'
const $=id=>document.getElementById(id)
const client=new Client({name:'Auis walkthrough',version})
const iframe=document.querySelector('iframe')
const dark=matchMedia('(prefers-color-scheme: dark)')
// Five requests the tools answer, then three they must refuse.
const refusals=['No map supplied','Unknown screen','Pin already in review']
const checks=[...positive.map((c,i)=>({title:c.description,prompt:c.prompt,expect:c.expected_behavior,calls:calls[i]})),
  ...negative.map((c,i)=>({title:refusals[i],prompt:c.prompt,expect:c.description,calls:[rejected[i]],refuse:true}))]
const done=new Set()
let current=0,bridge,html,busy=false,ready=false
async function mount(args,result){
  if(bridge)await bridge.close()
  bridge=new AppBridge(null,{name:'Auis walkthrough',version},{},{hostContext:{theme:dark.matches?'dark':'light',displayMode:'fullscreen',availableDisplayModes:['fullscreen']}})
  const transport=new PostMessageTransport(iframe.contentWindow,iframe.contentWindow)
  await bridge.connect(transport)
  const loaded=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('View did not initialise. Reload the page.')),12000)
    bridge.oninitialized=async()=>{
      clearTimeout(timer)
      try{await bridge.sendToolInput({arguments:args});await bridge.sendToolResult(result);resolve()}catch(e){reject(e)}
    }
  })
  iframe.srcdoc=html
  await loaded
}
function progress(){
  $('bars').innerHTML=checks.map((_,i)=>`<i class="${done.has(i)?'done':''}"></i>`).join('')
  $('bars').setAttribute('aria-label',done.size+' of '+checks.length+' checks passed')
  $('count').textContent=done.size+' of '+checks.length
  for(const [k,b] of [...$('steps').children].entries()){b.setAttribute('aria-pressed',current===k);b.classList.toggle('done',done.has(k))}
}
function displayError(e){$('status').textContent='Unable to run this check';$('result').textContent=e.message;busy=false;$('next').disabled=false}
async function run(i){
  if(busy||!ready)return
  busy=true;current=i
  const item=checks[i],shows=item.calls.some(c=>c[0]==='render_ux_map')
  progress()
  $('next').disabled=true
  $('next').textContent=i===checks.length-1?'Start again':'Next check'
  $('turn').className='';void $('turn').offsetWidth;$('turn').className='turn'
  $('label').textContent=(item.refuse?'Must be refused · check ':'Check ')+(i+1)+' of '+checks.length
  $('label').className=item.refuse?'warn':''
  $('title').textContent=item.prompt
  $('tool').textContent=item.calls.map(c=>c[0]).join(' + ')
  $('answer').className='answer'+(item.refuse?' warn':'')
  $('result').textContent=''
  $('status').textContent='Calling /mcp…'
  $('note').textContent='Expected: '+item.expect+(shows||item.refuse?'':' This check returns text only, so no view opens.')
  iframe.hidden=!shows
  let response=''
  for(const [name,parameters] of item.calls){
    const args=item.refuse?parameters:{example:true,...parameters}
    const result=await client.callTool({name,arguments:args})
    if(item.refuse){if(!result.isError)throw Error('Unexpected success in check '+(i+1))}
    else if(result.isError)throw Error(result.content[0].text)
    if(name==='render_ux_map')await mount(args,result)
    if(name!=='render_ux_map'||item.calls.length===1)response=result.content[0].text
  }
  $('result').textContent=response
  $('status').textContent=item.refuse?'Rejected as expected · /mcp':'Response received · /mcp'
  done.add(i);progress()
  busy=false;$('next').disabled=false
}
async function main(){
  $('client').textContent='Independent MCP client · '+version
  await client.connect(new StreamableHTTPClientTransport(new URL('/mcp',location.href)))
  const {tools}=await client.listTools()
  const uri=tools.find(t=>t.name==='render_ux_map')._meta.ui.resourceUri
  html=(await client.readResource({uri})).contents[0].text
  $('steps').innerHTML=checks.map((c,i)=>`<button><b>${i+1}</b><span>${c.title}<code>${c.calls.map(x=>x[0]).join(' + ')}</code></span></button>`).join('')
  ;[...$('steps').children].forEach((b,i)=>b.onclick=()=>run(i).catch(displayError))
  $('next').onclick=()=>run((current+1)%checks.length).catch(displayError)
  ready=true;await run(0)
}
main().catch(displayError)
