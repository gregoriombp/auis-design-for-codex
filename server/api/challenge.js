export default {fetch(){
  const token=process.env.OPENAI_APPS_CHALLENGE
  return new Response(token||'Not configured',{status:token?200:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})
}}
