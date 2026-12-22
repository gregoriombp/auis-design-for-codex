// Journey picker. One pill holds every journey. Hover, focus or tap opens the list and each bead travels to its row.
import { icon } from './icons.js'
const ROW=36,HEAD=40,GAP=6
export function mountPicker(root,{journeys,colour,esc,preview,select,walk}){
  root.innerHTML=`<div class="shell"><button type="button" class="trigger" aria-expanded="false" aria-controls="journeys"><span class="label"><span class="was"></span><span>Journeys</span></span><span class="count"></span><span class="caret">${icon('chevron',18)}</span></button>
    <div class="rows" id="journeys" role="group" aria-label="Journeys"><button type="button" class="row" data-j="-1" style="--k:-1"><span class="name">All journeys</span></button>${journeys.map((j,i)=>`<button type="button" class="row" data-j="${i}" style="--k:${i};--c:${colour(i)}"><i class="bead"></i><span class="name">${esc(j.name)}</span><span class="stops">${j.path.length} stop${j.path.length===1?'':'s'}</span></button>`).join('')}</div></div>
    <div class="walk" role="group" aria-label="Walk this journey"><button type="button" class="icon" data-walk="back" title="Previous stop" aria-label="Previous stop">${icon('previous')}</button><button type="button" class="icon play" data-walk="play" title="Walk this journey" aria-label="Walk this journey"><span>${icon('play')}</span><span>${icon('pause')}</span></button><button type="button" class="icon" data-walk="next" title="Next stop" aria-label="Next stop">${icon('next')}</button><span class="where" role="status"></span><button type="button" class="icon" data-walk="clear" title="Show all journeys" aria-label="Show all journeys">${icon('close')}</button></div>`
  const shell=root.querySelector('.shell'),trigger=root.querySelector('.trigger'),rows=root.querySelector('.rows'),label=root.querySelector('.was'),count=root.querySelector('.count')
  const items=[...rows.children]
  let open=false,pinned=false,timer,current=-1,settle
  function size(){
    const n=current<0?journeys.length:1,stack=Math.min(8+(n-1)*8,96)
    shell.style.setProperty('--stack',stack+'px')
    shell.style.setProperty('--gap',(n>1?(stack-8)/(n-1):0)+'px')
    const max=root.parentElement.clientWidth-24
    shell.style.setProperty('--closed',Math.min(max,Math.ceil(24+stack+label.scrollWidth+(count.textContent?count.offsetWidth+8:0)+38))+'px')
    shell.style.setProperty('--wide',Math.min(max,312)+'px')
    const full=HEAD+items.length*ROW+GAP*2,room=Math.max(HEAD+ROW*3,root.parentElement.clientHeight-28)
    shell.style.setProperty('--tall',Math.min(full,room)+'px')
    rows.classList.toggle('scrolls',full>room)
  }
  function set(next){
    clearTimeout(timer)
    if(open===next)return
    open=next;if(!open){pinned=false;rows.scrollTop=0;preview(null)}
    size()
    clearTimeout(settle);root.classList.remove('settled')
    if(open)settle=setTimeout(()=>root.classList.add('settled'),340)
    root.classList.toggle('open',open);trigger.setAttribute('aria-expanded',open)
    items.forEach(b=>b.tabIndex=open?0:-1)
  }
  const later=(next,ms)=>{clearTimeout(timer);timer=setTimeout(()=>set(next),ms)}
  shell.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')later(true,50)})
  shell.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){preview(null);if(!pinned)later(false,220)}})
  trigger.addEventListener('click',e=>{
    if(!e.detail){set(!open);if(open)(items[current+1]||items[0]).focus();return}
    // A click during hover pins the list. A second click closes it.
    if(open&&pinned)set(false);else{set(true);pinned=true}
  })
  rows.addEventListener('pointerover',e=>{const b=e.target.closest('.row');if(b&&open&&e.pointerType==='mouse')preview(+b.dataset.j)})
  rows.addEventListener('focusin',e=>{const b=e.target.closest('.row');if(b?.matches(':focus-visible'))preview(+b.dataset.j)})
  rows.addEventListener('click',e=>{const b=e.target.closest('.row');if(b){select(+b.dataset.j);if(!e.detail)trigger.focus();set(false)}})
  root.addEventListener('keydown',e=>{
    const i=items.indexOf(document.activeElement)
    if(e.key==='Escape'&&open){e.stopPropagation();set(false);trigger.focus()}
    else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&(open||e.key==='ArrowDown')){
      e.preventDefault();e.stopPropagation();set(true)
      items[e.key==='Home'?0:e.key==='End'?items.length-1:Math.max(0,Math.min(items.length-1,i<0?current+1:i+(e.key==='ArrowDown'?1:-1)))].focus()
    }
  })
  root.addEventListener('focusout',e=>{if(open&&!root.contains(e.relatedTarget)&&e.relatedTarget)set(false)})
  const outside=e=>{if(open&&!root.contains(e.target))set(false)}
  document.addEventListener('pointerdown',outside)
  root.querySelector('.walk').addEventListener('click',e=>{const b=e.target.closest('[data-walk]');if(b)walk(b.dataset.walk)})
  function update({journey,step,playing,title}){
    current=journey
    label.textContent=journey<0?'All journeys':journeys[journey].name
    count.textContent=journey<0?journeys.length:''
    root.classList.toggle('picked',journey>=0);root.classList.toggle('playing',playing)
    items.forEach(b=>{const on=+b.dataset.j===journey;b.setAttribute('aria-pressed',on);b.classList.toggle('current',on)})
    const n=journey<0?0:journeys[journey].path.length
    root.querySelector('.where').innerHTML=journey<0?'':step<0?`${n} stop${n===1?'':'s'}`:`<b>${step+1}</b> of ${n}<em>${esc(title)}</em>`
    const play=root.querySelector('.play'),name=playing?'Pause':'Walk this journey'
    play.title=name;play.setAttribute('aria-label',name)
    root.querySelector('[data-walk=back]').disabled=step<1;root.querySelector('[data-walk=next]').disabled=step>=n-1
    size()
  }
  set(false);items.forEach(b=>b.tabIndex=-1)
  return {update,size,destroy(){clearTimeout(timer);clearTimeout(settle);document.removeEventListener('pointerdown',outside)}}
}
