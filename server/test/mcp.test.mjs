import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import {start} from '../local.mjs'
import {sample} from '../src/example.js'
import {validate,analyse,layout} from '../src/core.js'
import {calls} from '../src/cases.js'
let server,client,endpoint,tools
before(async()=>{
  if(process.env.MCP_TEST_URL)endpoint=process.env.MCP_TEST_URL
  else{
    server=start();await once(server,'listening')
    endpoint='http://127.0.0.1:'+server.address().port+'/mcp'
  }
  client=new Client({name:'Auis tests',version:'1.1.0'})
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
