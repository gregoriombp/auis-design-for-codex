import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {start} from '../local.mjs'
import {sample} from '../src/example.js'
import {validate,analyse} from '../src/core.js'
import {layout,W} from '../src/layout.js'
import {version} from '../src/version.js'
import {calls} from '../src/cases.js'
let server,client,endpoint,tools
before(async()=>{
  if(process.env.MCP_TEST_URL)endpoint=process.env.MCP_TEST_URL
  else{
    server=start();await once(server,'listening')
    endpoint='http://127.0.0.1:'+server.address().port+'/mcp'
  }
  client=new Client({name:'Auis tests',version})
  await client.connect(new StreamableHTTPClientTransport(new URL(endpoint)))
  tools=(await client.listTools()).tools
})
after(async()=>{await client?.close();server?.close()})
const call=(name,args)=>client.callTool({name,arguments:args})
const run=i=>Promise.all(calls[i].map(([name,args])=>call(name,{example:true,...args})))
test('01 · Golden Eye uses an MCP Apps HTML resource',async()=>{
  const [r]=await run(0)
  assert.equal(r.structuredContent.screens.length,7)
  assert.equal(r._meta.board.journeys.length,3)
  const {uri}= {uri:tools.find(t=>t.name==='render_ux_map')._meta.ui.resourceUri}
  const res=(await client.readResource({uri})).contents[0]
  assert.equal(res.mimeType,'text/html;profile=mcp-app')
  assert.match(res.text,/Golden Eye/);assert.match(res.text,/Review Bridge/);assert.match(res.text,/State Map/)
})
test('02 · shared screens and directed connections',async()=>{
  const [{structuredContent:r}]=await run(1)
  assert.deepEqual(r.shared,['home','editor','review','live'])
  assert.deepEqual(r.unmapped,[]);assert.deepEqual(r.loops,[]);assert.equal(r.edges.length,8)
})
test('03 · explicit coverage and unassessed screens',async()=>{
  const [{structuredContent:r},v]=await run(2)
  assert.equal(v.structuredContent.view,'states')
  assert.equal(r.covered,8);assert.equal(r.required,11)
  assert.deepEqual(r.gaps.map(g=>g.state),['Name taken','Error','Retrying'])
  assert.equal(r.unassessed.length,4)
})
test('04 · scope to editor',async()=>{
  const [{structuredContent:r}]=await run(3)
  assert.equal(r.covered,3);assert.equal(r.required,4)
  assert.deepEqual(r.gaps,[{screen:'editor',state:'Retrying'}])
})
test('05 · only selected open feedback in handoff',async()=>{
  const [v,{structuredContent:r}]=await run(4)
  assert.equal(v.structuredContent.view,'review')
  assert.match(r.draft,/R-01/);assert.doesNotMatch(r.draft,/R-02|R-03/)
  assert.equal(v._meta.board.pins[0].status,'open')
})
test('reject missing or ambiguous input and external URLs',async()=>{
  for(const args of [{},{board:sample,example:true},{example:true,url:'https://example.com'}])
    assert.equal((await call('analyse_ux_flow',args)).isError,true)
})
test('reject unknown references, duplicate IDs and undeclared screens',async()=>{
  for(const board of [{...sample,journeys:[{name:'bad',path:['missing']}]},{...sample,screens:[...sample.screens,sample.screens[0]]}])
    assert.equal((await call('render_ux_map',{board})).isError,true)
  assert.equal((await call('analyse_state_coverage',{example:true,screenId:'unknown'})).isError,true)
})
test('reject unknown, duplicate and non-open pins',async()=>{
  for(const pinIds of [['R-03'],['R-01','R-01'],['R-99']])
    assert.equal((await call('prepare_review',{example:true,pinIds})).isError,true)
})
test('revisits count once per journey, cycles lay out and unmapped screens remain visible',async()=>{
  const board=validate({...sample,journeys:[{name:'loop',path:['home','editor','home']}]})
  const a=analyse(board)
  assert.deepEqual(a.shared,[]);assert.equal(a.loops.length,1);assert.equal(a.unmapped.length,5)
  assert.equal(layout(board,a).pos.size,7)
  const r=await call('analyse_ux_flow',{board})
  assert.deepEqual(r.structuredContent.loops,a.loops)
})
test('published viewer address stays available and points to auis.design',async()=>{
  const uri=tools.find(t=>t.name==='render_ux_map')._meta.ui.resourceUri
  assert.equal(uri,'ui://auis/board-v1-1-0.html')
  assert.match((await client.readResource({uri})).contents[0].text,/https:\/\/www\.auis\.design\//)
})
test('routes clear every card and cards never overlap',()=>{
  let seed=7
  const next=n=>(seed=seed*16807%2147483647)%n
  for(let round=0;round<60;round++){
    const n=2+next(58),screens=Array.from({length:n},(_,i)=>({id:'s'+i,title:'Screen '+i,states:[]}))
    const journeys=Array.from({length:1+next(12)},(_,i)=>({name:'Journey '+i,path:Array.from({length:1+next(round%10?9:90)},()=>'s'+next(n))}))
    const board=validate({title:'Map',slug:'map',screens,journeys}),{pos,routes}=layout(board,analyse(board)),cards=[...pos]
    assert.equal(pos.size,n)
    cards.forEach(([a,p],i)=>{
      assert.ok(Number.isFinite(p.x+p.y))
      for(const [b,q] of cards.slice(i+1))assert.ok(p.x>=q.x+W||q.x>=p.x+W||p.y>=q.y+q.h||q.y>=p.y+p.h,a+' overlaps '+b)
    })
    for(const r of routes)for(let i=1;i<r.points.length;i++)for(const [id,c] of cards){
      if(id===r.from||id===r.to)continue
      const [[x1,y1],[x2,y2]]=[r.points[i-1],r.points[i]]
      assert.ok(Math.max(x1,x2)<=c.x+1||Math.min(x1,x2)>=c.x+W-1||Math.max(y1,y2)<=c.y+1||Math.min(y1,y2)>=c.y+c.h-1,r.from+' to '+r.to+' runs behind '+id)
    }
  }
})
test('read-only tools and no remote file access',async()=>{
  assert.equal(tools.length,5)
  assert.ok(tools.every(t=>t.annotations.readOnlyHint&&!t.annotations.openWorldHint&&!t.annotations.destructiveHint))
  const f=tools.find(t=>t.name==='open_auis_file')
  assert.deepEqual(f._meta.ui.visibility,['app'])
  const r=await call(f.name,{file:{name:'safe.auis',resourceUri:'file:///unavailable'}})
  assert.deepEqual(r.structuredContent,{file:true})
})
test('reject invalid origins, no unsolicited event stream',async()=>{
  assert.equal((await fetch(endpoint,{method:'POST',headers:{origin:'https://example.org'}})).status,403)
  assert.equal((await fetch(endpoint)).status,405)
})
