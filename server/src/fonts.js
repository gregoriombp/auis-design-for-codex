// Hosts usually block font requests inside a canvas, so the page carries Geist and registers it from memory.
export function loadFonts(done){
  const at=document.getElementById('fonts');if(!at||!window.FontFace)return
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
  Promise.all(Object.entries(JSON.parse(at.textContent)).map(async([family,data])=>{
    const face=await new FontFace(family,bytes(data).buffer,{weight:'100 900'}).load();document.fonts.add(face)
  })).then(done,()=>{})
}
