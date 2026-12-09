import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {sample} from '../src/example.js'
import {validate} from '../src/core.js'
import {snapshot} from '../../plugins/auis-design/skills/auis-review-bridge-solve/scripts/import-pins.mjs'
test('bridge imports only matching pins and excludes author details, tokens and replies',async t=>{
  const seen=[]
  const server=createServer((req,res)=>{
    seen.push([req.method,req.url,req.headers['x-bridge-agent-token']])
    const pin={origin:'ux-flow',flowRef:{flow:'workspace',nodeId:'home'},status:'open',id:'R-04',text:'Check label',authorName:'Reviewer',replies:['private']}
    res.end(JSON.stringify(req.url.endsWith('/health')?{ok:true,schemaVersion:3,mode:'serverless'}:{comments:[pin,{...pin,id:'R-05',origin:'page'},{...pin,id:'R-06',flowRef:{flow:'other',nodeId:'home'}}]}))
  })
  server.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>server.close())
  const r=await snapshot(sample,server.address().port,'test-only-token')
  assert.equal(r.imported,1);assert.equal(r.skipped,2)
  assert.deepEqual(validate(r.board).pins.at(-1),{id:'R-04',screen:'home',text:'Check label',status:'open'})
  assert.equal(seen.length,2);assert.ok(seen.every(([m,url,h])=>m==='GET'&&url.startsWith('/api/review-bridge/')&&h==='test-only-token'))
  assert.doesNotMatch(JSON.stringify(r),/private|Reviewer|test-only-token/)
})
test('bridge rejects redirects and invalid ports',async t=>{
  const s=createServer((req,res)=>{res.writeHead(302,{Location:'https://example.org'});res.end()})
  s.listen(0,'127.0.0.1');await once(s,'listening');t.after(()=>s.close())
  await assert.rejects(snapshot(sample,s.address().port),/302/)
  await assert.rejects(snapshot(sample,0),/port/)
})
