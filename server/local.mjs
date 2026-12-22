import { serve } from '@hono/node-server'
import { readFile } from 'node:fs/promises'
import { respond } from './src/server.js'
export function start(port=0){
  return serve({hostname:'127.0.0.1',port,fetch:async req=>{
    const url=new URL(req.url)
    if(url.hostname!=='127.0.0.1'&&url.hostname!=='localhost')return new Response('Invalid host',{status:403})
    if(url.pathname==='/mcp')return respond(req)
    const file=url.pathname.slice(1)||'index.html'
    if(!/^[a-z0-9.-]+$/i.test(file))return new Response('Not found',{status:404})
    const name=file.includes('.')?file:file+'.html'
    try{
      const data=await readFile(new URL('public/'+name,import.meta.url))
      return new Response(data,{headers:{'content-type':({'js':'text/javascript','svg':'image/svg+xml','auis':'application/json','mp4':'video/mp4','woff2':'font/woff2'})[name.split('.').pop()]||'text/html; charset=utf-8'}})
    }catch{return new Response('Not found',{status:404})}
  }})
}
if(process.argv[1]===new URL(import.meta.url).pathname)start(Number(process.env.PORT||4317))
