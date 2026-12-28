// Golden Eye. Builds the map once, then paints lenses, hover traces and steps as class changes so they can animate.
import { W, layout, bounds, direct, hook, strand, offsets, head } from './layout.js'
import { icon } from './icons.js'
import { preview } from './sketch.js'
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const calm=matchMedia('(prefers-reduced-motion:reduce)')
export const MIN=.14,MAX=2.4

export function mountCanvas(stage,{board,stats,colour,esc,gaps,onSelect,insets}){
  const map=layout(board,stats),pos=new Map([...map.pos].map(([k,p])=>[k,{...p}])),moved=new Set()
  const cam={x:0,y:0,z:1},links=map.routes,plane=stage.querySelector('.plane'),mini=stage.querySelector('.minimap')
  let frame,view={lens:-1,step:-1,focus:''},hovered='',touched=false

  const bar=s=>{
    const all=[...new Set([...s.states,...s.expected||[]])]
    return `<span class="meter" aria-hidden="true">${all.slice(0,8).map(t=>`<i class="${s.states.includes(t)?'':'miss'}"></i>`).join('')}</span>`
  }
  const box=map.bounds,pad=60
  plane.innerHTML=`<svg class="wires" width="1" height="1" aria-hidden="true">${links.map((l,i)=>`<g data-link="${i}"${l.back?' class="back"':''}>${l.via.map(j=>`<path class="strand" data-j="${j}" style="--c:${colour(j)}"/>`).join('')}<path class="tip"/></g>`).join('')}</svg>
    ${map.shelf===null?'':`<span class="shelf" style="left:0;top:${map.shelf}px">Outside all journeys</span>`}
    ${board.screens.map((s,i)=>{
      const p=pos.get(s.id)
      return `<button type="button" class="node" data-id="${s.id}" style="width:${W}px;height:${p.h}px"><span class="shot">${preview(s,s.states[0])}</span><span class="foot"><span class="no">${String(i+1).padStart(2,'0')}</span><strong>${esc(s.title)}</strong>${bar(s)}</span></button>`
    }).join('')}`
  const nodes=new Map([...plane.querySelectorAll('.node')].map(n=>[n.dataset.id,n]))
  const groups=[...plane.querySelectorAll('g')]

  function route(i){
    const l=links[i],g=groups[i]
    const pts=!moved.has(l.from)&&!moved.has(l.to)?l.points:l.from===l.to?hook(pos.get(l.from)):direct(l.from,l.to,pos)
    const at=offsets(l.via.length),paths=g.querySelectorAll('.strand')
    paths.forEach((p,k)=>p.setAttribute('d',strand(pts,at[k])))
    g.querySelector('.tip').setAttribute('d',head(pts,l.via.length))
  }
  function badges(list){
    for(const s of board.screens){
      const node=nodes.get(s.id),n=list.filter(p=>p.screen===s.id&&(p.status||'open')==='open').length
      node.querySelector('.pin')?.remove()
      const miss=gaps(s.id).length
      node.setAttribute('aria-label',s.title+(miss?`, ${miss} missing state${miss===1?'':'s'}`:'')+(n?`, ${n} open pin${n===1?'':'s'}`:''))
      if(n)node.insertAdjacentHTML('beforeend',`<span class="pin">${n}</span>`)
    }
  }
  badges(board.pins)
  const put=id=>{const p=pos.get(id);nodes.get(id).style.translate=`${p.x}px ${p.y}px`}
  board.screens.forEach(s=>put(s.id));links.forEach((_,i)=>route(i))
  drawMini()

  function drawMini(){
    const b=bounds(pos)
    mini.innerHTML=`<svg viewBox="${b.x-pad} ${b.y-pad} ${b.w+pad*2} ${b.h+pad*2}" aria-hidden="true">${[...pos].map(([id,p])=>`<rect data-id="${id}" x="${p.x}" y="${p.y}" width="${W}" height="${p.h}" rx="22"/>`).join('')}<rect class="port"/></svg>`
    paintMini()
  }
  function paintMini(){
    const lens=view.lens
    for(const r of mini.querySelectorAll('[data-id]')){
      const on=lens<0||stats.membership[r.dataset.id].includes(lens)
      r.style.fill=on&&lens>=0?colour(lens):'';r.classList.toggle('dim',!on)
    }
  }
  function apply(){
    plane.style.transform=`translate(${cam.x}px,${cam.y}px) scale(${cam.z})`
    plane.style.setProperty('--z',cam.z)
    plane.classList.toggle('far',cam.z<.5)
    let g=22*cam.z;while(g<15)g*=2
    stage.style.backgroundSize=`${g}px ${g}px`;stage.style.backgroundPosition=`${cam.x}px ${cam.y}px`
    stage.querySelector('.zoom').textContent=Math.round(cam.z*100)+'%'
    const w=stage.clientWidth,h=stage.clientHeight,port=mini.querySelector('.port')
    port.setAttribute('x',-cam.x/cam.z);port.setAttribute('y',-cam.y/cam.z);port.setAttribute('width',w/cam.z);port.setAttribute('height',h/cam.z)
    const b=bounds(pos),x=b.x*cam.z+cam.x,y=b.y*cam.z+cam.y
    mini.classList.toggle('show',x<-8||y<-8||x+b.w*cam.z>w+8||y+b.h*cam.z>h+8)
  }
  function go(to,ms=420){
    cancelAnimationFrame(frame)
    if(calm.matches||!ms||document.hidden){Object.assign(cam,to);apply();return}
    const from={...cam},start=performance.now()
    const tick=now=>{
      const t=clamp((now-start)/ms,0,1),k=1-(1-t)**4
      // Zoom on a log scale. Offsets follow the zoom, so the framed point holds still.
      const z=from.z*(to.z/from.z)**k,mix=Math.abs(to.z-from.z)<1e-4?k:(z-from.z)/(to.z-from.z)
      cam.z=z;cam.x=from.x+(to.x-from.x)*mix;cam.y=from.y+(to.y-from.y)*mix;apply()
      if(t<1)frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  const room=()=>{const i=insets();return {x:i.left,y:i.top,w:Math.max(120,stage.clientWidth-i.left-i.right),h:Math.max(120,stage.clientHeight-i.top-i.bottom)}}
  function frameBox(b,max=1.15,ms){
    const r=room(),z=clamp(Math.min(r.w/b.w,r.h/b.h),MIN,max)
    go({z,x:r.x+(r.w-b.w*z)/2-b.x*z,y:r.y+(r.h-b.h*z)/2-b.y*z},ms)
  }
  function fit(ms){
    touched=false
    const lens=view.lens
    if(lens<0)return frameBox(bounds(pos,moved.size?[]:links),1.15,ms)
    const own=new Map([...pos].filter(([id])=>stats.membership[id].includes(lens)))
    frameBox(bounds(own,moved.size?[]:links.filter(l=>l.via.includes(lens))),1.15,ms)
  }
  function zoomAt(z,px,py,ms=0){
    const to=clamp(z,MIN,MAX),k=to/cam.z
    go({z:to,x:px-(px-cam.x)*k,y:py-(py-cam.y)*k},ms);touched=true
  }
  const zoomBy=k=>{const r=room();zoomAt(cam.z*k,r.x+r.w/2,r.y+r.h/2,200)}
  function centre(id,z){
    const p=pos.get(id),r=room();z=z||cam.z
    go({z,x:r.x+r.w/2-(p.x+W/2)*z,y:r.y+r.h/2-(p.y+p.h/2)*z},560);touched=true
  }
  function reveal(id){
    const p=pos.get(id),r=room(),x=p.x*cam.z+cam.x,y=p.y*cam.z+cam.y,w=W*cam.z,h=p.h*cam.z,m=14
    const dx=x<r.x+m?r.x+m-x:x+w>r.x+r.w-m?r.x+r.w-m-x-w:0,dy=y<r.y+m?r.y+m-y:y+h>r.y+r.h-m?r.y+r.h-m-y-h:0
    if(dx||dy)go({z:cam.z,x:cam.x+dx,y:cam.y+dy},360)
  }

  function paint(next=view){
    view=next
    const {lens,step,focus}=view,path=lens<0?[]:board.journeys[lens].path
    const trace=lens<0?hovered||focus:''
    stage.classList.toggle('lensed',lens>=0);stage.classList.toggle('tracing',!!trace)
    if(lens>=0)stage.style.setProperty('--lens',colour(lens));else stage.style.removeProperty('--lens')
    for(const [id,n] of nodes){
      const on=lens<0||path.includes(id),stops=lens<0?[]:path.flatMap((p,i)=>p===id?[i+1]:[])
      n.classList.toggle('dim',!on);n.classList.toggle('selected',id===focus)
      n.classList.toggle('now',step>=0&&path[step]===id);n.setAttribute('aria-pressed',id===focus)
      const no=n.querySelector('.no'),i=board.screens.findIndex(s=>s.id===id)
      no.textContent=stops.length?stops.length>2?stops[0]+' +'+(stops.length-1):stops.join(' · '):String(i+1).padStart(2,'0')
      no.classList.toggle('stop',!!stops.length)
    }
    links.forEach((l,i)=>{
      const g=groups[i],on=lens<0?!trace||l.from===trace||l.to===trace:l.via.includes(lens)
      const now=step>0&&path[step-1]===l.from&&path[step]===l.to
      g.classList.toggle('off',!on);g.classList.toggle('now',now)
      const lit=on&&lens>=0
      g.classList.toggle('lit',lit)
      for(const s of g.querySelectorAll('.strand'))s.classList.toggle('off',lit&&+s.dataset.j!==lens)
    })
    paintMini()
  }

  // Pointer input. Drag the board to pan, drag a card to move it, pinch or scroll with a modifier to zoom.
  const at=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  const pointers=new Map()
  let drag=null,pinch=null
  stage.addEventListener('pointerdown',e=>{
    if(e.button&&e.button!==1||e.target.closest('.overlay'))return
    cancelAnimationFrame(frame)
    pointers.set(e.pointerId,at(e))
    if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:cam.z};drag=null;return}
    const id=e.button===1?'':e.target.closest('.node')?.dataset.id||''
    drag={id,from:at(e),cam:{...cam},pos:id&&{...pos.get(id)},live:false}
  })
  addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
  function move(e){
    if(!pointers.has(e.pointerId))return
    const p=at(e);pointers.set(e.pointerId,p)
    if(pinch&&pointers.size===2){
      const [a,b]=[...pointers.values()];zoomAt(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2);return
    }
    if(!drag)return
    const dx=p[0]-drag.from[0],dy=p[1]-drag.from[1]
    if(!drag.live&&Math.hypot(dx,dy)<5)return
    if(!drag.live)stage.setPointerCapture(e.pointerId)
    drag.live=true;touched=true
    stage.classList.add(drag.id?'moving':'panning')
    if(!drag.id){cam.x=drag.cam.x+dx;cam.y=drag.cam.y+dy;apply();return}
    const spot=pos.get(drag.id)
    spot.x=Math.round(drag.pos.x+dx/cam.z);spot.y=Math.round(drag.pos.y+dy/cam.z)
    moved.add(drag.id);put(drag.id);nodes.get(drag.id).classList.add('held')
    links.forEach((l,i)=>{if(l.from===drag.id||l.to===drag.id)route(i)})
    stage.classList.add('arranged')
  }
  function up(e){
    if(!pointers.delete(e.pointerId))return
    if(pinch){pinch=null;drag=null;return}
    if(!drag)return
    const d=drag;drag=null
    stage.classList.remove('panning','moving')
    if(d.live){if(d.id){nodes.get(d.id).classList.remove('held');drawMini();apply();paint()}}
    else if(e.type==='pointerup')onSelect(d.id,true)
  }
  // Keyboard activation still arrives as a click with no pointer detail.
  plane.addEventListener('click',e=>{const n=e.target.closest('.node');if(n&&!e.detail)onSelect(n.dataset.id,true)})
  plane.addEventListener('dblclick',e=>{const n=e.target.closest('.node');if(n){onSelect(n.dataset.id,false);centre(n.dataset.id,Math.max(1,cam.z))}})
  // A hovered card flips through its observed states.
  let reel
  function flip(id){
    clearInterval(reel)
    for(const [key,n] of nodes)if(key!==id&&n.dataset.at){delete n.dataset.at;n.querySelector('.shot').innerHTML=preview(screenOf(key),screenOf(key).states[0])}
    const s=id&&screenOf(id)
    if(!s||s.states.length<2||calm.matches)return
    let k=0
    reel=setInterval(()=>{k=(k+1)%s.states.length;const n=nodes.get(id);n.dataset.at=k;n.querySelector('.shot').innerHTML=preview(s,s.states[k])},1100)
  }
  const screenOf=id=>board.screens.find(s=>s.id===id)
  const hover=id=>{if(id!==hovered&&!drag){hovered=id;flip(id);if(view.lens<0)paint()}}
  plane.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')hover(e.target.closest('.node')?.dataset.id||'')})
  plane.addEventListener('pointerleave',()=>hover(''))
  plane.addEventListener('focusin',e=>{const n=e.target.closest('.node');if(n?.matches(':focus-visible')){hover(n.dataset.id);reveal(n.dataset.id)}})
  plane.addEventListener('focusout',()=>hover(''))
  stage.addEventListener('scroll',()=>{stage.scrollTop=stage.scrollLeft=0})
  stage.addEventListener('wheel',e=>{
    if(e.target.closest('.scrolls'))return
    e.preventDefault();cancelAnimationFrame(frame);touched=true
    const unit=e.deltaMode===1?18:1
    if(e.ctrlKey||e.metaKey){const p=at(e);zoomAt(cam.z*Math.exp(-clamp(e.deltaY*unit,-60,60)/110),...p)}
    else{cam.x-=(e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*unit;cam.y-=(e.shiftKey&&!e.deltaX?0:e.deltaY)*unit;apply()}
  },{passive:false})
  const jump=e=>{
    const svg=mini.querySelector('svg'),m=svg.getScreenCTM();if(!m)return
    cam.x=stage.clientWidth/2-(e.clientX-m.e)/m.a*cam.z;cam.y=stage.clientHeight/2-(e.clientY-m.f)/m.d*cam.z;touched=true;apply()
  }
  mini.addEventListener('pointerdown',e=>{mini.setPointerCapture(e.pointerId);cancelAnimationFrame(frame);jump(e)})
  mini.addEventListener('pointermove',e=>{if(mini.hasPointerCapture(e.pointerId))jump(e)})

  function pan(x,y){go({z:cam.z,x:cam.x+x,y:cam.y+y},140);touched=true}
  function tidy(){
    moved.clear();for(const [id,p] of map.pos)Object.assign(pos.get(id),p)
    plane.classList.add('tidying');setTimeout(()=>plane.classList.remove('tidying'),420)
    nodes.forEach((_,id)=>put(id));links.forEach((_,i)=>route(i));stage.classList.remove('arranged');drawMini();paint();fit()
  }
  function destroy(){cancelAnimationFrame(frame);clearInterval(reel);removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)}
  return {paint,badges,fit,zoomBy,zoomTo:z=>{const r=room();zoomAt(z,r.x+r.w/2,r.y+r.h/2,240)},centre,reveal,pan,tidy,destroy,resized:()=>touched?apply():fit(0),get zoom(){return cam.z}}
}
export const canvasMarkup=`<div class="stage" id="canvas" tabindex="0" role="group" aria-label="Journey map. Use the arrow keys to pan, plus and minus to zoom, and zero to fit.">
  <div class="plane"></div>
  <div class="dock overlay"><div class="minimap" aria-hidden="true"></div><div class="tools" role="toolbar" aria-label="Zoom">
    <button type="button" data-act="out" class="icon" title="Zoom out" aria-label="Zoom out">${icon('minus')}</button><button type="button" data-act="actual" class="zoom" title="Zoom to 100%" aria-label="Zoom to 100%">100%</button><button type="button" data-act="in" class="icon" title="Zoom in" aria-label="Zoom in">${icon('plus')}</button><i></i><button type="button" data-act="fit" class="icon" title="Fit map" aria-label="Fit map">${icon('fit')}</button><button type="button" data-act="tidy" class="icon tidy" title="Reset arrangement" aria-label="Reset arrangement">${icon('reset')}</button>
  </div></div>
</div>`
