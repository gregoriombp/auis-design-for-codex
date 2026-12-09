import { App } from '@modelcontextprotocol/ext-apps'
import { Workflow, Grid2X2, MessagesSquare, FolderOpen, Download, Minus, Plus, Maximize, X, Check, CircleDashed, CornerDownRight, Expand, Moon, Sun, MessageSquarePlus, Copy, ArrowUpRight, Frame, Send } from 'lucide'
import { sample } from './example.js'
import { validate, analyse, layout, handoff } from './core.js'
const el=id=>document.getElementById(id)
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const svg=i=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i.map(([k,attrs])=>'<'+k+' '+Object.entries(attrs).map(([key,value])=>key+'="'+value+'"').join(' ')+'/>').join('')}</svg>`
const btn=(act,label,c='',more='')=>`<button type="button" data-act="${act}" class="${c}" ${more}>${label}</button>`
const icon=(act,i,t)=>btn(act,svg(i),'icon',`title="${esc(t)}" aria-label="${esc(t)}"`)
const toggle=(act,v,sel,label,c='')=>btn(act,label,c,`aria-pressed="${v===sel}" data-v="${esc(v)}"`)
const views={golden:[Workflow,'Golden Eye'],states:[Grid2X2,'State Map'],review:[MessagesSquare,'Review Bridge']}
const colours=['#7156e9','#008d7e','#d5712f','#357bd8','#b14c95','#738d35']
const dot=i=>`<span class="dot" style="--c:${colours[i%colours.length]}"></span>`
let board,stats,map,view='golden',demo=true,focus='',state='',journey=-1,gapsOnly=false,filter='all',selected=new Set(),app,connected=false,mode='inline',canExpand=false,canSend=false,zoom=1,x=0,y=0,timer,dirty=false
const embedded=window.parent!==window
const toast=t=>{el('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('toast').textContent='',4500)}
const screen=id=>board.screens.find(s=>s.id===id)
const open=p=>(p.status||'open')==='open'
const missing=id=>stats.gaps.filter(g=>g.screen===id)
const states=s=>[...new Set([...s.states,...s.expected||[]])]
const theme=t=>{document.documentElement.dataset.theme=t==='dark'?'dark':'light'}
theme(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')
function load(data,isExample=false,v='golden',id=''){
  const b=validate(data)
  board=b;stats=analyse(b);map=layout(b,stats);demo=isExample;dirty=false
  view=Object.hasOwn(views,v)?v:'golden';focus=screen(id)?id:'';state='';journey=-1;gapsOnly=false;filter='all';selected.clear();render()
}
function openText(text){
  if(text.length>262144)throw Error('Open a map smaller than 256 KB.')
  let obj
  try{obj=JSON.parse(text)}catch{throw Error('Choose a JSON map saved as .auis. Scripts cannot be opened.')}
  load(obj)
}
function controls(){
  el('tabs').innerHTML=Object.entries(views).map(([k,[i,t]])=>toggle('view',k,view,svg(i)+t)).join('')
  el('actions').innerHTML=icon('theme',document.documentElement.dataset.theme==='dark'?Sun:Moon,'Switch theme')+
    (canExpand?icon('expand',Expand,mode==='fullscreen'?'Return to chat':'Full screen'):'')+
    btn('open',svg(FolderOpen)+'<span>Open</span>','outline','aria-label="Open map" title="Open a .auis file"')+
    btn('save',svg(Download)+'<span>Export</span>','primary','aria-label="Export map" title="Export a .auis file"')
}
function header(){
  const counters=`${board.journeys.length} journeys · ${board.screens.length} screens · ${stats.shared.length} shared · ${stats.loops.length} revisits`
  const coverage=`${stats.covered} of ${stats.required} required states present · ${stats.gaps.length} missing · ${stats.unassessed.length} screens unassessed`
  const inbox=`${board.pins.filter(open).length} open · ${board.pins.length} total · ${selected.size} selected`
  const filters=view==='golden'?[toggle('journey',-1,journey,'All journeys'),...board.journeys.map((j,i)=>toggle('journey',i,journey,dot(i)+'<span class="ellipsis">'+esc(j.name)+'</span>'))]:
    view==='states'?[toggle('gaps',0,+gapsOnly,'All screens'),toggle('gaps',1,+gapsOnly,'Missing states')]:
    [toggle('filter','all',filter,'All pins'),toggle('filter','open',filter,'Open'),btn('preview','Preview handoff'+(selected.size?' · '+selected.size:''),'primary',selected.size?'':'disabled')]
  return `<div class="titlebar"><div><div class="row wrap"><h1>${esc(board.title)}</h1>${demo?'<span class="pill">Example</span>':''}${dirty?'<span class="pill">Local edits</span>':''}</div><div class="sub">${view==='golden'?counters:view==='states'?coverage:inbox}</div></div><div class="filters">${filters.join('')}</div></div>`
}
function canvas(){
  const lines=stats.edges.map(e=>{
    const a=map.pos.get(e.from),b=map.pos.get(e.to)
    const lit=journey===-1||e.via.includes(journey)
    const colour=!lit?'var(--grid)':journey===-1&&e.via.length>1?'var(--muted)':colours[(journey===-1?e.via[0]:journey)%colours.length]
    const d=b.x>a.x?`M${a.x+172} ${a.y+61} C${a.x+200} ${a.y+61} ${b.x-28} ${b.y+61} ${b.x-5} ${b.y+61}`:
      `M${a.x+120} ${a.y+122} Q${a.x+120} ${map.height-25} ${a.x+85} ${map.height-25} H${b.x+75} Q${b.x+52} ${map.height-25} ${b.x+52} ${b.y+127}`
    return `<path d="${d}" stroke="${colour}" stroke-width="${lit?2:1}" fill="none" marker-end="url(#arrow)" ${b.x<=a.x?'stroke-dasharray="5 5"':''}/>`
  }).join('')
  const nodes=board.screens.map((s,i)=>{
    const p=map.pos.get(s.id),m=stats.membership[s.id],g=missing(s.id).length,n=board.pins.filter(k=>k.screen===s.id&&open(k)).length
    return btn('screen',`<span class="row"><span>${String(i+1).padStart(2,'0')}</span><span class="dots">${m.map(dot).join('')||'Unmapped'}</span></span><strong>${esc(s.title)}</strong><span class="row"><span>${s.states.length} state${s.states.length===1?'':'s'}</span>${g?'<span class="gap">'+g+' missing</span>':m.length>1?'Shared':''}</span>${n?'<span class="pin">'+n+'</span>':''}`,
      'node'+(focus===s.id?' selected':'')+(journey>=0&&!m.includes(journey)?' dim':''),`data-v="${s.id}" style="left:${p.x}px;top:${p.y}px" title="${esc(s.title)}" aria-pressed="${s.id===focus}"`)
  }).join('')
  return `<div id="canvas" tabindex="0" aria-label="Journey graph. Drag to pan or use the arrow keys."><div id="plane"><svg width="${map.width}" height="${map.height}" aria-hidden="true"><defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L6 3L0 6Z" fill="var(--muted)"/></marker></defs>${lines}</svg>${nodes}</div><div class="tools">${icon('out',Minus,'Zoom out')}${btn('reset','100%','','id="zoom" aria-label="Reset zoom"')}${icon('in',Plus,'Zoom in')}<i></i>${icon('fit',Maximize,'Fit map')}</div></div>`
}
function transform(){
  if(!el('plane'))return
  el('plane').style.transform=`translate(${x}px,${y}px) scale(${zoom})`
  el('zoom').textContent=Math.round(zoom*100)+'%'
}
function fit(scale){
  const c=el('canvas');if(!c)return
  const w=c.clientWidth,h=c.clientHeight-24,old=zoom
  zoom=scale?Math.min(3,Math.max(.08,scale)):Math.min(1.24,Math.max(.48,Math.min(w/map.width,h/map.height)))
  if(scale){x=w/2-(w/2-x)*zoom/old;y=h/2-(h/2-y)*zoom/old}
  else{
    const p=map.pos.get(focus||board.journeys[Math.max(0,journey)].path[0])
    x=map.width*zoom<=w?(w-map.width*zoom)/2:Math.min(5,w/2-(p.x+86)*zoom)
    y=map.height*zoom<=h?(h-map.height*zoom)/2:h/2-(p.y+61)*zoom
  }
  transform()
}
function pan(){
  const c=el('canvas');if(!c)return
  let drag
  c.onpointerdown=e=>{if(e.target.closest('button,.tools'))return;c.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y];c.classList.add('drag')}
  c.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];transform()}}
  c.onlostpointercapture=()=>{drag=null;c.classList.remove('drag')}
  c.onkeydown=e=>{if(e.target===c&&e.key.startsWith('Arrow')){e.preventDefault();x+=({ArrowLeft:40,ArrowRight:-40})[e.key]||0;y+=({ArrowUp:40,ArrowDown:-40})[e.key]||0;transform()}}
  c.onwheel=e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)fit(zoom*Math.exp(-e.deltaY/200));else{x-=e.deltaX;y-=e.deltaY;transform()}}
  fit()
}
function chips(s){
  return states(s).map((t,i)=>{
    const miss=!s.states.includes(t)
    return btn('cell',svg(miss?CircleDashed:Check)+esc(t),'cell'+(miss?' warn':''),`data-v="${s.id}" data-index="${i}" title="${miss?'Missing':'Observed'}" aria-pressed="${focus===s.id&&state===t}"`)
  }).join('')||'<span class="muted">No states recorded</span>'
}
function matrix(){
  const rows=board.screens.filter(s=>!gapsOnly||missing(s.id).length).map(s=>{
    const n=s.expected?.length,g=missing(s.id).length
    return `<tr class="${focus===s.id?'active':''}"><td>${btn('screen',esc(s.title),'textbtn',`data-v="${s.id}"`)}</td><td><div class="cells">${chips(s)}</div></td><td>${n?`<span class="${g?'gap':'good'}">${n-g} / ${n}</span>`:'<span class="muted small">Unassessed</span>'}</td></tr>`
  }).join('')
  return `<div class="list"><table class="table"><thead><tr><th>Screen</th><th>States · dashed labels are missing</th><th>Required</th></tr></thead><tbody>${rows}</tbody></table>${rows?'':'<p class="blank">No gaps in declared requirements.</p>'}</div>`
}
function review(){
  const rows=board.pins.filter(p=>filter==='all'||open(p)).map(p=>`<div class="pinrow"><input type="checkbox" aria-label="Select ${p.id}" value="${p.id}" ${selected.has(p.id)?'checked':''} ${open(p)?'':'disabled'}><div class="grow"><div class="row">${btn('locate',esc(screen(p.screen).title),'textbtn',`data-v="${p.id}"`)}${p.state?'<span class="tag">'+esc(p.state)+'</span>':''}<span class="pill">${p.id}</span></div><p>${esc(p.text)}</p></div><span class="pill">${(p.status||'open').replace('_',' ')}</span></div>`).join('')
  return `<div class="list">${rows||'<p class="blank">No pins here. Select a screen in Golden Eye to add feedback.</p>'}</div>`
}
function inspector(){
  if(!focus)return ''
  const s=screen(focus),pins=board.pins.filter(p=>p.screen===focus&&(!state||!p.state||p.state===state))
  return `<aside aria-label="Screen details"><div><div class="bar"><span class="label">Screen</span>${icon('close',X,'Close details')}</div><h2>${esc(s.title)}</h2><p class="muted">${esc(s.note||s.id)}</p></div>
   ${view==='golden'?`<section class="stack"><h3>Journeys</h3>${stats.membership[s.id].map(i=>`<div class="row small">${dot(i)}${esc(board.journeys[i].name)}</div>`).join('')||'<p class="muted">Outside all paths</p>'}</section>`:''}
   <section class="stack"><h3>${state?esc(state):'States'}</h3>${state?`<p class="muted">${s.states.includes(state)?'Observed on this screen.':'Required but missing from this screen.'}</p>`:`<div class="cells">${chips(s)}</div>`}${view!=='states'?btn('states',svg(Grid2X2)+' Inspect states','outline'):''}</section>
   <section class="stack"><h3>Review pins · ${pins.length}</h3>${pins.map(p=>`<div><span class="pill">${p.id} · ${(p.status||'open').replace('_',' ')}</span><p class="small">${esc(p.text)}</p></div>`).join('')}${btn('add',svg(MessageSquarePlus)+' Add pin','primary')}${view!=='review'?btn('review','Review Bridge '+svg(ArrowUpRight),'outline'):''}</section></aside>`
}
function render(){
  const prev=document.querySelector('.list')?.scrollTop||0
  controls()
  el('root').innerHTML=header()+`<div class="area">${view==='golden'?canvas():view==='states'?matrix():review()}${inspector()}</div><footer><div class="row">${view==='golden'?'<span class="row"><span class="dot" style="--c:#7156e9"></span>Open pins</span><span>Drag to pan · Select a screen</span>':view==='states'?'Only declared requirements count towards coverage.':'Select open pins to prepare a draft. Nothing is posted.'}</div><div class="row">${embedded?'Auis Design · 1.1.0':'<a href="/demo">MCP demo</a><a href="/support">Help</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a>'}</div></footer>`
  if(document.querySelector('.list'))document.querySelector('.list').scrollTop=prev
  pan()
}
function dialog(title,body,buttons){
  el('dialog').innerHTML=`<div class="stack"><div class="bar"><h2>${title}</h2>${icon('dismiss',X,'Close')}</div>${body}<div class="row end wrap">${buttons}</div></div>`
  el('dialog').showModal()
}
function add(){
  const s=screen(focus)
  dialog('Add a review pin',`<div class="stack"><label for="at">${esc(s.title)}</label><select id="at"><option value="">Whole screen</option>${states(s).map(t=>`<option ${t===state?'selected':''}>${esc(t)}</option>`).join('')}</select><label for="feedback">What should change?</label><textarea id="feedback" autofocus maxlength="800"></textarea><p class="muted">Saved in this tab. Export the map to keep your changes.</p></div>`,btn('dismiss','Cancel')+btn('commit','Add pin','primary'))
}
function commit(){
  const text=el('feedback').value.trim();if(!text){el('feedback').focus();return}
  const id='local-'+crypto.randomUUID().slice(0,8)
  const pin={id,screen:focus,text,status:'open',...(el('at').value?{state:el('at').value}:{})}
  board=validate({...board,pins:[...board.pins,pin]});dirty=true;state=pin.state||''
  el('dialog').close();render();toast('Pin added locally')
}
function preview(){
  const draft=handoff(board,[...selected])
  dialog('Review handoff',`<p class="muted">Only the selected feedback is included. This draft does not update the project or post comments.</p><textarea readonly rows="9" aria-label="Review draft" id="draft">${esc(draft)}</textarea>`,btn('copy',svg(Copy)+' Copy draft',canSend?'outline':'primary')+(canSend?btn('send',svg(Send)+' Send to chat','primary'):''))
}
function save(){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(board,null,2)],{type:'application/json'}))
  a.href=url;a.download=board.slug+'.auis';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const actions={
  theme(){theme(document.documentElement.dataset.theme==='dark'?'light':'dark');controls()},
  async expand(){await app.requestDisplayMode({mode:mode==='fullscreen'?'inline':'fullscreen'})},
  view(v){view=v;render()},states(){view='states';render()},review(){view='review';render()},
  screen(v){focus=focus===v?'':v;state='';render()},
  cell(v,b){const s=states(screen(v))[Number(b.dataset.index)];state=focus===v&&state===s?'':s;focus=v;render()},
  close(){focus='';state='';render()},journey(v){journey=Number(v);render()},gaps(v){gapsOnly=!!Number(v);focus='';state='';render()},
  filter(v){filter=v;render()},locate(v){const p=board.pins.find(p=>p.id===v);focus=p.screen;state=p.state||'';render()},
  fit(){fit()},out(){fit(zoom/1.25)},in(){fit(zoom*1.25)},reset(){fit(1)},
  open(){if(dirty)dialog('Replace this map?','<p>Export first if you want to keep local edits.</p>',btn('save','Export','outline')+btn('choose','Choose file','primary'));else el('file').click()},
  choose(){el('dialog').close();el('file').click()},save,add,commit,preview,dismiss(){el('dialog').close()},
  async copy(){try{await navigator.clipboard.writeText(el('draft').value);el('dialog').close();toast('Draft copied')}catch{el('draft').select();el('dialog').querySelector('p').textContent='Use your keyboard to copy the selected draft.'}},
  async send(){if(!connected||!canSend)return;const r=await app.sendMessage({role:'user',content:[{type:'text',text:el('draft').value}]});if(r.isError)throw Error('Chat declined this draft. Copy it instead.');el('dialog').close();toast('Sent to chat')}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return
  try{await actions[b.dataset.act](b.dataset.v,b)}catch(err){if(el('dialog').open)el('dialog').querySelector('p').textContent=err.message;else toast(err.message)}
})
document.addEventListener('change',async e=>{
  const t=e.target
  if(t.id==='file'&&t.files[0]){
    try{if(t.files[0].size>262144)throw Error('Open a map smaller than 256 KB.');openText(await t.files[0].text())}catch(err){toast(err.message)}finally{t.value=''}
  }else if(t.type==='checkbox'){
    if(t.checked&&selected.size>=20){t.checked=false;toast('Select up to 20 pins.');return}
    if(t.checked)selected.add(t.value);else selected.delete(t.value)
    document.querySelector('.titlebar').outerHTML=header()
  }
})
addEventListener('keydown',e=>{if(e.key==='Escape'&&!el('dialog').open&&focus)actions.close()})
addEventListener('resize',()=>fit())
function context(c){
  if(c?.theme)theme(c.theme)
  if(c?.displayMode)mode=c.displayMode
  if(c?.availableDisplayModes)canExpand=c.availableDisplayModes.includes('fullscreen')&&c.availableDisplayModes.includes('inline')
  controls()
}
if(!embedded)load(sample,true)
else{
  el('root').innerHTML='<p class="blank">Opening Auis Design…</p>'
  app=new App({name:'Auis Design',version:'1.1.0'},{availableDisplayModes:['inline','fullscreen']},{autoResize:false})
  app.onhostcontextchanged=context
  app.ontoolinput=async({arguments:args})=>{
    if(!args?.file)return
    try{
      const {contents}=await app.readServerResource({uri:args.file.resourceUri,_meta:{'openai/resource':{representation:'text'}}})
      if(typeof contents?.[0]?.text!=='string')throw Error('This host could not read the chosen file.')
      openText(contents[0].text)
    }catch(err){el('root').textContent=err.message}
  }
  app.ontoolresult=({structuredContent:d,_meta:m})=>{
    if(!m?.board)return
    try{load(m.board,!!d?.example,d?.view,d?.screenId)}catch(err){toast(err.message)}
  }
  app.connect().then(()=>{connected=true;canSend=!!app.getHostCapabilities()?.message;context(app.getHostContext())}).catch(()=>{el('root').textContent='Could not connect to the host. Open the map in the standalone viewer.'})
}

