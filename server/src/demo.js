import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {AppBridge,PostMessageTransport} from '@modelcontextprotocol/ext-apps/app-bridge'
import {version} from './version.js'
import {positive,negative,calls,rejected} from './cases.js'
const $=id=>document.getElementById(id)
const client=new Client({name:'Auis walkthrough',version})
const iframe=document.querySelector('iframe')
let current=0,bridge,html,busy=false,ready=false
async function mount(args,result){
  if(bridge)await bridge.close()
  bridge=new AppBridge(null,{name:'Auis walkthrough',version},{},{hostContext:{theme:'light',displayMode:'fullscreen',availableDisplayModes:['fullscreen']}})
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
  $('label').textContent=item?'Case '+(i+1)+' of 5':'Negative cases'
  $('title').textContent=item?.description||'Invalid requests'
  $('prompt').textContent=item?.prompt||'Check that missing data and ineligible pins are rejected without changing the project.'
  $('status').textContent=item?'Calling /mcp…':'Checking inputs…'
  $('tool').textContent=item?calls[i].map(c=>c[0]).join(' + '):'Expected · 3 rejections'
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
    $('neg').innerHTML='<small>Live MCP responses</small><h2>Three requests Auis cannot complete</h2>'
    for(const [k,[name,args]] of rejected.entries()){
      const result=await client.callTool({name,arguments:args})
      if(!result.isError)throw Error('Unexpected success in case '+(k+1))
      const article=document.createElement('article')
      article.innerHTML='<small>'+name+'</small><h3>'+negative[k].prompt+'</h3><p></p>'
      article.querySelector('p').textContent=result.content[0].text
      $('neg').append(article)
    }
    $('status').textContent='3 requests rejected · /mcp'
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
