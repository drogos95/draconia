// The gateway validates the project's public JWT. Only generated, non-deliverable
// game aliases may be provisioned. No supplied email, metadata or role is accepted.
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey, authorization, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:cors})
export async function enroll(req:Request){
 if(req.method==='OPTIONS')return new Response(null,{headers:cors})
 if(req.method!=='POST'||Number(req.headers.get('content-length'))>1024)return reply({},400)
 try{
  const body=await req.json()
  if(typeof body.password!=='string'||body.password.length<10||body.password.length>72||new TextEncoder().encode(body.password).length>72||Object.keys(body).length!==1)return reply({},400)
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),base=Deno.env.get('SUPABASE_URL')
  if(!key||!base)return reply({},503)
  const post=(path:string,data:unknown)=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify(data)})
  const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()||'unknown'
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(new Date().toISOString().slice(0,10)+'/'+ip))
  const tag_hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
  const quota=await post('/rest/v1/rpc/roads_quota',{tag_hash})
  if(!quota.ok)return reply({},503)
  if(await quota.json()!==true)return reply({},429)
  const id=crypto.randomUUID().replaceAll('-','').slice(0,16)
  const user=await post('/auth/v1/admin/users',{email:'hero-'+id+'@player.draconia.invalid',password:body.password,email_confirm:true})
  await user.body?.cancel()
  return user.ok?reply({id}):reply({},422)
 }catch{return reply({},400)}
}
Deno.serve(enroll)
