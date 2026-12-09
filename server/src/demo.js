import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {AppBridge,PostMessageTransport} from '@modelcontextprotocol/ext-apps/app-bridge'
import {positive,negative,calls} from './cases.js'
const $=id=>document.getElementById(id)
const client=new Client({name:'Auis walkthrough',version:'1.1.0'})
const iframe=document.querySelector('iframe')
let current=0,bridge,html,busy=false,ready=false
async function mount(args,result){
  if(bridge)await bridge.close()
  bridge=new AppBridge(null,{name:'Auis walkthrough',version:'1.1.0'},{},{hostContext:{theme:'light',displayMode:'fullscreen',availableDisplayModes:['fullscreen']}})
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
function displayError(e){$('status').textContent='Unable to run this case';$('result').textContent=e.message;busy=false}
async function run(i){
  if(busy||!ready)return
  busy=true;current=i
  const item=positive[i]
  for(const [k,b] of [...$('steps').children].entries())b.setAttribute('aria-pressed',i===k)
  $('next').disabled=true
  $('next').textContent=i===5?'Start again':i===4?'Negative prompts →':'Next case →'
  $('label').textContent=item?'Case 0'+(i+1)+' of 05':'Routing checks'
  $('title').textContent=item?.description||'When to skip Auis'
  $('prompt').textContent=item?.prompt||'Use each prompt in a fresh chat with the plugin enabled. Check that no Auis tool or workflow is invoked.'
  $('status').textContent=item?'Calling /mcp…':'Manual checks'
  $('tool').textContent=item?calls[i].map(c=>c[0]).join(' + '):'Expected calls · 0'
  $('result').textContent=''
  iframe.hidden=!item;$('neg').hidden=!!item
  if(item){
    let response=''
    for(const [name,parameters] of calls[i]){
      const args={example:true,...parameters}
      const result=await client.callTool({name,arguments:args})
      if(result.isError)throw Error(result.content[0].text)
      if(name==='render_ux_map')await mount(args,result)
      if(name!=='render_ux_map'||calls[i].length===1)response=result.content[0].text
    }
    $('result').textContent=response
    $('status').textContent='Response received · /mcp'
  }else{
    $('neg').innerHTML='<small>REVIEW GUIDE</small><h2>Three prompts outside the scope of Auis</h2><p>These are manual routing tests. This client calls the MCP tools directly and cannot assess how a model chooses tools.</p>'+negative.map((n,k)=>'<article><small>0'+(k+1)+' · '+n.description+'</small><h3>'+n.prompt+'</h3><p>Expected result · No Auis action</p></article>').join('')
  }
  busy=false;$('next').disabled=false
}
async function main(){
  await client.connect(new StreamableHTTPClientTransport(new URL('/mcp',location.href)))
  const {tools}=await client.listTools()
  const uri=tools.find(t=>t.name==='render_ux_map')._meta.ui.resourceUri
  html=(await client.readResource({uri})).contents[0].text
  $('steps').innerHTML=Array.from({length:6},(_,i)=>'<button aria-label="Case '+(i+1)+'">'+(i<5?i+1:'−')+'</button>').join('')
  ;[...$('steps').children].forEach((b,i)=>b.onclick=()=>run(i).catch(displayError))
  $('next').onclick=()=>run((current+1)%6).catch(displayError)
  ready=true;await run(0)
}
main().catch(displayError)
