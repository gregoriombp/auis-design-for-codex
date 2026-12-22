import { App } from '@modelcontextprotocol/ext-apps'
import { sample } from './example.js'
import { validate, analyse, handoff } from './core.js'
import { icon } from './icons.js'
import { mountCanvas, canvasMarkup } from './canvas.js'
import { mountPicker } from './picker.js'
import { loadFonts } from './fonts.js'
import { version } from './version.js'
const site='https://www.auis.design/'
const el=id=>document.getElementById(id)
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const btn=(act,label,c='',more='')=>`<button type="button" data-act="${act}" class="${c}" ${more}>${label}</button>`
const tool=(act,i,t)=>btn(act,icon(i),'icon',`title="${esc(t)}" aria-label="${esc(t)}"`)
const count=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`
const views={golden:['golden','Golden Eye'],states:['states','State Map'],review:['review','Review Bridge']}
const colour=i=>`var(--j${i%12})`
const status=p=>({open:'Open',in_review:'In review',resolved:'Resolved',backlog:'Backlog'})[p.status||'open']
let board,stats,view='golden',demo=true,focus='',state='',journey=-1,peek=null,step=-1,playing=false,walkTimer
let gapsOnly=false,filter='all',selected=new Set(),app,connected=false,mode='inline',canExpand=false,canSend=false,timer,dirty=false,canvas,picker
const embedded=window.parent!==window,root=document.documentElement
const toast=t=>{el('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('toast').textContent='',4500)}
const screen=id=>board.screens.find(s=>s.id===id)
const open=p=>(p.status||'open')==='open'
const missing=id=>stats.gaps.filter(g=>g.screen===id)
const states=s=>[...new Set([...s.states,...s.expected||[]])]
function theme(t){
  root.classList.add('still');root.dataset.theme=t==='dark'?'dark':'light'
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('still')))
}
theme(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')

function load(data,isExample=false,v='golden',id=''){
  const b=validate(data)
  halt();board=b;stats=analyse(b);demo=isExample;dirty=false
  view=Object.hasOwn(views,v)?v:'golden';focus=screen(id)?id:'';state='';journey=-1;peek=null;step=-1;gapsOnly=false;filter='all';selected.clear();render()
}
function openText(text){
  if(text.length>262144)throw Error('Open a map smaller than 256 KB.')
  let obj
  try{obj=JSON.parse(text)}catch{throw Error('Choose a JSON map saved as .auis. Scripts cannot be opened.')}
  load(obj)
}

function controls(){
  root.classList.toggle('embedded',embedded);root.classList.toggle('full',embedded&&mode==='fullscreen')
  el('tabs').style.setProperty('--i',Object.keys(views).indexOf(view))
  el('tabs').innerHTML=Object.entries(views).map(([k,[i,t]])=>btn('view',icon(i,17)+`<span>${t}</span>`,'',`aria-pressed="${k===view}" data-v="${k}"`)).join('')
  el('actions').innerHTML=tool('theme',root.dataset.theme==='dark'?'light':'dark','Switch theme')+
    (canExpand?tool('expand',mode==='fullscreen'?'collapse':'expand',mode==='fullscreen'?'Return to chat':'Full screen'):'')+
    btn('open',icon('open',17)+'<span>Open</span>','outline','aria-label="Open map" title="Open a .auis file"')+
    btn('save',icon('download',17)+'<span>Export</span>','primary','aria-label="Export map" title="Export a .auis file"')
}
function heading(){
  const {journeys,screens,pins}=board
  const facts=view==='golden'?[count(journeys.length,'journey'),count(screens.length,'screen'),stats.shared.length+' shared',...stats.loops.length?[count(stats.loops.length,'revisit')]:[]]:
    view==='states'?stats.required?[`${stats.covered} of ${stats.required} required states`,stats.gaps.length+' missing',stats.unassessed.length+' unassessed']:['No required states declared']:
    [pins.filter(open).length+' open',pins.length+' total']
  el('heading').innerHTML=`<div><h1 title="${esc(board.title)}">${esc(board.title)}</h1>${demo?'<span class="tagline">Example</span>':''}${dirty?'<span class="tagline">Local edits</span>':''}</div><p>${facts.join(' · ')}</p>`
}
function chips(s){
  return states(s).map((t,i)=>{
    const miss=!s.states.includes(t)
    return btn('cell',(miss?'<i class="hole"></i>':icon('check',15))+esc(t),'cell'+(miss?' warn':''),`data-v="${s.id}" data-index="${i}" title="${miss?'Missing':'Observed'}" aria-pressed="${focus===s.id&&state===t}"`)
  }).join('')||'<span class="muted">No states recorded</span>'
}
function matrix(){
  const list=board.screens.filter(s=>!gapsOnly||missing(s.id).length)
  const rows=list.map(s=>{
    const n=s.expected?.length,g=missing(s.id).length
    return `<tr class="${focus===s.id?'active':''}"><td>${btn('screen',esc(s.title),'link',`data-v="${s.id}"`)}</td><td><div class="cells">${chips(s)}</div></td><td>${n?`<span class="cover"><span class="track"><i style="width:${(n-g)/n*100}%"></i></span><b class="${g?'lack':''}">${n-g}/${n}</b></span>`:'<span class="muted">Unassessed</span>'}</td></tr>`
  }).join('')
  return `<div class="list"><div class="sheet"><div class="bar"><div class="choice" role="group" aria-label="Filter screens">${[['0','All screens'],['1','Missing states']].map(([v,t])=>btn('gaps',t+(v==='1'?` <b>${stats.gaps.length}</b>`:''),'',`data-v="${v}" aria-pressed="${gapsOnly===(v==='1')}"`)).join('')}</div><span class="key"><span>${icon('check',15)} Observed</span><span><i class="hole"></i> Missing</span></span></div>
    <table class="table"><thead><tr><th>Screen</th><th>States</th><th>Required</th></tr></thead><tbody>${rows}</tbody></table>${rows?'':'<p class="blank">No gaps in declared requirements.</p>'}</div></div>`
}
function review(){
  const rows=board.pins.filter(p=>filter==='all'||open(p)).map(p=>`<div class="pinrow"><input type="checkbox" aria-label="Select ${p.id}" value="${p.id}" ${selected.has(p.id)?'checked':''} ${open(p)?'':'disabled'}><div class="grow"><div class="line">${btn('locate',esc(screen(p.screen).title),'link',`data-v="${p.id}"`)}${p.state?'<span class="tag">'+esc(p.state)+'</span>':''}</div><p>${esc(p.text)}</p></div><span class="meta"><code>${p.id}</code><span class="status ${open(p)?'live':''}">${status(p)}</span></span></div>`).join('')
  return `<div class="list"><div class="sheet"><div class="bar" id="inbox">${inbox()}</div>${rows||'<p class="blank">No pins here. Select a screen in Golden Eye to add feedback.</p>'}</div></div>`
}
const inbox=()=>`<div class="choice" role="group" aria-label="Filter pins">${[['all','All pins'],['open','Open']].map(([v,t])=>btn('filter',t,'',`data-v="${v}" aria-pressed="${filter===v}"`)).join('')}</div>${btn('preview','Preview handoff'+(selected.size?` <b>${selected.size}</b>`:''),'primary',selected.size?'':'disabled')}`
function inspector(){
  const at=el('inspector');at.classList.toggle('show',!!focus);at.inert=!focus
  if(!focus)return
  const s=screen(focus),pins=board.pins.filter(p=>p.screen===focus&&(!state||!p.state||p.state===state)),keep=at.scrollTop
  const stops=stats.membership[s.id].map(i=>{
    const path=board.journeys[i].path,k=path.indexOf(s.id),next=path[k+1]
    return `<div class="stop">${btn('journey',`<i style="--c:${colour(i)}"></i><span><b>${esc(board.journeys[i].name)}</b><small>Stop ${path.flatMap((p,n)=>p===s.id?[n+1]:[]).join(' and ')} of ${path.length}</small></span>`,'',`data-v="${i}" aria-pressed="${journey===i}"`)}${next?btn('hop',`<span>${esc(screen(next).title)}</span>${icon('arrow',15)}`,'hop',`data-v="${next}" title="Next: ${esc(screen(next).title)}"`):'<span class="end">Ends here</span>'}</div>`
  }).join('')
  at.innerHTML=`<div class="title"><span class="kicker">Screen ${String(board.screens.indexOf(s)+1).padStart(2,'0')}</span>${tool('close','close','Close details')}<h2>${esc(s.title)}</h2>${s.note?`<p>${esc(s.note)}</p>`:''}</div>
   ${view==='golden'?`<section><h3>Journeys</h3>${stops||'<p>Outside all journeys</p>'}</section>`:''}
   <section><h3>${state?esc(state):'States'}</h3>${state?`<p>${s.states.includes(state)?'Observed on this screen.':'Required but missing from this screen.'}</p>`:`<div class="cells">${chips(s)}</div>`}${view!=='states'&&states(s).length?btn('states',icon('states',16)+'Inspect states','outline'):''}</section>
   <section><h3>Review pins${pins.length?` <span class="muted">${pins.length}</span>`:''}</h3>${pins.map(p=>`<div class="note"><span><code>${p.id}</code><span class="status ${open(p)?'live':''}">${status(p)}</span></span><p>${esc(p.text)}</p></div>`).join('')}<div class="pair">${btn('add',icon('addPin',16)+'Add pin','primary')}${view!=='review'?btn('review','Review Bridge'+icon('outward',16),'outline'):''}</div></section>`
  at.scrollTop=keep
}
const insets=()=>{
  const full=embedded&&mode==='fullscreen',wide=el('area').clientWidth>=780
  return {top:78,left:26,right:focus&&wide?352:26,bottom:full?108:focus&&!wide?el('area').clientHeight*.5:26}
}
function sync(){
  heading();inspector()
  if(view!=='golden')return
  const lens=peek??journey
  canvas.paint({lens,step:peek===null?step:-1,focus})
  picker.update({journey,step,playing,title:step<0?'':screen(board.journeys[journey].path[step]).title})
}
function render(){
  const prev=document.querySelector('.list')?.scrollTop||0,had=el('area').dataset.view===view&&view!=='golden'
  canvas?.destroy();picker?.destroy();canvas=picker=null
  controls();el('area').dataset.view=view
  el('content').innerHTML=view==='golden'?canvasMarkup+'<div class="picker" id="picker"></div>':view==='states'?matrix():review()
  if(had)document.querySelector('.list').scrollTop=prev
  if(view==='golden'){
    canvas=mountCanvas(el('canvas'),{board,stats,colour,esc,gaps:missing,insets,onSelect:pick})
    picker=mountPicker(el('picker'),{journeys:board.journeys,colour,esc,walk,select:lens,preview:j=>{if(peek!==j){peek=j;sync()}}})
  }
  sync();canvas?.fit(0)
}
function pick(id,follow=true){
  halt();focus=focus===id?'':id;state='';sync()
  if(focus&&follow)canvas?.reveal(focus)
}
function lens(j){halt();journey=j;peek=null;step=-1;sync();canvas?.fit()}

// Walk a journey one stop at a time.
function halt(){clearTimeout(walkTimer);playing=false}
function visit(n){step=n;focus='';sync();canvas.centre(board.journeys[journey].path[n],Math.max(.95,Math.min(canvas.zoom,1.25)))}
function tick(){
  clearTimeout(walkTimer)
  if(!playing)return
  if(step>=board.journeys[journey].path.length-1){walkTimer=setTimeout(()=>{halt();step=-1;sync();canvas?.fit()},1500);return}
  visit(step+1);walkTimer=setTimeout(tick,1500)
}
function walk(what){
  const last=board.journeys[journey]?.path.length-1
  if(what==='clear')return lens(-1)
  if(what==='play'){if(playing){halt();sync()}else{playing=true;if(step>=last)step=-1;tick()}return}
  halt();visit(what==='next'?Math.min(last,step+1):Math.max(0,step-1))
}

function dialog(title,body,buttons){
  el('dialog').innerHTML=`<div class="stack"><div class="title"><h2>${title}</h2>${tool('dismiss','close','Close')}</div>${body}<div class="pair end">${buttons}</div></div>`
  el('dialog').showModal()
}
function add(){
  const s=screen(focus)
  dialog('Add a review pin',`<label for="at">${esc(s.title)}</label><select id="at"><option value="">Whole screen</option>${states(s).map(t=>`<option ${t===state?'selected':''}>${esc(t)}</option>`).join('')}</select><label for="feedback">What should change?</label><textarea id="feedback" autofocus maxlength="800"></textarea><p>Saved in this tab. Export the map to keep your changes.</p>`,btn('dismiss','Cancel','outline')+btn('commit','Add pin','primary'))
}
function commit(){
  const text=el('feedback').value.trim();if(!text){el('feedback').focus();return}
  const id='local-'+crypto.randomUUID().slice(0,8)
  const pin={id,screen:focus,text,status:'open',...(el('at').value?{state:el('at').value}:{})}
  board=validate({...board,pins:[...board.pins,pin]});dirty=true;state=pin.state||''
  el('dialog').close();if(view==='golden'){canvas.badges(board.pins);sync()}else render();toast('Pin added locally')
}
function preview(){
  const draft=handoff(board,[...selected])
  dialog('Review handoff',`<p>Only the selected feedback is included. This draft does not update the project or post comments.</p><textarea readonly rows="9" aria-label="Review draft" id="draft">${esc(draft)}</textarea>`,btn('copy',icon('copy',16)+'Copy draft',canSend?'outline':'primary')+(canSend?btn('send',icon('send',16)+'Send to chat','primary'):''))
}
function save(){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(board,null,2)],{type:'application/json'}))
  a.href=url;a.download=board.slug+'.auis';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const go=v=>{halt();step=-1;view=v;render()}
const actions={
  theme(){theme(root.dataset.theme==='dark'?'light':'dark');controls()},
  async expand(){await app.requestDisplayMode({mode:mode==='fullscreen'?'inline':'fullscreen'})},
  async site(){const r=await app.openLink({url:site});if(r.isError)throw Error('Open www.auis.design in your browser.')},
  view:go,states(){go('states')},review(){go('review')},
  screen(v){focus=focus===v?'':v;state='';render()},hop(v){focus='';pick(v)},
  cell(v,b){const s=states(screen(v))[Number(b.dataset.index)];state=focus===v&&state===s?'':s;focus=v;if(view==='golden')sync();else render()},
  close(){focus='';state='';if(view==='golden')sync();else render()},journey(v){lens(journey===Number(v)?-1:Number(v))},gaps(v){gapsOnly=!!Number(v);focus='';state='';render()},
  filter(v){filter=v;render()},locate(v){const p=board.pins.find(p=>p.id===v);focus=p.screen;state=p.state||'';render()},
  fit(){canvas.fit()},out(){canvas.zoomBy(1/1.3)},in(){canvas.zoomBy(1.3)},actual(){canvas.zoomTo(1)},tidy(){canvas.tidy()},
  open(){if(dirty)dialog('Replace this map?','<p>Export first if you want to keep local edits.</p>',btn('save','Export','outline')+btn('choose','Choose file','primary'));else el('file').click()},
  choose(){el('dialog').close();el('file').click()},save,add,commit,preview,dismiss(){el('dialog').close()},
  async copy(){try{await navigator.clipboard.writeText(el('draft').value);el('dialog').close();toast('Draft copied')}catch{el('draft').select();el('dialog').querySelector('p').textContent='Use your keyboard to copy the selected draft.'}},
  async send(){if(!connected||!canSend)return;const r=await app.sendMessage({role:'user',content:[{type:'text',text:el('draft').value}]});if(r.isError)throw Error('Chat declined this draft. Copy it instead.');el('dialog').close();toast('Sent to chat')}
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b)return
  if(b.dataset.act==='site'&&!(connected&&app.getHostCapabilities()?.openLinks))return
  if(b.tagName==='A')e.preventDefault()
  try{await actions[b.dataset.act](b.dataset.v,b)}catch(err){if(el('dialog').open)el('dialog').querySelector('p').textContent=err.message;else toast(err.message)}
})
document.addEventListener('change',async e=>{
  const t=e.target
  if(t.id==='file'&&t.files[0]){
    try{if(t.files[0].size>262144)throw Error('Open a map smaller than 256 KB.');openText(await t.files[0].text())}catch(err){toast(err.message)}finally{t.value=''}
  }else if(t.type==='checkbox'){
    if(t.checked&&selected.size>=20){t.checked=false;toast('Select up to 20 pins.');return}
    if(t.checked)selected.add(t.value);else selected.delete(t.value)
    el('inbox').innerHTML=inbox()
  }
})
addEventListener('keydown',e=>{
  if(!board||el('dialog').open||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return
  if(e.key==='Escape'){if(focus)actions.close();else if(journey>=0&&view==='golden')lens(-1);return}
  if(view!=='golden')return
  const arrows={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]}[e.key]
  if(arrows&&step>=0&&arrows[0]){e.preventDefault();walk(arrows[0]<0?'next':'back')}
  else if(arrows){e.preventDefault();canvas.pan(...arrows)}
  else if(e.key==='0')canvas.fit()
  else if(e.key==='+'||e.key==='=')actions.in()
  else if(e.key==='-')actions.out()
})
new ResizeObserver(()=>{canvas?.resized();picker?.size()}).observe(el('area'))
loadFonts(()=>picker?.size())
function context(c){
  if(c?.theme&&c.theme!==root.dataset.theme)theme(c.theme)
  if(c?.displayMode)mode=c.displayMode
  if(c?.availableDisplayModes)canExpand=c.availableDisplayModes.includes('fullscreen')&&c.availableDisplayModes.includes('inline')
  if(c?.safeAreaInsets)for(const [k,v] of Object.entries(c.safeAreaInsets))root.style.setProperty('--safe-'+k,v+'px')
  controls();canvas?.resized()
}
if(!embedded)load(sample,true)
else{
  controls();el('content').innerHTML='<p class="blank">Opening Auis Design…</p>'
  const stop=text=>{canvas?.destroy();picker?.destroy();canvas=picker=board=null;focus='';el('heading').innerHTML='';el('inspector').classList.remove('show');el('content').innerHTML=`<p class="blank">${esc(text)}</p>`}
  app=new App({name:'Auis Design',version},{availableDisplayModes:['inline','fullscreen']},{autoResize:false})
  app.onhostcontextchanged=context
  app.ontoolinput=async({arguments:args})=>{
    if(!args?.file)return
    try{
      const {contents}=await app.readServerResource({uri:args.file.resourceUri,_meta:{'openai/resource':{representation:'text'}}})
      if(typeof contents?.[0]?.text!=='string')throw Error('This host could not read the chosen file.')
      openText(contents[0].text)
    }catch(err){stop(err.message)}
  }
  app.ontoolresult=({structuredContent:d,_meta:m})=>{
    if(!m?.board)return
    try{load(m.board,!!d?.example,d?.view,d?.screenId)}catch(err){toast(err.message)}
  }
  app.connect().then(()=>{connected=true;canSend=!!app.getHostCapabilities()?.message;context(app.getHostContext())}).catch(()=>stop('Could not connect to the host. Open the map in the standalone viewer.'))
}
