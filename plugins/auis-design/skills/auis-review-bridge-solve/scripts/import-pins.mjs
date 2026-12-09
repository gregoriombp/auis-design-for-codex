// Pull a bounded snapshot from the user's local Auis bridge. No remote MCP call.
import { readFile,writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { get } from 'node:http'

const valid=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(v)
export async function snapshot(board,port,token){
  if(!Number.isInteger(port)||port<1||port>65535)throw Error('Specify the port of the trusted local Auis app.')
  if(!valid(board.slug)||!Array.isArray(board.screens)||!board.screens.every(s=>valid(s.id)))throw Error('Invalid map. Check the slug and screen IDs.')
  const read=path=>new Promise((resolve,reject)=>{
    const req=get({hostname:'127.0.0.1',port,path:'/api/review-bridge/'+path,
      signal:AbortSignal.timeout(7000),agent:false,headers:token?{'x-bridge-agent-token':token}:{}},res=>{
      if(res.statusCode!==200){res.resume();reject(Error('Local bridge HTTP '+res.statusCode+'. Check the port and credentials.'));return}
      const chunks=[];let size=0
      res.on('error',reject)
      res.on('data',buf=>{size+=buf.length;if(size>2097152)res.destroy(Error('Bridge response too large.'));else chunks.push(buf)})
      res.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(chunks)))}catch{reject(Error('Invalid response from local bridge.'))}})
    })
    req.on('error',reject)
  })
  const health=await read('health')
  if(!health.ok||health.schemaVersion!==3||health.mode!=='serverless')throw Error('This app does not expose the expected Review Bridge v3 API.')
  const {comments}=await read('comments?origin=ux-flow&flow='+encodeURIComponent(board.slug)+'&view=lean')
  if(!Array.isArray(comments))throw Error('The bridge returned no comments array.')
  const screens=new Set(board.screens.map(s=>s.id))
  const pins=new Map((board.pins||[]).map(p=>[p.id,p]))
  let imported=0
  for(const p of comments){
    if(p.origin!=='ux-flow'||p.flowRef?.flow!==board.slug||!screens.has(p.flowRef.nodeId)||
      !valid(p.id)||typeof p.text!=='string'||!p.text.trim()||p.text.trim().length>800||
      !['open','in_review','resolved','backlog'].includes(p.status))continue
    if(pins.has(p.id)&&pins.get(p.id).screen!==p.flowRef.nodeId)throw Error('A matching ID points to another screen. Reconcile the local map first.')
    pins.set(p.id,{id:p.id,screen:p.flowRef.nodeId,text:p.text.trim(),status:p.status});imported++
  }
  if(pins.size>100)throw Error('Split the map into smaller review sets.')
  return {board:{...board,pins:[...pins.values()]},imported,skipped:comments.length-imported}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const [src,out,port]=process.argv.slice(2)
    if(!src||!out?.endsWith('.auis')||!port)throw Error('Usage: node import-pins.mjs input.auis new-file.auis 3000')
    const {board,imported,skipped}=await snapshot(JSON.parse(await readFile(src,'utf8')),Number(port),process.env.BRIDGE_AGENT_TOKEN)
    const data=JSON.stringify(board,null,2)
    if(Buffer.byteLength(data)>262144)throw Error('This map exceeds the viewer’s file limit.')
    await writeFile(out,data,{flag:'wx',mode:0o600})
    console.log('Imported '+imported+' pins locally. Skipped '+skipped+'. Check the text before sharing.')
  }catch(e){console.error(e instanceof SyntaxError?'Invalid JSON map.':e.message);process.exitCode=1}
}
