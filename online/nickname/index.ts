// Keep all alias resolution server-side. Only the password grant can return a session.
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey, authorization, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply=(status:number,data:unknown={})=>Response.json(data,{status,headers})
export async function signIn(req:Request){
 if(req.method==='OPTIONS')return new Response(null,{headers})
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>2048)return reply(400)
 try{
  const {name,password}=await req.json()
  if(typeof name!=='string'||name.length>18||!name.trim()||typeof password!=='string'||password.length<8||password.length>128)return reply(400)
  const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),base=Deno.env.get('SUPABASE_URL'),anon=Deno.env.get('SUPABASE_ANON_KEY')
  if(!service||!base||!anon)return reply(503)
  const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()||'unknown'
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(new Date().toISOString().slice(0,10)+'/'+ip))
  const bucket_hash=Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('')
  const address=await fetch(base+'/rest/v1/rpc/roads_login_address',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({nick:name,bucket_hash})})
  if(!address.ok)return reply(503)
  const resolved=await address.json()
  if(resolved==='limited')return reply(429)
  const email=resolved||crypto.randomUUID()+'@player.draconia.invalid'
  const auth=await fetch(base+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:anon,'Content-Type':'application/json'},body:JSON.stringify({email,password})})
  if(auth.status===429)return reply(429)
  if(auth.status>=500)return reply(503)
  if(!auth.ok||!resolved)return reply(401)
  const {access_token,refresh_token,expires_at,expires_in}=await auth.json()
  if(!access_token||!refresh_token)return reply(503)
  return reply(200,{access_token,refresh_token,expires_at,expires_in})
 }catch{return reply(503)}
}
Deno.serve(signIn)
