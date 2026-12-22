// Layered left-to-right layout. A connection that spans several columns reserves its own lane in each one,
// so lines travel between cards and never behind them.
export const W=172
const H=106,ROW=40,STRAND=5,PORT=13,EDGE=15
const spread=n=>n<2?0:Math.min(STRAND*(n-1),22)
const sum=l=>l.reduce((a,b)=>a+b,0)

// Weighted isotonic regression. Places items as close to their targets as the order and spacing allow.
function place(items,min=-Infinity,max=Infinity){
  let offset=0
  const blocks=[]
  items.forEach((it,i)=>{
    if(i)offset+=(items[i-1].size+it.size)/2+it.gap
    it.offset=offset
    let b={v:it.want-offset,w:it.weight,n:1}
    while(blocks.length&&blocks.at(-1).v>b.v){
      const p=blocks.pop()
      b={v:(p.v*p.w+b.v*b.w)/(p.w+b.w),w:p.w+b.w,n:p.n+b.n}
    }
    blocks.push(b)
  })
  const top=min+(items[0]?.size||0)/2,bottom=max-offset-(items.at(-1)?.size||0)/2
  let k=0
  for(const b of blocks)for(let i=0;i<b.n;i++,k++)items[k].at=items[k].offset+Math.max(top,Math.min(Math.max(top,bottom),b.v))
}

export function layout(board,stats){
  const ids=board.screens.map(s=>s.id),mapped=new Set(board.journeys.flatMap(j=>j.path))
  const active=ids.filter(id=>mapped.has(id)),out=new Map(active.map(id=>[id,[]]))
  const loops=[],links=[]
  const reaches=(from,to,seen=new Set())=>from===to||!seen.has(from)&&!!seen.add(from)&&out.get(from).some(n=>reaches(n,to,seen))
  for(const edge of stats.edges){
    if(edge.from===edge.to){loops.push(edge);continue}
    const back=reaches(edge.to,edge.from)
    if(!back)out.get(edge.from).push(edge.to)
    links.push({edge,back,u:back?edge.to:edge.from,v:back?edge.from:edge.to,size:spread(edge.via.length)})
  }
  // Rank by longest path, then pull entry points next to the screens they lead to.
  const rank=new Map(active.map(id=>[id,0]))
  for(let moved=true,i=0;moved&&i<=active.length;i++){
    moved=false
    for(const [id,next] of out)for(const to of next)if(rank.get(to)<=rank.get(id)){rank.set(to,rank.get(id)+1);moved=true}
  }
  for(const id of [...active].sort((a,b)=>rank.get(b)-rank.get(a))){
    const next=out.get(id)
    if(next.length&&!links.some(l=>!l.back&&l.v===id))rank.set(id,Math.min(...next.map(n=>rank.get(n)))-1)
  }
  const first=Math.min(0,...rank.values())
  for(const id of active)rank.set(id,rank.get(id)-first)
  const depth=active.length?Math.max(...rank.values())+1:0

  // Build columns. Very dense maps send their longest connections along a shared bus under the graph.
  const layers=Array.from({length:depth},()=>[]),cards=new Map()
  for(const id of ids)if(mapped.has(id)){
    const c={id,card:true,left:[],right:[],y:0}
    cards.set(id,c);layers[rank.get(id)].push(c)
  }
  let lanes=0
  for(const l of [...links].sort((a,b)=>rank.get(a.v)-rank.get(a.u)-rank.get(b.v)+rank.get(b.u))){
    const a=rank.get(l.u),b=rank.get(l.v)
    l.a=a;l.chain=[cards.get(l.u)]
    l.bus=(lanes+=b-a-1)>900
    for(let r=a+1;r<b;r++){
      const lane={link:l,left:[],right:[],y:0,size:l.size,bus:l.bus}
      if(!l.bus)layers[r].push(lane)
      l.chain.push(lane)
    }
    l.chain.push(cards.get(l.v))
    l.chain.forEach((n,i)=>{if(i)n.left.push({to:l.chain[i-1],link:l});if(i<l.chain.length-1)n.right.push({to:l.chain[i+1],link:l})})
  }
  for(const c of cards.values()){
    const need=side=>sum(side.map(p=>p.link.size))+PORT*Math.max(0,side.length-1)+EDGE*2
    c.size=Math.max(H,need(c.left),need(c.right))
  }

  // Order each column to reduce crossings.
  const index=()=>layers.forEach(l=>l.forEach((n,i)=>{n.i=i}))
  const cross=(a,b,side)=>{let n=0;for(const p of a[side])for(const q of b[side])if(p.to.i>q.to.i)n+=1;return n}
  const total=()=>{let n=0;for(const l of layers)for(let i=0;i<l.length;i++)for(let k=i+1;k<l.length;k++)n+=cross(l[i],l[k],'left');return n}
  const heavy=Math.max(0,...layers.map(l=>l.length))>60
  index()
  let best=heavy?Infinity:total(),order=layers.map(l=>[...l])
  for(let turn=0;turn<(heavy?6:28)&&best;turn++){
    const down=turn%2===0,side=down?'left':'right'
    for(const l of down?layers:[...layers].reverse()){
      l.forEach(n=>{const near=n[side].filter(p=>!p.to.bus);n.key=near.length?sum(near.map(p=>(p.to.i+.5)/layers[down?rankOf(p.to,-1):rankOf(p.to,1)].length*100))/near.length:(n.i+.5)/l.length*100})
      l.sort((a,b)=>a.key-b.key||(turn%4<2?a.i-b.i:b.i-a.i))
      l.forEach((n,i)=>{n.i=i})
    }
    if(heavy)continue
    for(let swapped=true,guard=0;swapped&&guard<8;guard++){
      swapped=false
      for(const l of layers)for(let i=1;i<l.length;i++){
        const [a,b]=[l[i-1],l[i]]
        if(cross(b,a,'left')+cross(b,a,'right')<cross(a,b,'left')+cross(a,b,'right')){l[i-1]=b;l[i]=a;b.i=i-1;a.i=i;swapped=true}
      }
    }
    const n=total()
    if(n<best){best=n;order=layers.map(l=>[...l])}
  }
  function rankOf(n){return n.card?rank.get(n.id):n.link.a+n.link.chain.indexOf(n)}
  if(!heavy)layers.forEach((l,i)=>l.splice(0,l.length,...order[i]))
  index()

  // Give every connection its own port, ordered like the lanes it meets.
  for(const n of cards.values())for(const side of ['left','right']){
    n[side].sort((p,q)=>(p.to.bus?1e4:p.to.i)-(q.to.bus?1e4:q.to.i))
    let at=-(sum(n[side].map(p=>p.link.size))+PORT*(n[side].length-1))/2
    for(const p of n[side]){p.size=p.link.size;p.at=at+p.size/2;at+=p.size+PORT}
  }
  // Slide ports along the card so most lines leave straight.
  function slide(turns){
    for(let turn=0;turn<turns;turn++)for(const n of cards.values())for(const side of ['left','right']){
      if(!n[side].length)continue
      for(const p of n[side]){p.want=(p.to.bus?1e5:y(p,side))-n.y;p.weight=p.to.card?1:4;p.gap=PORT}
      place(n[side],-n.size/2+EDGE,n.size/2-EDGE)
      for(const p of n[side])p.at=Math.round(p.at)
    }
  }
  const back=(p,side)=>p.to[side==='left'?'right':'left'].find(q=>q.link===p.link)
  const y=(p,side)=>p.to.y+(back(p,side).at||0)
  for(const l of layers){let at=0;for(const n of l){n.y=at+n.size/2;at+=n.size+ROW}const mid=(at-ROW)/2;for(const n of l)n.y-=mid}
  for(let turn=0;turn<44;turn++){
    const down=turn%2===0,sides=turn>27?['left','right']:[down?'left':'right']
    for(const l of down?layers:[...layers].reverse()){
      l.forEach((n,i)=>{
        let w=0,v=0
        for(const side of sides)for(const p of n[side]){
          if(p.to.bus)continue
          const k=(p.link.edge.via.length+1)*(n.card&&p.to.card?1:n.card||p.to.card?2:8)
          w+=k;v+=k*(y(p,side)-(p.at||0))
        }
        n.want=w?v/w:n.y;n.weight=w||.05
        const prev=l[i-1]
        n.gap=!prev?0:n.card&&prev.card?ROW:n.card||prev.card?24:PORT
      })
      place(l)
      for(const n of l)n.y=n.at
    }
  }
  // Snap cards into shared rows, then pull each lane into one straight run where there is room.
  const rows=[]
  for(const c of [...cards.values()].sort((a,b)=>a.y-b.y)){
    if(!rows.length||c.y-rows.at(-1)[0].y>90||rows.at(-1).some(o=>rank.get(o.id)===rank.get(c.id)))rows.push([])
    rows.at(-1).push(c)
  }
  for(const r of rows){const at=Math.round(sum(r.map(c=>c.y))/r.length);for(const c of r)c.row=at}
  for(let turn=0;turn<3;turn++)for(const l of layers){
    l.forEach((n,i)=>{
      const prev=l[i-1]
      n.want=n.card?n.row:n.y;n.weight=n.card?400:1
      n.gap=!prev?0:n.card&&prev.card?ROW:n.card||prev.card?18:10
    })
    if(l.length)place(l)
    for(const n of l){n.y=Math.round(n.at);delete n.at}
  }
  slide(4)
  for(let turn=0;turn<4;turn++)for(const link of links){
    const lanes=link.bus?[]:link.chain.slice(1,-1)
    for(let i=0;i<lanes.length;){
      let low=-Infinity,high=Infinity,k=i
      for(;k<lanes.length;k++){
        const n=lanes[k],l=layers[link.a+1+k],up=l[n.i-1],below=l[n.i+1]
        const min=up?up.y+(up.size+n.size)/2+(up.card?18:10):-Infinity,max=below?below.y-(below.size+n.size)/2-(below.card?18:10):Infinity
        if(Math.max(low,min)>Math.min(high,max))break
        low=Math.max(low,min);high=Math.min(high,max)
      }
      if(k===i){i++;continue}
      const run=lanes.slice(i,k)
      const ends=[i===0&&y(lanes[0].left[0],'left'),k===lanes.length&&y(lanes.at(-1).right[0],'right')].filter(v=>v!==false)
      const target=ends.find(v=>v>=low&&v<=high)??sum([...ends,...run.map(n=>n.y)])/(ends.length+run.length)
      for(const n of run)n.y=Math.round(Math.max(low,Math.min(high,target)))
      i=k
    }
    if(link===links.at(-1))slide(1)
  }
  const floor=Math.max(0,...layers.flat().map(n=>n.y+n.size/2))+40
  let bus=0
  for(const l of links)if(l.bus){for(const n of l.chain.slice(1,-1))n.y=floor+bus*9;bus++}

  // Route the vertical part of each connection on its own track between two columns.
  const gaps=Array.from({length:Math.max(0,depth-1)},()=>[])
  for(const l of links){
    let at=l.chain[0].y+l.chain[0].right.find(p=>p.link===l).at
    l.segments=l.chain.slice(1).map((n,i)=>{
      const next=n.y+(n.card?n.left.find(p=>p.link===l).at:0),seg={y1:at,y2:Math.abs(next-at)<6?at:next,size:l.size}
      at=seg.y2
      if(seg.y1!==seg.y2)gaps[l.a+i].push(seg)
      return seg
    })
  }
  const within=(v,s)=>v>Math.min(s.y1,s.y2)&&v<Math.max(s.y1,s.y2)
  const cost=(l,r)=>within(r.y1,l)+within(l.y2,r)+(Math.abs(l.y2-r.y1)<4+(l.size+r.size)/2?6:0)
  const x=[]
  let left=0
  for(let i=0;i<depth;i++){
    x.push(left)
    if(i===depth-1)break
    const g=gaps[i].sort((a,b)=>Math.sign(a.y2-a.y1)-Math.sign(b.y2-b.y1)||(a.y2>a.y1?b.y1-a.y1:a.y1-b.y1))
    if(g.length<90)for(let pass=0,moved=true;moved&&pass<g.length;pass++){
      moved=false
      for(let k=1;k<g.length;k++)if(cost(g[k],g[k-1])<cost(g[k-1],g[k])){[g[k-1],g[k]]=[g[k],g[k-1]];moved=true}
    }
    if(g.length<26)for(let pass=0,moved=true;moved&&pass<6;pass++){
      moved=false
      for(const s of [...g]){
        const rest=g.filter(o=>o!==s),was=g.indexOf(s)
        const price=k=>sum(rest.map((o,i)=>i<k?cost(o,s):cost(s,o)))
        let at=was,low=price(was)
        for(let k=0;k<=rest.length;k++)if(price(k)<low){low=price(k);at=k}
        if(at!==was){g.splice(was,1);g.splice(at,0,s);moved=true}
      }
    }
    const room=sum(g.map(s=>s.size))+11*Math.max(0,g.length-1),width=Math.max(64,room+50)
    let at=left+W+(width-room)/2-3
    for(const s of g){s.x=at+s.size/2;at+=s.size+11}
    left+=W+width
  }
  const pos=new Map()
  for(const [id,c] of cards)pos.set(id,{x:x[rank.get(id)],y:Math.round(c.y-c.size/2),h:c.size})
  // Unmapped screens sit on a shelf below the journeys.
  const loose=ids.filter(id=>!mapped.has(id)),wide=Math.max(4,depth)
  const base=pos.size?Math.max(...[...pos.values()].map(p=>p.y+p.h),bus?floor+bus*9:-Infinity)+92:0
  loose.forEach((id,i)=>pos.set(id,{x:i%wide*(W+36),y:base+Math.floor(i/wide)*(H+30),h:H}))
  const routes=links.map(l=>{
    const pts=[[x[l.a]+W,l.segments[0].y1]]
    for(const s of l.segments)if(s.y1!==s.y2)pts.push([s.x,s.y1],[s.x,s.y2])
    pts.push([x[l.a+l.segments.length],l.segments.at(-1).y2])
    if(l.back)pts.reverse()
    return {...l.edge,back:l.back,points:pts}
  })
  for(const e of loops)routes.push({...e,back:true,points:hook(pos.get(e.from))})
  return {pos,routes,shelf:loose.length?base-40:null,bounds:bounds(pos,routes)}
}
export const hook=p=>[[p.x+W-62,p.y],[p.x+W-62,p.y-20],[p.x+W-34,p.y-20],[p.x+W-34,p.y]]

export function bounds(pos,routes=[]){
  const xs=[],ys=[]
  for(const p of pos.values()){xs.push(p.x,p.x+W);ys.push(p.y,p.y+p.h)}
  for(const r of routes)for(const [px,py] of r.points){xs.push(px);ys.push(py)}
  const x=Math.min(...xs),y=Math.min(...ys)
  return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}
}
// Route for a card moved by hand. Tries a few simple shapes and keeps the shortest one that clears the other cards.
export function direct(from,to,pos){
  const a=pos.get(from),b=pos.get(to),right=a.x+W,y1=a.y+a.h/2,y2=b.y+b.h/2,gap=b.x-right,tries=[]
  const level=Math.abs(y1-y2)<Math.min(a.h,b.h)/2+10?(y1+y2)/2:null
  const across=x=>level!==null?[[right,level],[b.x,level]]:[[right,y1],[x,y1],[x,y2],[b.x,y2]]
  if(gap>30)for(const x of new Set([right+Math.min(24,gap/2),right+gap/2,b.x-Math.min(24,gap/2)]))tries.push(across(x))
  const ax=a.x+W/2,bx=b.x+W/2,down=b.y-a.y-a.h,up=a.y-b.y-b.h
  for(const [room,start,end,sign] of [[down,a.y+a.h,b.y,1],[up,a.y,b.y+b.h,-1]])if(room>30)
    for(const y of [start+sign*Math.min(22,room/2),end-sign*Math.min(22,room/2)])tries.push(Math.abs(ax-bx)<W-50?[[(ax+bx)/2,start],[(ax+bx)/2,end]]:[[ax,start],[ax,y],[bx,y],[bx,end]])
  for(const y of [Math.max(a.y+a.h,b.y+b.h)+26,Math.min(a.y,b.y)-26])tries.push([[right,y1],[right+24,y1],[right+24,y],[b.x-26,y],[b.x-26,y2],[b.x,y2]])
  const price=pts=>{
    let n=pts.length*30
    for(let i=1;i<pts.length;i++){
      const [p,q]=[pts[i-1],pts[i]],x1=Math.min(p[0],q[0]),x2=Math.max(p[0],q[0]),t=Math.min(p[1],q[1]),d=Math.max(p[1],q[1])
      n+=x2-x1+d-t
      for(const [id,c] of pos)if(id!==from&&id!==to&&x2>c.x-4&&x1<c.x+W+4&&d>c.y-4&&t<c.y+c.h+4)n+=2000
    }
    return n
  }
  return tries.map(t=>[price(t),t]).sort((p,q)=>p[0]-q[0])[0][1]
}
// One journey inside a bundle: a parallel copy of the route with concentric corners.
export function strand(points,offset=0,trim=9,radius=13){
  const dirs=points.slice(1).map(([x,y],i)=>[Math.sign(x-points[i][0]),Math.sign(y-points[i][1])])
  const pts=points.map(([x,y],i)=>{
    const a=dirs[Math.max(0,i-1)],b=dirs[Math.min(dirs.length-1,i)]
    const same=a[0]===b[0]&&a[1]===b[1]
    return [x-(a[1]+(same?0:b[1]))*offset,y+(a[0]+(same?0:b[0]))*offset]
  })
  const end=dirs.at(-1),last=pts.length-1
  pts[last]=[pts[last][0]-end[0]*trim,pts[last][1]-end[1]*trim]
  let d=`M${pts[0].map(f).join(" ")}`
  for(let i=1;i<last;i++){
    const a=dirs[i-1],b=dirs[i],turn=a[0]*b[1]-a[1]*b[0]
    const len=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])
    const r=Math.max(1,Math.min(radius-turn*offset,len(pts[i-1],pts[i])/2,len(pts[i],pts[i+1])/2))
    d+=`L${f(pts[i][0]-a[0]*r)} ${f(pts[i][1]-a[1]*r)}Q${pts[i].map(f).join(" ")} ${f(pts[i][0]+b[0]*r)} ${f(pts[i][1]+b[1]*r)}`
  }
  return d+`L${pts[last].map(f).join(" ")}`
}
export const offsets=n=>Array.from({length:n},(_,i)=>n<2?0:spread(n)*(i/(n-1)-.5))
export function head(points,n){
  const [x,y]=points.at(-1),[px,py]=points.at(-2),dx=Math.sign(x-px),dy=Math.sign(y-py),w=4.5+spread(n)/2,t=9
  return `M${f(x-dx)} ${f(y-dy)}L${f(x-dx*t-dy*w)} ${f(y-dy*t+dx*w)}L${f(x-dx*t+dy*w)} ${f(y-dy*t-dx*w)}Z`
}
const f=n=>Math.round(n*10)/10
